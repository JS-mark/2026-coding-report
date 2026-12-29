import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const STORAGE_REDUCE_KEY = 'themark2026.reduce-motion';
export const STORAGE_SECTION_KEY = 'themark2026.lastSection';

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* 忽略存储不可用 */
  }
}

/** 响应系统 prefers-reduced-motion；目录中的开关可覆盖并持久化（跟随系统 / 减少 / 完整）。 */
export function useReducedMotion(): { reduced: boolean; pref: 'system' | 'on' | 'off'; setPref: (p: 'system' | 'on' | 'off') => void } {
  const [system, setSystem] = useState<boolean>(() => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false));
  const [pref, setPrefState] = useState<'system' | 'on' | 'off'>(() => {
    const v = readStorage(STORAGE_REDUCE_KEY);
    return v === 'on' || v === 'off' ? v : 'system';
  });
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setSystem(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = pref;
  }, [pref]);
  const setPref = useCallback((p: 'system' | 'on' | 'off') => {
    setPrefState(p);
    writeStorage(STORAGE_REDUCE_KEY, p);
  }, []);
  const reduced = pref === 'on' ? true : pref === 'off' ? false : system;
  return { reduced, pref, setPref };
}

/** 视口宽度分类：≥1024 为桌面；768–1023 平板单列；≤767 手机。 */
export function useViewport(): { w: number; h: number } {
  const [vp, setVp] = useState(() => ({ w: typeof window === 'undefined' ? 1440 : window.innerWidth, h: typeof window === 'undefined' ? 900 : window.innerHeight }));
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setVp({ w: window.innerWidth, h: window.innerHeight });
      });
    };
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('resize', on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return vp;
}

/** 滚动进入视口后的进度 0..1（一次性揭示；单调，不随反向滚动归零以防内容消失）。 */
export function useReveal(reduced: boolean, threshold = 0.25): [React.RefObject<HTMLElement | null>, number] {
  const ref = useRef<HTMLElement | null>(null);
  const [p, setP] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      setP(1);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setP(1);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setP(1);
            io.disconnect();
          }
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, threshold]);
  return [ref, reduced ? 1 : p];
}

export { useLayoutEffect };