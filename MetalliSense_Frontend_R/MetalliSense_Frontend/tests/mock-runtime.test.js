import { afterAll, beforeAll, expect, it } from 'vitest';
import { dispatch, requirePort, startMock } from '../src/mock/server';
import { handleTurn, initialState } from '../src/heatSheet/heatFlow';
import { runSampleHeat } from '../src/heatSheet/sampleRunner';
import { heatSheetCsv } from '../src/heatSheet/heatReport';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
globalThis.sessionStorage = { removeItem() {} };
globalThis.window = new EventTarget();
const networkRequests = [];
window.fetch = async url => { networkRequests.push(url); throw new Error('Unexpected network request'); };
globalThis.document = { addEventListener() {} };
globalThis.location = { href: 'https://mock.example/', origin: 'https://mock.example' };
window.location = location;

beforeAll(startMock);
afterAll(() => window.dispatchEvent(new Event('pagehide')));

it('keeps the seeded HOLD heat locked without consuming its stock', async () => {
  const store = requirePort('premeltGate/store');
  const before = store.availableKg('PIG-1053');
  const gate = await dispatch('POST', '/api/v2/premelt/heats/H-1053/gate-check', { by: 'Mock test' });
  expect(gate.status).toBe(200);
  expect(gate.data.data.decision).toBe('HOLD');
  const start = await dispatch('POST', '/api/v2/premelt/heats/H-1053/start-melting', { by: 'Mock test', acknowledgeWarnings: true });
  expect(start.status).toBeGreaterThanOrEqual(400);
  expect(store.availableKg('PIG-1053')).toBe(before);
});

it('provides local copilot replies and honest speech status without network requests', async () => {
  const reply = await window.fetch('http://localhost:8001/copilot/chat', {
    method: 'POST', body: JSON.stringify({ message: 'What is H-1051 status?' }),
  });
  expect((await reply.json()).response).toContain('H-1051');
  const status = await window.fetch('http://localhost:8001/copilot/voice/status');
  expect(await status.json()).toMatchObject({ stt_available: false, stt_provider: 'browser' });
  expect(networkRequests).toEqual([]);
});

it('preserves the method and body of a fetch Request object', async () => {
  const request = new Request('https://mock.example/copilot/chat', {
    method: 'POST', body: JSON.stringify({ message: 'Stock inventory' }),
  });
  const response = await window.fetch(request);
  expect(response.ok).toBe(true);
  expect((await response.json()).response).toMatch(/Available inventory/);
  expect(storage.has('metallisense.browser-demo.v1')).toBe(true);
});

it.each(['en', 'ta', 'tanglish', 'hi'])('completes and replays H-1051 in %s without speech or external requests', async mode => {
  const premelt = await import('../src/services/premeltService');
  const workflow = await import('../src/services/workflowService');
  const mechanical = await import('../src/services/mechanicalService');
  const sales = await import('../src/services/salesService');
  const api = { ...premelt, ...workflow, ...mechanical, ...sales };
  let state = initialState();
  const replies = [];
  await runSampleHeat({ mode, reset: async () => { await premelt.resetDemo(); state = initialState(); },
    readState: () => state, runTurn: async line => {
      const out = await handleTurn(state, line, api, mode === 'tanglish' ? 'ta' : mode);
      state = out.state;
      replies.push({ step: state.step, speech: out.speech });
    } });
  expect(state.step, JSON.stringify(replies)).toBe('done');
  expect(state.heatId).toBe('H-1051');
  expect(state.tap).toBeTruthy();
  expect(heatSheetCsv(state)).toContain('H-1051');
  expect(requirePort('premeltGate/store').heats.get('H-1051').status).toBe('COMPLETED');
  expect(networkRequests).toEqual([]);
});
