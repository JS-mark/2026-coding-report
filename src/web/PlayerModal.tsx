import React, { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { Film, FILM_META } from '../remotion/Film';
import { CHAPTER_TIMING } from '../shared/motion';
import { fmtClock } from '../shared/fmt';
import { COLORS } from '../shared/tokens';

export interface PlayerModalProps {
  onClose: () => void;
  autoPlay: boolean;
}

/**
 * 播放器弹窗：
 * 居中容器；顶部关闭区 44px、画面 16:9 contain、控制栏固定 56px；三者在任意视口（含 1280×720 与手机横屏）同屏可见。
 * 支持 Escape、关闭按钮、点遮罩关闭；关闭后恢复阅读位置与焦点。
 */
export const PlayerModal: React.FC<PlayerModalProps> = ({ onClose, autoPlay }) => {
  const playerRef = useRef<PlayerRef>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [muted, setMuted] = useState(false);
  const prevFocus = useRef<Element | null>(null);

  useEffect(() => {
    prevFocus.current = document.activeElement;
    const p = playerRef.current;
    if (!p) return undefined;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);
    p.addEventListener('frameupdate', onFrame as never);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    p.addEventListener('ended', onEnded);
    return () => {
      p.removeEventListener('frameupdate', onFrame as never);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
      p.removeEventListener('ended', onEnded);
      const el = prevFocus.current as HTMLElement | null;
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON' && (e.target as HTMLElement)?.tagName !== 'INPUT' && (e.target as HTMLElement)?.tagName !== 'SELECT') {
        e.preventDefault();
        const p = playerRef.current;
        if (!p) return;
        if (p.isPlaying()) p.pause();
        else p.play();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggle = () => {
    const p = playerRef.current;
    if (!p) return;
    if (p.isPlaying()) p.pause();
    else p.play();
  };
  const seekTo = (f: number) => {
    playerRef.current?.seekTo(Math.max(0, Math.min(FILM_META.durationInFrames - 1, Math.round(f))));
  };
  const jumpChapter = (from: number) => {
    seekTo(from);
    playerRef.current?.play();
  };
  const fullscreen = () => {
    const el = (dialogRef.current?.querySelector('[data-player-box]') as HTMLElement | null) ?? dialogRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => undefined);
  };
  const curChapter = CHAPTER_TIMING.find((c) => frame >= c.from && frame < c.to)?.id ?? '00';
  const pct = Math.min(100, Math.max(0, (frame / (FILM_META.durationInFrames - 1)) * 100));

  return (
    <div className="v21-modal-backdrop" role="dialog" aria-modal="true" aria-label="播放影片" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="v21-modal" ref={dialogRef}>
        <div className="v21-modal-head">
          <button type="button" className="v21-modal-close" onClick={onClose} autoFocus aria-label="关闭">
            × <span>关闭</span>
          </button>
        </div>
        <div className="v21-player-stage" data-player-box>
          <div className="v21-player-box">
            <Player
              ref={playerRef}
              component={Film}
              durationInFrames={FILM_META.durationInFrames}
              fps={FILM_META.fps}
              compositionWidth={FILM_META.width}
              compositionHeight={FILM_META.height}
              style={{ width: '100%', height: '100%', display: 'block' }}
              autoPlay={autoPlay}
              loop={false}
              controls={false}
              inputProps={{ audioSrc: `${import.meta.env.BASE_URL}audio/sunlit-pages-v3.m4a`, craftAssetBase: import.meta.env.BASE_URL }}
              initiallyMuted={muted}
              clickToPlay={false}
              acknowledgeRemotionLicense
              errorFallback={() => <div style={{ padding: 24, color: COLORS.muted, fontSize: 14 }}>当前设备无法在页面内播放影片。</div>}
            />
          </div>
        </div>
        <div className="v21-controls" role="group" aria-label="播放控制">
          <button type="button" className="v21-ctrl-btn" onClick={toggle} aria-label={playing ? '暂停' : frame >= FILM_META.durationInFrames - 2 ? '重播' : '播放'}>
            {playing ? '❚❚' : '▶'}
          </button>
          <input
            type="range"
            className="v21-progress"
            min={0}
            max={FILM_META.durationInFrames - 1}
            step={1}
            value={frame}
            aria-label="播放进度"
            onChange={(e) => seekTo(Number(e.target.value))}
            style={{ background: `linear-gradient(90deg, ${COLORS.ink} ${pct}%, rgba(21,62,50,0.18) ${pct}%)` }}
          />
          <span className="v21-time" data-player-time>
            {fmtClock(frame / FILM_META.fps)} / {fmtClock(FILM_META.durationInFrames / FILM_META.fps)}
          </span>
          <select className="v21-chapter-select" aria-label="章节跳转" value={curChapter} onChange={(e) => { const c = CHAPTER_TIMING.find((x) => x.id === e.target.value); if (c) jumpChapter(c.from); }}>
            {CHAPTER_TIMING.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="v21-ctrl-btn"
            onClick={() => {
              const p = playerRef.current;
              if (!p) return;
              const next = !p.isMuted();
              if (next) p.mute();
              else p.unmute();
              setMuted(next);
            }}
            aria-label={muted ? '取消静音' : '静音'}
            aria-pressed={muted}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button type="button" className="v21-ctrl-btn" onClick={fullscreen} aria-label="全屏">
            ⛶
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerModal;