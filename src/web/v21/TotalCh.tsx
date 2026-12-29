import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { TotalCard, UNIFIED_BG } from '../../shared/v21/unified';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';

/** 01 年度提交（统一纸艺风格）：暖黄比例纸片 + 本机 Git / 5,673 / 次提交，右下白折页。 */
export const TotalCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  // 文字第一帧即完整显示；只对纸片图形做 scale(.96→1)+opacity(.86→1) 320ms 短揭示。
  const { ref, p } = useReveal01('ch-01', { duration: 320, from: 0 });
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.sun }} aria-hidden />
      <TotalCard bp={design.bp} total={v.local.total} textT={1} cardT={p} />
    </div>
  );
};