import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './timeline';

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/** 0→1 trong khoảng [start, start+dur] (khung) */
export const prog = (f: number, start: number, dur: number, easing = EASE) =>
  interpolate(f, [start, start + Math.max(1, dur)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

export const pop = (f: number, start: number, damping = 12, stiffness = 170) =>
  spring({frame: f - start, fps: FPS, config: {damping, stiffness, mass: 0.7}});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const giay = (s: number) => Math.round(s * FPS);

/** nhiễu nhẹ mượt cho chuyển động "sống" */
export const wobble = (f: number, seed = 0, amp = 1, speed = 1) =>
  amp * (Math.sin(f * 0.07 * speed + seed) * 0.6 + Math.sin(f * 0.031 * speed + seed * 2.3) * 0.4);
