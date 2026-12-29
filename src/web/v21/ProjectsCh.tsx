import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { ProjectsBoard, UNIFIED_BG } from '../../shared/v21/unified';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';

/** 07 个人项目（统一纸艺风格）：四行置于淡紫圆角大纸板内，四根独立渐变圆角条按各自占最大值的比例。 */
export const ProjectsCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  // 标签与数值第一帧即真实可读；四根条形同时从 85% 到 100% 300ms 落定。
  const { ref, p } = useReveal01('ch-07', { duration: 300, from: 0.85 });
  const rows: Array<[string, number]> = v.local.projects.map(([name, count]) => [name, count]);
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.lav }} aria-hidden />
      <ProjectsBoard bp={design.bp} projects={rows} textT={1} barGrow={p} plateT={1} />
    </div>
  );
};