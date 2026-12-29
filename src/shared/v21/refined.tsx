import React, { useId } from 'react';
import { FONT } from '../tokens';
import { fmtInt, pct1 } from '../derived';

/**
 * V2.1 第 02、05 章纸艺组件：
 * - 02 个人与工作：两张柔软的比例纸片（D/F 横向宽度、M/S 纵向高度表达真实占比，白折页裁切在纸片内）。
 * - 05 活跃日：“生机格” 10×10 圆润点阵（100 格 = 百分比，82 格填实，第 83 格按实际小数从左侧裁切）。
 * 网页与影片共用同一组件；坐标以各自画板为准（D 1440×900、F 1920×1080、M 390×844、S 320×568）。
 */
export type RefBp = 'D' | 'F' | 'M' | 'S';

const INK2 = '#183F35';
const PCT_TONE = '#315F51';
const PLATE = '#FAFDF5';
const BADGE = '#E2EECF';

/** 02 背景径向渐变（SVG: radialGradient cx24% cy18% r100% #FFFDF7→#FFF4E9）。 */
export const SCOPE_BG = 'radial-gradient(100% 100% at 24% 18%, #FFFDF7 0%, #FFF4E9 100%)';
/** 05 背景径向渐变（SVG: radialGradient cx15% cy5% r100% #FCFFF6→#EDF5E6）。 */
export const ACTIVE_BG = 'radial-gradient(100% 100% at 15% 5%, #FCFFF6 0%, #EDF5E6 100%)';

const SANS_STACK = "'DM Sans', 'Noto Sans SC', 'PingFang SC', sans-serif";

interface TxtProps {
  x: number;
  cy: number;
  size: number;
  weight?: number;
  serif?: boolean;
  color?: string;
  /** 右对齐：文本右边界 x（向左扩展，不换行） */
  right?: boolean;
  main?: boolean;
  opacity?: number;
  dy?: number;
  role?: string;
  children: React.ReactNode;
}
/** 单行文字块：以 cy 为垂直中心；right 时文本右边界严格落在 x。 */
const Txt: React.FC<TxtProps> = ({ x, cy, size, weight = 500, serif, color = INK2, right, main, opacity = 1, dy = 0, role, children }) => {
  const h = Math.round(size * 1.34);
  const style: React.CSSProperties = {
    position: 'absolute',
    top: cy - h / 2 + dy,
    height: h,
    lineHeight: `${h}px`,
    fontFamily: serif ? FONT.serifCn : SANS_STACK,
    fontWeight: weight,
    fontSize: size,
    color,
    whiteSpace: 'nowrap',
    opacity,
    ...(main ? { letterSpacing: '-0.035em', fontFeatureSettings: '"tnum" 1, "lnum" 1' } : null),
  };
  if (right) {
    // 右对齐：文本右边界严格落在 x，宽度随文字自适应（便于 QA 精确量测边界）
    style.left = x;
    style.transform = 'translateX(-100%)';
    style.textAlign = 'right';
  } else {
    style.left = x;
  }
  return (
    <div data-text={role} style={style}>
      {children}
    </div>
  );
};

/* ============================================================
 * 02 个人与工作：比例纸片
 * ============================================================ */
interface ScopeGeo {
  w: number;
  h: number;
  head: [number, number, number];
  /** 两张纸片总区域 [x, y, w, h] 与间距 */
  region: [number, number, number, number];
  gap: number;
  r: number;
  pad: number;
  /** 横向分割（D/F）或纵向分割（M/S） */
  horizontal: boolean;
  labelDy: number;
  numDy: number;
  /** 百分比中心相对卡片顶部（D/F）或与数字同一基线（M/S，由 numDy 决定） */
  pctBottom: number | null;
  label: number;
  num: number;
  pct: number;
  /** 百分比右对齐（M/S） */
  pctRight: boolean;
}

const SCOPE_GEO: Record<RefBp, ScopeGeo> = {
  D: { w: 1440, h: 900, head: [160, 163, 52], region: [160, 284, 1120, 360], gap: 22, r: 40, pad: 42, horizontal: true, labelDy: 58, numDy: 163, pctBottom: 59, label: 27, num: 94, pct: 30, pctRight: false },
  F: { w: 1920, h: 1080, head: [224, 160, 68], region: [224, 316, 1472, 456], gap: 28, r: 52, pad: 58, horizontal: true, labelDy: 72.5, numDy: 203.75, pctBottom: 73.75, label: 36, num: 120, pct: 38, pctRight: false },
  M: { w: 390, h: 844, head: [24, 139, 36], region: [24, 195, 342, 488], gap: 16, r: 28, pad: 24, horizontal: false, labelDy: 30, numDy: 94, pctBottom: null, label: 20, num: 55, pct: 23, pctRight: true },
  S: { w: 320, h: 568, head: [20, 92, 30], region: [20, 133, 280, 368], gap: 12, r: 24, pad: 19, horizontal: false, labelDy: 30, numDy: 79, pctBottom: null, label: 17, num: 45, pct: 19, pctRight: true },
};

export interface ScopePaperPiecesProps {
  bp: RefBp;
  personal: number;
  work: number;
  /** 图形本体进度 0..1：opacity .86→1、scale(.96→1)（各自中心）；形状始终真实比例 */
  cardT?: number;
  /** 文字进度 0..1：opacity .75→1、位移 8px→0 */
  textT?: number;
}

interface CardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 按真实数据把区域分割为两张纸片；宽度/高度为小数，末段补足避免累计误差。 */
export function scopeCards(g: ScopeGeo, personal: number, work: number): [CardRect, CardRect] {
  const total = personal + work;
  const [rx, ry, rw, rh] = g.region;
  const share = total > 0 ? personal / total : 0;
  if (g.horizontal) {
    const avail = rw - g.gap;
    const wp = avail * share;
    const ww = avail - wp;
    return [
      { x: rx, y: ry, w: wp, h: rh },
      { x: rx + wp + g.gap, y: ry, w: ww, h: rh },
    ];
  }
  const avail = rh - g.gap;
  const hp = avail * share;
  const hw = avail - hp;
  return [
    { x: rx, y: ry, w: rw, h: hp },
    { x: rx, y: ry + hp + g.gap, w: rw, h: hw },
  ];
}

export const ScopePaperPieces: React.FC<ScopePaperPiecesProps> = ({ bp, personal, work, cardT = 1, textT = 1 }) => {
  const g = SCOPE_GEO[bp];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const total = personal + work;
  const [cP, cW] = scopeCards(g, personal, work);
  const tCard = Math.max(0, Math.min(1, cardT));
  const tText = Math.max(0, Math.min(1, textT));
  const textStyle: React.CSSProperties = { opacity: 0.75 + 0.25 * tText, transform: `translateY(${(1 - tText) * 8}px)` };
  const cards: Array<{ r: CardRect; key: 'p' | 'w'; label: string; num: number; pct: number; fill: string }> = [
    { r: cP, key: 'p', label: '个人', num: personal, pct: pct1(personal, total), fill: `url(#${uid}warm)` },
    { r: cW, key: 'w', label: '工作', num: work, pct: pct1(work, total), fill: `url(#${uid}cool)` },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0 }} data-refined="scope" data-bp={bp}>
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block', maxWidth: 'none', overflow: 'visible' }} aria-hidden>
        <defs>
          <linearGradient id={`${uid}warm`} x1="0" y1="0" x2="0.95" y2="1">
            <stop offset="0" stopColor="#FFE7CA" />
            <stop offset="1" stopColor="#F9C599" />
          </linearGradient>
          <linearGradient id={`${uid}cool`} x1="0" y1="0" x2="0.95" y2="1">
            <stop offset="0" stopColor="#E3F3EC" />
            <stop offset="1" stopColor="#ABD3CA" />
          </linearGradient>
          <linearGradient id={`${uid}fold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.08" />
          </linearGradient>
          <filter id={`${uid}shadow`} x="-0.2" y="-0.2" width="1.4" height="1.5">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#AA8054" floodOpacity="0.18" />
            <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#B9926B" floodOpacity="0.07" />
          </filter>
          {cards.map(({ r, key }) => (
            <clipPath id={`${uid}clip-${key}`} key={key}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={g.r} />
            </clipPath>
          ))}
        </defs>
        {cards.map(({ r, key, fill }) => {
          const cx = r.x + r.w / 2;
          const cy = r.y + r.h / 2;
          const s = 0.96 + 0.04 * tCard;
          const op = 0.86 + 0.14 * tCard;
          const e1 = { cx: r.x + r.w * 0.99, cy: r.y + r.h * 0.9, rx: r.w * 0.36, ry: r.h * 0.48, rot: -27 };
          const e2 = { cx: r.x + r.w * 1.05, cy: r.y + r.h * 0.95, rx: r.w * 0.22, ry: r.h * 0.69, rot: 38 };
          return (
            <g key={key} data-card={key} opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
              {/* V3：比例纸片同形厚边 + 接触/宽影 + 顶边亮面，面积与比例不变 */}
              <rect data-card-depth={key} x={r.x} y={r.y + (bp === 'M' ? 5 : bp === 'S' ? 3 : 8)} width={r.w} height={r.h} rx={g.r} fill={key === 'p' ? '#E6CFA5' : '#B5CABF'} opacity={key === 'p' ? 0.45 : 0.42} />
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={g.r} fill={fill} filter={`url(#${uid}shadow)`} />
              <rect x={r.x + g.r * 0.5} y={r.y + 1} width={Math.max(0, r.w - g.r)} height={bp === 'D' || bp === 'F' ? 2 : 1} rx={1} fill="#FFFDF5" opacity={0.6} />
              <g clipPath={`url(#${uid}clip-${key})`}>
                <ellipse cx={e1.cx} cy={e1.cy} rx={e1.rx} ry={e1.ry} transform={`rotate(${e1.rot} ${e1.cx} ${e1.cy})`} fill={`url(#${uid}fold)`} />
                <ellipse cx={e2.cx} cy={e2.cy} rx={e2.rx} ry={e2.ry} transform={`rotate(${e2.rot} ${e2.cx} ${e2.cy})`} fill="#FFFFFF" opacity="0.21" />
              </g>
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textStyle }}>
        <Txt x={g.head[0]} cy={g.head[1]} size={g.head[2]} weight={600} serif dy={0} role="scope-title">
          个人与工作
        </Txt>
        {cards.map(({ r, key, label, num, pct }) => {
          const labelY = r.y + g.labelDy;
          const numY = r.y + g.numDy;
          const pctY = g.pctBottom == null ? numY : r.y + r.h - g.pctBottom;
          const pctText = `${pct.toFixed(1)}%`;
          return (
            <React.Fragment key={key}>
              <Txt x={r.x + g.pad} cy={labelY} size={g.label} weight={500} role={`scope-${key}-label`}>
                {label}
              </Txt>
              <Txt x={r.x + g.pad - 3} cy={numY} size={g.num} weight={700} main role={`scope-${key}-num`}>
                {fmtInt(num)}
              </Txt>
              {g.pctRight ? (
                <Txt x={r.x + r.w - g.pad} cy={pctY} size={g.pct} weight={600} color={PCT_TONE} right role={`scope-${key}-pct`}>
                  {pctText}
                </Txt>
              ) : (
                <Txt x={r.x + g.pad} cy={pctY} size={g.pct} weight={600} color={PCT_TONE} role={`scope-${key}-pct`}>
                  {pctText}
                </Txt>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================
 * 05 活跃日：“生机格”点阵
 * ============================================================ */
interface ActiveGeo {
  w: number;
  h: number;
  head: [number, number, number];
  /** 主百分比 [x, cy, size] */
  n: [number, number, number];
  sub: [number, number, number];
  /** 纸板 [x, y, w, h, r] */
  plate: [number, number, number, number, number];
  /** 首格 [x, y, 边长 z, 间距 gap] */
  dot: [number, number, number, number];
  /** 连续纸签 [x, y, w, h, r] */
  badge: [number, number, number, number, number];
  /** 标签 [x, cy, size] */
  label: [number, number, number];
  /** 47 [x, cy, size] */
  num: [number, number, number];
  unit: number;
}

const ACTIVE_GEO: Record<RefBp, ActiveGeo> = {
  D: { w: 1440, h: 900, head: [160, 172, 52], n: [154, 332, 132], sub: [160, 422, 26], plate: [793, 212, 490, 490, 44], dot: [819, 238, 33, 12], badge: [160, 505, 386, 118, 29], label: [185, 545, 24], num: [185, 594, 48], unit: 23 },
  F: { w: 1920, h: 1080, head: [224, 176, 68], n: [216, 370, 172], sub: [224, 490, 36], plate: [1047, 206, 654, 654, 58], dot: [1082, 241, 44, 16], badge: [224, 610, 520, 156, 38], label: [259, 664, 32], num: [259, 730, 63], unit: 31 },
  M: { w: 390, h: 844, head: [24, 120, 36], n: [20, 204, 76], sub: [24, 261, 20], plate: [44, 317, 302, 302, 30], dot: [62.5, 335.5, 22, 5], badge: [24, 664, 342, 98, 24], label: [44, 695, 18], num: [44, 730, 32], unit: 16 },
  S: { w: 320, h: 568, head: [20, 76, 30], n: [17, 146, 61], sub: [20, 192, 17], plate: [47.5, 215, 225, 225, 24], dot: [57.5, 225, 16, 5], badge: [20, 456, 280, 74, 21], label: [37, 481, 16], num: [37, 509, 27], unit: 13 },
};

export interface ActiveGridProps {
  bp: RefBp;
  activeDays: number;
  elapsedDays: number;
  streak: number;
  /** 纸板整体进度 0..1：opacity .86→1、scale(.94→1)，以纸板中心为原点 */
  plateT?: number;
  /** 绿色填充进度 0..1：实际 fraction 的 85%→100% */
  fillT?: number;
  /** 文字进度 0..1：opacity .75→1、位移 8px→0 */
  textT?: number;
}

export const ActiveGrid: React.FC<ActiveGridProps> = ({ bp, activeDays, elapsedDays, streak, plateT = 1, fillT = 1, textT = 1 }) => {
  const g = ACTIVE_GEO[bp];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tPlate = Math.max(0, Math.min(1, plateT));
  const tFill = Math.max(0, Math.min(1, fillT));
  const tText = Math.max(0, Math.min(1, textT));
  const fraction = elapsedDays > 0 ? activeDays / elapsedDays : 0;
  const eff = fraction * (0.85 + 0.15 * tFill);
  const effCells = eff * 100;
  const full = Math.floor(effCells + 1e-9);
  const part = effCells - full;

  const [px, py, pw, ph, pr] = g.plate;
  const pcx = px + pw / 2;
  const pcy = py + ph / 2;
  const s = 0.94 + 0.06 * tPlate;
  const op = 0.86 + 0.14 * tPlate;
  const [gx, gy, z, gap] = g.dot;
  const step = z + gap;
  const radius = z * 0.43;
  const partClipId = `${uid}part`;
  const partX = gx + (full % 10) * step;
  const partY = gy + Math.floor(full / 10) * step;
  const pctText = `${pct1(activeDays, elapsedDays).toFixed(1)}%`;
  const textStyle: React.CSSProperties = { opacity: 0.75 + 0.25 * tText, transform: `translateY(${(1 - tText) * 8}px)` };
  const unitX = g.num[0] + g.num[2] * 1.24;

  return (
    <div style={{ position: 'absolute', inset: 0 }} data-refined="active" data-bp={bp}>
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block', maxWidth: 'none', overflow: 'visible' }} aria-hidden>
        <defs>
          {/* V3：100 格共享垂直渐变（顶端 +8% 亮、底端 -8%），不使用逐格滤镜 */}
          <linearGradient id={`${uid}cellOn`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#80B883" />
            <stop offset="1" stopColor="#6BA16D" />
          </linearGradient>
          <linearGradient id={`${uid}cellOff`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E4EEDE" />
            <stop offset="1" stopColor="#D5E3CF" />
          </linearGradient>
          <filter id={`${uid}shadow`} x="-0.2" y="-0.2" width="1.4" height="1.5">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#53735B" floodOpacity="0.15" />
            <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#738A6B" floodOpacity="0.07" />
          </filter>
          {full < 100 && part > 0.0001 ? (
            <clipPath id={partClipId}>
              <rect x={partX} y={partY} width={z} height={z} rx={radius} />
            </clipPath>
          ) : null}
        </defs>
        <g transform={`translate(${pcx} ${pcy}) scale(${s}) translate(${-pcx} ${-pcy})`} opacity={op}>
          <rect data-plate-depth="active" x={px} y={py + (bp === 'M' ? 5 : bp === 'S' ? 3 : 8)} width={pw} height={ph} rx={pr} fill="#B5CABF" opacity={0.42} />
          <rect data-plate="active" x={px} y={py} width={pw} height={ph} rx={pr} fill={PLATE} filter={`url(#${uid}shadow)`} />
          {Array.from({ length: 100 }, (_, i) => {
            const x = gx + (i % 10) * step;
            const y = gy + Math.floor(i / 10) * step;
            const d = bp === 'M' ? 1.2 : bp === 'S' ? 0.8 : 2;
            return (
              <React.Fragment key={i}>
                {/* V3 压模纸粒：每颗细厚边，主体坐标与颜色分布严格保持 */}
                <rect data-cell-depth={i} x={x} y={y + d} width={z} height={z} rx={radius} fill={i < full || (i === full && part > 0.0001) ? '#5F8A62' : '#B9C7B0'} opacity={0.5} />
                <rect data-cell={i} x={x} y={y} width={z} height={z} rx={radius} fill={`url(#${uid}cellOff)`} />
                {i < full ? <rect x={x} y={y} width={z} height={z} rx={radius} fill={`url(#${uid}cellOn)`} /> : null}
                {i === full && part > 0.0001 ? <rect x={x} y={y} width={z * part} height={z} fill={`url(#${uid}cellOn)`} clipPath={`url(#${partClipId})`} /> : null}
              </React.Fragment>
            );
          })}
        </g>
        {/* 连续天数淡绿纸签：微厚度 + 顶边亮面 */}
        <rect data-badge-depth="" x={g.badge[0]} y={g.badge[1] + (bp === 'M' ? 3 : bp === 'S' ? 2 : 4)} width={g.badge[2]} height={g.badge[3]} rx={g.badge[4]} fill="#B5CABF" opacity={0.42} />
        <rect x={g.badge[0]} y={g.badge[1]} width={g.badge[2]} height={g.badge[3]} rx={g.badge[4]} fill={BADGE} />
        <rect x={g.badge[0] + g.badge[4] * 0.5} y={g.badge[1] + 1} width={g.badge[2] - g.badge[4]} height={1.5} rx={0.75} fill="#FFFDF5" opacity={0.55} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, ...textStyle }}>
        <Txt x={g.head[0]} cy={g.head[1]} size={g.head[2]} weight={600} serif role="active-title">
          活跃日
        </Txt>
        <Txt x={g.n[0]} cy={g.n[1]} size={g.n[2]} weight={700} main role="active-pct">
          {pctText}
        </Txt>
        <Txt x={g.sub[0]} cy={g.sub[1]} size={g.sub[2]} weight={500} role="active-sub">
          {`${activeDays} / ${elapsedDays} 天有提交`}
        </Txt>
        <Txt x={g.label[0]} cy={g.label[1]} size={g.label[2]} weight={500} role="active-badge-label">
          最长连续
        </Txt>
        <Txt x={g.num[0]} cy={g.num[1]} size={g.num[2]} weight={700} main role="active-badge-num">
          {fmtInt(streak)}
        </Txt>
        <Txt x={unitX} cy={g.num[1]} size={g.unit} weight={500} role="active-badge-unit">
          天
        </Txt>
      </div>
    </div>
  );
};