import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Scale} from '../art/Scale';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {Clip3D, doiKhung, LCD3D, neo, shot3D, XY} from '../ba_d';
import {CheckCircle} from '../ui/common';
import {IconBarcode, IconFlagVN, IconShield, IconWeight} from '../ui/Icons';
import {StepCard} from '../ui/Overlay';
import {ClipBg, DarkBg, Grid, Leader, Ping, Sfx, Sparks, Vignette} from './shared';

/* bình: rộng 380, đứng trên cân, đáy ở y = 1440 */
const CW = 380;
const K = CW / 200;
const LEFT = 60;
const DAY = 1440;
const TOP = DAY - 376 * K;
const P = (ux: number, uy: number) => ({x: LEFT + ux * K, y: TOP + (uy + 40) * K});

/* thẻ thông số bên phải */
const CARD_X = 482;
const CARD_W = 1040 - CARD_X;
const CARD_H = 124;
const CARD_TOP = [590, 728, 866, 1004];

const SpecCard: React.FC<{
  i: number;
  at: number;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  sub: string;
  subAt: number;
  accent: string;
  f: number;
  done?: boolean;
}> = ({i, at, icon, iconBg, title, sub, subAt, accent, f, done}) => {
  if (f < at - 1) return null;
  const p = pop(f, at - 1, 13, 190);
  const s = prog(f, subAt, 12);
  const ok = pop(f, subAt + 6, 11, 220);
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD_X,
        top: CARD_TOP[i],
        width: CARD_W,
        height: CARD_H,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '0 20px 0 18px',
        background: 'rgba(22,22,22,0.94)',
        border: '2px solid #2f2f2f',
        borderLeft: `10px solid ${accent}`,
        borderRadius: 18,
        fontFamily: FONT,
        boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
        transform: `translateX(${(1 - p) * 140}px) scale(${0.9 + 0.1 * p})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          flexShrink: 0,
          borderRadius: 18,
          background: iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{color: '#fff', fontWeight: 900, fontSize: 33, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{title}</div>
        <div
          style={{
            marginTop: 6,
            color: accent === C.cam ? C.camSang : C.xanhSang,
            fontWeight: 700,
            fontSize: 27,
            whiteSpace: 'nowrap',
            opacity: s,
            transform: `translateX(${(1 - s) * 20}px)`,
          }}
        >
          {sub}
        </div>
      </div>
      {done !== false && f >= subAt + 6 && (
        <div style={{position: 'absolute', right: -14, top: -16, transform: `scale(${ok})`}}>
          <CheckCircle size={52} />
        </div>
      )}
    </div>
  );
};

/**
 * CẢNH 2 – GIỚI THIỆU SẢN PHẨM: vỏ bình đạt chuẩn, số seri, số kiểm định, đủ 12kg.
 */
export const Scene2Product: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fTieu = canh.cue('tiêu chuẩn', 1.9);
  const fSeri = canh.cue('số seri', 3.1);
  const fTruy = canh.cue('truy xuất', 3.9);
  const fKiem = canh.cue('số kiểm định', 5.0);
  const fDam = canh.cue('đảm bảo', 5.7);
  const fTrong = canh.cue('trọng lượng', 7.0);
  const fKg = canh.cue('12kg', 7.8);
  const fChuan = canh.cue('tiêu chuẩn', 9.0, 2);

  const vao = pop(f, 0, 14, 120);
  const bracket = pop(f, fTieu - 2, 12, 200);
  const glow = prog(f, fSeri - 2, 10) * (1 - 0.6 * prog(f, fKiem, 12));
  const tem = prog(f, fKiem - 2, 10);
  const kdGlow = prog(f, fKiem - 2, 8) * (1 - 0.7 * prog(f, fTrong, 12));
  const can = prog(f, fTrong - 4, Math.max(12, fKg - fTrong + 8));
  const kg = f < fTrong - 4 ? null : 12 * can;

  // bản 3D: bình xoay ra mặt trước (clip) xong trước chữ "tiêu chuẩn", sau đó giữ khung cuối + đẩy máy chậm
  const s3 = canh.clip ? null : shot3D('san_pham');
  const K3 = Math.max(30, fTieu - 6);
  const k3 = s3 ? doiKhung(f, [[0, 0], [K3, s3.soKhung - 1]], s3.soKhung) : 0;
  const day3 = s3 ? {s: 1 + prog(f, K3, canh.duration - K3, (t) => t) * 0.03, ox: 250, oy: 1150} : undefined;
  const N3 = (n: string): XY => neo(s3!, n, k3, day3);
  const giua = (a: XY, b: XY): XY => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});

  const plateR = s3 ? N3('seri_phai') : P(154, 95);
  const temR = s3 ? N3('dai_phai') : P(182, 183);
  const sc = s3 ? giua(N3('lcd_tp'), N3('lcd_dp')) : {x: LEFT + CW / 2 + 160, y: DAY + 92};
  const pSeri = s3 ? N3('seri_giua') : P(100, 95);
  const pKd = s3 ? N3('kd') : P(100, 14);
  const pDai = s3 ? N3('dai_giua') : P(100, 183);
  const pCan = s3 ? N3('lcd') : {x: LEFT + CW / 2, y: sc.y};
  const hop = s3
    ? {left: N3('trai').x - 34, top: N3('dinh').y - 30, width: N3('phai').x - N3('trai').x + 68, height: N3('lcd_tt').y - 12 - (N3('dinh').y - 30)}
    : {left: LEFT - 30, top: P(0, 0).y - 22, width: CW + 60, height: DAY - P(0, 0).y + 40};
  const flash = can >= 1 ? 1 - prog(f, fKg + 8, 30) : 0;

  return (
    <AbsoluteFill>
      {canh.clip ? (
        <ClipBg src={canh.clip} />
      ) : s3 ? (
        <>
          <Clip3D shot={s3} k={k3} day={day3} />
          <Sparks n={14} seed={5} opacity={0.3} />
          <LCD3D tt={N3('lcd_tt')} tp={N3('lcd_tp')} dt={N3('lcd_dt')} dp={N3('lcd_dp')} kg={kg} ok={can >= 1 ? true : undefined} flash={flash} />
        </>
      ) : (
        <>
          <DarkBg glow="rgba(255,107,0,0.32)" x={25} y={58} />
          <Grid opacity={0.06} />
          <Sparks n={18} seed={5} opacity={0.4} />
          {/* bục trưng bày */}
          <div
            style={{
              position: 'absolute',
              left: LEFT - 70,
              top: DAY + 60,
              width: CW + 140,
              height: 90,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at 50% 40%, rgba(255,140,60,0.5), rgba(255,107,0,0) 70%)',
            }}
          />
          <div style={{position: 'absolute', left: LEFT, top: TOP + (1 - vao) * 900}}>
            <Cylinder width={CW} glow={glow} tem={tem} kiemDinh kdGlow={kdGlow} />
          </div>
          <div style={{position: 'absolute', left: LEFT - 30, top: DAY + (1 - vao) * 900}}>
            <Scale width={CW + 60} kg={kg} ok={can >= 1 ? true : undefined} flash={flash} />
          </div>
        </>
      )}

      {/* khung "đạt tiêu chuẩn" quanh bình */}
      {f >= fTieu - 2 && (
        <div
          style={{
            position: 'absolute',
            ...hop,
            transform: `scale(${interpolate(bracket, [0, 1], [1.25, 1])})`,
            opacity: Math.min(1, bracket * 1.5) * (1 - 0.55 * prog(f, fSeri, 12)),
          }}
        >
          {[
            {left: 0, top: 0, r: 0},
            {right: 0, top: 0, r: 90},
            {right: 0, bottom: 0, r: 180},
            {left: 0, bottom: 0, r: 270},
          ].map((c, i) => (
            <svg key={i} width={64} height={64} viewBox="0 0 64 64" style={{position: 'absolute', ...c, transform: `rotate(${c.r}deg)`}}>
              <path d="M6 58 V6 H58" stroke={C.cam} strokeWidth={10} fill="none" strokeLinecap="round" />
            </svg>
          ))}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: -30,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: '#fff',
                color: C.chuToi,
                borderRadius: 999,
                padding: '4px 20px 4px 8px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 30,
                boxShadow: '0 8px 18px rgba(0,0,0,0.45)',
              }}
            >
              <IconFlagVN size={48} />
              ĐẠT CHUẨN VN
            </div>
          </div>
        </div>
      )}

      {/* đường chỉ dẫn */}
      <Leader x1={CARD_X + 6} y1={CARD_TOP[1] + CARD_H / 2} x2={plateR.x} y2={plateR.y} p={prog(f, fSeri + 4, 10)} />
      <Leader x1={CARD_X + 6} y1={CARD_TOP[2] + CARD_H / 2} x2={temR.x} y2={temR.y} p={prog(f, fKiem + 4, 10)} color={C.xanhSang} />
      <Leader x1={CARD_X + 6} y1={CARD_TOP[3] + CARD_H / 2} x2={sc.x} y2={sc.y} p={prog(f, fTrong + 4, 10)} />
      <Ping x={pSeri.x} y={pSeri.y} at={fSeri + 2} color={C.cam} r={130} />
      <Ping x={pKd.x} y={pKd.y} at={fKiem + 2} r={110} />
      <Ping x={pDai.x} y={pDai.y} at={fKiem + 10} r={150} />
      <Ping x={pCan.x} y={pCan.y} at={fKg + 2} r={170} />

      <SpecCard
        i={0}
        f={f}
        at={fTieu}
        subAt={fTieu + 8}
        icon={<IconFlagVN size={70} />}
        iconBg="#fff"
        title="TIÊU CHUẨN VIỆT NAM"
        sub="Vỏ bình sản xuất đạt chuẩn"
        accent={C.cam}
      />
      <SpecCard
        i={1}
        f={f}
        at={fSeri}
        subAt={fTruy}
        icon={<IconBarcode size={70} />}
        iconBg={C.cam}
        title="SỐ SERI RIÊNG"
        sub="Truy xuất nguồn gốc"
        accent={C.cam}
      />
      <SpecCard
        i={2}
        f={f}
        at={fKiem}
        subAt={fDam}
        icon={<IconShield size={74} color={C.xanhToi} />}
        iconBg={C.xanh}
        title="SỐ KIỂM ĐỊNH"
        sub="Đảm bảo an toàn"
        accent={C.xanh}
      />
      <SpecCard
        i={3}
        f={f}
        at={fTrong}
        subAt={fChuan - 4}
        icon={<IconWeight size={70} color={C.chuToi} text="12" />}
        iconBg="#FFC23D"
        title="ĐỦ 12 KG GAS"
        sub="Đúng tiêu chuẩn"
        accent={C.xanh}
      />

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={canh.duration + 60} />
      <Vignette strength={0.45} />

      <Sfx at={2} name="whoosh" volume={0.35} />
      <Sfx at={fTieu - 2} name="pop" volume={0.4} />
      <Sfx at={fSeri} name="pop" volume={0.4} />
      <Sfx at={fTruy + 2} name="tick" volume={0.35} />
      <Sfx at={fKiem} name="pop" volume={0.4} />
      <Sfx at={fDam + 2} name="ting" volume={0.35} />
      <Sfx at={fTrong} name="pop" volume={0.4} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={fTrong + 2 + i * 5} name="tick" volume={0.25} />
      ))}
      <Sfx at={fKg + 4} name="success" volume={0.4} />
    </AbsoluteFill>
  );
};
