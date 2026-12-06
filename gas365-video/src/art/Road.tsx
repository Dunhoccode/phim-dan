import React from 'react';
import {Cylinder} from './Cylinder';
import {Truck} from './Truck';
import {C, FONT} from '../theme';
import {TEN_HIEU} from '../timeline';

/** Đường đêm vùng núi: sao, núi, nhà máy, đại lý (cảnh "phan_phoi") */
export const DRIVE = 1700; // quãng đường camera đi theo xe (px)

/* ---------------------------- đường đêm (Lào Cai) ---------------------------- */
export const Stars: React.FC = () => (
  <>
    {new Array(60).fill(0).map((_, i) => {
      const r = (k: number) => {
        const x = Math.sin((i + 1) * 91.17 + k * 13.7) * 9999.1;
        return x - Math.floor(x);
      };
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: r(1) * 1080,
            top: 200 + r(2) * 560,
            width: 2 + r(3) * 3,
            height: 2 + r(3) * 3,
            borderRadius: '50%',
            background: '#fff',
            opacity: 0.25 + r(4) * 0.5,
          }}
        />
      );
    })}
  </>
);

export const Mountains: React.FC<{x: number; color: string; y: number; amp: number; seed: number}> = ({x, color, y, amp, seed}) => {
  const pts: string[] = [];
  for (let i = -2; i <= 40; i++) {
    const px = i * 120;
    const py = y - amp * (0.5 + 0.5 * Math.sin(i * 1.3 + seed)) - amp * 0.4 * Math.sin(i * 0.47 + seed * 2);
    pts.push(`${px},${py}`);
  }
  return (
    <svg width={5000} height={1920} viewBox="0 0 5000 1920" style={{position: 'absolute', left: x - 300, top: 0}}>
      <polygon points={`-300,1920 ${pts.join(' ')} 5000,1920`} fill={color} />
    </svg>
  );
};

export const FactoryBuilding: React.FC = () => (
  <div style={{position: 'absolute', left: 110, top: 470, width: 700, height: 440}}>
    <svg width={700} height={440} viewBox="0 0 700 440">
      {/* bồn cầu chứa LPG */}
      <rect x={545} y={250} width={14} height={190} fill="#3A414B" />
      <rect x={645} y={250} width={14} height={190} fill="#3A414B" />
      <circle cx={602} cy={222} r={92} fill="#7E8691" />
      <circle cx={580} cy={198} r={58} fill="#AEB4BD" opacity={0.45} />
      <rect x={510} y={214} width={184} height={10} fill="#5B636D" />
      {/* ống khói */}
      <rect x={60} y={40} width={40} height={170} fill="#3A414B" />
      <rect x={60} y={58} width={40} height={14} fill={C.cam} />
      {/* xưởng mái răng cưa */}
      <path d="M0 440 V190 L95 130 V190 L190 130 V190 L285 130 V190 L380 130 V190 L470 130 V440 Z" fill="#2A3038" />
      <path d="M0 190 L95 130 V190 L190 130 V190 L285 130 V190 L380 130 V190 L470 130" stroke="#3C444F" strokeWidth={10} fill="none" />
      {[30, 125, 220, 315, 400].map((x) => (
        <rect key={x} x={x} y={300} width={50} height={46} fill="#FFD27A" opacity={0.7} />
      ))}
      <rect x={190} y={350} width={110} height={90} fill="#1A1E24" />
      {new Array(4).fill(0).map((_, i) => (
        <rect key={i} x={190} y={360 + i * 20} width={110} height={4} fill="#2F353D" />
      ))}
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 45,
        top: 200,
        width: 380,
        textAlign: 'center',
        background: '#F4F1EA',
        border: `5px solid ${C.cam}`,
        borderRadius: 10,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 40,
        color: C.chuToi,
        padding: '6px 0',
      }}
    >
      NHÀ MÁY GAS
    </div>
  </div>
);

export const Shop: React.FC<{glow: number}> = ({glow}) => (
  <div style={{position: 'absolute', left: 1700 + 540 - 330, top: 620, width: 660, height: 290}}>
    <div style={{position: 'absolute', left: 0, top: 60, width: 660, height: 230, background: '#2A2420'}} />
    <div style={{position: 'absolute', left: 50, top: 120, width: 560, height: 170, background: '#FFC982', opacity: 0.9, border: '10px solid #3B312A'}} />
    <svg width={660} height={50} viewBox="0 0 660 50" style={{position: 'absolute', left: 0, top: 72}}>
      {new Array(11).fill(0).map((_, i) => (
        <path key={i} d={`M${i * 60} 0 h60 v30 q-30 22 -60 0 Z`} fill={i % 2 ? '#fff' : C.cam} />
      ))}
    </svg>
    {[95, 185, 275, 365, 455].map((x) => (
      <div key={x} style={{position: 'absolute', left: x, top: 152}}>
        <Cylinder width={70} serial="" label={false} />
      </div>
    ))}
    <div
      style={{
        position: 'absolute',
        left: 80,
        top: 0,
        width: 500,
        textAlign: 'center',
        background: '#151515',
        border: `5px solid ${C.cam}`,
        borderRadius: 12,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 44,
        color: '#fff',
        padding: '4px 0',
        boxShadow: `0 0 ${20 + glow * 40}px rgba(255,107,0,${0.4 + glow * 0.4})`,
      }}
    >
      ĐẠI LÝ <span style={{color: C.cam}}>{TEN_HIEU}</span>
    </div>
  </div>
);

/** Thanh hành trình 3 chặng: NHÀ MÁY → ĐẠI LÝ → QUÝ KHÁCH (p: 0..1) */
export const RouteBar: React.FC<{p: number; top?: number}> = ({p, top = 1490}) => {
  const nut = [
    {at: 0, label: 'NHÀ MÁY'},
    {at: 0.5, label: 'ĐẠI LÝ'},
    {at: 1, label: 'QUÝ KHÁCH'},
  ] as const;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, fontFamily: FONT}}>
      <div style={{position: 'relative', height: 16, background: '#2E3238', borderRadius: 10}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: C.cam, borderRadius: 10}} />
        {nut.map((n) => (
          <div
            key={n.label}
            style={{
              position: 'absolute',
              left: `calc(${n.at * 100}% - 18px)`,
              top: -10,
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: p >= n.at - 0.001 ? (n.at === 1 ? C.xanh : C.cam) : '#555',
              border: '5px solid #fff',
              boxSizing: 'border-box',
            }}
          />
        ))}
        <div style={{position: 'absolute', left: `calc(${p * 100}% - 43px)`, top: -50}}>
          <Truck width={86} wheelRot={0} lights={0} />
        </div>
      </div>
      <div style={{position: 'relative', height: 40, marginTop: 24}}>
        {nut.map((n) => (
          <div
            key={n.label}
            style={{
              position: 'absolute',
              left: n.at === 0 ? -20 : n.at === 1 ? undefined : '50%',
              right: n.at === 1 ? -20 : undefined,
              transform: n.at === 0.5 ? 'translateX(-50%)' : undefined,
              color: p >= n.at - 0.001 ? (n.at === 1 ? C.xanhSang : n.at === 0 ? '#fff' : C.cam) : '#8A9099',
              fontWeight: 800,
              fontSize: 30,
              whiteSpace: 'nowrap',
            }}
          >
            {n.label}
          </div>
        ))}
      </div>
    </div>
  );
};
