import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NEXT_DEPARTURES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];

const setup = (t, records) => {
  mockFetch(t, records);
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-15T15:20:00Z') });
};
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content is rendered exactly as sent, with one row per departure', async (t) => {
  setup(t);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, 4);
  assert.equal(status.items[0].value, '2 min');
});

test('an empty stop still renders a valid content', async (t) => {
  setup(t, []);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(!content.components.some((c) => c.type === 'status'));
});

test('the refresh button is handled and answers a short toast in four languages', async (t) => {
  setup(t);
  const [button] = (await getContent()).components.filter((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: button.action.key,
    params: button.action.params,
    settings: {},
    config,
  });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang] && message[lang].length <= 200);
  }
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
