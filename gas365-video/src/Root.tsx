import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {Gas365} from './Video';
import {FPS, H, TONG_KHUNG, W} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="Gas365" component={Gas365} durationInFrames={TONG_KHUNG} fps={FPS} width={W} height={H} />
);
