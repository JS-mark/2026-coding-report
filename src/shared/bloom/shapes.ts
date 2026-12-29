/**
 * Bloom 形状路径生成器：饱满、不对称、略有卷曲的纸艺花瓣与叶片。
 * 坐标约定：原点 (0,0) 为花心/叶柄，花瓣与叶片向 -y 方向伸展。
 */
export const r1 = (n: number): number => Math.round(n * 10) / 10;

/** 单瓣纸艺花瓣：宽厚、顶部略偏、肩部饱满。 */
export function petalBody(len = 100, wid = 66, skew = 0.06): string {
  const w = wid / 2;
  const sx = skew * len;
  return [
    'M 0 0',
    `C ${r1(-w * 1.18)} ${r1(-len * 0.2)} ${r1(-w * 1.3)} ${r1(-len * 0.68)} ${r1(-w * 0.56 + sx * 0.4)} ${r1(-len * 0.93)}`,
    `C ${r1(-w * 0.2 + sx)} ${r1(-len * 1.07)} ${r1(w * 0.24 + sx)} ${r1(-len * 1.08)} ${r1(w * 0.52 + sx)} ${r1(-len * 0.94)}`,
    `C ${r1(w * 1.16)} ${r1(-len * 0.72)} ${r1(w * 1.2)} ${r1(-len * 0.28)} 0 0`,
    'Z',
  ].join(' ');
}

/** 花瓣卷边（右侧微微翻折的亮面），叠在花瓣本体上形成纸张层叠。 */
export function petalCurl(len = 100, wid = 66, skew = 0.06): string {
  const w = wid / 2;
  const sx = skew * len;
  return [
    `M ${r1(w * 0.12)} ${r1(-len * 0.16)}`,
    `C ${r1(w * 0.68)} ${r1(-len * 0.3)} ${r1(w * 0.98)} ${r1(-len * 0.6)} ${r1(w * 0.74 + sx)} ${r1(-len * 0.86)}`,
    `C ${r1(w * 0.52 + sx)} ${r1(-len * 0.7)} ${r1(w * 0.34)} ${r1(-len * 0.44)} ${r1(w * 0.12)} ${r1(-len * 0.16)}`,
    'Z',
  ].join(' ');
}

/** 花瓣根部柔和阴影（靠近花心的内凹处）。 */
export function petalBaseShade(len = 100, wid = 66): string {
  const w = wid / 2;
  return [
    'M 0 0',
    `C ${r1(-w * 0.5)} ${r1(-len * 0.14)} ${r1(-w * 0.34)} ${r1(-len * 0.4)} 0 ${r1(-len * 0.42)}`,
    `C ${r1(w * 0.34)} ${r1(-len * 0.4)} ${r1(w * 0.5)} ${r1(-len * 0.14)} 0 0`,
    'Z',
  ].join(' ');
}

/** 鼠尾草绿叶：尖椭圆、略弯，卷边。 */
export function leafPath(len = 130, wid = 58, bend = 0.16): string {
  const w = wid / 2;
  return [
    'M 0 0',
    `C ${r1(-w * 0.9)} ${r1(-len * 0.2)} ${r1(-w * 0.86)} ${r1(-len * 0.66)} ${r1(bend * len)} ${r1(-len)}`,
    `C ${r1(w * 0.74 + bend * len * 0.4)} ${r1(-len * 0.7)} ${r1(w * 0.66)} ${r1(-len * 0.24)} 0 0`,
    'Z',
  ].join(' ');
}

/** 叶片受光半侧（左上方向偏亮）。 */
export function leafLight(len = 130, wid = 58, bend = 0.16): string {
  const w = wid / 2;
  return [
    'M 0 0',
    `C ${r1(-w * 0.9)} ${r1(-len * 0.2)} ${r1(-w * 0.86)} ${r1(-len * 0.66)} ${r1(bend * len)} ${r1(-len)}`,
    `C ${r1(-w * 0.12 + bend * len * 0.5)} ${r1(-len * 0.62)} ${r1(-w * 0.08)} ${r1(-len * 0.25)} 0 0`,
    'Z',
  ].join(' ');
}

/** 叶片卷边（右侧翻起的一条弧形亮面）。 */
export function leafCurl(len = 130, wid = 58, bend = 0.16): string {
  const w = wid / 2;
  return [
    `M ${r1(w * 0.12)} ${r1(-len * 0.2)}`,
    `C ${r1(w * 0.62)} ${r1(-len * 0.36)} ${r1(w * 0.66 + bend * len * 0.4)} ${r1(-len * 0.72)} ${r1(bend * len)} ${r1(-len)}`,
    `C ${r1(w * 0.42 + bend * len * 0.5)} ${r1(-len * 0.68)} ${r1(w * 0.3)} ${r1(-len * 0.44)} ${r1(w * 0.12)} ${r1(-len * 0.2)}`,
    'Z',
  ].join(' ');
}

/** 叶脉（一条柔和的中脉，非装饰线条系统）。 */
export function leafVein(len = 130, wid = 58, bend = 0.16): string {
  void wid;
  return `M 0 0 Q ${r1(bend * len * 0.5)} ${r1(-len * 0.5)} ${r1(bend * len)} ${r1(-len)}`;
}

/** 圆润云朵轮廓（用于 clipPath 或 path）：给出宽高，生成多圆拱的 blob 路径。 */
export function cloudPath(w: number, h: number): string {
  const r = h * 0.5;
  return [
    `M ${r1(r)} 0`,
    `C ${r1(w * 0.3)} 0 ${r1(w * 0.36)} ${r1(-h * 0.02)} ${r1(w * 0.44)} ${r1(h * 0.05)}`,
    `C ${r1(w * 0.5)} ${r1(-h * 0.22)} ${r1(w * 0.7)} ${r1(-h * 0.24)} ${r1(w * 0.76)} ${r1(h * 0.03)}`,
    `C ${r1(w * 0.88)} ${r1(-h * 0.08)} ${r1(w * 0.98)} ${r1(h * 0.04)} ${r1(w - r)} ${r1(h * 0.2)}`,
    `C ${r1(w)} ${r1(h * 0.34)} ${r1(w * 0.94)} ${r1(h * 0.5)} ${r1(w - r * 1.05)} ${r1(h * 0.5)}`,
    `L ${r1(r * 1.05)} ${r1(h * 0.5)}`,
    `C ${r1(r * 0.35)} ${r1(h * 0.5)} ${r1(0)} ${r1(h * 0.36)} 0 ${r1(h * 0.26)}`,
    `C 0 ${r1(h * 0.12)} ${r1(r * 0.2)} 0 ${r1(r)} 0`,
    'Z',
  ].join(' ');
}

/** 柔软不规则圆角色块（大面积有机装饰底）。 */
export function blobPath(size = 200, seed = 1, wobble = 0.08): string {
  const pts: Array<[number, number]> = [];
  const n = 9;
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 233280 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = size * (0.5 + (rnd() - 0.5) * wobble * 2);
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M ${r1(m0[0])} ${r1(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q ${r1(p[0])} ${r1(p[1])} ${r1(m[0])} ${r1(m[1])}`;
  }
  return d + ' Z';
}

/** 太阳光芒（短圆角射线组），count 条，围绕半径 r 分布。 */
export function sunRays(cx: number, cy: number, r: number, len: number, count = 12, spread = 1): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const a = ((i / count) * 360 + 15) * (Math.PI / 180);
    const x1 = cx + Math.cos(a) * r;
    const y1 = cy + Math.sin(a) * r;
    const x2 = cx + Math.cos(a) * (r + len * spread * (i % 2 === 0 ? 1 : 0.72));
    const y2 = cy + Math.sin(a) * (r + len * spread * (i % 2 === 0 ? 1 : 0.72));
    out.push(`M ${r1(x1)} ${r1(y1)} L ${r1(x2)} ${r1(y2)}`);
  }
  return out.join(' ');
}