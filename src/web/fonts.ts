/**
 * 本地字体（V2 向阳而生）：只从 @fontsource 包内导入所需字重，由 Vite 打包、不走网络。
 * 中文标题：思源宋体 SC 600/700；中文正文：思源黑体 SC 400/500；英文与数字：DM Sans 500/600/700。
 */
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/500.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/noto-serif-sc/700.css';

export const FONT_FACES: Array<{ family: string; weight: number }> = [
  { family: 'DM Sans', weight: 500 },
  { family: 'DM Sans', weight: 600 },
  { family: 'DM Sans', weight: 700 },
  { family: 'Noto Sans SC', weight: 400 },
  { family: 'Noto Sans SC', weight: 500 },
  { family: 'Noto Serif SC', weight: 600 },
  { family: 'Noto Serif SC', weight: 700 },
];

/** 等待文档字体就绪；带超时保护，避免字体加载阻塞首屏。 */
export async function ensureFontsReady(timeoutMs = 4500): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  const names = FONT_FACES.map((f) => `${f.weight} 32px "${f.family}"`);
  const loads = names.map((n) => document.fonts.load(n).catch(() => undefined));
  const timeout = new Promise<void>((r) => setTimeout(r, timeoutMs));
  await Promise.race([Promise.all(loads).then(() => document.fonts.ready), timeout]);
}