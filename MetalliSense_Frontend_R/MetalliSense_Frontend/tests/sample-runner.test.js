import { expect, it, vi } from 'vitest';
import { nextSampleLine, runSampleHeat } from '../src/heatSheet/sampleRunner';

it('includes a warning confirmation before reading chemistry', async () => {
  let step = 'done';
  const heard = [];
  const reset = vi.fn(() => { step = 'charge'; });
  const following = { charge: 'confirmStart', confirmStart: 'chemistry', chemistry: 'advice', advice: 'confirm', confirm: 'done' };
  await runSampleHeat({ mode: 'en', reset, readState: () => ({ step }),
    runTurn: line => { heard.push(line); step = following[step]; } });
  expect(reset).toHaveBeenCalledOnce();
  expect(heard[1]).toBe('Yes');
  expect(heard[2]).toContain('Carbon 3.42');
  expect(step).toBe('done');
});

it('stops on a HOLD or failed turn instead of playing later approvals', async () => {
  const runTurn = vi.fn();
  await expect(runSampleHeat({ mode: 'en', reset: () => {}, readState: () => ({ step: 'charge' }), runTurn })).rejects.toThrow('Sample stopped');
  expect(runTurn).toHaveBeenCalledOnce();
});

it('provides the correct next transcript for individual microphone taps', () => {
  expect(nextSampleLine('charge', 'en')).toContain('Heat 1051');
  expect(nextSampleLine('chemistry', 'en')).toContain('Carbon 3.42');
  expect(nextSampleLine('advice', 'en')).toBe('What should I add?');
  expect(nextSampleLine('confirm', 'en')).toBe('Yes, tap it.');
  expect(nextSampleLine('done', 'en')).toBeNull();
});
