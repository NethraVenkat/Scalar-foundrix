import { afterEach, expect, it, vi } from 'vitest';
import { tryRealCopilot } from '../src/mock/copilotTransport';

afterEach(() => vi.unstubAllEnvs());

it('standalone hosting never contacts an Agent for chat or voice', async () => {
  vi.stubEnv('VITE_MOCK_STANDALONE', 'true');
  const network = vi.fn();
  for (const path of ['chat', 'chat/history', 'voice/status', 'voice/transcribe', 'evon/phrase']) {
    expect(await tryRealCopilot(network, 'http://localhost:8001/copilot/' + path)).toBeNull();
  }
  expect(network).not.toHaveBeenCalled();
});

it('an explicitly configured hybrid demo can still use its Agent', async () => {
  vi.stubEnv('VITE_MOCK_STANDALONE', 'false');
  const response = new Response('{}');
  const network = vi.fn().mockResolvedValue(response);
  expect(await tryRealCopilot(network, 'http://localhost:8001/copilot/chat')).toBe(response);
  expect(network).toHaveBeenCalledOnce();
});
