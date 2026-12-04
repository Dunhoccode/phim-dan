import React from 'react';
import {C, FONT} from '../theme';

type P = {size: number; color?: string; style?: React.CSSProperties};

const sao = (cx: number, cy: number, R: number, r: number) =>
  new Array(10)
    .fill(0)
    .map((_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const d = i % 2 ? r : R;
      return `${(cx + Math.cos(a) * d).toFixed(2)},${(cy + Math.sin(a) * d).toFixed(2)}`;
    })
    .join(' ');

export const IconFactory: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <rect x={66} y={10} width={14} height={40} fill={color} />
    <path d="M6 92 V50 L28 62 V50 L50 62 V50 L72 62 V44 H94 V92 Z" fill={color} />
    {[16, 38, 60, 80].map((x) => (
      <rect key={x} x={x} y={72} width={9} height={9} fill={C.nen} opacity={0.7} />
    ))}
  </svg>
);

export const IconHouse: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M8 50 L50 12 L92 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 46 L50 20 L80 46 V90 H20 Z" fill={color} />
    <rect x={42} y={60} width={16} height={30} rx={2} fill={C.nen} opacity={0.75} />
    <rect x={26} y={54} width={11} height={11} fill={C.nen} opacity={0.55} />
    <rect x={63} y={54} width={11} height={11} fill={C.nen} opacity={0.55} />
  </svg>
);

export const IconShield: React.FC<P & {check?: boolean}> = ({size, color = C.xanh, style, check = true}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M50 4 L90 18 V46 C90 72 72 88 50 97 C28 88 10 72 10 46 V18 Z" fill="#fff" />
    <path d="M50 12 L82 23 V46 C82 67 68 80 50 88 C32 80 18 67 18 46 V23 Z" fill={color} />
    {check && <path d="M33 50 L45 62 L68 38" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

/** Cờ đỏ sao vàng (tiêu chuẩn Việt Nam) */
export const IconFlagVN: React.FC<P> = ({size, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <rect x={6} y={20} width={88} height={60} rx={6} fill="#DA251D" />
    <polygon points={sao(50, 50, 21, 8.5)} fill="#FFDE00" />
  </svg>
);

export const IconBarcode: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    {[12, 20, 25, 34, 40, 46, 55, 60, 69, 75, 82, 88].map((x, i) => (
      <rect key={x} x={x} y={22} width={i % 3 === 0 ? 5 : 3} height={46} fill={color} />
    ))}
    <rect x={10} y={74} width={82} height={6} rx={3} fill={color} opacity={0.6} />
  </svg>
);

export const IconWeight: React.FC<P & {text?: string}> = ({size, color = '#fff', style, text = 'KG'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx={50} cy={24} r={13} stroke={color} strokeWidth={8} fill="none" />
    <path d="M24 38 H76 L90 90 H10 Z" fill={color} />
    <text x={50} y={78} fontFamily={FONT} fontWeight={900} fontSize={text.length > 2 ? 22 : 28} textAnchor="middle" fill={C.nen}>
      {text}
    </text>
  </svg>
);

export const IconMedal: React.FC<P> = ({size, color = '#FFC23D', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M30 6 H46 L56 40 H40 Z" fill={C.cam} />
    <path d="M70 6 H54 L44 40 H60 Z" fill={C.xanh} />
    <circle cx={50} cy={64} r={30} fill="#fff" />
    <circle cx={50} cy={64} r={24} fill={color} />
    <polygon points={sao(50, 64, 15, 6.5)} fill="#fff" />
  </svg>
);

export const IconTag: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M8 46 L46 8 H90 V52 L52 90 Q46 96 40 90 L10 60 Q2 52 8 46 Z" fill={color} />
    <circle cx={72} cy={26} r={8} fill={C.nen} />
    <text x={46} y={64} fontFamily={FONT} fontWeight={900} fontSize={34} textAnchor="middle" fill={C.nen} transform="rotate(-45 46 56)">
      %
    </text>
  </svg>
);

export const IconPin: React.FC<P> = ({size, color = C.cam, style}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 24 30" style={style}>
    <path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0zm0 16a4.4 4.4 0 110-8.8 4.4 4.4 0 010 8.8z" fill={color} />
  </svg>
);

export const IconDoc: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M20 6 H62 L82 26 V94 H20 Z" fill={color} />
    <path d="M62 6 V26 H82" fill="#D8D2C4" />
    {[42, 56, 70].map((y) => (
      <rect key={y} x={32} y={y} width={y === 70 ? 26 : 38} height={6} rx={3} fill={C.cam} />
    ))}
  </svg>
);

/** Dấu X tròn đỏ */
export const XCircle: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#fff" />
    <circle cx={50} cy={50} r={40} fill="#E53935" />
    <path d="M34 34 L66 66 M66 34 L34 66" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
  </svg>
);

/** Kính lúp */
export const IconLoupe: React.FC<P> = ({size, color = '#fff', style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx={42} cy={42} r={28} stroke={color} strokeWidth={10} fill="none" />
    <path d="M63 63 L88 88" stroke={color} strokeWidth={14} strokeLinecap="round" />
  </svg>
);
