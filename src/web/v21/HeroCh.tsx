import React from 'react';
import type { DisplayView } from '../../shared/derived';
import { BloomFlower } from '../../shared/bloom/BloomFlower';
import { Block, TText } from '../../shared/v21/blocks';
import type { Design } from './Canvas';
import { useReveal01 } from './reveal';
import { UNIFIED_BG } from '../../shared/v21/unified';

/** 00 封面：左侧三行文字，右侧单朵纸艺花；手机居中，花在下。 */
export const HeroCh: React.FC<{ v: DisplayView; design: Design }> = ({ design }) => {
  const { bp } = design;
  const D = bp === 'D';
  const box = D ? { x: 754, y: 164, w: 528, h: 548 } : bp === 'M' ? { x: 45, y: 350, w: 300, h: 310 } : { x: 46, y: 270, w: 228, h: 234 };
  // 核心文字从第一帧即完整显示；只有花做 scale(.94→1) 360ms 短揭示（减少动效模式直接终态）。
  const { ref, p } = useReveal01('ch-00', { duration: 360, from: 0.94 });
  // 花后柔光：#FFE6AF opacity .46→0，宽高为花外框 1.12×、中心同花。
  const glow = { w: box.w * 1.12, h: box.h * 1.12, x: box.x + box.w / 2 - (box.w * 1.12) / 2, y: box.y + box.h / 2 - (box.h * 1.12) / 2 };
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: UNIFIED_BG.paper }} aria-hidden />
      <div
        aria-hidden
        data-glow="cover"
        style={{
          position: 'absolute',
          left: glow.x,
          top: glow.y,
          width: glow.w,
          height: glow.h,
          borderRadius: '50%',
          background: 'radial-gradient(50% 50% at 50% 50%, #FFE6AF 0%, rgba(255,230,175,0) 100%)',
          opacity: 0.46 * (1 - p),
          pointerEvents: 'none',
        }}
      />
      {D ? (
        <>
          <Block x={168} y={280} w={480} h={32} dataRole="kicker">
            <TText bp="D" token="K" weight={500}>
              2026 年度 Coding 报告
            </TText>
          </Block>
          <Block x={164} y={332} w={510} h={116} dataRole="title">
            <TText bp="D" token="H" serif>
              向阳而生
            </TText>
          </Block>
          <Block x={168} y={476} w={500} h={32} dataRole="sign">
            <TText bp="D" token="K" weight={500}>
              JS-mark · 截至 12 月 28 日
            </TText>
          </Block>
        </>
      ) : (
        <>
          <Block x={bp === 'M' ? 24 : 20} y={bp === 'M' ? 132 : 96} w={bp === 'M' ? 342 : 280} h={bp === 'M' ? 24 : 22} align="center" dataRole="kicker">
            <TText bp={bp} token="K" weight={500}>
              2026 年度 Coding 报告
            </TText>
          </Block>
          <Block x={bp === 'M' ? 24 : 20} y={bp === 'M' ? 172 : 128} w={bp === 'M' ? 342 : 280} h={bp === 'M' ? 68 : 60} align="center" dataRole="title">
            <TText bp={bp} token="H" serif>
              向阳而生
            </TText>
          </Block>
          <Block x={bp === 'M' ? 24 : 20} y={bp === 'M' ? 258 : 200} w={bp === 'M' ? 342 : 280} h={bp === 'M' ? 24 : 22} align="center" dataRole="sign">
            <TText bp={bp} token="K" weight={500}>
              JS-mark · 截至 12 月 28 日
            </TText>
          </Block>
        </>
      )}
      <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-flower="cover">
        <div style={{ width: box.w, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, transformOrigin: '50% 50%' }}>
          <BloomFlower size={box.w} ariaLabel="一朵五瓣纸艺花" />
        </div>
      </div>
    </div>
  );
};