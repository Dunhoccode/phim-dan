// Chọn BẢN video (Node). Bản chính = noi_dung.json; bản khác = "cacBan" -> <tên> trong noi_dung.json,
// chỉ ghi những gì khác bản chính (thuongHieu, lời thoại cảnh nào đó, ...).
// Chọn bản: tham số `--ban <tên>` hoặc biến môi trường BAN=<tên>. Bỏ trống = bản chính.
// Giống hệt scripts/ban.py (bản Python) – sửa một bên thì sửa cả bên kia.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const tenBan = (argv = process.argv) => {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ban' && i + 1 < argv.length) return argv[i + 1].trim();
    if (argv[i].startsWith('--ban=')) return argv[i].slice(6).trim();
  }
  return (process.env.BAN ?? '').trim();
};

export const tron = (nd, ban = '') => {
  const ra = structuredClone(nd);
  const cacBan = ra.cacBan ?? {};
  delete ra.cacBan;
  if (!ban) return ra;
  if (!cacBan[ban]) {
    console.error(`✗ Không có bản "${ban}" trong noi_dung.json -> "cacBan". Có: ${Object.keys(cacBan).join(', ') || '(trống)'}`);
    process.exit(1);
  }
  for (const [k, v] of Object.entries(cacBan[ban])) {
    if (k.startsWith('_')) continue;
    if (k === 'canh') {
      for (const c of ra.canh) Object.assign(c, v[c.id] ?? {});
    } else if (v && typeof v === 'object' && !Array.isArray(v) && ra[k] && typeof ra[k] === 'object' && !Array.isArray(ra[k])) {
      ra[k] = {...ra[k], ...v};
    } else {
      ra[k] = v;
    }
  }
  return ra;
};

export const docNoiDung = (ban = '') => tron(JSON.parse(fs.readFileSync(path.join(GOC, 'noi_dung.json'), 'utf8')), ban);

/** thư mục con riêng của bản (bản chính dùng thẳng thư mục gốc) */
export const thuMucBan = (goc, ban = '') => (ban ? path.join(goc, ban) : goc);
