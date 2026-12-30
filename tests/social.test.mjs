import test from 'node:test';
import assert from 'node:assert/strict';
import { browserKey, sourceCode, optedOut, windowSeconds } from '../lib/social.ts';

test('attribution accepts only compact source codes and random browser IDs', () => {
  assert.equal(sourceCode('ig_main_daylight_01'), 'ig_main_daylight_01');
  for (const s of [null, {}, 'a'.repeat(65), 'url?token=hi', 'foo@example.org', '__proto__', '🍣'])
    assert.equal(sourceCode(s), null);
  const id = crypto.randomUUID();
  assert.equal(browserKey(id), id);
  assert.equal(browserKey('user'), null);
  assert.equal(windowSeconds, 7776000);
});
test('honor visitor privacy signals', () => {
  assert.equal(optedOut(new Headers({ 'Sec-GPC': '1' })), true);
  assert.equal(optedOut(new Headers({ DNT: '1' })), true);
  assert.equal(optedOut(new Headers()), false);
});
