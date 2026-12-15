import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { resetAnnouncements } from '../src/devices/departures.js';
import { RECORDS, mockFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

beforeEach(resetAnnouncements);
const outputsOf = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

const atNow = (t) =>
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-15T15:20:00Z') });

test('get_next_departure returns the declared outputs for the next departure', async (t) => {
  mockFetch(t);
  atNow(t);
  const outputs = await SCENE_ACTIONS.get_next_departure(createFakeGladys(), {
    fields: { stop: '', line: '' },
    config,
  });
  assert.deepEqual(outputs, {
    found: true,
    minutes: 2,
    line: 'T1',
    destination: 'HEROUVILLE St-Clair',
    summary: 'T1 → HEROUVILLE St-Clair: 2 min',
  });
  assert.deepEqual(Object.keys(outputs).sort(), outputsOf('get_next_departure').sort());
});

test('get_next_departure queries the stop of the field when given', async (t) => {
  const fetchMock = mockFetch(t, []);
  atNow(t);
  const outputs = await SCENE_ACTIONS.get_next_departure(createFakeGladys(), {
    fields: { stop: 'Caen-Lebisey', line: 'T2' },
    config,
  });
  assert.equal(outputs.found, false);
  assert.deepEqual(Object.keys(outputs).sort(), outputsOf('get_next_departure').sort());
  assert.match(decodeURIComponent(String(fetchMock.mock.calls[0].arguments[0])), /Caen-Lebisey/);
});

test('refresh_departures publishes the states and counts the departures', async (t) => {
  mockFetch(t);
  atNow(t);
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_departures(gladys, { config });
  assert.deepEqual(outputs, { count: 4 });
  assert.deepEqual(Object.keys(outputs), outputsOf('refresh_departures'));
  const ids = gladys.externalIds('twisto-stop', 'next-departures');
  assert.equal(gladys.fake.lastState(ids.feature('next-minutes')), 2);
});

test('a failing provider fails the action, the scene continues', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 500 }));
  await assert.rejects(
    SCENE_ACTIONS.get_next_departure(createFakeGladys(), { fields: {}, config }),
    /HTTP 500/,
  );
});

test('the departure_soon payload only carries keys the trigger declares', async (t) => {
  mockFetch(t, [RECORDS[2]]);
  atNow(t);
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.refresh_departures(gladys, { config });
  const trigger = manifest.scene_triggers.find((x) => x.key === 'departure_soon');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  const [{ data }] = gladys.fake.sceneEvents;
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object');
  }
});
