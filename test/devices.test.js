import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { departuresDevice, resetAnnouncements } from '../src/devices/departures.js';
import { normalizeConfig } from '../src/config.js';
import { RECORDS, mockFetch } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();

beforeEach(resetAnnouncements);

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('the device id does not depend on the configured stop, its name does', () => {
  const other = normalizeConfig({ stop_name: 'Caen-Lebisey' });
  const a = departuresDevice.buildDevice(gladys, config);
  const b = departuresDevice.buildDevice(gladys, other);
  assert.equal(a.external_id, b.external_id);
  assert.notEqual(a.name, b.name);
  assert.equal(a.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('findBlueprintByDevice routes an external_id, undefined for an unknown one', () => {
  const id = departuresDevice.deviceExternalId(gladys);
  assert.equal(findBlueprintByDevice(gladys, { external_id: id }), departuresDevice);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('onPoll publishes the minutes and the text of the next departures', async (t) => {
  mockFetch(t, [
    { ...RECORDS[1], horaire_depart_theorique: '23:59:00', horaire_de_depart_reel: null },
  ]);
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-15T22:50:00Z') });
  const fresh = createFakeGladys();
  await departuresDevice.onPoll(fresh, config);
  const ids = fresh.externalIds('twisto-stop', 'next-departures');
  assert.equal(fresh.fake.lastState(ids.feature('next-minutes')), 9);
});

test('departure_soon fires once per trip, with declared keys only', async (t) => {
  mockFetch(t, [RECORDS[2]]);
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-15T15:20:00Z') });
  const fresh = createFakeGladys();
  await departuresDevice.onPoll(fresh, config);
  await departuresDevice.onPoll(fresh, config);
  assert.equal(fresh.fake.sceneEvents.length, 1, 'one event for the trip, not one per poll');
  const [{ key, data }] = fresh.fake.sceneEvents;
  assert.equal(key, 'departure_soon');
  assert.equal(data.line, 'T1');
  assert.equal(data.minutes, 2);
});

test('a far departure fires nothing', async (t) => {
  mockFetch(t, [RECORDS[0]]);
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-15T15:20:00Z') });
  const fresh = createFakeGladys();
  await departuresDevice.onPoll(fresh, config);
  assert.equal(fresh.fake.sceneEvents.length, 0);
});

test('the test_stop action answers in four languages', async (t) => {
  mockFetch(t, []);
  const message = await departuresDevice.actions.test_stop(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});

test('the poller reads at the refresh interval of the config and retries failures', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockFetch(t, []);
  const fresh = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: departuresDevice.deviceExternalId(fresh) };
  const everyFive = normalizeConfig({ poll_frequency: 300 });

  assert.equal(await pollDevice(fresh, device, everyFive), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await pollDevice(fresh, device, everyFive), false);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await pollDevice(fresh, device, everyFive), true);

  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('network down');
  });
  t.mock.timers.tick(5 * DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  await assert.rejects(pollDevice(fresh, device, everyFive), /network down/);
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    json: async () => ({ results: [] }),
  }));
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(fresh, device, everyFive), true, 'not delayed by the failure');
});

test('the poller ignores an unknown device', async () => {
  assert.equal(await createPoller()(gladys, { external_id: 'nope' }, config), false);
});
