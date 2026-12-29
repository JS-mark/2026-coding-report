import { clamp01, EASE, evalCubicBezier } from '../shared/tokens';

/** 分段进度 0..1（a→b 帧/时间范围）。 */
export const seg = (p: number, a: number, b: number): number => clamp01((p - a) / (b - a));
/** 带缓动的分段进度。 */
export const segOut = (p: number, a: number, b: number): number => evalCubicBezier(seg(p, a, b), EASE.out);
export const segBloom = (p: number, a: number, b: number): number => evalCubicBezier(seg(p, a, b), EASE.bloom);
export const lin = (p: number, a: number, b: number): number => clamp01((p - a) / (b - a));
/** 0→1→0 的柔和脉冲。 */
export const pulse = (p: number, a: number, b: number): number => {
  const t = seg(p, a, b);
  return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI);
};
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;