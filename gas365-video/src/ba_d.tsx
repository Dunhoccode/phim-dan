import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {NOI_DUNG} from './timeline';
import taiNguyen from './tai_nguyen.json';

/**
 * Cảnh 3D render bằng Blender (blender/canh_3d.py -> public/3d[/<bản>]/<ten>.mp4|jpg|png + <ten>.json).
 * Clip chỉ chứa đoạn có chuyển động; mỗi cảnh tự "đổi khung" theo mốc giọng đọc và giữ khung cuối,
 * nên sửa lời thoại không cần render 3D lại. Không có file 3D (hoặc "dung3D": false) -> cảnh dùng hình vẽ 2D.
 */
export type Shot3D = {
  ten: string;
  loai: 'video' | 'anh';
  tep: string;
  soKhung: number;
  rong: number;
  cao: number;
  /** điểm neo: tên -> toạ độ màn hình [x, y] theo từng khung của clip */
  neo: Record<string, [number, number][]>;
};
export type XY = {x: number; y: number};

const DS = ((taiNguyen as unknown as {ba_d?: Record<string, Shot3D>}).ba_d ?? {}) as Record<string, Shot3D>;
export const DUNG_3D = (NOI_DUNG as {dung3D?: boolean}).dung3D !== false;
export const shot3D = (ten: string): Shot3D | null => (DUNG_3D ? DS[ten] ?? null : null);

/** khung của cảnh -> khung của clip: nội suy qua các mốc [khungCảnh, khungClip], ngoài khoảng thì giữ nguyên đầu/cuối */
export const doiKhung = (f: number, moc: [number, number][], soKhung: number): number => {
  const m: [number, number][] = [];
  for (const [a, b] of moc) {
    const truoc = m[m.length - 1];
    m.push([truoc ? Math.max(a, truoc[0] + 1) : a, b]);
  }
  let k = m[m.length - 1][1];
  if (f <= m[0][0]) k = m[0][1];
  else {
    for (let i = 0; i < m.length - 1; i++) {
      if (f < m[i + 1][0]) {
        k = m[i][1] + ((m[i + 1][1] - m[i][1]) * (f - m[i][0])) / (m[i + 1][0] - m[i][0]);
        break;
      }
    }
  }
  return Math.max(0, Math.min(soKhung - 1, Math.round(k)));
};

/** đẩy máy chậm (phóng to quanh điểm o) – áp cho cả hình lẫn điểm neo */
export type Day = {s: number; ox: number; oy: number};
export const quaDay = (p: XY, d?: Day): XY => (d ? {x: d.ox + (p.x - d.ox) * d.s, y: d.oy + (p.y - d.oy) * d.s} : p);

export const neo = (s: Shot3D, ten: string, k = 0, d?: Day): XY => {
  const a = s.neo[ten];
  if (!a) return {x: s.rong / 2, y: s.cao / 2};
  const p = a[Math.max(0, Math.min(a.length - 1, Math.round(k)))];
  return quaDay({x: p[0], y: p[1]}, d);
};

/** hình nền 3D của cảnh (video giữ ở khung k, hoặc ảnh tĩnh) */
export const Clip3D: React.FC<{shot: Shot3D; k?: number; day?: Day}> = ({shot, k = 0, day}) => (
  <AbsoluteFill style={day ? {transformOrigin: `${day.ox}px ${day.oy}px`, transform: `scale(${day.s})`} : undefined}>
    {shot.loai === 'video' ? (
      <Freeze frame={k}>
        <OffthreadVideo src={staticFile(shot.tep)} muted style={{width: '100%', height: '100%'}} />
      </Freeze>
    ) : (
      <Img src={staticFile(shot.tep)} style={{width: '100%', height: '100%'}} />
    )}
  </AbsoluteFill>
);

/** số hiện trên màn hình cân 3D (4 góc màn hình lấy từ điểm neo) */
export const LCD3D: React.FC<{tt: XY; tp: XY; dt: XY; dp: XY; kg: number | null; ok?: boolean; flash?: number}> = ({
  tt,
  tp,
  dt,
  dp,
  kg,
  ok,
  flash = 0,
}) => {
  const x0 = Math.min(tt.x, dt.x);
  const x1 = Math.max(tp.x, dp.x);
  const y0 = Math.min(tt.y, tp.y);
  const y1 = Math.max(dt.y, dp.y);
  const w = x1 - x0;
  const h = y1 - y0;
  const mau = ok === true ? C.xanhSang : ok === false ? '#FF5A4E' : '#BFEBD6';
  const nen = ok === false ? 'rgba(255,60,50,' : 'rgba(43,212,147,';
  return (
    <div
      style={{
        position: 'absolute',
        left: x0,
        top: y0,
        width: w,
        height: h,
        borderRadius: h * 0.1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `${nen}${0.07 + 0.12 * flash})`,
        boxShadow: flash > 0 ? `0 0 ${h * 0.6 * flash}px ${nen}0.8)` : undefined,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: Math.min(h * 0.7, w * 0.19),
        letterSpacing: 1,
        fontVariantNumeric: 'tabular-nums',
        color: mau,
        textShadow: `0 0 ${h * 0.22}px ${mau}`,
        whiteSpace: 'nowrap',
      }}
    >
      {kg === null ? '--.- KG' : `${kg.toFixed(1)} KG`}
    </div>
  );
};

/** khung sáng quanh tấm số seri (4 góc) + vệt quét */
export const KhungSang: React.FC<{goc: XY[]; p: number; quet?: number; mau?: string}> = ({goc, p, quet = -1, mau = C.cam}) => {
  if (p <= 0.01) return null;
  const x0 = Math.min(...goc.map((g) => g.x)) - 12;
  const x1 = Math.max(...goc.map((g) => g.x)) + 12;
  const y0 = Math.min(...goc.map((g) => g.y)) - 10;
  const y1 = Math.max(...goc.map((g) => g.y)) + 10;
  return (
    <div
      style={{
        position: 'absolute',
        left: x0,
        top: y0,
        width: x1 - x0,
        height: y1 - y0,
        borderRadius: 14,
        border: `5px solid ${mau}`,
        boxShadow: `0 0 ${30 * p}px ${mau}, inset 0 0 ${18 * p}px rgba(255,107,0,0.45)`,
        opacity: p,
        overflow: 'hidden',
      }}
    >
      {quet >= 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${quet * 120 - 20}%`,
            width: '22%',
            background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,230,200,0.75), rgba(255,255,255,0))',
          }}
        />
      )}
    </div>
  );
};
