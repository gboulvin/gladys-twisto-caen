// -----------------------------------------------------------------------------
// Dashboard widgets: the integration answers `onWidgetGet(key)` with a
// declarative content the core renders. Each entry of WIDGETS is keyed by the
// manifest widget `key` and exposes get() and an optional action().
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { fetchDepartures } from './twisto.js';
import { publishDepartures } from './devices/departures.js';

const logger = createLogger({ name: 'widgets' });

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const ACTIONS = { REFRESH: 'refresh' };
const ROWS = 5;

const text = (en, fr, de, es) => ({ en, fr, de, es });

function delayColor(departure) {
  if (departure.delay_minutes === null) return WIDGET_COLORS.NEUTRAL;
  if (departure.delay_minutes >= 3) return WIDGET_COLORS.DANGER;
  if (departure.delay_minutes >= 1) return WIDGET_COLORS.WARNING;
  return WIDGET_COLORS.SUCCESS;
}

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NEXT_DEPARTURES_WIDGET}`);
      const departures = await fetchDepartures(config);
      const components = [
        { type: 'text', text: `${config.stop_name}`.slice(0, 40), variant: 'heading' },
      ];
      if (departures.length === 0) {
        components.push({
          type: 'text',
          text: text(
            'No upcoming departure.',
            'Aucun départ à venir.',
            'Keine Abfahrt in Sicht.',
            'Ninguna salida próxima.',
          ),
        });
      } else {
        components.push({
          type: 'status',
          items: departures.slice(0, ROWS).map((d) => ({
            label: `${d.line} → ${d.destination}`.slice(0, 40),
            value: `${d.minutes} min`,
            icon: 'clock',
            color: delayColor(d),
          })),
        });
      }
      components.push({
        type: 'button',
        label: text('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH, params: {} },
      });
      // Departures move every minute: a short TTL keeps the dashboard fresh.
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NEXT_DEPARTURES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await publishDepartures(gladys, await fetchDepartures(config), config);
        return text('Updated.', 'Mis à jour.', 'Aktualisiert.', 'Actualizado.');
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
