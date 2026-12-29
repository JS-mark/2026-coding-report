/**
 * V2.1 影片时间线：
 * 66 秒、30fps、1,980 帧；所有区间前闭后开；局部动作一律以章首为 0。
 */
export interface ChapterTiming {
  id: string;
  from: number;
  to: number;
  /** 稳定画面代表帧 */
  still: number;
  /** 章节转场帧区间（前闭后开，长度 10 帧） */
  transition: [number, number];
}

export const FILM_FPS = 30;
export const FILM_TOTAL_FRAMES = 1980;
export const FILM_DURATION_SECONDS = FILM_TOTAL_FRAMES / FILM_FPS;

export const CHAPTER_TIMING: ChapterTiming[] = [
  { id: '00', from: 0, to: 120, still: 75, transition: [110, 120] },
  { id: '01', from: 120, to: 270, still: 225, transition: [260, 270] },
  { id: '02', from: 270, to: 450, still: 390, transition: [440, 450] },
  { id: '03', from: 450, to: 690, still: 600, transition: [680, 690] },
  { id: '04', from: 690, to: 870, still: 810, transition: [860, 870] },
  { id: '05', from: 870, to: 1080, still: 1020, transition: [1070, 1080] },
  { id: '06', from: 1080, to: 1260, still: 1200, transition: [1250, 1260] },
  { id: '07', from: 1260, to: 1500, still: 1410, transition: [1490, 1500] },
  { id: '08', from: 1500, to: 1740, still: 1650, transition: [1730, 1740] },
  { id: '09', from: 1740, to: 1980, still: 1920, transition: [1970, 1980] },
];

export function chapterAt(frame: number): ChapterTiming {
  const f = ((frame % FILM_TOTAL_FRAMES) + FILM_TOTAL_FRAMES) % FILM_TOTAL_FRAMES;
  for (let i = CHAPTER_TIMING.length - 1; i >= 0; i--) {
    if (f >= CHAPTER_TIMING[i].from) return CHAPTER_TIMING[i];
  }
  return CHAPTER_TIMING[0];
}

/** 验收要求的十张稳定代表帧。 */
export const REVIEW_FRAMES = CHAPTER_TIMING.map((c) => c.still);