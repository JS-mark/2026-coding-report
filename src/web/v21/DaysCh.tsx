import React from 'react';
import type { DisplayView } from '../../shared/derived';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';
import { ACTIVE_BG, ActiveGrid } from '../../shared/v21/refined';

/**
 * 05 活跃日：
 * 标题“活跃日” + 82.6% + 299 / 362 天有提交 + 最长连续纸签 + 10×10 “生机格”点阵纸板。
 * 网页：文字第一帧即完整显示；点阵纸板整体做 scale(.94→1)+opacity .86→1 320ms，绿色填充保持准确比例；
 * 每格不依次延迟，跳章与减少动效直接终态。
 */
export const DaysCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  const { ref, p } = useReveal01('ch-05', { duration: 320, from: 0 });
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: ACTIVE_BG }} aria-hidden />
      <ActiveGrid bp={design.bp} activeDays={v.local.activeDays} elapsedDays={v.local.elapsedDays} streak={v.local.streak} plateT={p} fillT={p} textT={1} />
    </div>
  );
};