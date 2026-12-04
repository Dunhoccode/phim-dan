import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const WEIGHTS = ['500', '600', '700', '800', '900'] as const;
export const fontsReady = Promise.all(
  WEIGHTS.map((w) =>
    loadFont({
      family: 'Be Vietnam Pro',
      url: staticFile(`fonts/BeVietnamPro-${w}.ttf`),
      weight: w,
      format: 'truetype',
    }),
  ),
);
