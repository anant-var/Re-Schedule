import { useState } from 'react';
import { Text, View } from 'react-native';
import { clockLabel, entryKey, indiaTime, isClockTime, shiftDay } from '../../shared/domain';
import DateTime from '../components/DateTime';
import { formatDay, isRest, itemFor, itemsOn, monday, weekDays, weekly } from '../data/model';
import type { Item, PlannerProps, PlannerState } from '../data/model';
import { Art, Button, Heading, Icon, IconButton, Row, Sheet, c, s } from '../components/ui';

const atHour = (hour: number) => String(hour).padStart(2, '0') + ':00';

export function dueReminders(state: PlannerState, today: string, now = new Date()) {
  const { day, hour, minute } = indiaTime(now);
  return itemsOn(state, today).filter(item => {
    const time = state.reminders[item.id];
    const log = state.entries[entryKey(item.id, today)];
    if (!time || log?.done || log?.skipped || (item.kind !== 'task' && isRest(state, today))) return false;
    const [h, m] = time.split(':').map(Number);
    // After-midnight reminders before the boundary belong to the previous habit day.
    const dueDay = h < state.boundary ? shiftDay(today, 1) : today;
    return day > dueDay || (day === dueDay && hour * 60 + minute >= h * 60 + m);
  });
}

export default function More(props: PlannerProps) {
  const { go, state, today, page, wide } = props;
  const back = () => go('more');
  if (page === 'boundary') return <Boundary {...props}/>;
  if (page === 'reminders') return <Reminders {...props}/>;
  if (page === 'sharing') return <Sharing {...props}/>;
  if (page === 'health') return <Health {...props}/>;

  const start = clockLabel(atHour(state.boundary));
  const next = state.nextBoundary;
  const settings = <View style={{ flex: wide && page === 'more' ? 1 : undefined }}>
    <Row title="Connected calendars" icon="calendar" detail="Google Calendar and Notion" onPress={() => go('sources')}/>
    <Row title="Reminders" icon="bell" detail="In-app reminders by habit or task" onPress={() => go('reminders')}/>
    <Row title="Start of day" icon="clock" detail={next ? start + ' → ' + clockLabel(atHour(next.hour)) + ' IST' : start + ' IST'} onPress={() => go('boundary')}/>
    <Row title="Health data" icon="heart" detail="Manual check-ins" onPress={() => go('health')}/>
    <Row title="Private sharing" icon="share" detail="Preview one habit’s progress" onPress={() => go('sharing')}/>
  </View>;
  if (page === 'settings') return <>
    <Heading title="Preferences" back={back}/>
    {settings}
    <Row title="Time zone" icon="clock" detail="India Standard Time · Asia/Kolkata"/>
    <Row title="Motion" icon="sliders" detail={props.reduced ? 'Reduced by your system settings' : 'Follows your system settings'}/>
  </>;
  return <>
    <Heading title="More" right={<IconButton label="Preferences" name="settings" onPress={() => go('settings')}
      style={{ borderWidth: 1, borderColor: c.line, backgroundColor: c.white }}/>}/>
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 48 : 0 }}>
      <View style={{ flex: wide ? 1 : undefined }}>
        <Row title="My habits" icon="list" detail="Repeat days, versions and archive" onPress={() => go('habits')}/>
        <Row title="Focus timer" icon="timer" detail={state.timer ? 'Return to your session' : 'Set aside time for a habit'} onPress={() => go('timer')}/>
        <Row title="Energy" icon="bolt" detail={state.energy[today] ?? 'Choose your pace for today'} onPress={() => go('energy')}/>
        <Row title="Rest day" icon="moon" detail={isRest(state, today) ? 'Resting today' : 'Pause unfinished habits today'} onPress={() => go('rest')}/>
        <Row title="My garden" icon="garden" detail={state.garden.started ? state.garden.name : 'Plant your first seeds'} onPress={() => go('garden')}/>
        <Row title="Calendar history" icon="history" detail="Look back at past check-ins" onPress={() => go('history')}/>
      </View>
      {settings}
    </View>
  </>;
}

function Boundary({ state, today, save, go }: PlannerProps) {
  const current = atHour(state.boundary);
  const saved = atHour(state.nextBoundary?.hour ?? state.boundary);
  const [time, setTime] = useState(saved);
  const valid = isClockTime(time) && time.endsWith(':00');
  const hour = Number(time.slice(0, 2));
  function submit(value: number) {
    const nextBoundary = value === state.boundary ? undefined : { hour: value, after: today };
    if (save({ ...state, nextBoundary }, nextBoundary ? 'Start of day scheduled.' : 'Start of day kept.')) go('more');
  }
  return <>
    <Heading title="Start of day" back={() => go('more')}/>
    <Text style={s.heading}>When does your day end?</Text>
    <Text style={s.body}>Your planner switches to tomorrow at {clockLabel(current)} IST. Choose a later start if your evenings run past midnight.</Text>
    <DateTime label="Start time in IST · whole hours" type="time" value={time} onChange={setTime}/>
    {valid ? <View style={[s.card, { backgroundColor: c.pale }]}>
      <Text style={s.heading}>Tuesday at 1:00 AM</Text>
      <Text style={s.body}>A walk at this time counts toward {hour > 1 ? 'Monday' : 'Tuesday'}. Tuesday starts at {clockLabel(time)}.</Text>
    </View> : <Text accessibilityRole="alert" style={[s.body, { color: c.red }]}>Choose a whole hour, such as 04:00.</Text>}
    <Text style={s.small}>Changes take effect after this habit day ends. Past check-ins keep their original dates.</Text>
    <Button label="Save day boundary" disabled={!valid || time === saved} onPress={() => submit(hour)}/>
    {state.nextBoundary && <Button variant="secondary" label={'Cancel change to ' + clockLabel(saved)} onPress={() => submit(state.boundary)}/>}
  </>;
}

function Reminders({ state, today, save, go, open, add, selectedId }: PlannerProps) {
  const [id, setId] = useState(selectedId);
  const items = state.items.filter(i => !i.end && (i.kind !== 'task' || i.start >= today));
  const editing = items.find(i => i.id === id);
  const due = dueReminders(state, today);
  return <>
    <Heading title="Reminders" back={() => go('more')}/>
    <Text style={s.body}>The bell shows reminders here on scheduled days. They stay in this app, with no push notifications.</Text>
    {!!due.length && <View style={[s.card, { backgroundColor: c.pale }]}>
      <Text style={s.heading}>Ready now</Text>
      {due.map(i => <Row key={i.id} icon="bell" title={i.name} detail="Open check-in" onPress={() => open(i, today)}/>)}
    </View>}
    <View>
      {items.map(i => <Row key={i.id} icon={state.reminders[i.id] ? 'bell' : 'clock'} title={i.name}
        detail={state.reminders[i.id] ? clockLabel(state.reminders[i.id]) + ' IST' : 'Off'} onPress={() => setId(i.id)}/>)}
    </View>
    {!items.length && <Button label="Add a habit or task" icon="plus" onPress={() => add(today)}/>}
    {editing && <Reminder key={editing.id} item={editing} state={state} save={save} close={() => setId(undefined)}/>}
  </>;
}

function Reminder({ state, save, item, close }: Pick<PlannerProps, 'state' | 'save'> & { item: Item; close: () => void }) {
  const saved = state.reminders[item.id];
  const [time, setTime] = useState(saved ?? item.time ?? '08:00');
  function submit(value?: string) {
    const reminders = { ...state.reminders };
    if (value) reminders[item.id] = value;
    else delete reminders[item.id];
    if (save({ ...state, reminders }, value ? 'Reminder saved.' : 'Reminder turned off.')) close();
  }
  return <Sheet title="Reminder" onClose={close}>
    <DateTime label="Preferred reminder in IST" type="time" value={time} onChange={setTime}/>
    {isClockTime(time) ? <View style={[s.card, s.row]}>
      <Art name={item.icon}/>
      <View style={{ flex: 1 }}>
        <Text style={s.bold}>{item.name}</Text>
        <Text style={s.small}>{clockLabel(time)} · {item.kind === 'task' ? formatDay(item.start) : 'On scheduled days'}</Text>
      </View>
    </View> : <Text accessibilityRole="alert" style={[s.body, { color: c.red }]}>Enter a time such as 08:00.</Text>}
    <Button label="Save reminder" disabled={!isClockTime(time) || saved === time} onPress={() => submit(time)}/>
    {saved && <Button variant="secondary" label="Turn off reminder" onPress={() => submit()}/>}
  </Sheet>;
}

function Health({ state, today, go, open, add }: PlannerProps) {
  const walks = itemsOn(state, today).filter(i => i.icon === 'walk' && (i.kind === 'habit' || i.kind === 'weekly'));
  return <>
    <Heading title="Health data" back={() => go('more')}/>
    <Art name="walk" size={60}/>
    <Text style={s.heading}>Walking workouts</Text>
    <Text style={s.body}>Check in manually after your walk. This version doesn’t read workouts or step counts from your device.</Text>
    <Row title="Automatic check-ins" icon="heart" detail="Unavailable in this preview"/>
    {isRest(state, today) ? <Row title="Resting today" icon="moon" detail="Manage rest day" onPress={() => go('rest')}/>
      : walks.length ? <View>{walks.map(i => <Row key={i.id} title={i.name} icon="list"
        detail={state.entries[entryKey(i.id, today)]?.done ? 'Already checked in today' : 'Check in manually'} onPress={() => open(i, today)}/>)}</View>
      : <>
        <Text style={s.small}>No walking habit is due today. Choose the shoe icon for a walking habit to see it here.</Text>
        <Button label="Add a habit" icon="plus" onPress={() => add(today)}/>
      </>}
  </>;
}

function Sharing({ state, today, go, add }: PlannerProps) {
  const habits = state.items.map(i => itemFor(i, today)).filter(i => !i.end && i.kind !== 'task' && i.start <= today);
  const [id, select] = useState<string>();
  const [choosing, choose] = useState(false);
  const habit = habits.find(i => i.id === id) ?? habits[0];
  const count = habit && weekDays(today).filter(day => day <= today && state.entries[entryKey(habit.id, day)]?.done).length;
  const target = habit?.kind === 'weekly' ? weekly(state, habit, today).target : 0;
  const progress = count + (target ? ' of ' + target : '') + ((target || count) === 1 ? ' day' : ' days');
  return <>
    <Heading title="Private sharing" back={() => go('more')}/>
    <Text style={s.body}>Choose one habit and copy its weekly summary. Nothing is sent from the app.</Text>
    {habit ? <>
      <Row title={habit.name} detail="Choose habit" icon="list" right={<Icon name="down"/>} onPress={() => choose(true)}/>
      <Text style={s.heading}>Your summary</Text>
      <View style={[s.card, s.row, { backgroundColor: c.pale }]}>
        <Art name={habit.icon}/>
        <Text selectable style={[s.body, { flex: 1 }]}>{habit.name}{'\n'}Week of {formatDay(monday(today))} · {progress} completed</Text>
      </View>
      <Text style={s.small}>Select the text above to copy it. Your energy, other habits and points stay private.</Text>
      {choosing && <Sheet title="Choose a habit" onClose={() => choose(false)}>
        <View>{habits.map(i => <Row key={i.id} title={i.name} right={i.id === habit.id ? <Icon name="check"/> : undefined}
          onPress={() => { select(i.id); choose(false); }}/>)}</View>
      </Sheet>}
    </> : <Button label="Add a habit" icon="plus" onPress={() => add(today)}/>}
  </>;
}
