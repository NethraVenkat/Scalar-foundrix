import { SAMPLE_HEAT } from './sampleHeat';

const YES = { en: 'Yes', ta: 'ஆமா', tanglish: 'Aama', hi: 'हाँ' };
const INDEX = { charge: 0, chemistry: 1, advice: 2, confirm: 3 };

export function nextSampleLine(step, mode = 'en') {
  if (step === 'done') return null;
  if (step === 'confirmStart') return YES[mode] || YES.en;
  return (SAMPLE_HEAT[mode] || SAMPLE_HEAT.en)[INDEX[step]] || null;
}

// Use the same runner for playback and tests. A fresh seed makes replay reliable
// even after a previous visit completed H-1051 in persisted browser storage.
export async function runSampleHeat({ mode, reset, readState, runTurn, pause = () => Promise.resolve() }) {
  await reset();
  for (let turn = 0; turn < 6; turn++) {
    const before = readState().step;
    const line = nextSampleLine(before, mode);
    if (!line) return;
    await runTurn(line, 'H-1051 sample transcript');
    const after = readState();
    if (after.step === 'done') return;
    if (after.step === before || (before === 'advice' && after.step === 'chemistry')) {
      throw new Error('Sample stopped. Review the heat checks shown in the conversation.');
    }
    await pause();
  }
  throw new Error('Sample did not finish. Start a new heat and try again.');
}
