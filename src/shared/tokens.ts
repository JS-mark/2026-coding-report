/**
 * V2.1 最终设计令牌。
 * 颜色、字体、影片画板与缓动工具。网页 CSS 变量镜像同一组值。
 */
export const COLORS = {
  /* 背景 */
  paper: '#FFFAF0',
  sun: '#FFF5DA',
  peach: '#FFF0E5',
  meadow: '#F1F7E9',
  sky: '#EDF7FC',
  lavender: '#F7F3FC',
  /* 文字 */
  ink: '#153E32',
  muted: '#426054',
  /* 数据实色 */
  dataGreen: '#599559',
  dataOrange: '#D76A13',
  dataBlue: '#4681A4',
  dataLilac: '#8D71B6',
  /* 装饰 */
  flowerYellow: '#FFCE55',
  flowerOrange: '#FFA56B',
  leaf: '#A9C783',
  ringTrack: '#DCE8D4',
  calendar: '#FFFDF8',
  white: '#FFFFFF',
} as const;

export const FONT = {
  /** 英文及数字：DM Sans */
  display: "'DM Sans', 'Noto Sans SC', system-ui, sans-serif",
  /** 中文标题：思源宋体 SC 600 */
  serifCn: "'Noto Serif SC', 'Songti SC', serif",
  /** 中文正文：思源黑体 SC 400–500 */
  sansCn: "'Noto Sans SC', 'PingFang SC', sans-serif",
} as const;

/** 影片画板 1920×1080；核心内容 x 180–1740、y 108–972。 */
export const FILM = {
  W: 1920,
  H: 1080,
  FPS: 30,
  LEFT: 180,
  RIGHT: 1740,
  TOP: 108,
  BOTTOM: 972,
} as const;

/** 字号/行高（px）：[1440 网页 D, 1920 影片 F, 390 手机 M, 320 手机 S] */
export type TypeBp = 'D' | 'F' | 'M' | 'S';
export type TypeSize = readonly [number, number];

export const TYPE: Record<'K' | 'H' | 'T' | 'N' | 'M' | 'B' | 'R' | 'V' | 'L' | 'E', Record<TypeBp, TypeSize>> = {
  K: { D: [20, 32], F: [30, 44], M: [15, 24], S: [14, 22] },
  H: { D: [84, 116], F: [112, 152], M: [48, 68], S: [42, 60] },
  T: { D: [36, 52], F: [48, 68], M: [26, 38], S: [22, 32] },
  N: { D: [144, 176], F: [198, 238], M: [84, 106], S: [70, 88] },
  M: { D: [96, 120], F: [132, 160], M: [58, 74], S: [48, 62] },
  B: { D: [24, 36], F: [34, 48], M: [18, 28], S: [16, 24] },
  R: { D: [22, 34], F: [30, 46], M: [16, 24], S: [14, 22] },
  V: { D: [28, 40], F: [40, 54], M: [20, 28], S: [18, 26] },
  L: { D: [16, 24], F: [26, 36], M: [14, 22], S: [12, 20] },
  E: { D: [56, 78], F: [76, 104], M: [32, 46], S: [26, 38] },
};

/** 主数字字距 -0.035em；中文标题字距 0；等宽数字。 */
export const NUM_STYLE = { letterSpacing: '-0.035em', fontFeatureSettings: '"tnum" 1, "lnum" 1', fontVariantNumeric: 'tabular-nums lining-nums' } as const;
export const LABEL_NUM_STYLE = { fontFeatureSettings: '"tnum" 1, "lnum" 1', fontVariantNumeric: 'tabular-nums lining-nums' } as const;

export const unitGap = (bp: TypeBp): number => (bp === 'D' || bp === 'F' ? 16 : 8);

export type EaseTuple = readonly [number, number, number, number];

export const EASE: { out: EaseTuple; inOut: EaseTuple; bloom: EaseTuple } = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  /** 舒展后轻微回落（装饰花，最大超调 2.5%） */
  bloom: [0.34, 1.12, 0.5, 1],
};

/** 三次贝塞尔缓动（二分法求值）；t ≤ 0 → 0，t ≥ 1 → 1。 */
export function evalCubicBezier(t: number, b: EaseTuple): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = b;
  const sx = (u: number) => 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const sy = (u: number) => 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
  let lo = 0;
  let hi = 1;
  let u = t;
  for (let i = 0; i < 22; i++) {
    const x = sx(u);
    if (Math.abs(x - t) < 1e-5) break;
    if (x < t) lo = u;
    else hi = u;
    u = (lo + hi) / 2;
  }
  return sy(u);
}

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const prog = (a: number, b: number, x: number): number => clamp01((x - a) / (b - a));
/** 带缓动的区间进度。 */
export const eased = (a: number, b: number, x: number, curve: EaseTuple = EASE.out): number =>
  evalCubicBezier(prog(a, b, x), curve);
/** 帧区间线性进度（用于严格动作的起止，例如逐根生长间隔）。 */
export const span = (a: number, b: number, x: number): number => prog(a, b, x);