import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {pop, prog, wobble} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Kitchen} from '../art/Kitchen';
import {Person} from '../art/Person';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {CheckCircle, SIG_A, SIG_B, Signature} from '../ui/common';
import {IconDoc, IconShield} from '../ui/Icons';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Hearts, Sfx, Vignette} from './shared';

const SERIAL = '365-2408-1256';

/* ---- phiếu giao nhận ---- */
const Receipt: React.FC<{rows: number[]; serialP: number; sigA: number; sigB: number; stamp: number}> = ({
  rows,
  serialP,
  sigA,
  sigB,
  stamp,
}) => {
  const dong: [string, React.ReactNode, boolean][] = [
    ['Hàng hoá', 'Bình gas LPG 12 kg', false],
    ['Số seri', SERIAL, false],
    ['Trọng lượng', '12,0 kg', true],
    ['Tem, màng co', 'Nguyên vẹn', true],
  ];
  return (
    <div
      style={{
        position: 'relative',
        width: 940,
        background: '#F7F3EA',
        borderRadius: 18,
        overflow: 'hidden',
        fontFamily: FONT,
        color: C.chuToi,
        boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
      }}
    >
      <div style={{background: C.cam, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 28px'}}>
        <span style={{fontWeight: 900, fontSize: 46, letterSpacing: 0.5}}>PHIẾU GIAO NHẬN</span>
        <span style={{background: '#151515', borderRadius: 10, padding: '4px 14px', fontWeight: 900, fontSize: 28}}>
          GAS <span style={{color: C.cam}}>365</span>
        </span>
      </div>
      <div style={{padding: '8px 28px 0'}}>
        {dong.map(([k, v, tick], i) => {
          const t = rows[i];
          const laSeri = i === 1;
          return (
            <div
              key={k}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 66,
                borderBottom: '2px solid #E2D8C6',
                opacity: Math.min(1, t * 1.5),
                transform: `translateX(${(1 - t) * 30}px)`,
              }}
            >
              <span style={{fontSize: 29, fontWeight: 600, color: '#5a5a5a'}}>{k}</span>
              <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <span
                  style={
                    laSeri
                      ? {
                          fontSize: 44,
                          fontWeight: 900,
                          letterSpacing: 1,
                          padding: '0 14px',
                          borderRadius: 10,
                          border: `4px solid rgba(255,107,0,${serialP})`,
                          background: `rgba(255,107,0,${0.14 * serialP})`,
                          boxShadow: `0 0 ${24 * serialP}px rgba(255,107,0,${0.5 * serialP})`,
                          color: serialP > 0.5 ? C.camToi : C.chuToi,
                          transform: `scale(${1 + 0.06 * Math.sin(Math.min(1, serialP) * Math.PI)})`,
                        }
                      : {fontSize: 32, fontWeight: 800}
                  }
                >
                  {v}
                </span>
                {tick && <CheckCircle size={40} />}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', padding: '16px 18px 18px', gap: 18}}>
        {[
          {label: 'ĐẠI LÝ GIAO', d: SIG_A, p: sigA},
          {label: 'KHÁCH HÀNG NHẬN', d: SIG_B, p: sigB},
        ].map((s) => (
          <div key={s.label} style={{flex: 1, border: '3px dashed #CFC5B4', borderRadius: 12, height: 142, position: 'relative', textAlign: 'center'}}>
            <div style={{fontWeight: 800, fontSize: 24, marginTop: 8}}>{s.label}</div>
            <svg width={280} height={86} viewBox="0 0 190 80" style={{position: 'absolute', left: 70, top: 44}}>
              <Signature d={s.d} p={s.p} width={4.5} len={700} />
            </svg>
          </div>
        ))}
      </div>
      {stamp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 262,
            top: 112,
            width: 164,
            height: 164,
            borderRadius: '50%',
            border: `8px solid ${C.xanh}`,
            color: C.xanh,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 24,
            lineHeight: 1.1,
            textAlign: 'center',
            transform: `scale(${interpolate(stamp, [0, 1], [2.4, 1])}) rotate(-14deg)`,
            opacity: Math.min(1, stamp * 1.6) * 0.9,
            background: 'rgba(247,243,234,0.6)',
            boxShadow: 'inset 0 0 0 6px rgba(0,168,107,0.25)',
          }}
        >
          ĐÃ
          <br />
          GIAO NHẬN
        </div>
      )}
    </div>
  );
};

/**
 * CẢNH 6 – BƯỚC 4: yêu cầu đại lý cung cấp phiếu giao nhận có số seri bình gas.
 */
export const Scene6Receipt: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fYeu = canh.cue('yêu cầu', 1.4);
  const fPhieu = canh.cue('phiếu giao nhận', 2.5);
  const fSeri = canh.cue('số seri', 3.3);
  const fBinh = canh.cue('bình gas', 4.1);
  const fQuyen = canh.cue('quyền lợi', 5.3);
  const fMinh = canh.cue('chính mình', 5.9);

  const bubble = pop(f, fYeu - 2, 11, 200) * (1 - prog(f, fPhieu, 8));
  const cardIn = pop(f, fPhieu - 4, 14, 150);
  const rows = [0, 1, 2, 3].map((i) => pop(f, fPhieu + 4 + i * 4, 12, 220));
  const serialP = prog(f, fSeri - 2, 10);
  const sigA = prog(f, fBinh - 6, 16);
  const sigB = prog(f, fBinh + 10, 16);
  const stamp = pop(f, fQuyen - 6, 10, 210);
  const shield = pop(f, fQuyen, 12, 180);
  const happy = f >= fQuyen;
  const shake = f >= fQuyen - 6 && f < fQuyen + 2 ? Math.sin((f - fQuyen + 6) * 3) * (8 - (f - fQuyen + 6)) : 0;

  const card = (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 590,
        transform: `translateY(${(1 - cardIn) * 700}px) rotate(${(1 - cardIn) * 6}deg)`,
        opacity: Math.min(1, cardIn * 2),
      }}
    >
      <Receipt rows={rows} serialP={serialP} sigA={sigA} sigB={sigB} stamp={stamp} />
    </div>
  );

  const badge = f >= fQuyen && (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1405, display: 'flex', justifyContent: 'center', transform: `scale(${shield})`}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 34px 10px 14px',
          borderRadius: 999,
          background: C.xanh,
          border: '5px solid #fff',
          color: '#fff',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 42,
          whiteSpace: 'nowrap',
          boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
        }}
      >
        <IconShield size={70} color={C.xanhToi} />
        BẢO VỆ QUYỀN LỢI CỦA BẠN
      </div>
    </div>
  );

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={fPhieu - 8} />
        {f >= fPhieu - 4 && card}
        {badge}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <Camera scale={1.03 + prog(f, 0, canh.duration) * 0.04} x={shake} oy={900}>
        <Camera scale={1.2} blur={9} oy={700}>
          <Kitchen />
        </Camera>
        <AbsoluteFill style={{background: 'rgba(0,0,0,0.22)'}} />
        <div style={{position: 'absolute', left: -30, top: 400}}>
          <Person width={380} armR={30} elbowR={-50} armL={6} blink={f % 96 > 90 ? 1 : 0} smile={happy ? 'tuoi' : 'cuoi'} headTilt={happy ? 5 : wobble(f, 1, 2)} />
        </div>
        <div style={{position: 'absolute', left: 300, top: 860}}>
          <Cylinder width={200} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={f * 0.014} />
        </div>
        <div style={{position: 'absolute', left: 730, top: 410}}>
          <Person
            width={380}
            variant="khach"
            armL={f >= fYeu - 2 && f < fPhieu ? 40 + wobble(f, 3, 6, 3) : 30}
            elbowL={-50}
            armR={6}
            blink={f % 110 > 104 ? 1 : 0}
            smile={happy ? 'tuoi' : 'cuoi'}
            headTilt={happy ? -5 : wobble(f, 4, 2)}
          />
        </div>
        {/* khách hỏi phiếu */}
        {bubble > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 250,
              top: 730,
              transform: `scale(${bubble})`,
              transformOrigin: '100% 60%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: '#fff',
              borderRadius: 30,
              padding: '14px 26px 14px 18px',
              boxShadow: '0 14px 28px rgba(0,0,0,0.5)',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 38,
              color: C.chuToi,
              whiteSpace: 'nowrap',
            }}
          >
            <IconDoc size={58} color="#E9E2D3" />
            PHIẾU GIAO NHẬN?
            <div
              style={{
                position: 'absolute',
                right: -26,
                top: 26,
                width: 0,
                height: 0,
                borderTop: '16px solid transparent',
                borderBottom: '16px solid transparent',
                borderLeft: '30px solid #fff',
              }}
            />
          </div>
        )}
        {happy && <Hearts start={fQuyen + 4} x={480} y={560} />}
        {card}
      </Camera>
      {badge}
      <Vignette strength={0.45} />

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={fPhieu - 8} />

      <Ambience name="bep" dur={canh.duration + 6} volume={0.28} />
      <Sfx at={8} name="pop" volume={0.3} />
      <Sfx at={fYeu - 2} name="pop" volume={0.4} />
      <Sfx at={fPhieu - 4} name="paper" volume={0.55} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={fPhieu + 4 + i * 4} name="tick" volume={0.25} />
      ))}
      <Sfx at={fSeri - 2} name="ting" volume={0.35} />
      <Sfx at={fBinh - 6} name="scribble" volume={0.45} />
      <Sfx at={fBinh + 10} name="scribble" volume={0.45} />
      <Sfx at={fQuyen - 6} name="stamp" volume={0.55} />
      <Sfx at={fQuyen + 2} name="success" volume={0.4} />
      <Sfx at={fMinh} name="ting" volume={0.25} />
    </AbsoluteFill>
  );
};
