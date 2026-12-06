import React, {useId} from 'react';
import {C, FONT} from '../theme';
import {SO_SERI, TEN_HIEU} from '../timeline';

export type CylinderProps = {
  width: number;
  serial?: string;
  /** 0..1 – số seri phát sáng */
  glow?: number;
  /** hiện bộ van điều áp (đã lắp) – regY: độ lệch theo trục y khi đang hạ xuống */
  regulator?: boolean;
  regY?: number;
  body?: string;
  style?: React.CSSProperties;
  label?: boolean;
  /** hiện dải tem kiểm định xanh */
  tem?: number;
  /** 0..1 – các chữ số seri sáng dần lần lượt (undefined = sáng hết theo glow) */
  reveal?: number;
  /** 0..1 – vị trí tia quét ngang tấm seri (âm = ẩn) */
  scan?: number;
  /** hiện tấm số kiểm định trên quai; kdGlow 0..1 làm nổi bật */
  kiemDinh?: boolean;
  kdGlow?: number;
  /** 0..1 – màng co trùm van: 0→0.5 hạ xuống, 0.5→1 co sát lại */
  mangCo?: number;
  /** 0..1 – tem chống hàng giả (hologram) dán lên màng co; holo: pha ánh cầu vồng */
  temChongGia?: number;
  holo?: number;
};

const SO_KIEM_DINH = 'KĐ 08/2026';

/** Bình gas LPG 12kg, viewBox 200 x 340 */
export const Cylinder: React.FC<CylinderProps> = ({
  width,
  serial = SO_SERI,
  glow = 0,
  regulator = false,
  regY = 0,
  body = C.binh,
  style,
  label = true,
  tem = 0,
  reveal,
  scan = -1,
  kiemDinh = false,
  kdGlow = 0,
  mangCo = 0,
  temChongGia = 0,
  holo = 0,
}) => {
  const id = useId().replace(/:/g, '');
  const sang = body === C.binh ? C.binhSang : body;
  const toi = body === C.binh ? C.binhToi : body;
  return (
    <svg width={width} height={width * 1.9} viewBox="0 -40 200 380" style={{overflow: 'visible', ...style}}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={toi} />
          <stop offset="0.28" stopColor={sang} />
          <stop offset="0.55" stopColor={body} />
          <stop offset="1" stopColor={toi} />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7C848F" />
          <stop offset="0.35" stopColor="#D5DAE0" />
          <stop offset="1" stopColor="#6B727C" />
        </linearGradient>
        <filter id={`g${id}`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <linearGradient id={`h${id}`} x1={holo % 1} y1="0" x2={(holo % 1) + 0.7} y2="0.6" spreadMethod="repeat">
          <stop offset="0" stopColor="#FF9AD5" />
          <stop offset="0.2" stopColor="#8EF3FF" />
          <stop offset="0.4" stopColor="#FFF59A" />
          <stop offset="0.6" stopColor="#B9A2FF" />
          <stop offset="0.8" stopColor="#8DFFC1" />
          <stop offset="1" stopColor="#FF9AD5" />
        </linearGradient>
        <linearGradient id={`m${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.5} />
          <stop offset="0.3" stopColor="#fff" stopOpacity={0.12} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.55} />
        </linearGradient>
      </defs>
      {/* chân đế */}
      <path d="M40 298 H160 Q164 298 164 304 V330 Q164 336 158 336 H42 Q36 336 36 330 V304 Q36 298 40 298 Z" fill={toi} />
      {[56, 91, 126].map((x) => (
        <rect key={x} x={x} y={314} width={18} height={12} rx={3} fill="#1a0d0b" opacity={0.75} />
      ))}
      {/* thân */}
      <path
        d="M18 124 Q18 74 100 70 Q182 74 182 124 L182 288 Q182 306 164 306 L36 306 Q18 306 18 288 Z"
        fill={`url(#b${id})`}
      />
      <rect x={42} y={112} width={13} height={178} rx={6.5} fill="#fff" opacity={0.16} />
      <line x1={18} y1={200} x2={182} y2={200} stroke="#000" strokeOpacity={0.18} strokeWidth={2} />
      {/* tem kiểm định */}
      {tem > 0 && (
        <g opacity={tem}>
          <rect x={18} y={176} width={164} height={14} fill={C.xanh} />
          <text x={100} y={187} fontSize={10} fontWeight={800} fill="#fff" textAnchor="middle" fontFamily={FONT} letterSpacing={1}>
            ĐÃ KIỂM ĐỊNH
          </text>
        </g>
      )}
      {/* nhãn LPG */}
      {label && (
        <g>
          <rect x={46} y={214} width={108} height={58} rx={6} fill="#F7F4ED" />
          <path d="M66 224 C70 234 80 240 80 252 C80 262 73 266 66 266 C58 266 52 261 52 253 C52 246 57 242 60 236 C61 242 63 246 66 246 C64 238 64 231 66 224 Z" fill={C.cam} />
          <text x={88} y={248} fontSize={24} fontWeight={900} fill="#222" fontFamily={FONT}>
            LPG
          </text>
          <text x={89} y={264} fontSize={11} fontWeight={700} fill="#555" fontFamily={FONT}>
            12 KG
          </text>
        </g>
      )}
      {/* tấm số seri */}
      <g>
        {glow > 0 && <rect x={44} y={84} width={112} height={22} rx={5} fill={C.cam} opacity={glow * 0.9} filter={`url(#g${id})`} />}
        <rect x={46} y={86} width={108} height={18} rx={4} fill="#2A1512" stroke={glow > 0 ? C.camSang : '#5a2a22'} strokeWidth={1.2} />
        <text
          x={100}
          y={99}
          fontSize={10.5}
          fontWeight={800}
          fill={glow > 0.05 ? '#FFE2C8' : '#C9A39A'}
          textAnchor="middle"
          fontFamily={FONT}
          letterSpacing={0.2}
        >
          {reveal === undefined
            ? serial
            : serial.split('').map((ch, i) => {
                const t = Math.max(0, Math.min(1, reveal * serial.length - i));
                return (
                  <tspan key={i} fill={t > 0.5 ? '#FFF1E0' : '#7a5a52'} style={{filter: t > 0.5 ? 'drop-shadow(0 0 2px #FF8A33)' : undefined}}>
                    {ch}
                  </tspan>
                );
              })}
        </text>
        {scan >= 0 && scan <= 1 && (
          <g>
            <rect x={46 + 108 * scan - 3} y={80} width={6} height={30} fill={C.camSang} opacity={0.5} filter={`url(#g${id})`} />
            <rect x={46 + 108 * scan - 0.8} y={82} width={1.6} height={26} fill="#FFF3E0" />
          </g>
        )}
      </g>
      {/* quai bảo vệ */}
      <path
        fillRule="evenodd"
        d="M46 76 L46 20 Q46 6 60 6 L140 6 Q154 6 154 20 L154 76 Z M68 22 Q62 22 62 28 L62 58 L138 58 L138 28 Q138 22 132 22 Z"
        fill={`url(#b${id})`}
      />
      <path d="M50 14 Q52 9 60 9 L140 9" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} fill="none" />
      {/* tấm số kiểm định dập trên quai */}
      {kiemDinh && (
        <g>
          {kdGlow > 0 && <rect x={56} y={6} width={88} height={17} rx={4} fill={C.xanhSang} opacity={kdGlow * 0.9} filter={`url(#g${id})`} />}
          <rect x={60} y={8.5} width={80} height={12} rx={3} fill={C.xanhToi} stroke={kdGlow > 0.3 ? '#BFFFE4' : '#0B5E3E'} strokeWidth={1} />
          <text x={100} y={17.6} fontSize={8.2} fontWeight={800} fill="#fff" textAnchor="middle" fontFamily={FONT} letterSpacing={0.3}>
            {SO_KIEM_DINH}
          </text>
        </g>
      )}
      {/* van */}
      <rect x={91} y={34} width={18} height={34} fill={C.dong} />
      <rect x={91} y={34} width={6} height={34} fill="#F5C96A" />
      <rect x={84} y={50} width={32} height={10} rx={2} fill="#C48E2A" />
      {!regulator && (
        <g>
          <rect x={78} y={22} width={44} height={14} rx={7} fill="#E53935" />
          <rect x={84} y={24} width={20} height={4} rx={2} fill="#fff" opacity={0.35} />
        </g>
      )}
      {regulator && (
        <g transform={`translate(0 ${regY})`}>
          <rect x={72} y={-8} width={56} height={36} rx={10} fill={`url(#r${id})`} />
          <rect x={72} y={8} width={56} height={6} fill="#4B525C" opacity={0.6} />
          <rect x={90} y={-26} width={20} height={20} rx={5} fill="#E53935" />
          <rect x={126} y={2} width={18} height={10} rx={3} fill="#5C636D" />
        </g>
      )}
      {/* màng co trùm kín van */}
      {mangCo > 0 && (() => {
        const ha = Math.min(1, mangCo * 2);
        const co = Math.max(0, Math.min(1, (mangCo - 0.5) * 2));
        const sx = 1 + 0.4 * (1 - co);
        return (
          <g transform={`translate(100 ${(1 - ha) * -80}) scale(${sx} 1) translate(-100 0)`} opacity={Math.min(1, mangCo * 3)}>
            <path
              d="M76 30 Q76 18 88 18 L112 18 Q124 18 124 30 L124 52 Q124 60 118 64 L82 64 Q76 60 76 52 Z"
              fill={`url(#m${id})`}
              stroke="#fff"
              strokeOpacity={0.75}
              strokeWidth={1.2}
            />
            <rect x={76} y={26} width={48} height={7} fill={C.cam} opacity={0.85} />
            <text x={100} y={31.6} fontSize={5.4} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={FONT} letterSpacing={0.4}>
              {TEN_HIEU}
            </text>
            <path d="M81 22 Q80 40 82 60" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.6} fill="none" strokeLinecap="round" />
            <path d="M118 24 Q120 42 117 58" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} fill="none" strokeLinecap="round" />
            {[38, 46].map((y) => (
              <path key={y} d={`M78 ${y} Q100 ${y + 2.5} 122 ${y}`} stroke="#fff" strokeOpacity={0.28} strokeWidth={0.8} fill="none" />
            ))}
          </g>
        );
      })()}
      {/* tem chống hàng giả (hologram) */}
      {temChongGia > 0 && (
        <g transform={`translate(100 47) scale(${temChongGia}) rotate(${(1 - Math.min(1, temChongGia)) * -25})`}>
          <rect x={-21} y={-11.5} width={42} height={23} rx={4} fill={`url(#h${id})`} stroke="#fff" strokeWidth={1.1} />
          <rect x={-21} y={-11.5} width={42} height={23} rx={4} fill="#fff" opacity={0.18} />
          <circle cx={-12.5} cy={0} r={6.2} fill="#fff" opacity={0.75} />
          <path d="M-15.6 0.2 L-13.2 2.6 L-9.4 -2.4" stroke={C.xanhToi} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={5} y={-1.2} fontSize={5.3} fontWeight={900} fill="#2A2350" textAnchor="middle" fontFamily={FONT}>
            CHỐNG
          </text>
          <text x={5} y={5.8} fontSize={5.3} fontWeight={900} fill="#2A2350" textAnchor="middle" fontFamily={FONT}>
            GIẢ
          </text>
        </g>
      )}
    </svg>
  );
};
