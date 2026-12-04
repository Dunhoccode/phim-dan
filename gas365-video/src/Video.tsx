import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Factory} from './scenes/Scene2Factory';
import {Scene3Delivery} from './scenes/Scene3Delivery';
import {Scene4Customer} from './scenes/Scene4Customer';
import {Scene5CTA} from './scenes/Scene5CTA';
import {Enter, Sfx} from './scenes/shared';
import {C} from './theme';
import {CANH, Canh, NHAC, NOI_DUNG, T_CHUYEN, TONG_KHUNG} from './timeline';
import {Captions, MocAnToan, TopBar} from './ui/Overlay';

const CANH_COMP: Record<string, React.FC<{canh: Canh}>> = {
  canh_1: Scene1Hook,
  canh_2: Scene2Factory,
  canh_3: Scene3Delivery,
  canh_4: Scene4Customer,
  canh_5: Scene5CTA,
};

const [c1, c2, c3, c4, c5] = CANH;

// Mốc "ĐỘ AN TOÀN" tăng dần theo lời thoại
const MOC_AN_TOAN: MocAnToan[] = [
  {f: c2.from + c2.cue('nạp', 2.2), v: 20},
  {f: c2.from + c2.cue('kiểm định', 2.8) + 24, v: 40},
  {f: c2.from + c2.cue('truy xuất', 6.5), v: 50},
  {f: c3.from + c3.cue('số seri', 6.5) + 30, v: 65},
  {f: c3.from + c3.cue('quy định', 8.5), v: 80},
  {f: c4.from + c4.cue('không rò rỉ', 6.8), v: 90},
  {f: c4.from + c4.cue('ký nhận', 12.4) + 16, v: 100},
];

const buocTheoKhung = (f: number) => {
  if (f >= c4.from) return 'BƯỚC 3/3';
  if (f >= c3.from) return 'BƯỚC 2/3';
  return 'BƯỚC 1/3';
};

export const Gas365: React.FC = () => {
  const amNhac = NOI_DUNG.amLuongNhacNen ?? 0.15;
  return (
    <AbsoluteFill style={{background: C.nen}}>
      {CANH.map((c, i) => {
        const Comp = CANH_COMP[c.id];
        if (!Comp) return null;
        return (
          <Sequence
            key={c.id}
            from={c.from}
            durationInFrames={c.duration + (i < CANH.length - 1 ? T_CHUYEN : 0)}
            name={`${c.id} – ${c.cfg.ten}`}
          >
            <Enter skip={i === 0}>
              <Comp canh={c} />
            </Enter>
          </Sequence>
        );
      })}

      <TopBar moc={MOC_AN_TOAN} hienTu={c2.from + 4} anTu={c5.from + 4} buocTheoKhung={buocTheoKhung} />
      <Captions />

      {/* Lồng tiếng: mỗi cảnh 1 file mp3, cắt theo câu để chèn khoảng nghỉ */}
      {CANH.map((c) =>
        c.doan.map((d, k) => (
          <Sequence
            key={`${c.id}-${k}`}
            from={c.from + d.from}
            durationInFrames={Math.max(1, d.trimAfter - d.trimBefore)}
            layout="none"
            name={`lồng tiếng ${c.id}${c.doan.length > 1 ? ` (câu ${k + 1})` : ''}`}
          >
            <Audio src={staticFile(c.audio)} trimBefore={d.trimBefore} />
          </Sequence>
        )),
      )}

      {/* chuyển cảnh */}
      {CANH.slice(1).map((c) => (
        <Sfx key={c.id} at={c.from - 6} name="whoosh" volume={0.4} />
      ))}

      {/* Nhạc nền (nếu có file trong assets/music) */}
      {NHAC && (
        <Audio
          src={staticFile(NHAC)}
          loop
          volume={(f) =>
            amNhac *
            interpolate(f, [0, 20, TONG_KHUNG - 45, TONG_KHUNG - 1], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      )}
    </AbsoluteFill>
  );
};

export {c1};
