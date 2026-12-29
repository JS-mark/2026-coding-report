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

const V2_FILM_RE = /^videos\/the-mark-2026-v2\.mp4$/;

export const App: React.FC = () => {
  const state = useDisplayData();
  const { reduced, pref, setPref } = useReducedMotion();
  const design = useDesign();
  const [, setFontsReady] = useState(false);
  const [, setCurrent] = useState('ch-00');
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

  // 下载入口：仅当真实导出的 V2 MP4 已写入 public/videos 且清单匹配时才展示下载按钮
  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}videos/index.json`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { filmV2: null }))
      .then((j: { filmV2?: string | null }) => {
        if (!alive) return;
        if (j.filmV2 && V2_FILM_RE.test(j.filmV2)) setDownloadHref(`${import.meta.env.BASE_URL}${j.filmV2}`);
        else setDownloadHref(null);
      })
      .catch(() => alive && setDownloadHref(null));
    return () => {
      alive = false;
    };
  }, []);

  // 章节跳转：目标为章节容器顶部；CSS 用 scroll-margin-top 预留 --nav-h，使内容不落在固定导航下面。
  const goTo = useCallback(
    (id: string, e?: React.MouseEvent) => {
      e?.preventDefault();
      setTocOpen(false);
      history.replaceState(null, '', `#${id}`);
      setCurrent(id);
      setSkipId(id);
      writeStorage('themark2026.lastSection', id);
      const el = document.getElementById(id);
      if (!el) return;
      // 动效补充定稿：目录/品牌/重播/刷新/前进后退一律瞬时定位，禁止跨多章 smooth scroll；
      // 目标章节图表直接稳定显示（核心文字始终立即可读）。
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    },
    [],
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
            setMonth(10);
            setHour(19);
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
        </ChapterFrame>
        <ChapterFrame id="ch-01" label={nav('ch-01').label} bg={nav('ch-01').bg} design={design}>
          <TotalCh v={v} design={design} />
        
          <EnrichedWeb chapter="01" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-02" label={nav('ch-02').label} bg={nav('ch-02').bg} design={design}>
          <ScopeCh v={v} design={design} />
        
          <EnrichedWeb chapter="02" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-03" label={nav('ch-03').label} bg={nav('ch-03').bg} design={design}>
          <MonthlyCh v={v} design={design} selected={month} onSelect={setMonth} />
        
          <EnrichedWeb chapter="03" v={v} design={design} selectedMonth={month} selectedHour={hour} />
        </ChapterFrame>
        <ChapterFrame id="ch-04" label={nav('ch-04').label} bg={nav('ch-04').bg} design={design}>
          <PeakCh v={v} design={design} />
        
          <EnrichedWeb chapter="04" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-05" label={nav('ch-05').label} bg={nav('ch-05').bg} design={design}>
          <DaysCh v={v} design={design} />
        
          <EnrichedWeb chapter="05" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-06" label={nav('ch-06').label} bg={nav('ch-06').bg} design={design}>
          <HoursCh v={v} design={design} selected={hour} onSelect={setHour} />
        
          <EnrichedWeb chapter="06" v={v} design={design} selectedMonth={month} selectedHour={hour} />
        </ChapterFrame>
        <ChapterFrame id="ch-07" label={nav('ch-07').label} bg={nav('ch-07').bg} design={design}>
          <ProjectsCh v={v} design={design} />
        
          <EnrichedWeb chapter="07" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-08" label={nav('ch-08').label} bg={nav('ch-08').bg} design={design}>
          <GitHubCh v={v} design={design} />
        
          <EnrichedWeb chapter="08" v={v} design={design} />
        </ChapterFrame>
        <ChapterFrame id="ch-09" label={nav('ch-09').label} bg={nav('ch-09').bg} design={design}>
          <EpilogueCh v={v} design={design} onReplay={replay} onPlay={() => setPlayerOpen(true)} downloadHref={downloadHref} />
        
          <EnrichedWeb chapter="09" v={v} design={design} />
        </ChapterFrame>
      </main>
      </RevealContext.Provider>

      {playerOpen ? <PlayerModal onClose={closePlayer} autoPlay={!reduced} /> : null}
    </div>
  );
};

export default App;