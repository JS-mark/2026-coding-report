// V3 纸艺物体共享层。
// 网页用 import.meta.env.BASE_URL 同源 SVG，影片用 remotion staticFile/Img。
import React from 'react';
import { Img, staticFile } from 'remotion';
import placed from './placements.json';

export type CraftBp = 'D' | 'M' | 'S' | 'F';
type Placement = [name: string, x: number, y: number, w: number, h: number];
const map = placed as unknown as Record<CraftBp, Record<string, Placement[]>>;

export interface CraftLayerProps {
  bp: CraftBp;
  /** 两位章序 '00'..'09' */
  chapter: string;
  /** 网页资产前缀（如 '/2026-coding-report/'）；影片省略，走 staticFile */
  assetBase?: string;
  /** 影片局部帧 r；网页 0..1 入场进度（默认 1，终态） */
  frameOrProgress?: number;
  reduced?: boolean;
  /** 网页仅在当前可见章播放呼吸动效 */
  active?: boolean;
  /** 影片章节总帧数（转场最后 10f 淡出） */
  duration?: number;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

export const CraftLayer: React.FC<CraftLayerProps> = ({ bp, chapter, assetBase, frameOrProgress = 1, reduced = false, active = true, duration = Infinity }) => {
  const film = bp === 'F';
  const p = frameOrProgress;
  return (
    <div
      data-craft-layer={chapter}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        transform: film ? 'none' : 'translateY(var(--craft-depth, 0px))',
      }}
    >
      {(map[bp][chapter] ?? []).map(([name, x, y, w, h], i) => {
        const r = film ? p : 0;
        const progress = reduced ? 1 : film ? ease((r - i * 1.8) / 18) : ease(p);
        const a = (180 * (i + 1)) / Math.PI;
        const wave = film && !reduced ? Math.sin((r / 30) * ((Math.PI * 2) / 5) + a) : 0;
        const fade = film && Number.isFinite(duration) ? 1 - ease((r - duration + 10) / 10) : 1;
        const src = assetBase
          ? `${assetBase.endsWith('/') ? assetBase.slice(0, -1) : assetBase}/art/v3/${name}.svg`
          : staticFile(`art/v3/${name}.svg`);
        const pic: React.CSSProperties = { width: '100%', height: '100%', display: 'block', maxWidth: 'none' };
        return (
          <div
            key={i}
            data-craft-object={name}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: h,
              opacity: (0.6 + 0.4 * progress) * fade,
              transform: `translate3d(0,${(1 - progress) * 12 + wave * 3}px,0) scale(${0.88 + 0.12 * progress}) rotate(${-4 * (1 - progress) + wave * 1.2}deg)`,
              transformOrigin: '50% 50%',
            }}
          >
            <div
              className={film || reduced ? '' : 'v3-craft-float'}
              style={{ width: '100%', height: '100%', animationDelay: `${i * -0.82}s`, animationPlayState: active ? 'running' : 'paused' }}
            >
              {film ? <Img src={src} style={pic} /> : <img src={src} alt="" draggable={false} style={pic} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CraftLayer;
