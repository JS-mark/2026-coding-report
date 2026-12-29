import React from 'react';
import type { DisplayData } from '../data';

/**
 * V2.2 纸页细节精修共享层：
 * 提供 folio / ribbon / extra / hero / icon / petal。
 * D 1440×900、M 390×844、S 320×568；F 1920×1080 的 01–08 章与 D 共用层 translate(96,0) scale(1.2)，
 * 00/09 使用 hero() 的独立 F 精确坐标。所有新增指标由公开投影动态计算，不写死参考数值。
 * 根元素 pointer-events:none；SVG 装饰 aria-hidden，可见文字为真实 DOM 文本可访问可读。
 */
export type EnrichedBp = 'D' | 'F' | 'M' | 'S';
type Kind = 'pages' | 'dual' | 'month' | 'sun' | 'sprout' | 'clock' | 'blocks' | 'link';

const C = {
  ink: '#183F35',
  muted: '#55766B',
  orange: '#E9A363',
  gold: '#F3C86F',
  green: '#8DB385',
  aqua: '#9CC5C6',
  lilac: '#BDACD1',
} as const;

const SANS_STACK = "'DM Sans', 'Noto Sans SC', 'PingFang SC', 'Helvetica Neue', sans-serif";
const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

const SIZES: Record<EnrichedBp, [number, number]> = {
  D: [1440, 900],
  M: [390, 844],
  S: [320, 568],
  F: [1920, 1080],
};

interface NoteMeta {
  kind: Kind;
  k: string;
  copy: string;
  c: string;
}

export const ENRICHED_NOTES: Record<string, NoteMeta> = {
  '01': { kind: 'pages', k: '日积月累', copy: '每个普通的日子，都在积累。', c: '#F8E6BE' },
  '02': { kind: 'dual', k: '双线并行', copy: '工作之外，也给热爱留了位置。', c: '#F6E3CF' },
  '03': { kind: 'month', k: '起伏的节奏', copy: '节奏有起伏，热爱一直在。', c: '#F0E8D6' },
  '04': { kind: 'sun', k: '高光时刻', copy: '那一天，写下了格外充实的一页。', c: '#F8E6BE' },
  '05': { kind: 'sprout', k: '持之以恒', copy: '日复一日，积攒成一年的生长。', c: '#E3EED9' },
  '06': { kind: 'clock', k: '时间印记', copy: '时间刻下了独特的节奏。', c: '#E1EFF0' },
  '07': { kind: 'blocks', k: '从想法到作品', copy: '把想法，慢慢变成自己的作品。', c: '#ECE5F2' },
  '08': { kind: 'link', k: '连接与协作', copy: '每一份协作，都是向前的一步。', c: '#E0EEEC' },
};

const M_Y: Record<string, number> = { '01': 630, '02': 714, '03': 737, '04': 755, '05': 780, '06': 737, '07': 731, '08': 750 };
const M_H: Record<string, number> = { '01': 62, '02': 56, '03': 54, '04': 53, '05': 46, '06': 54, '07': 55, '08': 56 };

const f1 = (n: number): string => n.toFixed(1);

export interface EnrichedMetrics {
  avgPerDay: string;
  monthRatio: number;
  monthRatioText: string;
  monthVal: string;
  monthShort: string;
  peakVal: string;
  peakShort: string;
  hourRatioPct: number;
  hourVal: string;
  hourShort: string;
  projectsVal: string;
  projectsShort: string;
  githubVal: string;
  githubShort: string;
}

/** 所有新增次指标均由公开投影动态计算。 */
export function enrichedMetrics(v: DisplayData, selectedMonth = 10, selectedHour = 19): EnrichedMetrics {
  const l = v.local;
  const g = v.github;
  const avg = l.elapsedDays > 0 ? l.total / l.elapsedDays : 0;
  const mi = Math.max(0, Math.min(l.monthly.length - 1, selectedMonth));
  const monthAvg = l.monthly.length > 0 ? l.total / l.monthly.length : 0;
  const ratio = monthAvg > 0 ? (l.monthly[mi] ?? 0) / monthAvg : 0;
  const peakPct = l.total > 0 ? (l.peakCount / l.total) * 100 : 0;
  const hi = Math.max(0, Math.min(l.hourly.length - 1, selectedHour));
  const hourPct = l.total > 0 ? ((l.hourly[hi] ?? 0) / l.total) * 100 : 0;
  const projectSum = l.projects.reduce((s, p) => s + p[1], 0);
  const projPct = l.personal > 0 ? (projectSum / l.personal) * 100 : 0;
  const ghPct = g.total > 0 ? ((g.categories[0] ?? 0) / g.total) * 100 : 0;
  return {
    avgPerDay: f1(avg),
    monthRatio: ratio,
    monthRatioText: `${f1(ratio)}×`,
    monthVal: `${f1(ratio)}×`,
    monthShort: `当月是月均的 ${f1(ratio)} 倍`,
    peakVal: `${f1(peakPct)}%`,
    peakShort: `这一天占全年 ${f1(peakPct)}%`,
    hourRatioPct: hourPct,
    hourVal: `${f1(hourPct)}%`,
    hourShort: `所选小时占全年 ${f1(hourPct)}%`,
    projectsVal: `${f1(projPct)}%`,
    projectsShort: `前四项目占个人提交 ${f1(projPct)}%`,
    githubVal: `${f1(ghPct)}%`,
    githubShort: `代码提交占比 ${f1(ghPct)}%`,
  };
}

/* ============================ 精确图形原语 ============================ */

const PETAL_D = 'M 0 18 C -19 5 -18 -19 3 -29 C 18 -11 17 6 0 18Z';
const PETAL_HI = 'M 0 18 C -4 2 -4 -13 3 -29 C 15 -11 12 4 0 18Z';

/** 静态纸叶（图标内部或已由外层统一动画时使用）。 */
const PetalStatic: React.FC<{ x: number; y: number; s: number; rot: number; color: string }> = ({ x, y, s, rot, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={PETAL_D} fill={color} />
    <path d={PETAL_HI} fill="#fff" opacity={0.29} />
  </g>
);

/** 独立纸叶：进度 t 由 .92→1，带 4px 轻微位移（r0–16 / 网页装饰 220ms）。 */
const Petal: React.FC<{ x: number; y: number; s: number; rot: number; color: string; t: number }> = ({ x, y, s, rot, color, t }) => {
  const k = clamp(t);
  const sc = s * (0.92 + 0.08 * k);
  const dy = (1 - k) * 4;
  return (
    <g data-enriched-petal="" transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${sc})`}>
      <path d={PETAL_D} fill={color} />
      <path d={PETAL_HI} fill="#fff" opacity={0.29} />
    </g>
  );
};

const Rr: React.FC<{ x: number; y: number; w: number; h: number; r: number; fill: string; opacity?: number }> = ({ x, y, w, h, r, fill, opacity = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} opacity={opacity} />
);
const Ci: React.FC<{ x: number; y: number; r: number; fill: string; opacity?: number }> = ({ x, y, r, fill, opacity = 1 }) => <circle cx={x} cy={y} r={r} fill={fill} opacity={opacity} />;

/** icon(kind, x, y, s)：精确坐标与颜色；t 控制整体轻盈显现，t=1 时与参考 SVG 完全一致。 */
const Icon: React.FC<{ kind: Kind; x: number; y: number; s: number; t: number }> = ({ kind, x, y, s, t }) => {
  const k = clamp(t);
  const scale = s * (0.92 + 0.08 * k);
  let a: React.ReactNode = null;
  if (kind === 'pages') {
    a = (
      <>
        <Rr x={-12} y={-14} w={25} h={31} r={5} fill={'#E8A86D' } />
        <g transform="rotate(-12)"><Rr x={-9} y={-16} w={24} h={30} r={5} fill={'#F5D38E' } /></g>
        <g transform="rotate(9)">
          <Rr x={-7} y={-17} w={26} h={32} r={5} fill={'#FFF2D6' } />
          <path d="M9 -17 L19 -7 L9 -7Z" fill="#EBC58F" />
        </g>
      </>
    );
  } else if (kind === 'dual') {
    a = (
      <>
        <PetalStatic x={-7} y={3} s={0.72} rot={-45} color={C.orange} />
        <PetalStatic x={8} y={1} s={0.76} rot={48} color={C.aqua} />
      </>
    );
  } else if (kind === 'month') {
    a = (
      <>
        <Rr x={-18} y={-16} w={36} h={33} r={7} fill={'#F1D1A8' } />
        <Rr x={-18} y={-16} w={36} h={11} r={7} fill={C.orange } />
        <Ci x={-8} y={2} r={3} fill={'#FFFDF7' } />
        <Ci x={4} y={2} r={3} fill={'#FFFDF7' } />
        <Ci x={-8} y={11} r={3} fill={'#FFFDF7' } />
        <Ci x={4} y={11} r={3} fill={'#FFFDF7' } />
      </>
    );
  } else if (kind === 'sun') {
    a = (
      <>
        {Array.from({ length: 8 }, (_, i) => (
          <PetalStatic key={i} x={0} y={0} s={0.55} rot={i * 45} color={C.gold} />
        ))}
        <Ci x={0} y={0} r={11} fill={'#F7CF74' } />
        <Ci x={-3} y={-3} r={4} fill={'#FFF3CF'} opacity={0.9 } />
      </>
    );
  } else if (kind === 'sprout') {
    a = (
      <>
        <PetalStatic x={-8} y={2} s={0.67} rot={-46} color={C.green} />
        <PetalStatic x={7} y={-7} s={0.73} rot={42} color="#A8C49A" />
        <Rr x={-1} y={5} w={3} h={13} r={1.5} fill={'#78A57A' } />
      </>
    );
  } else if (kind === 'clock') {
    a = (
      <>
        <Ci x={0} y={0} r={18} fill={'#BBD9D6' } />
        <Ci x={0} y={0} r={13} fill={'#F7FCFA' } />
        <Rr x={-1.8} y={-9} w={3.6} h={10} r={1.8} fill={'#679C9A' } />
        <g transform="rotate(-72)"><Rr x={-1.8} y={-1} w={3.6} h={9} r={1.8} fill={'#679C9A' } /></g>
        <Ci x={0} y={0} r={2.8} fill={'#679C9A' } />
      </>
    );
  } else if (kind === 'blocks') {
    a = (
      <>
        <Rr x={-17} y={-16} w={16} h={16} r={5} fill={'#F4C18F' } />
        <Rr x={3} y={-16} w={16} h={16} r={5} fill={'#A5C5A0' } />
        <Rr x={-17} y={4} w={16} h={16} r={5} fill={'#A3C9CC' } />
        <Rr x={3} y={4} w={16} h={16} r={5} fill={'#C8B8DC' } />
      </>
    );
  } else {
    a = (
      <>
        <PetalStatic x={-7} y={-1} s={0.68} rot={-42} color={C.aqua} />
        <PetalStatic x={8} y={-1} s={0.68} rot={52} color={C.lilac} />
        <Ci x={0} y={4} r={5} fill={'#F7D4A4' } />
      </>
    );
  }
  return (
    <g data-enriched-icon={kind} opacity={0.75 + 0.25 * k} transform={`translate(${x} ${y}) scale(${scale})`}>
      {a}
    </g>
  );
};

/* ============================ 文字 ============================ */
interface ETextProps {
  x: number;
  cy: number;
  size: number;
  weight: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  t: number;
  role: string;
  children: React.ReactNode;
}
const EText: React.FC<ETextProps> = ({ x, cy, size, weight, color = C.ink, anchor = 'start', t, role, children }) => {
  const k = clamp(t);
  const h = Math.round(size * 1.34);
  const tx = anchor === 'middle' ? 'translateX(-50%)' : anchor === 'end' ? 'translateX(-100%)' : '';
  const style: React.CSSProperties = {
    position: 'absolute',
    left: x,
    top: cy - h / 2,
    height: h,
    lineHeight: `${h}px`,
    fontFamily: SANS_STACK,
    fontWeight: weight,
    fontSize: size,
    color,
    whiteSpace: 'nowrap',
    opacity: 0.75 + 0.25 * k,
    transform: `${tx} translateY(${(1 - k) * 8}px)`.trim(),
    ...(weight >= 700 ? { letterSpacing: '-0.035em', fontFeatureSettings: '"tnum" 1, "lnum" 1' } : null),
  };
  return (
    <div data-enriched-text={role} style={style}>
      {children}
    </div>
  );
};

/* ============================ hero（00 / 09） ============================ */
interface HeroSpec {
  text: [number, number, number, 'start' | 'middle' | 'end'];
  petals: Array<[number, number, number, number, string]>;
}
const HERO: Record<'00' | '09', Record<EnrichedBp, HeroSpec>> = {
  '00': {
    D: { text: [168, 556, 25, 'start'], petals: [[737, 234, 0.66, -48, '#F3C98B'], [1272, 299, 0.48, 43, '#F8CBA5'], [1218, 703, 0.68, 60, '#BCD1A9'], [755, 650, 0.4, -80, '#F6D6A7']] },
    M: { text: [195, 723, 19, 'middle'], petals: [[46, 395, 0.38, -47, '#F3C98B'], [344, 614, 0.42, 44, '#BCD1A9']] },
    S: { text: [160, 253, 14, 'middle'], petals: [[43, 325, 0.26, -42, '#F3C98B'], [270, 461, 0.28, 57, '#BCD1A9']] },
    F: { text: [210, 713, 33, 'start'], petals: [[1016, 250, 0.74, -48, '#F3C98B'], [1700, 359, 0.58, 43, '#F8CBA5'], [1655, 867, 0.83, 60, '#BCD1A9']] },
  },
  '09': {
    D: { text: [720, 798, 23, 'middle'], petals: [[435, 315, 0.75, -53, '#F2CC97'], [998, 335, 0.7, 48, '#C2D4A9'], [1110, 465, 0.39, 54, '#F5DAB1']] },
    M: { text: [195, 715, 17, 'middle'], petals: [[67, 216, 0.38, -50, '#F2CC97'], [324, 264, 0.35, 60, '#C2D4A9']] },
    S: { text: [160, 536, 13, 'middle'], petals: [[73, 169, 0.28, -50, '#F2CC97'], [249, 206, 0.27, 60, '#C2D4A9']] },
    F: { text: [960, 906, 28, 'middle'], petals: [[603, 350, 0.9, -52, '#F2CC97'], [1320, 340, 0.8, 47, '#C2D4A9'], [1450, 555, 0.45, 60, '#F5DAB1']] },
  },
};
const HERO_TEXT: Record<'00' | '09', string> = { '00': '把热爱写进每一天。', '09': '愿每一次出发，都有新的风景。' };

/* ============================ 主组件 ============================ */
export interface EnrichedLayerProps {
  bp: EnrichedBp;
  /** '00'..'09' */
  chapter: string;
  v: DisplayData;
  /** 当前选中月份 0–11（03 章当月 / 月均动态） */
  selectedMonth?: number;
  /** 当前选中小时 0–23（06 章所选小时占比动态） */
  selectedHour?: number;
  /** 文字进度 0..1（网页恒 1；影片 r0–10） */
  textT?: number;
  /** 纸叶进度 0..1（网页装饰 220ms；影片 r0–16） */
  leafT?: number;
  /** 图形（图标/叠页）进度 0..1（网页装饰 220ms；影片 r0–30） */
  iconT?: number;
}

export const EnrichedLayer: React.FC<EnrichedLayerProps> = ({ bp, chapter, v, selectedMonth = 10, selectedHour = 19, textT = 1, leafT = 1, iconT = 1 }) => {
  const isF = bp === 'F';
  const hero = chapter === '00' || chapter === '09';
  const ch = chapter;
  const m = enrichedMetrics(v, selectedMonth, selectedHour);

  /* ---- 00 / 09：hero() 独立坐标（F 使用 1920×1080 绝对坐标） ---- */
  if (hero) {
    const hb: EnrichedBp = bp === 'F' ? 'F' : bp === 'D' ? 'D' : bp;
    const [w, h] = SIZES[bp];
    const spec = HERO[ch as '00' | '09'][hb];
    const [tx, ty, ts, ta] = spec.text;
    return (
      <div data-enriched={chapter} data-bp={bp} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <svg data-enriched-svg="" aria-hidden width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block', maxWidth: 'none', overflow: 'visible' }}>
          {spec.petals.map(([x, y, s, rot, color], i) => (
            <Petal key={i} x={x} y={y} s={s} rot={rot} color={color} t={leafT} />
          ))}
        </svg>
        <div style={{ position: 'absolute', inset: 0 }}>
          <EText x={tx} cy={ty} size={ts} weight={500} color={C.muted} anchor={ta} t={textT} role="hero-text">
            {HERO_TEXT[ch as '00' | '09']}
          </EText>
        </div>
      </div>
    );
  }

  /* ---- 01–08：folio + ribbon + extra ---- */
  const Dlike = bp === 'D' || bp === 'F';
  const innerBp: EnrichedBp = isF ? 'D' : bp;
  const [dw, dh] = SIZES[innerBp];
  const note = ENRICHED_NOTES[ch];
  const n = Number(ch) + 1;
  const folioText = `${String(n).padStart(2, '0')} / 10`;

  const svg: React.ReactNode[] = [];
  const texts: React.ReactNode[] = [];

  // folio
  if (Dlike) {
    const fy = bp === 'F' && ch === '05' ? 134 : 154;
    texts.push(
      <EText key="folio" x={1280} cy={fy} size={18} weight={600} color={C.muted} anchor="end" t={textT} role="folio">
        {folioText}
      </EText>,
    );
    for (let i = 0; i < 10; i++) {
      const cur = i === n - 1;
      svg.push(
        <rect
          key={`dot${i}`}
          data-enriched-dot={cur ? 'current' : 'idle'}
          x={1130 + i * 15}
          y={fy + 20}
          width={cur ? 13 : 9}
          height={7}
          rx={3.5}
          fill={cur ? C.orange : '#D8E1D7'}
          opacity={cur ? 1 : 0.8}
        />,
      );
    }
  } else {
    const x = dw - (innerBp === 'S' ? 20 : 24);
    const cy = ch === '02' ? (innerBp === 'S' ? 91 : 139) : innerBp === 'S' ? 76 : 120;
    texts.push(
      <EText key="folio" x={x} cy={cy} size={innerBp === 'S' ? 10 : 12} weight={600} color={C.muted} anchor="end" t={textT} role="folio">
        {folioText}
      </EText>,
    );
  }

  // ribbon
  const shortByChapter: Record<string, string> = {
    '01': `日均提交 ${m.avgPerDay} 次`,
    '02': '工作之外，也给热爱留位置。',
    '03': m.monthShort,
    '04': m.peakShort,
    '05': '日复一日，悄悄生长。',
    '06': m.hourShort,
    '07': m.projectsShort,
    '08': m.githubShort,
  };
  const valByChapter: Record<string, { unit: string; val: string } | null> = {
    '01': { unit: '日均提交（次）', val: m.avgPerDay },
    '02': null,
    '03': { unit: '当月 / 月均', val: m.monthVal },
    '04': { unit: '占全年提交', val: m.peakVal },
    '05': null,
    '06': { unit: '所选小时占比', val: m.hourVal },
    '07': { unit: '前四项目占个人提交', val: m.projectsVal },
    '08': { unit: '代码提交占比', val: m.githubVal },
  };

  if (innerBp === 'S') {
    if (ch === '01') {
      svg.push(<rect key="ribbon" data-enriched="ribbon" x={20} y={464} width={280} height={48} rx={14} fill={note.c} opacity={0.65} />);
      svg.push(<Icon key="icon" kind={note.kind} x={40} y={488} s={0.47} t={iconT} />);
      texts.push(
        <EText key="short" x={57} cy={488} size={14} weight={500} t={textT} role="note-short">
          {shortByChapter[ch]}
        </EText>,
      );
    }
  } else if (innerBp === 'M') {
    const y = M_Y[ch];
    const h = M_H[ch];
    svg.push(<rect key="ribbon" data-enriched="ribbon" x={24} y={y} width={342} height={h} rx={17} fill={note.c} opacity={0.7} />);
    svg.push(<Icon key="icon" kind={note.kind} x={49} y={y + h / 2} s={0.54} t={iconT} />);
    texts.push(
      <EText key="short" x={73} cy={y + h / 2} size={ch === '07' ? 13.5 : 15} weight={500} t={textT} role="note-short">
        {shortByChapter[ch]}
      </EText>,
    );
  } else {
    // D / F：与 render-enriched.mjs ribbon() 精确一致
    const y = 739;
    svg.push(<rect key="ribbon" data-enriched="ribbon" x={160} y={y} width={1120} height={102} rx={26} fill={note.c} opacity={0.55} />);
    svg.push(<Ci key="badge" x={212} y={y + 51} r={30} fill="#FFFDF7" opacity={0.75} />);
    svg.push(<Icon key="icon" kind={note.kind} x={212} y={y + 51} s={0.88} t={iconT} />);
    texts.push(
      <EText key="k" x={260} cy={y + 33} size={17} weight={600} color={C.muted} t={textT} role="note-key">
        {note.k}
      </EText>,
      <EText key="copy" x={260} cy={y + 67} size={25} weight={500} t={textT} role="note-copy">
        {note.copy}
      </EText>,
    );
    const vv = valByChapter[ch];
    if (vv) {
      texts.push(
        <EText key="unit" x={1248} cy={y + 30} size={15} weight={500} color={C.muted} anchor="end" t={textT} role="note-unit">
          {vv.unit}
        </EText>,
        <EText key="val" x={1248} cy={y + 67} size={35} weight={700} anchor="end" t={textT} role="note-val">
          {vv.val}
        </EText>,
      );
    } else {
      const dual = note.kind === 'dual';
      svg.push(
        <Petal key="p1" x={1191} y={y + 51} s={0.75} rot={-38} color={dual ? C.orange : C.green} t={leafT} />,
        <Petal key="p2" x={1218} y={y + 39} s={0.65} rot={47} color={dual ? C.aqua : '#B8CDA4'} t={leafT} />,
        <Petal key="p3" x={1238} y={y + 66} s={0.38} rot={66} color={C.gold} t={leafT} />,
      );
    }
  }

  // extra
  if (ch === '01' && Dlike) {
    const k = clamp(iconT);
    svg.push(
      <g key="extra-pages" data-enriched-extra="pages" opacity={0.75 + 0.25 * k} transform={`translate(0 ${(1 - k) * 4})`}>
        <g transform="translate(1017 463) rotate(-11)">
          <rect x={-65} y={-76} width={130} height={148} rx={17} fill="#D9AA6E" opacity={0.16} />
          <rect x={-59} y={-82} width={126} height={145} rx={17} fill="#F2C988" opacity={0.76} />
        </g>
        <g transform="translate(1046 464) rotate(11)">
          <rect x={-57} y={-76} width={114} height={144} rx={15} fill="#F0B97B" opacity={0.75} />
        </g>
        <g transform="translate(1038 456) rotate(-3)">
          <rect x={-60} y={-82} width={120} height={150} rx={15} fill="#FFF5DB" opacity={0.96} />
          <path d="M29 -82 L60 -51 L29 -51 Z" fill="#F1D5A2" />
          <PetalStatic x={-5} y={3} s={1.05} rot={-35} color="#E4AA6E" />
          <PetalStatic x={14} y={-13} s={0.74} rot={45} color="#AEC295" />
        </g>
      </g>,
    );
  }
  if (ch === '03' && Dlike) {
    texts.push(
      <EText key="extra-label" x={706} cy={286} size={16} weight={500} color={C.muted} t={textT} role="extra-label">
        全年 12 个月
      </EText>,
    );
  }
  if (ch === '06' && Dlike) {
    texts.push(
      <EText key="extra-label" x={706} cy={286} size={16} weight={500} color={C.muted} t={textT} role="extra-label">
        一天 24 小时
      </EText>,
    );
  }

  // F 的 01–08 与 D 共用层 translate(96,0) scale(1.2)
  const innerStyle: React.CSSProperties = isF
    ? { position: 'absolute', left: 0, top: 0, width: dw, height: dh, transform: 'translate(96px, 0px) scale(1.2)', transformOrigin: '0 0' }
    : { position: 'absolute', inset: 0 };

  return (
    <div data-enriched={chapter} data-bp={bp} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={innerStyle}>
        <svg data-enriched-svg="" aria-hidden width={dw} height={dh} viewBox={`0 0 ${dw} ${dh}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block', maxWidth: 'none', overflow: 'visible' }}>
          {svg}
        </svg>
        <div style={{ position: 'absolute', inset: 0 }}>{texts}</div>
      </div>
    </div>
  );
};

export default EnrichedLayer;