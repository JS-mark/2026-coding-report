import React from 'react';
import { COLORS, FONT, LABEL_NUM_STYLE } from '../tokens';
import { roundedBarPath, roundedHBarPath } from '../bloom/RoundedBar';

/** 纯色实心圆角柱路径：底部贴基线、顶部圆角；宽度/高度为 0 时安全返回。 */
export const barPath = (x: number, baseY: number, w: number, h: number, peakTop = true): string => roundedBarPath(x, baseY - h, w, h, peakTop ? Math.min(w / 2, h / 2) : 0, 0);

/** 图表 svg 使用整张画板坐标系（网页默认 1440×900，影片传 1920×1080），所有图形由画板坐标精确绘制。 */
const WEB_BOUNDS = { w: 1440, h: 900 };
export interface CanvasBounds { w: number; h: number }

/**
 * 月份柱状图（03 章）。
 * 12 根实心圆角柱；高度按最大值 1,661 线性计算；十一月橙色其余绿色（可按 peakColor 0→1 切换）。
 */
export interface MonthBarsProps {
  monthly: number[];
  peakIndex: number;
  x: number;
  plotW: number;
  slot: number;
  barW: number;
  maxH: number;
  baseY: number;
  grow: number[];
  peakColor?: number;
  /** 当前高亮柱（网页选择月）；缺省为峰值月 */
  selected?: number;
  /** 高亮切换 120ms 填充过渡（减少动效模式传 false） */
  fillTransition?: boolean;
  /** 标签显现进度（影片文字 0–10f 进入；网页恒为 1） */
  labelOpacity?: number;
  labelSize: number;
  labelY: number;
  showLabels?: boolean;
  bounds?: CanvasBounds;
}

export const MonthBars: React.FC<MonthBarsProps> = ({ monthly, peakIndex, x, plotW, slot, barW, maxH, baseY, grow, peakColor = 1, selected, fillTransition = false, labelOpacity = 1, labelSize, labelY, showLabels = true, bounds = WEB_BOUNDS }) => {
  const max = Math.max(...monthly);
  const step = slot || plotW / monthly.length;
  const vw = `0 0 ${bounds.w} ${bounds.h}`;
  const sel = selected ?? peakIndex;
  return (
    <svg width={bounds.w} height={bounds.h} viewBox={vw} style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible', pointerEvents: 'none', maxWidth: 'none' }} aria-hidden>
      {monthly.map((v, i) => {
        const h = (v / max) * maxH * Math.max(0, Math.min(1, grow[i] ?? 1));
        if (h <= 0.01) return null;
        const cx = x + (i + 0.5) * step;
        const isSel = i === sel;
        const fill = isSel ? (peakColor > 0.5 ? COLORS.dataOrange : COLORS.dataGreen) : COLORS.dataGreen;
        return <path key={i} d={barPath(cx - barW / 2, baseY, barW, h)} fill={fill} style={fillTransition ? { transition: 'fill 120ms linear' } : undefined} />;
      })}
      {showLabels
        ? monthly.map((_, i) => {
            const cx = x + (i + 0.5) * step;
            return (
              <text key={`l${i}`} x={cx} y={labelY + labelSize / 2} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.display} fontWeight={500} fontSize={labelSize} fill={COLORS.ink} style={{ ...LABEL_NUM_STYLE, opacity: labelOpacity }}>
                {String(i + 1).padStart(2, '0')}
              </text>
            );
          })
        : null}
    </svg>
  );
};

/**
 * 小时柱状图（06 章）。
 * 24 根实心圆角柱；18–23 全部 DataBlue 不透明；第 20 根（19 点）高亮后 DataOrange。
 */
export interface HourBarsProps {
  hourly: number[];
  peakIndex: number;
  x: number;
  plotW: number;
  barW: number;
  maxH: number;
  baseY: number;
  grow: number[];
  highlight?: number;
  /** 当前高亮柱（网页选择小时）；缺省为峰值小时 */
  selected?: number;
  /** 高亮切换 120ms 填充过渡（减少动效模式传 false） */
  fillTransition?: boolean;
  /** 标签显现进度（影片文字 0–10f 进入；网页恒为 1） */
  labelOpacity?: number;
  labelSize: number;
  labelY: number;
  labels?: number[];
  bounds?: CanvasBounds;
}

export const HourBars: React.FC<HourBarsProps> = ({ hourly, peakIndex, x, plotW, barW, maxH, baseY, grow, highlight = 1, selected, fillTransition = false, labelOpacity = 1, labelSize, labelY, labels = [0, 6, 12, 18, 23], bounds = WEB_BOUNDS }) => {
  const max = Math.max(...hourly);
  const step = plotW / hourly.length;
  const vw = `0 0 ${bounds.w} ${bounds.h}`;
  const sel = selected ?? peakIndex;
  return (
    <svg width={bounds.w} height={bounds.h} viewBox={vw} style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible', pointerEvents: 'none', maxWidth: 'none' }} aria-hidden>
      {hourly.map((v, i) => {
        const h = (v / max) * maxH * Math.max(0, Math.min(1, grow[i] ?? 1));
        if (h <= 0.01) return null;
        const cx = x + (i + 0.5) * step;
        const isSel = i === sel;
        return <path key={i} d={barPath(cx - barW / 2, baseY, barW, h)} fill={isSel ? (highlight >= 1 ? COLORS.dataOrange : COLORS.dataBlue) : COLORS.dataBlue} style={fillTransition ? { transition: 'fill 120ms linear' } : undefined} />;
      })}
      {labels.map((i) => {
        const cx = x + (i + 0.5) * step;
        return (
          <text key={`l${i}`} x={cx} y={labelY + labelSize / 2} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.display} fontWeight={500} fontSize={labelSize} fill={COLORS.ink} style={{ ...LABEL_NUM_STYLE, opacity: labelOpacity }}>
            {String(i).padStart(2, '0')}
          </text>
        );
      })}
    </svg>
  );
};

/**
 * 双色比例胶囊（02 章）：外部圆角 = 高度一半；内部按 personal / (personal + work) 精确分界。
 * grow 0..1 时从零宽（左端固定）展开。
 */
export interface PillShareProps {
  personal: number;
  work: number;
  x: number;
  y: number;
  w: number;
  h: number;
  grow?: number;
}

export const PillShare: React.FC<PillShareProps> = ({ personal, work, x, y, w, h, grow = 1 }) => {
  const g = Math.max(0, Math.min(1, grow));
  const total = personal + work;
  const pw = (w * personal) / total;
  const clipId = React.useId().replace(/:/g, '');
  const shownW = Math.max(0.001, w * g);
  return (
    <svg width={Math.ceil(w) + 4} height={h + 8} viewBox={`${x - 2} ${y - 4} ${w + 4} ${h + 8}`} style={{ position: 'absolute', left: x - 2, top: y - 4, overflow: 'hidden', pointerEvents: 'none' }} aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={shownW} height={h} rx={Math.min(h / 2, shownW / 2)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={x} y={y} width={w} height={h} fill={COLORS.dataBlue} />
        <rect x={x} y={y} width={pw} height={h} fill={COLORS.dataOrange} />
      </g>
    </svg>
  );
};

/**
 * 活跃比例圆环（05 章）：外径 d、厚度 th，从正上方顺时针填充 fraction，其余 #DCE8D4。
 */
export interface RingProps {
  cx: number;
  cy: number;
  d: number;
  th: number;
  fraction: number;
  progress?: number;
}

export const ActiveRing: React.FC<RingProps> = ({ cx, cy, d, th, fraction, progress = 1 }) => {
  const r = (d - th) / 2;
  const len = 2 * Math.PI * r;
  const shown = len * fraction * Math.max(0, Math.min(1, progress));
  return (
    <svg width={d} height={d} viewBox={`${cx - d / 2} ${cy - d / 2} ${d} ${d}`} style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, display: 'block', overflow: 'visible' }} aria-hidden>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.ringTrack} strokeWidth={th} />
      {shown > 0.01 ? <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.dataGreen} strokeWidth={th} strokeDasharray={`${shown} ${len}`} transform={`rotate(-90 ${cx} ${cy})`} /> : null}
    </svg>
  );
};

/**
 * 个人项目横条（07 章）：四行横条与右端数值列独立；右侧数值列与最长柱右侧保留 D 48px / F 72px。
 */
export interface ProjectBarsProps {
  rows: Array<{ name: string; count: number; color: string }>;
  nameX: number;
  nameW: number;
  barX: number;
  barW: number;
  numX: number;
  numW: number;
  rowCenters: number[];
  barH: number;
  grow: number[];
  bp: 'D' | 'F';
  size: { R: number; V: number };
  showNames?: boolean;
  showValues?: boolean;
  /** 名称/数值文字显现进度（影片 0–10f）；网页恒为 1 */
  labelOpacity?: number;
  /** 名称/数值文字入场位移（px，≤8） */
  labelOffset?: number;
}

export const ProjectBars: React.FC<ProjectBarsProps> = ({ rows, nameX, nameW, barX, barW, numX, numW, rowCenters, barH, grow, bp, size, showNames = true, showValues = true, labelOpacity = 1, labelOffset = 0 }) => {
  const max = Math.max(...rows.map((r) => r.count));
  const nameLh = bp === 'D' ? 34 : 46;
  const valLh = bp === 'D' ? 40 : 54;
  return (
    <>
      {rows.map((r, i) => {
        const cy = rowCenters[i];
        const g = Math.max(0, Math.min(1, grow[i] ?? 1));
        const bw = (r.count / max) * barW * g;
        return (
          <React.Fragment key={r.name}>
            {showNames ? (
              <div data-block={`project-name-${i}`} style={{ position: 'absolute', left: nameX, top: cy - nameLh / 2, width: nameW, height: nameLh, display: 'flex', alignItems: 'center', fontFamily: FONT.sansCn, fontWeight: 500, fontSize: size.R, lineHeight: `${nameLh}px`, color: COLORS.ink, whiteSpace: 'nowrap', opacity: labelOpacity, transform: labelOffset ? `translateY(${labelOffset}px)` : undefined }}>
                {r.name}
              </div>
            ) : null}
            <svg width={Math.ceil(barW) + 2} height={barH + 2} viewBox={`${barX - 1} ${cy - barH / 2 - 1} ${barW + 2} ${barH + 2}`} style={{ position: 'absolute', left: barX - 1, top: cy - barH / 2 - 1, overflow: 'visible' }} aria-hidden>
              {bw > 0.01 ? <path d={roundedHBarPath(barX, cy - barH / 2, Math.min(barW, bw), barH, barH / 2, barH / 2)} fill={r.color} /> : null}
            </svg>
            {showValues ? (
              <div data-block={`project-value-${i}`} style={{ position: 'absolute', left: numX, top: cy - valLh / 2, width: numW, height: valLh, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: FONT.display, fontWeight: 700, fontSize: size.V, lineHeight: `${valLh}px`, color: COLORS.ink, ...LABEL_NUM_STYLE, whiteSpace: 'nowrap', opacity: labelOpacity, transform: labelOffset ? `translateY(${labelOffset}px)` : undefined }}>
                {r.count.toLocaleString('en-US')}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};