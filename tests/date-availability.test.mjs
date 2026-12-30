import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkDays, dayKey, firstBookingDay, firstOpening, nearbyDates, readSlots,
} from '../lib/date-availability.ts';

const days = Array.from({ length: 7 }, (_, i) => new Date(2027, 0, i + 1));
const keys = days.map(dayKey);

test('the existing two-calendar-day cutoff survives year and leap-month boundaries', () => {
  assert.equal(dayKey(firstBookingDay(new Date(2026, 11, 30, 23, 55))), '2027-01-01');
  assert.equal(dayKey(firstBookingDay(new Date(2028, 1, 27))), '2028-02-29');
});

test('only an empty slot array is a closed day', () => {
  assert.deepEqual(readSlots([]), []);
  assert.deepEqual(readSlots(['17:00', '09:30', '17:00']), ['09:30', '17:00']);
  for (const bad of [null, undefined, {}, '09:00', ['09:00', null], ['25:99']]) {
    assert.throws(() => readSlots(bad));
  }
});

test('an out-of-order response cannot change the preview under a finger', () => {
  const results = { [keys[0]]: null, [keys[1]]: [], [keys[3]]: ['17:00'] };
  assert.equal(firstOpening(days, results), null);
  results[keys[2]] = [];
  assert.equal(firstOpening(days, results), days[3]);
  results[keys[2]] = ['14:00'];
  assert.equal(firstOpening(days, results), days[2]);
});

test('alternatives contain only confirmed openings, nearest first, with later days winning ties', () => {
  const results = Object.fromEntries(keys.map(key => [key, ['11:30']]));
  results[keys[3]] = [];
  results[keys[5]] = null;
  delete results[keys[1]];
  assert.deepEqual(nearbyDates(days, results, days[3]), [days[4], days[2], days[6]]);
});

test('the calendar bounds parallel checks and isolates failed requests', async () => {
  const results = {};
  let running = 0, peak = 0;
  await checkDays(keys, new AbortController().signal, async key => {
    peak = Math.max(++running, peak);
    await new Promise(resolve => setImmediate(resolve));
    running--;
    if (key === keys[1]) throw new Error('Request failed');
    return key === keys[3] ? ['10:00'] : [];
  }, (key, slots) => { results[key] = slots; });
  assert.equal(peak, 3);
  assert.equal(Object.keys(results).length, keys.length);
  assert.equal(results[keys[1]], null);
  assert.deepEqual(results[keys[2]], []);
  assert.deepEqual(results[keys[3]], ['10:00']);
});

test('leaving the month stops queued work and drops late responses', async () => {
  const controller = new AbortController();
  let requests = 0;
  const published = [];
  const checking = checkDays(keys, controller.signal, async () => {
    requests++;
    return ['11:30'];
  }, key => published.push(key));
  controller.abort();
  await checking;
  assert.equal(requests, 3);
  assert.deepEqual(published, []);
});

test('an outage stops the queue and leaves unchecked days retryable', async () => {
  const results = {};
  let attempts = 0;
  await checkDays(keys, new AbortController().signal, async () => {
    attempts++;
    throw new Error('Offline');
  }, (key, slots) => { results[key] = slots; });
  assert.ok(attempts < keys.length);
  assert.deepEqual(keys.map(key => results[key]), keys.map(() => null));
});
