import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Person} from '../art/Person';
import {C, FONT} from '../theme';
import {NOI_DUNG, type Canh} from '../timeline';
import {Logo} from '../ui/common';
import {ClipBg, Pill, Sfx, Vignette} from './shared';

const Confetti: React.FC<{f: number}> = ({f}) => {
  const colors = [C.cam, C.xanhSang, '#fff', '#FFC23D', C.xanh];
  return (
    <>
      {new Array(70).fill(0).map((_, i) => {
        const r = (k: number) => {
          const x = Math.sin((i + 1) * 78.233 + k * 12.9898) * 43758.5453;
          return x - Math.floor(x);
        };
        const speed = 3 + r(1) * 4;
        const y = -60 + ((f * speed + r(2) * 2000) % 2050);
        const x = r(3) * 1080 + Math.sin(f * 0.05 + i) * 30;
        const rot = f * (4 + r(4) * 8) + r(5) * 360;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 12 + r(6) * 10,
              height: 22 + r(7) * 12,
              background: colors[i % colors.length],
              borderRadius: 3,
              transform: `rotate(${rot}deg) scaleX(${Math.cos(f * 0.2 + i)})`,
              opacity: 0.85,
            }}
          />
        );
      })}
    </>
  );
};

const PhoneIcon: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"
      fill={color}
    />
  </svg>
);

/* ---------------------------- CẢNH 5 – KÊU GỌI ---------------------------- */
export const Scene5CTA: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const th = NOI_DUNG.thuongHieu;
  const fAn = canh.cue('an toàn', 2.1);
  const fGoi = canh.cue('gọi ngay', 5.4);
  const fSo = canh.cue(th.hotline, 5.9);

  const logo = pop(f, 2, 11, 160);
  const slogan = pop(f, 14, 13, 180);
  const tag = pop(f, fAn - 6, 13, 180);
  const hot = pop(f, 26, 13, 170);
  const btn = pop(f, Math.min(fGoi - 8, 60), 12, 200);
  const addr = pop(f, Math.min(fGoi, 80), 13, 180);
  const mai = pop(f, 16, 14, 120);

  // nhấp nháy hotline
  const blinkOn = f >= fGoi - 4 ? Math.floor((f - fGoi + 4) / 8) % 2 === 0 : true;
  const glow = f >= fGoi - 4 ? (blinkOn ? 1 : 0.25) : 0.5 + 0.5 * Math.sin(f * 0.2);
  const pulse = 1 + 0.05 * Math.sin(f * 0.32);
  const shine = prog(f, 22, 22);
  const ringPhone = f >= fGoi - 4 ? Math.sin(f * 2.2) * 14 : Math.sin(f * 0.6) * 4;
  const tap = (f - fSo) % 40;
  const tapP = f >= fSo ? Math.sin(Math.min(1, tap / 10) * Math.PI) : 0;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {canh.clip ? (
        <ClipBg src={canh.clip} />
      ) : (
        <>
          <AbsoluteFill style={{background: C.nen}} />
          <AbsoluteFill
            style={{
              background: `repeating-conic-gradient(from ${f * 0.25}deg at 50% 24%, rgba(255,107,0,0.17) 0deg 8deg, rgba(255,107,0,0) 8deg 16deg)`,
            }}
          />
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 22%, rgba(255,120,30,0.45) 0%, rgba(17,17,17,0) 45%)'}} />
          <Vignette strength={0.75} />
        </>
      )}
      <Confetti f={f} />

      {/* Logo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 270,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${interpolate(logo, [0, 1], [0.4, 1])})`,
          opacity: Math.min(1, logo * 2),
        }}
      >
        <div style={{position: 'relative', overflow: 'hidden', padding: '10px 20px'}}>
          <Logo size={156} style={{filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.6))'}} />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: -200 + shine * 1200,
              width: 120,
              transform: 'skewX(-20deg)',
              background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))',
              mixBlendMode: 'overlay',
            }}
          />
        </div>
      </div>

      {/* slogan */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', transform: `scale(${slogan})`}}>
        <Pill size={38} bg={C.xanh} style={{fontWeight: 900, letterSpacing: 1.5, padding: '10px 30px'}}>
          {th.slogan.toUpperCase()}
        </Pill>
      </div>

      {/* khẩu hiệu */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: 598,
          textAlign: 'center',
          color: '#fff',
          fontWeight: 800,
          fontSize: 40,
          opacity: Math.min(1, tag * 2),
          transform: `translateY(${(1 - tag) * 20}px)`,
        }}
      >
        {th.khauHieuCuoi
          .toUpperCase()
          .split(' ')
          .map((w, i) => (
            <span key={i} style={{color: i < 2 ? C.xanhSang : '#fff'}}>
              {i ? ' ' : ''}
              {w}
            </span>
          ))}
      </div>

      {/* Hotline */}
      <div
        style={{
          position: 'absolute',
          left: 50,
          right: 50,
          top: 690,
          height: 220,
          borderRadius: 30,
          background: 'rgba(22,22,22,0.95)',
          border: `5px solid ${C.cam}`,
          boxShadow: `0 0 ${30 + glow * 50}px rgba(255,107,0,${0.25 + glow * 0.5}), 0 20px 40px rgba(0,0,0,0.5)`,
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          padding: '0 34px',
          transform: `scale(${hot})`,
          opacity: Math.min(1, hot * 2),
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: '50%',
            background: C.cam,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(${ringPhone}deg)`,
            flexShrink: 0,
          }}
        >
          <PhoneIcon size={78} />
        </div>
        <div>
          <div style={{color: '#C9CDD3', fontWeight: 800, fontSize: 32, letterSpacing: 3}}>HOTLINE ĐẶT GAS</div>
          <div
            style={{
              color: blinkOn ? '#fff' : C.cam,
              fontWeight: 900,
              fontSize: 98,
              lineHeight: 1.05,
              letterSpacing: 1,
              textShadow: `0 0 ${10 + glow * 26}px rgba(255,107,0,${0.4 + glow * 0.6})`,
            }}
          >
            {th.hotline}
          </div>
        </div>
      </div>

      {/* Nút GỌI NGAY */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 950, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', transform: `scale(${btn * pulse * (1 - tapP * 0.06)})`}}>
          {[0, 1].map((k) => {
            const t = ((f + k * 20) % 40) / 40;
            return (
              <div
                key={k}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 999,
                  border: `5px solid ${C.xanhSang}`,
                  transform: `scale(${1 + t * 0.35}, ${1 + t * 0.7})`,
                  opacity: (1 - t) * 0.8,
                }}
              />
            );
          })}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              background: `linear-gradient(180deg, ${C.xanhSang} 0%, ${C.xanh} 100%)`,
              color: '#fff',
              fontWeight: 900,
              fontSize: 70,
              padding: '16px 64px',
              borderRadius: 999,
              border: '6px solid #fff',
              boxShadow: '0 16px 36px rgba(0,168,107,0.5)',
              letterSpacing: 1,
            }}
          >
            <PhoneIcon size={70} />
            GỌI NGAY
          </div>
          {/* ngón tay chạm */}
          {f >= fSo - 10 && (
            <svg
              width={110}
              height={130}
              viewBox="0 0 110 130"
              style={{position: 'absolute', right: -40, bottom: -90, transform: `translate(${-tapP * 14}px, ${-tapP * 18}px) rotate(-20deg)`}}
            >
              <path
                d="M40 10 Q40 0 50 0 Q60 0 60 10 V56 L88 62 Q104 66 102 84 L96 116 Q94 128 80 128 H46 Q36 128 30 118 L8 82 Q2 72 12 68 Q20 64 28 74 L40 88 Z"
                fill="#fff"
                stroke="#222"
                strokeWidth={5}
              />
            </svg>
          )}
        </div>
      </div>

      {/* địa chỉ */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1378,
          display: 'flex',
          justifyContent: 'center',
          opacity: Math.min(1, addr * 2),
          transform: `translateY(${(1 - addr) * 30}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: 'rgba(20,20,20,0.9)',
            border: '2px solid #3a3a3a',
            borderRadius: 999,
            padding: '10px 30px 10px 20px',
            color: '#fff',
            fontWeight: 700,
            fontSize: 36,
          }}
        >
          <svg width={36} height={46} viewBox="0 0 24 30">
            <path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0zm0 16a4.4 4.4 0 110-8.8 4.4 4.4 0 010 8.8z" fill={C.cam} />
          </svg>
          {th.diaChi}
        </div>
      </div>

      {/* Mai vẫy tay + bình gas (trang trí, mép dưới) */}
      {!canh.clip && (
        <>
          <div style={{position: 'absolute', left: 10, top: 1470 + (1 - mai) * 300}}>
            <Person width={300} armR={150 + Math.sin(f * 0.35) * 16} elbowR={20} armL={8} smile="cuoi" blink={f % 100 > 94 ? 1 : 0} />
          </div>
          <div style={{position: 'absolute', left: 790, top: 1520 + (1 - mai) * 300}}>
            <Cylinder width={250} serial="365-2408-1256" tem={1} />
          </div>
        </>
      )}

      <Sfx at={2} name="success" volume={0.4} />
      <Sfx at={14} name="pop" volume={0.35} />
      <Sfx at={26} name="pop" volume={0.35} />
      <Sfx at={fGoi - 4} name="ting" volume={0.35} />
      <Sfx at={canh.voiceEnd - 18} name="chuong" volume={0.4} />
      <Sfx at={canh.voiceEnd + 30} name="chuong" volume={0.3} />
    </AbsoluteFill>
  );
};
