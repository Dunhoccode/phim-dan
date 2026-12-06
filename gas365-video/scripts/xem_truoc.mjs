// Render bản xem trước: ảnh tĩnh ở các thời điểm quan trọng + video nhỏ (540x960).
//   node scripts/xem_truoc.mjs                 -> ảnh + video xem trước
//   node scripts/xem_truoc.mjs --anh 0,45,300  -> chỉ chụp các khung chỉ định
//   node scripts/xem_truoc.mjs --chi-anh       -> chỉ chụp ảnh các mốc
//   thêm --ban <tên bản> để xem bản khác (noi_dung.json -> cacBan)
import {bundle} from '@remotion/bundler';
import {spawnSync} from 'node:child_process';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {GOC, tenBan} from './ban.mjs';

const BAN = tenBan();
const cb = spawnSync('node', ['scripts/chuan_bi_tai_nguyen.mjs'], {stdio: 'inherit', cwd: GOC, env: {...process.env, BAN}});
if (cb.status !== 0) process.exit(cb.status ?? 1);
const RA = path.join(GOC, 'out', 'xem_truoc');
fs.mkdirSync(RA, {recursive: true});
const args = process.argv.slice(2);
const coSan = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].find((p) => p && fs.existsSync(p));
const browserExecutable = coSan ?? null;

console.log('Đang đóng gói dự án...');
const serveUrl = await bundle({entryPoint: path.join(GOC, 'src', 'index.ts')});
const composition = await selectComposition({serveUrl, id: 'Gas365', browserExecutable});
console.log(`Video: ${composition.width}x${composition.height}, ${(composition.durationInFrames / composition.fps).toFixed(1)} giây`);

const iAnh = args.indexOf('--anh');
let khung;
if (iAnh >= 0) {
  khung = args[iAnh + 1].split(',').map(Number);
} else {
  const n = composition.durationInFrames;
  khung = Array.from({length: 24}, (_, i) => Math.round((i + 0.5) * (n / 24)));
}
for (const k of khung) {
  const file = path.join(RA, `khung_${String(k).padStart(4, '0')}.png`);
  await renderStill({serveUrl, composition, frame: k, output: file, browserExecutable, scale: args.includes('--full') ? 1 : 0.5});
  console.log('  ảnh', path.relative(GOC, file));
}
if (!args.includes('--chi-anh') && iAnh < 0) {
  const file = path.join(RA, 'xem_truoc_540x960.mp4');
  await renderMedia({
    serveUrl,
    composition,
    codec: 'h264',
    outputLocation: file,
    scale: 0.5,
    crf: 28,
    colorSpace: 'bt709',
    browserExecutable,
    onProgress: ({progress}) => process.stdout.write(`\r  video xem trước ${(progress * 100).toFixed(0)}%   `),
  });
  console.log('\n  video', path.relative(GOC, file));
}
