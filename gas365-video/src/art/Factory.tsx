import React from 'react';
import {interpolate} from 'remotion';
import {C, FONT} from '../theme';

/** Nhà xưởng chiết nạp: nền, băng chuyền, trạm nạp (cảnh "nha_may") */
/* ---------------------------- nền nhà máy ---------------------------- */
export const FactoryBg: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="fw" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2128" />
        <stop offset="1" stopColor="#14171B" />
      </linearGradient>
      <radialGradient id="tank" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#E7EAEE" />
        <stop offset="0.6" stopColor="#A9B0B9" />
        <stop offset="1" stopColor="#6E7680" />
      </radialGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD89A" stopOpacity={0.28} />
        <stop offset="1" stopColor="#FFD89A" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#fw)" />
    {new Array(10).fill(0).map((_, i) => (
      <rect key={i} x={i * 120} y={0} width={2} height={1300} fill="#000" opacity={0.25} />
    ))}
    {/* cửa sổ cao */}
    {[90, 330, 570, 810].map((x) => (
      <g key={x}>
        <rect x={x} y={250} width={180} height={230} fill="#1D2B3E" />
        <rect x={x} y={250} width={180} height={230} fill="none" stroke="#2C3440" strokeWidth={10} />
        <path d={`M${x + 90} 250 V480 M${x} 365 H${x + 180}`} stroke="#2C3440" strokeWidth={6} />
      </g>
    ))}
    {/* bồn cầu LPG */}
    <rect x={120} y={860} width={22} height={380} fill="#4B525C" />
    <rect x={330} y={860} width={22} height={380} fill="#4B525C" />
    <circle cx={236} cy={770} r={250} fill="url(#tank)" />
    <rect x={-20} y={760} width={520} height={16} fill="#8F97A1" opacity={0.6} />
    <text x={236} y={720} fontFamily={FONT} fontWeight={900} fontSize={64} fill="#5B636D" textAnchor="middle">
      LPG
    </text>
    {/* ống dẫn */}
    <rect x={0} y={560} width={1080} height={34} fill="#59616B" />
    <rect x={0} y={612} width={1080} height={22} fill="#454C55" />
    {[200, 520, 840].map((x) => (
      <g key={x}>
        <rect x={x} y={556} width={26} height={42} fill={C.cam} />
        <rect x={x + 60} y={608} width={18} height={30} fill={C.xanh} />
      </g>
    ))}
    {/* đèn trần */}
    {[300, 800].map((x) => (
      <g key={x}>
        <path d={`M${x - 220} 1300 L${x - 40} 180 L${x + 40} 180 L${x + 220} 1300 Z`} fill="url(#cone)" />
        <path d={`M${x - 50} 180 L${x + 50} 180 L${x + 30} 150 L${x - 30} 150 Z`} fill="#2C3138" />
        <rect x={x - 46} y={178} width={92} height={8} fill="#FFE7B5" />
      </g>
    ))}
    {/* sàn */}
    <rect x={0} y={1290} width={1080} height={630} fill="#121417" />
    <rect x={0} y={1290} width={1080} height={26} fill="#1E2227" />
    {new Array(16).fill(0).map((_, i) => (
      <path key={i} d={`M${-200 + i * 100} 1316 L${-600 + i * 160} 1920`} stroke="#1B1E23" strokeWidth={3} />
    ))}
  </svg>
);

/* ---------------------------- băng chuyền + trạm nạp ---------------------------- */
export const Conveyor: React.FC<{offset: number}> = ({offset}) => (
  <svg width={1080} height={300} viewBox="0 0 1080 300" style={{position: 'absolute', left: 0, top: BELT_Y - 4}}>
    <rect x={0} y={6} width={1080} height={40} rx={6} fill="#2B3038" />
    <rect x={0} y={6} width={1080} height={8} fill="#3C424B" />
    {new Array(30).fill(0).map((_, i) => {
      const x = ((i * 44 + offset) % 1320 + 1320) % 1320 - 120;
      return <rect key={i} x={x} y={16} width={6} height={28} fill="#1E2227" />;
    })}
    {new Array(13).fill(0).map((_, i) => (
      <circle key={i} cx={i * 90 + 20} cy={60} r={14} fill="#4B525C" stroke="#2B3038" strokeWidth={4} />
    ))}
    {[80, 520, 960].map((x) => (
      <rect key={x} x={x} y={70} width={26} height={200} fill="#2B3038" />
    ))}
  </svg>
);

export const FillingStation: React.FC<{nozzle: number; kg: number; active: number; f: number}> = ({nozzle, kg, active, f}) => {
  const tipY = interpolate(nozzle, [0, 1], [740, CYL_TOP + 62 * (CYL_W / 200) - 22]);
  const needle = interpolate(kg, [0, 12], [-120, 120]);
  return (
    <svg width={1080} height={1300} viewBox="0 0 1080 1300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {/* khung */}
      <rect x={350} y={630} width={30} height={BELT_Y - 630} fill="#59616B" />
      <rect x={700} y={630} width={30} height={BELT_Y - 630} fill="#59616B" />
      <rect x={330} y={620} width={420} height={74} rx={8} fill="#2B3038" />
      <rect x={330} y={620} width={420} height={10} fill={C.cam} />
      <text x={540} y={670} fontFamily={FONT} fontWeight={800} fontSize={31} fill="#fff" textAnchor="middle" letterSpacing={2}>
        TRẠM NẠP GAS
      </text>
      {/* piston + vòi nạp */}
      <rect x={528} y={694} width={24} height={Math.max(0, tipY - 694)} fill="#9AA3AD" />
      <rect x={510} y={tipY - 40} width={60} height={46} rx={8} fill="#3C424B" />
      <rect x={526} y={tipY + 4} width={28} height={16} rx={4} fill={C.dong} />
      <circle cx={540} cy={tipY - 18} r={7} fill={active > 0.5 ? C.xanhSang : '#E53935'} />
      {/* màn hình cân + đồng hồ */}
      <g transform="translate(736 760)">
        <rect x={0} y={0} width={230} height={250} rx={14} fill="#20252C" stroke="#3C424B" strokeWidth={4} />
        <circle cx={115} cy={92} r={66} fill="#F3F1EA" />
        <path d="M60 130 A66 66 0 1 1 170 130" stroke="#ddd" strokeWidth={0} fill="none" />
        {new Array(9).fill(0).map((_, i) => {
          const a = ((-120 + i * 30) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={115 + Math.sin(a) * 52}
              y1={92 - Math.cos(a) * 52}
              x2={115 + Math.sin(a) * 62}
              y2={92 - Math.cos(a) * 62}
              stroke={i > 6 ? '#E53935' : '#333'}
              strokeWidth={4}
            />
          );
        })}
        <g transform={`rotate(${needle + Math.sin(f * 0.9) * active * 1.5} 115 92)`}>
          <path d="M112 92 L115 40 L118 92 Z" fill="#E53935" />
        </g>
        <circle cx={115} cy={92} r={8} fill="#333" />
        <rect x={20} y={178} width={190} height={54} rx={8} fill="#0B0F0C" />
        <text x={115} y={218} fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.xanhSang} textAnchor="middle">
          {kg.toFixed(1)} KG
        </text>
      </g>
    </svg>
  );
};

export const BELT_Y = 1250;
export const CYL_W = 240;
export const CYL_TOP = BELT_Y - 451 * (CYL_W / 240) + 4;
