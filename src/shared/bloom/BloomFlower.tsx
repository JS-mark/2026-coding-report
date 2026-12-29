import React from 'react';
import { clamp01 } from '../tokens';
import { leafCurl, leafLight, leafPath, leafVein } from './shapes';

export interface BloomFlowerProps {
  /** 花朵直径（完整五瓣 + 花心 + 两叶的最大外接尺寸，px） */
  size: number;
  /** 0..1：整体缩放进度（0.94 → 1 的入场 / 花瓣舒展） */
  bloom?: number;
  /** 五片花瓣依次舒展的独立进度（0..1），缺省等同 bloom */
  petals?: [number, number, number, number, number];
  /** 花瓣最大旋转偏移（度），规范 ≤ 5° */
  spreadDeg?: number;
  /** 两片叶子的显现进度 0..1 */
  leaves?: number;
  /** 花心显现进度 0..1 */
  center?: number;
  className?: string;
  /** V3 慢呼吸相位（秒）；网页/影片各自驱动 ±3px/±1.5° 轻浮 */
  breath?: number;
  reduced?: boolean;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * 正式纸艺花：五片独立饱满花瓣、一个半球花心、两片卷边绿叶（沿用 V2 纸艺素材几何）。
 * 未旋转时，花瓣尖端约在基准半径 0.54*size 处，画面中心略偏下放置使整朵花居中。
 */
export const BloomFlower: React.FC<BloomFlowerProps> = ({ size, bloom = 1, petals, spreadDeg = 0, leaves = 1, center = 1, className, breath, reduced = false, style, ariaLabel }) => {
  const bob = breath != null && !reduced ? `translateY(${Math.sin((breath * Math.PI * 2) / 5) * 3}px) rotate(${Math.sin((breath * Math.PI * 2) / 5 + 0.8) * 1.5}deg)` : undefined;
  const s = size / 2;
  const b = clamp01(bloom);
  const petalLen = s * 0.84;
  const petalWid = s * 0.6;
  const petalDefs: Array<{ a: number; tone: 'yellow' | 'orange' | 'cream'; delay: number }> = [
    { a: -22, tone: 'orange', delay: 0.0 },
    { a: 48, tone: 'yellow', delay: 0.14 },
    { a: 120, tone: 'orange', delay: 0.28 },
    { a: 194, tone: 'yellow', delay: 0.42 },
    { a: 268, tone: 'cream', delay: 0.56 },
  ];
  const fills: Record<string, { base: string; deep: string; curl: string; light: string }> = {
    yellow: { base: '#FFCE55', deep: '#F2A93B', curl: '#FFF1C2', light: '#FFE08A' },
    orange: { base: '#FFA56B', deep: '#EE8850', curl: '#FFE1CC', light: '#FFC090' },
    cream: { base: '#FFBB68', deep: '#EE9A4C', curl: '#FFE8CF', light: '#FFD49A' },
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`v3-bloom${bob ? ' v3-bloom--film' : ''}${className ? ` ${className}` : ''}`}
      style={{ display: 'block', overflow: 'visible', transform: bob, ...style }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id="bf-center" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFE98F" />
          <stop offset="0.5" stopColor="#FFC849" />
          <stop offset="1" stopColor="#EDA132" />
        </radialGradient>
        <radialGradient id="bf-umbra" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#8A5630" stopOpacity="0.26" />
          <stop offset="1" stopColor="#8A5630" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bf-leaf-a" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7FA56A" />
          <stop offset="0.55" stopColor="#A9C783" />
          <stop offset="1" stopColor="#C8DDA8" />
        </linearGradient>
        <linearGradient id="bf-leaf-b" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#6E9A58" />
          <stop offset="0.55" stopColor="#8DB673" />
          <stop offset="1" stopColor="#A9CC8A" />
        </linearGradient>
      </defs>
      {/* 整体缩放（94% → 100%）；以花心为轴 */}
      <g transform={`translate(${s} ${s * 1.06}) scale(${b})`}>
        {/* 两片卷边绿叶 */}
        <g opacity={clamp01(leaves)}>
          <PaperLeafWithDefs id="bf-leaf-a" cx={-s * 0.08} cy={s * 0.1} len={s * 0.9} wid={s * 0.42} angle={-128} bend={-0.2} scale={0.94} tone="leaf" />
          <PaperLeafWithDefs id="bf-leaf-b" cx={s * 0.06} cy={s * 0.12} len={s * 0.86} wid={s * 0.4} angle={-56} bend={0.22} scale={0.94} tone="leafDeep" />
        </g>
        {/* 右下柔和落影 */}
        <ellipse cx={s * 0.08} cy={s * 0.11} rx={s * 0.62} ry={s * 0.4} fill="url(#bf-umbra)" opacity={0.8 * clamp01(b * 3)} />
        {/* 五片主瓣 */}
        {petalDefs.map((p, i) => {
          const local = clamp01(petals ? petals[i] : b);
          const angled = p.a + (1 - local) * spreadDeg * (p.a > 180 ? 1 : -1);
          const f = fills[p.tone];
          return (
            <g key={i} transform={`rotate(${angled}) scale(${0.93 + 0.07 * local})`} opacity={1}>
              <path
                d={`M 0 0 C ${-petalWid * 0.6} ${-petalLen * 0.22} ${-petalWid * 0.66} ${-petalLen * 0.7} ${-petalWid * 0.24 + petalLen * 0.03} ${-petalLen * 0.93} C ${petalWid * 0.3 + petalLen * 0.06} ${-petalLen * 1.06} ${petalWid * 0.58} ${-petalLen * 0.72} 0 0 Z`}
                fill={f.deep}
                opacity={0.24}
                transform={`translate(${petalLen * 0.05} ${petalLen * 0.06})`}
              />
              <path
                d={`M 0 0 C ${-petalWid * 0.6} ${-petalLen * 0.22} ${-petalWid * 0.66} ${-petalLen * 0.7} ${-petalWid * 0.24 + petalLen * 0.04} ${-petalLen * 0.93} C ${-petalWid * 0.1 + petalLen * 0.06} ${-petalLen * 1.07} ${petalWid * 0.26 + petalLen * 0.06} ${-petalLen * 1.06} ${petalWid * 0.54 + petalLen * 0.06} ${-petalLen * 0.93} C ${petalWid * 0.64} ${-petalLen * 0.68} ${petalWid * 0.58} ${-petalLen * 0.24} 0 0 Z`}
                fill={f.base}
              />
              <path
                d={`M 0 0 C ${-petalWid * 0.34} ${-petalLen * 0.16} ${-petalWid * 0.26} ${-petalLen * 0.42} 0 ${-petalLen * 0.46} C ${petalWid * 0.26} ${-petalLen * 0.42} ${petalWid * 0.34} ${-petalLen * 0.16} 0 0 Z`}
                fill={f.deep}
                opacity={0.2}
              />
              <path
                d={`M ${petalWid * 0.06} ${-petalLen * 0.14} C ${petalWid * 0.42} ${-petalLen * 0.3} ${petalWid * 0.54} ${-petalLen * 0.62} ${petalWid * 0.46 + petalLen * 0.06} ${-petalLen * 0.9} C ${petalWid * 0.3 + petalLen * 0.06} ${-petalLen * 0.72} ${petalWid * 0.16} ${-petalLen * 0.44} ${petalWid * 0.06} ${-petalLen * 0.14} Z`}
                fill={f.curl}
                opacity={0.62}
              />
              <path
                d={`M ${-petalWid * 0.05} ${-petalLen * 0.16} C ${-petalWid * 0.38} ${-petalLen * 0.36} ${-petalWid * 0.46} ${-petalLen * 0.66} ${-petalWid * 0.24 + petalLen * 0.03} ${-petalLen * 0.9} C ${-petalWid * 0.24} ${-petalLen * 0.66} ${-petalWid * 0.18} ${-petalLen * 0.4} ${-petalWid * 0.05} ${-petalLen * 0.16} Z`}
                fill={f.light}
                opacity={0.35}
              />
            </g>
          );
        })}
        {/* 花心半球 */}
        <g opacity={clamp01(center)}>
          <ellipse cx={s * 0.03} cy={s * 0.06} rx={s * 0.21} ry={s * 0.17} fill="#8A5630" opacity={0.18} />
          <circle r={s * 0.21} fill="url(#bf-center)" />
          <ellipse cx={-s * 0.065} cy={-s * 0.08} rx={s * 0.075} ry={s * 0.048} fill="#FFF6CF" opacity={0.75} transform={`rotate(-28 ${-s * 0.065} ${-s * 0.08})`} />
          {[
            [-0.07, 0.02, 0.014],
            [0.045, -0.02, 0.017],
            [0.09, 0.06, 0.012],
            [-0.02, 0.095, 0.013],
            [-0.115, 0.08, 0.01],
          ].map(([x, y, rr], i) => (
            <circle key={i} cx={x * s} cy={y * s} r={rr * s} fill="#E79A2E" opacity={0.32} />
          ))}
        </g>
      </g>
    </svg>
  );
};

/** 叶片小包装：复用纸艺叶路径并应用 BloomFlower 内部已声明的渐变。 */
const PaperLeafWithDefs: React.FC<{ id: string; cx: number; cy: number; len: number; wid: number; angle: number; bend: number; scale: number; tone: string; shadow?: boolean; opacity?: number }> = ({ id, ...props }) => {
  const w = props.wid ?? props.len * 0.46;
  const bend = props.bend ?? 0.16;
  const len = props.len;
  return (
    <g transform={`translate(${props.cx} ${props.cy}) rotate(${props.angle ?? 0}) scale(${props.scale ?? 1})`} opacity={props.opacity ?? 1}>
      {props.shadow !== false ? <path d={leafPath(len, w, bend)} fill={id === 'bf-leaf-a' ? '#7FA56A' : '#6E9A58'} opacity={0.14} transform={`translate(${len * 0.06} ${len * 0.07})`} /> : null}
      <path d={leafPath(len, w, bend)} fill={`url(#${id})`} />
      <path d={leafLight(len, w, bend)} fill={id === 'bf-leaf-a' ? '#C8DDA8' : '#A9CC8A'} opacity={0.5} />
      <path d={leafCurl(len, w, bend)} fill={id === 'bf-leaf-a' ? '#E1EDCC' : '#C9E0AC'} opacity={0.66} />
      <path d={leafVein(len, w, bend)} fill="none" stroke={id === 'bf-leaf-a' ? '#7FA56A' : '#6E9A58'} strokeWidth={Math.max(1.4, len * 0.012)} strokeLinecap="round" opacity={0.32} />
    </g>
  );
};

export default BloomFlower;