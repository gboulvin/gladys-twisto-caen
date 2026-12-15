// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene, declared in the
// manifest `scene_actions` field and registered by index.js with
// `gladys.onSceneAction(key, ...)`. `fields` arrive RESOLVED; resolve an object
// of the declared scalar `outputs`. Throwing fails THIS action only.
//
// Scene TRIGGERS are the other direction: `departure_soon` is fired by the
// departures device (src/devices/departures.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchDepartures } from './twisto.js';
import { describeDeparture, publishDepartures } from './devices/departures.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Look up the next departure of a stop (the configured one by default) and
  // hand it to the following actions, e.g. a "say it out loud" action.
  async get_next_departure(gladys, { fields, config }) {
    const query = {
      stop_name: fields.stop || config.stop_name,
      line: fields.line ?? '',
    };
    logger.info(`Scene action get_next_departure <- ${query.stop_name} ${query.line}`);
    const departures = await fetchDepartures(query);
    const [next] = departures;
    if (!next) {
      return { found: false, minutes: 0, line: '', destination: '', summary: '' };
    }
    return {
      found: true,
      minutes: next.minutes,
      line: next.line,
      destination: next.destination,
      summary: `${describeDeparture(next)}: ${next.minutes} min`,
    };
  },

  // Re-read the configured stop now and publish the device states.
  async refresh_departures(gladys, { config }) {
    logger.info('Scene action refresh_departures');
    const departures = await fetchDepartures(config);
    await publishDepartures(gladys, departures, config);
    return { count: departures.length };
  },
};
