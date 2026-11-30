// The voiceover cuts: one spoken line per beat, placed at the beat's cut plus `at` seconds. Each line says the beat's idea
// in spoken words (not the headline read out) and ends inside its beat; `pnpm voice` prints each line's length against
// the room it has. Kokoro voice `af_heart`, the same as the explainer-video skill.
import type { BeatId } from './timing.ts';

export const VOICE = { voice: 'af_heart', lang: 'en-us', speed: 1.08 } as const;

export const LINES: Record<BeatId, { text: string; at: number }> = {
  hook: { text: 'Your whole week went to setup.', at: 0.15 },
  reveal: { text: 'Meet Acme.', at: 0.35 },
  step1: { text: 'One command finds every service.', at: 0.15 },
  step2: { text: 'It builds them and wires them up.', at: 0.15 },
  step3: { text: 'Every push gets its own preview.', at: 0.15 },
  scale: { text: 'Forty services work the same way.', at: 0.15 },
  end: { text: 'Acme. Ship the thing, not the setup.', at: 0.25 },
};
