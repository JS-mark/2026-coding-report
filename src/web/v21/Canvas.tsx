import React from 'react';
import { useViewport } from '../hooks';

export type Bp = 'D' | 'M' | 'S';

export interface Design {
  bp: Bp;
  scale: number;
  vw: number;
  vh: number;
  designW: number;
  designH: number;
  /** 章节实际高度（≥视口高度，保证纵向自然滚动不裁切） */
  H: number;
}

/**
 * 响应式画板：
 * - ≥1440：D 画板 1440×900 居中，额外空间留左右；
 * - 1024–1439：D 画板按宽度等比缩放；
 * - 768–1023 / 481–767 / 360–390：M 画板 390×844（最大内容宽 480）；
 * - <360：S 画板 320×568。
 */
export function useDesign(): Design {
  const { w, h } = useViewport();
  let bp: Bp;
  let scale: number;
  let designW: number;
  let designH: number;
  if (w >= 1024) {
    bp = 'D';
    designW = 1440;
    designH = 900;
    // 短屏桌面（1280×720、1366×768）按宽高同时等比缩放，使整张 1440×900 画板一次看全；
    // 1440×900 及以上保持原定稿坐标（scale=1）。
    scale = Math.min(1, w / 1440, h / 900);
  } else if (w >= 360) {
    bp = 'M';
    designW = 390;
    designH = 844;
    scale = Math.min(w, 480) / 390;
  } else {
    bp = 'S';
    designW = 320;
    designH = 568;
    scale = Math.max(0.4, w / 320);
  }
  const H = Math.max(designH * scale, h);
  return { bp, scale, vw: w, vh: h, designW, designH, H };
}

export interface ChapterFrameProps {
  id: string;
  label: string;
  bg: string;
  design: Design;
  children?: React.ReactNode;
  sectionRef?: React.Ref<HTMLElement>;
}

/** 章节容器：完整背景色铺满视口宽度；设计画板按比例缩放并居中。 */
export const ChapterFrame: React.FC<ChapterFrameProps> = ({ id, label, bg, design, children, sectionRef }) => {
  const scaledH = design.designH * design.scale;
  const top = Math.max(0, (design.H - scaledH) / 2);
  return (
    <section ref={sectionRef} id={id} className="v21-chapter" data-chapter={label} data-bp={design.bp} aria-label={label} style={{ background: bg, height: design.H }}>
      <div style={{ position: 'relative', width: design.designW * design.scale, height: scaledH, margin: '0 auto', marginTop: top }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: design.designW, height: design.designH, transform: `scale(${design.scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </section>
  );
};

/** 三端取值助手：pick(bp, D, M, S)。 */
export function pick<V>(bp: Bp, d: V, m: V, s: V): V {
  return bp === 'D' ? d : bp === 'M' ? m : s;
}