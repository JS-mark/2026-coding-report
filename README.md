# THE MARK 2026 · 向阳而生

2026 年度 Coding 交互报告（网页）与 66 秒影片（1920×1080 / 30fps / 1980 帧）。

- 在线预览：<https://js-mark.github.io/2026-coding-report/>
- 网页：十章纵向滚动报告，含 12 个月份与 24 小时可交互读数、目录跳章、减少动效开关、弹窗播放器与影片下载。
- 影片：`public/videos/the-mark-2026-v3.mp4` 为 V3 正式成片（H.264 / yuv420p / bt709 / AAC 原创音乐）；旧 V2 成片继续保留。

## 本地运行

```bash
pnpm install
pnpm run dev        # http://127.0.0.1:5173/2026-coding-report/
pnpm test           # 展示投影、指标等式、V3 影片/素材路径与隐私边界自检
pnpm run typecheck
pnpm run build      # 输出 dist/（base: /2026-coding-report/）
pnpm run preview    # 本地预览 dist：http://127.0.0.1:4173/2026-coding-report/
```

## 数据

- 展示数据只有 `public/display-data.json` 与 `src/shared/display-data.json` 两份相同的严格白名单投影：年度总量、个人/工作分段、月度与小时分布、峰值日、活跃日、连续天数、个人前四项目名称与次数、GitHub 六项分类。不含任何原始采集记录、仓库列表、内部配置或账号凭据。
- 新增辅助读数（日均提交、当月/月均、峰值日占全年、所选小时占比、前四项目占比、代码提交占比）全部由投影在运行时计算；所选月份/小时变化时实时更新。
- 网页不请求任何外部服务，字体随包本地加载。

## 部署

- GitHub Pages project site，Vite `base: '/2026-coding-report/'`。
- `.github/workflows/deploy.yml` 在 `main` 分支推送或手动触发时执行：checkout → pnpm 11 / Node 22 → `pnpm install --frozen-lockfile` → `typecheck` → `test` → `build` → 官方 `configure-pages` / `upload-pages-artifact` / `deploy-pages`，仅发布 `dist/`。
- 仓库 Settings → Pages 需将 Source 设为 **GitHub Actions**。

## 结构

| 路径 | 说明 |
|---|---|
| `src/shared/v21/unified.tsx` | 01/03/04/06/07/08 统一纸艺画板（D/M/S 与影片 F） |
| `src/shared/v21/refined.tsx` | 02 个人与工作比例纸片、05 活跃日生机格点阵 |
| `src/shared/v21/enriched.tsx` | 章节书签、旁白纸签、辅助指标、叠页图标与纸叶细节层 |
| `src/shared/bloom/*` | 五瓣纸艺花与叶片 |
| `src/shared/motion.ts` | 66 秒 / 1980 帧十章时间线 |
| `src/web/*`、`src/web/v21/*` | 网页十章、画板缩放、短促图形揭示与播放器 |
| `src/remotion/*` | 影片十章场景与封面 |
| `scripts/test.mjs` | 公开版自检 |