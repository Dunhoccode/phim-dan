import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, pop, prog} from '../anim';
import {C, FONT} from '../theme';
import {CANH, Tu} from '../timeline';
import {ChuHieu, Flame, TextArrow} from './common';

/* ------------------------------------------------------------------ */
/*  Thanh trên: chip thương hiệu + BƯỚC x/n + đồng hồ ĐỘ AN TOÀN       */
/* ------------------------------------------------------------------ */
export type MocAnToan = {f: number; v: number};

export const TopBar: React.FC<{moc: MocAnToan[]; hienTu: number; anTu: number; buocTheoKhung: (f: number) => string}> = ({
  moc,
  hienTu,
  anTu,
  buocTheoKhung,
}) => {
  const f = useCurrentFrame();
  const vao = prog(f, hienTu, 14);
  const ra = prog(f, anTu - 8, 10);
  const hien = vao * (1 - ra);
  if (hien <= 0) return null;

  // giá trị độ an toàn (đếm tăng mượt)
  let v = 0;
  let tang = false;
  let bump = 0;
  for (let i = 0; i < moc.length; i++) {
    const m = moc[i];
    const truoc = i === 0 ? 0 : moc[i - 1].v;
    if (f >= m.f) {
      const t = prog(f, m.f, 16);
      v = truoc + (m.v - truoc) * t;
      tang = f - m.f < 30;
      bump = Math.sin(prog(f, m.f, 14) * Math.PI);
    }
  }
  const pct = Math.round(v);
  const mau = pct >= 100 ? C.xanhSang : pct >= 50 ? '#FFB020' : C.cam;
  const buoc = buocTheoKhung(f);

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: hien}}>
      <div style={{position: 'absolute', left: 56, top: 214, transform: `translateX(${(1 - vao) * -40}px)`}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(17,17,17,0.92)',
            borderBottom: `6px solid ${C.cam}`,
            borderRadius: 10,
            padding: '8px 18px 6px 12px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 40,
            boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
          }}
        >
          <Flame size={34} />
          <span style={{whiteSpace: 'nowrap'}}>
            <ChuHieu mauDau="#fff" />
          </span>
        </div>
        {buoc && (
          <div
            style={{
              marginTop: 12,
              display: 'inline-block',
              background: 'rgba(28,28,28,0.92)',
              border: '2px solid #3a3a3a',
              borderRadius: 999,
              padding: '6px 18px',
              color: '#fff',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 25,
              letterSpacing: 1,
            }}
          >
            {buoc}
          </div>
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          right: 56,
          top: 214,
          width: 250,
          padding: '10px 18px 16px',
          background: 'rgba(17,17,17,0.92)',
          border: '2px solid #2c2c2c',
          borderRadius: 16,
          fontFamily: FONT,
          textAlign: 'center',
          transform: `translateX(${(1 - vao) * 40}px) scale(${1 + 0.06 * bump})`,
          boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{color: '#C9CDD3', fontWeight: 700, fontSize: 21, letterSpacing: 2}}>ĐỘ AN TOÀN</div>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 2}}>
          <span style={{color: mau, fontWeight: 900, fontSize: 60, lineHeight: 1.05}}>{pct}%</span>
          <svg width={26} height={22} viewBox="0 0 26 22" style={{opacity: tang ? 1 : 0.0}}>
            <path d="M13 0 L26 22 H0 Z" fill={C.xanhSang} />
          </svg>
        </div>
        <div style={{height: 9, background: '#333', borderRadius: 9, marginTop: 6, overflow: 'hidden'}}>
          <div style={{width: `${v}%`, height: '100%', background: mau, borderRadius: 9}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/*  Thẻ trắng "BƯỚC x: TIÊU ĐỀ"                                        */
/* ------------------------------------------------------------------ */
export const StepCard: React.FC<{text: string; vao: number; ra: number; top?: number}> = ({text, vao, ra, top = 400}) => {
  const f = useCurrentFrame();
  const [nhan, ...con] = text.split(':');
  const tieuDe = con.length ? con.join(':').trim() : nhan;
  const coNhan = con.length > 0;
  const p = pop(f, vao, 14, 160);
  const out = prog(f, ra, 12);
  if (f < vao || out >= 1) return null;
  const dai = tieuDe.length > 14;
  const size = dai ? 54 : 70;
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top,
        maxWidth: 940,
        transform: `translateX(${(1 - p) * -120 - out * 80}px) rotate(${(1 - p) * -3}deg)`,
        opacity: Math.min(1, p * 2) * (1 - out),
        background: '#fff',
        borderRadius: 14,
        padding: '18px 34px 22px 34px',
        borderLeft: `12px solid ${C.cam}`,
        boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
        fontFamily: FONT,
      }}
    >
      {coNhan && (
        <div
          style={{
            display: 'inline-block',
            background: C.cam,
            color: '#fff',
            fontWeight: 800,
            fontSize: 30,
            padding: '4px 16px',
            borderRadius: 999,
            letterSpacing: 1,
            marginBottom: 8,
          }}
        >
          {nhan.trim()}
        </div>
      )}
      <div style={{color: C.chuToi, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: -0.5}}>
        <TextArrow text={tieuDe} size={size} color={C.cam} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Phụ đề chạy theo lời thoại                                          */
/* ------------------------------------------------------------------ */
type Cum = {words: Tu[]; start: number; end: number};

const TACH_SAU = /[,.!?;:…]["”']?$/;
const tachCum = (tu: Tu[]): Cum[] => {
  const ra: Cum[] = [];
  let cur: Tu[] = [];
  const dai = (ws: Tu[]) => ws.map((w) => w.text).join(' ').length;
  tu.forEach((w, i) => {
    if (cur.length && (cur.length >= 4 || dai([...cur, w]) > 19)) {
      ra.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
      cur = [];
    }
    cur.push(w);
    if (TACH_SAU.test(w.text) || i === tu.length - 1) {
      ra.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
      cur = [];
    }
  });
  // gộp cụm 1 chữ lẻ vào cụm trước nếu còn ngắn
  for (let i = ra.length - 1; i > 0; i--) {
    const a = ra[i - 1];
    const b = ra[i];
    if (b.words.length === 1 && dai([...a.words, ...b.words]) <= 22 && !TACH_SAU.test(a.words[a.words.length - 1].text)) {
      ra.splice(i - 1, 2, {words: [...a.words, ...b.words], start: a.start, end: b.end});
    }
  }
  return ra;
};

const TAT_CA_CUM: Cum[] = CANH.flatMap((c) =>
  tachCum(c.tu.map((w) => ({...w, start: w.start + c.from, end: w.end + c.from}))),
);

const MAU_CHU = {cam: C.cam, xanh: C.xanhSang} as const;

export const Captions: React.FC<{top?: number}> = ({top = 1150}) => {
  const f = useCurrentFrame();
  const i = TAT_CA_CUM.findIndex((c, k) => {
    const next = TAT_CA_CUM[k + 1];
    const het = next && next.start - c.end < 30 ? next.start - 1 : c.end + 14;
    return f >= c.start - 2 && f <= het;
  });
  if (i < 0) return null;
  const cum = TAT_CA_CUM[i];
  const p = pop(f, cum.start - 2, 13, 260);
  const text = cum.words.map((w) => w.text).join(' ');
  const size = Math.min(88, 960 / (text.length * 0.66));
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top,
        height: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -40,
          right: -40,
          top: -30,
          bottom: -30,
          background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0.35) 55%, rgba(0,0,0,0))',
          opacity: Math.min(1, p * 2),
        }}
      />
      <div
        style={{
          position: 'relative',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.18,
          textAlign: 'center',
          textTransform: 'uppercase',
          color: '#fff',
          WebkitTextStroke: `${Math.round(size * 0.15)}px #111`,
          paintOrder: 'stroke fill',
          textShadow: '0 8px 18px rgba(0,0,0,0.55)',
          transform: `scale(${interpolate(p, [0, 1], [0.82, 1])}) translateY(${(1 - p) * 14}px)`,
          opacity: Math.min(1, p * 2.2),
          letterSpacing: 0.5,
          textWrap: 'balance',
        } as React.CSSProperties}
      >
        {cum.words.map((w, k) => {
          const daNoi = f >= w.start - 1;
          return (
            <span key={k} style={{color: w.style ? MAU_CHU[w.style] : '#fff', opacity: daNoi ? 1 : 0.88}}>
              {k > 0 ? ' ' : ''}
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export {EASE};
