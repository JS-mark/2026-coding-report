import React from 'react';
import { AbsoluteFill } from 'remotion';
import displayJson from '../shared/display-data.json';
import { validateDisplay, type DisplayData } from '../shared/data';
import { viewOf } from '../shared/derived';
import { COLORS } from '../shared/tokens';
import { BloomFlower } from '../shared/bloom/BloomFlower';
import { Block, TText } from '../shared/v21/blocks';
import { EnrichedLayer } from '../shared/v21/enriched';
import { CraftLayer } from '../shared/v3/CraftLayer';

const RAW = displayJson as unknown as DisplayData;
if (validateDisplay(RAW).length) throw new Error('展示数据投影校验失败');
const D = viewOf(RAW);
const END_DAY = Number(D.asOf.slice(8, 10));

/** TheMarkCover — 1920×1080 独立封面 PNG（与影片 00 章稳定画面一致）。 */
export const Cover: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(100% 100% at 24% 18%, #FFFDF7 0%, #FFF4E9 100%)', overflow: 'hidden', fontFamily: "'Noto Sans SC', 'PingFang SC', sans-serif", color: COLORS.ink }}>
      <div aria-hidden style={{ position: 'absolute', left: 1010 + 353 - 353 * 1.12, top: 182 + 358 - 358 * 1.12, width: 706 * 1.12, height: 716 * 1.12, borderRadius: '50%', background: 'radial-gradient(50% 50% at 50% 50%, #FFE6AF 0%, rgba(255,230,175,0) 100%)', opacity: 0.46, pointerEvents: 'none' }} />
      <Block x={210} y={336} w={650} h={44}>
        <TText bp="F" token="K" weight={500}>
          2026 年度 Coding 报告
        </TText>
      </Block>
      <Block x={204} y={408} w={684} h={152}>
        <TText bp="F" token="H" serif>
          向阳而生
        </TText>
      </Block>
      <Block x={210} y={600} w={650} h={44}>
        <TText bp="F" token="K" weight={500}>
          {`${D.name} · 截至 12 月 ${END_DAY} 日`}
        </TText>
      </Block>
      <div style={{ position: 'absolute', left: 1010, top: 182, width: 706, height: 716, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <BloomFlower size={706} ariaLabel="一朵五瓣纸艺花" />
      </div>
      <EnrichedLayer bp="F" chapter="00" v={D} textT={1} leafT={1} iconT={1} />
      <CraftLayer bp="F" chapter="00" frameOrProgress={30} duration={120} />
    </AbsoluteFill>
  );
};

export default Cover;