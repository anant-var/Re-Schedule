import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { clockLabel, entryKey, shiftDay } from '../../shared/domain';
import { monthRows, moveMonth } from '../data/calendar-data';
import { formatDay, isRest, itemFor, itemsOn, ledger, monday, tierFor, timeFor, weekDays, weekly } from '../data/model';
import type { Item, PlannerProps, PlannerState } from '../data/model';
import { Art, Button, Heading, Icon, IconButton, Row, Segments, Sheet, c, f, s } from '../components/ui';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const signed = (value: number) => value > 0 ? '+' + value : String(value);
const checkIn = (state: PlannerState, item: Item, day: string) => state.entries[entryKey(item.id, day)];
const dateLabel = (day: string, today: string) => day === today ? 'Today' :
  day === shiftDay(today, -1) ? 'Yesterday' :
    formatDay(day, { month: 'short', day: 'numeric', year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric' });

function weekSummary(state: PlannerState, start: string) {
  const days = weekDays(start);
  const flexible = state.items.filter(item => itemFor(item, start).kind === 'weekly')
    .map(plan => ({ plan, item: itemFor(plan, start), ...weekly(state, plan, start) })).filter(h => h.target > 0);
  const daily = days.flatMap(day => itemsOn(state, day)
    .filter(h => h.kind !== 'task' && h.kind !== 'weekly' && (!isRest(state, day) || checkIn(state, h, day)?.done))
    .map(item => ({ item, day })));
  const completions = daily.filter(({ item, day }) => checkIn(state, item, day)?.done)
    .concat(flexible.flatMap(h => h.completed.slice(0, h.target).map(day => ({ item: itemFor(h.plan, day), day }))));
  const micro = completions.filter(({ item, day }) => item.kind !== 'limit' && tierFor(state, item, day) === 'Micro');
  return {
    days, daily, flexible, counts: days.map(day => completions.filter(log => log.day === day).length),
    done: completions.length, planned: daily.length + flexible.reduce((sum, h) => sum + h.target, 0),
    micro: micro.length, low: micro.filter(log => state.energy[log.day] === 'Low').length,
  };
}

function WeekChart({ summary, title, review }: {
  summary: ReturnType<typeof weekSummary>; title: string; review?: () => void;
}) {
  const { counts, done, planned, micro } = summary;
  const max = Math.max(...counts, 1);
  return <View style={[s.card, styles.chart]}>
    <View style={s.between}>
      <Text style={s.heading}>{title}</Text>
      {review && <Button label="Review" variant="plain" onPress={review} />}
    </View>
    <Text style={s.small}>{planned ? `${done} of ${planned} completed · ${micro} Micro` : 'No habits planned for this week.'}</Text>
    <View style={styles.bars} accessible accessibilityLabel={counts.map((n, i) => weekdays[i] + ' ' + n + ' completed').join(', ')}>
      {counts.map((n, i) => <View key={weekdays[i]} style={styles.column}>
        <View style={styles.track}>
          {n > 0 && <View style={[styles.fill, { height: n / max * 80 }]} />}
        </View>
        <Text style={styles.caption}>{weekdays[i]}</Text>
        <Text style={styles.count}>{n}</Text>
      </View>)}
    </View>
  </View>;
}

function Pager({ label, unit, move }: { label: string; unit: string; move: (by: number) => void }) {
  return <View style={s.row}>
    <Text style={[s.heading, styles.grow]} accessibilityLiveRegion="polite">{label}</Text>
    <IconButton name="left" label={'Previous ' + unit} onPress={() => move(-1)} />
    <IconButton name="right" label={'Next ' + unit} onPress={() => move(1)} />
  </View>;
}

function Review({ state, today, go, edit }: PlannerProps) {
  const [offset, setOffset] = useState(0);
  const [kept, setKept] = useState<string>();
  const week = weekSummary(state, shiftDay(monday(today), offset * 7));
  const { done, planned, days, flexible, micro, low } = week;
  const rest = days.filter(day => isRest(state, day)).length;
  const active = week.counts.filter(Boolean).length;
  const missed = week.daily.filter(({ item, day }) => item.kind === 'habit' && !item.end && day < today && !checkIn(state, item, day)?.done);
  const suggestion = missed.find(({ item }, i) => missed.some((entry, j) => j < i && item.id === entry.item.id))?.item;
  const period = formatDay(days[0]) + ' – ' + formatDay(days[6], { month: 'short', day: 'numeric', year: 'numeric' });
  return <>
    <Heading title="Weekly review" back={() => go('progress')} />
    <Pager label={period} unit="week" move={by => setOffset(value => value + by)} />
    <WeekChart summary={week} title={offset === 0 ? 'This week' : offset < 0 ? 'Past week' : 'Upcoming week'} />
    <View style={styles.group}>
      <Text style={s.heading}>{offset > 0 ? 'Your plan' : 'Your patterns'}</Text>
      {done > 0 ? <>
        <Text style={s.body}>You checked in on {active} {active === 1 ? 'day' : 'days'} and earned {done * 2} points.</Text>
        {micro > 0 && <Text style={s.body}>{micro} Micro {micro === 1 ? 'check-in earned' : 'check-ins earned'} {micro * 2} of those points.{low > 0 ? ` You chose Micro ${low === 1 ? 'once' : low + ' times'} on low-energy days.` : ''}</Text>}
      </> : <Text style={s.body}>{!planned ? 'There are no check-ins to review.' : offset < 0
        ? 'You can make a smaller version of a habit for busy days.' : 'Check in as you go. Each size earns the same credit.'}</Text>}
      {rest > 0 && <Text style={s.small}>{rest} rest {rest === 1 ? 'day' : 'days'} · No points lost for unfinished habits on rest days.</Text>}
    </View>
    {flexible.length > 0 && <View style={styles.group}>
      <Text style={s.heading}>Flexible goals</Text>
      {flexible.map(h => {
        const remaining = Math.max(0, h.target - h.completed.length);
        const result = !remaining ? 'Target reached' : offset < 0 ? remaining + ' short at close' : remaining + ' remaining';
        return <Row key={h.item.id} title={h.item.name} detail={`${h.completed.length} of ${h.target} days · ${result}`}
          onPress={() => go('history', h.item.id)} />;
      })}
    </View>}
    {suggestion && kept !== days[0] && <View style={[s.card, styles.suggestion]}>
      <Text style={s.heading}>Try a different time?</Text>
      <Text style={s.body}>You missed “{suggestion.name}” on {missed.filter(h => h.item.id === suggestion.id).length} days this week. Pick a time or a smaller version for your next check-in.</Text>
      <Button label="Review habit" onPress={() => edit(suggestion)} />
      <Button label="Keep current plan" variant="plain" onPress={() => setKept(days[0])} />
    </View>}
    {offset !== 0 && <Button label="Back to this week" variant="secondary" onPress={() => setOffset(0)} />}
    <Button label={planned ? 'See today’s plan' : 'Manage habits'} onPress={() => go(planned ? 'today' : 'habits')} />
  </>;
}

type Change = ReturnType<typeof ledger>['changes'][number];

function Changes({ list, today }: { list: Change[]; today: string }) {
  return <View>{list.map((change, i) => {
    const { label, day, delta, balance } = change;
    const split = label.lastIndexOf(' · ');
    const title = split === -1 ? label : label.slice(0, split);
    const detail = split === -1 ? '' : ' · ' + label.slice(split + 3);
    return <View key={day + '-' + i} style={[s.row, styles.change]} accessible>
      <Icon name={delta > 0 ? 'check' : 'calendar'} size={19} color={c.action} />
      <View style={styles.grow}>
        <Text style={s.bold}>{title}</Text>
        <Text style={s.small}>{dateLabel(day, today)}{detail} · Balance {balance}</Text>
      </View>
      <Text style={styles.amount}>{signed(delta)} {Math.abs(delta) === 1 ? 'pt' : 'pts'}</Text>
    </View>;
  })}</View>;
}

function Points({ state, today, go }: PlannerProps) {
  const [filter, setFilter] = useState('All');
  const [limit, setLimit] = useState(30);
  const { balance, changes } = ledger(state, today);
  const filtered = changes.filter(change => filter === 'All' || (filter === 'Earned' ? change.delta > 0 : change.delta < 0));
  return <>
    <Heading title="Point history" back={() => go('progress')} />
    <View style={styles.group}>
      <Text style={[s.title, styles.balance]}>{balance} points</Text>
      <Text style={s.body}>Each habit earns 2 points in any size. An unfinished habit costs 1 point when the day closes. Flexible goals settle at the end of the week.</Text>
    </View>
    <Segments label="Filter point history" options={['All', 'Earned', 'Deductions']} value={filter}
      onChange={value => { setFilter(value); setLimit(30); }} />
    {filtered.length ? <Changes list={filtered.slice(0, limit)} today={today} /> :
      <Text style={s.body}>{filter === 'Deductions' ? 'No deductions so far.' : 'Your completed habits will appear here.'}</Text>}
    {filtered.length > limit && <Button label="Show earlier changes" variant="secondary" onPress={() => setLimit(n => n + 30)} />}
    <Text style={s.small}>Starting balance · 100 points</Text>
    {!changes.length && <Button label="See today’s plan" onPress={() => go('today')} />}
  </>;
}

function Overview({ state, today, go, add, wide }: PlannerProps) {
  const { balance, changes } = ledger(state, today);
  const net = changes.reduce((sum, change) => change.day === today ? sum + change.delta : sum, 0);
  const weekly = weekSummary(state, monday(today));
  return <>
    <Heading title="Progress" right={<IconButton name="calendar" label="Habit history" onPress={() => go('history')} />} />
    <View style={[styles.overview, wide && styles.twoColumns]}>
      <View style={[styles.stack, wide && styles.grow]}>
        <View style={[s.between, styles.hero]}>
          <View style={[styles.group, styles.grow]}>
            <Text style={styles.heroLabel}>Point balance</Text>
            <Text style={styles.heroValue}>{balance} pts</Text>
            <Text style={styles.heroLabel}>{signed(net)} today · Started at 100</Text>
          </View>
          <Icon name="leaf" color="#B8DE98" size={60} />
        </View>
        <WeekChart title="This week" summary={weekly} review={() => go('review')} />
      </View>
      <View style={[styles.stack, wide && styles.grow]}>
        <View style={styles.group}>
          <Text style={s.heading}>Recent changes</Text>
          {changes.length ? <Changes list={changes.slice(0, 3)} today={today} /> : <>
            <Text style={s.body}>Your first check-in earns 2 points. Full, Mini and Micro all count the same.</Text>
            <Button label={weekly.planned ? 'See today’s plan' : 'Add a habit'}
              onPress={() => weekly.planned ? go('today') : add(today)} />
          </>}
        </View>
        <Button label="View point history" variant="secondary" onPress={() => go('points')} />
        <View>
          <Row icon="calendar" title="Habit history" detail="Explore a month or export your records" onPress={() => go('history')} />
          <Row icon="leaf" title="My garden" onPress={() => go('garden')} />
        </View>
      </View>
    </View>
  </>;
}

const statusKeys = {
  Full: ['F', c.action], Mini: ['M', '#BDDEBC'], Micro: ['μ', '#E6EED2'], Confirmed: ['✓', '#DDF1DF'],
  Rest: ['R', '#E5E5FA'], Missed: ['×', '#FFE2CC'], Flexible: ['~', c.pale],
  Open: ['○', c.white], Planned: ['P', c.white], Skipped: ['S', '#FFE2CC'], Unscheduled: ['–', '#EFF2EC'],
  Exceeded: ['!', '#FFE2CC'],
};

function dayStatus(state: PlannerState, item: Item, day: string, today: string): keyof typeof statusKeys {
  if (checkIn(state, item, day)?.done) return item.kind === 'limit' ? 'Confirmed' : tierFor(state, item, day);
  if (!itemsOn(state, day).some(h => h.id === item.id)) return 'Unscheduled';
  if (isRest(state, day)) return 'Rest';
  if (checkIn(state, item, day)?.skipped) return 'Skipped';
  if (item.kind === 'limit' && (checkIn(state, item, day)?.count ?? 0) > item.target) return 'Exceeded';
  if (item.kind === 'weekly') return 'Flexible';
  return day < today ? 'Missed' : day === today ? 'Open' : 'Planned';
}

async function exportHistory(month: string, rows: string[][]) {
  // A quoted cell can still be interpreted as a formula by a spreadsheet.
  const escape = (cell: string) => '"' + cell.replace(/^\s*[=+@-]/, "'$&").replaceAll('"', '""') + '"';
  const csv = rows.map(row => row.map(escape).join(',')).join('\r\n');
  if (Platform.OS !== 'web') {
    await Share.share({ message: csv, title: 'Habit history · ' + month });
    return;
  }
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  try {
    link.href = url;
    link.download = 'Re-Schedule-' + month + '.csv';
    link.click();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function History({ state, today, go, selectedId, add }: PlannerProps) {
  const choices = state.items.filter(item => item.kind !== 'task');
  const [id, setId] = useState(selectedId);
  const [day, setDay] = useState(today);
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState('');
  const habit = choices.find(h => h.id === id) ?? choices[0];
  const heading = <Heading title="Habit history" back={() => go('progress')} />;
  if (!habit) return <>
    {heading}
    <Text style={s.body}>Add your first habit to see check-ins, rest days and missed days on a calendar.</Text>
    <Button label="Add a habit" onPress={() => add(today)} />
  </>;
  const month = day.slice(0, 7);
  const weeks = monthRows(day);
  const dates = weeks.flat().filter(date => date.startsWith(month));
  const statuses = Object.fromEntries(dates.map(date => [date, dayStatus(state, itemFor(habit,date), date, today)]));
  const shownKeys = new Set(Object.values(statuses));
  const selected = statuses[day];
  const dated = itemFor(habit, day);
  const time = timeFor(state, dated, day);
  const monthLabel = formatDay(day, { month: 'long', year: 'numeric' });

  async function download() {
    setError('');
    const rows: string[][] = dates.map(date => [date, itemFor(habit,date).name, statuses[date]]);
    for (const week of weeks) {
      const sunday = week[6];
      const rule = itemFor(habit, sunday);
      if (rule.kind !== 'weekly' || sunday >= today || !sunday.startsWith(month)) continue;
      const { target, completed } = weekly(state, rule, sunday);
      if (completed.length < target) rows.push([sunday, rule.name, 'Weekly shortfall ' + (target - completed.length)]);
    }
    try {
      await exportHistory(month, [['Date', 'Habit', 'Status'], ...rows]);
    } catch {
      setError('This month could not be exported. Try again.');
    }
  }

  return <>
    {heading}
    <Pressable accessibilityRole="button" accessibilityLabel={'Choose habit, ' + habit.name}
      onPress={() => setChoosing(true)} style={({ pressed }) => [s.row, styles.picker, pressed && styles.pressed]}>
      <Art name={habit.icon} size={36} />
      <Text style={[s.bold, styles.grow]}>{habit.name}{habit.end ? ' (archived)' : ''}</Text>
      <Icon name="down" />
    </Pressable>
    <View style={styles.group}>
      <Pager label={monthLabel} unit="month" move={by => setDay(date => moveMonth(date, by))} />
      <View style={styles.gridRow}>{weekdays.map(d => <Text style={[styles.caption, styles.grow]} key={d}>{d}</Text>)}</View>
      {weeks.map(week => <View key={week[0]} style={styles.gridRow}>
        {week.map(date => {
          if (!date.startsWith(month)) return <View key={date} style={styles.grow} />;
          const result = statuses[date];
          const [mark, color] = statusKeys[result];
          const ink = result === 'Full' ? c.white : c.ink;
          return <Pressable key={date} accessibilityRole="button" accessibilityState={{ selected: date === day }}
            accessibilityLabel={formatDay(date, { dateStyle: 'full' }) + ', ' + result}
            onPress={() => setDay(date)} style={({ pressed }) => [styles.grow, pressed && styles.pressed]}>
            <View style={[styles.cell, { backgroundColor: color }, date === day && styles.selected, date === day && result === 'Full' && styles.fullSelected]}>
              <Text style={[styles.count, { color: ink }]}>{Number(date.slice(-2))}</Text>
              <Text style={[styles.caption, { color: ink }]}>{mark}</Text>
            </View>
          </Pressable>;
        })}
      </View>)}
    </View>
    <View style={styles.legend}>
      {Array.from(shownKeys, name => <Text key={name} style={s.small}>{statusKeys[name][0]} {name}</Text>)}
    </View>
    <View style={styles.group} accessibilityLiveRegion="polite">
      <Text style={s.heading}>{formatDay(day, { weekday: 'long', month: 'short', day: 'numeric' })} · {selected}</Text>
      {selected !== 'Rest' && selected !== 'Unscheduled' && <Text style={s.body}>
        {dated.name !== habit.name ? dated.name + ' · ' : ''}
        {time ? clockLabel(time) : dated.window} · {dated.kind === 'limit'
          ? `${checkIn(state, dated, day)?.count ?? 0} of ${dated.target} ${dated.unit}`
          : dated.versions[tierFor(state, dated, day)]}
      </Text>}
      {dated.kind === 'weekly' && <Text style={s.small}>Weekly goals are reviewed on Sunday. Unused days do not count as misses.</Text>}
    </View>
    {error ? <Text accessibilityRole="alert" style={s.body}>{error}</Text> : null}
    <Button label={(Platform.OS === 'web' ? 'Export ' : 'Share ') + formatDay(day, { month: 'long' }) + ' as CSV'}
      onPress={download} />
    {day !== today && <Button label="Back to today" variant="plain" onPress={() => setDay(today)} />}
    {choosing && <Sheet title="Choose a habit" onClose={() => setChoosing(false)}>
      {choices.map(h => <Row key={h.id} title={h.name} detail={h.end ? 'Archived' : h.window}
        right={h.id === habit.id ? <Icon name="check" /> : undefined}
        onPress={() => { setId(h.id); setChoosing(false); }} />)}
    </Sheet>}
  </>;
}

function Habits({ state, today, go, add, edit, save }: PlannerProps) {
  const [tab, setTab] = useState('Active');
  const [archive, setArchive] = useState<Item>();
  const active = tab === 'Active';
  const items = state.items.filter(h => h.kind !== 'task' && Boolean(h.end) !== active)
    .map(plan => itemFor(plan,today));
  const groups = [
    { label: 'Daily routines', items: items.filter(item => item.kind === 'habit') },
    { label: 'Flexible goals', items: items.filter(item => item.kind === 'weekly') },
    { label: 'Daily limits', items: items.filter(item => item.kind === 'limit') },
  ];
  function summary(habit: Item) {
    if (habit.end) return 'Archived · View history';
    const pending = state.items.find(item => item.id === habit.id)?.history?.at(-1)?.until;
    if (pending && pending > today) return 'Changes start ' + formatDay(pending);
    if (habit.kind === 'limit') return 'Up to ' + habit.target + ' ' + habit.unit;
    if (habit.kind === 'weekly') {
      const { target, completed } = weekly(state, habit, today);
      return target ? `${completed.length} of ${target} days this week` : `${habit.target} days per week`;
    }
    const days = habit.days.length === 7 ? 'Daily' : habit.days.map(n => weekdays[n]).join(', ');
    return (habit.time ? clockLabel(habit.time) : habit.window) + ' · ' + days;
  }
  function confirm(item: Item) {
    const end = checkIn(state, item, today)?.done ? shiftDay(today, 1) : today;
    const next = state.items.map(h => h.id === item.id ? { ...h, end } : h);
    const reminders = { ...state.reminders };
    delete reminders[item.id];
    const timer = state.timer?.id === item.id ? undefined : state.timer;
    if (save({ ...state, items: next, reminders, timer }, 'Habit archived. Your history is saved.')) setArchive(undefined);
  }
  return <>
    <Heading title="My habits" back={() => go('more')} right={<IconButton label="Add a habit" name="plus" onPress={() => add(today)} />} />
    <Segments value={tab} label="Habit status" options={['Active', 'Archived']} onChange={setTab} />
    {groups.map(group => group.items.length > 0 && <View style={styles.group} key={group.label}>
      <Text style={s.heading}>{group.label}</Text>
      {group.items.map(habit => <View key={habit.id} style={[s.card, s.row, styles.item]}>
        <Pressable accessibilityRole="button" accessibilityLabel={'View history for ' + habit.name + ', ' + summary(habit)}
          style={({ pressed }) => [s.row, styles.grow, pressed && styles.pressed]} onPress={() => go('history', habit.id)}>
          <Art name={habit.icon} size={40} />
          <View style={styles.grow}>
            <Text style={s.bold}>{habit.name}</Text>
            <Text style={s.small}>{summary(habit)}</Text>
          </View>
          {!active && <Icon name="right" size={18} />}
        </Pressable>
        {active && <>
          <Button label="Edit" variant="secondary" onPress={() => edit(habit)} />
          <IconButton name="archive" label={'Archive ' + habit.name} onPress={() => setArchive(habit)} />
        </>}
      </View>)}
    </View>)}
    {!items.length && <Text style={s.body}>{active ? 'No active habits. Start with one small step for today.' : 'No archived habits yet.'}</Text>}
    <Text style={s.small}>Archiving a habit stops future plans and keeps past check-ins.</Text>
    {active && <Button label="Add a habit" onPress={() => add(today)} />}
    {archive && <Sheet title="Archive habit?" onClose={() => setArchive(undefined)}>
      <Text style={s.body}>{archive.name} will leave your active habits. Your check-ins and points will stay in history.</Text>
      <Button label="Archive habit" variant="danger" onPress={() => confirm(archive)} />
      <Button label="Cancel" variant="plain" onPress={() => setArchive(undefined)} />
    </Sheet>}
  </>;
}

export default function Progress(props: PlannerProps) {
  switch (props.page) {
    case 'review': return <Review {...props} />;
    case 'points': return <Points {...props} />;
    case 'history': return <History {...props} />;
    case 'habits': return <Habits {...props} />;
    default: return <Overview {...props} />;
  }
}

const styles = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  overview: { gap: 20 },
  twoColumns: { flexDirection: 'row', gap: 32 },
  stack: { gap: 16 },
  group: { gap: 8 },
  hero: { padding: 20, minHeight: 144, backgroundColor: c.action, borderRadius: 17 },
  heroLabel: { fontFamily: f.medium, fontSize: 14, color: c.white },
  heroValue: { fontFamily: f.serif, fontSize: 40, color: c.white, fontVariant: ['tabular-nums'] },
  chart: { gap: 4 },
  suggestion: { gap: 12, backgroundColor: c.pale },
  bars: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 12 },
  column: { flex: 1, alignItems: 'center', gap: 4, minWidth: 0 },
  track: { width: '68%', maxWidth: 36, height: 80, justifyContent: 'flex-end', borderRadius: 7, backgroundColor: '#EFF2EC' },
  fill: { backgroundColor: '#338464', borderRadius: 7 },
  caption: { color: c.muted, fontFamily: f.medium, fontSize: 12, textAlign: 'center' },
  count: { color: c.ink, fontFamily: f.bold, fontSize: 13, fontVariant: ['tabular-nums'] },
  balance: { color: c.action },
  change: { paddingVertical: 14, borderBottomColor: c.line, borderBottomWidth: 1, gap: 12 },
  amount: { color: c.action, fontFamily: f.medium, fontSize: 14, fontVariant: ['tabular-nums'] },
  picker: { padding: 10, backgroundColor: c.white, borderWidth: 1, borderRadius: 12, borderColor: c.line },
  gridRow: { flexDirection: 'row', alignItems: 'stretch' },
  cell: { flexGrow: 1, minHeight: 46, borderRadius: 9, marginHorizontal: 2, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  selected: { borderColor: c.ink },
  fullSelected: { borderColor: '#B8DE98' },
  legend: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  item: { padding: 12 },
  pressed: { opacity: 0.72 },
});
