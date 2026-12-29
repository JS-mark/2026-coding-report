// V3 网页装饰层：把 CraftLayer 放进当前章画板（位于核心内容之上、aria-hidden、不阻挡点击）。
import React from 'react';
import { CraftLayer } from '../../shared/v3/CraftLayer';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';

const ASSET_BASE = import.meta.env.BASE_URL || '/';

export const CraftWeb: React.FC<{ chapter: string; design: Design }> = ({ chapter, design }) => {
  const { ref, p } = useReveal01(`ch-${chapter}`, { duration: 420, from: 0 });
  return (
    <div ref={ref} data-craft-wrap={chapter} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 3 }}>
      <CraftLayer bp={design.bp} chapter={chapter} assetBase={ASSET_BASE} frameOrProgress={p} />
    </div>
  );
};

export default CraftWeb;
