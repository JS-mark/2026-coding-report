import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { GithubBoard, UNIFIED_BG } from '../../shared/v21/unified';
import type { Design } from './Canvas';

/** 08 GitHub 贡献（统一纸艺风格）：左侧总量 2,113 与独立短注，右侧天青淡纸板内六分类；所有文字实时稳定。 */
export const GitHubCh: React.FC<{ v: DisplayView; design: Design }> = ({ v, design }) => {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.sky }} aria-hidden />
      <GithubBoard bp={design.bp} total={v.github.total} rows={v.githubRows} leftT={1} rowsT={1} plateT={1} />
    </div>
  );
};