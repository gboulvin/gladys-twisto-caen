// -----------------------------------------------------------------------------
// Device type: NEXT DEPARTURES of the configured stop.
// Polled sensors: minutes before the next two departures, and a text with the
// line and destination of the next one. Also fires the `departure_soon` scene
// trigger once per trip when it gets close.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchDepartures } from '../twisto.js';

const DEVICE_TYPE = 'twisto-stop';

const logger = createLogger({ name: DEVICE_TYPE });

// One device for the stop in the config. Its id is fixed on purpose: the user
// can change the stop without orphaning the history and the dashboards.
const PLATFORM_DEVICE_ID = 'next-departures';

const FEATURE = { NEXT: 'next-minutes', FOLLOWING: 'following-minutes', NEXT_TEXT: 'next-text' };

// Scene trigger key, as declared in the manifest `scene_triggers` field.
export const DEPARTURE_SOON_TRIGGER = 'departure_soon';

// Trips already announced by `departure_soon`, to fire once per trip.
const announcedTrips = new Set();

/** Forget the announced trips (tests). */
export function resetAnnouncements() {
  announcedTrips.clear();
}

const minutesFeature = (ids, key, name) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.DURATION,
  type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
  unit: DEVICE_FEATURE_UNITS.MINUTES,
  min: 0,
  max: 1440,
  read_only: true,
  has_feedback: false,
  keep_history: false,
});

/** Format a departure as "T1 → Destination". */
export function describeDeparture(departure) {
  return departure ? `${departure.line} → ${departure.destination}`.trim() : '';
}

/**
 * Publish the states of a list of departures and fire the scene triggers.
 * Shared by the poll, the scene action and the widget refresh button.
 */
export async function publishDepartures(gladys, departures, config) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const [next, following] = departures;
  const states = [];
  // No departure left today: nothing to publish rather than a fake 0 minute.
  if (next) {
    states.push({ device_feature_external_id: ids.feature(FEATURE.NEXT), state: next.minutes });
    states.push({
      device_feature_external_id: ids.feature(FEATURE.NEXT_TEXT),
      text: describeDeparture(next),
    });
  }
  if (following) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.FOLLOWING),
      state: following.minutes,
    });
  }
  if (states.length > 0) {
    await gladys.publishStates(states);
  }

  // One event per trip, never one per poll: the core admits 300 events/minute.
  const current = new Set(departures.map((d) => d.trip));
  for (const trip of announcedTrips) {
    if (!current.has(trip)) {
      announcedTrips.delete(trip);
    }
  }
  for (const departure of departures) {
    if (departure.minutes <= config.soon_minutes && !announcedTrips.has(departure.trip)) {
      announcedTrips.add(departure.trip);
      await gladys.publishSceneEvent(DEPARTURE_SOON_TRIGGER, {
        line: departure.line,
        destination: departure.destination,
        stop: departure.stop,
        minutes: departure.minutes,
        delay_minutes: departure.delay_minutes ?? 0,
      });
    }
  }
}

export const departuresDevice = {
  key: DEVICE_TYPE,

  // Scene triggers this device fires (checked against the manifest by the tests).
  sceneTriggers: [DEPARTURE_SOON_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: `Twisto - ${config.stop_name}`,
      external_id: ids.device,
      // Read once when the user creates the device; the user's own interval is
      // applied by the poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        minutesFeature(ids, FEATURE.NEXT, 'Next departure'),
        minutesFeature(ids, FEATURE.FOLLOWING, 'Following departure'),
        {
          name: 'Next line and destination',
          external_id: ids.feature(FEATURE.NEXT_TEXT),
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  // Manifest actions owned by this device type: a button of the Configuration
  // screen, the message is displayed under it.
  actions: {
    async test_stop(gladys, { config }) {
      logger.info(`Action test_stop -> ${config.stop_name}`);
      const departures = await fetchDepartures(config);
      if (departures.length === 0) {
        return {
          en: `No upcoming departure found for "${config.stop_name}". Check the stop name (format "Caen-Rethel").`,
          fr: `Aucun départ à venir pour « ${config.stop_name} ». Vérifiez le nom de l'arrêt (format « Caen-Rethel »).`,
          de: `Keine Abfahrt für „${config.stop_name}“ gefunden. Prüfen Sie den Haltestellennamen (Format „Caen-Rethel“).`,
          es: `Ninguna salida para «${config.stop_name}». Compruebe el nombre de la parada (formato «Caen-Rethel»).`,
        };
      }
      const [next] = departures;
      return {
        en: `Twisto OK: ${describeDeparture(next)} in ${next.minutes} min.`,
        fr: `Twisto OK : ${describeDeparture(next)} dans ${next.minutes} min.`,
        de: `Twisto OK: ${describeDeparture(next)} in ${next.minutes} Min.`,
        es: `Twisto OK: ${describeDeparture(next)} en ${next.minutes} min.`,
      };
    },
  },

  async onPoll(gladys, config) {
    logger.info(`Polling departures of ${config.stop_name}...`);
    const departures = await fetchDepartures(config);
    await publishDepartures(gladys, departures, config);
  },
};
