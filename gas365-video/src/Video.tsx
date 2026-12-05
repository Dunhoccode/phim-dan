import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Product} from './scenes/Scene2Product';
import {Scene3Factory} from './scenes/Scene3Factory';
import {Scene4Distribution} from './scenes/Scene4Distribution';
import {Scene5Check} from './scenes/Scene5Check';
import {Scene6Receipt} from './scenes/Scene6Receipt';
import {Scene7End} from './scenes/Scene7End';
import {Enter, Sfx} from './scenes/shared';
import {C} from './theme';
import {CANH, Canh, NHAC, NOI_DUNG, T_CHUYEN, TONG_KHUNG} from './timeline';
import {Captions, MocAnToan, TopBar} from './ui/Overlay';

/** "loai" trong noi_dung.json -> hình minh hoạ của cảnh */
const THEO_LOAI: Record<string, React.FC<{canh: Canh}>> = {
  hook: Scene1Hook,
  san_pham: Scene2Product,
  nha_may: Scene3Factory,
  phan_phoi: Scene4Distribution,
  kiem_tra: Scene5Check,
  phieu_giao_nhan: Scene6Receipt,
  ket: Scene7End,
};

const theoLoai = (loai: string) => CANH.find((c) => c.cfg.loai === loai);

/** khung tuyệt đối khi giọng đọc nói tới cụm từ trong cảnh `loai` */
const moc = (loai: string, cum: string, duPhong: number, lech = 0, lanThu = 1): number | null => {
  const c = theoLoai(loai);
  return c ? c.from + c.cue(cum, duPhong, lanThu) + lech : null;
};

// Đồng hồ "ĐỘ AN TOÀN" tăng dần theo từng điều được nói tới
const MOC_AN_TOAN: MocAnToan[] = (
  [
    [moc('san_pham', 'tiêu chuẩn', 1.9, 6), 15],
    [moc('san_pham', 'số seri', 3.1, 6), 30],
    [moc('san_pham', 'số kiểm định', 5.0, 6), 45],
    [moc('san_pham', '12kg', 7.8, 8), 55],
    [moc('nha_may', 'chiết nạp', 1.35, 20), 62],
    [moc('nha_may', 'tem chống', 3.9, 6), 70],
    [moc('phan_phoi', 'quý khách', 3.75, 2), 75],
    [moc('kiem_tra', 'đầy đủ', 3.6, 0), 85],
    [moc('kiem_tra', 'trọng lượng', 4.9, 20), 90],
    [moc('phieu_giao_nhan', 'phiếu giao nhận', 2.5, 10), 95],
    [moc('phieu_giao_nhan', 'quyền lợi', 5.3, 0), 100],
  ] as [number | null, number][]
)
  .filter((m): m is [number, number] => m[0] !== null)
  .map(([f, v]) => ({f, v}));

// Chip "BƯỚC x/n" lấy từ chữ trên thẻ trắng ("BƯỚC 2: ..."), cảnh không có bước thì lấy nhãn ("GIỚI THIỆU")
const SO_BUOC = CANH.filter((c) => /^BƯỚC\s*\d+/i.test(c.cfg.chuTrenManHinh ?? '')).length;
const nhanBuoc = (c: Canh) => {
  const t = (c.cfg.chuTrenManHinh ?? '').trim();
  const m = t.match(/^BƯỚC\s*(\d+)/i);
  if (m) return `BƯỚC ${m[1]}/${SO_BUOC}`;
  return t.includes(':') ? t.split(':')[0].trim() : '';
};
const buocTheoKhung = (f: number) => {
  const c = [...CANH].reverse().find((x) => f >= x.from);
  return c ? nhanBuoc(c) : '';
};

const canhKet = theoLoai('ket');
const TOPBAR_TU = CANH[1] ? CANH[1].from + 4 : 0;
const TOPBAR_DEN = canhKet ? canhKet.from + 4 : TONG_KHUNG + 30;

export const Gas365: React.FC = () => {
  const amNhac = NOI_DUNG.amLuongNhacNen ?? 0.15;
  return (
    <AbsoluteFill style={{background: C.nen}}>
      {CANH.map((c, i) => {
        const Comp = THEO_LOAI[c.cfg.loai ?? ''];
        if (!Comp) return null;
        return (
          <Sequence
            key={c.id}
            from={c.from}
            durationInFrames={c.duration + (i < CANH.length - 1 ? T_CHUYEN : 0)}
            name={`${c.id} – ${c.cfg.ten}`}
          >
            <Enter skip={i === 0} ra={i < CANH.length - 1 ? c.duration : undefined}>
              <Comp canh={c} />
            </Enter>
          </Sequence>
        );
      })}

      <TopBar moc={MOC_AN_TOAN} hienTu={TOPBAR_TU} anTu={TOPBAR_DEN} buocTheoKhung={buocTheoKhung} />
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
