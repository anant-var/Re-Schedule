import { entryKey, shiftDay } from '../../shared/domain';
import { isRest, itemsOn, tierFor, timeFor } from './model';
import type { Item, PlannerState } from './model';

// Opt-in examples are projected locally; they never enter the user's plan or balance.
const samples = [
  { weekday: 1, source: 'google', title: 'Weekly planning', start: 480, duration: 120 },
  { weekday: 2, source: 'notion', title: 'Write brief', start: 600, duration: 90 },
  { weekday: 2, source: 'google', title: 'Client call', start: 840, duration: 60 },
  { weekday: 3, source: 'google', title: 'Studio check-in', start: 570, duration: 45 },
  { weekday: 3, source: 'notion', title: 'Review wireframes', start: 660, duration: 60 },
  { weekday: 4, source: 'google', title: 'Team workshop', start: 480, duration: 120 },
  { weekday: 5, source: 'notion', title: 'Draft project notes', start: 540, duration: 120 },
  { weekday: 5, source: 'google', title: 'Design review', start: 840, duration: 60 },
  { weekday: 6, source: 'google', title: 'Community meetup', start: 660, duration: 60 },
] as const;

export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const clock = (value: number) =>
  String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');

export const sources = {
  local: { name: 'Re-Schedule', color: '#338464', tint: '#DDF1DF', ink: '#195039' },
  google: { name: 'Google Calendar', color: '#497FD5', tint: '#E2EDFF', ink: '#254F92' },
  notion: { name: 'Notion', color: '#CE653C', tint: '#FFE8D9', ink: '#933B17' },
};

export function sampleEvents(state: PlannerState, day: string) {
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
  return samples.filter(e => e.weekday === weekday && state.sources.includes(e.source)
    && !state.sources.includes('hidden-' + e.source)).map(e => ({
    id: e.source + '-' + e.start, name: e.title, time: clock(e.start), minutes: e.duration,
    source: sources[e.source].name, key: e.source,
  }));
}

export type Plan = {
  id: string; name: string; day: string; start: number; duration: number;
  key: keyof typeof sources; status: string; item?: Item; done?: boolean;
};

export function plansOn(state: PlannerState, day: string) {
  const local: Plan[] = [];
  for (const item of itemsOn(state, day)) {
    if (state.sources.includes(item.kind === 'task' ? 'hidden-tasks' : 'hidden-habits')) continue;
    const done = state.entries[entryKey(item.id, day)]?.done;
    if (!done && isRest(state, day) && item.kind !== 'task') continue;
    const time = timeFor(state, item, day);
    const tier = tierFor(state, item, day);
    const status = item.kind === 'task' ? 'Task' : item.kind === 'limit' ? 'Limit' : tier;
    local.push({ id: item.id, name: item.name, day, item, start: time ? minutes(time) : -1,
      duration: item.minutes[tier], key: 'local', status: done ? 'Done' : status, done });
  }
  for (const e of sampleEvents(state, day)) {
    local.push({ id: e.id, day, key: e.key, name: e.name, start: minutes(e.time),
      duration: e.minutes, status: 'Sample' });
  }
  return local.sort((a, b) => (a.start < 0 ? 1440 : a.start) - (b.start < 0 ? 1440 : b.start));
}

export function moveMonth(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset + 1, 0);
  date.setUTCDate(Math.min(Number(day.slice(-2)), date.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

export function monthRows(day: string) {
  const first = day.slice(0, 8) + '01';
  const next = moveMonth(first, 1);
  const offset = (new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7;
  const rows: string[][] = [];
  for (let start = shiftDay(first, -offset); start < next; start = shiftDay(start, 7)) {
    rows.push(Array.from({ length: 7 }, (_, index) => shiftDay(start, index)));
  }
  return rows;
}

type Interval = { start: number; duration: number };
export function overlaps(a: Interval, b: Interval) {
  return a.start < b.start + b.duration && b.start < a.start + a.duration;
}

/** Find openings for a single occurrence. Keep adjacent meetings back to back. */
export function openings(duration: number, busy: Interval[], earliest: number, preferred: number) {
  const slots: number[] = [];
  for (let start = Math.ceil(earliest / 15) * 15; start + duration <= 1440; start += 15) {
    if (start !== preferred && !busy.some(item => overlaps(item, { start, duration }))) slots.push(start);
  }
  const anchor = preferred < 0 ? 9 * 60 : preferred;
  return slots.sort((a, b) => Math.abs(a - anchor) - Math.abs(b - anchor) || b - a);
}

// Very short blocks still need a legible label. Group collisions visually without
// treating the padded display time as occupied when calculating real openings.
export function timeGroups(plans: Plan[], minDuration: number) {
  const groups: { end: number; items: Plan[] }[] = [];
  for (const plan of plans) {
    if (plan.start < 0) continue;
    const end = plan.start + Math.max(plan.duration, minDuration);
    const group = groups[groups.length - 1];
    if (!group || group.end <= plan.start) groups.push({ end, items: [plan] });
    else {
      group.end = Math.max(group.end, end);
      group.items.push(plan);
    }
  }
  return groups;
}
