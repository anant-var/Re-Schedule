import { useEffect, useRef, useState } from 'react';
import type { ComponentRef, RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, useWindowDimensions, View } from 'react-native';
import { entryKey, indiaTime, shiftDay } from '../../shared/domain';
import { fitsDay, formatDay, weekDays } from '../data/model';
import type { PlannerProps } from '../data/model';
import { Button, Heading, Icon, IconButton, Segments, Sheet, c, f, s } from '../components/ui';
import { clock, monthRows, moveMonth, openings, overlaps, plansOn, sources, timeGroups } from '../data/calendar-data';
import type { Plan } from '../data/calendar-data';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const modes = ['Month', 'Week', 'Day', 'Agenda'];
const range = (day: string) => days.map((_, i) => shiftDay(day, i));
const dateLabel = (day: string) => formatDay(day, { weekday: 'long', month: 'short', day: 'numeric' });
const timeLabel = (plan: Plan) => plan.start < 0 ? 'Anytime' : clock(plan.start) + ' – ' + clock(plan.start + plan.duration);
const eventLabel = (plan: Plan) => [plan.name, sources[plan.key].name, timeLabel(plan), dateLabel(plan.day), plan.status].join(', ');
const dayLabel = (day: string, plans: Plan[]) => [dateLabel(day), plans.length + (plans.length === 1 ? ' plan' : ' plans'),
  ...new Set(plans.map(p => sources[p.key].name))].join(', ');
const feedback = ({ pressed }: { pressed: boolean }) => pressed ? { opacity: 0.65 } : null;
type Select = (plan: Plan) => void;
type FilterProps = Pick<PlannerProps, 'state' | 'save'>;
type GridProps = {
  today: string; selected: string; select: (day: string) => void;
  events: (day: string) => Plan[]; inspect: Select; highlight?: string;
};

function Dot({ source }: { source: keyof typeof sources }) {
  return <View style={[styles.dot, { backgroundColor: sources[source].color }]} />;
}

function SourceList({ state, save, connections, compact }: FilterProps & { connections: () => void; compact?: boolean }) {
  function filter(id: string, source: Plan['key'], title: string, detail: string) {
    const key = 'hidden-' + id;
    const visible = !state.sources.includes(key);
    return <View style={[s.row, styles.filter, compact && { minHeight: 44 }]} key={id}>
      <Dot source={source} />
      <View style={styles.stretch}>
        <Text style={compact ? styles.medium : s.bold}>{title}</Text>
        {!compact && <Text style={s.small}>{detail}</Text>}
      </View>
      <Switch value={visible} accessibilityLabel={'Show ' + title}
        trackColor={{ true: c.action, false: '#AFBEB5' }} thumbColor={c.white}
        onValueChange={show => { save({ ...state, sources: show
          ? state.sources.filter(value => value !== key) : [...state.sources, key] }); }} />
    </View>;
  }

  return <View style={{ gap: compact ? 8 : 16 }}>
    {compact ? <Text style={s.heading}>My calendars</Text> : <Text style={s.body}>Choose which plans to show. Hidden calendars are excluded when looking for free time.</Text>}
    <View>
      {filter('habits', 'local', 'My habits', 'Daily habits, weekly goals and limits')}
      {filter('tasks', 'local', 'Tasks', 'One-off plans')}
      {state.sources.includes('google') && filter('google', 'google', 'Google · Sample', 'Work calendar · Read only')}
      {state.sources.includes('notion') && filter('notion', 'notion', 'Notion · Sample', 'Design tasks · Read only')}
    </View>
    <Button label="Manage connections" variant="secondary" onPress={connections} />
  </View>;
}

function Connections({ state, save }: FilterProps) {
  return <>
    <Text style={s.body}>Try sample events alongside your plans. These examples stay on this device and use no external accounts.</Text>
    {(['google', 'notion'] as const).map(key => {
      const source = sources[key];
      const active = state.sources.includes(key);
      const title = key === 'google' ? 'Work' : 'Design tasks';
      return <View key={key} style={[s.card, { gap: 12 }]}>
        <View style={s.row}><Dot source={key} /><Text style={s.heading}>{source.name}</Text></View>
        <Text style={s.body}>{title} · {key === 'google' ? 'Meetings and workshops' : 'Plans from the due date field'}</Text>
        <Button label={(active ? 'Remove' : 'Add') + ' ' + source.name + ' sample'} variant={active ? 'secondary' : 'primary'}
          onPress={() => {
            const others = state.sources.filter(v => v !== key && v !== 'hidden-' + key);
            save({ ...state, sources: active ? others : [...others, key] }, title + (active ? ' removed.' : ' added.'));
          }} />
      </View>;
    })}
    <Text style={s.small}>Sample events are read only and never affect your points.</Text>
  </>;
}

function DayList({ day, today, plans, inspect, add, highlight }: Pick<GridProps, 'today' | 'inspect' | 'highlight'> & {
  day: string; plans: Plan[]; add: PlannerProps['add'];
}) {
  return <View style={{ gap: 8 }}>
    <View style={s.between}>
      <Text accessibilityRole="header" style={[s.heading, styles.stretch]}>{dateLabel(day)}</Text>
      {day >= today && <IconButton name="plus" label={'Add plan on ' + dateLabel(day)} onPress={() => add(day)} />}
    </View>
    {!plans.length && <Text style={s.small}>No plans showing for this day.</Text>}
    {plans.map(p => <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={eventLabel(p)}
      onPress={() => inspect(p)} style={state => [s.row, styles.planRow, p.id === highlight && styles.selectedRow, feedback(state)]}>
      <View style={{ width: 66 }}>
        <Text style={styles.medium}>{p.start < 0 ? 'Anytime' : clock(p.start)}</Text>
        {p.duration > 0 && <Text style={s.small}>{p.duration} min</Text>}
      </View>
      <View style={[styles.bar, { backgroundColor: sources[p.key].color }]} />
      <View style={styles.stretch}>
        <Text style={s.bold}>{p.name}</Text>
        <Text style={s.small}>{sources[p.key].name} · {p.status}</Text>
      </View>
      <Icon name="right" size={16} color={c.muted} />
    </Pressable>)}
  </View>;
}

function DateCircle({ day, today, selected, mini }: { day: string; today: string; selected: string; mini?: boolean }) {
  return <View style={[styles.circle, mini && styles.miniCircle, day === today && styles.todayCircle, day === selected && styles.activeCircle]}>
    <Text style={[styles.number, mini && styles.miniType, day.slice(0, 7) !== selected.slice(0, 7) && { color: c.muted }, day === selected && { color: c.white }]}>
      {Number(day.slice(-2))}
    </Text>
  </View>;
}

function MonthGrid({ today, selected, select, events, inspect, highlight, expanded, mini }: GridProps & { expanded: boolean; mini?: boolean }) {
  return <View style={expanded && styles.stretch}>
    <View style={styles.columns}>{days.map(day => <Text key={day} style={[s.small, styles.weekday, mini && styles.miniType]}>{mini ? day.slice(0, 1) : day}</Text>)}</View>
    {monthRows(selected).map(week => <View key={week[0]} style={[styles.columns, expanded && styles.stretch]}>
      {week.map(day => {
        const plans = events(day);
        const date = <DateCircle selected={selected} day={day} today={today} mini={mini} />;
        const selectedDate = day === selected;
        const props = { accessibilityLabel: dayLabel(day, plans), accessibilityState: { selected: selectedDate }, onPress: () => select(day) };
        if (!expanded) return <Pressable key={day} accessibilityRole="button" {...props} style={state => [styles.monthDay, mini && { minHeight: 30 }, feedback(state)]}>
          {date}
          {!mini && <View style={styles.dots}>
            {Array.from(new Set(plans.map(p => p.key))).map(source => <Dot key={source} source={source} />)}
          </View>}
        </Pressable>;
        return <View key={day} style={[styles.monthCell, selectedDate && styles.selectedRow]}>
          <Pressable accessibilityRole="button" {...props} style={feedback}>{date}</Pressable>
          {plans.slice(0, 2).map(p => <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={eventLabel(p)}
            onPress={() => inspect(p)} style={state => [styles.monthPlan, { backgroundColor: sources[p.key].tint },
              selectedDate && p.id === highlight && styles.outline, feedback(state)]}>
            <Text numberOfLines={1} style={[styles.label, { color: sources[p.key].ink }]}>{p.start < 0 ? '' : clock(p.start) + ' '}{p.name}</Text>
          </Pressable>)}
          {plans.length > 2 && <Pressable accessibilityRole="button" {...props} style={feedback}>
            <Text style={s.small}>+{plans.length - 2} more</Text>
          </Pressable>}
        </View>;
      })}
    </View>)}
  </View>;
}

const hourHeight = 64;
const hours = Array.from({ length: 24 }, (_, hour) => hour);
const pixels = (minute: number) => minute * hourHeight / 60;

function Timeline({ today, selected, select, events, inspect, highlight, single, width, showList, anchorRef, now, add }: GridProps & {
  single: boolean; width: number; showList: (day: string) => void;
  anchorRef: RefObject<number | null>; now: ReturnType<typeof indiaTime>; add: PlannerProps['add'];
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const restored = useRef(false);
  const week = weekDays(selected);
  const visible = single ? [selected] : week;
  const axis = single || width > 650 ? 64 : 38;
  const column = (width - axis) / visible.length;
  const { fontScale } = useWindowDimensions();
  const compact = column < 90;
  const plans = visible.flatMap(events);
  const first = Math.min(...plans.filter(p => p.start >= 0).map(p => p.start), 495);
  const current = now.hour * 60 + now.minute;

  function openDate(day: string) {
    if (day === selected) showList(day);
    else select(day);
  }
  function block(items: Plan[], allDay = false) {
    const plan = items[0];
    const { color, tint, ink } = sources[plan.key];
    const count = items.length > 1;
    const label = count ? items.length + (compact ? '' : ' plans') : plan.name;
    const title = count || !compact ? label : fontScale > 1.2 ? '1' : label.replace(/^(Take a |Read a |Write in )/i, '');
    return <Pressable key={plan.id} accessibilityRole="button"
      accessibilityLabel={count ? dayLabel(plan.day, items) : eventLabel(plan)}
      onPress={() => count ? showList(plan.day) : inspect(plan)}
      style={state => [styles.block, { backgroundColor: tint, borderLeftColor: color, paddingHorizontal: compact ? 2 : 6 },
        plan.day === selected && items.some(e => e.id === highlight) && styles.outline, feedback(state)]}>
      <Text numberOfLines={1} style={[styles.label, { color: ink, fontSize: compact ? 10 : 13 }]}>{title}</Text>
      {!allDay && !count && !compact && <Text style={[styles.caption, { color: ink }]} numberOfLines={1}>{timeLabel(plan)}</Text>}
    </Pressable>;
  }

  return <View style={styles.stretch}>
    <View style={styles.columns}>
      {!single && <Text style={[s.small, { width: axis, alignSelf: 'center' }]}>IST</Text>}
      {week.map((day, i) => <Pressable key={day} accessibilityRole="button" accessibilityLabel={dayLabel(day, events(day))}
        accessibilityState={{ selected: day === selected }} onPress={() => openDate(day)}
        style={state => [styles.stripDay, day === selected && styles.selectedRow, feedback(state)]}>
        <Text style={styles.caption}>{days[i]}</Text>
        <DateCircle day={day} selected={selected} today={today} />
      </Pressable>)}
    </View>
    <View style={[styles.columns, styles.anytime]}>
      <Text style={[styles.caption, { width: axis, alignSelf: 'center' }]}>{axis === 38 ? 'Any' : 'Anytime'}</Text>
      {visible.map(day => {
        const flexible = events(day).filter(p => p.start < 0);
        return <View key={day} style={[styles.flexible, day === selected && styles.selectedRow]}>
          {flexible.length > 0 ? block(flexible, true) : day >= today &&
            <Pressable style={state => [styles.addSlot, feedback(state)]} accessibilityRole="button" onPress={() => add(day)}
              accessibilityLabel={'Add a flexible plan on ' + dateLabel(day)}><Icon name="plus" size={14} color={c.muted} /></Pressable>}
        </View>;
      })}
    </View>
    <ScrollView style={styles.stretch} ref={scroll} showsVerticalScrollIndicator={false}
      onContentSizeChange={() => {
        if (restored.current) return;
        const start = Math.max(0, first - 30);
        scroll.current?.scrollTo({ y: anchorRef.current ?? pixels(start), animated: false });
        restored.current = true;
      }}
      scrollEventThrottle={100} onScroll={e => { anchorRef.current = e.nativeEvent.contentOffset.y; }}>
      <View style={[styles.columns, { height: 24 * hourHeight + 60, paddingTop: 12 }]}>
        <View style={{ width: axis }}>
          {hours.map(hour => <Text key={hour} style={[styles.caption, { height: hourHeight, top: -8 }]}>
            {clock(hour * 60).slice(0, axis === 38 ? 2 : 5)}
          </Text>)}
        </View>
        {visible.map(day => <View key={day} style={[styles.timeColumn, day === selected && styles.selectedRow]}>
          {hours.map(hour => <View key={hour} style={styles.rule} />)}
          {day >= today && <Pressable accessibilityRole="button" accessibilityLabel={'Add a timed plan on ' + dateLabel(day)}
            onPress={e => {
              const hour = Math.floor(e.nativeEvent.locationY / hourHeight);
              add(day, Number.isFinite(hour) && hour >= 0 && hour < 24 ? clock(hour * 60) : undefined);
            }} style={StyleSheet.absoluteFill} />}
          {timeGroups(events(day), 43).map(group => {
            const items = group.items;
            const stacked = items.length * 90 > column && items.length > 1;
            return (stacked ? [items[0]] : items).map((plan, index) => {
              const columns = stacked ? 1 : items.length;
              return <View key={plan.id} style={{
                position: 'absolute', top: pixels(plan.start) + 1, paddingHorizontal: 1,
                left: `${index * 100 / columns}%`, width: `${100 / columns}%`,
                height: Math.max(44, pixels(Math.min(1440, stacked ? group.end : plan.start + plan.duration) - plan.start) - 2),
              }}>{block(stacked ? items : [plan])}</View>;
            });
          })}
          {now.day === day && <View pointerEvents="none" style={[styles.now, { top: pixels(current) }]}>
            <View style={[styles.dot, { backgroundColor: c.red, top: -3 }]} />
          </View>}
        </View>)}
      </View>
    </ScrollView>
    <Pressable accessibilityRole="button" accessibilityLabel={'See all plans for ' + dateLabel(selected)} onPress={() => showList(selected)}
      style={state => [s.between, styles.footer, feedback(state)]}>
      <Text style={styles.medium}>{dateLabel(selected)}</Text>
      <View style={s.row}><Text style={s.small}>View plans</Text><Icon name="right" size={16} /></View>
    </Pressable>
  </View>;
}

function EventDetails({ plan, plans, state, save, today, open, add, close, inspect, now }: Pick<PlannerProps, 'state' | 'save' | 'today' | 'open' | 'add'> & {
  plan: Plan; plans: Plan[]; close: () => void; inspect: Select; now: ReturnType<typeof indiaTime>;
}) {
  const [choice, setChoice] = useState<number>();
  const [limit, setLimit] = useState(2);
  const [error, setError] = useState('');
  const busy = plans.filter(p => p.id !== plan.id && p.start >= 0);
  const conflict = plan.start < 0 ? undefined : busy.find(p => overlaps(plan, p));
  const editable = !!plan.item && !plan.done && plan.duration > 0 && plan.day >= today;
  const first = now.day === plan.day ? now.hour * 60 + now.minute + 1 : plan.day < now.day ? 1440 : 0;
  const alternatives = editable ? openings(plan.duration, busy, first, plan.start)
    .filter(slot => fitsDay(plan.item!,clock(slot))) : [];
  const selected = choice ?? alternatives[0];
  const shown = alternatives.slice(0, limit);
  if (choice !== undefined && alternatives.includes(choice) && !shown.includes(choice)) shown[shown.length - 1] = choice;
  const end = plan.start + plan.duration;
  const gap = Math.min(...busy.filter(p => p.start + p.duration > end).map(p => p.start), 1440) - end;

  function move() {
    const current = indiaTime();
    if (!editable || !alternatives.includes(selected) || current.day > plan.day ||
        (current.day === plan.day && current.hour * 60 + current.minute >= selected)) {
      setError('This time is no longer available. Choose another slot.');
      return;
    }
    const key = entryKey(plan.id, plan.day);
    const entry = { ...state.entries[key], time: clock(selected) };
    if (save({ ...state, entries: { ...state.entries, [key]: entry } }, plan.name + ' moved to ' + clock(selected) + '.')) close();
    else setError('This move could not be saved. Check your changes and try again.');
  }

  function panel(p: Plan) {
    return <View style={[styles.eventDetail, { backgroundColor: sources[p.key].tint, borderLeftColor: sources[p.key].color }]}>
      <Text style={[s.small, { color: sources[p.key].ink }]}>{sources[p.key].name} · {p.status}</Text>
      <Text style={[s.bold, { color: sources[p.key].ink, fontSize: conflict ? 16 : 21 }]}>{p.name}</Text>
      <Text style={[s.small, { color: sources[p.key].ink }]}>{timeLabel(p)}</Text>
    </View>;
  }

  return <Sheet title={editable && conflict ? 'Find a time' : 'Event details'} onClose={close}>
    <Text style={s.heading}>{dateLabel(plan.day)}</Text>
    {!!conflict && <Text style={s.body}>These plans overlap.</Text>}
    <View style={[s.row, { alignItems: 'stretch' }]}>{panel(plan)}{conflict && panel(conflict)}</View>
    {editable && <>
      <Text style={s.heading}>{plan.start < 0 ? 'Choose a start time' : 'Available times'}</Text>
      {alternatives.length > 0 ? <>
        <View style={styles.slots}>
          {shown.map(slot =>
            <Pressable key={slot} accessibilityRole="button" accessibilityState={{ selected: selected === slot }}
              onPress={() => { setChoice(slot); setLimit(2); setError(''); }} style={state => [styles.slot,
                slot === selected && { backgroundColor: c.action }, feedback(state)]}>
              <Text style={[styles.medium, slot === selected && { color: c.white }]}>{clock(slot)} – {clock(slot + plan.duration)}</Text>
            </Pressable>)}
        </View>
        {alternatives.length > limit && <Button variant="plain" label="More times" onPress={() => setLimit(limit + 8)} />}
        <Text style={s.small}>Only this occurrence will move. Other days keep their usual times.</Text>
        {error ? <Text accessibilityRole="alert" style={[s.body, { color: c.red }]}>{error}</Text> : null}
        <Button label={'Move to ' + clock(selected)} disabled={!alternatives.includes(selected)} onPress={move} />
      </> : <Text style={s.body}>No openings left for {plan.duration} minutes on this day.</Text>}
    </>}
    {plan.item ? <Button label={plan.day === today ? 'Open ' + plan.name : 'View plan'} variant="secondary"
      onPress={() => { if (plan.item) { close(); open(plan.item, plan.day); } }} /> : <>
      <Text style={s.body}>{plan.key === 'google' ? 'Work calendar' : 'Design tasks · Due date'} · Read only</Text>
      <Text style={s.small}>This is a sample event. It earns no points.</Text>
      {conflict?.item && !conflict.done && plan.day >= today &&
        <Button label={'Find a time for ' + conflict.name} onPress={() => inspect(conflict)} />}
      {plan.day >= today && gap > 0 && end >= first && <>
        <Text style={s.body}>You have {gap} minutes free after this event.</Text>
        <Button label={'Plan something at ' + clock(end)} variant="secondary" onPress={() => { close(); add(plan.day, clock(end)); }} />
      </>}
    </>}
  </Sheet>;
}

type Panel = 'sources' | 'connections' | 'list' | 'event';

export default function Calendar({ state, today, page, go, save, open, add, selectedId, wide }: PlannerProps) {
  const [mode, setMode] = useState(wide ? 'Week' : 'Month');
  const [chosen, setChosen] = useState<string>();
  const [highlight, setHighlight] = useState(selectedId);
  const [panel, setPanel] = useState<Panel | undefined>(selectedId ? 'event' : undefined);
  const [width, setWidth] = useState(350);
  const [now, setNow] = useState(() => indiaTime());
  const anchorRef = useRef<number | null>(null);
  const { fontScale } = useWindowDimensions();
  const selected = chosen ?? (selectedId ? today : now.day);
  const expanded = wide && width >= 680 && fontScale <= 1.25;
  const split = !expanded && width >= 720;
  const events = (day: string) => plansOn(state, day);
  const plans = events(selected);
  const event = plans.find(p => p.id === highlight);
  const close = () => setPanel(undefined);
  const connections = () => setPanel('connections');
  const select = (day: string) => {
    setChosen(day);
    if (day !== selected) setHighlight(undefined);
  };
  const showList = (day: string) => { select(day); setPanel('list'); };
  const inspect = (plan: Plan) => {
    setChosen(plan.day);
    setHighlight(plan.id);
    setPanel('event');
  };
  const navigate = (direction: number) => {
    if (mode === 'Month') select(moveMonth(selected, direction));
    else select(shiftDay(selected, direction * (mode === 'Day' ? 1 : 7)));
  };
  const grid = { today:now.day, selected, select, events, inspect, highlight };
  const filters = { state, save, connections };
  const dayList = (day: string) => <DayList day={day} today={today} inspect={inspect} add={add}
    plans={events(day)} highlight={day === selected ? highlight : undefined} />;

  useEffect(() => {
    const refresh = setInterval(() => setNow(indiaTime()), 30_000);
    return () => clearInterval(refresh);
  }, []);

  const connectionsSheet = <Sheet title="Connections" onClose={() => setPanel(page === 'sources' || wide ? undefined : 'sources')}>
    <Connections state={state} save={save} />
  </Sheet>;
  if (page === 'sources') return <>
    <Heading title="My calendars" back={() => go('more')} />
    <SourceList {...filters} />
    {panel === 'connections' && connectionsSheet}
  </>;
  const switcher = <Segments options={modes} value={mode} onChange={setMode} label="Calendar view" />;
  const sourcesButton = <IconButton name="sliders" label="My calendars" onPress={() => setPanel('sources')} />;
  const controls = <View style={[styles.columns, { alignItems: 'center', gap: 4 }]}>
    <Button label="Today" onPress={() => select(now.day)} variant="secondary" />
    <IconButton name="left" label={'Previous ' + (mode === 'Agenda' ? 'week' : mode.toLowerCase())} onPress={() => navigate(-1)} />
    <IconButton name="right" label={'Next ' + (mode === 'Agenda' ? 'week' : mode.toLowerCase())} onPress={() => navigate(1)} />
  </View>;
  const month = <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[wide ? s.title : s.heading, styles.stretch]}>
    {formatDay(selected, { month: width < 340 ? 'short' : 'long', year: 'numeric' })}
  </Text>;

  return <View style={[styles.stretch, styles.outer, wide && styles.desktop]}>
    {wide && <ScrollView style={styles.side} contentContainerStyle={{ gap: 20 }}>
      <Button label="Add plan" icon="plus" onPress={() => add(selected < today ? today : selected)} />
      {fontScale < 1.3 && <View>
        <View style={s.between}>
          <Text style={[s.bold, styles.stretch]}>{formatDay(selected, { month: 'short', year: 'numeric' })}</Text>
          <IconButton name="left" label="Previous month in date picker" onPress={() => select(moveMonth(selected, -1))} />
          <IconButton name="right" label="Next month in date picker" onPress={() => select(moveMonth(selected, 1))} />
        </View>
        <MonthGrid {...grid} expanded={false} mini />
      </View>}
      <SourceList compact {...filters} />
    </ScrollView>}
    <View style={[styles.stretch, { gap: 12 }]} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      {wide && width >= 870 ? <View style={s.between}>
        {month}{controls}<View style={{ width: 350 }}>{switcher}</View>{sourcesButton}
      </View> : <>
        <Heading title="Calendar" right={sourcesButton} />
        {switcher}
        <View style={s.between}>{month}{controls}</View>
      </>}
      {mode === 'Month' && <ScrollView style={styles.stretch} contentContainerStyle={[{ flexGrow: 1, gap: 16 }, split && styles.columns]}>
        <View style={expanded ? styles.fullMonth : split ? styles.stretch : undefined}>
          <MonthGrid {...grid} expanded={expanded} select={expanded ? showList : select} />
        </View>
        {!expanded && <View style={[styles.agenda, split && styles.stretch]}>{dayList(selected)}</View>}
      </ScrollView>}
      {(mode === 'Week' || mode === 'Day') && <Timeline {...grid} single={mode === 'Day'} now={now} width={width}
        anchorRef={anchorRef} showList={showList} add={add} />}
      {mode === 'Agenda' && <ScrollView key={selected} style={styles.stretch} contentContainerStyle={{ gap: 16 }}>
        {range(selected).map(day => <View style={styles.agenda} key={day}>{dayList(day)}</View>)}
      </ScrollView>}
      {panel === 'sources' && <Sheet title="My calendars" onClose={close}><SourceList {...filters} /></Sheet>}
      {panel === 'connections' && connectionsSheet}
      {panel === 'list' && <Sheet title="Day plan" onClose={close}>
        <DayList day={selected} plans={plans} today={today} highlight={highlight} inspect={inspect}
          add={day => { close(); add(day); }} />
      </Sheet>}
      {panel === 'event' && event && <EventDetails key={event.id} plan={event} plans={plans} state={state}
        save={save} today={today} open={open} add={add} close={close} inspect={inspect} now={now} />}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  outer: { padding: 20 },
  desktop: { flexDirection: 'row', gap: 24, padding: 24 },
  side: { width: 216, flexGrow: 0, flexShrink: 0, paddingRight: 20, borderColor: c.line, borderRightWidth: 1 },
  columns: { flexDirection: 'row' },
  stretch: { flex: 1, minWidth: 0 },
  medium: { fontFamily: f.medium, color: c.ink, fontSize: 14, fontVariant: ['tabular-nums'] },
  caption: { fontFamily: f.medium, color: c.muted, fontSize: 12, fontVariant: ['tabular-nums'] },
  label: { fontFamily: f.bold, fontSize: 12 },
  filter: { paddingVertical: 8, minHeight: 64, borderBottomWidth: 1, borderColor: c.line },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dots: { flexDirection: 'row', height: 9, alignItems: 'center', gap: 3 },
  agenda: { borderTopWidth: 1, borderColor: c.line, paddingVertical: 8 },
  planRow: { minHeight: 52, paddingVertical: 4, gap: 12 },
  selectedRow: { backgroundColor: c.pale },
  bar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  circle: { minWidth: 32, minHeight: 32, borderRadius: 20, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  miniCircle: { minWidth: 24, minHeight: 24 },
  miniType: { fontSize: 12 },
  todayCircle: { borderWidth: 1, borderColor: c.action },
  activeCircle: { backgroundColor: c.action },
  number: { fontFamily: f.medium, fontSize: 15, color: c.ink, fontVariant: ['tabular-nums'] },
  weekday: { flex: 1, textAlign: 'center', paddingVertical: 6 },
  monthDay: { flex: 1, minHeight: 47, justifyContent: 'center', alignItems: 'center', gap: 2 },
  fullMonth: { flexGrow: 1 },
  monthCell: { flex: 1, gap: 3, minHeight: 112, padding: 4, borderTopWidth: 1, borderLeftWidth: 1, borderColor: c.line },
  monthPlan: { borderRadius: 6, paddingVertical: 4, paddingHorizontal: 6 },
  stripDay: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  anytime: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line },
  flexible: { flex: 1, minWidth: 0, paddingHorizontal: 1, paddingVertical: 3, minHeight: 50 },
  addSlot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  timeColumn: { flex: 1, minWidth: 0, borderLeftWidth: 1, borderColor: c.line },
  rule: { borderTopWidth: 1, borderColor: c.line, height: hourHeight },
  block: { flex: 1, justifyContent: 'center', borderRadius: 6, borderLeftWidth: 3, overflow: 'hidden' },
  outline: { borderWidth: 1, borderColor: c.action },
  now: { position: 'absolute', height: 1, width: '100%', backgroundColor: c.red },
  footer: { minHeight: 44, paddingTop: 6, borderTopWidth: 1, borderColor: c.line },
  eventDetail: { flex: 1, gap: 6, borderRadius: 10, borderLeftWidth: 4, padding: 12 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '48%', minHeight: 46, justifyContent: 'center', alignItems: 'center', borderRadius: 12,
    backgroundColor: c.white, borderWidth: 1, borderColor: c.line },
});
