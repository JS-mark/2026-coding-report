import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { fmtInt } from '../../shared/derived';
import { geoOf, MonthBoard, UNIFIED_BG } from '../../shared/v21/unified';
import { useReveal01 } from './reveal';
import type { Design } from './Canvas';

export interface MonthlyChProps {
  v: DisplayView;
  design: Design;
  selected: number;
  onSelect: (i: number) => void;
}

/** 03 月份（统一纸艺风格）：左侧固定真实读数 + 右侧近白纸板 12 根圆润渐变柱；选中柱珊瑚色。 */
export const MonthlyCh: React.FC<MonthlyChProps> = ({ v, design, selected, onSelect }) => {
  // 文字始终真实；填充进度仅图形 0.85→1 320ms（跳章/减少动效直接终态）。
  const { ref, p } = useReveal01('ch-03', { duration: 320, from: 0.85 });
  const { bp } = design;
  const g = geoOf(bp);
  const [, py, , ph] = g.month.p;
  const [plotX, baseY, plotW, maxH, , fs, ly] = g.month.plot;
  const count = v.local.monthly[selected];
  const slot = plotW / v.local.monthly.length;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') return onSelect(0);
    if (e.key === 'End') return onSelect(11);
    if (e.key === 'Enter' || e.key === ' ') return onSelect(selected);
    onSelect((selected + (e.key === 'ArrowRight' ? 1 : -1) + 12) % 12);
  };
  const hitTop = Math.min(py, baseY - maxH - 12);
  const hitBottom = Math.max(ly + fs + 4, py + ph);
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.paper }} aria-hidden />
      <MonthBoard bp={bp} monthly={v.local.monthly} total={v.local.total} selected={selected} textT={1} plateT={1} barGrow={p} />
      {/* 整列命中层：每列整列可悬停/点击/触摸，读数即时更新，高亮 120ms 过渡 */}
      <div
        tabIndex={0}
        role="group"
        aria-label={`12 个月提交数，当前选择 ${selected + 1} 月，${fmtInt(count)} 次提交。使用左右方向键切换月份。`}
        onKeyDown={onKey}
        style={{ position: 'absolute', left: plotX, top: hitTop, width: plotW, height: hitBottom - hitTop, borderRadius: 12 }}
        className="v21-hit"
      >
        {v.local.monthly.map((c, i) => (
          <button
            key={i}
            type="button"
            className="v21-colhit"
            aria-label={`${i + 1} 月 ${fmtInt(c)} 次提交`}
            aria-pressed={selected === i}
            onMouseEnter={() => onSelect(i)}
            onFocus={() => onSelect(i)}
            onClick={() => onSelect(i)}
            style={{ left: i * slot, top: 0, width: slot, height: '100%' }}
          />
        ))}
      </div>
      <span className="sr-only">{v.monthLabels.map((m, i) => `${Number(m)} 月 ${v.local.monthly[i]} 次`).join('，')}</span>
      <span className="sr-only">{`${selected + 1} 月 ${count} 次提交`}</span>
    </div>
  );
};