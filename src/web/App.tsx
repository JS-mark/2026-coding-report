import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { viewOf } from '../shared/derived';
import { COLORS } from '../shared/tokens';
import { readStorage, useReducedMotion, writeStorage } from './hooks';
import { useDisplayData } from './useDisplayData';
import { ensureFontsReady } from './fonts';
import { ChapterFrame, useDesign } from './v21/Canvas';
import { HeroCh } from './v21/HeroCh';
import { TotalCh } from './v21/TotalCh';
import { ScopeCh } from './v21/ScopeCh';
import { MonthlyCh } from './v21/MonthlyCh';
import { PeakCh } from './v21/PeakCh';
import { DaysCh } from './v21/DaysCh';
import { HoursCh } from './v21/HoursCh';
import { ProjectsCh } from './v21/ProjectsCh';
import { GitHubCh } from './v21/GitHubCh';
import { EpilogueCh } from './v21/EpilogueCh';
import { PlayerModal } from './PlayerModal';
import { RevealContext } from './v21/reveal';
import { EnrichedWeb } from './v21/EnrichedWeb';
import { CraftWeb } from './v21/CraftWeb';

const NAV = [
  { id: 'ch-00', bg: COLORS.paper, label: '封面', toc: '封面' },
  { id: 'ch-01', bg: '#FFF2D8', label: '年度提交', toc: '年度提交' },
  { id: 'ch-02', bg: '#FFF4E9', label: '个人与工作', toc: '个人与工作' },
  { id: 'ch-03', bg: '#FFF4E9', label: '月份', toc: '月份' },
  { id: 'ch-04', bg: '#FFF2D8', label: '特别的一天', toc: '特别的一天' },
  { id: 'ch-05', bg: '#EDF5E6', label: '活跃日', toc: '活跃日' },
  { id: 'ch-06', bg: '#EDF7F8', label: '小时', toc: '小时' },
  { id: 'ch-07', bg: '#F3EFF8', label: '个人项目', toc: '个人项目' },
  { id: 'ch-08', bg: '#EDF7F8', label: 'GitHub 贡献', toc: 'GitHub 贡献' },
  { id: 'ch-09', bg: COLORS.paper, label: '结尾', toc: '结尾' },
] as const;

const V3_FILM_RE = /^videos\/the-mark-2026-v3\.mp4$/;

export const App: React.FC = () => {
  const state = useDisplayData();
  const { reduced, pref, setPref } = useReducedMotion();
  const design = useDesign();
  const [, setFontsReady] = useState(false);
  const [current, setCurrent] = useState('ch-00');
  const [tocOpen, setTocOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [downloadHref, setDownloadHref] = useState<string | null>(null);
  const [month, setMonth] = useState(10);
  const [hour, setHour] = useState(19);
  const [runKey, setRunKey] = useState(0);
  const restoredRef = useRef(false);
  const tocBtnRef = useRef<HTMLButtonElement>(null);
  const [skipId, setSkipId] = useState<string | null>(null);

  useEffect(() => {
    ensureFontsReady().then(() => setFontsReady(true));
  }, []);

  // 下载入口：仅当真实导出的 V3 MP4 已写入 public/videos 且清单匹配时才展示下载按钮
  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}videos/index.json`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { filmV3: null }))
      .then((j: { filmV3?: string | null }) => {
        if (!alive) return;
        if (j.filmV3 && V3_FILM_RE.test(j.filmV3)) setDownloadHref(`${import.meta.env.BASE_URL}${j.filmV3}`);
        else setDownloadHref(null);
      })
      .catch(() => alive && setDownloadHref(null));
    return () => {
      alive = false;
    };
  }, []);

  // 章节跳转：V3 使用可打断的原生 smooth scroll；reduced/hash/前进后退走 instant。
  const scrollAnim = useRef<{ cancel: () => void } | null>(null);
  useEffect(() => () => scrollAnim.current?.cancel(), []);
  const goTo = useCallback(
    (id: string, e?: React.MouseEvent) => {
      e?.preventDefault();
      setTocOpen(false);
      history.replaceState(null, '', `#${id}`);
      setCurrent(id);
      writeStorage('themark2026.lastSection', id);
      const el = document.getElementById(id);
      if (!el) return;
      scrollAnim.current?.cancel();
      setSkipId(id);
      const far = Math.abs(el.getBoundingClientRect().top) > window.innerHeight * 4;
      if (reduced || far) {
        setSkipId(id);
        el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        return;
      }
      // 相邻/短距跳章：单次 rAF 300–460ms ease-out，滚轮/触摸/按键立即打断；不劫持自然滚动。
      const startY = window.scrollY;
      const targetY = Math.max(0, startY + el.getBoundingClientRect().top);
      const dist = targetY - startY;
      if (Math.abs(dist) < 2) return;
      const dur = Math.min(460, Math.max(300, Math.abs(dist) * 0.16));
      const t0 = performance.now();
      let raf = 0;
      let done = false;
      const finish = (jumped: boolean) => {
        if (done) return;
        done = true;
        window.removeEventListener('wheel', interrupt);
        window.removeEventListener('touchstart', interrupt);
        window.removeEventListener('keydown', interrupt);
        if (raf) cancelAnimationFrame(raf);
        if (jumped) setSkipId(id);
        scrollAnim.current = null;
      };
      const interrupt = () => finish(false);
      const tick = (now: number) => {
        if (done) return;
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: startY + dist * (1 - Math.pow(1 - t, 3)), behavior: 'instant' as ScrollBehavior });
        if (t >= 1) finish(true);
        else raf = requestAnimationFrame(tick);
      };
      window.addEventListener('wheel', interrupt, { passive: true });
      window.addEventListener('touchstart', interrupt, { passive: true });
      window.addEventListener('keydown', interrupt);
      scrollAnim.current = { cancel: () => finish(false) };
      raf = requestAnimationFrame(tick);
    },
    [reduced],
  );

  const replay = useCallback(() => {
    setRunKey((k) => k + 1);
    setPlayerOpen(false);
    setTocOpen(false);
    setMonth(10);
    setHour(19);
    history.replaceState(null, '', '#ch-00');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setCurrent('ch-00');
    setSkipId('ch-00');
    writeStorage('themark2026.lastSection', 'ch-00');
  }, []);

  // 节流跟踪当前章节（写入 localStorage 供刷新恢复）
  useEffect(() => {
    if (state.status !== 'ready' || typeof IntersectionObserver === 'undefined') return undefined;
    const els = NAV.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio > 0.4) {
            const id = e.target.id;
            setCurrent(id);
            writeStorage('themark2026.lastSection', id);
            // V3：用户选择的月份/小时保留到显式重播，滚动切换章节不再重置
          }
        }
      },
      { threshold: [0.4, 0.7] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [state.status]);

  // 刷新/直达 hash 恢复：以 instant 跳转，且各章在稳定终态（无 opacity 0），立即读到核心数字
  useEffect(() => {
    if (state.status !== 'ready' || restoredRef.current) return;
    restoredRef.current = true;
    const hash = window.location.hash.replace('#', '');
    const saved = readStorage('themark2026.lastSection');
    const target = hash && document.getElementById(hash) ? hash : saved && document.getElementById(saved) ? saved : null;
    if (target) {
      requestAnimationFrame(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'instant', block: 'start' });
        setCurrent(target);
        setSkipId(target);
      });
    }
  }, [state.status]);

  // V3 可见章视差：passive scroll + 单 rAF，只更新装饰层 CSS 变量与可见性，不触发整站 setState。
  useEffect(() => {
    if (state.status !== 'ready') return undefined;
    const els = NAV.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const maxDepth = design.bp === 'D' ? 18 : design.bp === 'M' ? 8 : 4;
    NAV.forEach((_, i) => {
      const el = els[i];
      const next = NAV[i + 1];
      if (el && next) el.style.setProperty('--v3-next-bg', next.bg);
    });
    if (reduced) {
      els.forEach((el) => {
        el.style.setProperty('--craft-depth', '0px');
        el.dataset.craftActive = 'false';
      });
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const visible = r.bottom > -window.innerHeight && r.top < window.innerHeight * 2;
        el.dataset.craftActive = String(visible);
        if (!visible) continue;
        const center = r.top + r.height / 2;
        const depth = Math.max(-maxDepth, Math.min(maxDepth, ((mid - center) / window.innerHeight) * maxDepth));
        el.style.setProperty('--craft-depth', `${depth.toFixed(2)}px`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [state.status, design.bp, reduced]);

  useEffect(() => {
    if (!tocOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTocOpen(false);
        tocBtnRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tocOpen]);

  // hashchange（浏览器前进/后退）同样立即稳定展示目标章节
  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.replace('#', '');
      if (id && document.getElementById(id)) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
        setCurrent(id);
        setSkipId(id);
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, []);

  const v = useMemo(() => (state.status === 'ready' ? viewOf(state.data) : null), [state]);

  const closePlayer = useCallback(() => setPlayerOpen(false), []);

  if (state.status === 'loading') {
    return (
      <div className="v21-fallback" role="status" aria-live="polite">
        THE MARK
      </div>
    );
  }
  if (state.status === 'error' || !v) {
    return (
      <div className="v21-fallback" role="alert">
        <div>无法读取展示数据：{state.status === 'error' ? state.message : '未知错误'}</div>
        <button type="button" className="v21-pill v21-pill--primary" onClick={() => window.location.reload()}>
          重试
        </button>
      </div>
    );
  }

  const nav = (id: (typeof NAV)[number]['id']) => NAV.find((n) => n.id === id)!;

  return (
    <div className="v21-app">
      <a className="skip-link" href="#ch-01">
        跳到正文
      </a>
      <header className="v21-nav">
        <a className="v21-brand" href="#ch-00" onClick={(e) => goTo('ch-00', e)} aria-label="THE MARK 回到封面">
          THE MARK
        </a>
        <div className="v21-nav-actions">
          <button ref={tocBtnRef} type="button" className="v21-pill" onClick={() => setTocOpen(true)} aria-expanded={tocOpen} aria-label="目录">
            目录
          </button>
          <button type="button" className="v21-pill v21-pill--primary" onClick={() => setPlayerOpen(true)} aria-label="播放影片">
            播放影片
          </button>
        </div>
        {design.bp === 'D' && design.vw >= 1024 ? (
          <ol className="v3-nav-dots" aria-label="章节进度">
            {NAV.map((n, i) => (
              <li key={n.id} className={current === n.id ? 'is-current' : ''} aria-current={current === n.id ? 'step' : undefined}>
                <span className="sr-only">{`${i + 1}. ${n.toc}`}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </header>

      {tocOpen ? (
        <div className="v21-toc-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setTocOpen(false)}>
          <nav className="v21-toc" role="dialog" aria-modal="true" aria-label="目录" onMouseDown={(e) => e.stopPropagation()}>
            <div className="v21-toc-head">
              <span>目录</span>
              <button type="button" className="v21-pill" onClick={() => { setTocOpen(false); tocBtnRef.current?.focus({ preventScroll: true }); }} autoFocus>
                关闭
              </button>
            </div>
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="v21-toc-item" onClick={(e) => goTo(n.id, e)}>
                {n.toc}
              </a>
            ))}
            <div className="v21-toc-foot">
              <button type="button" className="v21-pill" onClick={() => setPref(pref === 'system' ? 'on' : pref === 'on' ? 'off' : 'system')}>
                {pref === 'system' ? '动效：跟随系统' : pref === 'on' ? '动效：减少' : '动效：完整'}
              </button>
            </div>
          </nav>
        </div>
      ) : null}

      <RevealContext.Provider value={{ reduced, skipId }}>
      <main key={runKey} id="main">
        <ChapterFrame id="ch-00" label={nav('ch-00').label} bg={nav('ch-00').bg} design={design}>
          <HeroCh v={v} design={design} />
        
          <EnrichedWeb chapter="00" v={v} design={design} />
          <CraftWeb chapter="00" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-01" label={nav('ch-01').label} bg={nav('ch-01').bg} design={design}>
          <TotalCh v={v} design={design} />
        
          <EnrichedWeb chapter="01" v={v} design={design} />
          <CraftWeb chapter="01" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-02" label={nav('ch-02').label} bg={nav('ch-02').bg} design={design}>
          <ScopeCh v={v} design={design} />
        
          <EnrichedWeb chapter="02" v={v} design={design} />
          <CraftWeb chapter="02" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-03" label={nav('ch-03').label} bg={nav('ch-03').bg} design={design}>
          <MonthlyCh v={v} design={design} selected={month} onSelect={setMonth} />
        
          <EnrichedWeb chapter="03" v={v} design={design} selectedMonth={month} selectedHour={hour} />
          <CraftWeb chapter="03" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-04" label={nav('ch-04').label} bg={nav('ch-04').bg} design={design}>
          <PeakCh v={v} design={design} />
        
          <EnrichedWeb chapter="04" v={v} design={design} />
          <CraftWeb chapter="04" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-05" label={nav('ch-05').label} bg={nav('ch-05').bg} design={design}>
          <DaysCh v={v} design={design} />
        
          <EnrichedWeb chapter="05" v={v} design={design} />
          <CraftWeb chapter="05" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-06" label={nav('ch-06').label} bg={nav('ch-06').bg} design={design}>
          <HoursCh v={v} design={design} selected={hour} onSelect={setHour} />
        
          <EnrichedWeb chapter="06" v={v} design={design} selectedMonth={month} selectedHour={hour} />
          <CraftWeb chapter="06" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-07" label={nav('ch-07').label} bg={nav('ch-07').bg} design={design}>
          <ProjectsCh v={v} design={design} />
        
          <EnrichedWeb chapter="07" v={v} design={design} />
          <CraftWeb chapter="07" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-08" label={nav('ch-08').label} bg={nav('ch-08').bg} design={design}>
          <GitHubCh v={v} design={design} />
        
          <EnrichedWeb chapter="08" v={v} design={design} />
          <CraftWeb chapter="08" design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-09" label={nav('ch-09').label} bg={nav('ch-09').bg} design={design}>
          <EpilogueCh v={v} design={design} onReplay={replay} onPlay={() => setPlayerOpen(true)} downloadHref={downloadHref} />
        
          <EnrichedWeb chapter="09" v={v} design={design} />
          <CraftWeb chapter="09" design={design} />
        </ChapterFrame>
      </main>
      </RevealContext.Provider>

      {playerOpen ? <PlayerModal onClose={closePlayer} autoPlay={!reduced} /> : null}
    </div>
  );
};

export default App;