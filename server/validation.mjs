const tiers = new Set(['Full', 'Mini', 'Micro']);
const windows = new Set(['Morning', 'Afternoon', 'Evening', 'Anytime']);
const energies = new Set(['Low', 'Steady', 'High']);
const reasons = new Set(['Too tired', 'No time', 'Forgot', 'Wrong time', 'Not feeling it']);
const result = new Set(['done', 'skipped']);

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const optional = (value, check) => value === undefined || check(value);
const isClockTime = value => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
}

export function isSnapshot(value) {
  if (!isObject(value) || !Number.isInteger(value.revision) || value.revision < 0 || value.revision > 2147483647) return false;
  const { journal } = value;
  if (!isObject(journal) || !Array.isArray(journal.habits) || !isObject(journal.entries) ||
      !isObject(journal.energy) || !Array.isArray(journal.pauses)) return false;

  const habitIds = new Set();
  for (const habit of journal.habits) {
    if (!isObject(habit) || typeof habit.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(habit.id) ||
        habitIds.has(habit.id) || !isText(habit.name, 80) || !isDay(habit.created) ||
        !optional(habit.archived, isDay) || !optional(habit.starts, day => isDay(day) && day >= habit.created) ||
        !windows.has(habit.window) || !optional(habit.time, isClockTime) ||
        !isObject(habit.versions) || ![...tiers].every(tier => isText(habit.versions[tier], 180))) return false;
    habitIds.add(habit.id);
  }
  return Object.entries(journal.entries).every(([key, entry]) => {
    const [date, habitId, extra] = key.split('/');
    return extra === undefined && isDay(date) && habitIds.has(habitId) && isObject(entry) &&
      optional(entry.tier, tier => tiers.has(tier)) && optional(entry.result, status => result.has(status)) &&
      optional(entry.window, window => windows.has(window)) && optional(entry.time, isClockTime) &&
      optional(entry.reason, reason => reasons.has(reason)) && optional(entry.actionId, id => isText(id, 80)) &&
      optional(entry.loggedAt, time => typeof time === 'string' && Number.isFinite(Date.parse(time))) &&
      optional(entry.description, description => isText(description, 180));
  }) && Object.entries(journal.energy).every(([date, energy]) => isDay(date) && energies.has(energy)) &&
    journal.pauses.every(pause => isObject(pause) && isDay(pause.start) && optional(pause.end, isDay));
}
