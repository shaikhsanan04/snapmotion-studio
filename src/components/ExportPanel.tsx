import { Check, Download, Film, ImageDown, Sparkles } from 'lucide-react';
import type { BgMode, Resolution } from '../types';
import { Panel } from './ui';

export function ExportPanel({
  exporting,
  progress,
  label,
  resolution,
  duration,
  bgMode,
  onExport,
  onPng
}: {
  exporting: boolean;
  progress: number;
  label: string;
  resolution: Resolution;
  duration: number;
  bgMode: BgMode;
  onExport: (format: 'webm' | 'mp4') => void;
  onPng: () => void;
}) {
  return (
    <Panel
      title="Export"
      icon={<Download className="h-3.5 w-3.5" />}
      action={
        <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-500">
          No watermark
        </span>
      }
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: 'Resolution', value: resolution === '1080p' ? '1080p' : '720p' },
            { label: 'Frame rate', value: '60 fps' },
            { label: 'Duration', value: `${duration.toFixed(2)}s` }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-zinc-200/80 bg-zinc-50/60 px-2 py-1.5 text-center dark:border-zinc-800 dark:bg-zinc-950/40"
            >
              <div className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-600">
                {item.label}
              </div>
              <div className="font-mono text-[11px] font-bold text-zinc-700 dark:text-zinc-200">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={() => onExport('webm')}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition-all hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          Download transparent .webm
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={() => onExport('mp4')}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <Film className="h-4 w-4 text-pink-500" />
          MP4 {bgMode === 'transparent' ? '· green key' : `· ${bgMode}`}
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={onPng}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 px-4 py-2 text-[11px] font-bold text-zinc-500 transition-colors hover:border-indigo-400 hover:text-indigo-500 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-400"
        >
          <ImageDown className="h-3.5 w-3.5" />
          Save poster frame (.png)
        </button>

        {exporting && (
          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.08] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-indigo-500 dark:text-indigo-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 animate-soft-pulse" />
                Rendering {label}
              </span>
              <span className="font-mono">{progress}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-indigo-500/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <p className="text-[10px] leading-relaxed text-zinc-400 dark:text-zinc-500">
          <strong className="text-zinc-500 dark:text-zinc-400">WebM</strong> keeps true alpha for CapCut, Premiere,
          Resolve and OBS. <strong className="text-zinc-500 dark:text-zinc-400">MP4</strong> bakes a chroma-key
          background you remove with a keyer.
        </p>
      </div>
    </Panel>
  );
}
