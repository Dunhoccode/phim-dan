// Xuất video hoàn chỉnh của một bản: chuẩn bị dữ liệu -> render Remotion -> chuẩn hoá âm lượng.
//   node scripts/xuat_video.mjs                         -> bản chính
//   node scripts/xuat_video.mjs --ban khong_thuong_hieu -> bản khác (noi_dung.json -> cacBan)
import {spawnSync} from 'node:child_process';
import {GOC, tenBan} from './ban.mjs';

const BAN = tenBan();
const chay = (lenh, thamSo) => {
  const kq = spawnSync(lenh, thamSo, {stdio: 'inherit', shell: process.platform === 'win32', cwd: GOC, env: {...process.env, BAN}});
  if (kq.status !== 0) process.exit(kq.status ?? 1);
};

chay('node', ['scripts/chuan_bi_tai_nguyen.mjs']);
chay('npx', [
  'remotion', 'render', 'Gas365', 'out/_ban_tho.mp4',
  '--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--color-space=bt709', '--audio-codec=aac', '--audio-bitrate=192k',
]);
chay('node', ['scripts/chuan_hoa_am_thanh.mjs']);
