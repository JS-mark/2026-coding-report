import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import displayJson from '../shared/display-data.json';
import { validateDisplay, type DisplayData } from '../shared/data';
import { viewOf } from '../shared/derived';
import { CHAPTER_TIMING, FILM_FPS, FILM_TOTAL_FRAMES, chapterAt } from '../shared/motion';
import { COLORS, EASE, FILM, clamp01, eased } from '../shared/tokens';
import { BloomFlower } from '../shared/bloom/BloomFlower';
import { Block, TText } from '../shared/v21/blocks';
import { ACTIVE_BG, SCOPE_BG, ActiveGrid, ScopePaperPieces } from '../shared/v21/refined';
import { GithubBoard, HourBoard, MonthBoard, PeakBoard, ProjectsBoard, TotalCard, UNIFIED_BG } from '../shared/v21/unified';
import { EnrichedLayer } from '../shared/v21/enriched';
import { CraftLayer } from '../shared/v3/CraftLayer';

const RAW = displayJson as unknown as DisplayData;
const ERR = validateDisplay(RAW);
if (ERR.length) throw new Error(`展示数据投影校验失败：${ERR.join('；')}`);
const D = viewOf(RAW);

export const FILM_META = {
  id: 'TheMark2026',
  durationInFrames: FILM_TOTAL_FRAMES,
  fps: FILM_FPS,
  width: FILM.W,
  height: FILM.H,
  title: 'THE MARK 2026',
};

const OUT = EASE.out;
const IO = EASE.inOut;
/** 数字计数缓动 cubic-bezier(.3,.85,.4,1)，单调不超调。 */
const COUNT: [number, number, number, number] = [0.3, 0.85, 0.4, 1];
/** 通用图表/图形缓动：cubic-bezier(.22,1,.36,1)，单调不超调。 */
const GROW = OUT;
/** 局部帧进度（章内 r，0..1），仅在区间内计算缓动，区间外直接返回端值以避免无谓误差。 */
const rp = (r: number, a: number, b: number, curve: readonly [number, number, number, number] = OUT): number => {
  if (r <= a) return 0;
  if (r >= b) return 1;
  return eased(a, b, r, curve);
};
/** 文字进入：r0→r10，初始 opacity .75，位移 ≤8px，目标 opacity 1 / 位移 0。 */
const textIn = (r: number): { opacity: number; transform: string } => {
  const p = rp(r, 0, 10, OUT);
  return { opacity: 0.75 + 0.25 * p, transform: `translateY(${(1 - p) * 8}px)` };
};
const END_DAY = Number(D.asOf.slice(8, 10));

const Stage: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: 'hidden', fontFamily: "'Noto Sans SC', 'PingFang SC', sans-serif", color: COLORS.ink }}>{children}</AbsoluteFill>
);
/** 两章背景交叉柔融：cur 渐变在 1-t，next 渐变在 t（均为全幅 1920×1080）。 */
const Backdrop: React.FC<{ cur: string; next?: string; t?: number }> = ({ cur, next, t = 0 }) => (
  <>
    {next ? <div aria-hidden style={{ position: 'absolute', inset: 0, background: next, opacity: t }} /> : null}
    <div aria-hidden style={{ position: 'absolute', inset: 0, background: cur, opacity: 1 - t }} />
  </>
);

/** V3 章装饰：与场景同一 outP 退场，转场不露出下一章贴纸。 */
const SceneCraft: React.FC<{ ch: string; r: number; duration: number; outP: number; assetBase?: string }> = ({ ch, r, duration, outP, assetBase }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: outP }} aria-hidden>
    <CraftLayer bp="F" chapter={ch} frameOrProgress={r} duration={duration} assetBase={assetBase} />
  </div>
);

/* ============ 00 封面 [0,120) r=frame ============ */
const CoverScene: React.FC<{ r: number }> = ({ r }) => {
  const scale = 0.94 + 0.06 * rp(r, 0, 28);
  const spread = 5 * (1 - rp(r, 0, 28));
  const petals: [number, number, number, number, number] = [0, 1, 2, 3, 4].map((i) => rp(r, i * 3, i * 3 + 16, EASE.bloom)) as [number, number, number, number, number];
  const tP = rp(r, 0, 10);
  const tStyle: React.CSSProperties = { opacity: 0.75 + 0.25 * tP, transform: `translateY(${(1 - tP) * 8}px)` };
  // 110–119 转场：旧文字先退场（0.0–0.15s = 0–4.5f），背景短融至 Sun
  const outP = 1 - rp(r, 110, 115, IO);
  const toSun = rp(r, 110, 120, IO);
  return (
    <Stage bg={COLORS.paper}>
      <Backdrop cur={UNIFIED_BG.paper} next={UNIFIED_BG.sun} t={toSun} />
      {/* 花后柔光：#FFE6AF opacity .46→0，宽高为花外框 1.12×、中心同花 */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: 1010 + 353 - 353 * 1.12,
          top: 182 + 358 - 358 * 1.12,
          width: 706 * 1.12,
          height: 716 * 1.12,
          borderRadius: '50%',
          background: 'radial-gradient(50% 50% at 50% 50%, #FFE6AF 0%, rgba(255,230,175,0) 100%)',
          opacity: 0.46 * (1 - rp(r, 0, 28, OUT)),
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <div style={{ position: 'absolute', inset: 0, ...tStyle }}>
          <Block x={210} y={336} w={650} h={44} dataRole="cover-k">
            <TText bp="F" token="K" weight={500}>
              2026 年度 Coding 报告
            </TText>
          </Block>
          <Block x={204} y={408} w={684} h={152} dataRole="cover-title">
            <TText bp="F" token="H" serif>
              向阳而生
            </TText>
          </Block>
          <Block x={210} y={600} w={650} h={44} dataRole="cover-sign">
            <TText bp="F" token="K" weight={500}>
              {`${D.name} · 截至 12 月 ${END_DAY} 日`}
            </TText>
          </Block>
        </div>
        <div style={{ position: 'absolute', left: 1010, top: 182, width: 706, height: 716, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BloomFlower size={706} bloom={1} petals={petals} spreadDeg={spread} leaves={clamp01(rp(r, 0, 22))} center={clamp01(rp(r, 0, 22))} breath={r / 30} style={{ transform: `scale(${scale})` }} />
        </div>
        <EnrichedLayer bp="F" chapter="00" v={D} textT={rp(r, 0, 10)} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 01 年度提交 [120,270) r=frame-120（统一纸艺风格） ============ */
const TotalScene: React.FC<{ r: number }> = ({ r }) => {
  // 标签/单位 0–10f；数字 0–24f 真实计数；纸片图形同步 0–26f。
  const textT = rp(r, 0, 10, OUT);
  const countT = rp(r, 0, 24, COUNT);
  const count = Math.round(D.local.total * countT);
  const cardT = rp(r, 0, 26, GROW);
  const outP = 1 - rp(r, 140, 145, IO);
  const next = rp(r, 140, 150, IO);
  return (
    <Stage bg={COLORS.sun}>
      <Backdrop cur={UNIFIED_BG.sun} next={SCOPE_BG} t={next} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <TotalCard bp="F" total={count} textT={textT} cardT={cardT} />
        <EnrichedLayer bp="F" chapter="01" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 02 个人与工作 [270,450) r=frame-270（重新定稿：比例纸片） ============ */
const ScopeScene: React.FC<{ r: number }> = ({ r }) => {
  const textT = rp(r, 0, 10, OUT);
  const cardT = rp(r, 0, 26, GROW);
  const outP = 1 - rp(r, 170, 175, IO);
  const next = rp(r, 170, 180, IO);
  return (
    <Stage bg={mix('#FFF4E9', COLORS.paper, next)}>
      <div style={{ position: 'absolute', inset: 0, background: SCOPE_BG, opacity: 1 - next }} aria-hidden />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <ScopePaperPieces bp="F" personal={D.local.personal} work={D.local.work} cardT={cardT} textT={textT} />
        <EnrichedLayer bp="F" chapter="02" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 03 月份 [450,690) r=frame-450（统一纸艺风格） ============ */
const MonthlyScene: React.FC<{ r: number }> = ({ r }) => {
  // 读数及图板 0–10f 出现（图板 opacity .86→1）；12 柱逐根 r0+i → r16+i；11 月珊瑚固定。
  const textT = rp(r, 0, 10, OUT);
  const plateT = rp(r, 0, 10, OUT);
  const grow = D.local.monthly.map((_, i) => rp(r, i, i + 16, GROW));
  const wipe = rp(r, 230, 240, IO);
  const outP = 1 - rp(r, 230, 235, IO);
  return (
    <Stage bg={COLORS.paper}>
      <Backdrop cur={UNIFIED_BG.paper} next={UNIFIED_BG.sun} t={wipe} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <MonthBoard bp="F" monthly={D.local.monthly} total={D.local.total} selected={D.peakMonthIndex} textT={textT} plateT={plateT} barGrow={grow} />
        <EnrichedLayer bp="F" chapter="03" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 04 特别的一天 [690,870) r=frame-690（统一纸艺风格） ============ */
const PeakScene: React.FC<{ r: number }> = ({ r }) => {
  // 文字 0–10f 并行；纸片 0–22f 轻动效（日历平移 12px 一次回落不超调）；170–179 转场。
  const textT = rp(r, 0, 10, OUT);
  const calT = rp(r, 0, 22, GROW);
  const cardT = rp(r, 0, 22, GROW);
  const outP = 1 - rp(r, 170, 175, IO);
  const next = rp(r, 170, 180, IO);
  const peakMonth = Number(D.local.peakDate.slice(5, 7)) || D.peakMonthIndex + 1;
  const peakMonthCount = D.local.monthly[peakMonth - 1] ?? D.peakMonthCount;
  return (
    <Stage bg={COLORS.sun}>
      <Backdrop cur={UNIFIED_BG.sun} next={ACTIVE_BG} t={next} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <PeakBoard bp="F" month={peakMonth} day={D.peakDay} count={D.local.peakCount} monthCount={peakMonthCount} textT={textT} cardT={cardT} calT={calT} />
        <EnrichedLayer bp="F" chapter="04" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 05 活跃日 [870,1080) r=frame-870（重新定稿：生机格点阵） ============ */
const DaysScene: React.FC<{ r: number }> = ({ r }) => {
  const textT = rp(r, 0, 10, OUT);
  const plateT = rp(r, 0, 28, GROW);
  const fillT = rp(r, 0, 28, GROW);
  const outP = 1 - rp(r, 200, 205, IO);
  const next = rp(r, 200, 210, IO);
  return (
    <Stage bg={mix('#EDF5E6', COLORS.sky, next)}>
      <div style={{ position: 'absolute', inset: 0, background: ACTIVE_BG, opacity: 1 - next }} aria-hidden />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <ActiveGrid bp="F" activeDays={D.local.activeDays} elapsedDays={D.local.elapsedDays} streak={D.local.streak} plateT={plateT} fillT={fillT} textT={textT} />
        <EnrichedLayer bp="F" chapter="05" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 06 小时分布 [1080,1260) r=frame-1080（统一纸艺风格） ============ */
const HoursScene: React.FC<{ r: number }> = ({ r }) => {
  // 读数/图板 0–10f；24 柱分三组、组内间隔 2 帧：0+2*floor(i/8) → 20+2*floor(i/8)；19 点珊瑚固定。
  const textT = rp(r, 0, 10, OUT);
  const plateT = rp(r, 0, 10, OUT);
  const grow = D.local.hourly.map((_, i) => rp(r, 2 * Math.floor(i / 8), 20 + 2 * Math.floor(i / 8), GROW));
  const outP = 1 - rp(r, 170, 175, IO);
  const next = rp(r, 170, 180, IO);
  return (
    <Stage bg={COLORS.sky}>
      <Backdrop cur={UNIFIED_BG.sky} next={UNIFIED_BG.lav} t={next} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <HourBoard bp="F" hourly={D.local.hourly} selected={D.peakHour} textT={textT} plateT={plateT} barGrow={grow} />
        <EnrichedLayer bp="F" chapter="06" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 07 个人项目 [1260,1500) r=frame-1260 ============ */
const ProjectsScene: React.FC<{ r: number }> = ({ r }) => {
  // 标题/各行标签数值 0–10f；4 条 bar 从 r0+2i → r20+2i（共 26 帧）；230–239 转场。
  const textT = rp(r, 0, 10, OUT);
  const grow = D.projectLabels.map((_, i) => rp(r, 2 * i, 20 + 2 * i, GROW));
  const outP = 1 - rp(r, 230, 235, IO);
  const next = rp(r, 230, 240, IO);
  const rows: Array<[string, number]> = D.local.projects.map(([name, count]) => [name, count]);
  return (
    <Stage bg={COLORS.lavender}>
      <Backdrop cur={UNIFIED_BG.lav} next={UNIFIED_BG.sky} t={next} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <ProjectsBoard bp="F" projects={rows} textT={textT} barGrow={grow} plateT={1} />
        <EnrichedLayer bp="F" chapter="07" v={D} textT={textT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 08 GitHub 贡献 [1500,1740) r=frame-1500（统一纸艺风格） ============ */
const GitHubScene: React.FC<{ r: number }> = ({ r }) => {
  // 左列 0–10f；6 行与短注 0–12f 并行；纸板独立 0–10f（opacity .86→1）；230–239 转场。
  const leftT = rp(r, 0, 10, OUT);
  const rowsT = rp(r, 0, 12, OUT);
  const plateT = rp(r, 0, 10, OUT);
  const outP = 1 - rp(r, 230, 235, IO);
  const next = rp(r, 230, 240, IO);
  return (
    <Stage bg={COLORS.sky}>
      <Backdrop cur={UNIFIED_BG.sky} next={UNIFIED_BG.paper} t={next} />
      <div style={{ position: 'absolute', inset: 0, opacity: outP }}>
        <GithubBoard bp="F" total={D.github.total} rows={D.githubRows} leftT={leftT} rowsT={rowsT} plateT={plateT} />
        <EnrichedLayer bp="F" chapter="08" v={D} textT={leftT} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
    </Stage>
  );
};

/* ============ 09 尾声 [1740,1980) r=frame-1740 ============ */
const EpilogueScene: React.FC<{ r: number }> = ({ r }) => {
  // 花瓣同封面：花 scale .94→1 并行 0–28；花瓣 3 帧间隔各 16 帧
  const scale = 0.94 + 0.06 * rp(r, 0, 28);
  const spread = 5 * (1 - rp(r, 0, 28));
  const petals: [number, number, number, number, number] = [0, 1, 2, 3, 4].map((i) => rp(r, i * 3, i * 3 + 16, EASE.bloom)) as [number, number, number, number, number];
  const t = textIn(r);
  // 230–239 柔和淡至暖白纸张
  const fade = rp(r, 230, 240, IO);
  return (
    <Stage bg={COLORS.paper}>
      <Backdrop cur={UNIFIED_BG.paper} />
      {/* 花后柔光：#FFE6AF opacity .46→0，宽高为花外框 1.12×、中心同花 */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: 776 + 184 - 184 * 1.12,
          top: 120 + 188 - 188 * 1.12,
          width: 368 * 1.12,
          height: 376 * 1.12,
          borderRadius: '50%',
          background: 'radial-gradient(50% 50% at 50% 50%, #FFE6AF 0%, rgba(255,230,175,0) 100%)',
          opacity: 0.46 * (1 - rp(r, 0, 28, OUT)),
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'absolute', left: 776, top: 120, width: 368, height: 376, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <BloomFlower size={368} bloom={1} petals={petals} spreadDeg={spread} leaves={clamp01(rp(r, 0, 22))} center={clamp01(rp(r, 0, 22))} breath={r / 30} style={{ transform: `scale(${scale})` }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, ...t }}>
        <Block x={350} y={570} w={1220} h={104} align="center">
          <TText bp="F" token="E" serif>
            明天，继续生长。
          </TText>
        </Block>
        <Block x={560} y={720} w={800} h={44} align="center">
          <TText bp="F" token="K" weight={500}>
            {`${D.name} · ${D.year}`}
          </TText>
        </Block>
        <EnrichedLayer bp="F" chapter="09" v={D} textT={rp(r, 0, 10)} leafT={rp(r, 0, 16)} iconT={rp(r, 0, 30)} />
      </div>
      {fade > 0 ? <AbsoluteFill style={{ background: '#FFFAF0', opacity: fade }} /> : null}
    </Stage>
  );
};

/* ============ 主合成 ============ */
const SCENES: Record<string, React.FC<{ r: number }>> = {
  '00': CoverScene,
  '01': TotalScene,
  '02': ScopeScene,
  '03': MonthlyScene,
  '04': PeakScene,
  '05': DaysScene,
  '06': HoursScene,
  '07': ProjectsScene,
  '08': GitHubScene,
  '09': EpilogueScene,
};

/** 颜色线性混合（#rrggbb）。 */
function mix(a: string, b: string, t: number): string {
  const k = clamp01(t);
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = (u: number, v: number) => Math.round(u + (v - u) * k);
  return `#${[c((pa >> 16) & 255, (pb >> 16) & 255), c((pa >> 8) & 255, (pb >> 8) & 255), c(pa & 255, pb & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const Film: React.FC<{ audioSrc?: string; craftAssetBase?: string }> = ({ audioSrc, craftAssetBase }) => {
  const frame = useCurrentFrame();
  const ch = chapterAt(frame);
  const SceneComp = SCENES[ch.id] ?? CoverScene;
  return (
    <AbsoluteFill style={{ background: COLORS.paper }}>
      <Audio src={audioSrc ?? staticFile('audio/sunlit-pages-v3.m4a')} />
      <SceneComp r={frame - ch.from} />
      <SceneCraft ch={ch.id} r={frame - ch.from} duration={ch.to - ch.from} outP={1 - rp(frame - ch.from, ch.to - ch.from - 10, ch.to - ch.from - 5, IO)} assetBase={craftAssetBase} />
    </AbsoluteFill>
  );
};

export { CHAPTER_TIMING };
export default Film;