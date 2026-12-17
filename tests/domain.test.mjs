import assert from 'node:assert/strict';
import test from 'node:test';
import { activeHabits, emptyJournal, entryKey, isCivilDay, localDay, momentum, shiftDay, targetTier } from '../src/shared/domain.ts';

function fixture(created = '2026-12-01') {
  const journal = emptyJournal();
  journal.habits.push({
    id: 'reading', name: 'Reading', created, window: 'Evening',
    versions: { Full: '30 minutes', Mini: '10 minutes', Micro: 'One page' },
  });
  return journal;
}

test('the energy pulse sets a default, and a manual size takes precedence', () => {
  assert.equal(targetTier(undefined, 'Low'), 'Micro');
  assert.equal(targetTier(undefined, 'Steady'), 'Mini');
  assert.equal(targetTier(undefined, 'High'), 'Full');
  assert.equal(targetTier({ tier: 'Full' }, 'Low'), 'Full');
});

test('a new opportunity counts only when checked in or the day ends', () => {
  const journal = fixture('2026-12-10');
  assert.equal(momentum(journal, '2026-12-10').score, null);
  const key = entryKey('reading', '2026-12-10');
  for (const tier of ['Micro', 'Mini', 'Full']) {
    journal.entries[key] = { tier, result: 'done' };
    assert.equal(momentum(journal, '2026-12-10').score, 100);
    assert.equal(momentum(journal, '2026-12-10').done, 1);
  }
  delete journal.entries[key];
  assert.equal(momentum(journal, '2026-12-11').score, 0);
  journal.entries[key] = { result: 'skipped' };
  assert.equal(momentum(journal, '2026-12-10').total, 1);
});

test('a long pause freezes Momentum and skips inactive days after resume', () => {
  const journal = fixture();
  journal.entries[entryKey('reading', '2026-12-01')] = { tier: 'Micro', result: 'done' };
  const before = momentum(journal, '2026-12-15');
  journal.pauses.push({ start: '2026-12-15' });
  assert.deepEqual(momentum(journal, '2027-01-20'), before);
  journal.pauses[0].end = '2027-01-20';
  journal.entries[entryKey('reading', '2027-01-20')] = { tier: 'Full', result: 'done' };
  assert.equal(momentum(journal, '2027-01-20').total, 14);
  assert.equal(momentum(journal, '2027-01-20').done, 1);
});

test('archive keeps completed history and creates no future opportunities', () => {
  const journal = fixture();
  journal.habits[0].archived = '2026-12-02';
  journal.entries[entryKey('reading', '2026-12-02')] = { result: 'done' };
  assert.deepEqual(momentum(journal, '2026-12-04'), { score: 50, stage: 'Rebuilding', done: 1, total: 2 });
});

test('civil dates roll over without daylight-saving offsets', () => {
  assert.equal(localDay(new Date('2026-03-07T18:29:00Z')), '2026-03-07');
  assert.equal(localDay(new Date('2026-03-07T18:30:00Z')), '2026-03-08');
  assert.equal(shiftDay('2026-03-08', -1), '2026-03-07');
  assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
});

test('a habit planned for the future creates no earlier opportunities', () => {
  const journal = fixture('2026-12-01');
  journal.habits[0].starts = '2026-12-05';
  assert.equal(activeHabits(journal, '2026-12-04').length, 0);
  assert.equal(momentum(journal, '2026-12-05').score, null);
  assert.equal(activeHabits(journal, '2026-12-05').length, 1);
  assert.equal(momentum(journal, '2026-12-06').total, 1);
  assert.equal(isCivilDay('2028-02-29'), true);
  assert.equal(isCivilDay('2026-02-29'), false);
});
