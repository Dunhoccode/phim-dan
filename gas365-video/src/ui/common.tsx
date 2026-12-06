import React from 'react';
import {C, FONT} from '../theme';
import {tachHieu, TEN_HIEU} from '../timeline';

/** Ngọn lửa logo */
export const Flame: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 40, style}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={style}>
    <defs>
      <linearGradient id="flameG" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#FF4D00" />
        <stop offset="0.6" stopColor={C.cam} />
        <stop offset="1" stopColor="#FFB000" />
      </linearGradient>
    </defs>
    <path
      d="M52 4 C60 30 88 44 88 76 C88 102 70 118 50 118 C28 118 12 102 12 78 C12 58 24 46 32 34 C34 48 40 56 48 58 C42 40 44 20 52 4 Z"
      fill="url(#flameG)"
    />
    <path d="M50 64 C56 78 68 84 68 98 C68 110 60 116 50 116 C40 116 32 110 32 99 C32 88 42 82 50 64 Z" fill="#FFD24A" />
  </svg>
);

/** Mũi tên → (font không có ký tự này nên vẽ bằng SVG) */
export const Arrow: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg
    width={size * 0.95}
    height={size * 0.6}
    viewBox="0 0 95 60"
    style={{display: 'inline-block', verticalAlign: 'middle', margin: `0 ${size * 0.16}px`, position: 'relative', top: -size * 0.05}}
  >
    <path d="M4 30 H78 M56 8 L82 30 L56 52" stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** In chữ, tự thay "→" bằng mũi tên SVG */
export const TextArrow: React.FC<{text: string; size: number; color: string}> = ({text, size, color}) => {
  const parts = text.split('→');
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Arrow size={size} color={color} />}
          {p.trim()}
        </React.Fragment>
      ))}
    </>
  );
};

/** Chữ thương hiệu 2 màu (phần đầu trắng/`mauDau`, từ cuối cam) – theo "thuongHieu.ten" của bản đang xuất */
export const ChuHieu: React.FC<{ten?: string; mauDau?: string}> = ({ten = TEN_HIEU, mauDau = C.trang}) => {
  const [dau, cuoi] = tachHieu(ten);
  return (
    <>
      {dau && <span style={{color: mauDau, whiteSpace: 'pre'}}>{dau}</span>}
      <span style={{color: C.cam}}>{cuoi}</span>
    </>
  );
};

export const Logo: React.FC<{size: number; ten?: string; style?: React.CSSProperties}> = ({size, ten = TEN_HIEU, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.12, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.01, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>
    <Flame size={size * 0.95} />
    <span>
      <ChuHieu ten={ten} />
    </span>
  </div>
);

/** Dấu tích tròn */
export const CheckCircle: React.FC<{size: number; color?: string; ring?: number}> = ({size, color = C.xanh, ring = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    {ring > 0 && ring < 1 && <circle cx={50} cy={50} r={46 + ring * 40} fill="none" stroke={color} strokeWidth={6 * (1 - ring)} opacity={1 - ring} />}
    <circle cx={50} cy={50} r={46} fill="#fff" />
    <circle cx={50} cy={50} r={40} fill={color} />
    <path d="M29 51 L44 66 L72 36" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Đường ký tên (vẽ dần theo p) */
export const Signature: React.FC<{d: string; p: number; color?: string; width?: number; len?: number}> = ({
  d,
  p,
  color = '#1C3D8F',
  width = 5,
  len = 1400,
}) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;

export const SIG_A = 'M10 60 C30 10 40 10 38 50 C36 80 20 70 40 40 C55 20 60 60 70 45 C80 30 85 55 95 40 C105 28 110 50 125 38 C140 26 150 46 175 30';
export const SIG_B = 'M8 50 C20 20 45 15 40 45 C35 70 55 65 62 35 C66 20 72 60 85 50 C95 42 98 30 110 42 C120 52 130 30 140 44 C150 56 165 40 180 46';
