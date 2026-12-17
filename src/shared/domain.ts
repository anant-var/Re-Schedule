export const tiers = ['Full', 'Mini', 'Micro'] as const;
export const windows = ['Morning', 'Afternoon', 'Evening', 'Anytime'] as const;
export const energies = ['Low', 'Steady', 'High'] as const;
export const reasons = ['Too tired', 'No time', 'Forgot', 'Wrong time', 'Not feeling it'] as const;

export type Tier = typeof tiers[number];
export type Energy = typeof energies[number];
export type Reason = typeof reasons[number];
export type HabitDraft = {
  name: string;
  versions: Record<Tier, string>;
  window: typeof windows[number];
  time?: string;
};
export type Habit = HabitDraft & { id: string; created: string; starts?: string; archived?: string };
export type Entry = {
  tier?: Tier;
  result?: 'done' | 'skipped';
  reason?: Reason;
  actionId?: string;
  loggedAt?: string;
  description?: string;
  window?: HabitDraft['window'];
  time?: string;
};
export type Journal = {
  habits: Habit[];
  entries: Record<string, Entry>;
  energy: Partial<Record<string, Energy>>;
  pauses: { start: string; end?: string }[];
};

export const emptyJournal = (): Journal => ({ habits: [], entries: {}, energy: {}, pauses: [] });
export const entryKey = (id: string, day: string) => day + '/' + id;

export const scheduleTimezone = 'Asia/Kolkata';
const indiaClock = new Intl.DateTimeFormat('en', {
  timeZone: scheduleTimezone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function indiaTime(date = new Date()) {
  const parts = Object.fromEntries(indiaClock.formatToParts(date).map(part => [part.type, part.value]));
  return { day: parts.year + '-' + parts.month + '-' + parts.day, hour: Number(parts.hour), minute: Number(parts.minute) };
}

export function localDay(date = new Date()) {
  return indiaTime(date).day;
}

export function shiftDay(day: string, amount: number) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function targetTier(entry: Entry | undefined, energy: Energy | undefined): Tier {
  return entry?.tier ?? (energy === 'Low' ? 'Micro' : energy === 'High' ? 'Full' : 'Mini');
}

export function activeHabits(journal: Journal, today: string) {
  return journal.habits.filter(habit => isScheduledOn(habit, today));
}

export function isScheduledOn(habit: Habit, day: string) {
  return (habit.starts ?? habit.created) <= day && (!habit.archived || day < habit.archived);
}

export function isCivilDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const timestamp = new Date(day + 'T12:00:00Z');
  return !Number.isNaN(timestamp.getTime()) && timestamp.toISOString().slice(0, 10) === day;
}

export function isClockTime(time: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function windowForTime(time: string): HabitDraft['window'] {
  const hour = Number(time.slice(0, 2));
  return hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
}

export function clockLabel(time: string): string {
  const hour = Number(time.slice(0, 2));
  return (hour % 12 || 12) + ':' + time.slice(3) + (hour < 12 ? ' AM' : ' PM');
}

export function momentum(journal: Journal, today: string) {
  let done = 0;
  let total = 0;
  let unpausedDays = 0;
  const activePause = journal.pauses.find(pause => !pause.end);
  const asOf = activePause && activePause.start < today ? activePause.start : today;
  const first = journal.habits.map(habit => habit.starts ?? habit.created).sort()[0];
  let day = asOf;
  while (first && day >= first && unpausedDays < 14) {
    const pause = journal.pauses.find(p => p !== activePause && day >= p.start && (!p.end || day < p.end));
    if (pause && day !== pause.start) {
      day = pause.start;
      continue;
    }
    // A pause started during a day preserves any check-ins already logged that day.
    const hasCheckin = journal.habits.some(habit => journal.entries[entryKey(habit.id, day)]?.result);
    if (!pause || hasCheckin) {
      unpausedDays += 1;
      for (const habit of journal.habits) {
        const result = journal.entries[entryKey(habit.id, day)]?.result;
        if (!isScheduledOn(habit, day) && !result) continue;
        if (result || (!pause && day < asOf)) total += 1;
        if (result === 'done') done += 1;
      }
    }
    day = shiftDay(day, -1);
  }
  const score = total ? Math.round(100 * done / total) : null;
  const stage = score === null ? 'Getting started' : score >= 80 ? 'In Flow' :
    score >= 55 ? 'Building' : score >= 30 ? 'Rebuilding' : 'Needs Lightening';
  return { score, stage, done, total };
}
