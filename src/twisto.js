// -----------------------------------------------------------------------------
// Twisto driver: real-time departures from the open data portal of the network
// (https://data.twisto.fr, dataset `horaires-tr`). Public, no account, no key.
//
// The portal gives the upcoming passages as one record per trip and stop, with
// the theoretical and the real departure time in Paris local time. This module
// turns them into "minutes left" per stop, sorted. It never touches Gladys.
// -----------------------------------------------------------------------------

const API_URL = 'https://data.twisto.fr/api/explore/v2.1/catalog/datasets/horaires-tr/records';
const TIME_ZONE = 'Europe/Paris';
const REQUEST_TIMEOUT_MS = 10_000;
// Records fetched per request (ODSQL maximum is 100).
const RECORD_LIMIT = 100;
// A departure this far in the past is gone (the portal lags by a few seconds).
const GRACE_SECONDS = 60;

const clockFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/**
 * "Wall clock seconds" of an instant in Paris: seconds since 1970 as if Paris
 * time were UTC. Only differences between two such values are meaningful,
 * which is all we need to compare a Paris timetable to the current time.
 */
export function parisClockSeconds(date = new Date()) {
  const p = Object.fromEntries(clockFormat.formatToParts(date).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) / 1000;
}

// "2026-12-15" + "16:24:00" -> wall clock seconds. Hours may exceed 23 for the
// trips running past midnight.
function toClockSeconds(day, time) {
  const [y, m, d] = String(day).split('-').map(Number);
  const [hh, mm, ss = 0] = String(time).split(':').map(Number);
  const value = Date.UTC(y, m - 1, d, hh, mm, ss) / 1000;
  return Number.isFinite(value) ? value : null;
}

/**
 * Turn the raw records of the portal into departures, soonest first.
 * @param {object[]} records `results` of the API
 * @param {number} nowSeconds wall clock seconds of now (see parisClockSeconds)
 */
export function parseDepartures(records, nowSeconds) {
  const departures = [];
  for (const record of records) {
    const scheduled = toClockSeconds(record.date_du_jour, record.horaire_depart_theorique);
    const real = record.horaire_de_depart_reel
      ? toClockSeconds(record.date_du_jour, record.horaire_de_depart_reel)
      : null;
    const at = real ?? scheduled;
    if (at === null || at - nowSeconds < -GRACE_SECONDS) {
      continue;
    }
    departures.push({
      trip: String(record.numero_course_tripid),
      stop: record.nom_de_l_arret_stop_name,
      line: String(record.ligne),
      destination: record.destination_stop_headsign ?? '',
      minutes: Math.max(0, Math.floor((at - nowSeconds) / 60)),
      // Positive = late. Null when the portal has no real time for the trip.
      delay_minutes:
        real !== null && scheduled !== null ? Math.round((real - scheduled) / 60) : null,
      at,
    });
  }
  return departures.sort((a, b) => a.at - b.at);
}

// ODSQL string literal: backslash and double quote are the only specials.
const quote = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/**
 * Fetch the next departures of a stop, optionally of one line.
 * @param {{ stop_name: string, line?: string }} query
 * @param {{ now?: Date }} [options]
 */
export async function fetchDepartures(
  { stop_name: stopName, line = '' },
  { now = new Date() } = {},
) {
  const name = String(stopName ?? '').trim();
  if (!name) {
    throw new Error('No stop name configured');
  }
  const clauses = [`search(nom_de_l_arret_stop_name, ${quote(name)})`];
  if (String(line).trim()) {
    clauses.push(`ligne=${quote(String(line).trim().toUpperCase())}`);
  }
  const url = new URL(API_URL);
  url.searchParams.set('where', clauses.join(' AND '));
  url.searchParams.set('order_by', 'horaire_depart_theorique');
  url.searchParams.set('limit', String(RECORD_LIMIT));
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Twisto open data HTTP ${response.status}`);
  }
  const body = await response.json();
  // `search()` matches words, so "Rethel" also finds "Caen-Rethel": keep the
  // stops whose name really contains what the user typed.
  const wanted = name.toLowerCase();
  const records = (body.results ?? []).filter((r) =>
    String(r.nom_de_l_arret_stop_name ?? '')
      .toLowerCase()
      .includes(wanted),
  );
  return parseDepartures(records, parisClockSeconds(now));
}
