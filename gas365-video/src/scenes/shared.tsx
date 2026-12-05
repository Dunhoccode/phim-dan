import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EASE_IO, prog} from '../anim';
import {C} from '../theme';
import {HIEU_UNG, T_CHUYEN} from '../timeline';

/** Chuyển cảnh: cảnh mới hiện dần (mờ -> rõ, thu nhỏ nhẹ); `ra` = khung cảnh bắt đầu rời đi (nhoè + tối nhẹ dưới cảnh sau) */
export const Enter: React.FC<{children: React.ReactNode; skip?: boolean; dur?: number; ra?: number}> = ({children, skip, dur = T_CHUYEN, ra}) => {
  const f = useCurrentFrame();
  const p = skip ? 1 : prog(f, 0, dur, EASE_IO);
  const q = ra === undefined ? 0 : prog(f, ra, dur, EASE_IO);
  const mo = (1 - p) * 14 + q * 12;
  const loc = [mo > 0.05 ? `blur(${mo}px)` : '', q > 0 ? `brightness(${1 - 0.2 * q})` : ''].join(' ').trim();
  return (
    <AbsoluteFill
      style={{
        opacity: p,
        transform: p < 1 || q > 0 ? `scale(${(1.06 - 0.06 * p) * (1 + 0.04 * q)})` : undefined,
        filter: loc || undefined,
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
    <Enter skip={first} ra={to === undefined ? undefined : to - from}>
      {children}
    </Enter>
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

const ngauNhien = (i: number, k: number) => {
  const x = Math.sin((i + 1) * 78.233 + k * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Pháo giấy rơi */
export const Confetti: React.FC<{n?: number}> = ({n = 70}) => {
  const f = useCurrentFrame();
  const colors = [C.cam, C.xanhSang, '#fff', '#FFC23D', C.xanh];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: number) => ngauNhien(i, k);
        const speed = 3 + r(1) * 4;
        const y = -60 + ((f * speed + r(2) * 2000) % 2050);
        const x = r(3) * 1080 + Math.sin(f * 0.05 + i) * 30;
        const rot = f * (4 + r(4) * 8) + r(5) * 360;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 12 + r(6) * 10,
              height: 22 + r(7) * 12,
              background: colors[i % colors.length],
              borderRadius: 3,
              transform: `rotate(${rot}deg) scaleX(${Math.cos(f * 0.2 + i)})`,
              opacity: 0.85,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Tim bay lên */
export const Hearts: React.FC<{start: number; x?: number; y?: number}> = ({start, x = 470, y = 760}) => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(7).fill(0).map((_, i) => {
        const t = (f - start - i * 5) / 45;
        if (t < 0 || t > 1) return null;
        return (
          <svg
            key={i}
            width={60}
            height={56}
            viewBox="0 0 60 56"
            style={{
              position: 'absolute',
              left: x + Math.sin(i * 2.1) * 150 + Math.sin(t * 6 + i) * 20,
              top: y - t * 360,
              opacity: 1 - t,
              transform: `scale(${0.6 + ngauNhien(i, 4) * 0.8})`,
            }}
          >
            <path d="M30 54 C8 38 0 26 0 16 C0 6 8 0 16 0 C23 0 28 4 30 9 C32 4 37 0 44 0 C52 0 60 6 60 16 C60 26 52 38 30 54 Z" fill={i % 2 ? C.cam : '#FF4D6D'} />
          </svg>
        );
      })}
    </>
  );
};

/** Đường chỉ dẫn từ nhãn tới chi tiết (vẽ dần theo p), có chấm tròn ở đầu chi tiết */
export const Leader: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string; width?: number}> = ({
  x1,
  y1,
  x2,
  y2,
  p,
  color = C.cam,
  width = 5,
}) => {
  if (p <= 0) return null;
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#111" strokeOpacity={0.55} strokeWidth={width + 5} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {p >= 0.98 && (
        <>
          <circle cx={x2} cy={y2} r={13} fill="#fff" />
          <circle cx={x2} cy={y2} r={8} fill={color} />
        </>
      )}
    </svg>
  );
};

/** Vòng sáng lan toả (nhấn mạnh 1 điểm) */
export const Ping: React.FC<{x: number; y: number; at: number; color?: string; r?: number}> = ({x, y, at, color = C.xanhSang, r = 90}) => {
  const f = useCurrentFrame();
  const t = (f - at) / 22;
  if (t < 0 || t > 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r * t,
        top: y - r * t,
        width: r * 2 * t,
        height: r * 2 * t,
        borderRadius: '50%',
        border: `6px solid ${color}`,
        opacity: 1 - t,
        pointerEvents: 'none',
      }}
    />
  );
};
