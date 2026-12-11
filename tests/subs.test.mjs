import test from 'node:test';
import assert from 'node:assert/strict';
import { subDates } from '../js/store.js';
import { monthlyOf } from '../js/money.js';

const sub = (start, n, unit, extra = {}) => ({ kind: 'sub', start, last: start, every: { n, unit }, autoRenew: true, ...extra });

test('monthly renewal rolls to the next date on or after today', () => {
  assert.deepEqual(subDates(sub('2026-01-15', 1, 'm'), '2026-12-11'), { last: '2026-11-15', next: '2026-12-15' });
  assert.deepEqual(subDates(sub('2026-01-15', 1, 'm'), '2026-12-15'), { last: '2026-11-15', next: '2026-12-15' });
});

test('month-end start does not drift', () => {
  const s = sub('2026-01-31', 1, 'm');
  assert.equal(subDates(s, '2026-02-10').next, '2026-02-28');
  assert.equal(subDates(s, '2026-03-01').next, '2026-03-31');
  assert.equal(subDates(s, '2026-04-01').next, '2026-04-30');
});

test('yearly and weekly', () => {
  assert.deepEqual(subDates(sub('2020-02-29', 1, 'y'), '2026-12-11'), { last: '2026-02-28', next: '2027-02-28' });
  assert.equal(subDates(sub('2026-12-01', 1, 'w'), '2026-12-11').next, '2026-12-15');
});

test('very old subscription is fast and exact', () => {
  const t = Date.now();
  assert.equal(subDates(sub('1990-05-20', 1, 'd'), '2026-12-11').next, '2026-12-11');
  assert.equal(subDates(sub('1990-05-20', 1, 'm'), '2026-12-11').next, '2026-12-20');
  assert.ok(Date.now() - t < 200);
});

test('future start and free trial', () => {
  assert.deepEqual(subDates(sub('2027-01-05', 1, 'm'), '2026-12-11'), { last: '2027-01-05', next: '2027-01-05' });
  const tr = sub('2026-12-01', 1, 'm', { trial: true, trialEnd: '2026-12-15' });
  assert.equal(subDates(tr, '2026-12-11').next, '2026-12-15');
  assert.equal(subDates(tr, '2026-12-20').next, '2027-01-15');
});

test('subscribed today renews after a full cycle', () => {
  assert.deepEqual(subDates(sub('2026-12-11', 1, 'm'), '2026-12-11'), { last: '2026-12-11', next: '2027-01-11' });
  assert.deepEqual(subDates(sub('2026-12-11', 1, 'y'), '2026-12-11'), { last: '2026-12-11', next: '2027-12-11' });
});

test('fixed-term subscription ends and stays ended until renewed', () => {
  const adobe = sub('2026-05-29', 6, 'm', { autoRenew: false });
  assert.deepEqual(subDates(adobe, '2026-12-11'), { last: '2026-05-29', next: '2026-11-29' });
  assert.deepEqual(subDates(adobe, '2026-08-01'), { last: '2026-05-29', next: '2026-11-29' });
  assert.equal(subDates(sub('2026-01-31', 1, 'm', { autoRenew: false }), '2026-12-11').next, '2026-02-28');
  const tr = sub('2026-12-01', 1, 'm', { autoRenew: false, trial: true, trialEnd: '2026-12-15' });
  assert.equal(subDates(tr, '2026-12-11').next, '2026-12-15');
  assert.equal(subDates(tr, '2026-12-20').next, '2027-01-15');
});

test('monthly cost of any cycle', () => {
  assert.equal(monthlyOf({ price: 120, every: { n: 1, unit: 'y' } }), 10);
  assert.equal(monthlyOf({ price: 49, every: { n: 1, unit: 'm' } }), 49);
  assert.equal(Math.round(monthlyOf({ price: 30, every: { n: 3, unit: 'm' } })), 10);
});
