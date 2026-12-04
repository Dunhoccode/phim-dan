import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Truck} from '../art/Truck';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {SIG_A, SIG_B, Signature} from '../ui/common';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Sfx, Shot, Vignette} from './shared';

const DRIVE = 1700; // quãng đường camera đi theo xe (px)

/* ---------------------------- đường đêm (Lào Cai) ---------------------------- */
const Stars: React.FC = () => (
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

const Mountains: React.FC<{x: number; color: string; y: number; amp: number; seed: number}> = ({x, color, y, amp, seed}) => {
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

const Distributor: React.FC = () => (
  <div style={{position: 'absolute', left: 150, top: 490, width: 600, height: 420}}>
    <svg width={600} height={420} viewBox="0 20 600 420">
      <path d="M0 120 L300 20 L600 120 V440 H0 Z" fill="#2A3038" />
      <path d="M0 120 L300 20 L600 120" stroke="#3C444F" strokeWidth={14} fill="none" />
      <rect x={180} y={230} width={240} height={210} fill="#1A1E24" />
      {new Array(7).fill(0).map((_, i) => (
        <rect key={i} x={180} y={240 + i * 28} width={240} height={4} fill="#2F353D" />
      ))}
      {[40, 470].map((x) => (
        <rect key={x} x={x} y={190} width={90} height={70} fill="#FFD27A" opacity={0.75} />
      ))}
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 110,
        top: 175,
        width: 380,
        textAlign: 'center',
        background: '#F4F1EA',
        border: `5px solid ${C.cam}`,
        borderRadius: 10,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 38,
        color: C.chuToi,
        padding: '6px 0',
      }}
    >
      NHÀ PHÂN PHỐI
    </div>
  </div>
);

const Shop: React.FC<{glow: number}> = ({glow}) => (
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
      ĐẠI LÝ <span style={{color: C.cam}}>GAS 365</span>
    </div>
  </div>
);

const RouteBar: React.FC<{p: number}> = ({p}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top: 1490, fontFamily: FONT}}>
    <div style={{position: 'relative', height: 16, background: '#2E3238', borderRadius: 10}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: C.cam, borderRadius: 10}} />
      <div style={{position: 'absolute', left: -10, top: -8, width: 32, height: 32, borderRadius: '50%', background: '#fff'}} />
      <div style={{position: 'absolute', right: -10, top: -8, width: 32, height: 32, borderRadius: '50%', background: p >= 1 ? C.xanh : '#555'}} />
      <div style={{position: 'absolute', left: `calc(${p * 100}% - 40px)`, top: -44}}>
        <Truck width={86} wheelRot={0} lights={0} />
      </div>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', color: '#fff', fontWeight: 800, fontSize: 28, marginTop: 22}}>
      <span>NHÀ PHÂN PHỐI</span>
      <span style={{color: C.cam}}>ĐẠI LÝ</span>
    </div>
  </div>
);

/* ---------------------------- biên bản giao nhận ---------------------------- */
const SERI = ['1256', '1257', '1258', '1259', '1260'].map((s) => `365-2408-${s}`);
const ROW_Y0 = 300;
const ROW_H = 60;

const Document: React.FC<{
  f: number;
  rows: number[];
  sigA: number;
  sigB: number;
  stamp: number;
}> = ({f, rows, sigA, sigB, stamp}) => (
  <div style={{position: 'relative', width: 900, height: 790, background: '#F7F3EA', borderRadius: 10, fontFamily: FONT, color: C.chuToi, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontWeight: 900, fontSize: 54, letterSpacing: 0.5}}>
      BIÊN BẢN GIAO NHẬN
    </div>
    <div style={{position: 'absolute', left: 380, width: 140, top: 106, height: 8, background: C.cam, borderRadius: 4}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontSize: 25, color: '#555', fontWeight: 600}}>
      Hàng hoá: Bình gas LPG 12 kg · Số lượng: 05 bình
    </div>
    <div style={{position: 'absolute', left: 50, right: 50, top: 184, display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 700}}>
      <span>
        Bên giao: <span style={{fontWeight: 800}}>Nhà phân phối</span>
      </span>
      <span>
        Bên nhận: <span style={{fontWeight: 800, color: C.camToi}}>Đại lý</span>
      </span>
    </div>
    {/* bảng */}
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top: 240,
        height: ROW_H,
        background: '#ECE3D2',
        display: 'flex',
        alignItems: 'center',
        fontWeight: 800,
        fontSize: 24,
        letterSpacing: 1,
      }}
    >
      <span style={{width: 110, textAlign: 'center'}}>STT</span>
      <span style={{flex: 1, paddingLeft: 20}}>SỐ SERI</span>
      <span style={{width: 180, textAlign: 'center'}}>ĐÃ KIỂM TRA</span>
    </div>
    {SERI.map((s, i) => {
      const t = rows[i];
      return (
        <div
          key={s}
          style={{
            position: 'absolute',
            left: 50,
            right: 50,
            top: ROW_Y0 + i * ROW_H,
            height: ROW_H,
            display: 'flex',
            alignItems: 'center',
            borderBottom: '2px solid #DDD3C2',
            background: t > 0 ? `rgba(0,168,107,${0.1 * Math.min(1, t)})` : 'transparent',
          }}
        >
          <span style={{width: 110, textAlign: 'center', fontSize: 28, fontWeight: 700, color: '#666'}}>0{i + 1}</span>
          <span style={{flex: 1, paddingLeft: 20, fontSize: 34, fontWeight: 800, letterSpacing: 1}}>{s}</span>
          <span style={{width: 180, display: 'flex', justifyContent: 'center'}}>
            <span style={{width: 42, height: 42, border: '4px solid #9C9384', borderRadius: 8, position: 'relative'}}>
              {t > 0 && (
                <svg width={56} height={56} viewBox="0 0 52 52" style={{position: 'absolute', left: -8, top: -14, transform: `scale(${t})`}}>
                  <path d="M8 26 L20 38 L46 8" stroke={C.xanh} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          </span>
        </div>
      );
    })}
    {/* chữ ký */}
    {[
      {x: 40, label: 'BÊN GIAO', d: SIG_A, p: sigA},
      {x: 330, label: 'BÊN NHẬN', d: SIG_B, p: sigB},
    ].map((s) => (
      <div key={s.label} style={{position: 'absolute', left: s.x, top: 620, width: 290, height: 150, textAlign: 'center'}}>
        <div style={{fontWeight: 800, fontSize: 26}}>{s.label}</div>
        <div style={{fontSize: 18, color: '#888', fontStyle: 'italic'}}>(Ký, ghi rõ họ tên)</div>
        <svg width={250} height={84} viewBox="0 0 190 80" style={{position: 'absolute', left: 20, top: 62}}>
          <Signature d={s.d} p={s.p} width={4.5} len={700} />
        </svg>
      </div>
    ))}
    {/* con dấu */}
    {stamp > 0.01 && (
      <div
        style={{
          position: 'absolute',
          left: 650,
          top: 572,
          width: 205,
          height: 205,
          borderRadius: '50%',
          border: `8px solid ${C.xanh}`,
          color: C.xanh,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 900,
          fontSize: 29,
          lineHeight: 1.1,
          textAlign: 'center',
          transform: `scale(${interpolate(stamp, [0, 1], [2.4, 1])}) rotate(-14deg)`,
          opacity: Math.min(1, stamp * 1.6) * 0.92,
          background: 'rgba(0,168,107,0.08)',
          boxShadow: `inset 0 0 0 6px rgba(0,168,107,0.25)`,
        }}
      >
        <svg width={60} height={48} viewBox="0 0 52 40">
          <path d="M6 20 L20 33 L46 6" stroke={C.xanh} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        ĐÚNG
        <br />
        QUY ĐỊNH
      </div>
    )}
  </div>
);

const Pen: React.FC<{x: number; y: number; vis: number}> = ({x, y, vis}) => (
  <svg
    width={60}
    height={330}
    viewBox="0 0 60 330"
    style={{position: 'absolute', left: x - 30, top: y - 320, transform: 'rotate(28deg)', transformOrigin: '30px 320px', opacity: vis, filter: 'drop-shadow(10px 16px 8px rgba(0,0,0,0.45))'}}
  >
    <rect x={14} y={20} width={32} height={240} rx={14} fill={C.cam} />
    <rect x={14} y={20} width={10} height={240} rx={5} fill="#fff" opacity={0.25} />
    <rect x={40} y={30} width={8} height={90} rx={4} fill="#ddd" />
    <path d="M14 258 L46 258 L34 312 L26 312 Z" fill="#E8E2D6" />
    <path d="M26 312 L34 312 L30 326 Z" fill="#222" />
  </svg>
);

/* ---------------------------- CẢNH 3 ---------------------------- */
export const Scene3Delivery: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fBien = canh.cue('biên bản', 4.3);
  const fGhi = canh.cue('ghi rõ', 5.4);
  const fDam = canh.cue('đảm bảo', 7.1);
  const fAn = canh.cue('an toàn', 7.5);
  const fQuy = canh.cue('quy định', 8.2);
  const s2 = fBien - 6;

  // xe chạy
  const d = prog(f, 28, Math.max(40, s2 - 48), EASE_IO);
  const worldX = -DRIVE * d;
  const wheel = (DRIVE * d * 360) / (2 * Math.PI * 35);
  const bounce = Math.sin(f * 1.3) * 2 * (d > 0 && d < 1 ? 1 : 0.2);
  const truckLead = Math.sin(d * Math.PI) * 60;

  // biên bản
  const paperIn = prog(f, s2, 18);
  const rowT = (i: number) => fGhi - 2 + i * Math.max(5, Math.min(10, (fDam - fGhi - 8) / 5));
  const rows = SERI.map((_, i) => pop(f, rowT(i), 11, 260));
  const sigA = prog(f, fDam - 2, 20);
  const sigB = prog(f, Math.max(fAn + 4, fDam + 20), 20);
  const stampP = pop(f, fQuy, 10, 210);
  const shake = f >= fQuy && f < fQuy + 8 ? Math.sin((f - fQuy) * 3) * (8 - (f - fQuy)) : 0;

  // bút: đi tới ô tích từng dòng rồi ký
  const docLeft = 90;
  const docTop = 360;
  let penX = 1000;
  let penY = 1500;
  const rowPos = (i: number) => ({x: docLeft + 50 + 820 - 90, y: docTop + ROW_Y0 + i * ROW_H + 30});
  for (let i = 0; i < SERI.length; i++) {
    const t = prog(f, rowT(i) - 6, 6);
    if (f >= rowT(i) - 6) {
      const prev = i === 0 ? {x: 1000, y: 1500} : rowPos(i - 1);
      const cur = rowPos(i);
      penX = interpolate(t, [0, 1], [prev.x, cur.x]);
      penY = interpolate(t, [0, 1], [prev.y, cur.y]);
    }
  }
  const sigPos = (base: number, p: number) => ({
    x: docLeft + base + 30 + 240 * p,
    y: docTop + 620 + 62 + 45 + Math.sin(p * 26) * 18,
  });
  if (f >= fDam - 8) {
    const t = prog(f, fDam - 8, 6);
    const from = rowPos(SERI.length - 1);
    const to = sigPos(40, sigA);
    penX = interpolate(t, [0, 1], [from.x, to.x]);
    penY = interpolate(t, [0, 1], [from.y, to.y]);
  }
  const fB = Math.max(fAn + 4, fDam + 20);
  if (f >= fB - 6) {
    const t = prog(f, fB - 6, 6);
    const from = sigPos(40, 1);
    const to = sigPos(330, sigB);
    penX = interpolate(t, [0, 1], [from.x, to.x]);
    penY = interpolate(t, [0, 1], [from.y, to.y]);
  }
  const penOut = prog(f, fB + 22, 12);
  penX += penOut * 300;
  penY += penOut * 500;
  const penVis = prog(f, rowT(0) - 14, 8);

  const doc = (
    <div
      style={{
        position: 'absolute',
        left: docLeft,
        top: docTop,
        transform: `translateY(${(1 - paperIn) * 1300}px) rotate(${interpolate(paperIn, [0, 1], [-9, -1.2])}deg)`,
      }}
    >
      <Document f={f} rows={rows} sigA={sigA} sigB={sigB} stamp={stampP} />
    </div>
  );

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={s2 - 10} />
        {f >= s2 && doc}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <Shot from={0} to={s2} first name="xe tải">
        <Camera scale={1.14} oy={1040}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A0E15 0%,#141C29 45%,#1E2838 62%,#151A20 100%)'}} />
        <Stars />
        <div
          style={{
            position: 'absolute',
            left: 820,
            top: 380,
            width: 110,
            height: 110,
            borderRadius: '50%',
            background: '#F5E9C8',
            boxShadow: '0 0 80px 20px rgba(245,233,200,0.25)',
          }}
        />
        <Mountains x={worldX * 0.12} color="#1B2433" y={820} amp={200} seed={1} />
        <Mountains x={worldX * 0.28} color="#202B3A" y={900} amp={130} seed={4} />
        {/* toà nhà + đại lý */}
        <div style={{position: 'absolute', left: worldX, top: 0}}>
          <Distributor />
          <Shop glow={prog(f, s2 - 30, 20)} />
          {/* cột đèn */}
          {[-320, 980, 1560, 2720].map((x) => (
            <div key={x} style={{position: 'absolute', left: x + 60, top: 560}}>
              <div style={{width: 12, height: 360, background: '#3A414B'}} />
              <div style={{position: 'absolute', left: -6, top: -6, width: 70, height: 12, background: '#3A414B', borderRadius: 6}} />
              <div style={{position: 'absolute', left: 40, top: 4, width: 30, height: 12, background: '#FFE3A1', borderRadius: 6, boxShadow: '0 0 40px 14px rgba(255,220,150,0.35)'}} />
            </div>
          ))}
        </div>
        {/* mặt đường */}
        <div style={{position: 'absolute', left: 0, top: 910, width: 1080, height: 300, background: '#23262B'}} />
        <div style={{position: 'absolute', left: 0, top: 910, width: 1080, height: 10, background: '#3A3F46'}} />
        <div style={{position: 'absolute', left: 0, top: 1200, width: 1080, height: 10, background: '#3A3F46'}} />
        {new Array(12).fill(0).map((_, i) => {
          const x = (((i * 150 + worldX) % 1800) + 1800) % 1800 - 300;
          return <div key={i} style={{position: 'absolute', left: x, top: 1052, width: 90, height: 10, background: '#E8E2C8', opacity: 0.8}} />;
        })}
        <div style={{position: 'absolute', left: 0, top: 1210, width: 1080, height: 710, background: 'linear-gradient(180deg,#151A17,#0E110F)'}} />
        {/* xe */}
        <div style={{position: 'absolute', left: 540 - 320 + truckLead, top: 1172 - 286 + bounce}}>
          <Truck width={640} wheelRot={wheel} />
        </div>
        {/* bụi cây tiền cảnh (mờ) */}
        {new Array(8).fill(0).map((_, i) => {
          const x = (((i * 420 + worldX * 1.4) % 3360) + 3360) % 3360 - 400;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: 1250 + (i % 3) * 40,
                width: 320 + (i % 2) * 140,
                height: 220,
                borderRadius: '50% 50% 30% 30%',
                background: i % 2 ? '#25402F' : '#2E4D38',
                filter: 'blur(12px)',
              }}
            />
          );
        })}
        </Camera>
        <RouteBar p={d} />
        <Vignette />
      </Shot>

      <Shot from={s2} name="biên bản">
        <Camera scale={1 + prog(f, s2, canh.duration - s2) * 0.05} x={shake} oy={800}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3A2B20 0%, #241A13 60%, #17110C 100%)'}} />
          {new Array(14).fill(0).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 140 + 40, height: 3, background: '#000', opacity: 0.12}} />
          ))}
          {/* đồ vật mờ trên bàn */}
          <div style={{position: 'absolute', left: -80, top: 1300, filter: 'blur(14px) brightness(0.6)'}}>
            <Cylinder width={360} serial="" />
          </div>
          {doc}
          <Pen x={penX} y={penY} vis={penVis} />
        </Camera>
        <Vignette strength={0.5} />
      </Shot>

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={s2 - 14} />

      <Ambience name="dem" dur={canh.duration + 6} volume={0.35} />
      <Sfx at={22} name="engine" volume={0.55} dur={Math.min(110, s2 - 20)} />
      <Sfx at={6} name="pop" volume={0.3} />
      <Sfx at={s2} name="paper" volume={0.6} />
      {SERI.map((_, i) => (
        <Sfx key={i} at={rowT(i)} name="tick" volume={0.4} />
      ))}
      <Sfx at={fDam - 2} name="scribble" volume={0.45} />
      <Sfx at={fB} name="scribble" volume={0.45} />
      <Sfx at={fQuy} name="stamp" volume={0.6} />
    </AbsoluteFill>
  );
};
