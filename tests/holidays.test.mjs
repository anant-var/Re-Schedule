import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHolidays } from '../server/holidays.mjs';

test('Google all-day holiday dates survive parsing with no midnight shift', () => {
  const calendar = [
    'BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20260126',
    'DTEND;VALUE=DATE:20260127', 'SUMMARY:Republic', ' Day', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20261002', 'SUMMARY:Gandhi Jayanti',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n').replace('Republic\r\n Day', 'Republic \r\n Day');
  assert.deepEqual({ ...parseHolidays(calendar) }, {
    '2026-01-26': ['Republic Day'], '2026-10-02': ['Gandhi Jayanti'],
  });
});
