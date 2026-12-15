// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides the defaults and
// normalizes the received object so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  // Name of the stop as the Twisto open data writes it ("Commune-Stop").
  stop_name: 'Caen-Rethel',
  // Optional line filter, e.g. "T1". Empty = every line of the stop.
  line: '',
  // Minutes before departure at which the `departure_soon` trigger fires.
  soon_minutes: 5,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 120,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const text = (value, fallback) => (typeof value === 'string' ? value.trim() : fallback);
  const number = (value, fallback) => {
    const n = Number(value ?? fallback);
    return Number.isFinite(n) ? n : fallback;
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    // An emptied stop field falls back to the default: a poll needs a stop.
    stop_name: text(raw.stop_name, DEFAULT_CONFIG.stop_name) || DEFAULT_CONFIG.stop_name,
    line: text(raw.line, DEFAULT_CONFIG.line),
    soon_minutes: number(raw.soon_minutes, DEFAULT_CONFIG.soon_minutes),
    poll_frequency: number(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
