import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Backdrop, Beat, C, Camera, SANS } from './kit.tsx';
import { SCENES, type Cue } from './scenes.tsx';
import { SLOTS, TOTAL_FRAMES, sec } from './timing.ts';
import { LINES } from './voice.ts';

export type LaunchProps = { music: boolean; sfx: boolean; voice?: boolean };

const XF = 6;

const allCues = (): Cue[] =>
  SLOTS.flatMap((slot, i) => [
    ...(i > 0 ? [{ at: slot.from - 8, sound: 'whoosh' as const, volume: 0.45 }] : []),
    ...SCENES[slot.id].cues.map((c) => ({ ...c, at: slot.from + c.at })),
  ]).filter((c) => c.at >= 0 && c.at < TOTAL_FRAMES);

const Music = ({ level }: { level: number }) => {
  const frame = useCurrentFrame();
  const volume = interpolate(frame, [TOTAL_FRAMES - 40, TOTAL_FRAMES - 4], [level, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <Audio src={staticFile('audio/music.wav')} volume={volume} />;
};

const Glow = () => {
  const frame = useCurrentFrame();
  const slot = [...SLOTS].reverse().find((s) => frame >= s.from) ?? SLOTS[0]!;
  return <Backdrop glow={SCENES[slot.id].glow ?? C.accent} strength={SCENES[slot.id].glow ? 0.1 : 0.13} />;
};

export const Launch = ({ music, sfx, voice = false }: LaunchProps) => (
  <AbsoluteFill style={{ background: C.canvas, fontFamily: SANS }}>
    <Glow />
    {SLOTS.map((slot, i) => {
      const { Scene, cam } = SCENES[slot.id];
      const first = i === 0;
      const last = i === SLOTS.length - 1;
      return (
        <Sequence key={slot.id} from={first ? 0 : slot.from - XF} durationInFrames={slot.len + (first ? 0 : XF) + (last ? 0 : XF)} premountFor={10}>
          <Sequence from={first ? 0 : XF} layout="none">
            <Beat len={slot.len + (last ? 0 : XF)} fadeIn={first ? 0 : 8} fadeOut={last ? 22 : 8}>
              <Camera len={slot.len} from={cam?.from ?? 1} to={cam?.to ?? 1.04}>
                <Scene />
              </Camera>
            </Beat>
          </Sequence>
        </Sequence>
      );
    })}
    {/* Under the voice, the bed drops from 0.8 to 0.5 and the effects to 60%. */}
    {music && <Music level={voice ? 0.5 : 0.8} />}
    {voice && SLOTS.map((slot) => (
      <Sequence key={`vo-${slot.id}`} from={slot.from + sec(LINES[slot.id].at)} durationInFrames={slot.len + 30} layout="none">
        <Audio src={staticFile(`audio/vo/${slot.id}.wav`)} />
      </Sequence>
    ))}
    {sfx && allCues().map((cue, i) => (
      <Sequence key={`${cue.sound}-${cue.at}-${i}`} from={cue.at} durationInFrames={45} layout="none">
        <Audio src={staticFile(`audio/${cue.sound}.wav`)} volume={(cue.volume ?? 0.6) * (voice ? 0.6 : 1)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
