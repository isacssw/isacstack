export const FPS = 30;
export const BPM = 120;

export type BeatId = 'hook' | 'reveal' | 'step1' | 'step2' | 'step3' | 'scale' | 'end';

type BeatDef = { id: BeatId; beats: number; drop?: true; arp?: true; outro?: true };

/** The beat sheet, in order. `beats` counts musical beats (0.5 s each at 120 BPM). `drop`, `arp` and `outro` mark where the kick, the arp and the end card start. */
export const SHEET: readonly BeatDef[] = [
  { id: 'hook', beats: 5 },
  { id: 'reveal', beats: 4, drop: true },
  { id: 'step1', beats: 6 },
  { id: 'step2', beats: 6 },
  { id: 'step3', beats: 6 },
  { id: 'scale', beats: 6, arp: true },
  { id: 'end', beats: 7, outro: true },
];

const BEAT_S = 60 / BPM;
export const sec = (seconds: number): number => Math.round(seconds * FPS);

export type Slot = { id: BeatId; from: number; len: number; startS: number };

export const SLOTS: Slot[] = SHEET.map((b, i) => {
  const startS = SHEET.slice(0, i).reduce((s, x) => s + x.beats * BEAT_S, 0);
  const from = sec(startS);
  return { id: b.id, from, len: sec(startS + b.beats * BEAT_S) - from, startS };
});

const startOf = (flag: 'drop' | 'arp' | 'outro', fallback: number): number => SLOTS[SHEET.findIndex((b) => b[flag])]?.startS ?? fallback;

export const DURATION_S = SHEET.reduce((s, b) => s + b.beats * BEAT_S, 0);
export const DROP_S = startOf('drop', 0);
export const OUTRO_S = startOf('outro', DURATION_S);
export const ARP_S = startOf('arp', OUTRO_S);
export const TOTAL_FRAMES = sec(DURATION_S);
