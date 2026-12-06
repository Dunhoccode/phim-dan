import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {BELT_Y, Conveyor, CYL_TOP, CYL_W, FactoryBg, FillingStation} from '../art/Factory';
import {C, FONT} from '../theme';
import {SO_SERI, type Canh} from '../timeline';
import {Clip3D, doiKhung, neo, shot3D} from '../ba_d';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Leader, Pill, Sfx, Shot, Vignette} from './shared';

/** số seri của bình thứ k trên băng chuyền (số cuối tăng dần) */
const seriThu = (k: number) => SO_SERI.replace(/(\d+)$/, (m) => String(Number(m) + k).padStart(m.length, '0'));

/* cận cảnh cổ bình: rộng 760 */
const CW = 760;
const K = CW / 200;
const LEFT = 160;
const TOP = 557;
const P = (ux: number, uy: number) => ({x: LEFT + ux * K, y: TOP + (uy + 40) * K});

const Sparkle: React.FC<{x: number; y: number; at: number; f: number}> = ({x, y, at, f}) => {
  const t = (f - at) / 26;
  if (t < 0 || t > 1) return null;
  return (
    <>
      {new Array(10).fill(0).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const d = 60 + t * 170;
        return (
          <svg
            key={i}
            width={40}
            height={40}
            viewBox="0 0 40 40"
            style={{
              position: 'absolute',
              left: x + Math.cos(a) * d - 20,
              top: y + Math.sin(a) * d - 20,
              opacity: 1 - t,
              transform: `scale(${1 - t * 0.5}) rotate(${t * 90}deg)`,
            }}
          >
            <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill={i % 2 ? '#FFF3A0' : '#9BF6FF'} />
          </svg>
        );
      })}
    </>
  );
};

/**
 * CẢNH 3 – BƯỚC 1: chiết nạp tại nhà máy, niêm màng co + tem chống hàng giả.
 */
export const Scene3Factory: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fChiet = canh.cue('chiết nạp', 1.35);
  const fNiem = canh.cue('niêm màng co', 2.85);
  const fTem = canh.cue('tem chống', 3.9);
  const s2 = fNiem - 14;

  // shot 1: chiết nạp
  const belt = interpolate(prog(f, 0, 24), [0, 1], [-340, 0]);
  const nozzle = prog(f, fChiet - 16, 10) * (1 - prog(f, s2 - 8, 8));
  const kg = 12 * prog(f, fChiet - 4, Math.max(16, s2 - fChiet - 4), (t) => t);
  const dangNap = f > fChiet - 4 && f < s2 - 6;

  // shot 2: màng co + tem
  const mangCo = prog(f, fNiem - 10, 26, (t) => t);
  const nhiet = f > fNiem + 2 && f < fNiem + 20 ? Math.sin(((f - fNiem - 2) / 18) * Math.PI) : 0;
  const tem = pop(f, fTem + 2, 10, 220);
  const holo = f * 0.014;
  const nhanMang = pop(f, fNiem + 8, 12, 200);
  const nhanTem = pop(f, fTem + 8, 12, 200);
  // bản 3D: màng co thả xuống + co lại theo chữ "niêm màng co", tem bật lên theo chữ "tem chống"
  const s3 = canh.clip ? null : shot3D('mang_co');
  const k3 = s3
    ? doiKhung(f, [[s2, 0], [fNiem - 10, 14], [fNiem + 16, 40], [fTem - 1, 40], [fTem, 41], [fTem + 12, 55]], s3.soKhung)
    : 0;
  const day3 = s3 ? {s: 1 + prog(f, s2, canh.duration - s2, (t) => t) * 0.05, ox: 540, oy: 900} : undefined;
  const sticker = s3 ? neo(s3, 'tem', k3, day3) : P(100, 47);
  const film = s3 ? neo(s3, 'mang_trai', k3, day3) : P(78, 30);
  const vungNhiet = s3 ? neo(s3, 'mang_in', k3, day3) : null;

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={canh.duration + 60} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <Shot from={0} to={s2} first name="chiết nạp">
        <Camera scale={1.04 + prog(f, 0, s2) * 0.06} oy={1000}>
          <Camera blur={4}>
            <FactoryBg />
          </Camera>
          {[-2, -1, 0, 1, 2].map((k) => (
            <div key={k} style={{position: 'absolute', left: 540 - CYL_W / 2 + k * 340 + belt, top: CYL_TOP}}>
              <Cylinder width={CYL_W} serial={seriThu(k)} kiemDinh tem={1} mangCo={k > 0 ? 1 : 0} temChongGia={k > 0 ? 1 : 0} />
            </div>
          ))}
          <Conveyor offset={belt} />
          <FillingStation nozzle={nozzle} kg={kg} active={dangNap ? 1 : 0} f={f} />
          {dangNap && (
            <div
              style={{
                position: 'absolute',
                left: 515,
                top: CYL_TOP + 40,
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'rgba(200,230,255,0.45)',
                filter: 'blur(8px)',
                transform: `scale(${1 + Math.sin(f * 0.8) * 0.3})`,
              }}
            />
          )}
          <div style={{position: 'absolute', left: -150, top: 1430, filter: 'blur(12px) brightness(0.55)'}}>
            <Cylinder width={430} serial="" />
          </div>
          <div style={{position: 'absolute', left: 800, top: 1500, filter: 'blur(14px) brightness(0.5)'}}>
            <Cylinder width={400} serial="" />
          </div>
        </Camera>
        {f >= fChiet && (
          <div style={{position: 'absolute', left: 0, right: 0, top: BELT_Y + 260, display: 'flex', justifyContent: 'center'}}>
            <Pill size={40} bg={C.cam} style={{border: '4px solid #fff', transform: `scale(${pop(f, fChiet, 12, 200)})`}}>
              CHIẾT NẠP ĐỦ 12 KG
            </Pill>
          </div>
        )}
        <Vignette />
      </Shot>

      <Shot from={s2} name="màng co + tem">
        {s3 && (
          <>
            <Clip3D shot={s3} k={k3} day={day3} />
            {nhiet > 0 && vungNhiet && (
              <div
                style={{
                  position: 'absolute',
                  left: vungNhiet.x - 260,
                  top: vungNhiet.y - 200,
                  width: 520,
                  height: 400,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,150,60,0.5) 0%, rgba(255,107,0,0) 65%)',
                  opacity: nhiet,
                  mixBlendMode: 'screen',
                }}
              />
            )}
            <Sparkle x={sticker.x} y={sticker.y} at={fTem + 4} f={f} />
          </>
        )}
        {!s3 && (
          <Camera scale={1 + prog(f, s2, canh.duration - s2, (t) => t) * 0.06} oy={880}>
            <Camera scale={1.3} blur={14}>
              <FactoryBg />
            </Camera>
            <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,120,30,0.25) 0%, rgba(0,0,0,0.35) 60%)'}} />
            <div style={{position: 'absolute', left: LEFT, top: TOP}}>
              <Cylinder width={CW} kiemDinh tem={1} mangCo={mangCo} temChongGia={tem} holo={holo} />
            </div>
            {/* hơi nóng làm co màng */}
            {nhiet > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: P(70, 20).x - 40,
                  top: P(70, 20).y - 40,
                  width: 54 * K + 80,
                  height: 52 * K + 80,
                  borderRadius: '45%',
                  background: 'radial-gradient(circle, rgba(255,150,60,0.55) 0%, rgba(255,107,0,0) 70%)',
                  opacity: nhiet,
                  filter: 'blur(6px)',
                }}
              />
            )}
            <Sparkle x={sticker.x} y={sticker.y} at={fTem + 4} f={f} />
          </Camera>
        )}

        <Leader x1={s3 ? 200 : 250} y1={s3 ? 662 : 668} x2={film.x} y2={film.y} p={prog(f, fNiem + 12, 10)} color={C.cam} />
        {f >= fNiem + 8 && (
          <div style={{position: 'absolute', left: s3 ? 40 : 50, top: 600, transform: `scale(${nhanMang})`, transformOrigin: '50% 100%'}}>
            <Pill size={s3 ? 36 : 42} bg={C.cam} style={{border: '4px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
              NIÊM MÀNG CO
            </Pill>
          </div>
        )}
        <Leader
          x1={780}
          y1={s3 ? 662 : 1010}
          x2={sticker.x + (s3 ? 50 : 70)}
          y2={sticker.y + (s3 ? -30 : 20)}
          p={prog(f, fTem + 12, 10)}
          color={C.xanhSang}
        />
        {f >= fTem + 8 && (
          <div style={{position: 'absolute', right: 40, top: s3 ? 600 : 1000, transform: `scale(${nhanTem})`, transformOrigin: s3 ? '50% 100%' : '50% 0%'}}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 26px 10px 12px',
                borderRadius: 999,
                border: '4px solid #fff',
                background: C.xanh,
                color: '#fff',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: s3 ? 36 : 40,
                whiteSpace: 'nowrap',
                boxShadow: '0 10px 24px rgba(0,0,0,0.5)',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 40,
                  borderRadius: 8,
                  border: '3px solid #fff',
                  background: `linear-gradient(${110 + f * 3}deg, #FF9AD5, #8EF3FF, #FFF59A, #B9A2FF, #8DFFC1)`,
                }}
              />
              TEM CHỐNG HÀNG GIẢ
            </div>
          </div>
        )}
        <Vignette strength={0.5} />
      </Shot>

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={canh.duration + 60} />

      <Ambience name="nha_may" dur={canh.duration + 6} volume={0.3} />
      <Sfx at={6} name="pop" volume={0.3} />
      <Sfx at={fChiet - 16} name="click" volume={0.35} />
      <Sfx at={fChiet - 4} name="hiss" volume={0.35} dur={Math.max(20, s2 - fChiet)} />
      <Sfx at={s2 - 4} name="whoosh" volume={0.3} />
      <Sfx at={fNiem - 4} name="paper" volume={0.35} />
      <Sfx at={fNiem + 2} name="hiss" volume={0.2} dur={20} />
      <Sfx at={fTem + 2} name="stamp" volume={0.45} />
      <Sfx at={fTem + 6} name="ting" volume={0.35} />
    </AbsoluteFill>
  );
};
