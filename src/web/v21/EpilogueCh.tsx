import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { COLORS, FONT, TYPE } from '../../shared/tokens';
import { BloomFlower } from '../../shared/bloom/BloomFlower';
import { Block, TText } from '../../shared/v21/blocks';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';
import { UNIFIED_BG } from '../../shared/v21/unified';

export interface EpilogueChProps {
  v: DisplayView;
  design: Design;
  onReplay: () => void;
  onPlay: () => void;
  /** 仅在下载文件实际生成时提供 */
  downloadHref: string | null;
}

/** 09 结尾：更小的花 + 一句话与署名；网页操作区仅重新观看、播放影片、下载影片。 */
export const EpilogueCh: React.FC<EpilogueChProps> = ({ v, design, onReplay, onPlay, downloadHref }) => {
  const { ref, p } = useReveal01('ch-09', { duration: 360, from: 0.94 });
  const { bp } = design;
  const D = bp === 'D';
  const tk = D ? 'D' : bp;
  const box = D ? { x: 584, y: 132, w: 272, h: 278 } : bp === 'M' ? { x: 105, y: 140, w: 180, h: 184 } : { x: 94, y: 96, w: 132, h: 136 };
  const title: [number, number, number, number] = D ? [280, 470, 880, 78] : bp === 'M' ? [24, 390, 342, 46] : [20, 282, 280, 38];
  const sign: [number, number, number, number] = D ? [420, 580, 600, 32] : bp === 'M' ? [24, 458, 342, 24] : [20, 336, 280, 22];
  const act: [number, number, number, number] = D ? [420, 680, 600, 52] : bp === 'M' ? [24, 548, 342, 100] : [20, 410, 280, 100];
  const small = !D;
  const btnStyle: React.CSSProperties = {
    minHeight: small ? 44 : 52,
    padding: small ? '0 14px' : '0 22px',
    borderRadius: 999,
    border: 'none',
    cursor: 'pointer',
    fontFamily: FONT.sansCn,
    fontWeight: 500,
    fontSize: small ? 15 : 18,
    lineHeight: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    boxSizing: 'border-box',
  };
  const glow = { w: box.w * 1.12, h: box.h * 1.12, x: box.x + box.w / 2 - (box.w * 1.12) / 2, y: box.y + box.h / 2 - (box.h * 1.12) / 2 };
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.paper }} aria-hidden />
      <div
        aria-hidden
        data-glow="epilogue"
        style={{
          position: 'absolute',
          left: glow.x,
          top: glow.y,
          width: glow.w,
          height: glow.h,
          borderRadius: '50%',
          background: 'radial-gradient(50% 50% at 50% 50%, #FFE6AF 0%, rgba(255,230,175,0) 100%)',
          opacity: 0.46 * (1 - p),
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-flower="epilogue">
        <div style={{ width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, transformOrigin: '50% 50%' }}>
          <BloomFlower size={box.w} ariaLabel="一朵五瓣纸艺花" />
        </div>
      </div>
      <Block x={title[0]} y={title[1]} w={title[2]} h={title[3]} align="center" dataRole="ep-title">
        <TText bp={tk} token="E" serif>
          明天，继续生长。
        </TText>
      </Block>
      <Block x={sign[0]} y={sign[1]} w={sign[2]} h={sign[3]} align="center" dataRole="ep-sign">
        <TText bp={tk} token="K" weight={500}>
          {`${v.name} · ${v.year}`}
        </TText>
      </Block>
      <div data-block="ep-actions" style={{ position: 'absolute', left: act[0], top: act[1], width: act[2], height: act[3], display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: small ? 8 : 12 }}>
        <button type="button" onClick={onPlay} style={{ ...btnStyle, background: COLORS.ink, color: COLORS.paper }}>
          播放影片
        </button>
        <button type="button" onClick={onReplay} style={{ ...btnStyle, background: 'transparent', color: COLORS.ink, border: '1px solid rgba(21,62,50,0.28)' }}>
          重新观看
        </button>
        {downloadHref ? (
          <a href={downloadHref} download="the-mark-2026-v3.mp4" style={{ ...btnStyle, background: 'transparent', color: COLORS.ink, border: '1px solid rgba(21,62,50,0.28)' }}>
            下载影片
          </a>
        ) : null}
      </div>
    </div>
  );
};

export const EPILOGUE_FONT = FONT;
export const EPILOGUE_TYPE = TYPE;