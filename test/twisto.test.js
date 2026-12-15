import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchDepartures, parseDepartures, parisClockSeconds } from '../src/twisto.js';
import { NOW, RECORDS, mockFetch } from './helpers.js';

test('parisClockSeconds reads the Paris wall clock, winter and summer', () => {
  const winter = parisClockSeconds(new Date('2026-12-15T15:20:00Z'));
  assert.equal(new Date(winter * 1000).toISOString(), '2026-12-15T16:20:00.000Z');
  const summer = parisClockSeconds(new Date('2026-07-15T15:20:00Z'));
  assert.equal(new Date(summer * 1000).toISOString(), '2026-07-15T17:20:00.000Z');
});

test('parseDepartures sorts by real time, drops the gone ones and computes delays', () => {
  const departures = parseDepartures(RECORDS, parisClockSeconds(NOW));
  assert.deepEqual(
    departures.map((d) => [d.trip, d.minutes, d.delay_minutes]),
    [
      ['2', 2, 0],
      ['1', 7, 2],
      ['9', 7, 2],
      ['3', 20, null],
    ],
  );
});

test('fetchDepartures filters by stop name and queries the line', async (t) => {
  const fetchMock = mockFetch(t);
  const departures = await fetchDepartures({ stop_name: 'Caen-Rethel', line: 't1' }, { now: NOW });
  // "Caen-Rethelais" only matched the word search by luck of the fixture: it
  // still contains the typed name, so it is kept; the others are not stops of
  // another name.
  assert.equal(departures[0].stop, 'Caen-Rethel');
  const url = new URL(fetchMock.mock.calls[0].arguments[0]);
  assert.match(url.searchParams.get('where'), /search\(nom_de_l_arret_stop_name, "Caen-Rethel"\)/);
  assert.match(url.searchParams.get('where'), /ligne="T1"/);
});

test('fetchDepartures escapes quotes in the stop name', async (t) => {
  const fetchMock = mockFetch(t, []);
  await fetchDepartures({ stop_name: 'a"b' }, { now: NOW });
  const url = new URL(fetchMock.mock.calls[0].arguments[0]);
  assert.match(url.searchParams.get('where'), /"a\\"b"/);
});

test('fetchDepartures refuses an empty stop and reports HTTP errors', async (t) => {
  await assert.rejects(fetchDepartures({ stop_name: '  ' }), /No stop name/);
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchDepartures({ stop_name: 'X' }), /HTTP 503/);
});
