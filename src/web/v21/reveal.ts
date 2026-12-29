import React, { useContext, useLayoutEffect, useRef, useState } from 'react';
import { EASE, evalCubicBezier } from '../../shared/tokens';

/**
 * 网页短促图形揭示：
 * - 核心文字/数字始终立即可读（不由本 hook 控制）；
 * - 只对图形做一次性 0.85→1（柱/胶囊/环）或 0.94→1（花）的短动效；
 * - 手动滚动：章节进入视口 8% 或 80px（取较小）即触发；已触发不重播、不回退；
 * - 目录/品牌/重播/刷新/前进后退跳章：目标章直接稳定显示终态（skipId）；
 * - 减少动效模式直接返回 1（终态）；
 * - 用 rAF 按真实时间计算 320/300/360ms 进度，不依赖 CSS 过渡或串行队列。
 */
export interface RevealOptions {
  /** 动画时长（ms） */
  duration: number;
  /** 初始比例（柱子/胶囊/环 0.85；花 0.94） */
  from: number;
  /** 触发阈值：视口比例（默认 0.08） */
  ratio?: number;
  /** 触发阈值：px（默认 80） */
  px?: number;
}

export interface RevealCtxValue {
  reduced: boolean;
  /** 通过目录/品牌/重播/刷新/前进后退跳转到的章节 id：该章图形直接稳定显示 */
  skipId: string | null;
}

export const RevealContext = React.createContext<RevealCtxValue>({ reduced: false, skipId: null });

export function useReveal01(chapterId: string, opts: RevealOptions): { ref: React.RefObject<HTMLDivElement | null>; p: number } {
  const { duration, from, ratio = 0.08, px = 80 } = opts;
  const { reduced, skipId } = useContext(RevealContext);
  const skip = reduced || skipId === chapterId;
  const ref = useRef<HTMLDivElement | null>(null);
  const [p, setP] = useState(skip ? 1 : from);
  const doneRef = useRef(skip);

  useLayoutEffect(() => {
    if (skip) {
      // 跳章/减少动效：立即落到终态且不再重播
      doneRef.current = true;
      setP(1);
      return undefined;
    }
    if (doneRef.current) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || typeof requestAnimationFrame === 'undefined') {
      doneRef.current = true;
      setP(1);
      return undefined;
    }
    let raf = 0;
    let io: IntersectionObserver | null = null;
    const run = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      io?.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        const e = evalCubicBezier(t, EASE.out);
        setP(from + (1 - from) * e);
        if (t < 1) raf = requestAnimationFrame(tick);
        else setP(1);
      };
      raf = requestAnimationFrame(tick);
    };
    // 阈值：章节进入视口 8% 或 80px（取较小，按章节自身高度换算为可见比例）。
    const h = el.offsetHeight || 1;
    const threshold = Math.min(1, Math.max(0.001, Math.min(px, h * ratio) / h));
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting && en.intersectionRatio >= threshold) run();
        }
      },
      { threshold: [threshold] },
    );
    io.observe(el);
    return () => {
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [skip, duration, from, ratio, px]);

  return { ref, p: skip ? 1 : p };
}