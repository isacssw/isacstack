import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import brand from '../brand.json' with { type: 'json' };

export const BRAND = brand;
export const C = brand.colors;
export const SANS = brand.fonts.sans;
export const MONO = brand.fonts.mono;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 → 1 from `start` over `dur` frames, eased. */
export const progressAt = (frame: number, start: number, dur = 18, ease = easeOut): number =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: ease });

export const useProgress = (start: number, dur = 18): number => progressAt(useCurrentFrame(), start, dur);

export const usePunch = (start: number, stiffness = 220): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping: 11, stiffness, mass: 0.6 } });
};

export const appear = (p: number, rise = 18): CSSProperties => ({
  opacity: Math.min(1, p),
  transform: `translateY(${(1 - p) * rise}px)`,
  filter: p < 1 ? `blur(${Math.max(0, 1 - p) * 6}px)` : undefined,
});

export type Shape = 'wide' | 'square' | 'tall';
export const useShape = (): Shape => {
  const { width, height } = useVideoConfig();
  return width > height ? 'wide' : width === height ? 'square' : 'tall';
};

export const Backdrop = ({ glow = C.accent, strength = 0.12, x = 50, y = 52 }: { glow?: string; strength?: number; x?: number; y?: number }) => {
  const a = Math.round(strength * 255).toString(16).padStart(2, '0');
  const b = Math.round(strength * 0.35 * 255).toString(16).padStart(2, '0');
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(circle, #ffffff1a 1.1px, transparent 1.3px)', backgroundSize: '28px 28px', maskImage: 'radial-gradient(ellipse 75% 70% at 50% 50%, #000 30%, transparent 100%)' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 600px at ${x}% ${y}%, ${glow}${a} 0%, ${glow}${b} 45%, transparent 100%)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 55%, #000000a0 100%)' }} />
    </AbsoluteFill>
  );
};

/** `*words*` in a title render in the accent colour. */
export const Accent = ({ text }: { text: string }) => (
  <>
    {text.split('*').map((part, i) => (i % 2 ? <span key={i} style={{ color: C.accent }}>{part}</span> : <span key={i}>{part}</span>))}
  </>
);

export const Headline = ({ eyebrow, title, sub, delay = 0, top }: { eyebrow?: string; title: string; sub?: string; delay?: number; top?: number }) => {
  const frame = useCurrentFrame();
  const shape = useShape();
  const size = shape === 'wide' ? 96 : shape === 'square' ? 76 : 84;
  return (
    <div style={{ position: 'absolute', top: top ?? (shape === 'tall' ? 220 : 90), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', padding: '0 72px' }}>
      {eyebrow && <div style={{ ...appear(progressAt(frame, delay, 14), 8), fontFamily: MONO, fontSize: 24, letterSpacing: '0.18em', color: C.accent, textTransform: 'uppercase' }}>{eyebrow}</div>}
      <div style={{ ...appear(progressAt(frame, delay + 3, 18), 26), fontFamily: SANS, fontWeight: 750, fontSize: size, letterSpacing: '-0.04em', lineHeight: 1.02, color: C.ink }}>
        <Accent text={title} />
      </div>
      {sub && <div style={{ ...appear(progressAt(frame, delay + 9, 18), 12), fontFamily: SANS, fontSize: shape === 'wide' ? 32 : 30, color: C.muted, letterSpacing: '-0.01em' }}>{sub}</div>}
    </div>
  );
};

export const Slam = ({ words, start = 0, every = 4, size = 140, color = C.ink }: { words: string[]; start?: number; every?: number; size?: number; color?: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.28}px`, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: '-0.05em', lineHeight: 1, color, padding: '0 60px' }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - start - i * every, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
        const accent = w.startsWith('*');
        return (
          <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 40}px)`, color: accent ? C.accent : undefined }}>
            {w.replaceAll('*', '')}
          </span>
        );
      })}
    </div>
  );
};

export const Flash = ({ at, color = '#ffffff', peak = 0.16, len = 8 }: { at: number; color?: string; peak?: number; len?: number }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + len], [0, peak, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: 'none' }} />;
};

export const Counter = ({ to, start = 0, dur = 30, suffix = '', style }: { to: number; start?: number; dur?: number; suffix?: string; style?: CSSProperties }) => {
  const frame = useCurrentFrame();
  const v = Math.round(to * progressAt(frame, start, dur));
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{v.toLocaleString('en-US')}{suffix}</span>;
};

export const Stage = ({ children, y = 0, scale = 1 }: { children: ReactNode; y?: number; scale?: number }) => {
  const shape = useShape();
  const base = shape === 'wide' ? 1.3 : shape === 'square' ? 0.95 : 1.0;
  const dy = shape === 'tall' ? 120 : 90;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ transform: `translateY(${dy + y}px) scale(${base * scale})` }}>{children}</div>
    </AbsoluteFill>
  );
};

export const Card = ({ children, style, glow = false }: { children: ReactNode; style?: CSSProperties; glow?: boolean }) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${C.raised} 0%, ${C.panel} 100%)`,
      border: `1px solid ${glow ? `${C.accent}66` : C.lineStrong}`,
      borderRadius: 18,
      boxShadow: `inset 0 1px 0 #ffffff0d, 0 30px 80px -30px #000000e0${glow ? `, 0 0 0 4px ${C.accent}14, 0 0 60px -10px ${C.accent}50` : ''}`,
      fontFamily: SANS,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Tile = ({ children, size = 52, style }: { children: ReactNode; size?: number; style?: CSSProperties }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.27, background: C.overlay, border: `1px solid ${C.lineStrong}`, display: 'grid', placeItems: 'center', flexShrink: 0, ...style }}>{children}</div>
);

export const Dot = ({ color = C.accent, size = 9, pulse = 0 }: { color?: string; size?: number; pulse?: number }) => (
  <span style={{ width: size, height: size, borderRadius: '50%', background: color, display: 'inline-block', boxShadow: `0 0 0 ${pulse * 6}px ${color}22, 0 0 ${8 + pulse * 10}px ${color}80`, flexShrink: 0 }} />
);

export const Pill = ({ children, color = C.muted, style }: { children: ReactNode; color?: string; style?: CSSProperties }) => (
  <span style={{ fontFamily: SANS, fontSize: 18, fontWeight: 500, color, background: C.overlay, border: `1px solid ${C.lineStrong}`, borderRadius: 999, padding: '4px 12px', whiteSpace: 'nowrap', ...style }}>{children}</span>
);

/** Text typed in, one character per `perChar` frames from `start`, with a caret while it types. */
export const Typed = ({ text, start, perChar = 1.2, style }: { text: string; start: number; perChar?: number; style?: CSSProperties }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) / perChar)));
  const caret = frame >= start - 6 && (n < text.length || Math.floor(frame / 8) % 2 === 0) && frame < start + text.length * perChar + 30;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {caret && <span style={{ display: 'inline-block', width: 2, height: '1.05em', background: C.ink, marginLeft: 2, transform: 'translateY(0.18em)' }} />}
    </span>
  );
};

/** Frames at which typed characters land, for key sounds. */
export const keyFrames = (text: string, start: number, perChar = 1.2, every = 2): number[] =>
  Array.from({ length: text.length }, (_, i) => Math.floor(start + (i + 1) * perChar)).filter((_, i) => i % every === 0 && text[i] !== ' ');

/** A curved connector with a glowing pulse travelling along it. `p` draws it; `flow` (0–1) moves the pulse. */
export const Wire = ({ from, to, p = 1, flow = -1 }: { from: [number, number]; to: [number, number]; p?: number; flow?: number }) => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const d = `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.25;
  return (
    <g>
      <path d={d} fill="none" stroke="#ffffff14" strokeWidth={3} />
      <path d={d} fill="none" stroke={C.accent} strokeOpacity={0.8} strokeWidth={2.5} strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{ filter: `drop-shadow(0 0 6px ${C.accent})` }} />
      {flow >= 0 && flow <= 1 && p >= 1 && <path d={d} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" strokeDasharray={`28 ${len}`} strokeDashoffset={-flow * len + 14} style={{ filter: `drop-shadow(0 0 8px ${C.accent})` }} />}
    </g>
  );
};

export const Node = ({ icon, name, status, glow = false, width = 340, style }: { icon: ReactNode; name: string; status?: ReactNode; glow?: boolean; width?: number; style?: CSSProperties }) => (
  <Card glow={glow} style={{ width, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16, ...style }}>
    <Tile size={54}>{icon}</Tile>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
      <div style={{ fontSize: 25, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{name}</div>
      {status && <div style={{ fontSize: 19, color: C.muted, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>{status}</div>}
    </div>
  </Card>
);

/** The logo: brand.json `logo` (a file in public/) or the name set as a wordmark. `p` scales and fades it in. */
export const Logo = ({ height = 140, p = 1 }: { height?: number; p?: number }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `scale(${0.7 + 0.3 * p})`, display: 'flex', alignItems: 'center', gap: height * 0.25 }}>
    {BRAND.logo ? (
      <Img src={staticFile(BRAND.logo)} style={{ height }} />
    ) : (
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: height, letterSpacing: '-0.05em', color: C.ink, lineHeight: 1 }}>{BRAND.name}</span>
    )}
  </div>
);

export const Beat = ({ len, children, fadeIn = 8, fadeOut = 8 }: { len: number; children: ReactNode; fadeIn?: number; fadeOut?: number }) => {
  const frame = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(frame, [0, fadeIn], [0, 1], clamp) : 1, fadeOut ? interpolate(frame, [len - fadeOut, len], [1, 0], clamp) : 1);
  const blur = (1 - o) * 8;
  return <AbsoluteFill style={{ opacity: o, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Camera = ({ len, from = 1, to = 1.05, children }: { len: number; from?: number; to?: number; children: ReactNode }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: easeInOut });
  return <AbsoluteFill style={{ transform: `scale(${from + (to - from) * p})` }}>{children}</AbsoluteFill>;
};
