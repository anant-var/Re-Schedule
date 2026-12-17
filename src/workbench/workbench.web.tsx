import { Link, router, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  activeHabits, clockLabel, emptyJournal, energies, entryKey, isCivilDay, isClockTime, isScheduledOn, localDay, momentum,
  reasons, targetTier, tiers, windowForTime, windows,
} from '../shared/domain';
import type { Entry, Habit, HabitDraft, Journal, Reason } from '../shared/domain';
import Calendar, { MiniCalendar } from './calendar.web';
import { DatabaseUnavailable, JournalConflict, loadJournal, updateJournal } from './journal-access.web';

const pages = ['Calendar', 'Today', 'Habits', 'Progress', 'Settings'] as const;
const reading: HabitDraft = {
  name: 'Daily reading', window: 'Evening',
  versions: { Full: 'Read for 30 minutes', Mini: 'Read for 10 minutes', Micro: 'Read one page' },
};
const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
const currentTime = () => Date.now();

type Undo = { key: string; habitId: string; actionId: string; previous: Entry | undefined; until: number; message: string };
type Dialog = { kind: 'habit'; habit?: Habit; day?: string; window?: HabitDraft['window']; time?: string } |
  { kind: 'skip'; habit: Habit } | { kind: 'clear' };

function ActionDialog({ dialog, today, source, busy, error, close, submit }: {
  dialog: Dialog; today: string; source?: 'browser' | 'postgres'; busy: boolean; error: string;
  close: () => void; submit: (form: FormData) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const habit = dialog.kind === 'habit' ? dialog.habit : undefined;
  const title = dialog.kind === 'habit' ? habit ? 'Edit habit' : 'Add a habit' :
    dialog.kind === 'skip' ? 'Skip for today' : 'Clear schedule data?';
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(new FormData(event.currentTarget));
  }
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => {
      event.preventDefault();
      if (!busy) close();
    }}>
      <form onSubmit={onSubmit} aria-labelledby="dialog-title">
        <h2 id="dialog-title">{title}</h2>
        {dialog.kind === 'habit' && <>
          <p>Give your habit three versions so it can fit different days.</p>
          <label htmlFor="habit-name">Habit name</label>
          <input id="habit-name" name="name" required maxLength={80} pattern={'.*\\S.*'} defaultValue={habit?.name} placeholder="e.g. Daily reading" autoFocus />
          {tiers.map(tier => <div className="form-field" key={tier}>
            <label htmlFor={'version-' + tier}>{tier} version</label>
            <input id={'version-' + tier} name={tier} required maxLength={180} pattern={'.*\\S.*'} defaultValue={habit?.versions[tier]} placeholder={reading.versions[tier]} />
          </div>)}
          <label htmlFor="time-window">Flexible window</label>
          <select id="time-window" name="window" defaultValue={habit?.window ?? dialog.window ?? 'Anytime'}>
            {windows.map(window => <option key={window}>{window}</option>)}
          </select>
          <label htmlFor="habit-time">Start time (optional)</label>
          <input id="habit-time" name="time" type="time" defaultValue={habit?.time ?? dialog.time ?? ''} aria-describedby="habit-time-help" />
          <p id="habit-time-help">Leave blank to use the flexible window.</p>
          {!habit && <>
            <label htmlFor="start-date">Start date</label>
            <input id="start-date" name="starts" type="date" min={today} defaultValue={dialog.day ?? today} required />
          </>}
        </>}
        {dialog.kind === 'skip' && <>
          <p>No pressure. What got in the way of {dialog.habit.name}?</p>
          <label htmlFor="skip-reason">Reason (optional)</label>
          <select id="skip-reason" name="reason" defaultValue="" autoFocus>
            <option value="">No reason</option>
            {reasons.map(reason => <option key={reason}>{reason}</option>)}
          </select>
        </>}
        {dialog.kind === 'clear' && <p>This removes the habits and check-ins saved {source === 'postgres' ? 'in your local database' : 'in this browser'}. Export a copy first if you want to keep them.</p>}
        <div role="alert" className="error-message">{error}</div>
        <div className="dialog-actions">
          <button type="button" className="secondary" disabled={busy} onClick={close}>Cancel</button>
          <button type="submit" className={dialog.kind === 'clear' ? 'danger' : 'primary'} disabled={busy}>
            {dialog.kind === 'clear' ? 'Clear data' : dialog.kind === 'skip' ? 'Log skip' : 'Save habit'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function Workbench() {
  const { view, day } = useLocalSearchParams<{ view?: string; day?: string }>();
  const [journal, setJournal] = useState<Journal>();
  const [source, setSource] = useState<'browser' | 'postgres'>();
  const [holidayFeed, setHolidayFeed] = useState<{ holidays: Record<string, string[]>; stale: boolean }>();
  const page = (journal && pages.find(item => item.toLowerCase() === view)) || 'Calendar';
  const [today, setToday] = useState('');
  const [calendarDay, setCalendarDay] = useState<string>();
  const selectedDay = day && isCivilDay(day) ? day : today;
  const isToday = selectedDay === today;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState<Dialog>();
  const [undo, setUndo] = useState<Undo>();
  const writing = useRef(false);
  const changes = useRef<BroadcastChannel | undefined>(undefined);
  const main = useRef<HTMLElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const location = page + (page === 'Today' ? selectedDay : '');
  const previousPage = useRef(location);

  useEffect(() => {
    if (source !== 'postgres') return;
    const controller = new AbortController();
    async function refreshHolidays() {
      try {
        const response = await fetch('/api/holidays', { signal: controller.signal });
        if (response.ok) setHolidayFeed(await response.json());
      } catch {
        // Calendar and check-ins stay usable when the public feed is unavailable.
      }
    }
    void refreshHolidays();
    const timer = window.setInterval(refreshHolidays, 60 * 60 * 1000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [source]);

  function reload() {
    return loadJournal().then(saved => {
      setToday(localDay());
      setJournal(saved.journal);
      setSource(saved.source);
      setError('');
    }, (failure: unknown) => {
      setError(failure instanceof DatabaseUnavailable ? failure.message :
        'Your schedule could not be loaded. Please try again.');
    });
  }

  useEffect(() => {
    void reload();
    function refresh() {
      setToday(localDay());
      if (!writing.current) void reload();
    }
    const timer = window.setInterval(() => setToday(localDay()), 1000);
    window.addEventListener('focus', refresh);
    if ('BroadcastChannel' in window) {
      changes.current = new BroadcastChannel('re-schedule-journal');
      changes.current.onmessage = refresh;
    }
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      changes.current?.close();
    };
  }, []);

  useEffect(() => {
    if (location !== previousPage.current) {
      previousPage.current = location;
      main.current?.focus();
    }
  }, [location]);

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => {
      if (document.activeElement === undoButton.current) {
        (document.getElementById('habit-' + undo.habitId) ?? main.current)?.focus();
      }
      setUndo(undefined);
    }, Math.max(0, undo.until - Date.now()));
    return () => window.clearTimeout(timer);
  }, [undo]);

  useEffect(() => {
    if (undo && !dialog && document.activeElement === document.body) {
      undoButton.current?.focus();
    }
  }, [undo, dialog]);

  async function save(update: (current: Journal) => Journal, message: string) {
    if (writing.current) return false;
    writing.current = true;
    setBusy(true);
    setError('');
    try {
      setJournal(await updateJournal(update));
      changes.current?.postMessage('changed');
      setNotice(message);
      return true;
    } catch (failure) {
      if (failure instanceof JournalConflict) await reload();
      setError(failure instanceof RuleError || failure instanceof JournalConflict || failure instanceof DatabaseUnavailable ?
        failure.message : 'Your change could not be saved. Try the action again.');
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  async function checkIn(habit: Habit, result: 'done' | 'skipped', reason?: Reason) {
    const day = localDay();
    const key = entryKey(habit.id, day);
    const actionId = crypto.randomUUID();
    let previous: Entry | undefined;
    const message = result === 'done' ? habit.name + ' marked done.' : habit.name + ' skipped for today.';
    const saved = await save(current => {
      const latest = checkableHabit(current, habit.id);
      previous = current.entries[key];
      if (previous?.result) throw new RuleError('This habit is already checked in today.');
      const tier = targetTier(previous, current.energy[day]);
      current.entries[key] = { tier, result, reason, actionId, loggedAt: new Date().toISOString(), description: latest.versions[tier], window: latest.window, time: latest.time };
      return current;
    }, message);
    if (saved) setUndo({ key, habitId: habit.id, actionId, previous, until: currentTime() + 5000, message });
    return saved;
  }

  async function undoCheckIn(action: Undo) {
    if (currentTime() >= action.until) return;
    if (await save(current => {
      if (current.entries[action.key]?.actionId !== action.actionId) {
        throw new RuleError('This check-in has already changed.');
      }
      if (action.previous) current.entries[action.key] = action.previous;
      else delete current.entries[action.key];
      return current;
    }, 'Check-in undone.')) {
      (document.getElementById('habit-' + action.habitId) ?? main.current)?.focus();
      setUndo(undefined);
    }
  }

  function saveHabit(draft: HabitDraft, id?: string, starts?: string) {
    return save(current => {
      if (id) {
        const habit = current.habits.find(item => item.id === id && !item.archived);
        if (!habit) throw new RuleError('This habit is no longer active.');
        Object.assign(habit, draft);
      } else {
        const created = localDay();
        if (starts && starts < created) throw new RuleError('Choose today or a future date.');
        current.habits.push({ ...draft, id: crypto.randomUUID(), created, ...(starts && { starts }) });
      }
      return current;
    }, id ? 'Habit updated.' : 'Habit added.');
  }

  async function handleDialog(form: FormData) {
    if (!dialog) return;
    const value = (name: string) => String(form.get(name) ?? '').trim();
    let saved = false;
    if (dialog.kind === 'habit') {
      const time = value('time') || undefined;
      if (time && !isClockTime(time)) {
        setError('Enter a valid start time or leave it blank.');
        return;
      }
      const window = time ? windowForTime(time) : windows.find(item => item === value('window')) ?? 'Anytime';
      const draft = { name: value('name'), window, time, versions: { Full: value('Full'), Mini: value('Mini'), Micro: value('Micro') } };
      if (!draft.name || tiers.some(tier => !draft.versions[tier])) {
        setError('Enter a name and all three versions.');
        return;
      }
      const starts = value('starts');
      if (!dialog.habit && !isCivilDay(starts)) {
        setError('Choose a valid start date.');
        return;
      }
      saved = await saveHabit(draft, dialog.habit?.id, starts);
    } else if (dialog.kind === 'skip') {
      saved = await checkIn(dialog.habit, 'skipped', reasons.find(item => item === value('reason')));
    } else {
      saved = await save(() => emptyJournal(), 'Schedule data cleared.');
      if (saved) setUndo(undefined);
    }
    if (saved) setDialog(undefined);
  }

  function open(next: Dialog) {
    setError('');
    setDialog(next);
  }

  const habits = journal ? activeHabits(journal, today) : [];
  const plannedHabits = journal?.habits.filter(habit => !habit.archived) ?? [];
  const dayHabits = journal?.habits.filter(habit =>
    isScheduledOn(habit, selectedDay) || journal.entries[entryKey(habit.id, selectedDay)]?.result) ?? [];
  const score = journal ? momentum(journal, today) : null;
  const paused = Boolean(journal?.pauses.some(pause => !pause.end));
  const doneToday = habits.filter(habit => journal?.entries[entryKey(habit.id, today)]?.result === 'done').length;

  return <>
    <Head><title>{page} · Re-Schedule</title><meta name="description" content="Build habits that fit your day." /></Head>
    <a className="skip-link" href="#content">Skip to content</a>
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/today" className="brand" aria-label="Open the new Re-Schedule planner"><span className="brand-mark" aria-hidden="true">↗</span> Re-Schedule</Link>
        {page === 'Calendar' && today && <MiniCalendar today={today} chosenDay={calendarDay} select={setCalendarDay} />}
        <nav aria-label="Main navigation">
          {pages.map((item, index) => <Link key={item} href={{ pathname: '/', params: item === 'Calendar' ? {} : { view: item.toLowerCase() } }}
            aria-current={page === item ? 'page' : undefined} className={'nav-item' + (page === item ? ' selected' : '')}>
            <span aria-hidden="true">{['▦', '◈', '▤', '↗', '◎'][index]}</span>{item}
          </Link>)}
        </nav>
        <Link href="/today" className="nav-item">Open new planner ↗</Link>
        {source && <div className="local-note"><span aria-hidden="true" /> {source === 'postgres' ? 'Local PostgreSQL' : 'Browser storage'}</div>}
      </aside>
      <main id="content" ref={main} tabIndex={-1} className={page === 'Calendar' ? 'calendar-page' : undefined}>
        {page === 'Calendar' && journal ? <h1 className="visually-hidden">Calendar</h1> : <header className="page-header">
          <div>{page === 'Today' && today && <p className="eyebrow">{dayLabel(selectedDay, { weekday: 'long', month: 'long', day: 'numeric' })}</p>}<h1>{page === 'Today' && !isToday ? 'Daily schedule' : page}</h1></div>
          {(page === 'Today' || page === 'Habits') && journal && <button className="primary" disabled={busy} onClick={() => open({ kind: 'habit', day: page === 'Today' && selectedDay >= today ? selectedDay : today })}><span aria-hidden="true">+</span> Add habit</button>}
        </header>}
        <div role="alert" className="error-message">{!dialog && error}</div>
        {!journal && (error ? <button className="secondary" onClick={() => void reload()}>Retry loading</button> : <p>Loading your habits…</p>)}
        {journal && page === 'Calendar' && <Calendar journal={journal} today={today} chosenDay={calendarDay} setChosenDay={setCalendarDay}
          holidays={holidayFeed?.holidays} holidayStatus={source === 'postgres' ? holidayFeed?.stale ? 'India holidays · cached' : holidayFeed ? 'India holidays' : 'India holidays · awaiting feed' : undefined}
          onAddHabit={(day, window, time) => { if (day >= today) open({ kind: 'habit', day, window, time }); }}
          onOpenDay={day => router.push({ pathname: '/', params: { view: 'today', day } })} />}
        {page === 'Today' && holidayFeed?.holidays[selectedDay]?.map(name => <p className="panel holiday-item" key={name}>{name}</p>)}
        {journal && page === 'Today' && !isToday && <section className="habit-section" aria-label="Scheduled habits">
          <Link href="/">Back to calendar</Link>
          {!dayHabits.length && <p>No habits are scheduled for this day.</p>}
          {dayHabits.map(habit => {
            const entry = journal.entries[entryKey(habit.id, selectedDay)];
            const size = targetTier(entry, journal.energy[selectedDay]);
            return <article className="panel habit-card" key={habit.id}>
              <div className="habit-heading">
                <div><p className="eyebrow">{scheduleLabel(entry?.window ?? habit.window, entry?.result ? entry.time : habit.time)}</p><h2>{habit.name}</h2></div>
                {entry?.result && <span className="status-pill">{entry.result === 'done' ? 'Done' : 'Skipped'}</span>}
              </div>
              <p>{entry?.reason ?? entry?.description ?? habit.versions[size]}</p>
            </article>;
          })}
        </section>}
        {journal && page === 'Today' && isToday && <>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-copy"><h2 id="hero-title">Small steps.<br />Real momentum.</h2><p>Make room for the habits that matter, whatever today brings.</p></div>
            <div className="orb" aria-hidden="true"><i /><i /><i /></div>
          </section>
          {paused && <div className="panel pause-note">Habits are paused. <Link href="/?view=settings">Resume in Settings</Link></div>}
          <div className="overview">
            <section className="panel energy-panel" aria-labelledby="energy-title">
              <h2 id="energy-title">How’s your energy?</h2>
              <p>Choose a starting size for today’s habits.</p>
              <div className="choices" role="group" aria-labelledby="energy-title">
                {energies.map((energy, index) => <button type="button" className="choice" key={energy} disabled={busy || paused} aria-pressed={journal.energy[today] === energy}
                  onClick={() => void save(current => {
                    if (current.pauses.some(pause => !pause.end)) throw new RuleError('Resume habits to change today’s plan.');
                    current.energy[localDay()] = energy;
                    return current;
                  }, energy + ' energy selected.')}><span aria-hidden="true">{['◔', '◑', '●'][index]}</span>{energy}</button>)}
              </div>
            </section>
            {score && <section className="panel score-panel" aria-labelledby="score-title">
              <h2 id="score-title">Momentum</h2>
              <p className="score-value">{score.score === null ? '—' : score.score + '%'}</p>
              <p>{score.stage}</p>
              <progress aria-label="Momentum" value={score.score ?? 0} max={100} />
            </section>}
          </div>
          <section className="habit-section" aria-labelledby="today-habits">
            <div className="section-heading"><h2 id="today-habits">Today’s habits</h2><span>{doneToday} of {habits.length} done</span></div>
            {!habits.length && <div className="panel empty"><span className="empty-icon" aria-hidden="true">✧</span><h3>Start with one habit</h3><p>Give it a Full, Mini, and Micro version so it can fit different days.</p>
              <div className="button-row"><button className="primary" disabled={busy} onClick={() => open({ kind: 'habit' })}>Create a habit</button>
              <button className="secondary" disabled={busy} onClick={() => void saveHabit(reading)}>Try a reading habit</button></div>
            </div>}
            {habits.map(habit => {
              const key = entryKey(habit.id, today);
              const entry = journal.entries[key];
              const tier = targetTier(entry, journal.energy[today]);
              return <article className="panel habit-card" key={habit.id} aria-labelledby={'habit-' + habit.id}>
                <div className="habit-heading"><div><p className="eyebrow">{scheduleLabel(entry?.window ?? habit.window, entry?.result ? entry.time : habit.time)}</p><h3 id={'habit-' + habit.id} tabIndex={-1}>{habit.name}</h3></div>
                  {entry?.result && <span className="status-pill">{entry.result === 'done' ? 'Done' : 'Skipped'}</span>}
                </div>
                {entry?.result ? <p>{entry.reason ?? entry.description ?? habit.versions[tier]}</p> : <>
                  <div className="choices tiers" role="group" aria-label={'Size for ' + habit.name}>
                    {tiers.map(size => <button type="button" className="choice" key={size} disabled={busy || paused} aria-pressed={size === tier}
                      onClick={() => void save(current => {
                        checkableHabit(current, habit.id);
                        const currentKey = entryKey(habit.id, localDay());
                        if (current.entries[currentKey]?.result) throw new RuleError('This habit is already checked in today.');
                        current.entries[currentKey] = { tier: size };
                        return current;
                      }, size + ' selected for ' + habit.name + '.')}>{size}</button>)}
                  </div>
                  <p>{habit.versions[tier]}</p>
                  <div className="button-row"><button className="primary" disabled={busy || paused} onClick={() => void checkIn(habit, 'done')}>Mark done</button>
                    <button className="secondary" disabled={busy || paused} onClick={() => open({ kind: 'skip', habit })}>Skip today</button></div>
                </>}
              </article>;
            })}
          </section>
        </>}
        {journal && page === 'Habits' && <section className="habit-section">
          <p>Start with one to three habits and adjust the sizes as you go.</p>
          {!plannedHabits.length && <div className="panel empty"><h2>No active habits</h2><button className="primary" onClick={() => open({ kind: 'habit' })}>Create a habit</button></div>}
          {plannedHabits.map(habit => <article key={habit.id} className="panel habit-card">
            <div className="habit-heading"><div><p className="eyebrow">{scheduleLabel(habit.window, habit.time)}</p><h2>{habit.name}</h2></div></div>
            {habit.starts && habit.starts > today && <p>Starts {dayLabel(habit.starts, { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
            <dl className="habit-versions">{tiers.map(tier => <div key={tier}><dt>{tier}</dt><dd>{habit.versions[tier]}</dd></div>)}</dl>
            <div className="button-row"><button className="secondary" disabled={busy} onClick={() => open({ kind: 'habit', habit })}>Edit</button>
              <button className="secondary" disabled={busy} onClick={() => void save(current => {
                const latest = current.habits.find(item => item.id === habit.id);
                if (latest && !latest.archived) latest.archived = localDay();
                return current;
              }, 'Habit archived. Its check-ins are still in Progress.')}>Archive</button></div>
          </article>)}
        </section>}
        {journal && page === 'Progress' && score && <>
          <section className="panel progress-summary">
            <h2>Momentum</h2><p className="score-value">{score.score === null ? '—' : score.score + '%'}</p>
            <p>{score.stage} · {score.done} of {score.total} opportunities completed</p>
            <p>Full, Mini, and Micro each count the same. Momentum looks back over 14 days of active tracking.</p>
            {score.stage === 'Needs Lightening' && <Link href="/?view=habits">Try a smaller version</Link>}
          </section>
          <section className="panel history"><h2>Recent check-ins</h2>
            <ul>{Object.entries(journal.entries).filter(([, entry]) => entry.result).sort(([a], [b]) => b.localeCompare(a)).slice(0, 30).map(([key, entry]) => {
              const [day, id] = key.split('/');
              return <li key={key}><div><strong>{journal.habits.find(habit => habit.id === id)?.name ?? 'Habit'}</strong><br />
                <time dateTime={day}>{dayLabel(day, { month: 'short', day: 'numeric', year: 'numeric' })}</time></div>
                <span>{entry.result === 'done' ? entry.tier + ' · Done' : entry.reason ?? 'Skipped'}</span></li>;
            })}</ul>
            {!Object.values(journal.entries).some(entry => entry.result) && <p>Your check-ins will appear here.</p>}
          </section>
        </>}
        {journal && page === 'Settings' && <>
          <section className="panel settings-card"><h2>Pause habits</h2><p>{paused ? 'Your Momentum is frozen until you resume.' : 'Take a break and keep your current Momentum.'}</p>
            <button className="secondary" disabled={busy} onClick={() => void save(current => {
              const date = localDay();
              const openPause = current.pauses.find(pause => !pause.end);
              if (paused && openPause) openPause.end = date;
              if (!paused && !openPause) current.pauses.push({ start: date });
              return current;
            }, paused ? 'Habits resumed.' : 'Habits paused.')}>{paused ? 'Resume habits' : 'Pause habits'}</button>
          </section>
          <section className="panel settings-card"><h2>Your data</h2><p>{source === 'postgres' ? 'Habits and check-ins are stored in your local PostgreSQL database.' : 'Habits and check-ins are stored in this browser profile.'} An exported copy includes your habit names and history.</p>
            <div className="button-row"><button className="secondary" disabled={busy} onClick={() => {
              const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, ...journal }, null, 2)], { type: 'application/json' }));
              const link = document.createElement('a');
              link.href = url;
              link.download = 're-schedule-' + today + '.json';
              link.click();
              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}>Export data</button><button className="secondary" disabled={busy} onClick={() => open({ kind: 'clear' })}>Clear schedule data</button></div>
          </section>
        </>}
      </main>
    </div>
    <div role="status" className="visually-hidden">{notice}</div>
    {undo && <div className="toast"><span>{undo.message}</span><button ref={undoButton} className="secondary" disabled={busy} onClick={() => void undoCheckIn(undo)}>Undo</button></div>}
    {dialog && <ActionDialog dialog={dialog} today={today} source={source} busy={busy} error={error} close={() => { setDialog(undefined); setError(''); }} submit={form => void handleDialog(form)} />}
  </>;
}

class RuleError extends Error {}

function scheduleLabel(window: HabitDraft['window'], time?: string) {
  return time ? clockLabel(time) : window;
}

function checkableHabit(journal: Journal, id: string) {
  const habit = journal.habits.find(item => item.id === id && isScheduledOn(item, localDay()));
  if (!habit) throw new RuleError('This habit is no longer active.');
  if (journal.pauses.some(pause => !pause.end)) throw new RuleError('Resume habits to check in.');
  return habit;
}
