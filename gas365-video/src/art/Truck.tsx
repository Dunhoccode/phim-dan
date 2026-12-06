import React from 'react';
import {C, FONT} from '../theme';
import {tachHieu} from '../timeline';

const Wheel: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={36} fill="#151515" />
    <circle r={30} fill="#222" />
    <circle r={17} fill="#A4ABB5" />
    <g transform={`rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x={-2.5} y={-16} width={5} height={14} fill="#5B626C" transform={`rotate(${a})`} />
      ))}
    </g>
    <circle r={5} fill="#3A414B" />
  </g>
);

const MiniCyl: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={0} width={40} height={64} rx={10} fill={C.binh} />
    <rect x={-14} y={6} width={6} height={50} rx={3} fill="#fff" opacity={0.18} />
    <rect x={-12} y={-12} width={24} height={14} rx={4} fill={C.binhToi} />
    <rect x={-6} y={-8} width={12} height={8} fill="#1a0d0b" opacity={0.6} />
  </g>
);

/** Xe tải chở bình gas, viewBox 660 x 300, quay đầu sang phải */
export const Truck: React.FC<{width: number; wheelRot: number; lights?: number; style?: React.CSSProperties}> = ({
  width,
  wheelRot,
  lights = 1,
  style,
}) => (
  <svg width={width} height={width * (300 / 660)} viewBox="0 0 660 300" style={{overflow: 'visible', ...style}}>
    <defs>
      <linearGradient id="beam" x1="0" x2="1">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5C7C96" />
        <stop offset="1" stopColor="#22323F" />
      </linearGradient>
    </defs>
    {lights > 0 && <path d="M606 172 L900 120 L900 250 Z" fill="url(#beam)" opacity={lights} />}
    <ellipse cx={330} cy={268} rx={310} ry={14} fill="#000" opacity={0.4} />
    {/* thùng xe */}
    {[60, 112, 164, 216, 268, 320, 372].map((x) => (
      <MiniCyl key={x} x={x} y={96} />
    ))}
    <rect x={24} y={86} width={392} height={10} rx={4} fill="#9AA3AD" />
    <rect x={24} y={126} width={392} height={8} rx={4} fill="#7E8791" />
    {[28, 140, 252, 362, 408].map((x) => (
      <rect key={x} x={x} y={86} width={8} height={80} fill="#7E8791" />
    ))}
    <rect x={20} y={160} width={402} height={52} rx={6} fill="#1A1A1A" />
    <rect x={20} y={160} width={402} height={7} fill={C.cam} />
    <text x={40} y={201} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">
      {tachHieu()[0]}
      <tspan fill={C.cam}>{tachHieu()[1]}</tspan>
    </text>
    <text x={406} y={199} fontFamily={FONT} fontWeight={700} fontSize={17} fill="#BFC5CC" textAnchor="end">
      VẬN CHUYỂN AN TOÀN
    </text>
    {/* khung gầm */}
    <rect x={20} y={212} width={590} height={18} rx={4} fill="#222" />
    {/* cabin */}
    <path d="M430 214 L430 88 Q430 70 448 70 L548 70 Q570 70 580 92 L606 148 Q612 160 612 176 L612 214 Z" fill={C.cam} />
    <path d="M450 90 L540 90 Q554 90 561 104 L584 150 L450 150 Z" fill="url(#glass)" />
    <path d="M470 90 L500 90 L470 150 L452 150 Z" fill="#fff" opacity={0.12} />
    <path d="M430 160 H612" stroke={C.camToi} strokeWidth={4} />
    <rect x={500} y={166} width={22} height={7} rx={3} fill={C.camToi} />
    <rect x={432} y={180} width={16} height={34} fill={C.camToi} opacity={0.6} />
    <rect x={598} y={166} width={16} height={18} rx={3} fill={lights > 0 ? '#FFF3C4' : '#bbb'} />
    <rect x={590} y={196} width={30} height={20} rx={4} fill="#333" />
    <rect x={436} y={96} width={8} height={30} rx={3} fill="#333" />
    <Wheel x={110} y={232} rot={wheelRot} />
    <Wheel x={330} y={232} rot={wheelRot} />
    <Wheel x={530} y={232} rot={wheelRot} />
  </svg>
);
