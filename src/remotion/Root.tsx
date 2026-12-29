import React from 'react';
import { Composition, continueRender, delayRender } from 'remotion';
import { FONT_FACES } from '../web/fonts';
import { Film, FILM_META } from './Film';
import { Cover } from './Cover';

const FONT_SPECS = FONT_FACES.map((f) => `${f.weight} 64px "${f.family}"`);

// 字体全部加载完成后再开始渲染：保证每帧字形一致，不依赖外部网络。
const fontHandle = delayRender('Loading local fonts');
Promise.all(FONT_SPECS.map((s) => document.fonts.load(s).catch(() => undefined)))
  .then(() => document.fonts.ready)
  .finally(() => {
    // 再让出一帧，确保 woff2 解析完成
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(fontHandle)));
  });

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TheMark2026"
        component={Film}
        durationInFrames={FILM_META.durationInFrames}
        fps={FILM_META.fps}
        width={FILM_META.width}
        height={FILM_META.height}
      />
      <Composition id="TheMarkCover" component={Cover} durationInFrames={1} fps={FILM_META.fps} width={FILM_META.width} height={FILM_META.height} />
    </>
  );
};