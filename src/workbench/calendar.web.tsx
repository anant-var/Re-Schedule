import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { clockLabel, entryKey, indiaTime, isScheduledOn, shiftDay, targetTier, windowForTime, windows } from '../shared/domain';
import type { Habit, HabitDraft, Journal } from '../shared/domain';

type Window = HabitDraft['window'];
type View = 'Week' | 'Month';
type CalendarProps = {
  journal: Journal;
  today: string;
  holidays?: Record<string, string[]>;
  holidayStatus?: string;
  chosenDay?: string;
  setChosenDay: (day?: string) => void;
  onAddHabit: (day: string, window?: Window, time?: string) => void;
  onOpenDay: (day: string) => void;
};
type Event = { habit: Habit; window: Window; status: string; time?: string };

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hours = Array.from({ length: 24 }, (_, index) => index);
const startOfHour = (hour: number) => String(hour).padStart(2, '0') + ':00';
const dateOf = (day: string) => new Date(day + 'T12:00:00Z');
const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
const fullDate = format({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const weekRange = format({ month: 'short', day: 'numeric', year: 'numeric' });
const monthName = format({ month: 'long', year: 'numeric' });
const agendaDate = format({ weekday: 'long', month: 'long', day: 'numeric' });
const dayNumber = (day: string) => Number(day.slice(-2));
const weekStart = (day: string) => shiftDay(day, -dateOf(day).getUTCDay());
const weekOf = (day: string) => weekdays.map((_, index) => shiftDay(weekStart(day), index));
const dateLabel = (day: string) => fullDate.format(dateOf(day));

function shiftMonth(day: string, amount: number) {
  const date = dateOf(day);
  date.setUTCMonth(date.getUTCMonth() + amount, 1);
  return date.toISOString().slice(0, 10);
}

function daysOfMonth(anchor: string) {
  const first = shiftMonth(anchor, 0);
  const last = shiftDay(shiftMonth(first, 1), -1);
  const start = weekStart(first);
  const end = shiftDay(weekStart(last), 6);
  const weeks: string[][] = [];
  for (let day = start; day <= end; day = shiftDay(day, 7)) weeks.push(weekOf(day));
  return weeks;
}

function eventsForDay(journal: Journal, day: string, today: string): Event[] {
  const paused = journal.pauses.some(pause => day >= pause.start && (!pause.end || day < pause.end));
  return journal.habits.flatMap(habit => {
    const entry = journal.entries[entryKey(habit.id, day)];
    if (!entry?.result && !isScheduledOn(habit, day)) return [];
    const tier = targetTier(entry, journal.energy[day]);
    const status = entry?.result === 'done' ? tier + ' done' :
      entry?.result === 'skipped' ? 'Skipped' : paused ? 'Paused' : day < today ? 'No check-in' : tier;
    return [{ habit, window: entry?.window ?? habit.window, status, time: entry?.result ? entry.time : habit.time }];
  }).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));
}

function CalendarEvent({ event, day, compact, open }: {
  event: Event; day: string; compact?: boolean; open: (day: string) => void;
}) {
  return (
    <button
      type="button"
      className={'cal-event' + (compact ? ' cal-event-compact' : '')}
      data-window={event.window}
      title={event.habit.name + ' · ' + event.status}
      aria-label={event.habit.name + ', ' + event.status + ', ' + (event.time ? clockLabel(event.time) : event.window) + ', ' + dateLabel(day)}
      onClick={() => open(day)}
    >
      <span className="cal-event-title">{compact && event.time && <span className="cal-event-time">{clockLabel(event.time)} </span>}{event.habit.name}</span>
      {!compact && <span className="cal-event-state">{event.time ? clockLabel(event.time) : event.window} · {event.status}</span>}
    </button>
  );
}

function AddSlot({ day, window, time, allDay, onAdd }: {
  day: string; window: Window; time?: string; allDay?: boolean; onAdd: CalendarProps['onAddHabit'];
}) {
  return (
    <button
      type="button"
      className={'cal-add-slot' + (time ? ' cal-add-hour' : '')}
      tabIndex={time ? -1 : undefined}
      aria-label={`Add habit for ${dateLabel(day)}, ${time ? clockLabel(time) : allDay ? 'All-day' : window}`}
      onClick={() => onAdd(day, window, time)}
    >
      <span aria-hidden="true">+</span>
    </button>
  );
}

export function MiniCalendar({ today, chosenDay, select }: { today: string; chosenDay?: string; select: (day: string) => void }) {
  const anchor = chosenDay ?? today;
  const [browsedMonth, browse] = useState<string>();
  const month = browsedMonth ?? anchor;
  return <section className="mini-calendar" aria-label="Jump to date">
    <div className="mini-heading">
      <strong aria-live="polite">{monthName.format(dateOf(month))}</strong>
      <button type="button" aria-label="Previous month in date picker" onClick={() => browse(shiftMonth(month, -1))}>‹</button>
      <button type="button" aria-label="Next month in date picker" onClick={() => browse(shiftMonth(month, 1))}>›</button>
    </div>
    <table aria-label={monthName.format(dateOf(month))}>
      <thead><tr>{weekdays.map(day => <th scope="col" key={day} abbr={day}>{day.slice(0, 1)}</th>)}</tr></thead>
      <tbody>{daysOfMonth(month).map(week => <tr key={week[0]} data-selected={week.includes(anchor)}>
        {week.map(day => <td key={day} data-outside={day.slice(0, 7) !== month.slice(0, 7)}>
          <button type="button" aria-label={'Jump to ' + dateLabel(day)} aria-current={day === today ? 'date' : undefined}
            aria-pressed={day === anchor} onClick={() => { browse(undefined); select(day); }}>{dayNumber(day)}</button>
        </td>)}
      </tr>)}</tbody>
    </table>
  </section>;
}

export default function Calendar({ journal, today, holidays, holidayStatus, chosenDay, setChosenDay, onAddHabit, onOpenDay }: CalendarProps) {
  const [view, setView] = useState<View>('Week');
  const [clock, setClock] = useState(() => new Date());
  const scroller = useRef<HTMLDivElement>(null);
  const anchor = chosenDay ?? today;
  const headingId = useId();
  const agendaHeading = useId();
  const week = weekOf(anchor);
  const month = view === 'Month' ? daysOfMonth(anchor) : [];
  const visibleDays = view === 'Week' ? week : month.flat();
  const schedule = Object.fromEntries(visibleDays.map(day => [day, eventsForDay(journal, day, today)]));
  const period = view === 'Week' ? weekRange.formatRange(dateOf(week[0]), dateOf(week[6])) : monthName.format(dateOf(anchor));
  const lowerView = view.toLowerCase();
  const timeNow = indiaTime(clock);
  const dayHolidays = (day: string) => holidays?.[day] ?? [];

  useEffect(() => {
    const updateClock = () => setClock(new Date());
    const timer = window.setInterval(updateClock, 15000);
    window.addEventListener('focus', updateClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', updateClock);
    };
  }, []);

  useEffect(() => {
    const panel = scroller.current;
    if (!panel) return;
    const observer = new ResizeObserver(() => {
      if (!panel.clientHeight) return;
      const header = panel.querySelector('thead');
      const morning = panel.querySelector('[data-hour="6"]');
      if (header && morning) panel.scrollTop += morning.getBoundingClientRect().top -
        panel.getBoundingClientRect().top - header.getBoundingClientRect().height;
      observer.disconnect();
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, [view]);

  function navigate(amount: number) {
    setChosenDay(view === 'Week' ? shiftDay(anchor, amount * 7) : shiftMonth(anchor, amount));
  }

  return (
    <section className="cal-container" aria-labelledby={headingId}>
      <div className="cal-toolbar">
        <div className="cal-period-controls">
          <h2 id={headingId} className="cal-period" aria-live="polite">{monthName.format(dateOf(anchor))}</h2>
          <p className="cal-range">{view === 'Week' && period + ' · '}IST</p>
        </div>
        <div className="cal-toolbar-actions">
          <div className="cal-switch" role="group" aria-label="Calendar view">
            {(['Week', 'Month'] as const).map(option => (
              <button type="button" key={option} aria-pressed={view === option} onClick={() => setView(option)}>{option}</button>
            ))}
          </div>
          <button type="button" className="cal-today" onClick={() => setChosenDay(undefined)}>Today</button>
          <div className="cal-arrows" role="group" aria-label="Calendar navigation">
            <button type="button" aria-label={'Previous ' + lowerView} onClick={() => navigate(-1)}><span aria-hidden="true">‹</span></button>
            <button type="button" aria-label={'Next ' + lowerView} onClick={() => navigate(1)}><span aria-hidden="true">›</span></button>
          </div>
          <button type="button" className="cal-create" onClick={() => onAddHabit(anchor >= today ? anchor : today)}>Add habit</button>
        </div>
      </div>

      <div className="cal-sheet" data-view={lowerView}>
        {view === 'Week' ? <>
          <div ref={scroller} className="cal-week-scroll" role="region" aria-label="Weekly schedule" tabIndex={0}>
            <table className="cal-table cal-week-table" aria-labelledby={headingId}>
              <colgroup><col className="cal-window-col" /><col span={7} /></colgroup>
              <thead>
                <tr>
                  <th scope="col" className="cal-week-corner" title="India Standard Time (UTC+05:30)">IST</th>
                  {week.map((day, index) => (
                    <th key={day} scope="col" data-today={day === today}>
                      <button type="button" className="cal-week-day" aria-label={'Open ' + dateLabel(day)} aria-current={day === today ? 'date' : undefined} onClick={() => onOpenDay(day)}>
                        <span className="cal-weekday">{weekdays[index]}</span>
                        <span className="cal-day-number">{dayNumber(day)}</span>
                      </button>
                    </th>
                  ))}
                </tr>
                <tr className="cal-all-day">
                  <th scope="row">All-day</th>
                  {week.map(day => <td key={day} data-today={day === today}>
                    <div className="cal-flexible-events">
                      {dayHolidays(day).map(name => <div className="holiday-item" title={name} key={name}>{name}</div>)}
                      {schedule[day].filter(event => !event.time).map(event =>
                        <CalendarEvent key={event.habit.id} event={event} day={day} open={onOpenDay} />)}
                    </div>
                    {day >= today && <AddSlot day={day} window="Anytime" allDay onAdd={onAddHabit} />}
                  </td>)}
                </tr>
              </thead>
              <tbody>
                {hours.map(hour => {
                  const time = startOfHour(hour);
                  return <tr key={hour} data-hour={hour}>
                    <th scope="row" className="cal-hour-label">{clockLabel(time)}</th>
                    {week.map(day => {
                      const events = schedule[day].filter(event => event.time?.slice(0, 2) === time.slice(0, 2));
                      const firstMinute = Number(events[0]?.time?.slice(3) ?? 0);
                      return <td key={day} data-today={day === today}>
                        <div className="cal-hour">
                          {day >= today && <AddSlot day={day} window={windowForTime(time)} time={time} onAdd={onAddHabit} />}
                          {events.length > 0 && <div className="cal-timed-events" style={{ '--first-minute': firstMinute } as CSSProperties}>
                            {events.map(event => <CalendarEvent key={event.habit.id} event={event} day={day} compact open={onOpenDay} />)}
                          </div>}
                          {day === timeNow.day && timeNow.hour === hour && <span
                            className="cal-now" aria-hidden="true" style={{ top: (timeNow.minute / 60) * 100 + '%' }} />}
                        </div>
                      </td>;
                    })}
                  </tr>;
                })}
              </tbody>
            </table>
          </div>

          <div className="cal-narrow">
            <div className="cal-date-strip" role="group" aria-label="Select a day in this week">
              {week.map((day, index) => (
                <button key={day} type="button" aria-label={dateLabel(day)} aria-current={day === today ? 'date' : undefined} aria-pressed={day === anchor} onClick={() => setChosenDay(day)}>
                  <span>{weekdays[index]}</span>
                  <strong>{dayNumber(day)}</strong>
                </button>
              ))}
            </div>
            <section className="cal-agenda" aria-labelledby={agendaHeading}>
              <div className="cal-agenda-heading">
                <h3 id={agendaHeading}>{agendaDate.format(dateOf(anchor))}</h3>
                <button type="button" className="cal-today" onClick={() => onOpenDay(anchor)}>Open day</button>
              </div>
              {dayHolidays(anchor).map(name => <p className="holiday-item" key={name}>{name}</p>)}
              {windows.map(window => {
                const events = schedule[anchor].filter(event => event.window === window);
                return (
                  <section className="cal-agenda-window" key={window} aria-label={window}>
                    <div className="cal-agenda-heading">
                      <h4 data-window={window}><i aria-hidden="true" />{window}</h4>
                      {anchor >= today && <AddSlot day={anchor} window={window} onAdd={onAddHabit} />}
                    </div>
                    {events.map(event => (
                      <CalendarEvent key={event.habit.id} event={event} day={anchor} open={onOpenDay} />
                    ))}
                    {events.length === 0 && <p>No habits scheduled</p>}
                  </section>
                );
              })}
            </section>
          </div>
        </> : (
          <table className="cal-table cal-month" aria-labelledby={headingId} style={{ '--month-weeks': month.length } as CSSProperties}>
            <thead><tr>{weekdays.map(weekday => <th key={weekday} scope="col">{weekday}</th>)}</tr></thead>
            <tbody>
              {month.map(days => (
                <tr key={days[0]}>
                  {days.map(day => {
                    const inMonth = day.slice(0, 7) === anchor.slice(0, 7);
                    const events = schedule[day];
                    return (
                      <td key={day} data-today={day === today} data-outside={!inMonth}>
                        <button type="button" className="cal-month-day" aria-current={day === today ? 'date' : undefined}
                          aria-label={`Open ${dateLabel(day)}, ${events.length} scheduled ${events.length === 1 ? 'habit' : 'habits'}${dayHolidays(day).length ? ', ' + dayHolidays(day).join(', ') : ''}`}
                          onClick={() => onOpenDay(day)}>
                          <span className="cal-day-number">{dayNumber(day)}</span>
                          {(events.length > 0 || dayHolidays(day).length > 0) && <span className="cal-month-dots" aria-hidden="true">
                            {dayHolidays(day).length > 0 && <i className="holiday-dot" />}
                            {windows.filter(window => events.some(event => event.window === window)).map(window => <i key={window} data-window={window} />)}
                          </span>}
                        </button>
                        <div className="cal-month-events">
                          {dayHolidays(day).map(name => <div className="holiday-item" title={name} key={name}>{name}</div>)}
                          {events.slice(0, 2).map(event => <CalendarEvent key={event.habit.id} event={event} day={day} compact open={onOpenDay} />)}
                          {events.length > 2 && <button type="button" className="cal-more" aria-label={`Open ${dateLabel(day)}, ${events.length - 2} more habits`} onClick={() => onOpenDay(day)}>+{events.length - 2} more</button>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ul className="cal-key" aria-label="Time window colors">
        {windows.map(window => <li key={window} data-window={window}><i aria-hidden="true" />{window}</li>)}
        {holidayStatus && <li><i className="holiday-dot" aria-hidden="true" />{holidayStatus}</li>}
      </ul>
    </section>
  );
}
