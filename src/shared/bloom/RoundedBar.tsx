import { r1 } from './shapes';

/** 垂直圆角柱：顶部圆角 rTop，底部 rBot；圆角不超过柱宽一半与实际高度一半。 */
export function roundedBarPath(x: number, yTop: number, w: number, h: number, rTop = 999, rBot = 0): string {
  const hh = Math.max(0, h);
  if (hh <= 0.01) return '';
  const rt = Math.min(rTop, w / 2, hh / 2);
  const rb = Math.min(rBot, w / 2, hh / 2);
  const yB = yTop + hh;
  return [
    `M ${r1(x)} ${r1(yB - rb)}`,
    rb > 0 ? `Q ${r1(x)} ${r1(yB)} ${r1(x + rb)} ${r1(yB)}` : '',
    `L ${r1(x + w - rb)} ${r1(yB)}`,
    rb > 0 ? `Q ${r1(x + w)} ${r1(yB)} ${r1(x + w)} ${r1(yB - rb)}` : '',
    `L ${r1(x + w)} ${r1(yTop + rt)}`,
    rt > 0 ? `Q ${r1(x + w)} ${r1(yTop)} ${r1(x + w - rt)} ${r1(yTop)}` : '',
    `L ${r1(x + rt)} ${r1(yTop)}`,
    rt > 0 ? `Q ${r1(x)} ${r1(yTop)} ${r1(x)} ${r1(yTop + rt)}` : '',
    'Z',
  ].join(' ');
}

/** 水平圆角条：左右圆角 rL / rR，圆角不超过条高一半与实际长度一半。 */
export function roundedHBarPath(x: number, y: number, len: number, h: number, rL = 999, rR = 999): string {
  const ll = Math.max(0, len);
  if (ll <= 0.01) return '';
  const rl = Math.min(rL, h / 2, ll / 2);
  const rr = Math.min(rR, h / 2, ll / 2);
  const xR = x + ll;
  return [
    `M ${r1(x + rl)} ${r1(y)}`,
    `L ${r1(xR - rr)} ${r1(y)}`,
    rr > 0 ? `Q ${r1(xR)} ${r1(y)} ${r1(xR)} ${r1(y + rr)}` : '',
    `L ${r1(xR)} ${r1(y + h - rr)}`,
    rr > 0 ? `Q ${r1(xR)} ${r1(y + h)} ${r1(xR - rr)} ${r1(y + h)}` : '',
    `L ${r1(x + rl)} ${r1(y + h)}`,
    rl > 0 ? `Q ${r1(x)} ${r1(y + h)} ${r1(x)} ${r1(y + h - rl)}` : '',
    `L ${r1(x)} ${r1(y + rl)}`,
    rl > 0 ? `Q ${r1(x)} ${r1(y)} ${r1(x + rl)} ${r1(y)}` : '',
    'Z',
  ].join(' ');
}

/** 两个 #rrggbb 颜色线性插值。 */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (pa >> 16) & 255;
  const ag = (pa >> 8) & 255;
  const ab = pa & 255;
  const br = (pb >> 16) & 255;
  const bg = (pb >> 8) & 255;
  const bb = pb & 255;
  const c = (u: number, v: number) => Math.round(u + (v - u) * k);
  return `#${[c(ar, br), c(ag, bg), c(ab, bb)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}