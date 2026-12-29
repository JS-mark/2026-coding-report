// 公开版自检：只依赖 public/display-data.json 与 src/shared/display-data.json 两份展示投影，
// 不依赖任何原始数据或私有脚本。覆盖数据白名单、关键指标等式、影片时间线与隐私边界。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'display-data.json'), 'utf8'));
const srcPub = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'shared', 'display-data.json'), 'utf8'));

const fails = [];
let total = 0;
const check = (name, cond, detail = '') => {
  total++;
  if (!cond) fails.push(`${name}${detail ? ` (${detail})` : ''}`);
};
const sum = (a) => a.reduce((s, x) => s + x, 0);
const pct1 = (part, whole) => Math.round((part * 1000) / whole) / 10;
const f1 = (n) => n.toFixed(1);

// 1. 展示投影一致性与严格白名单
check('public 与 src 投影一致', JSON.stringify(pub) === JSON.stringify(srcPub));
const keys = (o) => Object.keys(o).sort().join(',');
check('顶层键白名单', keys(pub) === 'asOf,github,local,name,year', keys(pub));
check('local 键白名单', keys(pub.local) === ['activeDays', 'elapsedDays', 'hourly', 'monthly', 'peakCount', 'peakDate', 'personal', 'projects', 'streak', 'total', 'work'].join(','), keys(pub.local));
check('github 键白名单', keys(pub.github) === 'categories,total', keys(pub.github));

// 2. 年度口径
const l = pub.local;
check('total = personal + work', l.total === l.personal + l.work);
check('total = 5,673', l.total === 5673);
check('个人占比 37.3% / 工作占比 62.7%', pct1(l.personal, l.total) === 37.3 && pct1(l.work, l.total) === 62.7);

// 3. 月份
check('monthly 12 项且合计 = total', l.monthly.length === 12 && sum(l.monthly) === l.total);
check('11 月 = 1,661 且为峰值月', l.monthly[10] === 1661 && l.monthly.indexOf(Math.max(...l.monthly)) === 10);

// 4. 特别的一天
check('peakDate = 2026-11-29，peakCount = 513', l.peakDate === '2026-11-29' && l.peakCount === 513);
check('峰值日占当月 30.9%', pct1(l.peakCount, l.monthly[10]) === 30.9);

// 5. 活跃日
check('299 / 362 天，82.6%，最长 47 天', l.activeDays === 299 && l.elapsedDays === 362 && pct1(l.activeDays, l.elapsedDays) === 82.6 && l.streak === 47);

// 6. 小时
check('hourly 24 项且合计 = total', l.hourly.length === 24 && sum(l.hourly) === l.total);
check('19 点为峰值 494', l.hourly.indexOf(Math.max(...l.hourly)) === 19 && l.hourly[19] === 494);

// 7. 个人项目
check('projects 4 项', l.projects.length === 4);

// 8. GitHub 独立统计
check('GitHub total = 2,113 且分类合计一致', pub.github.total === 2113 && pub.github.categories.length === 6 && sum(pub.github.categories) === pub.github.total);
check('GitHub 与本地 Git 独立、不相加', pub.github.total !== l.total);

// 9. 新增辅助读数（V2.2 白名单）
check('01 日均提交 = 15.7', f1(l.total / l.elapsedDays) === '15.7');
const monthAvg = l.total / l.monthly.length;
check('03 默认 11 月 = 3.5×；8 月 = 1.2×；1 月 = 0.5×', f1(l.monthly[10] / monthAvg) === '3.5' && f1(l.monthly[7] / monthAvg) === '1.2' && f1(l.monthly[0] / monthAvg) === '0.5');
check('04 峰值日占全年 = 9.0%', f1((l.peakCount / l.total) * 100) === '9.0');
check('06 默认 19 点 = 8.7%；05 点 = 0.4%', f1((l.hourly[19] / l.total) * 100) === '8.7' && f1((l.hourly[5] / l.total) * 100) === '0.4');
const p4 = l.projects.reduce((s, p) => s + p[1], 0);
check('07 前四项目占个人提交 = 83.7%', f1((p4 / l.personal) * 100) === '83.7');
check('08 代码提交占比 = 63.4%', f1((pub.github.categories[0] / pub.github.total) * 100) === '63.4');

// 10. 影片时间线 66s / 1980f / 30fps
const motionSrc = fs.readFileSync(path.join(ROOT, 'src', 'shared', 'motion.ts'), 'utf8');
check('FILM_TOTAL_FRAMES = 1980、FILM_FPS = 30', /FILM_TOTAL_FRAMES\s*=\s*1980/.test(motionSrc) && /FILM_FPS\s*=\s*30/.test(motionSrc));
const ranges = [...motionSrc.matchAll(/from:\s*(\d+),\s*to:\s*(\d+),\s*still:\s*(\d+),\s*transition:\s*\[(\d+),\s*(\d+)\]/g)].map((m) => m.slice(1).map(Number));
let cursor = 0;
let chainOk = ranges.length === 10;
for (const [from, to, still, a, b] of ranges) {
  if (from !== cursor || !(from <= still && still < to) || !(a >= from && b === to && b - a === 10)) chainOk = false;
  cursor = to;
}
check('十章首尾相接、转场 10 帧、结束于 1980', chainOk && cursor === 1980);

// 11. 公开视频、V3 素材与 Pages 子目录路径
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'videos', 'index.json'), 'utf8'));
check('视频清单约定 V3 正式成片并保留 V2', idx.film === 'videos/the-mark-2026-v3.mp4' && idx.filmV3 === 'videos/the-mark-2026-v3.mp4' && idx.filmV2 === 'videos/the-mark-2026-v2.mp4');
const mp4V2 = path.join(ROOT, 'public', 'videos', 'the-mark-2026-v2.mp4');
const mp4V3 = path.join(ROOT, 'public', 'videos', 'the-mark-2026-v3.mp4');
check('旧 V2 公开影片保留且非空', fs.existsSync(mp4V2) && fs.statSync(mp4V2).size > 500000);
check('V3 正式影片存在且非空', fs.existsSync(mp4V3) && fs.statSync(mp4V3).size > 500000);
check('视频清单路径均位于 public/videos', [idx.film, idx.filmV2, idx.filmV3].every((p) => /^videos\/the-mark-2026-v[23]\.mp4$/.test(p) && fs.existsSync(path.join(ROOT, 'public', p))));
const audioV3 = path.join(ROOT, 'public', 'audio', 'sunlit-pages-v3.m4a');
check('V3 原创音轨存在且非空', fs.existsSync(audioV3) && fs.statSync(audioV3).size > 10000);
const artNames = ['butterfly', 'calendar', 'chain', 'clock', 'cubes', 'folder', 'leafCluster', 'notebook', 'sprout', 'sunseal'];
const artDir = path.join(ROOT, 'public', 'art', 'v3');
check('V3 十种 SVG 素材齐全且路径正确', fs.existsSync(artDir) && fs.readdirSync(artDir).filter((f) => f.endsWith('.svg')).sort().join(',') === artNames.map((n) => `${n}.svg`).sort().join(',') && artNames.every((n) => fs.statSync(path.join(artDir, `${n}.svg`)).size > 0));
const filmSrc = fs.readFileSync(path.join(ROOT, 'src', 'remotion', 'Film.tsx'), 'utf8');
const playerSrc = fs.readFileSync(path.join(ROOT, 'src', 'web', 'PlayerModal.tsx'), 'utf8');
const coverSrc = fs.readFileSync(path.join(ROOT, 'src', 'remotion', 'Cover.tsx'), 'utf8');
check('Film 可选 craftAssetBase 传递至 SceneCraft/CraftLayer', /craftAssetBase\?: string/.test(filmSrc) && /<SceneCraft[\s\S]*?assetBase=\{craftAssetBase\}/.test(filmSrc) && /<CraftLayer[\s\S]*?assetBase=\{assetBase\}/.test(filmSrc));
check('播放器使用 BASE_URL 作为 V3 SVG 前缀', /inputProps=\{\{[\s\S]*?audioSrc:[\s\S]*?craftAssetBase: import\.meta\.env\.BASE_URL[\s\S]*?\}\}/.test(playerSrc));
check('独立封面纸艺层不在淡出终点', /<CraftLayer[^>]*frameOrProgress=\{30\}[^>]*duration=\{120\}/.test(coverSrc) || /<CraftLayer[^>]*frameOrProgress=\{120\}(?![^>]*duration=)[^>]*\/>/.test(coverSrc));

// 12. 隐私边界：公开目录不得出现原始快照、私有配置、设计稿或备份
const BANNED_FILES = ['report-data.json', '.npmrc', '.env', 'backup', 'design-v2', 'design-v3', 'logs', 'qa', 'out'];
for (const b of BANNED_FILES) check(`公开根目录无 ${b}`, !fs.existsSync(path.join(ROOT, b)));
const gi = fs.existsSync(path.join(ROOT, '.gitignore')) ? fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8') : '';
for (const b of ['node_modules/', 'dist/', '.npmrc', '.env']) check(`.gitignore 忽略 ${b}`, gi.includes(b));
const BANNED_TEXT = ['report-data', 'scan_failures', 'discovered', 'author_alias', 'AUTH_TOKEN', 'GITHUB_TOKEN', 'ghp_', '/Users/', '.npmrc', 'google-analytics', 'googletagmanager', 'sentry.io', 'api.github.com', 'umami', 'plausible'];
const EXCLUDE = new Set(['pnpm-lock.yaml', 'test.mjs']);
function walk(dir, acc) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, acc);
    else if (/\.(html|js|mjs|css|json|tsx?|svg|txt|md|ya?ml)$/.test(ent.name) && !EXCLUDE.has(ent.name)) acc.push(full);
  }
  return acc;
}
const hits = [];
for (const f of walk(ROOT, [])) {
  const rel = path.relative(ROOT, f);
  if (rel.startsWith('public/display-data.json') || rel.startsWith('src/shared/display-data.json')) continue;
  const text = fs.readFileSync(f, 'utf8');
  for (const w of BANNED_TEXT) if (text.includes(w)) hits.push(`${rel}: ${w}`);
}
check('公开源码/清单/工作流无禁词、无绝对路径、无外部域名', hits.length === 0, hits.slice(0, 5).join('; '));

if (fails.length) {
  console.error(`公开版自检 FAILED ${fails.length}/${total}`);
  for (const f of fails) console.error(' ✗ ' + f);
  process.exit(1);
}
console.log(`公开版自检 OK ${total}/${total}`);