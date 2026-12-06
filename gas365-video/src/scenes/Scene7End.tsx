import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Person} from '../art/Person';
import {C, FONT} from '../theme';
import {NOI_DUNG, type Canh} from '../timeline';
import {Logo} from '../ui/common';
import {IconMedal, IconPin, IconShield, IconTag} from '../ui/Icons';
import {ClipBg, Confetti, Pill, Sfx, Vignette} from './shared';
import {shot3D} from '../ba_d';

const binh3D = shot3D('ket');

const viHoa = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------------------------- CẢNH 7 – SẮP CÓ MẶT ---------------------------- */
export const Scene7End: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const th = NOI_DUNG.thuongHieu;
  const tieuDe = th.tieuDeKet || th.ten;
  // chữ dài (vd CỬA HÀNG GAS) thì thu nhỏ cho vừa ngang màn hình
  const coLogo = Math.min(150, Math.floor(960 / (tieuDe.length * 0.7 + 1.1)));
  const fSap = canh.cue('sắp có mặt', 1.6);
  const fXa = canh.cue('xã', 2.4);
  const camKet = th.camKet ?? ['AN TOÀN HƠN', 'CHUYÊN NGHIỆP HƠN', 'GIÁ TỐT HƠN'];
  const moc = [canh.cue('an toàn', 3.4), canh.cue('chuyên nghiệp', 4.3), canh.cue('giá tốt', 5.2)];

  const logo = pop(f, 2, 11, 160);
  const slogan = pop(f, 12, 13, 180);
  const sap = pop(f, fSap - 4, 13, 190);
  const xa = pop(f, fXa - 4, 9, 170);
  const tinh = pop(f, fXa + 8, 13, 190);
  const mai = pop(f, 16, 14, 120);
  const shine = prog(f, 20, 22);
  const shake = f >= fXa - 4 && f < fXa + 6 ? Math.sin((f - fXa + 4) * 3) * (10 - (f - fXa + 4)) : 0;

  const ICON = [
    <IconShield key="a" size={92} color={C.xanh} />,
    <IconMedal key="b" size={92} />,
    <IconTag key="c" size={86} color={C.cam} />,
  ];

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {canh.clip ? (
        <ClipBg src={canh.clip} />
      ) : (
        <>
          <AbsoluteFill style={{background: C.nen}} />
          <AbsoluteFill
            style={{
              background: `repeating-conic-gradient(from ${f * 0.25}deg at 50% 36%, rgba(255,107,0,0.16) 0deg 8deg, rgba(255,107,0,0) 8deg 16deg)`,
            }}
          />
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 34%, rgba(255,120,30,0.42) 0%, rgba(17,17,17,0) 48%)'}} />
          <Vignette strength={0.75} />
        </>
      )}
      <Confetti />

      {/* Logo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 240,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${interpolate(logo, [0, 1], [0.4, 1])})`,
          opacity: Math.min(1, logo * 2),
        }}
      >
        <div style={{position: 'relative', overflow: 'hidden', padding: '10px 20px'}}>
          <Logo size={coLogo} ten={tieuDe} style={{height: 150, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.6))'}} />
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
      <div style={{position: 'absolute', left: 0, right: 0, top: 462, display: 'flex', justifyContent: 'center', transform: `scale(${slogan})`}}>
        <Pill size={36} bg={C.xanh} style={{fontWeight: 900, letterSpacing: 1.5, padding: '8px 30px'}}>
          {th.slogan.toUpperCase()}
        </Pill>
      </div>

      {/* SẮP CÓ MẶT TẠI XÃ MẬU A */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 560,
          textAlign: 'center',
          color: '#fff',
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: 2,
          opacity: Math.min(1, sap * 2),
          transform: `translateY(${(1 - sap) * 30}px)`,
          WebkitTextStroke: '10px #111',
          paintOrder: 'stroke fill',
        }}
      >
        SẮP CÓ MẶT TẠI
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 632,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          transform: `translateX(${shake}px) scale(${interpolate(xa, [0, 1], [2.2, 1])})`,
          opacity: Math.min(1, xa * 2),
        }}
      >
        <IconPin size={92} style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))', transform: `translateY(${Math.sin(f * 0.18) * -8}px)`}} />
        <span
          style={{
            color: C.cam,
            fontWeight: 900,
            fontSize: 132,
            lineHeight: 1.05,
            whiteSpace: 'nowrap',
            WebkitTextStroke: '14px #fff',
            paintOrder: 'stroke fill',
            textShadow: '0 14px 30px rgba(0,0,0,0.6)',
          }}
        >
          {th.sapCoMatTai}
        </span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 808, display: 'flex', justifyContent: 'center', transform: `scale(${tinh})`}}>
        <Pill size={34} bg="rgba(20,20,20,0.92)" style={{border: '3px solid #3a3a3a'}}>
          {viHoa(th.tinh)}
        </Pill>
      </div>

      {/* 3 cam kết */}
      <div style={{position: 'absolute', left: 36, right: 36, top: 896, display: 'flex', gap: 18}}>
        {camKet.map((ck, i) => {
          const p = pop(f, moc[i] - 3, 12, 190);
          const [a, ...b] = ck.split(' ');
          const cuoi = b.pop() ?? '';
          const dau = [a, ...b].join(' ');
          return (
            <div
              key={ck}
              style={{
                flex: 1,
                height: 236,
                borderRadius: 24,
                background: '#fff',
                border: `6px solid ${i === 1 ? '#FFC23D' : i === 0 ? C.xanh : C.cam}`,
                boxShadow: '0 18px 36px rgba(0,0,0,0.5)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                transform: `translateY(${(1 - p) * 80}px) scale(${0.7 + 0.3 * p})`,
                opacity: Math.min(1, p * 2),
              }}
            >
              {ICON[i]}
              <div style={{color: C.chuToi, fontWeight: 900, fontSize: Math.min(40, 280 / (dau.length * 0.72)), lineHeight: 1.05, textAlign: 'center', whiteSpace: 'nowrap'}}>
                {dau}
              </div>
              <div style={{color: i === 0 ? C.xanh : C.cam, fontWeight: 900, fontSize: 40, lineHeight: 1}}>{cuoi}</div>
            </div>
          );
        })}
      </div>

      {/* Mai vẫy tay + bình gas (trang trí, mép dưới) */}
      {!canh.clip && (
        <>
          <div style={{position: 'absolute', left: 10, top: 1470 + (1 - mai) * 300}}>
            <Person width={300} armR={150 + Math.sin(f * 0.35) * 16} elbowR={20} armL={8} smile="cuoi" blink={f % 100 > 94 ? 1 : 0} />
          </div>
          {binh3D ? (
            <Img
              src={staticFile(binh3D.tep)}
              style={{
                position: 'absolute',
                left: 772,
                top: 1452 + (1 - mai) * 300,
                width: 286,
                filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.55))',
              }}
            />
          ) : (
            <div style={{position: 'absolute', left: 790, top: 1500 + (1 - mai) * 300}}>
              <Cylinder width={250} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={f * 0.014} />
            </div>
          )}
        </>
      )}

      <Sfx at={2} name="success" volume={0.4} />
      <Sfx at={12} name="pop" volume={0.3} />
      <Sfx at={fSap - 4} name="whoosh" volume={0.3} />
      <Sfx at={fXa - 4} name="stamp" volume={0.5} />
      {moc.map((m, i) => (
        <Sfx key={i} at={m - 3} name="pop" volume={0.45} />
      ))}
      <Sfx at={canh.voiceEnd - 10} name="chuong" volume={0.4} />
      <Sfx at={canh.voiceEnd + 34} name="chuong" volume={0.3} />
    </AbsoluteFill>
  );
};
