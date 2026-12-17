// Phase 0. Pure proposal logic. The caller supplies prevalidated data for one open habit day.
// All times are elapsed minutes from one reference instant, not clock labels.
import type { Energy, Tier } from './domain';

type Span = { start: number; end: number };
type Forecast = Span & { rainMm: number };
export type PlanInput = {
  now: number; closes: number; enabled: boolean; resting: boolean; coverageComplete: boolean;
  energy?: Energy;
  weather?: { expires: number; hours: Forecast[] };
  busy: Span[];
  habits: {
    id: string; window: Span; outside: boolean; open: boolean;
    preferred: Tier; manual?: Tier; minutes: Partial<Record<Tier, number>>;
    // The user's earlier slot, when available.
    planned?: number;
  }[];
};

export function propose(input: PlanInput) {
  const suggestions: { id: string; size: Tier; start: number; end: number; avoidedRain: boolean }[] = [];
  const review: string[] = [];
  if (!input.enabled || input.resting || !input.coverageComplete) return { suggestions, review };
  const occupied = [...input.busy];
  const hours = input.weather && input.weather.expires > input.now ? input.weather.hours : [];
  const target = { Low: 'Micro', Steady: 'Mini', High: 'Full' } as const;

  for (const habit of input.habits) {
    if (!habit.open) continue;
    const desired = input.energy && target[input.energy];
    const size = habit.manual ?? (desired && habit.minutes[desired] !== undefined ? desired : habit.preferred);
    const duration = habit.minutes[size];
    if (!duration || !Number.isInteger(duration) || duration < 1) {
      review.push(habit.id);
      continue;
    }
    const first = Math.max(input.now, habit.window.start);
    const last = Math.min(input.closes, habit.window.end) - duration;
    const candidates: number[] = [];
    for (let minute = first; minute <= last; minute++) {
      if (occupied.every(b => minute + duration <= b.start || minute >= b.end)) candidates.push(minute);
    }
    if (!candidates.length) {
      review.push(habit.id);
      continue;
    }
    const planned = habit.planned;
    if (planned !== undefined && candidates.includes(planned)) {
      candidates.splice(candidates.indexOf(planned), 1);
      candidates.unshift(planned);
    }
    // Unknown weather never counts as a better forecast. Only compare fully covered times.
    const rainAt = (start: number) => {
      let rain = false;
      for (let m = start; m < start + duration; m++) {
        const hour = hours.find(h => h.start <= m && m < h.end);
        if (!hour || !Number.isFinite(hour.rainMm) || hour.rainMm < 0) return undefined;
        if (hour.rainMm > 0) rain = true;
      }
      return rain;
    };
    const original = candidates[0];
    const dry = habit.outside && rainAt(original) === true
      ? candidates.find(t => rainAt(t) === false) : undefined;
    const start = dry ?? original;
    const slot = { id: habit.id, size, start, end: start + duration, avoidedRain: dry !== undefined };
    suggestions.push(slot);
    occupied.push(slot);
  }
  return { suggestions, review };
}

export function canNudge(state: {
  enabled: boolean; reminders: boolean; resting: boolean; open: boolean;
  quiet: boolean; dismissed: boolean; sentToday: number; cap: number;
}) {
  return state.enabled && state.reminders && state.open && !state.resting && !state.quiet &&
    !state.dismissed && state.sentToday < Math.min(2, state.cap);
}

export function gardenMessage(state: { pending: number; needsCare: boolean; memory?: string }) {
  if (state.pending > 0) return 'Care is pending. I’ll water the beds when your day closes.';
  if (state.needsCare) return 'A bed could use some care. Want to check the rain barrel?';
  return state.memory ?? 'Your garden is here whenever you want to visit.';
}
