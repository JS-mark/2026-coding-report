import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { PeakBoard, UNIFIED_BG } from '../../shared/v21/unified';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';

/** 04 特别的一天（统一纸艺风格）：暖黄大纸片 + 小暖白日历纸片融为整体，读数与占比动态读取。 */
export const PeakCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  // 核心真值第一帧即完整；只对纸片做 320ms 轻动效（scale(.96→1)+opacity(.86→1)）。
  const { ref, p } = useReveal01('ch-04', { duration: 320, from: 0 });
  const month = Number(v.local.peakDate.slice(5, 7)) || v.peakMonthIndex + 1;
  const monthCount = v.local.monthly[month - 1] ?? v.peakMonthCount;
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.sun }} aria-hidden />
      <PeakBoard bp={design.bp} month={month} day={v.peakDay} count={v.local.peakCount} monthCount={monthCount} textT={1} cardT={p} calT={p} />
    </div>
  );
};