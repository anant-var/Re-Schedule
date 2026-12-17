const feed = 'https://calendar.google.com/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics';
const ttl = 12 * 60 * 60 * 1000;
let cached;
let expires = 0;
let pending;

export function parseHolidays(text) {
  const byDay = Object.create(null);
  if (!text.startsWith('BEGIN:VCALENDAR')) throw new Error('Invalid holiday calendar.');
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  let event;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { event = {}; continue; }
    if (!event) continue;
    if (line === 'END:VEVENT') {
      if (event.start && event.title && !event.cancelled && !event.recurring) {
        const date = new Date(event.start);
        for (let i = 0; i < 31; i++) {
          const day = date.toISOString().slice(0, 10);
          if (i && (!event.end || day >= event.end)) break;
          const names = byDay[day] ??= [];
          if (!names.includes(event.title)) names.push(event.title);
          date.setUTCDate(date.getUTCDate() + 1);
        }
      }
      event = undefined;
    } else {
      const match = /^(DTSTART|DTEND)(?:;[^:]*)?:(\d{4})(\d{2})(\d{2})$/.exec(line);
      if (match) {
        const day = match.slice(2).join('-');
        const date = new Date(day);
        if (Number.isFinite(+date) && date.toISOString().slice(0, 10) === day) {
          event[match[1] === 'DTSTART' ? 'start' : 'end'] = day;
        }
      }
      if (line.startsWith('SUMMARY:')) event.title = line.slice(8).replace(/\\([,;\\nN])/g, (_, char) =>
        char.toLowerCase() === 'n' ? ' ' : char).trim().slice(0, 180);
      if (line === 'STATUS:CANCELLED') event.cancelled = true;
      if (line.startsWith('RRULE:')) event.recurring = true;
    }
  }
  return byDay;
}

export function indiaHolidays() {
  if (cached && Date.now() < expires) return Promise.resolve(cached);
  pending ??= (async () => {
    try {
      const response = await fetch(feed, { signal: AbortSignal.timeout(6500) });
      if (!response.ok) throw new Error('Holiday feed unavailable.');
      const holidays = parseHolidays(await response.text());
      if (!Object.keys(holidays).length) throw new Error('Empty holiday feed.');
      cached = { holidays, stale: false };
      expires = Date.now() + ttl;
      return cached;
    } catch (error) {
      if (!cached) throw error;
      cached = { ...cached, stale: true };
      expires = Date.now() + 5 * 60 * 1000;
      return cached;
    } finally {
      pending = undefined;
    }
  })();
  return pending;
}
