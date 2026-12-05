import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EASE_IO, pop, prog} from '../anim';
import {Cylinder} from '../art/Cylinder';
import {Kitchen} from '../art/Kitchen';
import {Scale} from '../art/Scale';
import {C, FONT} from '../theme';
import type {Canh} from '../timeline';
import {Clip3D, doiKhung, LCD3D, neo, shot3D} from '../ba_d';
import {CheckCircle} from '../ui/common';
import {IconLoupe, IconShield, XCircle} from '../ui/Icons';
import {StepCard} from '../ui/Overlay';
import {Ambience, Camera, ClipBg, Pill, Sfx, Shot, Vignette} from './shared';

/* cận cảnh cổ bình khi nhận (giống cảnh nhà máy) */
const CW = 760;
const K = CW / 200;
const LEFT = 160;
const TOP = 557;
const P = (ux: number, uy: number) => ({x: LEFT + ux * K, y: TOP + (uy + 40) * K});

/** Kính lúp phóng to một vùng của bình (anh: ảnh 3D toàn khung 1080x1920 thay cho hình vẽ) */
const Loupe: React.FC<{x: number; y: number; r: number; zoom: number; holo: number; anh?: string}> = ({x, y, r, zoom, holo, anh}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#2a1a14'}}>
      {anh ? (
        <Img src={staticFile(anh)} style={{position: 'absolute', left: -x * zoom + r, top: -y * zoom + r, width: 1080 * zoom, height: 1920 * zoom, maxWidth: 'none'}} />
      ) : (
        <div style={{position: 'absolute', left: (LEFT - x) * zoom + r, top: (TOP - y) * zoom + r}}>
          <Cylinder width={CW * zoom} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={holo} />
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.28), rgba(255,255,255,0) 45%)'}} />
    </div>
    <div style={{position: 'absolute', inset: -14, borderRadius: '50%', border: '16px solid #2B3038', boxShadow: '0 16px 30px rgba(0,0,0,0.55), inset 0 0 0 4px #5C636D'}} />
    <div
      style={{
        position: 'absolute',
        left: r * 1.62,
        top: r * 1.62,
        width: 64,
        height: 230,
        borderRadius: 30,
        background: `linear-gradient(90deg, ${C.camToi}, ${C.cam})`,
        transform: 'rotate(-45deg)',
        transformOrigin: '32px 0',
        boxShadow: '0 12px 24px rgba(0,0,0,0.5)',
      }}
    />
  </div>
);

const CheckTag: React.FC<{text: string; p: number; ok: number; style: React.CSSProperties}> = ({text, p, ok, style}) => (
  <div
    style={{
      position: 'absolute',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 26px 10px 12px',
      borderRadius: 999,
      border: '4px solid #fff',
      background: ok > 0.5 ? C.xanh : 'rgba(20,20,20,0.92)',
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 40,
      whiteSpace: 'nowrap',
      boxShadow: '0 10px 24px rgba(0,0,0,0.5)',
      transform: `scale(${p})`,
      opacity: Math.min(1, p * 2),
      ...style,
    }}
  >
    <div style={{width: 54, height: 54, position: 'relative'}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ok}}>
        <IconLoupe size={46} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${ok})`}}>
        <CheckCircle size={54} />
      </div>
    </div>
    {text}
  </div>
);

/* 3 bình trên cân: thiếu 10kg, thiếu 11kg, đủ 12kg – bình thiếu vẽ nhỏ hơn (minh hoạ) */
const DAY_CAN = 1000;
const BINH = [
  {kg: 10, w: 196, cx: 192, du: false},
  {kg: 11, w: 232, cx: 520, du: false},
  {kg: 12, w: 272, cx: 862, du: true},
];

/** thẻ xanh lớn: "BÌNH 12 KG TIÊU CHUẨN", "AN TOÀN CHO QUÝ KHÁCH" */
const TheXanh: React.FC<{icon: React.ReactNode; children: React.ReactNode}> = ({icon, children}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '8px 32px 8px 12px',
      borderRadius: 999,
      background: C.xanh,
      border: '5px solid #fff',
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 42,
      whiteSpace: 'nowrap',
      boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
    }}
  >
    {icon}
    {children}
  </div>
);

/** nhãn THIẾU x KG / ĐỦ 12 KG trên đầu bình */
const NhanCan: React.FC<{du: boolean; kg: number}> = ({du, kg}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '6px 18px 6px 8px',
      borderRadius: 999,
      border: '4px solid #fff',
      background: du ? C.xanh : '#E53935',
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 34,
      whiteSpace: 'nowrap',
      boxShadow: '0 10px 20px rgba(0,0,0,0.5)',
    }}
  >
    {du ? <CheckCircle size={46} /> : <XCircle size={46} />}
    {du ? 'ĐỦ 12 KG' : `THIẾU ${12 - kg} KG`}
  </div>
);

/**
 * CẢNH 5 – BƯỚC 3: khi nhận gas kiểm tra tem, màng co và trọng lượng (tránh bình thiếu 10–11kg).
 */
export const Scene5Check: React.FC<{canh: Canh}> = ({canh}) => {
  const f = useCurrentFrame();
  const fTem = canh.cue('tem', 2.4);
  const fNiem = canh.cue('niêm màng co', 2.9);
  const fDay = canh.cue('đầy đủ', 3.6);
  const fKiem2 = canh.cue('kiểm tra trọng lượng', 4.5);
  const fTrong = canh.cue('trọng lượng', 4.9);
  const fThieu = canh.cue('loại bình', 6.3);
  const f10 = canh.cue('10kg', 7.1);
  const f11 = canh.cue('11kg', 8.4);
  const fLuuY = canh.cue('lưu ý', 10.2);
  const f12 = canh.cue('12kg', 11.5);
  const fAn = canh.cue('an toàn', 13.4);
  const s2 = fKiem2 - 8;

  /* ---- shot 1: kính lúp soi tem + màng co ---- */
  const s3a = canh.clip ? null : shot3D('nhan_hang');
  const s3b = canh.clip ? null : shot3D('can');
  const tem = s3a ? neo(s3a, 'tem') : P(100, 47);
  const film = s3a ? neo(s3a, 'mang_in') : P(90, 27);
  const r = 150;
  const vao = prog(f, 8, 16, EASE_IO);
  const toiMang = prog(f, fNiem - 6, 12, EASE_IO);
  const rut = prog(f, fDay - 2, 14, EASE_IO);
  const lx = interpolate(vao, [0, 1], [1300, tem.x]) + (film.x - tem.x) * toiMang + rut * 800;
  const ly = interpolate(vao, [0, 1], [1600, tem.y]) + (film.y - tem.y) * toiMang + rut * 900;
  const zoom = 1.75;
  const tTem = pop(f, fTem - 2, 12, 200);
  const tMang = pop(f, fNiem - 2, 12, 200);
  const okTem = pop(f, fDay - 2, 11, 220);
  const okMang = pop(f, fDay + 3, 11, 220);
  const banner = pop(f, fDay + 6, 12, 190);

  /* ---- shot 2: cân ---- */
  const v12 = pop(f, s2 + 2, 14, 140);
  const can12 = prog(f, fTrong - 4, 22);
  const sang = prog(f, fThieu - 12, 16, EASE_IO); // bình 12 dịch phải, 2 bình thiếu trượt vào
  const vThieu = pop(f, fThieu - 10, 14, 140);
  const canThieu = prog(f, fThieu - 2, 18);
  const nhan10 = pop(f, f10 - 2, 10, 230);
  const nhan11 = pop(f, f11 - 2, 10, 230);
  const nhan12 = pop(f, fTrong + 20, 12, 200);
  const minhHoa = prog(f, fThieu, 14) * (1 - prog(f, fLuuY - 4, 12));
  // "Lưu ý quý khách sử dụng bình 12kg tiêu chuẩn...": đẩy máy vào bình 12kg, mờ nhãn bình thiếu
  const luuY = prog(f, fLuuY - 2, 12);
  const the12 = pop(f, f12 - 2, 12, 200);
  const theAn = pop(f, fAn - 2, 12, 200);

  const kRong = s3b ? Math.min(24, s3b.soKhung - 1) : 0; // khung lùi ra thấy cả 3 bình
  const k3 = s3b
    ? doiKhung(f, [[s2, 0], [fThieu - 12, 0], [fThieu + 12, kRong], [fLuuY - 2, kRong], [fLuuY + 22, s3b.soKhung - 1]], s3b.soKhung)
    : 0;
  const binh = BINH.map((b, i) => {
    const pNhan = i === 0 ? nhan10 : i === 1 ? nhan11 : nhan12;
    const fNhan = i === 0 ? f10 : f11;
    if (b.du) {
      const cx = interpolate(sang, [0, 1], [540, b.cx]);
      return {...b, cx, y: (1 - v12) * 900, can: 12 * can12, hien: f >= s2, reading: f >= fTrong - 4, pNhan, fNhan, xong: can12 >= 1};
    }
    const cx = b.cx - (1 - vThieu) * 900;
    return {...b, cx, y: 0, can: b.kg * canThieu, hien: f >= fThieu - 10, reading: f >= fThieu - 2, pNhan, fNhan, xong: canThieu >= 1};
  });

  if (canh.clip) {
    return (
      <AbsoluteFill>
        <ClipBg src={canh.clip} />
        <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={s2 - 8} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <Shot from={0} to={s2} first name="soi tem + màng co">
        <Camera scale={1.02 + prog(f, 0, s2) * 0.04} oy={880}>
          {s3a ? (
            <Clip3D shot={s3a} />
          ) : (
            <>
              <Camera scale={1.25} blur={14}>
                <Kitchen />
              </Camera>
              <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
              <div style={{position: 'absolute', left: LEFT, top: TOP}}>
                <Cylinder width={CW} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={f * 0.014} />
              </div>
            </>
          )}
          {f >= 6 && rut < 1 && <Loupe x={lx} y={ly} r={r} zoom={zoom} holo={f * 0.014} anh={s3a?.tep} />}
        </Camera>
        {f >= fTem - 2 && <CheckTag text="TEM CHỐNG GIẢ" p={tTem} ok={okTem} style={{left: 40, top: 600, transformOrigin: '0% 50%'}} />}
        {f >= fNiem - 2 && <CheckTag text="MÀNG CO" p={tMang} ok={okMang} style={{right: 40, top: 690, transformOrigin: '100% 50%'}} />}
        {f >= fDay + 6 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                transform: `scale(${interpolate(banner, [0, 1], [1.8, 1])}) rotate(-4deg)`,
                opacity: Math.min(1, banner * 2),
                border: `7px solid ${C.xanhSang}`,
                background: 'rgba(0,40,25,0.9)',
                color: C.xanhSang,
                borderRadius: 16,
                padding: '6px 28px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 56,
                letterSpacing: 2,
              }}
            >
              CÒN NGUYÊN VẸN
            </div>
          </div>
        )}
        <Vignette strength={0.5} />
      </Shot>

      <Shot from={s2} name="cân trọng lượng">
        {s3b ? (
          <>
            <Clip3D shot={s3b} k={k3} />
            {binh.map((b) => {
              if (!b.hien) return null;
              const flash = b.du ? 0 : Math.max(0, 1 - Math.abs(f - b.fNhan) / 14);
              const n = (ten: string) => neo(s3b, `${ten}${b.kg}`, k3);
              const dinh = n('dinh');
              return (
                <React.Fragment key={b.kg}>
                  {b.du && the12 > 0.01 && s3b.neo.trai12 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: n('trai').x - 44,
                        top: dinh.y - 26,
                        width: n('phai').x - n('trai').x + 88,
                        height: Math.max(n('lcd_dt').y, n('lcd_dp').y) + 30 - (dinh.y - 26),
                        borderRadius: 30,
                        border: `6px solid ${C.xanhSang}`,
                        boxShadow: `0 0 34px ${C.xanhSang}, inset 0 0 24px rgba(43,212,147,0.35)`,
                        opacity: Math.min(1, the12) * (0.8 + 0.2 * Math.sin(f * 0.3)),
                        transform: `scale(${1.15 - 0.15 * Math.min(1, the12)})`,
                      }}
                    />
                  )}
                  <LCD3D tt={n('lcd_tt')} tp={n('lcd_tp')} dt={n('lcd_dt')} dp={n('lcd_dp')} kg={b.reading ? b.can : null} ok={b.xong ? b.du : undefined} flash={flash} />
                  {b.pNhan > 0.01 && (b.du || luuY < 1) && (
                    <div
                      style={{
                        position: 'absolute',
                        left: dinh.x - 200,
                        width: 400,
                        top: dinh.y - 86,
                        display: 'flex',
                        justifyContent: 'center',
                        transform: `scale(${b.pNhan})`,
                        transformOrigin: '50% 100%',
                        opacity: b.du ? 1 : 1 - luuY,
                      }}
                    >
                      <NhanCan du={b.du} kg={b.kg} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </>
        ) : (
          <>
            <Camera scale={1.25} blur={16}>
              <Kitchen />
            </Camera>
            <AbsoluteFill style={{background: 'rgba(8,8,8,0.5)'}} />
            <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,120,30,0.25) 0%, rgba(0,0,0,0) 50%)'}} />
            {binh.map((b) => {
              if (!b.hien) return null;
              const h = b.w * 1.9;
              const top = DAY_CAN - h * (376 / 380);
              const scaleW = b.w + 70;
              const flash = b.du ? 0 : Math.max(0, 1 - Math.abs(f - b.fNhan) / 14);
              return (
                <div key={b.kg} style={{position: 'absolute', left: b.cx - scaleW / 2, top: b.y, width: scaleW, opacity: b.du ? 1 : 1 - 0.6 * luuY}}>
                  <div style={{position: 'absolute', left: (scaleW - b.w) / 2, top}}>
                    <Cylinder width={b.w} kiemDinh tem={1} mangCo={1} temChongGia={1} holo={f * 0.014} />
                  </div>
                  <div style={{position: 'absolute', left: 0, top: DAY_CAN}}>
                    <Scale width={scaleW} kg={b.reading ? b.can : null} ok={b.xong ? b.du : undefined} flash={flash} />
                  </div>
                  {/* nhãn trên đầu bình */}
                  {b.pNhan > 0.01 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: -40,
                        right: -40,
                        top: top - 30,
                        display: 'flex',
                        justifyContent: 'center',
                        transform: `scale(${b.pNhan})`,
                        transformOrigin: '50% 100%',
                      }}
                    >
                      <NhanCan du={b.du} kg={b.kg} />
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
        {/* chú thích minh hoạ */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 1585,
            textAlign: 'center',
            color: '#D9DCE0',
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 28,
            lineHeight: 1.3,
            opacity: minhHoa,
            textShadow: '0 2px 8px rgba(0,0,0,0.8)',
          }}
        >
          *Hình minh hoạ: bình thiếu gas bên ngoài vẫn giống bình đủ,
          <br />
          hãy <span style={{color: C.cam, fontWeight: 800}}>CÂN</span> để kiểm tra trọng lượng.
        </div>
        <Vignette strength={0.45} />
      </Shot>

      <StepCard text={canh.cfg.chuTrenManHinh ?? ''} vao={6} ra={s2 - 8} />
      {f >= s2 && f < fTrong + 16 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: s3b ? 340 : 420, display: 'flex', justifyContent: 'center'}}>
          <Pill size={40} bg="rgba(20,20,20,0.92)" style={{border: `3px solid ${C.cam}`, transform: `scale(${pop(f, s2 + 4, 12, 200)})`}}>
            CÂN THỬ TRỌNG LƯỢNG GAS
          </Pill>
        </div>
      )}

      {f >= f12 - 2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1390, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <div style={{transform: `scale(${the12})`}}>
            <TheXanh icon={<CheckCircle size={58} />}>BÌNH 12 KG TIÊU CHUẨN</TheXanh>
          </div>
          {f >= fAn - 2 && (
            <div style={{transform: `scale(${theAn})`}}>
              <TheXanh icon={<IconShield size={62} color={C.xanhToi} />}>AN TOÀN CHO QUÝ KHÁCH</TheXanh>
            </div>
          )}
        </div>
      )}

      <Ambience name="bep" dur={canh.duration + 6} volume={0.28} />
      <Sfx at={fLuuY - 2} name="whoosh" volume={0.3} />
      <Sfx at={f12 - 2} name="ting" volume={0.4} />
      <Sfx at={fAn - 2} name="success" volume={0.4} />
      <Sfx at={6} name="pop" volume={0.3} />
      <Sfx at={8} name="whoosh" volume={0.25} />
      <Sfx at={fTem - 2} name="pop" volume={0.4} />
      <Sfx at={fNiem - 2} name="pop" volume={0.4} />
      <Sfx at={fDay - 2} name="tick" volume={0.4} />
      <Sfx at={fDay + 3} name="tick" volume={0.4} />
      <Sfx at={fDay + 6} name="stamp" volume={0.45} />
      <Sfx at={s2 - 4} name="whoosh" volume={0.3} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={fTrong - 2 + i * 5} name="tick" volume={0.25} />
      ))}
      <Sfx at={fTrong + 20} name="ting" volume={0.35} />
      <Sfx at={fThieu - 12} name="whoosh" volume={0.35} />
      <Sfx at={f10 - 2} name="pop" volume={0.45} />
      <Sfx at={f11 - 2} name="pop" volume={0.45} />
    </AbsoluteFill>
  );
};
