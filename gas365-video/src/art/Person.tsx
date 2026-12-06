import React from 'react';
import {C, FONT} from '../theme';
import {tachHieu, TEN_HIEU} from '../timeline';

export type PersonProps = {
  width: number;
  variant?: 'mai' | 'khach';
  /** góc tay (độ), 0 = buông thẳng, dương = giơ ra ngoài */
  armL?: number;
  armR?: number;
  /** khuỷu tay gập (độ) */
  elbowL?: number;
  elbowR?: number;
  /** 0..1 nhắm mắt (chớp) */
  blink?: number;
  smile?: 'cuoi' | 'tuoi' | 'binh';
  /** nghiêng đầu */
  headTilt?: number;
  style?: React.CSSProperties;
  /** vật cầm ở tay phải (toạ độ trong hệ của bàn tay) */
  rightHandItem?: React.ReactNode;
  leftHandItem?: React.ReactNode;
};

const Arm: React.FC<{
  x: number;
  y: number;
  angle: number;
  elbow: number;
  side: 1 | -1;
  sleeve: string;
  item?: React.ReactNode;
}> = ({x, y, angle, elbow, side, sleeve, item}) => (
  <g transform={`rotate(${angle * side} ${x} ${y})`}>
    <rect x={x - 19} y={y - 12} width={38} height={78} rx={18} fill={sleeve} />
    <g transform={`rotate(${elbow * side} ${x} ${y + 60})`}>
      <rect x={x - 13} y={y + 50} width={26} height={78} rx={13} fill={C.da} />
      <circle cx={x} cy={y + 132} r={16} fill={C.da} />
      {item && <g transform={`translate(${x} ${y + 132})`}>{item}</g>}
    </g>
  </g>
);

/** Nhân vật phẳng (viewBox 300 x 620) – Mai (nhân viên cửa hàng) hoặc khách hàng */
export const Person: React.FC<PersonProps> = ({
  width,
  variant = 'mai',
  armL = 8,
  armR = 8,
  elbowL = 0,
  elbowR = 0,
  blink = 0,
  smile = 'cuoi',
  headTilt = 0,
  style,
  rightHandItem,
  leftHandItem,
}) => {
  const mai = variant === 'mai';
  const ao = mai ? C.cam : '#3D8FD1';
  const eyeRy = 9 * (1 - blink) + 1;
  return (
    <svg width={width} height={width * (620 / 300)} viewBox="0 0 300 620" style={{overflow: 'visible', ...style}}>
      <ellipse cx={150} cy={606} rx={96} ry={12} fill="#000" opacity={0.35} />
      {/* chân */}
      <rect x={110} y={420} width={38} height={176} rx={12} fill={mai ? C.quan : '#3B3F46'} />
      <rect x={152} y={420} width={38} height={176} rx={12} fill={mai ? C.quan : '#3B3F46'} />
      <ellipse cx={124} cy={598} rx={28} ry={12} fill="#1b1b1b" />
      <ellipse cx={178} cy={598} rx={28} ry={12} fill="#1b1b1b" />
      {/* tay sau (trái) */}
      <Arm x={86} y={276} angle={armL} elbow={elbowL} side={1} sleeve={ao} item={leftHandItem} />
      {/* thân */}
      <path d="M86 262 Q150 242 214 262 L224 340 L210 446 Q150 458 90 446 L76 340 Z" fill={ao} />
      {mai ? (
        <>
          <path d="M80 300 Q150 288 220 300 L221 312 Q150 300 79 312 Z" fill="#151515" />
          <path d="M79 312 Q150 300 221 312 L222 318 Q150 306 78 318 Z" fill={C.xanh} />
          <rect x={98} y={352} width={104} height={50} rx={9} fill="#151515" />
          {/* cỡ chữ co theo độ dài để nằm gọn trong bảng tên (rộng 104) */}
          <text x={150} y={385} fontFamily={FONT} fontWeight={900} fontSize={Math.min(26, 96 / (TEN_HIEU.length * 0.67))} textAnchor="middle" fill="#fff">
            {tachHieu()[0]}
            <tspan fill={C.cam}>{tachHieu()[1]}</tspan>
          </text>
          <rect x={164} y={318} width={40} height={18} rx={3} fill="#fff" />
          <text x={184} y={332} fontFamily={FONT} fontWeight={800} fontSize={12} textAnchor="middle" fill="#222">
            MAI
          </text>
        </>
      ) : (
        <>
          <path d="M150 262 L150 446" stroke="#2C6EA6" strokeWidth={3} />
          {[300, 340, 380, 420].map((y) => (
            <circle key={y} cx={156} cy={y} r={3.5} fill="#fff" opacity={0.8} />
          ))}
          <rect x={92} y={330} width={36} height={30} rx={4} fill="#2C6EA6" />
        </>
      )}
      {/* cổ áo */}
      <rect x={136} y={226} width={28} height={36} fill={C.daToi} />
      <path d="M124 252 L150 286 L176 252 Z" fill={mai ? '#151515' : '#fff'} />
      <path d="M131 254 L150 278 L169 254 Z" fill={C.daToi} />
      {/* tay trước (phải) */}
      <Arm x={214} y={276} angle={armR} elbow={elbowR} side={-1} sleeve={ao} item={rightHandItem} />
      {/* đầu */}
      <g transform={`rotate(${headTilt} 150 220)`}>
        {mai ? (
          <path d="M60 172 Q60 70 150 68 Q240 70 240 172 L240 236 Q240 244 232 244 L68 244 Q60 244 60 236 Z" fill={C.toc} />
        ) : (
          <path d="M78 150 Q80 76 150 74 Q220 76 222 150 L216 176 L84 176 Z" fill="#2B2B2B" />
        )}
        <ellipse cx={150} cy={170} rx={70} ry={76} fill={C.da} />
        {mai ? (
          <>
            <path d="M76 160 Q82 88 152 84 Q220 88 226 158 Q206 122 168 112 Q160 132 118 140 Q96 146 76 160 Z" fill={C.toc} />
            <ellipse cx={150} cy={78} rx={16} ry={9} fill={C.cam} />
          </>
        ) : (
          <path d="M80 150 Q84 90 150 88 Q216 90 220 150 Q200 116 150 112 Q104 116 80 150 Z" fill="#2B2B2B" />
        )}
        {/* mắt */}
        {smile === 'tuoi' ? (
          <>
            <path d="M114 178 Q124 166 134 178" stroke="#2a1a14" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M166 178 Q176 166 186 178" stroke="#2a1a14" strokeWidth={5} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={124} cy={176} rx={7.5} ry={eyeRy} fill="#2a1a14" />
            <ellipse cx={176} cy={176} rx={7.5} ry={eyeRy} fill="#2a1a14" />
            <circle cx={126} cy={172} r={2.4} fill="#fff" opacity={blink > 0.5 ? 0 : 1} />
            <circle cx={178} cy={172} r={2.4} fill="#fff" opacity={blink > 0.5 ? 0 : 1} />
          </>
        )}
        <path d="M112 156 Q124 150 136 156" stroke="#2a1a14" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M164 156 Q176 150 188 156" stroke="#2a1a14" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
        <ellipse cx={108} cy={200} rx={13} ry={8} fill="#F28C8C" opacity={0.55} />
        <ellipse cx={192} cy={200} rx={13} ry={8} fill="#F28C8C" opacity={0.55} />
        {smile === 'binh' ? (
          <path d="M138 212 Q150 218 162 212" stroke="#7A2E1E" strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M132 206 Q150 230 168 206 Z" fill="#7A2E1E" stroke="#7A2E1E" strokeWidth={3} strokeLinejoin="round" />
        )}
      </g>
    </svg>
  );
};
