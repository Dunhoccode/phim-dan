import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog, wobble} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Kitchen} from '../art/Kitchen';
import {Person} from '../art/Person';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {CheckCircle, SIG_A, SIG_B, Signature} from '../ui/common';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Pill, Sfx, Shot, Vignette} from './shared';

const rnd = (i: number, k: number) => {
  const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---- bọt xà phòng (tĩnh – không sủi) ---- */
const Foam: React.FC<{cx: number; cy: number; amount: number; rx?: number; ry?: number; n?: number}> = ({cx, cy, amount, rx = 160, ry = 34, n = 34}) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      if (i / n > amount) return null;
      const a = rnd(i, 1) * Math.PI * 2;
      const d = Math.sqrt(rnd(i, 2));
      const r = 7 + rnd(i, 3) * 16;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cx + Math.cos(a) * rx * d - r,
            top: cy + Math.sin(a) * ry * d - r,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.95) 0 18%, rgba(220,240,255,0.45) 30%, rgba(255,255,255,0.15) 70%)',
            border: '2px solid rgba(255,255,255,0.75)',
          }}
        />
      );
    })}
  </>
);

/* ---- tay cầm cọ quét xà phòng ---- */
const BrushArm: React.FC<{hx: number; hy: number}> = ({hx, hy}) => {
  const sx = 1220;
  const sy = 380;
  const ang = (Math.atan2(hy - sy, hx - sx) * 180) / Math.PI;
  const len = Math.hypot(hx - sx, hy - sy);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: sx,
          top: sy - 48,
          width: len + 30,
          height: 96,
          transformOrigin: '0 48px',
          transform: `rotate(${ang}deg)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, width: len - 110, height: 96, background: C.cam, borderRadius: 48}} />
        <div style={{position: 'absolute', left: len - 150, top: 8, width: 60, height: 80, background: '#151515', borderRadius: 12}} />
        <div style={{position: 'absolute', left: len - 100, top: 4, width: 110, height: 88, background: C.da, borderRadius: 44}} />
      </div>
      {/* cọ */}
      <svg width={260} height={200} viewBox="0 0 260 200" style={{position: 'absolute', left: hx - 200, top: hy - 70, overflow: 'visible'}}>
        <rect x={150} y={60} width={110} height={26} rx={12} fill="#B9864F" transform="rotate(-18 150 73)" />
        <rect x={110} y={60} width={50} height={40} rx={6} fill="#9AA3AD" transform="rotate(-18 150 73)" />
        <ellipse cx={80} cy={100} rx={62} ry={40} fill="#F3EEE4" />
        <ellipse cx={70} cy={92} rx={40} ry={22} fill="#fff" />
        {[20, 50, 80, 110].map((x) => (
          <circle key={x} cx={x + 10} cy={130} r={10} fill="#fff" opacity={0.85} />
        ))}
      </svg>
    </>
  );
};

/* ---- phiếu bàn giao ---- */
const Handover: React.FC<{f: number; serialP: number; sigA: number; sigB: number; serial: string}> = ({f, serialP, sigA, sigB, serial}) => (
  <div style={{width: 940, background: '#F7F3EA', borderRadius: 18, overflow: 'hidden', fontFamily: FONT, color: C.chuToi, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
    <div style={{background: C.cam, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 28px'}}>
      <span style={{fontWeight: 900, fontSize: 40, letterSpacing: 0.5}}>PHIẾU BÀN GIAO</span>
      <span style={{display: 'flex', alignItems: 'center', gap: 8, background: '#fff', color: C.xanh, borderRadius: 999, padding: '4px 16px 4px 8px', fontWeight: 800, fontSize: 24}}>
        <CheckCircle size={34} /> KHÔNG RÒ RỈ
      </span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 28px 8px'}}>
      <span style={{fontSize: 27, fontWeight: 700, color: '#555'}}>Số seri vỏ bình</span>
      <span
        style={{
          fontSize: 50,
          fontWeight: 900,
          letterSpacing: 1,
          padding: '2px 18px',
          borderRadius: 12,
          border: `4px solid rgba(255,107,0,${serialP})`,
          background: `rgba(255,107,0,${0.14 * serialP})`,
          boxShadow: `0 0 ${24 * serialP}px rgba(255,107,0,${0.5 * serialP})`,
          color: serialP > 0.5 ? C.camToi : C.chuToi,
        }}
      >
        {serial}
      </span>
    </div>
    <div style={{display: 'flex', padding: '6px 18px 18px', gap: 18}}>
      {[
        {label: 'NHÂN VIÊN GAS 365', d: SIG_A, p: sigA},
        {label: 'KHÁCH HÀNG', d: SIG_B, p: sigB},
      ].map((s) => (
        <div key={s.label} style={{flex: 1, border: '3px dashed #CFC5B4', borderRadius: 12, height: 150, position: 'relative', textAlign: 'center'}}>
          <div style={{fontWeight: 800, fontSize: 23, marginTop: 8}}>{s.label}</div>
          <svg width={280} height={90} viewBox="0 0 190 80" style={{position: 'absolute', left: 70, top: 46}}>
            <Signature d={s.d} p={s.p} width={4.5} len={700} />
          </svg>
          {s.p >= 1 && (
            <div style={{position: 'absolute', right: 10, top: 8}}>
              <CheckCircle size={34} />
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

const Hearts: React.FC<{f: number; start: number}> = ({f, start}) => (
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
            left: 470 + Math.sin(i * 2.1) * 150 + Math.sin(t * 6 + i) * 20,
            top: 760 - t * 360,
            opacity: 1 - t,
            transform: `scale(${0.6 + rnd(i, 4) * 0.8})`,
          }}
        >
          <path d="M30 54 C8 38 0 26 0 16 C0 6 8 0 16 0 C23 0 28 4 30 9 C32 4 37 0 44 0 C52 0 60 6 60 16 C60 26 52 38 30 54 Z" fill={i % 2 ? C.cam : '#FF4D6D'} />
        </svg>
      );
    })}
  </>
);

/* ---------------------------- CẢNH 4 ---------------------------- */
export const Scene4Customer: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const serial = '365-2408-1256';
  const fLap = canh.cue('lắp đặt', 2.5);
  const fKiem = canh.cue('kiểm tra', 4.5);
  const fXa = canh.cue('xà phòng', 5.2);
  const fKhongSui = canh.cue('không sủi', 6.1);
  const fRoRi = canh.cue('không rò rỉ', 6.9);
  const fSau = canh.cue('sau đó', 9.7);
  const fSeri = canh.cue('số seri', 10.5);
  const fKy = canh.cue('ký nhận', 12.4);
  const fYen = canh.cue('yên tâm', 13.4);
  const s2 = fKiem - 8;
  const s3 = fSau - 10;

  // shot 1: lắp bình
  const snap = prog(f, fLap - 22, 10, EASE_IO);
  const regY = interpolate(snap, [0, 1], [-46, 0]);
  const lapOk = pop(f, fLap - 10, 11, 200);
  const blink = f % 96 > 90 ? 1 : 0;

  // shot 2: quét xà phòng
  const brushIn = prog(f, s2 + 4, 12);
  const brushOut = prog(f, fKhongSui - 6, 12);
  const phase = Math.max(0, f - (s2 + 12)) * 0.22;
  const scrub = f > s2 + 12 && f < fKhongSui - 6;
  const jx = 540;
  const jy = 760;
  const hx = scrub ? jx + 60 + Math.sin(phase) * 110 : interpolate(brushIn, [0, 1], [1300, jx + 60]) + brushOut * 700;
  const hy = scrub ? jy + 10 + Math.cos(phase * 2) * 12 : jy + 10 + brushOut * -200;
  const foam = prog(f, s2 + 14, Math.max(20, fKhongSui - s2 - 22), (t) => t);
  const zoomIn = prog(f, fKhongSui - 8, 22, EASE_IO);
  const check = pop(f, fRoRi, 11, 190);
  const ring = prog(f, fRoRi, 24);

  // shot 3: bàn giao
  const cardIn = pop(f, s3 + 6, 14, 150);
  const serialP = prog(f, fSeri, 10);
  const sigA = prog(f, fKy - 6, 18);
  const sigB = prog(f, fKy + 12, 18);
  const happy = f >= fYen - 4;

  const handover = (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 790,
        transform: `translateY(${(1 - cardIn) * 500}px) rotate(${(1 - cardIn) * 6}deg)`,
        opacity: Math.min(1, cardIn * 2),
      }}
    >
      <Handover f={f} serialP={serialP} sigA={sigA} sigB={sigB} serial={serial} />
    </div>
  );

  const okBadge = f >= fRoRi && (
    <>
      <div style={{position: 'absolute', left: 540 - 140, top: 400, transform: `scale(${check})`}}>
        <CheckCircle size={280} ring={ring} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', transform: `scale(${check})`}}>
        <Pill size={62} bg={C.xanh} style={{boxShadow: '0 14px 30px rgba(0,0,0,0.5)', border: '5px solid #fff', fontWeight: 900}}>
          KHÔNG RÒ RỈ
        </Pill>
      </div>
    </>
  );

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={s2 - 6} />
        {f < s3 && okBadge}
        {f >= s3 && handover}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      {/* --- 4a: lắp bình tại nhà --- */}
      <Shot from={0} to={s2} first name="lắp bình">
        <Camera scale={1 + prog(f, 0, s2) * 0.08} ox={700} oy={1150}>
          <Kitchen />
          {/* ống dẫn gas lên bếp */}
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <path d={`M${560 + 144 * 1.3} ${1071 + 47 * 1.3 + regY * 1.3} C 880 1150, 960 1110, 940 1030`} stroke="#222" strokeWidth={16} fill="none" strokeLinecap="round" opacity={snap} />
          </svg>
          <div style={{position: 'absolute', left: 560, top: 1071}}>
            <Cylinder width={260} serial={serial} regulator regY={regY} tem={1} />
          </div>
          {/* tia lắp khớp */}
          {f >= fLap - 12 && f < fLap + 10 && (
            <div
              style={{
                position: 'absolute',
                left: 690 - 90 * prog(f, fLap - 12, 18),
                top: 1120 - 90 * prog(f, fLap - 12, 18),
                width: 180 * prog(f, fLap - 12, 18),
                height: 180 * prog(f, fLap - 12, 18),
                borderRadius: '50%',
                border: `6px solid ${C.xanhSang}`,
                opacity: 1 - prog(f, fLap - 12, 18),
              }}
            />
          )}
          <div style={{position: 'absolute', left: 90, top: 860}}>
            <Person width={330} armR={58 + wobble(f, 2, 4)} elbowR={-35} armL={10} blink={blink} smile="cuoi" headTilt={wobble(f, 5, 3)} />
          </div>
          {f >= fLap - 10 && (
            <div style={{position: 'absolute', left: 620, top: 900, transform: `scale(${lapOk})`, transformOrigin: '0% 100%'}}>
              <Pill size={34} bg={C.xanh} style={{border: '4px solid #fff', paddingLeft: 10}}>
                <CheckCircle size={40} /> ĐÃ LẮP ĐẶT
              </Pill>
            </div>
          )}
        </Camera>
        <Vignette />
      </Shot>

      {/* --- 4b: thử xà phòng --- */}
      <Shot from={s2} to={s3} name="thử xà phòng">
        <Camera scale={1 + zoomIn * 0.32 + prog(f, s2, 60) * 0.03} ox={jx} oy={jy}>
          <Camera scale={1.4} blur={16}>
            <Kitchen />
          </Camera>
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
          <div style={{position: 'absolute', left: 40, top: 410}}>
            <Cylinder width={1000} serial={serial} regulator tem={1} />
          </div>
          {/* ống mềm */}
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <path d="M745 645 C 880 640, 960 560, 1120 520" stroke="#1d1d1d" strokeWidth={46} fill="none" strokeLinecap="round" />
          </svg>
          <Foam cx={jx} cy={jy} amount={foam} />
          <Foam cx={jx} cy={jy + 120} amount={foam} rx={60} ry={70} n={14} />
          {/* bát nước xà phòng */}
          <div style={{position: 'absolute', left: 40, top: 1330, filter: 'blur(3px)'}}>
            <svg width={320} height={170} viewBox="0 0 320 170">
              <path d="M10 40 H310 Q300 160 160 166 Q20 160 10 40 Z" fill="#3D8FD1" />
              <ellipse cx={160} cy={40} rx={150} ry={26} fill="#E9F4FF" />
            </svg>
            <Foam cx={160} cy={30} amount={1} rx={120} ry={14} n={18} />
          </div>
          {f < fKhongSui + 8 && <BrushArm hx={hx} hy={hy} />}
        </Camera>
        {okBadge}
        <Vignette strength={0.45} />
      </Shot>

      {/* --- 4c: bàn giao, ký nhận --- */}
      <Shot from={s3} name="bàn giao">
        <Camera scale={1.03 + prog(f, s3, canh.duration - s3) * 0.04} oy={900}>
          <Camera scale={1.2} blur={9} oy={700}>
            <Kitchen />
          </Camera>
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.2)'}} />
          <div style={{position: 'absolute', left: -30, top: 400}}>
            <Person width={380} armR={30} elbowR={-50} armL={6} blink={blink} smile={happy ? 'tuoi' : 'cuoi'} headTilt={happy ? 5 : wobble(f, 1, 2)} />
          </div>
          <div style={{position: 'absolute', left: 730, top: 410}}>
            <Person width={380} variant="khach" armL={30} elbowL={-50} armR={6} blink={f % 110 > 104 ? 1 : 0} smile={happy ? 'tuoi' : 'cuoi'} headTilt={happy ? -5 : wobble(f, 4, 2)} />
          </div>
          {happy && <Hearts f={f} start={fYen - 4} />}
          {handover}
        </Camera>
        <Vignette strength={0.45} />
      </Shot>

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={s2 - 8} />

      <Ambience name="bep" dur={canh.duration + 6} volume={0.3} />
      <Sfx at={8} name="pop" volume={0.3} />
      <Sfx at={s2 - 6} name="whoosh" volume={0.3} />
      <Sfx at={s3 - 6} name="whoosh" volume={0.3} />
      <Sfx at={fLap - 12} name="click" volume={0.55} />
      <Sfx at={fLap - 10} name="pop" volume={0.35} />
      <Sfx at={s2 + 12} name="brush" volume={0.5} />
      <Sfx at={s2 + 46} name="brush" volume={0.4} />
      <Sfx at={fRoRi} name="success" volume={0.45} />
      <Sfx at={s3 + 6} name="paper" volume={0.55} />
      <Sfx at={fKy - 6} name="scribble" volume={0.45} />
      <Sfx at={fKy + 12} name="scribble" volume={0.45} />
      <Sfx at={fYen - 4} name="ting" volume={0.4} />
    </AbsoluteFill>
  );
};
