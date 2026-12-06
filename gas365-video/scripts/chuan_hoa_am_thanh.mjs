// Bước cuối khi xuất: chuẩn hoá âm lượng về -14 LUFS (mức Facebook/Reels),
// giữ nguyên hình (không nén lại), đặt moov ở đầu file để phát nhanh trên mạng.
// Tên file ra + caption lấy theo bản vừa chuẩn bị (src/tai_nguyen.json: tepVideo, caption).
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {GOC} from './ban.mjs';

const tn = JSON.parse(fs.readFileSync(path.join(GOC, 'src', 'tai_nguyen.json'), 'utf8'));
const THO = path.join(GOC, 'out', '_ban_tho.mp4');
const RA = path.join(GOC, 'out', tn.tepVideo);

const kq = spawnSync(
  'npx',
  ['remotion', 'ffmpeg', '-y', '-v', 'error', '-i', THO, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', RA],
  {stdio: 'inherit', shell: process.platform === 'win32', cwd: GOC},
);
if (kq.status !== 0) {
  console.warn('! Không chuẩn hoá được âm lượng, dùng bản gốc.');
  fs.copyFileSync(THO, RA);
}
fs.rmSync(THO, {force: true});
const cap = path.join(GOC, tn.caption);
if (fs.existsSync(cap)) fs.copyFileSync(cap, path.join(GOC, 'out', path.basename(tn.caption)));
console.log(`✓ Xong: ${path.relative(GOC, RA)}  (+ out/${path.basename(tn.caption)})`);
