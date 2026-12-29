import type { DisplayData } from './data';
export type { DisplayData } from './data';

/** 百分比统一保留一位小数，由原始整数直接计算。 */
export function pct1(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part * 1000) / whole) / 10;
}

/** 千分位格式化，固定不随 locale 变化。 */
export function fmtInt(n: number): string {
  const neg = n < 0;
  const s = Math.abs(Math.trunc(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg ? '-' + s : s;
}

export const pad2 = (n: number): string => (n < 10 ? '0' + n : String(n));

/** 将投影整理为界面直接使用的派生视图（不引入任何新事实，只做格式与百分比）。 */
export interface DisplayView extends DisplayData {
  peakMonthIndex: number;
  peakMonthCount: number;
  peakMonthPct: number;
  peakDay: number;
  peakDayPct: number;
  activePct: number;
  peakHour: number;
  peakHourCount: number;
  monthLabels: string[];
  hourLabels: string[];
  projectLabels: Array<{ name: string; count: number; color: string }>;
  githubRows: Array<{ label: string; count: number }>;
}

export const GITHUB_LABELS = ['代码提交', '拉取请求', '代码评审', '议题', '仓库贡献', '受限贡献'] as const;
export const PROJECT_COLORS = ['#D76A13', '#599559', '#4681A4', '#8D71B6'] as const;

export function viewOf(data: DisplayData): DisplayView {
  const l = data.local;
  const peakMonthIndex = l.monthly.indexOf(Math.max(...l.monthly));
  const peakDay = Number(l.peakDate.slice(8, 10));
  return {
    ...data,
    peakMonthIndex,
    peakMonthCount: l.monthly[peakMonthIndex],
    peakMonthPct: pct1(l.monthly[peakMonthIndex], l.total),
    peakDay,
    peakDayPct: pct1(l.peakCount, l.monthly[peakMonthIndex]),
    activePct: pct1(l.activeDays, l.elapsedDays),
    peakHour: l.hourly.indexOf(Math.max(...l.hourly)),
    peakHourCount: Math.max(...l.hourly),
    monthLabels: Array.from({ length: 12 }, (_, i) => pad2(i + 1)),
    hourLabels: Array.from({ length: 24 }, (_, i) => pad2(i)),
    projectLabels: l.projects.map(([name, count], i) => ({ name, count, color: PROJECT_COLORS[i] })),
    githubRows: data.github.categories.map((count, i) => ({ label: GITHUB_LABELS[i], count })),
  };
}