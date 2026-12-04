import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {CheckCircle} from '../ui/common';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Pill, Sfx, Shot, Vignette} from './shared';

/* ---------------------------- nền nhà máy ---------------------------- */
const FactoryBg: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="fw" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2128" />
        <stop offset="1" stopColor="#14171B" />
      </linearGradient>
      <radialGradient id="tank" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#E7EAEE" />
        <stop offset="0.6" stopColor="#A9B0B9" />
        <stop offset="1" stopColor="#6E7680" />
      </radialGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD89A" stopOpacity={0.28} />
        <stop offset="1" stopColor="#FFD89A" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#fw)" />
    {new Array(10).fill(0).map((_, i) => (
      <rect key={i} x={i * 120} y={0} width={2} height={1300} fill="#000" opacity={0.25} />
    ))}
    {/* cửa sổ cao */}
    {[90, 330, 570, 810].map((x) => (
      <g key={x}>
        <rect x={x} y={250} width={180} height={230} fill="#1D2B3E" />
        <rect x={x} y={250} width={180} height={230} fill="none" stroke="#2C3440" strokeWidth={10} />
        <path d={`M${x + 90} 250 V480 M${x} 365 H${x + 180}`} stroke="#2C3440" strokeWidth={6} />
      </g>
    ))}
    {/* bồn cầu LPG */}
    <rect x={120} y={860} width={22} height={380} fill="#4B525C" />
    <rect x={330} y={860} width={22} height={380} fill="#4B525C" />
    <circle cx={236} cy={770} r={250} fill="url(#tank)" />
    <rect x={-20} y={760} width={520} height={16} fill="#8F97A1" opacity={0.6} />
    <text x={236} y={720} fontFamily={FONT} fontWeight={900} fontSize={64} fill="#5B636D" textAnchor="middle">
      LPG
    </text>
    {/* ống dẫn */}
    <rect x={0} y={560} width={1080} height={34} fill="#59616B" />
    <rect x={0} y={612} width={1080} height={22} fill="#454C55" />
    {[200, 520, 840].map((x) => (
      <g key={x}>
        <rect x={x} y={556} width={26} height={42} fill={C.cam} />
        <rect x={x + 60} y={608} width={18} height={30} fill={C.xanh} />
      </g>
    ))}
    {/* đèn trần */}
    {[300, 800].map((x) => (
      <g key={x}>
        <path d={`M${x - 220} 1300 L${x - 40} 180 L${x + 40} 180 L${x + 220} 1300 Z`} fill="url(#cone)" />
        <path d={`M${x - 50} 180 L${x + 50} 180 L${x + 30} 150 L${x - 30} 150 Z`} fill="#2C3138" />
        <rect x={x - 46} y={178} width={92} height={8} fill="#FFE7B5" />
      </g>
    ))}
    {/* sàn */}
    <rect x={0} y={1290} width={1080} height={630} fill="#121417" />
    <rect x={0} y={1290} width={1080} height={26} fill="#1E2227" />
    {new Array(16).fill(0).map((_, i) => (
      <path key={i} d={`M${-200 + i * 100} 1316 L${-600 + i * 160} 1920`} stroke="#1B1E23" strokeWidth={3} />
    ))}
  </svg>
);

/* ---------------------------- băng chuyền + trạm nạp ---------------------------- */
const Conveyor: React.FC<{offset: number}> = ({offset}) => (
  <svg width={1080} height={300} viewBox="0 0 1080 300" style={{position: 'absolute', left: 0, top: BELT_Y - 4}}>
    <rect x={0} y={6} width={1080} height={40} rx={6} fill="#2B3038" />
    <rect x={0} y={6} width={1080} height={8} fill="#3C424B" />
    {new Array(30).fill(0).map((_, i) => {
      const x = ((i * 44 + offset) % 1320 + 1320) % 1320 - 120;
      return <rect key={i} x={x} y={16} width={6} height={28} fill="#1E2227" />;
    })}
    {new Array(13).fill(0).map((_, i) => (
      <circle key={i} cx={i * 90 + 20} cy={60} r={14} fill="#4B525C" stroke="#2B3038" strokeWidth={4} />
    ))}
    {[80, 520, 960].map((x) => (
      <rect key={x} x={x} y={70} width={26} height={200} fill="#2B3038" />
    ))}
  </svg>
);

const FillingStation: React.FC<{nozzle: number; kg: number; active: number; f: number}> = ({nozzle, kg, active, f}) => {
  const tipY = interpolate(nozzle, [0, 1], [740, CYL_TOP + 62 * (CYL_W / 200) - 22]);
  const needle = interpolate(kg, [0, 12], [-120, 120]);
  return (
    <svg width={1080} height={1300} viewBox="0 0 1080 1300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {/* khung */}
      <rect x={350} y={630} width={30} height={BELT_Y - 630} fill="#59616B" />
      <rect x={700} y={630} width={30} height={BELT_Y - 630} fill="#59616B" />
      <rect x={330} y={620} width={420} height={74} rx={8} fill="#2B3038" />
      <rect x={330} y={620} width={420} height={10} fill={C.cam} />
      <text x={540} y={670} fontFamily={FONT} fontWeight={800} fontSize={31} fill="#fff" textAnchor="middle" letterSpacing={2}>
        TRẠM NẠP GAS
      </text>
      {/* piston + vòi nạp */}
      <rect x={528} y={694} width={24} height={Math.max(0, tipY - 694)} fill="#9AA3AD" />
      <rect x={510} y={tipY - 40} width={60} height={46} rx={8} fill="#3C424B" />
      <rect x={526} y={tipY + 4} width={28} height={16} rx={4} fill={C.dong} />
      <circle cx={540} cy={tipY - 18} r={7} fill={active > 0.5 ? C.xanhSang : '#E53935'} />
      {/* màn hình cân + đồng hồ */}
      <g transform="translate(736 760)">
        <rect x={0} y={0} width={230} height={250} rx={14} fill="#20252C" stroke="#3C424B" strokeWidth={4} />
        <circle cx={115} cy={92} r={66} fill="#F3F1EA" />
        <path d="M60 130 A66 66 0 1 1 170 130" stroke="#ddd" strokeWidth={0} fill="none" />
        {new Array(9).fill(0).map((_, i) => {
          const a = ((-120 + i * 30) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={115 + Math.sin(a) * 52}
              y1={92 - Math.cos(a) * 52}
              x2={115 + Math.sin(a) * 62}
              y2={92 - Math.cos(a) * 62}
              stroke={i > 6 ? '#E53935' : '#333'}
              strokeWidth={4}
            />
          );
        })}
        <g transform={`rotate(${needle + Math.sin(f * 0.9) * active * 1.5} 115 92)`}>
          <path d="M112 92 L115 40 L118 92 Z" fill="#E53935" />
        </g>
        <circle cx={115} cy={92} r={8} fill="#333" />
        <rect x={20} y={178} width={190} height={54} rx={8} fill="#0B0F0C" />
        <text x={115} y={218} fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.xanhSang} textAnchor="middle">
          {kg.toFixed(1)} KG
        </text>
      </g>
    </svg>
  );
};

const BELT_Y = 1250;
const CYL_W = 240;
const CYL_TOP = BELT_Y - 451 * (CYL_W / 240) + 4;

/* ---------------------------- phiếu kiểm định ---------------------------- */
const Checklist: React.FC<{start: number; f: number}> = ({start, f}) => {
  const p = pop(f, start, 13, 170);
  const items = ['Áp suất', 'Van an toàn', 'Vỏ bình'];
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        top: 700,
        width: 330,
        padding: '20px 24px 24px',
        background: '#fff',
        borderRadius: 18,
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        fontFamily: FONT,
        transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
        transformOrigin: '100% 0%',
        opacity: Math.min(1, p * 2),
      }}
    >
      <Pill size={24} bg={C.xanh}>
        KIỂM ĐỊNH
      </Pill>
      {items.map((it, i) => {
        const t = pop(f, start + 10 + i * 7, 11, 260);
        return (
          <div key={it} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 16}}>
            <div style={{width: 44, height: 44, borderRadius: 10, border: '4px solid #ccc', position: 'relative'}}>
              {f >= start + 10 + i * 7 && (
                <svg width={52} height={52} viewBox="0 0 52 52" style={{position: 'absolute', left: -6, top: -10, transform: `scale(${t})`}}>
                  <path d="M8 26 L20 38 L46 8" stroke={C.xanh} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span style={{fontWeight: 800, fontSize: 32, color: C.chuToi}}>{it}</span>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------- nền kho ---------------------------- */
const KE_Y = [650, 1010, 1370];
const KE_X = new Array(13).fill(0).map((_, i) => 80 + i * 200);
const serialOf = (r: number, i: number) => `365-2408-${String(1240 + r * 13 + i).padStart(4, '0')}`;

const Warehouse: React.FC<{pan: number; tagStart: number; target: {r: number; i: number}; hl: number; f: number}> = ({
  pan,
  tagStart,
  target,
  hl,
  f,
}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A1E24 0%,#15181C 70%,#101215 100%)'}} />
    <div style={{position: 'absolute', left: pan, top: 0, width: 2800, height: 1920}}>
      {/* cột kệ */}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <div key={k} style={{position: 'absolute', left: k * 420 - 10, top: 300, width: 26, height: 1200, background: '#C95200'}} />
      ))}
      {KE_Y.map((y, r) => (
        <React.Fragment key={y}>
          <div style={{position: 'absolute', left: -20, top: y, width: 2700, height: 30, background: C.cam, boxShadow: '0 8px 0 #8A3A00'}} />
          {KE_X.map((x, i) => {
            const screenX = x + pan;
            const t0 = tagStart + Math.max(0, (screenX + 100) / 1080) * 22 + r * 5;
            const tp = pop(f, t0, 12, 220);
            const isT = target.r === r && target.i === i;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: x, top: y - 290}}>
                  <Cylinder width={150} serial={serialOf(r, i)} label glow={isT ? hl : 0} />
                </div>
                {f >= t0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: x - 10,
                      top: y + 38,
                      width: 176,
                      padding: '5px 0',
                      whiteSpace: 'nowrap',
                      background: isT && hl > 0 ? C.cam : '#F4F1EA',
                      color: isT && hl > 0 ? '#fff' : '#222',
                      borderRadius: 8,
                      fontFamily: FONT,
                      fontWeight: 800,
                      fontSize: 18,
                      textAlign: 'center',
                      transform: `scale(${tp})`,
                      transformOrigin: '50% 0%',
                      boxShadow: '0 6px 12px rgba(0,0,0,0.4)',
                    }}
                  >
                    {serialOf(r, i)}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  </AbsoluteFill>
);

const TraceCard: React.FC<{start: number; f: number; serial: string}> = ({start, f, serial}) => {
  const p = pop(f, start, 13, 170);
  if (f < start) return null;
  const rows: [string, string, boolean][] = [
    ['Số seri', serial, false],
    ['Nạp gas', 'Tại nhà máy', true],
    ['Kiểm định', 'Đạt', true],
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 380,
        padding: '22px 30px 24px',
        background: 'rgba(17,17,17,0.94)',
        border: `3px solid ${C.xanh}`,
        borderRadius: 22,
        fontFamily: FONT,
        color: '#fff',
        transform: `translateY(${(1 - p) * -40}px) scale(${0.9 + 0.1 * p})`,
        opacity: Math.min(1, p * 2),
        boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontWeight: 900, fontSize: 38, color: C.xanhSang}}>
        <svg width={44} height={44} viewBox="0 0 44 44">
          <circle cx={18} cy={18} r={13} stroke={C.xanhSang} strokeWidth={6} fill="none" />
          <path d="M28 28 L40 40" stroke={C.xanhSang} strokeWidth={7} strokeLinecap="round" />
        </svg>
        TRUY XUẤT NGUỒN GỐC
      </div>
      {rows.map(([k, v, ok], i) => {
        const t = prog(f, start + 8 + i * 6, 10);
        return (
          <div
            key={k}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 14,
              fontSize: 33,
              opacity: t,
              transform: `translateX(${(1 - t) * 30}px)`,
              borderTop: i === 0 ? 'none' : '2px solid #2a2a2a',
              paddingTop: i === 0 ? 0 : 12,
            }}
          >
            <span style={{color: '#BFC4CA', fontWeight: 600}}>{k}</span>
            <span style={{fontWeight: 800, color: i === 0 ? C.cam : '#fff', display: 'flex', alignItems: 'center', gap: 10}}>
              {v}
              {ok && <CheckCircle size={36} />}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------- CẢNH 2 ---------------------------- */
export const Scene2Factory: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fNap = canh.cue('nạp', 2.2);
  const fKiem = canh.cue('kiểm định', 2.7);
  const fMoi = canh.cue('mỗi bình', 5.4);
  const fSeri = canh.cue('số seri', 6.0);
  const fTruy = canh.cue('truy xuất', 6.9);
  const serial = NOI_SERIAL;

  // ---- shot 1: băng chuyền + trạm nạp
  const belt = interpolate(prog(f, 0, 40), [0, 1], [-660, 0]) + interpolate(prog(f, fKiem + 50, 60, EASE_IO), [0, 1], [0, 150]);
  const nozzle = prog(f, fNap - 14, 12) * (1 - prog(f, fKiem - 6, 10));
  const kg = 12 * prog(f, fNap, Math.max(20, fKiem - fNap - 4));
  const scanP = prog(f, fKiem, 22);
  const tem = prog(f, fKiem + 26, 8);
  const stamp = pop(f, fKiem + 26, 10, 200);

  // ---- shot 2: kho + seri
  const s2 = fMoi - 8;
  const pan = interpolate(f, [s2, canh.duration], [-60, -820], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const panAt = (fr: number) => interpolate(fr, [s2, canh.duration], [-60, -820], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // chọn bình giữa màn hình ở hàng giữa lúc nói "truy xuất"
  const pT = panAt(fTruy);
  const iT = KE_X.reduce((best, x, i) => (Math.abs(x + 75 + pT - 540) < Math.abs(KE_X[best] + 75 + pT - 540) ? i : best), 0);
  const target = {r: 1, i: iT};
  const hl = prog(f, fTruy - 4, 10);

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={fKiem - 4} />
        {f >= fKiem && f < s2 && <Checklist start={fKiem + 4} f={f} />}
        <TraceCard start={fTruy} f={f} serial={serialOf(1, iT)} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <Shot from={0} to={s2} first name="trạm nạp">
        <Camera scale={1 + prog(f, 0, s2) * 0.07} oy={1000}>
          <Camera blur={4}>
            <FactoryBg />
          </Camera>
          {[-3, -2, -1, 0, 1, 2].map((k) => (
            <div key={k} style={{position: 'absolute', left: 540 - CYL_W / 2 + k * 340 + belt, top: CYL_TOP}}>
              <Cylinder width={CYL_W} serial={k === 0 ? serial : `365-2408-${1250 + k}`} tem={k === 0 ? tem : k > 0 ? 1 : 0} />
            </div>
          ))}
          {/* tia quét kiểm định */}
          {scanP > 0 && scanP < 1 && (
            <div
              style={{
                position: 'absolute',
                left: 390 + belt,
                width: 300,
                top: interpolate(scanP, [0, 1], [CYL_TOP + 20, BELT_Y - 10]),
                height: 14,
                borderRadius: 7,
                background: C.xanhSang,
                boxShadow: `0 0 30px 10px ${C.xanh}`,
              }}
            />
          )}
          <Conveyor offset={belt} />
          <FillingStation nozzle={nozzle} kg={kg} active={prog(f, fNap, 4) * (1 - prog(f, fKiem - 6, 4))} f={f} />
          {/* tia gas khi nạp */}
          {f > fNap && f < fKiem - 6 && (
            <div
              style={{
                position: 'absolute',
                left: 520,
                top: CYL_TOP + 40,
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'rgba(200,230,255,0.4)',
                filter: 'blur(8px)',
                transform: `scale(${1 + Math.sin(f * 0.8) * 0.3})`,
              }}
            />
          )}
          {/* tiền cảnh mờ (chiều sâu) */}
          <div style={{position: 'absolute', left: -150, top: 1430, filter: 'blur(12px) brightness(0.55)'}}>
            <Cylinder width={430} serial="" />
          </div>
          <div style={{position: 'absolute', left: 800, top: 1500, filter: 'blur(14px) brightness(0.5)'}}>
            <Cylinder width={400} serial="" />
          </div>
          {stamp > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 465 + belt,
                top: CYL_TOP + 250,
                transform: `scale(${interpolate(stamp, [0, 1], [2.2, 1])}) rotate(-12deg)`,
                opacity: Math.min(1, stamp * 1.5),
                border: `7px solid ${C.xanhSang}`,
                color: C.xanhSang,
                background: 'rgba(0,40,25,0.85)',
                borderRadius: 14,
                padding: '4px 18px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 46,
                letterSpacing: 3,
              }}
            >
              ĐẠT
            </div>
          )}
        </Camera>
        {f >= fKiem && <Checklist start={fKiem + 4} f={f} />}
        <Vignette />
      </Shot>

      <Shot from={s2} name="kho">
        <Warehouse pan={pan} tagStart={fSeri - 2} target={target} hl={hl} f={f} />
        {/* làm tối các bình khác khi truy xuất */}
        {hl > 0 && (
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle 260px at ${KE_X[iT] + 75 + pan}px ${KE_Y[1] - 150}px, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,${0.62 * hl}) 100%)`,
            }}
          />
        )}
        <TraceCard start={fTruy + 2} f={f} serial={serialOf(1, iT)} />
        <Vignette />
      </Shot>

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={8} ra={fKiem - 2} />

      <Ambience name="nha_may" dur={canh.duration + 6} volume={0.3} />
      <Sfx at={8} name="pop" volume={0.3} />
      <Sfx at={fMoi - 10} name="whoosh" volume={0.3} />
      <Sfx at={fNap - 12} name="click" volume={0.35} />
      <Sfx at={fNap} name="hiss" volume={0.35} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={fKiem + 14 + i * 7} name="tick" volume={0.4} />
      ))}
      <Sfx at={fKiem + 26} name="stamp" volume={0.55} />
      <Sfx at={fSeri} name="pop" volume={0.3} />
      <Sfx at={fTruy} name="ting" volume={0.4} />
    </AbsoluteFill>
  );
};

const NOI_SERIAL = '365-2408-1256';
