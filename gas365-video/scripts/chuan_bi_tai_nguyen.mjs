// Chuẩn bị dữ liệu cho Remotion -> src/tai_nguyen.json:
//   nội dung của BẢN đang xuất (noi_dung.json, trộn "cacBan" nếu chọn bản khác), mốc giọng đọc,
//   nhạc nền (assets/music), video tự quay (assets/clips/canh_N.mp4), cảnh 3D (public/3d).
// Chạy: node scripts/chuan_bi_tai_nguyen.mjs [--ban <tên bản>]
import fs from 'node:fs';
import path from 'node:path';
import {docNoiDung, GOC, tenBan, thuMucBan} from './ban.mjs';

const BAN = tenBan();
const noiDung = docNoiDung(BAN);
const lenhBan = BAN ? ` -- --ban ${BAN}` : '';
if (BAN) console.log(`▣ Bản: ${BAN}`);
const NHAC = path.join(GOC, 'assets', 'music');
const CLIPS = path.join(GOC, 'assets', 'clips');
const DICH = path.join(GOC, 'public', '_assets');
const FILE_JSON = path.join(GOC, 'src', 'tai_nguyen.json');

const chep = (nguon, ten) => {
  fs.mkdirSync(DICH, {recursive: true});
  const dich = path.join(DICH, ten);
  const a = fs.statSync(nguon);
  const b = fs.existsSync(dich) ? fs.statSync(dich) : null;
  if (!b || b.size !== a.size || b.mtimeMs < a.mtimeMs) fs.copyFileSync(nguon, dich);
  return `_assets/${ten}`;
};
const docThuMuc = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);

const ketQua = {ban: BAN, tepVideo: noiDung.tepVideo ?? 'video.mp4', caption: noiDung.caption ?? 'caption.txt', nhac: null, clips: {}, ba_d: {}};
const fileNhac = docThuMuc(NHAC).find((f) => /\.(mp3|wav|m4a|aac|ogg)$/i.test(f));
if (fileNhac) {
  ketQua.nhac = chep(path.join(NHAC, fileNhac), 'nhac' + path.extname(fileNhac).toLowerCase());
  console.log(`♪ Nhạc nền: assets/music/${fileNhac}`);
} else {
  console.log('♪ Không có nhạc trong assets/music -> bỏ qua nhạc nền.');
}
for (const f of docThuMuc(CLIPS)) {
  const m = f.match(/^canh_(\d+)\.(mp4|mov|webm|m4v)$/i);
  if (!m) continue;
  ketQua.clips[`canh_${m[1]}`] = chep(path.join(CLIPS, f), `canh_${m[1]}${path.extname(f).toLowerCase()}`);
  console.log(`▶ Cảnh ${m[1]}: dùng video tự quay assets/clips/${f}`);
}
if (!Object.keys(ketQua.clips).length) console.log('▶ Không có video tự quay -> dùng minh hoạ động.');

// Cảnh 3D đã render bằng Blender (public/3d[/<bản>]/<ten>.json + .mp4/.jpg/.png)
const BA_D = thuMucBan(path.join(GOC, 'public', '3d'), BAN);
const dung3D = noiDung.dung3D !== false;
const co3D = [];
for (const f of docThuMuc(BA_D)) {
  if (!dung3D || !f.endsWith('.json')) continue;
  const d = JSON.parse(fs.readFileSync(path.join(BA_D, f), 'utf8'));
  if (!d.tep || !fs.existsSync(path.join(GOC, 'public', d.tep))) continue;
  ketQua.ba_d[d.ten] = d;
  co3D.push(d.ten);
}
const thu3D = path.relative(GOC, BA_D).replaceAll(path.sep, '/');
console.log(co3D.length ? `◆ Cảnh 3D: ${co3D.join(', ')}` : `◆ ${dung3D ? `Chưa có cảnh 3D (${thu3D})` : 'Tắt 3D ("dung3D": false)'} -> dùng hình vẽ 2D.`);

// Lồng tiếng: kiểm tra lời thoại đã được tạo giọng đọc chưa
const fileTG = path.join(thuMucBan(path.join(GOC, 'public', 'long_tieng'), BAN), 'thoi_gian.json');
if (!fs.existsSync(fileTG)) {
  console.error(`✗ Chưa có lồng tiếng. Chạy: npm run long-tieng${lenhBan}`);
  process.exit(1);
}
const tg = JSON.parse(fs.readFileSync(fileTG, 'utf8'));
const lech = noiDung.canh.filter((c) => !tg[c.id] || tg[c.id].loiThoai !== c.loiThoai);
if (lech.length) {
  console.error(`✗ Lời thoại ${lech.map((c) => c.id).join(', ')} đã sửa nhưng chưa tạo lại giọng đọc. Chạy: npm run long-tieng${lenhBan}`);
  process.exit(1);
}
ketQua.noiDung = noiDung;
ketQua.thoiGian = Object.fromEntries(Object.entries(tg).map(([k, {file, thoiLuong, tu}]) => [k, {file, thoiLuong, tu}]));

const moi = JSON.stringify(ketQua) + '\n';
if (!fs.existsSync(FILE_JSON) || fs.readFileSync(FILE_JSON, 'utf8') !== moi) fs.writeFileSync(FILE_JSON, moi);
let tong = 0;
for (const c of noiDung.canh) {
  const v = tg[c.id];
  const soCau = v.tu.filter((w, i) => i < v.tu.length - 1 && /[.!?…]["”']?$/.test(w.text)).length;
  tong += c.truoc + v.thoiLuong + soCau * (c.nghiGiuaCau ?? 0) + c.sau;
}
const {toiThieu = 0, toiDa = 999} = noiDung.thoiLuongVideo ?? {};
console.log(`⏱  Thời lượng: ${Math.max(tong, toiThieu).toFixed(1)} giây${tong < toiThieu ? ` (theo lời thoại ${tong.toFixed(1)}s, kéo dài cho đủ ${toiThieu}s)` : ''}`);
if (tong > toiDa) console.warn(`! Video dài hơn ${toiDa}s – nên rút gọn lời thoại hoặc giảm "truoc"/"sau".`);
