import type noiDungGoc from '../noi_dung.json';
import taiNguyen from './tai_nguyen.json';

/** Nội dung của BẢN đang xuất (scripts/chuan_bi_tai_nguyen.mjs ghi vào tai_nguyen.json) */
type NoiDung = Omit<typeof noiDungGoc, 'cacBan' | 'thuongHieu'> & {
  thuongHieu: typeof noiDungGoc.thuongHieu & {tieuDeKet?: string};
};
const tn = taiNguyen as unknown as {noiDung: NoiDung; thoiGian: Record<string, DuLieuTG>; clips: Record<string, string>; nhac: string | null};
const noiDung = tn.noiDung;

export const FPS = 30;
export const W = 1080;
export const H = 1920;
/** Số khung hình chồng lên nhau khi chuyển cảnh */
export const T_CHUYEN = 14;

export type KieuChu = 'cam' | 'xanh' | null;
export type Tu = {text: string; style: KieuChu; start: number; end: number};
type CanhCfg = (typeof noiDung.canh)[number] & {
  chuTrenManHinh?: string;
  tieuDeMoDau?: string;
  phuDeMoDau?: string;
  soSeri?: string;
  loai?: string;
};
type DuLieuTG = {file: string; thoiLuong: number; tu: Tu[]};

export type DoanAm = {from: number; trimBefore: number; trimAfter: number};

export type Canh = {
  id: string;
  index: number;
  cfg: CanhCfg;
  /** khung bắt đầu tuyệt đối */
  from: number;
  duration: number;
  /** khung (cục bộ) lời thoại bắt đầu */
  voiceFrom: number;
  voiceEnd: number;
  audio: string;
  doan: DoanAm[];
  /** chữ với mốc thời gian theo khung cục bộ của cảnh */
  tu: Tu[];
  clip: string | null;
  /** tìm khung (cục bộ) lúc giọng đọc nói tới cụm từ; không thấy thì dùng giây dự phòng */
  cue: (cum: string, duPhongGiay: number, lanThu?: number, moc?: 'start' | 'end') => number;
};

const chuanHoa = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

const KET_CAU = /[.!?…]["”']?$/;

const dsCanh: Canh[] = [];
let con = 0;
const tg = tn.thoiGian;
const clips = tn.clips;

const tho = noiDung.canh.map((cfg) => {
  const d = tg[cfg.id];
  const truoc = cfg.truoc ?? 0.5;
  const nghi = cfg.nghiGiuaCau ?? 0;
  // tách câu để chèn khoảng nghỉ
  const doanGiay: {a: number; b: number; lech: number}[] = [];
  let a = 0;
  let k = 0;
  d.tu.forEach((w, i) => {
    if (i < d.tu.length - 1 && KET_CAU.test(w.text)) {
      const b = (w.end + d.tu[i + 1].start) / 2;
      doanGiay.push({a, b, lech: k * nghi});
      a = b;
      k++;
    }
  });
  doanGiay.push({a, b: d.thoiLuong, lech: k * nghi});
  const tongGiay = truoc + d.thoiLuong + k * nghi + (cfg.sau ?? 0.8);
  return {cfg, d, truoc, doanGiay, tongGiay};
});

// kéo dài cho đủ thời lượng tối thiểu
const tongTho = tho.reduce((s, c) => s + c.tongGiay, 0);
const toiThieu = noiDung.thoiLuongVideo?.toiThieu ?? 0;
const thieu = Math.max(0, toiThieu - tongTho);
const chiaCho = tho.slice(1);
const tongChia = chiaCho.reduce((s, c) => s + c.tongGiay, 0);

tho.forEach(({cfg, d, truoc, doanGiay, tongGiay}, index) => {
  const them = index === 0 ? 0 : (thieu * tongGiay) / tongChia;
  const duration = Math.round((tongGiay + them) * FPS);
  const voiceFrom = Math.round(truoc * FPS);
  const lechCua = (t: number) => {
    const dg = doanGiay.find((x) => t < x.b) ?? doanGiay[doanGiay.length - 1];
    return dg.lech;
  };
  const tu: Tu[] = d.tu.map((w) => ({
    ...w,
    start: voiceFrom + (w.start + lechCua(w.start)) * FPS,
    end: voiceFrom + (w.end + lechCua(w.start)) * FPS,
  }));
  const doan: DoanAm[] = doanGiay.map((x) => ({
    from: voiceFrom + Math.round((x.a + x.lech) * FPS),
    trimBefore: Math.round(x.a * FPS),
    trimAfter: Math.round(x.b * FPS),
  }));
  const voiceEnd = voiceFrom + Math.round((d.thoiLuong + doanGiay[doanGiay.length - 1].lech) * FPS);
  const chuan = tu.map((w) => chuanHoa(w.text));
  const cue: Canh['cue'] = (cum, duPhongGiay, lanThu = 1, moc = 'start') => {
    const muc = cum.split(/\s+/).map(chuanHoa).filter(Boolean);
    let gap = 0;
    for (let i = 0; i + muc.length <= chuan.length; i++) {
      if (muc.every((m, j) => chuan[i + j] === m || (j === muc.length - 1 && chuan[i + j].startsWith(m)))) {
        gap++;
        if (gap === lanThu) return moc === 'start' ? tu[i].start : tu[i + muc.length - 1].end;
      }
    }
    return Math.round(duPhongGiay * FPS);
  };
  dsCanh.push({
    id: cfg.id,
    index,
    cfg: cfg as CanhCfg,
    from: con,
    duration,
    voiceFrom,
    voiceEnd,
    audio: d.file,
    doan,
    tu,
    clip: clips[cfg.id] ?? null,
    cue,
  });
  con += duration;
});

export const CANH = dsCanh;
export const TONG_KHUNG = con;
export const NOI_DUNG = noiDung;
export const NHAC: string | null = tn.nhac;
export const HIEU_UNG = noiDung.hieuUngAmThanh !== false;

/** Chữ thương hiệu (in trên logo, xe, áo, nhãn bình...) tách làm 2: phần đầu (trắng) + từ cuối (cam) */
export const TEN_HIEU = noiDung.thuongHieu?.ten || 'GAS';
export const tachHieu = (ten: string = TEN_HIEU): [string, string] => {
  const i = ten.lastIndexOf(' ');
  return i < 0 ? ['', ten] : [ten.slice(0, i + 1), ten.slice(i + 1)];
};
/** số seri bình (cảnh có "soSeri" trong noi_dung.json) */
export const SO_SERI = noiDung.canh.map((c) => (c as {soSeri?: string}).soSeri).find(Boolean) ?? '000-2408-1256';
