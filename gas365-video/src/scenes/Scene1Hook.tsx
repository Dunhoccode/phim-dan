import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog, wobble} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {ClipBg, DarkBg, Grid, Pill, Sfx, Sparks, Vignette} from './shared';

/**
 * CẢNH 1 – HOOK: cận cảnh bình gas, zoom vào dãy số seri đang sáng lên.
 */
export const Scene1Hook: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const serial = canh.cfg.soSeri ?? '365-2408-1256';
  const fSoSeri = canh.cue('số seri', 1.9);
  const fKhong = canh.cue('không', 2.8);

  // camera zoom vào tấm seri
  const z = prog(f, 0, 40, EASE_IO);
  const W = 560; // bề rộng bình
  const top = 560;
  const k = W / 200; // px / đơn vị svg
  const plateY = top + (95 + 40) * k; // tâm tấm seri trên màn hình (trước zoom)
  const targetY = 840;
  const scale = interpolate(z, [0, 1], [1.02, 2.25]) + f * 0.0012;
  const dy = (targetY - plateY) * z;

  const reveal = prog(f, 26, Math.max(10, fSoSeri - 26 + 10));
  const scan = f >= 22 && f <= fSoSeri + 12 ? ((f - 22) / 26) % 1 : -1;
  const sweep = prog(f, 0, 18);

  // HUD khung ngắm
  const hud = pop(f, 38, 13, 200);
  const halfW = Math.min(500, 108 * k * 2.25 * 0.5 + 30);
  const halfH = 18 * k * 2.25 * 0.5 + 30;
  const q = pop(f, fKhong - 4, 9, 220);
  const titleP = pop(f, -3, 14, 220);

  return (
    <AbsoluteFill>
      {canh.clip ? (
        <ClipBg src={canh.clip} />
      ) : (
        <>
          <DarkBg glow="rgba(255,107,0,0.35)" y={44} />
          <Grid opacity={0.05} />
          <Sparks n={30} seed={3} opacity={0.55} />
          <AbsoluteFill
            style={{
              transformOrigin: `540px ${plateY}px`,
              transform: `translateY(${dy}px) scale(${scale}) rotate(${(1 - z) * -4 + wobble(f, 1, 0.4)}deg)`,
            }}
          >
            {/* quầng sáng sau bình */}
            <div
              style={{
                position: 'absolute',
                left: 540 - 420,
                top: top + 80,
                width: 840,
                height: 840,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,120,30,0.45) 0%, rgba(255,107,0,0) 65%)',
              }}
            />
            <div style={{position: 'absolute', left: 540 - W / 2, top}}>
              <Cylinder width={W} serial={serial} glow={reveal} reveal={reveal} scan={scan} />
            </div>
            {/* vệt sáng quét ngang lúc mở đầu */}
            <div
              style={{
                position: 'absolute',
                left: -600 + sweep * 1900,
                top: 300,
                width: 160,
                height: 1500,
                transform: 'rotate(18deg)',
                background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))',
                opacity: 1 - sweep * 0.6,
              }}
            />
          </AbsoluteFill>
        </>
      )}
      <Vignette strength={0.7} />

      {/* Khung ngắm HUD quanh số seri */}
      {f >= 38 && (
        <div
          style={{
            position: 'absolute',
            left: 540 - halfW,
            top: targetY - halfH,
            width: halfW * 2,
            height: halfH * 2,
            transform: `scale(${interpolate(hud, [0, 1], [1.35, 1])})`,
            opacity: Math.min(1, hud * 1.5),
          }}
        >
          {[
            {left: 0, top: 0, r: 0},
            {right: 0, top: 0, r: 90},
            {right: 0, bottom: 0, r: 180},
            {left: 0, bottom: 0, r: 270},
          ].map((c, i) => (
            <svg key={i} width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', ...c, transform: `rotate(${c.r}deg)`}}>
              <path d="M6 64 V6 H64" stroke={C.cam} strokeWidth={10} fill="none" strokeLinecap="round" />
            </svg>
          ))}
          <div style={{position: 'absolute', left: 0, right: 0, top: -74, display: 'flex', justifyContent: 'center'}}>
            <Pill size={32} bg={C.cam}>
              <svg width={34} height={26} viewBox="0 0 34 26">
                <rect x={2} y={2} width={30} height={22} rx={4} fill="none" stroke="#fff" strokeWidth={3} />
                <path d="M8 9 H18 M8 15 H26 M8 20 H22" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
              </svg>
              SỐ SERI RIÊNG
            </Pill>
          </div>
        </div>
      )}

      {/* dấu hỏi */}
      {f >= fKhong - 4 && (
        <div
          style={{
            position: 'absolute',
            right: 80,
            top: targetY + halfH + 30,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: C.cam,
            border: '8px solid #fff',
            boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
            color: '#fff',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 110,
            lineHeight: '134px',
            textAlign: 'center',
            transform: `scale(${q}) rotate(${(1 - q) * 40 + Math.sin(f * 0.25) * 4}deg)`,
          }}
        >
          ?
        </div>
      )}

      {/* Tiêu đề mở đầu */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 24%, rgba(0,0,0,0) 34%)'}} />
      <div
        style={{
          position: 'absolute',
          top: 226,
          left: 40,
          right: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          transform: `scale(${interpolate(titleP, [0, 1], [1.18, 1])})`,
        }}
      >
        <Pill size={30} bg="#E53935">
          BẠN CÓ BIẾT?
        </Pill>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 74,
            lineHeight: 1.05,
            color: '#fff',
            textAlign: 'center',
            WebkitTextStroke: '12px #111',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 24px rgba(0,0,0,0.6)',
          }}
        >
          {(canh.cfg.tieuDeMoDau ?? 'HÀNH TRÌNH BÌNH GAS').toUpperCase()}
        </div>
        {canh.cfg.phuDeMoDau && (
          <Pill size={28} bg="rgba(20,20,20,0.9)" style={{border: '2px solid #3a3a3a'}}>
            {canh.cfg.phuDeMoDau}
          </Pill>
        )}
      </div>

      <Sfx at={0} name="whoosh" volume={0.55} />
      <Sfx at={30} name="tick" volume={0.35} />
      <Sfx at={36} name="tick" volume={0.35} />
      <Sfx at={40} name="ting" volume={0.35} />
      <Sfx at={fKhong - 4} name="pop" volume={0.5} />
    </AbsoluteFill>
  );
};
