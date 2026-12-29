/**
 * DisplayData — V2.1 公开展示投影。
 * 网页读取 public/display-data.json，影片打包内嵌 src/shared/display-data.json；
 * 二者为同一份公开展示投影（字段严格白名单），不含任何原始采集数据。
 */
export interface DisplayData {
  year: number;
  asOf: string;
  name: string;
  local: {
    total: number;
    personal: number;
    work: number;
    monthly: number[];
    peakDate: string;
    peakCount: number;
    activeDays: number;
    elapsedDays: number;
    streak: number;
    hourly: number[];
    projects: Array<[string, number]>;
  };
  github: {
    total: number;
    categories: number[];
  };
}

const PROJECTION_TOP = ['year', 'asOf', 'name', 'local', 'github'];
const PROJECTION_LOCAL = ['total', 'personal', 'work', 'monthly', 'peakDate', 'peakCount', 'activeDays', 'elapsedDays', 'streak', 'hourly', 'projects'];
const PROJECTION_GITHUB = ['total', 'categories'];

/** 运行期白名单校验：只接受投影中的字段，拒绝任何多余键。 */
export function validateDisplay(raw: unknown): string[] {
  const errs: string[] = [];
  if (!raw || typeof raw !== 'object') return ['投影不是对象'];
  const o = raw as Record<string, unknown>;
  const checkKeys = (label: string, obj: unknown, allow: string[]) => {
    if (!obj || typeof obj !== 'object') {
      errs.push(`${label} 缺失`);
      return;
    }
    const ks = Object.keys(obj as Record<string, unknown>);
    if (ks.length !== allow.length || ks.some((k) => !allow.includes(k))) errs.push(`${label} 字段不在投影白名单内`);
  };
  checkKeys('顶层', o, PROJECTION_TOP);
  checkKeys('local', o.local, PROJECTION_LOCAL);
  checkKeys('github', o.github, PROJECTION_GITHUB);
  const l = o.local as DisplayData['local'] | undefined;
  const g = o.github as DisplayData['github'] | undefined;
  if (l && g) {
    const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
    if (l.personal + l.work !== l.total) errs.push('个人 + 工作 ≠ 总提交');
    if (l.monthly.length !== 12 || sum(l.monthly) !== l.total) errs.push('月度投影不完整');
    if (l.hourly.length !== 24 || sum(l.hourly) !== l.total) errs.push('小时投影不完整');
    if (g.categories.length !== 6 || sum(g.categories) !== g.total) errs.push('GitHub 分类投影不完整');
    if (l.projects.length !== 4) errs.push('项目投影应为 4 项');
  }
  return errs;
}