import React, { useId } from 'react';
import { FONT, LABEL_NUM_STYLE } from '../tokens';
import { fmtInt, pct1, pad2 } from '../derived';

/**
 * V2.1 统一纸艺风格共享组件：
 * 提供 G / defs / plate / fold / barPlot / body。
 * 六章 01 年度提交、03 月份、04 特别的一天、06 小时、07 个人项目、08 GitHub 贡献。
 * Web 与 Remotion 共用同一组件；F 使用 D 画板经 translate(96,0) scale(1.2) 绘制在 1920×1080 背景上。
 * 动态数据一律来自传入 props（display projection 派生），不写死参考数值。
 */
export type UniBp = 'D' | 'F' | 'M' | 'S';

export const UNI_INK = '#183F35';

/** 章节背景径向渐变（与参考 SVG defs 的 radialGradient 等价；全宽铺满避免画板硬边）。 */
export const UNIFIED_BG = {
  paper: 'radial-gradient(100% 100% at 24% 18%, #FFFDF7 0%, #FFF4E9 100%)',
  sun: 'radial-gradient(100% 100% at 15% 12%, #FFFDF5 0%, #FFF2D8 100%)',
  sky: 'radial-gradient(100% 100% at 20% 10%, #F9FDFC 0%, #EDF7F8 100%)',
  lav: 'radial-gradient(100% 100% at 20% 10%, #FFFCFC 0%, #F3EFF8 100%)',
} as const;

const SANS_STACK = "'DM Sans', 'Noto Sans SC', 'PingFang SC', sans-serif";
const SVG_STYLE: React.CSSProperties = { position: 'absolute', left: 0, top: 0, display: 'block', maxWidth: 'none', overflow: 'visible' };
const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const textGroupStyle = (t: number): React.CSSProperties => {
  const k = clamp(t);
  return { opacity: 0.75 + 0.25 * k, transform: `translateY(${(1 - k) * 8}px)` };
};
const growAt = (grow: number | number[] | undefined, i: number): number => {
  if (grow == null) return 1;
  if (typeof grow === 'number') return clamp(grow);
  return clamp(grow[i] ?? 1);
};

type Triple = [number, number, number];
type Plate5 = [number, number, number, number, number];
/** 柱图几何 [x, base, W, H, bw, fs, ly] */
type Plot7 = [number, number, number, number, number, number, number];

export interface TotalGeo {
  card: Plate5;
  k: Triple;
  n: Triple;
  u: Triple;
}
export interface MonthGeo {
  p: Plate5;
  l: Triple;
  n: Triple;
  u: Triple;
  ptext: Triple;
  plot: Plot7;
}
export interface HourGeo {
  p: Plate5;
  n: Triple;
  u: Triple;
  plot: Plot7;
}
export interface PeakGeo {
  p: Plate5;
  cal: Plate5;
  m: Triple;
  d: Triple;
  n: Triple;
  u: Triple;
  pct: Triple;
}
export interface ProjectsGeo {
  p: Plate5;
  row: number[];
  label: number;
  value: number;
  barX: number;
  barW: number;
  barH: number;
  barDy?: number;
  fs: number;
  ns: number;
}
export interface GithubGeo {
  n: Triple;
  note: Triple;
  p: Plate5;
  row: number[];
  label: number;
  value: number;
  fs: number;
  ns: number;
}
export interface UniGeo {
  w: number;
  h: number;
  heading: Triple;
  total: TotalGeo;
  month: MonthGeo;
  hour: HourGeo;
  peak: PeakGeo;
  projects: ProjectsGeo;
  github: GithubGeo;
}

/** 精确复制 render-unified.mjs 的 G（D/M/S）；F 复用 D 并整体做 translate(96,0) scale(1.2)。 */
const G: Record<'D' | 'M' | 'S', UniGeo> = {
  D: {
    w: 1440,
    h: 900,
    heading: [160, 163, 52],
    total: { card: [160, 284, 1120, 360, 40], k: [210, 342, 27], n: [202, 467, 144], u: [210, 585, 30] },
    month: { p: [660, 245, 620, 400, 40], l: [160, 276, 27], n: [154, 365, 100], u: [160, 435, 26], ptext: [160, 495, 25], plot: [690, 572, 560, 240, 32, 15, 605] },
    hour: { p: [660, 245, 620, 400, 40], n: [154, 340, 104], u: [160, 434, 27], plot: [690, 572, 560, 240, 14, 15, 605] },
    peak: { p: [160, 284, 1120, 400, 40], cal: [222, 320, 300, 318, 32], m: [372, 390, 28], d: [372, 485, 100], n: [640, 414, 112], u: [648, 500, 30], pct: [648, 565, 25] },
    projects: { p: [160, 254, 1120, 444, 40], row: [330, 422, 514, 606], label: 204, value: 1232, barX: 480, barW: 600, barH: 32, fs: 25, ns: 30 },
    github: { n: [154, 356, 132], note: [160, 454, 25], p: [735, 240, 545, 456, 40], row: [294, 360, 426, 492, 558, 624], label: 779, value: 1232, fs: 25, ns: 30 },
  },
  M: {
    w: 390,
    h: 844,
    heading: [24, 120, 36],
    total: { card: [24, 225, 342, 350, 28], k: [48, 282, 20], n: [44, 394, 86], u: [48, 493, 25] },
    month: { p: [24, 378, 342, 324, 30], l: [24, 190, 22], n: [20, 253, 68], u: [204, 263, 20], ptext: [24, 320, 20], plot: [42, 650, 306, 230, 16, 11, 675] },
    hour: { p: [24, 358, 342, 344, 30], n: [20, 230, 72], u: [24, 295, 23], plot: [42, 650, 306, 240, 8, 11, 675] },
    peak: { p: [24, 200, 342, 538, 28], cal: [90, 240, 210, 222, 25], m: [195, 286, 20], d: [195, 365, 76], n: [54, 538, 76], u: [54, 608, 22], pct: [54, 663, 19] },
    projects: { p: [24, 187, 342, 506, 30], row: [260, 373, 486, 599], label: 46, value: 344, barX: 46, barW: 296, barH: 20, barDy: 28, fs: 17, ns: 22 },
    github: { n: [20, 211, 76], note: [24, 273, 18], p: [24, 326, 342, 399, 30], row: [374, 434, 494, 554, 614, 674], label: 48, value: 342, fs: 18, ns: 21 },
  },
  S: {
    w: 320,
    h: 568,
    heading: [20, 76, 30],
    total: { card: [20, 151, 280, 288, 24], k: [40, 199, 17], n: [36, 296, 68], u: [40, 378, 20] },
    month: { p: [20, 272, 280, 250, 24], l: [20, 129, 17], n: [17, 185, 56], u: [177, 193, 15], ptext: [20, 232, 17], plot: [34, 477, 252, 164, 14, 10, 497] },
    hour: { p: [20, 264, 280, 258, 24], n: [17, 165, 56], u: [20, 225, 18], plot: [34, 477, 252, 174, 7, 10, 497] },
    peak: { p: [20, 132, 280, 396, 24], cal: [76, 154, 168, 160, 22], m: [160, 186, 17], d: [160, 249, 63], n: [42, 377, 64], u: [42, 437, 18], pct: [42, 477, 16] },
    projects: { p: [20, 124, 280, 398, 24], row: [176, 271, 366, 461], label: 36, value: 284, barX: 36, barW: 248, barH: 15, barDy: 20, fs: 15, ns: 18 },
    github: { n: [17, 144, 62], note: [20, 195, 16], p: [20, 233, 280, 291, 24], row: [263, 309, 355, 401, 447, 493], label: 38, value: 282, fs: 15, ns: 18 },
  },
};

export function geoOf(bp: UniBp): UniGeo {
  return G[bp === 'F' ? 'D' : bp];
}

/* ============================ 基础绘制 ============================ */

/** 单行文字：x 为锚点横坐标，cy 为垂直中心（对应参考 SVG dominant-baseline="middle"）。 */
export interface TxtProps {
  x: number;
  cy: number;
  size: number;
  weight?: number;
  serif?: boolean;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
  dy?: number;
  role?: string;
  children: React.ReactNode;
}
const Txt: React.FC<TxtProps> = ({ x, cy, size, weight = 500, serif, color = UNI_INK, anchor = 'start', opacity = 1, dy = 0, role, children }) => {
  const h = Math.round(size * 1.34);
  const tx = anchor === 'middle' ? 'translateX(-50%)' : anchor === 'end' ? 'translateX(-100%)' : '';
  const style: React.CSSProperties = {
    position: 'absolute',
    left: x,
    top: cy - h / 2,
    height: h,
    lineHeight: `${h}px`,
    fontFamily: serif ? FONT.serifCn : SANS_STACK,
    fontWeight: weight,
    fontSize: size,
    color,
    whiteSpace: 'nowrap',
    opacity,
    transform: `${tx} translateY(${dy}px)`.trim(),
    ...(weight >= 700 ? { letterSpacing: '-0.035em', fontFeatureSettings: '"tnum" 1, "lnum" 1' } : null),
  };
  return (
    <div data-text={role} style={style}>
      {children}
    </div>
  );
};

/** 画板容器：网页用 D/M/S 画板；影片 F 使用 D 几何并施加 translate(96px,0) scale(1.2)。背景由外部（章节/Stage）全幅铺设。 */
const Frame: React.FC<{ bp: UniBp; ch: string; children: React.ReactNode }> = ({ bp, ch, children }) => {
  const g = geoOf(bp);
  const isF = bp === 'F';
  return (
    <div data-refined={`unified-${ch}`} data-bp={bp} style={{ position: 'absolute', inset: 0 }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: g.w,
          height: g.h,
          ...(isF ? { transform: 'translate(96px, 0px) scale(1.2)', transformOrigin: '0 0' } : null),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** 参考 defs()：渐变与投影（id 按组件实例唯一化）。 */
const Defs: React.FC<{ uid: string; fold?: Plate5 }> = ({ uid, fold }) => (
  <defs>
    <linearGradient id={`${uid}gold`} x1="0" x2="0.95" y1="0" y2="1">
      <stop stopColor="#FFF0CA" />
      <stop offset="1" stopColor="#F6D69B" />
    </linearGradient>
    <linearGradient id={`${uid}fold`} x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#FFFFFF" stopOpacity="0.58" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.08" />
    </linearGradient>
    <linearGradient id={`${uid}sage`} x1="0" x2="0" y1="0" y2="1">
      <stop stopColor="#A5C9A2" />
      <stop offset="1" stopColor="#75AC78" />
    </linearGradient>
    <linearGradient id={`${uid}peach`} x1="0" x2="0" y1="0" y2="1">
      <stop stopColor="#FFD2A4" />
      <stop offset="1" stopColor="#E8A064" />
    </linearGradient>
    <linearGradient id={`${uid}aqua`} x1="0" x2="0" y1="0" y2="1">
      <stop stopColor="#B8DCE1" />
      <stop offset="1" stopColor="#75ACB8" />
    </linearGradient>
    <linearGradient id={`${uid}lilac`} x1="0" x2="1" y1="0" y2="0">
      <stop stopColor="#DCCDEB" />
      <stop offset="1" stopColor="#AF9BC9" />
    </linearGradient>
    <linearGradient id={`${uid}barShade`} x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#FFFFFF" stopOpacity="0.2" />
      <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor="#53735B" stopOpacity="0.14" />
    </linearGradient>
    <filter id={`${uid}shadow`} x="-0.2" y="-0.2" width="1.4" height="1.5">
      <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#53735B" floodOpacity="0.15" />
      <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#738A6B" floodOpacity="0.07" />
    </filter>
    <filter id={`${uid}warmshadow`} x="-0.2" y="-0.2" width="1.4" height="1.5">
      <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#AA8054" floodOpacity="0.18" />
      <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#B9926B" floodOpacity="0.07" />
    </filter>
    {fold ? (
      <clipPath id={`${uid}paperFold`}>
        <rect x={fold[0]} y={fold[1]} width={fold[2]} height={fold[3]} rx={fold[4]} fill="#FFFFFF" />
      </clipPath>
    ) : null}
  </defs>
);

/** V3 拟物纸板：同形厚边底层 + 紧接触影/宽影 + 顶部淡白内反光；数据与圆角不变。 */
const Plate: React.FC<{ uid: string; p: Plate5; fill: string; kind: string; bp?: UniBp }> = ({ uid, p, fill, kind, bp = 'D' }) => {
  const depth = bp === 'M' ? 5 : bp === 'S' ? 3 : 8;
  const rim = bp === 'D' || bp === 'F' ? 2 : 1;
  const tone = /total|peak|calendar/.test(kind) ? '#E6CFA5' : /projects/.test(kind) ? '#D9CEE8' : '#B5CABF';
  const toneOp = /total|peak|calendar|projects/.test(kind) ? 0.45 : 0.42;
  return (
    <g data-plate-group={kind}>
      <rect data-plate-depth={kind} x={p[0]} y={p[1] + depth} width={p[2]} height={p[3]} rx={p[4]} fill={tone} opacity={toneOp} />
      <rect data-plate={kind} x={p[0]} y={p[1]} width={p[2]} height={p[3]} rx={p[4]} fill={fill} filter={`url(#${uid}${/total|peak|calendar/.test(kind) ? 'warmshadow' : 'shadow'})`} />
      <rect data-plate-rim={kind} x={p[0] + p[4] * 0.5} y={p[1] + rim * 0.5} width={p[2] - p[4]} height={rim} rx={rim / 2} fill="#FFFDF5" opacity={0.6} />
    </g>
  );
};

/** 参考 fold()：纸片内弧形双色叠层，严格裁切在面板内。 */
const Fold: React.FC<{ uid: string; p: Plate5 }> = ({ uid, p }) => {
  const [x, y, w, h] = p;
  const e1 = { cx: x + w * 0.99, cy: y + h * 0.9, rx: w * 0.36, ry: h * 0.48 };
  const e2 = { cx: x + w * 1.05, cy: y + h * 0.95, rx: w * 0.22, ry: h * 0.69 };
  return (
    <g clipPath={`url(#${uid}paperFold)`}>
      <ellipse cx={e1.cx} cy={e1.cy} rx={e1.rx} ry={e1.ry} transform={`rotate(-27 ${e1.cx} ${e1.cy})`} fill={`url(#${uid}fold)`} />
      <ellipse cx={e2.cx} cy={e2.cy} rx={e2.rx} ry={e2.ry} transform={`rotate(38 ${e2.cx} ${e2.cy})`} fill="#FFFFFF" opacity={0.21} />
    </g>
  );
};

/** 参考 barPlot()：柱条上下圆润 r=min(bw/2, h/2)，选中柱珊瑚渐变、其余绿/天青渐变。 */
const BarPlotSvg: React.FC<{
  uid: string;
  plot: Plot7;
  values: number[];
  selected: number;
  kind: 'm' | 'h';
  grow: number | number[];
  labelOpacity: number;
  labelDy: number;
}> = ({ uid, plot, values, selected, kind, grow, labelOpacity, labelDy }) => {
  const [x, base, W, H, bw, fs, ly] = plot;
  const step = W / values.length;
  const max = Math.max(...values, 1);
  return (
    <>
      {values.map((v, i) => {
        const hh = (H * v / max) * growAt(grow, i);
        if (hh <= 0.01) return null;
        const xx = x + (i + 0.5) * step - bw / 2;
        const fill = i === selected ? `url(#${uid}peach)` : kind === 'm' ? `url(#${uid}sage)` : `url(#${uid}aqua)`;
        const rr = Math.min(bw / 2, hh / 2);
        const capW = Math.min(2.5, bw * 0.25);
        return (
          <g key={`b${i}`} data-bar-group={i} data-selected={i === selected ? 'true' : 'false'} style={{ transition: 'transform 140ms ease-out', transform: i === selected ? 'translateY(-1px)' : 'translateY(0)' }}>
            {/* V3 压模纸柱：右下微厚边、左上渐变亮面、圆帽反光；柱长/基线/命中层不变 */}
            <rect x={xx + 1} y={base - hh + 2} width={bw} height={hh} rx={rr} fill={i === selected ? '#AA8054' : '#53735B'} opacity={0.13} />
            <rect data-bar={i} x={xx} y={base - hh} width={bw} height={hh} rx={rr} fill={fill} />
            <rect x={xx} y={base - hh} width={bw} height={hh} rx={rr} fill={`url(#${uid}barShade)`} />
            {hh > capW * 2 ? <rect x={xx + bw * 0.22} y={base - hh + Math.min(3, rr * 0.5)} width={capW} height={Math.max(1, hh * 0.5)} rx={capW / 2} fill="#FFFDF5" opacity={i === selected ? 0.34 : 0.22} /> : null}
            <rect x={xx + 1} y={base - Math.min(2, hh)} width={Math.max(0, bw - 2)} height={Math.min(2, hh)} rx={1} fill="#53735B" opacity={0.1} />
          </g>
        );
      })}
      {values.map((_, i) => {
        if (kind === 'h' && ![0, 6, 12, 18, 23].includes(i)) return null;
        const cx = x + (i + 0.5) * step;
        return (
          <text
            key={`l${i}`}
            x={cx}
            y={ly + labelDy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily={SANS_STACK}
            fontWeight={500}
            fontSize={fs}
            fill={UNI_INK}
            opacity={labelOpacity}
            style={LABEL_NUM_STYLE}
          >
            {String(kind === 'm' ? i + 1 : i).padStart(2, '0')}
          </text>
        );
      })}
    </>
  );
};

/* ============================ 01 年度提交 ============================ */
export interface TotalCardProps {
  bp: UniBp;
  /** 展示值（影片计数过程中传入中间值，网页传真实总量） */
  total: number;
  /** 文字进度 0..1（网页恒 1；影片 0–10f） */
  textT?: number;
  /** 纸片图形进度 0..1：scale(.96→1)+opacity(.86→1)（网页 320ms；影片 0–26f） */
  cardT?: number;
}

export const TotalCard: React.FC<TotalCardProps> = ({ bp, total, textT = 1, cardT = 1 }) => {
  const g = geoOf(bp);
  const a = g.total;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tT = clamp(textT);
  const cT = clamp(cardT);
  const [px, py, pw, ph] = a.card;
  const cx = px + pw / 2;
  const cy = py + ph / 2;
  const s = 0.96 + 0.04 * cT;
  const op = 0.86 + 0.14 * cT;
  return (
    <Frame bp={bp} ch="01">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} fold={a.card} />
        <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <Plate uid={uid} p={a.card} fill={`url(#${uid}gold)`} kind="total" bp={bp} />
          <Fold uid={uid} p={a.card} />
        </g>
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(tT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="total-title">
          年度提交
        </Txt>
        <Txt x={a.k[0]} cy={a.k[1]} size={a.k[2]} weight={500} role="total-label">
          本机 Git
        </Txt>
        <Txt x={a.n[0]} cy={a.n[1]} size={a.n[2]} weight={700} role="total-num">
          {fmtInt(total)}
        </Txt>
        <Txt x={a.u[0]} cy={a.u[1]} size={a.u[2]} weight={500} role="total-unit">
          次提交
        </Txt>
      </div>
    </Frame>
  );
};

/* ============================ 03 月份 ============================ */
export interface MonthBoardProps {
  bp: UniBp;
  monthly: number[];
  total: number;
  /** 当前选中月份（0–11）；网页随交互切换，影片固定为峰值月 */
  selected: number;
  textT?: number;
  /** 图板整体进度（仅 opacity .86→1；影片 0–10f，网页恒 1） */
  plateT?: number;
  /** 柱体生长比例：网页统一 0.85→1；影片逐根 0+ i → 16 + i */
  barGrow?: number | number[];
}

export const MonthBoard: React.FC<MonthBoardProps> = ({ bp, monthly, total, selected, textT = 1, plateT = 1, barGrow = 1 }) => {
  const g = geoOf(bp);
  const a = g.month;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tT = clamp(textT);
  const pT = clamp(plateT);
  const sel = Math.max(0, Math.min(monthly.length - 1, selected));
  const count = monthly[sel] ?? 0;
  const pct = pct1(count, total);
  return (
    <Frame bp={bp} ch="03">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} />
        <g opacity={0.86 + 0.14 * pT}>
          <Plate uid={uid} p={a.p} fill="#FFFDF7" kind="month" bp={bp} />
        </g>
        <BarPlotSvg uid={uid} plot={a.plot} values={monthly} selected={sel} kind="m" grow={barGrow} labelOpacity={0.75 + 0.25 * tT} labelDy={(1 - tT) * 8} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(tT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="month-title">
          月份
        </Txt>
        <Txt x={a.l[0]} cy={a.l[1]} size={a.l[2]} weight={500} role="month-name">
          {`${sel + 1} 月`}
        </Txt>
        <Txt x={a.n[0]} cy={a.n[1]} size={a.n[2]} weight={700} role="month-val">
          {fmtInt(count)}
        </Txt>
        <Txt x={a.u[0]} cy={a.u[1]} size={a.u[2]} weight={500} role="month-unit">
          次提交
        </Txt>
        <Txt x={a.ptext[0]} cy={a.ptext[1]} size={a.ptext[2]} weight={500} role="month-pct">
          {`占总提交的 ${pct.toFixed(1)}%`}
        </Txt>
      </div>
    </Frame>
  );
};

/* ============================ 04 特别的一天 ============================ */
const MONTH_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'] as const;

export interface PeakBoardProps {
  bp: UniBp;
  /** 月份（1–12）与日号，来自 peakDate */
  month: number;
  day: number;
  /** 当日提交数与所在月提交数（用于真实占比） */
  count: number;
  monthCount: number;
  textT?: number;
  /** 暖黄大纸片进度（scale .96→1 + opacity .86→1） */
  cardT?: number;
  /** 日历纸片进度（translateY 12px→0 + opacity .86→1；影片 0–22f） */
  calT?: number;
}

export const PeakBoard: React.FC<PeakBoardProps> = ({ bp, month, day, count, monthCount, textT = 1, cardT = 1, calT = 1 }) => {
  const g = geoOf(bp);
  const a = g.peak;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tT = clamp(textT);
  const cT = clamp(cardT);
  const kT = clamp(calT);
  const [px, py, pw, ph] = a.p;
  const cx = px + pw / 2;
  const cy = py + ph / 2;
  const s = 0.96 + 0.04 * cT;
  const cardOp = 0.86 + 0.14 * cT;
  const pct = pct1(count, monthCount);
  const monthCn = MONTH_CN[Math.max(0, Math.min(11, month - 1))];
  return (
    <Frame bp={bp} ch="04">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} fold={a.p} />
        <g opacity={cardOp} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <Plate uid={uid} p={a.p} fill={`url(#${uid}gold)`} kind="peak-card" bp={bp} />
          <Fold uid={uid} p={a.p} />
        </g>
        <g transform={`translate(0 ${(1 - kT) * 12})`} opacity={0.86 + 0.14 * kT}>
          <Plate uid={uid} p={a.cal} fill="#FFFDF7" kind="calendar" bp={bp} />
        </g>
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(tT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="peak-title">
          特别的一天
        </Txt>
        <Txt x={a.m[0]} cy={a.m[1]} size={a.m[2]} weight={500} anchor="middle" role="cal-month">
          {`${month} 月`}
        </Txt>
        <Txt x={a.d[0]} cy={a.d[1]} size={a.d[2]} weight={700} anchor="middle" role="cal-day">
          {`${day} 日`}
        </Txt>
        <Txt x={a.n[0]} cy={a.n[1]} size={a.n[2]} weight={700} role="peak-num">
          {fmtInt(count)}
        </Txt>
        <Txt x={a.u[0]} cy={a.u[1]} size={a.u[2]} weight={500} role="peak-unit">
          次提交
        </Txt>
        <Txt x={a.pct[0]} cy={a.pct[1]} size={a.pct[2]} weight={500} role="peak-pct">
          {`占${monthCn}月的 ${pct.toFixed(1)}%`}
        </Txt>
      </div>
    </Frame>
  );
};

/* ============================ 06 小时 ============================ */
export interface HourBoardProps {
  bp: UniBp;
  hourly: number[];
  /** 当前选中小时（0–23）；网页随交互切换，影片固定为峰值小时 */
  selected: number;
  textT?: number;
  plateT?: number;
  barGrow?: number | number[];
}

export const HourBoard: React.FC<HourBoardProps> = ({ bp, hourly, selected, textT = 1, plateT = 1, barGrow = 1 }) => {
  const g = geoOf(bp);
  const a = g.hour;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tT = clamp(textT);
  const pT = clamp(plateT);
  const sel = Math.max(0, Math.min(hourly.length - 1, selected));
  return (
    <Frame bp={bp} ch="06">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} />
        <g opacity={0.86 + 0.14 * pT}>
          <Plate uid={uid} p={a.p} fill="#FAFEFE" kind="hour" bp={bp} />
        </g>
        <BarPlotSvg uid={uid} plot={a.plot} values={hourly} selected={sel} kind="h" grow={barGrow} labelOpacity={0.75 + 0.25 * tT} labelDy={(1 - tT) * 8} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(tT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="hour-title">
          小时
        </Txt>
        <Txt x={a.n[0]} cy={a.n[1]} size={a.n[2]} weight={700} role="hour-time">
          {`${pad2(sel)}:00`}
        </Txt>
        <Txt x={a.u[0]} cy={a.u[1]} size={a.u[2]} weight={500} role="hour-count">
          {`${fmtInt(hourly[sel] ?? 0)} 次提交`}
        </Txt>
      </div>
    </Frame>
  );
};

/* ============================ 07 个人项目 ============================ */
export interface ProjectsBoardProps {
  bp: UniBp;
  projects: Array<[string, number]>;
  textT?: number;
  /** 四根条形的进度（网页统一 0.85→1 300ms；影片逐条 [2i, 20+2i]） */
  barGrow?: number | number[];
  /** 纸板透明度阶梯（影片可与文字并行；缺省 1） */
  plateT?: number;
}

const PROJ_FILLS = ['peach', 'sage', 'aqua', 'lilac'] as const;

export const ProjectsBoard: React.FC<ProjectsBoardProps> = ({ bp, projects, textT = 1, barGrow = 1, plateT = 1 }) => {
  const g = geoOf(bp);
  const a = g.projects;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tT = clamp(textT);
  const pT = clamp(plateT);
  const rows = projects.slice(0, a.row.length);
  const maxV = Math.max(...rows.map((r) => r[1]), 1);
  return (
    <Frame bp={bp} ch="07">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} />
        <g opacity={0.86 + 0.14 * pT}>
          <Plate uid={uid} p={a.p} fill="#FDFBFE" kind="projects" bp={bp} />
        </g>
        {rows.map((row, i) => {
          const y = a.row[i];
          const v = Math.max(0, Number(row[1]));
          const len = ((a.barW * v) / maxV) * growAt(barGrow, i);
          if (len <= 0.01) return null;
          const by = y + (a.barDy ?? -a.barH / 2);
          const capW = Math.min(2.5, a.barH * 0.25);
          return (
            <g key={row[0]} data-bar-group={i}>
              <rect x={a.barX + 1} y={by + 2} width={len} height={a.barH} rx={a.barH / 2} fill="#53735B" opacity={0.13} />
              <rect data-bar={i} x={a.barX} y={by} width={len} height={a.barH} rx={a.barH / 2} fill={`url(#${uid}${PROJ_FILLS[i % PROJ_FILLS.length]})`} />
              <rect x={a.barX} y={by} width={len} height={a.barH} rx={a.barH / 2} fill={`url(#${uid}barShade)`} />
              {len > capW * 3 ? <rect x={a.barX + a.barH * 0.22} y={by + a.barH * 0.18} width={Math.max(capW, len * 0.5)} height={capW} rx={capW / 2} fill="#FFFDF5" opacity={0.22} /> : null}
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(tT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="projects-title">
          个人项目
        </Txt>
        {rows.map((row, i) => {
          const y = a.row[i];
          const [name, n] = row;
          return (
            <React.Fragment key={name}>
              <Txt x={a.label} cy={y} size={a.fs} weight={500} role={`project-name-${i}`}>
                {name}
              </Txt>
              <Txt x={a.value} cy={y} size={a.ns} weight={700} anchor="end" role={`project-value-${i}`}>
                {fmtInt(Number(n))}
              </Txt>
            </React.Fragment>
          );
        })}
      </div>
    </Frame>
  );
};

/* ============================ 08 GitHub 贡献 ============================ */
export interface GithubBoardProps {
  bp: UniBp;
  total: number;
  rows: Array<{ label: string; count: number }>;
  /** 左列标题+总量+短注进度 0..1（影片 0–10f；网页恒 1） */
  leftT?: number;
  /** 六行与短注进度 0..1（影片 0–12f；网页恒 1） */
  rowsT?: number;
  /** 纸板 opacity .86→1（影片 0–10f；网页恒 1） */
  plateT?: number;
}

export const GithubBoard: React.FC<GithubBoardProps> = ({ bp, total, rows, leftT = 1, rowsT = 1, plateT = 1 }) => {
  const g = geoOf(bp);
  const a = g.github;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const lT = clamp(leftT);
  const rT = clamp(rowsT);
  const pT = clamp(plateT);
  return (
    <Frame bp={bp} ch="08">
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={SVG_STYLE} aria-hidden>
        <Defs uid={uid} />
        <g opacity={0.86 + 0.14 * pT}>
          <Plate uid={uid} p={a.p} fill="#FAFEFE" kind="github" bp={bp} />
        </g>
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(lT) }}>
        <Txt x={g.heading[0]} cy={g.heading[1]} size={g.heading[2]} weight={600} serif role="gh-title">
          GitHub 贡献
        </Txt>
        <Txt x={a.n[0]} cy={a.n[1]} size={a.n[2]} weight={700} role="gh-total">
          {fmtInt(total)}
        </Txt>
      </div>
      <div style={{ position: 'absolute', inset: 0, ...textGroupStyle(rT) }}>
        <Txt x={a.note[0]} cy={a.note[1]} size={a.note[2]} weight={500} role="gh-note">
          两项统计独立，不相加
        </Txt>
        {rows.slice(0, a.row.length).map((r, i) => (
          <React.Fragment key={r.label}>
            <Txt x={a.label} cy={a.row[i]} size={a.fs} weight={500} role={`gh-row-label-${i}`}>
              {r.label}
            </Txt>
            <Txt x={a.value} cy={a.row[i]} size={a.ns} weight={700} anchor="end" role={`gh-row-value-${i}`}>
              {fmtInt(r.count)}
            </Txt>
          </React.Fragment>
        ))}
      </div>
    </Frame>
  );
};