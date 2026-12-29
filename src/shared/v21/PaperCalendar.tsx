import React from 'react';
import { COLORS, FONT } from '../tokens';

export interface PaperCalendarProps {
  /** 纸张 [x, y, w, h] */
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  /** 月份文字矩形与字号 */
  monthText: string;
  monthBox: { x: number; y: number; w: number; h: number };
  monthSize: number;
  /** 日号文字矩形与字号 */
  dayText: string;
  dayBox: { x: number; y: number; w: number; h: number };
  daySize: number;
  /** 是否画出纸张（淡出过渡时可为 0..1） */
  paperOpacity?: number;
  textOpacity?: number;
}

/** 纸质日历：底色 #FFFDF8、圆角 D32/F42（其余按比例）、极轻右下阴影；仅月份与日号居中，无网格。 */
export const PaperCalendar: React.FC<PaperCalendarProps> = ({ x, y, w, h, radius, monthText, monthBox, monthSize, dayText, dayBox, daySize, paperOpacity = 1, textOpacity = 1 }) => (
  <>
    <div
      data-calendar="paper"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: radius,
        background: COLORS.calendar,
        boxShadow: `6px 12px ${Math.max(10, radius * 0.9)}px rgba(140, 96, 70, 0.10)`,
        opacity: paperOpacity,
      }}
    />
    <div
      data-block="cal-month"
      style={{ position: 'absolute', left: monthBox.x, top: monthBox.y, width: monthBox.w, height: monthBox.h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sansCn, fontWeight: 400, fontSize: monthSize, lineHeight: `${monthBox.h}px`, color: COLORS.ink, opacity: textOpacity }}
    >
      {monthText}
    </div>
    <div
      data-block="cal-day"
      style={{ position: 'absolute', left: dayBox.x, top: dayBox.y, width: dayBox.w, height: dayBox.h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sansCn, fontWeight: 700, fontSize: daySize, lineHeight: `${dayBox.h}px`, color: COLORS.ink, opacity: textOpacity, fontFeatureSettings: '"tnum" 1' }}
    >
      {dayText}
    </div>
  </>
);