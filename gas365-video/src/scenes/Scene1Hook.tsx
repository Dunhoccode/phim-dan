import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog, wobble} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Kitchen} from '../art/Kitchen';
import {C, FONT} from '../theme';
import {SO_SERI, type Canh} from '../timeline';
import {Clip3D, doiKhung, KhungSang, neo, shot3D} from '../ba_d';
import {IconFactory, IconHouse, IconShield} from '../ui/Icons';
import {Camera, ClipBg, Leader, Pill, Sfx, Vignette} from './shared';

/* Hình bình trong cảnh (toạ độ màn hình) */
const CW = 470;
const K = CW / 200;
const LEFT = 540 - CW / 2;
const TOP = 600;
const P = (ux: number, uy: number) => ({x: LEFT + ux * K, y: TOP + (uy + 40) * K});

const Badge: React.FC<{text: string; bg: string; icon: React.ReactNode; p: number; style: React.CSSProperties; f: number}> = ({
  text,
  bg,
  icon,
  p,
  style,
  f,
}) => (
  <div
    style={{
      position: 'absolute',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '12px 30px 12px 16px',
      background: bg,
      border: '5px solid #fff',
      borderRadius: 999,
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 46,
      whiteSpace: 'nowrap',
      boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
      transform: `scale(${p}) rotate(${(1 - p) * -10 + Math.sin(f * 0.12) * 1.2}deg)`,
      opacity: Math.min(1, p * 2),
      ...style,
    }}
  >
    {icon}
    {text}
  </div>
);

/**
 * CẢNH 1 – HOOK: "Bình gas nhà mình từ đâu tới, có an toàn không?"
 * Zoom ra từ tấm số seri, 2 câu hỏi NGUỒN GỐC? / AN TOÀN? và hành trình NHÀ MÁY ? NHÀ BẠN.
 */
export const Scene1Hook: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const serial = canh.cfg.soSeri ?? SO_SERI;
  const fNguon = canh.cue('nguồn gốc', 2.2);
  const fDau = canh.cue('từ đâu', 3.1);
  const fAn = canh.cue('an toàn', 4.0);
  const fKhong = canh.cue('không', 4.4);

  // camera: lúc đầu sát tấm seri rồi lùi ra thấy cả bình
  const plate = P(100, 95);
  const z = prog(f, 0, 34, EASE_IO);
  const scale = interpolate(z, [0, 1], [2.2, 1]) + prog(f, 34, canh.duration - 34, (t) => t) * 0.05;
  const reveal = prog(f, fNguon - 4, 26);
  const scan = f >= fNguon - 6 && f <= fNguon + 26 ? ((f - (fNguon - 6)) / 16) % 1 : -1;
  const sweep = prog(f, 4, 22);

  const bNguon = pop(f, fNguon - 2, 11, 200);
  const bAn = pop(f, fAn - 2, 11, 200);
  const q = pop(f, fKhong - 4, 9, 220);
  const titleP = pop(f, -3, 14, 220);
  const route = pop(f, 30, 14, 170);
  const hoi = pop(f, fDau - 3, 8, 240);

  // bản 3D: clip lùi máy (khung 0 -> 36) rồi giữ khung cuối và đẩy máy chậm
  const s3 = canh.clip ? null : shot3D('hook');
  const K3 = 36;
  const k3 = s3 ? doiKhung(f, [[0, 0], [K3, s3.soKhung - 1]], s3.soKhung) : 0;
  const day3 = s3 ? {s: 1 + prog(f, K3, canh.duration - K3, (t) => t) * 0.05, ox: 540, oy: 1000} : undefined;
  const handwheel = s3 ? neo(s3, 'tay_van', k3, day3) : P(122, 29);
  const plateL = s3 ? neo(s3, 'seri_trai', k3, day3) : {x: P(46, 95).x, y: plate.y};

  return (
    <AbsoluteFill>
      {canh.clip ? (
        <ClipBg src={canh.clip} />
      ) : s3 ? (
        <>
          <Clip3D shot={s3} k={k3} day={day3} />
          <KhungSang goc={['seri_tt', 'seri_tp', 'seri_dt', 'seri_dp'].map((n) => neo(s3, n, k3, day3))} p={reveal * (1 - 0.5 * prog(f, fAn, 14))} quet={scan} />
        </>
      ) : (
        <>
          <Camera scale={1.22} blur={12}>
            <Kitchen />
          </Camera>
          <AbsoluteFill style={{background: 'rgba(12,10,9,0.55)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 54%, rgba(255,120,30,0.42) 0%, rgba(255,107,0,0) 42%)'}} />
          <Camera scale={scale} ox={plate.x} oy={plate.y} rotate={(1 - z) * -4 + wobble(f, 1, 0.4)}>
            <div style={{position: 'absolute', left: LEFT, top: TOP}}>
              <Cylinder width={CW} serial={serial} glow={reveal} reveal={reveal} scan={scan} kiemDinh />
            </div>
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
          </Camera>
        </>
      )}
      <Vignette strength={0.65} />

      {/* Câu hỏi 1: nguồn gốc (chỉ vào số seri) */}
      <Leader x1={300} y1={1012} x2={plateL.x} y2={plateL.y} p={prog(f, fNguon + 2, 10)} color={C.cam} />
      {f >= fNguon - 2 && (
        <Badge
          f={f}
          p={bNguon}
          text="NGUỒN GỐC?"
          bg={C.cam}
          icon={<IconFactory size={56} />}
          style={{left: 40, top: 980, transformOrigin: '80% 0%'}}
        />
      )}

      {/* Câu hỏi 2: an toàn (chỉ vào van) */}
      <Leader x1={800} y1={690} x2={handwheel.x} y2={handwheel.y} p={prog(f, fAn + 2, 10)} color={C.xanhSang} />
      {f >= fAn - 2 && (
        <Badge
          f={f}
          p={bAn}
          text="AN TOÀN?"
          bg={C.xanh}
          icon={<IconShield size={58} check={false} color={C.xanhToi} />}
          style={{right: 40, top: 650, transformOrigin: '20% 100%'}}
        />
      )}

      {/* dấu hỏi lớn */}
      {f >= fKhong - 4 && (
        <div
          style={{
            position: 'absolute',
            right: 70,
            top: 850,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: '#E53935',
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

      {/* Hành trình: NHÀ MÁY - - ? - - NHÀ BẠN */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 1490,
          height: 180,
          opacity: Math.min(1, route * 2),
          transform: `translateY(${(1 - route) * 60}px)`,
          fontFamily: FONT,
        }}
      >
        <svg width={960} height={140} viewBox="0 0 960 140" style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={150} y1={70} x2={810} y2={70} stroke="#fff" strokeOpacity={0.75} strokeWidth={8} strokeDasharray="22 18" strokeDashoffset={-f * 2.2} strokeLinecap="round" />
        </svg>
        {[
          {x: 0, label: 'NHÀ MÁY', icon: <IconFactory size={120} color="#fff" />},
          {x: 820, label: 'NHÀ BẠN', icon: <IconHouse size={120} color={C.cam} />},
        ].map((n) => (
          <div key={n.label} style={{position: 'absolute', left: n.x, top: 0, width: 140, textAlign: 'center'}}>
            <div style={{display: 'flex', justifyContent: 'center', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))'}}>{n.icon}</div>
            <div
              style={{
                marginTop: 8,
                marginLeft: -40,
                marginRight: -40,
                color: '#fff',
                fontWeight: 800,
                fontSize: 30,
                whiteSpace: 'nowrap',
                WebkitTextStroke: '6px #111',
                paintOrder: 'stroke fill',
              }}
            >
              {n.label}
            </div>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: 480 - 44,
            top: 70 - 44,
            width: 88,
            height: 88,
            borderRadius: '50%',
            background: C.cam,
            border: '6px solid #fff',
            color: '#fff',
            fontWeight: 900,
            fontSize: 60,
            lineHeight: '76px',
            textAlign: 'center',
            boxShadow: '0 10px 20px rgba(0,0,0,0.5)',
            transform: `scale(${(0.8 + 0.2 * Math.min(1, route)) * (1 + 0.35 * Math.sin(Math.min(1, hoi) * Math.PI))})`,
          }}
        >
          ?
        </div>
      </div>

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
          {(canh.cfg.tieuDeMoDau ?? 'QUY TRÌNH BÌNH GAS').toUpperCase()}
        </div>
        {canh.cfg.phuDeMoDau && (
          <Pill size={32} bg="rgba(20,20,20,0.9)" style={{border: `3px solid ${C.cam}`}}>
            {canh.cfg.phuDeMoDau}
          </Pill>
        )}
      </div>

      <Sfx at={0} name="whoosh" volume={0.55} />
      <Sfx at={30} name="pop" volume={0.3} />
      <Sfx at={fNguon - 2} name="pop" volume={0.45} />
      <Sfx at={fNguon + 4} name="tick" volume={0.3} />
      <Sfx at={fAn - 2} name="pop" volume={0.45} />
      <Sfx at={fKhong - 4} name="ting" volume={0.4} />
    </AbsoluteFill>
  );
};
