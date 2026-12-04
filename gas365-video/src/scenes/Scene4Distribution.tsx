import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog, wobble} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Kitchen} from '../art/Kitchen';
import {Person} from '../art/Person';
import {DRIVE, FactoryBuilding, Mountains, RouteBar, Shop, Stars} from '../art/Road';
import {Truck} from '../art/Truck';
import {C} from '../theme';
import type {Canh} from '../timeline';
import {CheckCircle} from '../ui/common';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Hearts, Pill, Sfx, Shot, Vignette} from './shared';

/**
 * CẢNH 4 – BƯỚC 2: xe chở bình từ nhà máy tới đại lý, đại lý giao tận tay quý khách.
 */
export const Scene4Distribution: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fDai = canh.cue('đại lý', 2.2);
  const fChuyen = canh.cue('chuyển', 2.9);
  const fQuy = canh.cue('quý khách', 3.75);
  const s2 = fChuyen - 6;

  // shot 1: xe chạy nhà máy -> đại lý
  const d = prog(f, 4, Math.max(30, fDai + 4 - 4), EASE_IO);
  const worldX = -DRIVE * d;
  const wheel = (DRIVE * d * 360) / (2 * Math.PI * 35);
  const bounce = Math.sin(f * 1.3) * 2 * (d > 0 && d < 1 ? 1 : 0.2);
  const truckLead = Math.sin(d * Math.PI) * 60;

  // shot 2: giao tận tay
  const giao = prog(f, s2 + 4, Math.max(14, fQuy - s2 - 2), EASE_IO);
  const camKhach = 10 + 40 * prog(f, s2 + 4, 14);
  const cylX = 286 + (604 - 286) * giao;
  const cylY = 900 - Math.sin(giao * Math.PI) * 40 + Math.sin(f * 0.25) * 3 * (1 - giao);
  const tay = pop(f, fQuy, 11, 200);
  const happy = f >= fQuy;

  const p = f < s2 ? 0.5 * d : 0.5 + 0.5 * prog(f, s2, Math.max(10, fQuy - s2 + 4), EASE_IO);

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={s2 - 10} />
        <RouteBar p={p} />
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
          <div style={{position: 'absolute', left: worldX, top: 0}}>
            <FactoryBuilding />
            <Shop glow={prog(f, fDai - 10, 16)} />
            {[-320, 980, 1560, 2720].map((x) => (
              <div key={x} style={{position: 'absolute', left: x + 60, top: 560}}>
                <div style={{width: 12, height: 360, background: '#3A414B'}} />
                <div style={{position: 'absolute', left: -6, top: -6, width: 70, height: 12, background: '#3A414B', borderRadius: 6}} />
                <div style={{position: 'absolute', left: 40, top: 4, width: 30, height: 12, background: '#FFE3A1', borderRadius: 6, boxShadow: '0 0 40px 14px rgba(255,220,150,0.35)'}} />
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, top: 910, width: 1080, height: 300, background: '#23262B'}} />
          <div style={{position: 'absolute', left: 0, top: 910, width: 1080, height: 10, background: '#3A3F46'}} />
          <div style={{position: 'absolute', left: 0, top: 1200, width: 1080, height: 10, background: '#3A3F46'}} />
          {new Array(12).fill(0).map((_, i) => {
            const x = (((i * 150 + worldX) % 1800) + 1800) % 1800 - 300;
            return <div key={i} style={{position: 'absolute', left: x, top: 1052, width: 90, height: 10, background: '#E8E2C8', opacity: 0.8}} />;
          })}
          <div style={{position: 'absolute', left: 0, top: 1210, width: 1080, height: 710, background: 'linear-gradient(180deg,#151A17,#0E110F)'}} />
          <div style={{position: 'absolute', left: 540 - 320 + truckLead, top: 1172 - 286 + bounce}}>
            <Truck width={640} wheelRot={wheel} />
          </div>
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
        <Vignette />
      </Shot>

      <Shot from={s2} name="giao tận tay">
        <Camera scale={1.02 + prog(f, s2, canh.duration - s2) * 0.04} oy={900}>
          <Camera scale={1.15} blur={7} oy={700}>
            <Kitchen />
          </Camera>
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.2)'}} />
          <div style={{position: 'absolute', left: 20, top: 470}}>
            <Person width={380} armR={50 - 36 * giao} elbowR={-30} armL={8} smile="cuoi" blink={f % 96 > 90 ? 1 : 0} headTilt={wobble(f, 2, 2)} />
          </div>
          <div style={{position: 'absolute', left: 680, top: 480}}>
            <Person
              width={380}
              variant="khach"
              armL={camKhach}
              elbowL={-30}
              armR={happy ? 20 + 10 * Math.sin(f * 0.3) : 8}
              elbowR={happy ? -60 : 0}
              smile={happy ? 'tuoi' : 'cuoi'}
              blink={f % 110 > 104 ? 1 : 0}
              headTilt={happy ? -5 : wobble(f, 4, 2)}
            />
          </div>
          <div style={{position: 'absolute', left: cylX, top: cylY, transform: `rotate(${Math.sin(f * 0.2) * 2 * (1 - giao)}deg)`, transformOrigin: '50% 10%'}}>
            <Cylinder width={190} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={f * 0.014} />
          </div>
          {happy && <Hearts start={fQuy + 2} x={620} y={740} />}
        </Camera>
        {f >= fQuy && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', transform: `scale(${tay})`}}>
            <Pill size={48} bg={C.xanh} style={{border: '5px solid #fff', paddingLeft: 12, boxShadow: '0 12px 26px rgba(0,0,0,0.5)'}}>
              <CheckCircle size={56} /> TẬN TAY QUÝ KHÁCH
            </Pill>
          </div>
        )}
        <Vignette strength={0.45} />
      </Shot>

      <RouteBar p={p} />
      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={s2 - 10} />

      <Ambience name="dem" dur={s2 + 10} volume={0.35} />
      <Sfx at={2} name="engine" volume={0.55} dur={Math.min(100, s2)} />
      <Sfx at={6} name="pop" volume={0.3} />
      <Sfx at={fDai - 2} name="ting" volume={0.35} />
      <Sfx at={s2 - 4} name="whoosh" volume={0.3} />
      <Sfx at={fQuy} name="success" volume={0.4} />
    </AbsoluteFill>
  );
};
