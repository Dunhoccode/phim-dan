import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {prog} from '../anim';
import {C} from '../theme';
import {HIEU_UNG, T_CHUYEN} from '../timeline';

/** Hiệu ứng vào cảnh/cảnh quay: zoom nhẹ + mờ dần -> rõ */
export const Enter: React.FC<{children: React.ReactNode; skip?: boolean; dur?: number}> = ({children, skip, dur = T_CHUYEN}) => {
  const f = useCurrentFrame();
  if (skip) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = prog(f, 0, dur);
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, p * 1.4),
        transform: `scale(${1.1 - 0.1 * p})`,
        filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Một cảnh quay bên trong cảnh: hiện từ `from` tới `to` (chồng T_CHUYEN khung với cảnh quay sau) */
export const Shot: React.FC<{from: number; to?: number; first?: boolean; children: React.ReactNode; name?: string}> = ({
  from,
  to,
  first,
  children,
  name,
}) => (
  <Sequence from={from} durationInFrames={to === undefined ? undefined : Math.max(1, to - from + T_CHUYEN)} name={name}>
    <Enter skip={first}>{children}</Enter>
  </Sequence>
);

/** Âm thanh hiệu ứng ngắn */
export const Sfx: React.FC<{at: number; name: string; volume?: number; dur?: number}> = ({at, name, volume = 0.5, dur = 90}) => {
  if (!HIEU_UNG) return null;
  const d = Math.max(2, Math.round(dur));
  return (
    <Sequence from={Math.max(0, Math.round(at))} durationInFrames={d} layout="none" name={`sfx-${name}`}>
      <Audio
        src={staticFile(`sfx/${name}.wav`)}
        volume={(fr) => volume * interpolate(fr, [d - 12, d], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />
    </Sequence>
  );
};

/** Âm thanh môi trường suốt cảnh (nhỏ, không phải nhạc) */
export const Ambience: React.FC<{name: string; dur: number; volume?: number}> = ({name, dur, volume = 0.3}) => (
  <Sfx at={0} name={name} volume={volume} dur={dur} />
);

/** Nền tối có quầng sáng */
export const DarkBg: React.FC<{glow?: string; glow2?: string; x?: number; y?: number}> = ({
  glow = 'rgba(255,107,0,0.28)',
  glow2 = 'rgba(0,168,107,0.14)',
  x = 50,
  y = 45,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at ${x}% ${y}%, ${glow} 0%, rgba(17,17,17,0) 55%), radial-gradient(circle at 85% 90%, ${glow2} 0%, rgba(17,17,17,0) 50%), ${C.nen}`,
    }}
  />
);

/** Lưới kỹ thuật mờ (kiểu bản vẽ) */
export const Grid: React.FC<{opacity?: number; size?: number}> = ({opacity = 0.08, size = 60}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `linear-gradient(rgba(255,255,255,${opacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,${opacity}) 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
    }}
  />
);

/** Đốm sáng bay lên (bokeh) */
export const Sparks: React.FC<{n?: number; color?: string; seed?: number; opacity?: number}> = ({n = 26, color = C.cam, seed = 1, opacity = 0.6}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: number) => {
          const x = Math.sin((i + 1) * 12.9898 * (seed + k) + k * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        const speed = 0.6 + r(1) * 1.6;
        const size = 4 + r(2) * 14;
        const x = r(3) * 1080 + Math.sin(f * 0.03 + i) * 20;
        const y = ((r(4) * 2100 - f * speed * 2.2) % 2100 + 2100) % 2100 - 100;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: color,
              opacity: opacity * (0.3 + r(5) * 0.7),
              filter: `blur(${size > 12 ? 4 : 1}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Video tự quay làm nền (nếu có) */
export const ClipBg: React.FC<{src: string}> = ({src}) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill
      style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0.6) 100%)'}}
    />
  </AbsoluteFill>
);

/** Camera: phóng to quanh điểm (ox, oy) và dịch chuyển */
export const Camera: React.FC<{
  scale?: number;
  x?: number;
  y?: number;
  rotate?: number;
  ox?: number;
  oy?: number;
  blur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({scale = 1, x = 0, y = 0, rotate = 0, ox = 540, oy = 960, blur = 0, children, style}) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${ox}px ${oy}px`,
      transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Viền tối mép khung (vignette) */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Nhãn nhỏ dạng viên thuốc */
export const Pill: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties}> = ({
  children,
  bg = C.cam,
  color = '#fff',
  size = 30,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: size * 0.3,
      background: bg,
      color,
      fontFamily: "'Be Vietnam Pro', sans-serif",
      fontWeight: 800,
      fontSize: size,
      padding: `${size * 0.18}px ${size * 0.6}px`,
      borderRadius: 999,
      letterSpacing: 0.5,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);
