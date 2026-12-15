import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and forces the types', () => {
  const config = normalizeConfig({
    stop_name: '  Caen-Lebisey ',
    line: 'T2',
    soon_minutes: '3',
    poll_frequency: '60',
  });
  assert.equal(config.stop_name, 'Caen-Lebisey');
  assert.equal(config.line, 'T2');
  assert.equal(config.soon_minutes, 3);
  assert.equal(config.poll_frequency, 60);
});

test('an emptied stop falls back to the default, junk numbers too', () => {
  const config = normalizeConfig({ stop_name: ' ', soon_minutes: 'abc' });
  assert.equal(config.stop_name, DEFAULT_CONFIG.stop_name);
  assert.equal(config.soon_minutes, DEFAULT_CONFIG.soon_minutes);
});
