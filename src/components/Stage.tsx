import { useState } from 'react';
import type { CSSProperties, DragEvent, RefObject } from 'react';
import { Eye, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { BgMode, Resolution, SoundPreset } from '../types';

const BACKGROUNDS: Array<{ id: BgMode; label: string }> = [
  { id: 'transparent', label: 'Alpha' },
  { id: 'green', label: 'Green' },
  { id: 'magenta', label: 'Magenta' },
  { id: 'dark', label: 'Dark' }
];

const BG_SWATCH: Record<BgMode, string> = {
  transparent: 'checker',
  green: '#00FF00',
  magenta: '#FF00FF',
  dark: '#09090b'
};

export function Stage({
  canvasRef,
  bgMode,
  onBgModeChange,
  playing,
  onToggle,
  onReplay,
  time,
  duration,
  onSeek,
  soundPreset,
  onSoundPreset,
  exporting,
  progress,
  progressLabel,
  templateLabel,
  resolution,
  onAvatarFile
}: {
  canvasRef: RefObject<HTMLCanvasElement>;
  bgMode: BgMode;
  onBgModeChange: (mode: BgMode) => void;
  playing: boolean;
  onToggle: () => void;
  onReplay: () => void;
  time: number;
  duration: number;
  onSeek: (time: number) => void;
  soundPreset: SoundPreset;
  onSoundPreset: (preset: SoundPreset) => void;
  exporting: boolean;
  progress: number;
  progressLabel: string;
  templateLabel: string;
  resolution: Resolution;
  onAvatarFile: (file: File) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const pct = duration > 0 ? (time / duration) * 100 : 0;

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onAvatarFile(file);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-card border border-hairline bg-elevated">
        {/* Canvas settings */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-hairline px-3 py-2">
          <span className="flex items-center gap-1.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-mute">
            <Eye className="h-3 w-3" />
            Background
          </span>

          <div className="flex items-center gap-0.5 rounded-field border border-hairline bg-canvas p-0.5">
            {BACKGROUNDS.map((bg) => {
              const active = bgMode === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onBgModeChange(bg.id)}
                  aria-pressed={active}
                  className={`flex h-[22px] items-center gap-1.5 rounded-[4px] border px-2 text-[10.5px] font-medium transition-colors ${
                    active
                      ? 'border-hairline bg-raised text-ink shadow-whisper'
                      : 'border-transparent text-mute hover:text-ink'
                  }`}
                >
                  {BG_SWATCH[bg.id] === 'checker' ? (
                    <span className="checker inline-block h-2.5 w-2.5 rounded-[2px] ring-1 ring-black/15" />
                  ) : (
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-[2px] ring-1 ring-black/15"
                      style={{ backgroundColor: BG_SWATCH[bg.id] }}
                    />
                  )}
                  {bg.label}
                </button>
              );
            })}
          </div>

          <span className="ml-auto hidden font-mono text-[9px] uppercase tracking-[0.14em] text-faint sm:block">
            {resolution === '1080p' ? '1920×1080' : '1280×720'} · 60 fps
          </span>
        </div>

        {/* Canvas */}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`p-2.5 transition-colors sm:p-3 ${
            dragging ? 'bg-accent-soft' : 'bg-canvas'
          }`}
        >
          <div
            className={`relative aspect-video w-full overflow-hidden rounded-[8px] border transition-colors ${
              dragging ? 'border-accent' : 'border-hairline'
            } ${bgMode === 'transparent' ? 'checker' : 'bg-zinc-950'}`}
          >
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="block h-full w-full"
              aria-label="Live motion graphic preview"
            />

            <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5">
              <span className="rounded-[4px] border border-hairline bg-canvas/90 px-1.5 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur">
                {templateLabel}
              </span>
              <span className="hidden rounded-[4px] border border-hairline bg-canvas/90 px-1.5 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.12em] text-mute backdrop-blur sm:inline-block">
                {resolution === '1080p' ? '1920×1080' : '1280×720'}
              </span>
            </div>
            <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-[4px] border border-hairline bg-canvas/90 px-1.5 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.12em] text-mute backdrop-blur">
              60 fps
            </span>

            {dragging && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-canvas/70 backdrop-blur-sm">
                <span className="rounded-pill border border-hairline bg-ink px-4 py-2 text-[11.5px] font-medium text-canvas shadow-float">
                  Drop an image to use as the avatar
                </span>
              </div>
            )}

            {exporting && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-ink/90 p-6 text-canvas backdrop-blur-md">
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-canvas/25 border-t-canvas" />
                <p className="text-[13px] font-medium">Rendering {progressLabel}</p>
                <div className="h-1 w-52 overflow-hidden rounded-full bg-canvas/15">
                  <div
                    className="h-full rounded-full bg-canvas transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] tabular-nums text-canvas/60">
                  {progress}% · keep this tab visible
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Playback */}
        <div className="border-t border-hairline p-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggle}
              title={playing ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={playing ? 'Pause preview' : 'Play preview'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-canvas transition-opacity hover:opacity-85 active:opacity-70"
            >
              {playing ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current pl-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-hairline bg-elevated px-3 text-[11.5px] font-medium text-body transition-colors hover:border-faint hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>

            <span className="rounded-field border border-hairline bg-canvas px-2 py-1 font-mono text-[10.5px] tabular-nums text-ink">
              {time.toFixed(2)}s
              <span className="text-faint"> / {duration.toFixed(2)}s</span>
            </span>

            <div className="ml-auto flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {soundPreset === 'mute' ? (
                  <VolumeX className="h-3.5 w-3.5 text-faint" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-mute" />
                )}
                <select
                  value={soundPreset}
                  onChange={(event) => onSoundPreset(event.target.value as SoundPreset)}
                  className="h-8 cursor-pointer rounded-field border border-hairline bg-elevated px-2 text-[10.5px] font-medium text-body outline-none transition-colors hover:border-faint focus:border-accent"
                  aria-label="Sound effects preset"
                >
                  <option value="full">SFX · Full mix</option>
                  <option value="click">SFX · Click only</option>
                  <option value="sparkle">SFX · Accents</option>
                  <option value="mute">SFX · Muted</option>
                </select>
              </div>
              <kbd className="hidden rounded-[4px] border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-faint sm:inline-block">
                Space
              </kbd>
            </div>
          </div>

          <div className="mt-2.5">
            <input
              type="range"
              min={0}
              max={duration}
              step={0.01}
              value={time}
              onChange={(event) => onSeek(Number(event.target.value))}
              className="w-full cursor-pointer"
              style={{ '--fill': `${pct}%` } as CSSProperties}
              aria-label="Timeline scrubber"
            />
            <div className="mt-1 flex justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] text-faint">
              <span>0.0s · in</span>
              <span className="text-mute">peak</span>
              <span>out · {duration.toFixed(1)}s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
