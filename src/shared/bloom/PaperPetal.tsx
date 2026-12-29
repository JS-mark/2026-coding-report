import React from 'react';
import { clamp01 } from '../tokens';
import { leafCurl, leafLight, leafPath, leafVein, petalBody, petalBaseShade, petalCurl } from './shapes';

export type PetalTone = 'yellow' | 'orange' | 'cream' | 'leaf' | 'leafDeep';

const TONES: Record<PetalTone, { base: string; light: string; deep: string; curl: string }> = {
  yellow: { base: '#FFCE55', light: '#FFE08A', deep: '#F2A93B', curl: '#FFF1C2' },
  orange: { base: '#FFA56B', light: '#FFC090', deep: '#EE8850', curl: '#FFE1CC' },
  cream: { base: '#FFBB68', light: '#FFD49A', deep: '#EE9A4C', curl: '#FFE8CF' },
  leaf: { base: '#A9C783', light: '#C8DDA8', deep: '#7FA56A', curl: '#E1EDCC' },
  leafDeep: { base: '#8DB673', light: '#A9CC8A', deep: '#6E9A58', curl: '#C9E0AC' },
};

let uidSeq = 0;

export interface PaperPetalProps {
  cx: number;
  cy: number;
  /** 长度（px） */
  len: number;
  /** 宽度（px） */
  wid?: number;
  /** 旋转角度（度），0 = 向上（-y）；旋转原点为 (cx, cy) 花心 */
  angle?: number;
  tone?: PetalTone;
  scale?: number;
  opacity?: number;
  /** 是否在花瓣下方投下暖影 */
  shadow?: boolean;
  /** 卷边强度 0..1.6 */
  curl?: number;
  skew?: number;
}

/**
 * PaperPetal — 纸艺花瓣（原生 SVG 路径，无位图）。
 * 由「主体 + 卷边亮面 + 根部柔和阴影」叠出纸张层次；平面渐变与柔和卷边，无描边无纹理线。
 */
export const PaperPetal: React.FC<PaperPetalProps> = ({ cx, cy, len, wid, angle = 0, tone = 'yellow', scale = 1, opacity = 1, shadow = true, curl = 1, skew = 0.06 }) => {
  const [id] = React.useState(() => `pp${++uidSeq}`);
  const w = wid ?? len * 0.66;
  const t = TONES[tone];
  const c = clamp01(curl / 1.6);
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle}) scale(${Math.max(0, scale)})`} opacity={opacity}>
      <defs>
        <radialGradient id={id} cx="38%" cy="22%" r="88%">
          <stop offset="0" stopColor={t.light} />
          <stop offset="0.55" stopColor={t.base} />
          <stop offset="1" stopColor={t.deep} />
        </radialGradient>
      </defs>
      {shadow ? <path d={petalBody(len, w, skew)} fill={t.base} opacity={0.24} transform={`translate(${len * 0.07} ${len * 0.08})`} /> : null}
      <path d={petalBody(len, w, skew)} fill={`url(#${id})`} />
      <path d={petalBaseShade(len, w)} fill={t.deep} opacity={0.22} />
      {c > 0.02 ? <path d={petalCurl(len, w, skew)} fill={t.curl} opacity={0.62 * c} /> : null}
    </g>
  );
};

export interface PaperLeafProps {
  cx: number;
  cy: number;
  len: number;
  wid?: number;
  angle?: number;
  bend?: number;
  scale?: number;
  opacity?: number;
  shadow?: boolean;
  tone?: 'leaf' | 'leafDeep';
}

/** 纸艺绿叶（尖椭圆、略弯、柔和卷边）；使用纸艺原材质。 */
export const PaperLeaf: React.FC<PaperLeafProps> = ({ cx, cy, len, wid, angle = 0, bend = 0.16, scale = 1, opacity = 1, shadow = true, tone = 'leaf' }) => {
  const [id] = React.useState(() => `pl${++uidSeq}`);
  const w = wid ?? len * 0.46;
  const t = TONES[tone];
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle}) scale(${Math.max(0, scale)})`} opacity={opacity}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={t.deep} />
          <stop offset="0.55" stopColor={t.base} />
          <stop offset="1" stopColor={t.light} />
        </linearGradient>
      </defs>
      {shadow ? <path d={leafPath(len, w, bend)} fill={t.deep} opacity={0.14} transform={`translate(${len * 0.06} ${len * 0.07})`} /> : null}
      <path d={leafPath(len, w, bend)} fill={`url(#${id})`} />
      <path d={leafLight(len, w, bend)} fill={t.light} opacity={0.5} />
      <path d={leafCurl(len, w, bend)} fill={t.curl} opacity={0.66} />
      <path d={leafVein(len, w, bend)} fill="none" stroke={t.deep} strokeWidth={Math.max(1.4, len * 0.012)} strokeLinecap="round" opacity={0.32} />
    </g>
  );
};