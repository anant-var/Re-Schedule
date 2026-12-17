import { entryKey, indiaTime, isClockTime, shiftDay } from '../../shared/domain';
import type { Energy, HabitDraft, Tier } from '../../shared/domain';
import type { GardenData } from './garden-data';

export const pages = ['today', 'calendar', 'sources', 'progress', 'review', 'history', 'points',
  'habits', 'more', 'garden', 'journal', 'care', 'settings', 'boundary', 'reminders',
  'health', 'sharing', 'timer', 'rest', 'energy'] as const;
export type Page = typeof pages[number];
type PlanRule = {
  id: string;
  name: string;
  kind: 'habit' | 'weekly' | 'task' | 'limit';
  start: string;
  end?: string;
  days: number[];
  target: number;
  time?: string;
  window: HabitDraft['window'];
  versions: Record<Tier, string>;
  minutes: Record<Tier, number>;
  icon: string;
  unit: string;
};
export type Item = PlanRule & { history?: (PlanRule & { until: string })[] };
export type Log = { done?: boolean; tier?: Tier; count?: number; time?: string; skipped?: boolean };
export type PlannerState = {
  items: Item[];
  entries: Record<string, Log>;
  rest: string[];
  energy: Record<string, Energy>;
  sources: string[];
  garden: GardenData;
  boundary: number;
  nextBoundary?: { hour: number; after: string };
  reminders: Record<string, string>;
  timer?: { day: string; id: string; remaining: number; until?: number; duration?: number };
  revision: number;
};
export type PlannerProps = {
  state: PlannerState;
  today: string;
  page: Page;
  selectedId?: string;
  go: (page: Page, id?: string) => void;
  save: (next: PlannerState, message?: string) => boolean;
  open: (item: Item, day: string) => void;
  edit: (item: Item) => void;
  add: (day: string, time?: string) => void;
  wide: boolean;
  reduced: boolean;
};

export function plannerDate(state: PlannerState, now = new Date()) {
  const {day, hour} = indiaTime(now);
  const at = (cutoff: number) => hour < cutoff ? shiftDay(day,-1) : day;
  const change = state.nextBoundary;
  return change && at(state.boundary) > change.after
    ? at(change.hour) : at(state.boundary);
}
export const weekday = (day: string) => (new Date(day+'T12:00:00Z').getUTCDay()+6)%7;
export const monday = (day: string) => shiftDay(day,-weekday(day));
export const weekDays = (day: string) => Array.from({length:7},(_,i)=>shiftDay(monday(day),i));
export const formatDay = (day: string, options: Intl.DateTimeFormatOptions = {month:'short',day:'numeric'}) =>
  new Date(day+'T12:00:00Z').toLocaleDateString('en-US', {...options, timeZone:'UTC'});
export const isRest = (state: PlannerState, day: string) => state.rest.includes(day);
// Previous rules expire on their edit date. The plan's archive date applies to every rule.
export function itemFor(item: Item, day: string): Item {
  const previous = item.history?.find(rule => day < rule.until);
  return previous ? { ...previous, end: item.end } : item;
}
export function fitsDay(item: Item, time: string) {
  if (!isClockTime(time)) return false;
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute + Math.max(...Object.values(item.minutes)) <= 1440;
}
export const timeFor = (state: PlannerState, item: Item, day: string) =>
  state.entries[entryKey(item.id, day)]?.time ?? itemFor(item, day).time;
export function tierFor(state: PlannerState, item: Item, day: string): Tier {
  const energy = state.energy[day];
  const tier = state.entries[entryKey(item.id, day)]?.tier ??
    (energy === 'Low' ? 'Micro' : energy === 'Steady' ? 'Mini' : 'Full');
  return itemFor(item, day).versions[tier] ? tier : 'Full';
}
function scheduled(item: Item, day: string) {
  return item.start <= day && (!item.end || day < item.end) &&
    (item.kind === 'task' ? day === item.start : item.days.includes(weekday(day)));
}
export function weekly(state: PlannerState, item: Item, day: string) {
  // Weekly cadence and target changes only take effect on Mondays.
  const rule = itemFor(item,day);
  const done = (d: string) => state.entries[entryKey(item.id,d)]?.done;
  const dates = weekDays(day).filter(d => scheduled(rule,d) && (!isRest(state,d) || done(d)));
  return { target: Math.min(rule.target, dates.length), completed: dates.filter(done) };
}
export function itemsOn(state: PlannerState, day: string) {
  return state.items.map(item => itemFor(item,day)).filter(item => {
    if (state.entries[entryKey(item.id,day)]?.done) return true;
    if (!scheduled(item,day)) return false;
    if (item.kind !== 'weekly') return true;
    const {completed, target} = weekly(state,item,day);
    return completed.filter(d=>d < day).length < target;
  });
}

// Recompute from dated occurrences so Undo and retries cannot credit a day twice.
export function ledger(state: PlannerState, today: string) {
  let balance = 100;
  const changes: {day:string; label:string; delta:number; balance:number}[] = [];
  function record(day:string, label:string, amount:number) {
    const delta = Math.max(-balance,amount);
    balance += delta;
    changes.push({day,label,delta,balance});
  }
  const first = state.items.reduce((start, item)=> item.start < start ? item.start : start, today);
  const ordered = { ...state, items: [...state.items].sort((a,b) => a.id.localeCompare(b.id)) };
  for (let day = first; day <= today; day = shiftDay(day,1)) {
    const misses: Item[] = [];
    for (const item of itemsOn(ordered,day)) {
      if (item.kind === 'task') continue;
      const entry = state.entries[entryKey(item.id,day)];
      if (entry?.done) {
        if (item.kind === 'weekly') {
          const { target, completed } = weekly(state,item,day);
          if (!completed.slice(0,target).includes(day)) continue;
        }
        record(day,item.name + ' · ' + (item.kind === 'limit' ? 'Confirmed' : tierFor(state,item,day)),2);
      } else if (day < today && !isRest(state,day) && item.kind !== 'weekly') {
        misses.push(item);
      }
    }
    // All check-ins happen before settlement, even when a deduction hits zero.
    for (const item of misses) record(day,item.name + ' · Unfinished',-1);
    if (day < today && weekday(day) === 6) {
      for (const plan of ordered.items) {
        const item = itemFor(plan,day);
        if (item.kind !== 'weekly') continue;
        const {target, completed} = weekly(state,item,day);
        if (target > completed.length) record(day,item.name+' · Weekly shortfall',completed.length-target);
      }
    }
  }
  return {balance, changes:changes.reverse()};
}
