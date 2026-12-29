import React from 'react';
import { COLORS, FONT, LABEL_NUM_STYLE, NUM_STYLE, TYPE, unitGap, type TypeBp, type TypeSize } from '../tokens';

/** 文字块默认垂直居中；矩形 [x, y, w, h] 由调用方按设计稿给出。children 可用 flex 行内组合数字与单位。 */
export interface BlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  align?: 'left' | 'center' | 'right';
  justify?: 'center' | 'flex-start' | 'flex-end' | 'baseline';
  gap?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  dataRole?: string;
}

export const Block: React.FC<BlockProps> = ({ x, y, w, h, align = 'left', justify = 'center', gap, className, style, children, dataRole }) => (
  <div
    data-block={dataRole}
    className={className}
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      display: 'flex',
      flexDirection: 'row',
      alignItems: justify === 'baseline' ? 'baseline' : 'center',
      justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
      gap,
      textAlign: align,
      whiteSpace: 'nowrap',
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

export interface TypeTextProps {
  bp: TypeBp;
  token: keyof typeof TYPE;
  color?: string;
  weight?: number;
  serif?: boolean;
  display?: boolean;
  num?: boolean;
  /** 数字类大字号（N/M/E）使用 -0.035em 字距 */
  main?: boolean;
  size?: TypeSize;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  dataRole?: string;
}

/** 按字号 token 渲染的单行文字（统一深绿、思源宋体标题 / 思源黑体正文 / DM Sans 数字）。 */
export const TText: React.FC<TypeTextProps> = ({ bp, token, color = COLORS.ink, weight, serif, display, num, main, size, className, style, children, dataRole }) => {
  const [fs, lh] = size ?? TYPE[token][bp];
  const w = weight ?? (display || num || main ? 700 : serif ? 600 : token === 'R' ? 500 : token === 'V' ? 700 : 400);
  const family = display || num || main ? FONT.display : serif ? FONT.serifCn : FONT.sansCn;
  const isNumLike = display || num || main || token === 'K' || token === 'R' || token === 'V' || token === 'L' || token === 'B';
  return (
    <span
      data-text={dataRole}
      className={className}
      style={{
        fontFamily: family,
        fontWeight: w,
        fontSize: fs,
        lineHeight: `${lh}px`,
        color,
        letterSpacing: main ? '-0.035em' : serif ? 0 : undefined,
        ...(main || display || num || isNumLike ? LABEL_NUM_STYLE : null),
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** 数字 + 单位（B 正文），基线对齐，间距 D/F 16px、M/S 8px。 */
export const NumUnit: React.FC<{
  bp: TypeBp;
  numToken: 'N' | 'M' | 'E';
  num: string;
  unit: string;
  numColor?: string;
  unitColor?: string;
  sizeOverride?: TypeSize;
  role?: string;
  unitRole?: string;
}> = ({ bp, numToken, num, unit, numColor = COLORS.ink, unitColor = COLORS.ink, sizeOverride, role, unitRole }) => (
  <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: unitGap(bp) }}>
    <span data-text={role} style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: (sizeOverride ?? TYPE[numToken][bp])[0], lineHeight: `${(sizeOverride ?? TYPE[numToken][bp])[1]}px`, color: numColor, ...NUM_STYLE }}>
      {num}
    </span>
    <span data-text={unitRole} style={{ fontFamily: FONT.sansCn, fontWeight: 400, fontSize: TYPE.B[bp][0], lineHeight: `${TYPE.B[bp][1]}px`, color: unitColor }}>
      {unit}
    </span>
  </span>
);