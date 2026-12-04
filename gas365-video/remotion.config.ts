import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setConcurrency(null);

// Nếu máy có sẵn Chrome headless (vd. môi trường đám mây) thì dùng luôn,
// không thì Remotion tự tải trình duyệt của nó.
const coSan = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].find((p) => p && fs.existsSync(p));
if (coSan) {
  Config.setBrowserExecutable(coSan);
}
