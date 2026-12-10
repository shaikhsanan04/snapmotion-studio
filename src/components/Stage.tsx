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
      {/* Background toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200/80 bg-white/95 px-3 py-2.5 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/55">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
          <Eye className="h-3.5 w-3.5 text-indigo-500" />
          Canvas background
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {BACKGROUNDS.map((bg) => {
            const active = bgMode === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onBgModeChange(bg.id)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  active
                    ? 'border-indigo-500/70 bg-indigo-500/10 text-indigo-500 dark:text-indigo-300'
                    : 'border-zinc-200 bg-zinc-50/60 text-zinc-500 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {BG_SWATCH[bg.id] === 'checker' ? (
                  <span className="checker inline-block h-3 w-3 rounded-[3px] ring-1 ring-black/20" />
                ) : (
                  <span
                    className="inline-block h-3 w-3 rounded-[3px] ring-1 ring-black/20"
                    style={{ backgroundColor: BG_SWATCH[bg.id] }}
                  />
                )}
                {bg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-3xl border p-1.5 shadow-2xl transition-colors ${
          dragging
            ? 'border-indigo-500/80 bg-indigo-500/10'
            : 'border-zinc-200/80 bg-white/70 dark:border-zinc-800/80 dark:bg-zinc-900/40'
        }`}
      >
        <div
          className={`relative aspect-video w-full overflow-hidden rounded-[18px] ${
            bgMode === 'transparent' ? 'checker' : 'bg-zinc-950'
          }`}
        >
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="block h-full w-full"
            aria-label="Live motion graphic preview"
          />

          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
            <span className="rounded-md bg-black/45 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/80 backdrop-blur">
              {templateLabel}
            </span>
            <span className="rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white/60 backdrop-blur">
              {resolution === '1080p' ? '1920×1080' : '1280×720'} export
            </span>
          </div>
          <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white/70 backdrop-blur">
            60 FPS
          </span>

          {dragging && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-indigo-600/20 backdrop-blur-sm">
              <span className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-600 shadow-xl">
                Drop an image to use as the avatar
              </span>
            </div>
          )}

          {exporting && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-zinc-950/85 p-6 text-white backdrop-blur-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/40 bg-indigo-600/20">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
              </div>
              <p className="text-sm font-bold">Rendering {progressLabel}</p>
              <div className="h-2 w-56 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-indigo-300">{progress}%</span>
              <p className="max-w-xs text-center text-[10px] leading-relaxed text-zinc-400">
                Capturing every frame in real time. Keep this tab visible until the download starts.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Playback */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white/95 p-3.5 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/55">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              title={playing ? 'Pause (Space)' : 'Play (Space)'}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/30 transition-transform hover:scale-[1.03] active:scale-95"
            >
              {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current pl-0.5" />}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="flex h-11 items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white/70 px-3 text-[11px] font-bold text-zinc-600 transition-colors hover:border-indigo-400/60 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-300 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
            <div className="ml-1 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-indigo-500 dark:text-indigo-300">
              {time.toFixed(2)}s
              <span className="text-indigo-400/50 dark:text-indigo-300/40"> / {duration.toFixed(2)}s</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {soundPreset === 'mute' ? (
                <VolumeX className="h-4 w-4 text-zinc-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-indigo-500" />
              )}
              <select
                value={soundPreset}
                onChange={(event) => onSoundPreset(event.target.value as SoundPreset)}
                className="cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50/70 px-2 py-1.5 text-[11px] font-semibold text-zinc-600 outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300"
                aria-label="Sound effects preset"
              >
                <option value="full">SFX · Full mix</option>
                <option value="click">SFX · Click only</option>
                <option value="sparkle">SFX · Accents</option>
                <option value="mute">SFX · Muted</option>
              </select>
            </div>
            <kbd className="hidden rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-400 sm:inline-block dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-500">
              Space
            </kbd>
          </div>
        </div>

        <div className="mt-3">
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
          <div className="mt-1 flex justify-between text-[9.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-600">
            <span>0.0s · In</span>
            <span className="text-indigo-500/80 dark:text-indigo-400/80">Peak</span>
            <span>Out · {duration.toFixed(1)}s</span>
          </div>
        </div>
      </div>
    </div>
  );
}
