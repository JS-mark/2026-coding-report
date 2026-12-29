import React, { useRef } from 'react';
import type { DisplayView } from '../../shared/derived';
import { fmtInt, pad2 } from '../../shared/derived';
import { geoOf, HourBoard, UNIFIED_BG } from '../../shared/v21/unified';
import { useReveal01 } from './reveal';
import type { Design } from './Canvas';

export interface HoursChProps {
  v: DisplayView;
  design: Design;
  selected: number;
  onSelect: (h: number) => void;
}

/** 06 小时（统一纸艺风格）：左侧时刻与次数读数 + 右侧天青纸板 24 根圆润渐变柱；选中柱珊瑚色。 */
export const HoursCh: React.FC<HoursChProps> = ({ v, design, selected, onSelect }) => {
  // 文字始终真实；填充进度仅图形 0.85→1 320ms（跳章/减少动效直接终态）。
  const { ref, p } = useReveal01('ch-06', { duration: 320, from: 0.85 });
  const { bp } = design;
  const g = geoOf(bp);
  const [, py, , ph] = g.hour.p;
  const [plotX, baseY, plotW, maxH, , fs, ly] = g.hour.plot;
  const slot = plotW / 24;
  const hitRef = useRef<HTMLDivElement>(null);
  const fromClientX = (clientX: number): number => {
    const el = hitRef.current;
    if (!el) return selected;
    const r = el.getBoundingClientRect();
    const rel = (clientX - r.left) / Math.max(1, r.width);
    return Math.max(0, Math.min(23, Math.floor(rel * 24)));
  };
  const onPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    onSelect(fromClientX(e.clientX));
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') return onSelect(0);
    if (e.key === 'End') return onSelect(23);
    onSelect((selected + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + 24) % 24);
  };
  const hitTop = Math.min(py, baseY - maxH - 12);
  const hitBottom = Math.max(ly + fs + 4, py + ph);
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.sky }} aria-hidden />
      <HourBoard bp={bp} hourly={v.local.hourly} selected={selected} textT={1} plateT={1} barGrow={p} />
      <div
        ref={hitRef}
        tabIndex={0}
        role="slider"
        aria-label="小时分布，左右方向键切换小时"
        aria-valuemin={0}
        aria-valuemax={23}
        aria-valuenow={selected}
        aria-valuetext={`${pad2(selected)}:00 ${v.local.hourly[selected]} 次提交`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          // V3：触摸保留自然滚动与 tap click；仅鼠标按下定位，不 preventDefault 触摸
          if (e.pointerType === 'mouse') {
            e.preventDefault();
            onPointer(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' && e.buttons === 1) onPointer(e);
        }}
        style={{ position: 'absolute', left: plotX, top: hitTop, width: plotW, height: hitBottom - hitTop, cursor: 'pointer', touchAction: 'pan-y', borderRadius: 12 }}
        className="v21-hit"
      >
        {v.local.hourly.map((c, h) => (
          <button
            key={h}
            type="button"
            tabIndex={-1}
            className="v21-colhit"
            aria-label={`${pad2(h)}:00 ${fmtInt(c)} 次提交`}
            aria-pressed={selected === h}
            onClick={() => onSelect(h)}
            style={{ left: h * slot, top: 0, width: slot, height: '100%' }}
          />
        ))}
      </div>
      <span className="sr-only">{v.hourLabels.map((l, h) => `${l} 点 ${v.local.hourly[h]} 次`).join('，')}</span>
    </div>
  );
};