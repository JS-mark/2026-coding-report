import React from 'react';
import type { DisplayView } from '../../shared/derived';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';
import { SCOPE_BG, ScopePaperPieces } from '../../shared/v21/refined';

/**
 * 02 个人与工作：
 * 标题“个人与工作” + 两张真实比例的圆角纸片（D/F 横向宽度、M/S 纵向高度），白折页裁切在纸片内。
 * 网页：文字第一帧即完整显示；只有纸片图形本体做 opacity .86→1、scale(.96→1) 320ms 短揭示。
 */
export const ScopeCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  const { ref, p } = useReveal01('ch-02', { duration: 320, from: 0 });
  const bp = design.bp;
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: SCOPE_BG }} aria-hidden />
      <ScopePaperPieces bp={bp} personal={v.local.personal} work={v.local.work} cardT={p} textT={1} />
    </div>
  );
};