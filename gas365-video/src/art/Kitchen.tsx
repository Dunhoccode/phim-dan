import React from 'react';
import {C} from '../theme';

/** Bếp gia đình buổi tối (1080 x 1920) */
export const Kitchen: React.FC<{burner?: number}> = ({burner = 0}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="kw" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2E2722" />
        <stop offset="1" stopColor="#241E1A" />
      </linearGradient>
      <linearGradient id="kglass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#14213A" />
        <stop offset="1" stopColor="#24395A" />
      </linearGradient>
      <linearGradient id="kled" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD9A0" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#kw)" />
    {/* cửa sổ */}
    <rect x={70} y={300} width={380} height={420} rx={8} fill="#3A312B" />
    <rect x={90} y={320} width={340} height={380} fill="url(#kglass)" />
    <circle cx={350} cy={400} r={34} fill="#F5E9C8" opacity={0.9} />
    <path d="M260 320 V700 M90 510 H430" stroke="#3A312B" strokeWidth={14} />
    <path d="M70 300 h120 v440 q-60 -20 -120 0 Z" fill={C.cam} opacity={0.75} />
    {/* tủ trên */}
    <rect x={520} y={240} width={560} height={380} fill="#1F3B3A" />
    {[520, 707, 894].map((x) => (
      <g key={x}>
        <rect x={x + 12} y={256} width={163} height={348} rx={6} fill="none" stroke="#2C4E4C" strokeWidth={6} />
        <rect x={x + 150} y={420} width={10} height={70} rx={5} fill="#C9B48A" />
      </g>
    ))}
    {/* máy hút mùi */}
    <path d="M640 620 H900 L940 720 H600 Z" fill="#6B7280" />
    <rect x={600} y={716} width={340} height={14} fill="#4B5563" />
    {/* đèn hắt dưới tủ */}
    <rect x={520} y={620} width={560} height={8} fill="#FFE2B0" />
    <path d="M520 628 H1080 L1080 1000 L520 1000 Z" fill="url(#kled)" />
    {/* gạch ốp */}
    <g opacity={0.5}>
      {new Array(7).fill(0).map((_, r) =>
        new Array(10).fill(0).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 110 - (r % 2) * 55} y={740 + r * 40} width={106} height={36} fill="none" stroke="#3E352E" strokeWidth={3} />
        )),
      )}
    </g>
    {/* đồng hồ */}
    <circle cx={300} cy={860} r={50} fill="#EDE6D8" stroke="#3A312B" strokeWidth={8} />
    <path d="M300 860 V828 M300 860 L322 872" stroke="#333" strokeWidth={6} strokeLinecap="round" />
    {/* mặt bàn + tủ dưới */}
    <rect x={0} y={1020} width={1080} height={44} fill="#8A5D3B" />
    <rect x={0} y={1020} width={1080} height={8} fill="#A8754E" />
    <rect x={0} y={1064} width={1080} height={440} fill="#1D3534" />
    {[0, 270, 540, 810].map((x) => (
      <g key={x}>
        <rect x={x + 14} y={1080} width={242} height={400} rx={6} fill="none" stroke="#28474A" strokeWidth={6} />
        <rect x={x + 110} y={1100} width={50} height={10} rx={5} fill="#C9B48A" />
      </g>
    ))}
    <rect x={0} y={1504} width={1080} height={20} fill="#141E1E" />
    {/* bếp gas âm/dương */}
    <rect x={600} y={984} width={330} height={40} rx={8} fill="#151515" />
    {[690, 840].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={994} rx={46} ry={10} fill="#2B2B2B" />
        <ellipse cx={x} cy={994} rx={24} ry={5} fill="#444" />
        {burner > 0 && (
          <g opacity={burner}>
            {[-24, -12, 0, 12, 24].map((dx) => (
              <path key={dx} d={`M${x + dx - 6} 992 Q${x + dx} 966 ${x + dx + 6} 992 Z`} fill="#3D8BFF" />
            ))}
          </g>
        )}
      </g>
    ))}
    {[650, 765, 880].map((x) => (
      <circle key={x} cx={x} cy={1044} r={10} fill="#ddd" />
    ))}
    {/* chậu cây */}
    <rect x={130} y={940} width={90} height={80} rx={10} fill={C.cam} opacity={0.85} />
    <path d="M175 940 Q120 860 150 820 Q170 880 175 940 Q190 850 240 830 Q210 890 175 940 Z" fill="#3E8E5A" />
    {/* sàn */}
    <rect x={0} y={1524} width={1080} height={396} fill="#2B2520" />
    {new Array(6).fill(0).map((_, i) => (
      <rect key={i} x={0} y={1524 + i * 66} width={1080} height={3} fill="#211C18" />
    ))}
    {new Array(9).fill(0).map((_, i) => (
      <path key={i} d={`M${i * 135} 1524 L${-300 + i * 210} 1920`} stroke="#211C18" strokeWidth={3} />
    ))}
  </svg>
);
