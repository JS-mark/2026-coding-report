import React from 'react';
import type { DisplayData } from '../../shared/data';
import { EnrichedLayer } from '../../shared/v21/enriched';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';

export interface EnrichedWebProps {
  chapter: string;
  v: DisplayData;
  design: Design;
  selectedMonth?: number;
  selectedHour?: number;
}

/**
 * 网页新增纸页细节层：
 * 所有新增文字/数值首帧完整；只给纸叶/图标等装饰 220ms 极轻显现；
 * 目录跳章/减少动效直接终态，可关动效；根层 pointer-events:none，不与交互 hit 区重叠。
 */
export const EnrichedWeb: React.FC<EnrichedWebProps> = ({ chapter, v, design, selectedMonth, selectedHour }) => {
  const { ref, p } = useReveal01(`ch-${chapter}`, { duration: 220, from: 0 });
  return (
    <div ref={ref} data-enriched-wrap={chapter} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <EnrichedLayer bp={design.bp} chapter={chapter} v={v} selectedMonth={selectedMonth} selectedHour={selectedHour} textT={1} leafT={p} iconT={p} />
    </div>
  );
};

export default EnrichedWeb;