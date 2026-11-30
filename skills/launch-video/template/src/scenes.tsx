import { Terminal, Zap } from 'lucide-react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COPY } from './copy.ts';
import { BRAND, C, Card, Counter, Dot, Flash, Headline, Logo, MONO, Node, SANS, Slam, Stage, Tile, Typed, Wire, appear, keyFrames, progressAt, usePunch, useShape } from './kit.tsx';
import type { BeatId } from './timing.ts';

export type Sound = 'click' | 'key' | 'whoosh' | 'pop' | 'chime' | 'hit';
export type Cue = { at: number; sound: Sound; volume?: number };
type SceneDef = { Scene: () => React.JSX.Element; cues: Cue[]; cam?: { from: number; to: number }; glow?: string };

const Hook = () => {
  const frame = useCurrentFrame();
  const shape = useShape();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        {COPY.hook.clutter.map((label, i) => {
          const p = i < 4 ? 1 : progressAt(frame, i * 3 - 12, 10);
          const x = 6 + ((i * 37) % 72);
          const y = 8 + ((i * 53) % 70);
          const alarm = i % 4 === 1;
          return (
            <Card key={label} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 380, padding: '14px 18px', opacity: p, borderColor: alarm ? `${C.tension}90` : undefined, transform: `scale(${0.8 + 0.2 * p}) rotate(${((i % 5) - 2) * 2}deg)` }}>
              <div style={{ display: 'flex', gap: 7, marginBottom: 10 }}>{[0, 1, 2].map((d) => <Dot key={d} color={C.faint} size={9} />)}</div>
              <div style={{ fontFamily: MONO, fontSize: 24, color: alarm ? C.tension : C.muted }}>{label}</div>
            </Card>
          );
        })}
      </AbsoluteFill>
      <div style={{ padding: '24px 40px', borderRadius: 28, background: `${C.canvas}d0` }}>
        <Slam words={COPY.hook.question.split(' ')} start={-12} every={2} size={shape === 'wide' ? 160 : 124} />
      </div>
    </AbsoluteFill>
  );
};

const Reveal = () => {
  const frame = useCurrentFrame();
  const p = usePunch(0, 180);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40 }}>
      <Logo height={useShape() === 'wide' ? 240 : 170} p={p} />
      <div style={{ ...appear(progressAt(frame, 14, 18), 12), fontFamily: SANS, fontSize: 40, color: C.muted, textAlign: 'center', padding: '0 80px' }}>{COPY.reveal.sub}</div>
      <Flash at={0} />
    </AbsoluteFill>
  );
};

const STEP_CAMS = [{ from: 1, to: 1.06 }, { from: 1.28, to: 1.16 }, { from: 0.92, to: 1.0 }] as const;
const TYPE_AT = 14;
const PER_CHAR = 1.4;

const step = (i: 0 | 1 | 2): SceneDef => {
  const s = COPY.steps[i];
  const Scene = () => {
    const frame = useCurrentFrame();
    const card = progressAt(frame, 4, 18);
    const done = TYPE_AT + s.typed.length * PER_CHAR + 8;
    const ok = progressAt(frame, done + 10, 12);
    return (
      <AbsoluteFill>
        <Headline eyebrow={`0${i + 1} / 03`} title={s.title} sub={s.sub} />
        <Stage y={40}>
          <Card glow={ok > 0.5} style={{ ...appear(card, 30), width: 1000, minHeight: 330, padding: '30px 36px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: C.faint, fontSize: 22 }}><Terminal size={22} />Terminal</div>
            <div style={{ fontFamily: MONO, fontSize: 40, color: C.ink }}>
              <span style={{ color: C.accent }}>$ </span>
              <Typed text={s.typed} start={TYPE_AT} perChar={PER_CHAR} />
            </div>
            {s.out.map((line, j) => (
              <div key={line} style={{ ...appear(progressAt(frame, done - 6 + j * 4, 10), 6), fontFamily: MONO, fontSize: 28, color: C.muted }}>{line}</div>
            ))}
            <div style={{ ...appear(ok, 8), display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, color: C.accent, marginTop: 'auto' }}><Dot size={12} />Done</div>
          </Card>
        </Stage>
      </AbsoluteFill>
    );
  };
  const done = Math.round(TYPE_AT + s.typed.length * PER_CHAR + 8);
  return { Scene, cues: [...keyFrames(s.typed, TYPE_AT, PER_CHAR, 2).map((at) => ({ at, sound: 'key' as const, volume: 0.5 })), { at: done + 10, sound: 'pop', volume: 0.6 }], cam: STEP_CAMS[i] };
};

const GRID = 40;
const COLS = 10;

const Scale = () => {
  const frame = useCurrentFrame();
  const shape = useShape();
  const cols = shape === 'wide' ? COLS : 5;
  const hub = progressAt(frame, 0, 16);
  return (
    <AbsoluteFill>
      <Headline title={COPY.scale.title} sub={COPY.scale.sub} />
      <Stage y={70} scale={shape === 'wide' ? 0.8 : 0.85}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
          <div style={{ ...appear(hub, 20) }}>
            <Node glow icon={<Zap size={26} color={C.accent} />} name={BRAND.name} status={<><Dot size={8} /><Counter to={COPY.scale.count} start={6} dur={40} /> {COPY.scale.unit}</>} />
          </div>
          <svg width={cols * 114} height={30} style={{ overflow: 'visible' }}>
            <Wire from={[cols * 57, 0]} to={[cols * 57, 30]} p={hub} flow={(frame % 30) / 30} />
          </svg>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 100px)`, gap: 14 }}>
            {Array.from({ length: GRID }, (_, i) => {
              const lit = progressAt(frame, 6 + (i % cols) * 2 + Math.floor(i / cols) * 3, 8);
              const pulse = lit * (0.5 + 0.5 * Math.sin((frame - (i % cols) * 3) / 4));
              return (
                <Tile key={i} size={100} style={{ borderColor: lit > 0.5 ? `${C.accent}80` : C.lineStrong, boxShadow: lit > 0.5 ? `0 0 24px -6px ${C.accent}` : undefined, transform: `scale(${0.85 + 0.15 * lit})` }}>
                  <Dot color={lit > 0.5 ? C.accent : C.faint} size={12} pulse={pulse} />
                </Tile>
              );
            })}
          </div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

const End = () => {
  const frame = useCurrentFrame();
  const shape = useShape();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 34, fontFamily: SANS, textAlign: 'center', padding: '0 60px' }}>
      <Logo height={shape === 'wide' ? 180 : 140} p={usePunch(0, 160)} />
      <div style={{ ...appear(progressAt(frame, 8, 18), 12), fontSize: 38, color: C.muted }}>{BRAND.tagline}</div>
      <div style={{ ...appear(progressAt(frame, 16, 18), 12), display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span style={{ background: C.ink, color: C.canvas, borderRadius: 12, padding: '16px 28px', fontSize: 28, fontWeight: 650 }}>{BRAND.cta.label}</span>
        <span style={{ border: `1px solid ${C.lineStrong}`, borderRadius: 12, padding: '16px 26px', fontSize: 26, fontFamily: MONO, color: C.ink, background: C.panel }}>{BRAND.cta.url}</span>
      </div>
      <div style={{ ...appear(progressAt(frame, 24, 18), 8), fontSize: 23, color: C.faint }}>{BRAND.footer.join('  ·  ')}</div>
    </AbsoluteFill>
  );
};

export const SCENES: Record<BeatId, SceneDef> = {
  hook: { Scene: Hook, cues: [{ at: 0, sound: 'hit', volume: 0.5 }, ...[6, 15, 24, 33].map((at) => ({ at, sound: 'pop' as const, volume: 0.3 }))], cam: { from: 1, to: 1.06 }, glow: C.tension },
  reveal: { Scene: Reveal, cues: [{ at: 0, sound: 'hit', volume: 0.6 }, { at: 14, sound: 'chime', volume: 0.5 }], cam: { from: 1.04, to: 1 } },
  step1: step(0),
  step2: step(1),
  step3: step(2),
  scale: { Scene: Scale, cam: { from: 1.15, to: 0.96 }, cues: Array.from({ length: COLS }, (_, i) => ({ at: 6 + i * 2, sound: 'pop' as const, volume: 0.25 })) },
  end: { Scene: End, cues: [{ at: 0, sound: 'hit', volume: 0.5 }, { at: 4, sound: 'chime', volume: 0.6 }], cam: { from: 1.03, to: 1 } },
};
