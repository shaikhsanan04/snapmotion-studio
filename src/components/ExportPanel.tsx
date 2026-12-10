import { ArrowUpRight, Download, Film, ImageDown } from 'lucide-react';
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
      action={
        <span className="inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          No watermark
        </span>
      }
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 divide-x divide-hairline overflow-hidden rounded-field border border-hairline">
          {[
            { label: 'Size', value: resolution === '1080p' ? '1080p' : '720p' },
            { label: 'Rate', value: '60 fps' },
            { label: 'Length', value: `${duration.toFixed(2)}s` }
          ].map((item) => (
            <div key={item.label} className="px-2 py-2 text-center">
              <div className="font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-mute">
                {item.label}
              </div>
              <div className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-ink">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={() => onExport('webm')}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-field bg-ink text-[12px] font-medium text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download transparent WebM
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={() => onExport('mp4')}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-field border border-hairline bg-elevated text-[11.5px] font-medium text-ink transition-colors hover:bg-hairline-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Film className="h-3.5 w-3.5 text-mute" />
          MP4 · {bgMode === 'transparent' ? 'green key' : bgMode}
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={onPng}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-field border border-dashed border-hairline text-[10.5px] font-medium text-mute transition-colors hover:border-faint hover:text-ink disabled:opacity-50"
        >
          <ImageDown className="h-3 w-3" />
          Save poster frame as PNG
        </button>

        {exporting && (
          <div className="rounded-field border border-hairline bg-canvas p-2.5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em]">
              <span className="flex items-center gap-1.5 text-body">
                <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-ink" />
                {label}
              </span>
              <span className="tabular-nums text-mute">{progress}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-hairline">
              <div
                className="h-full rounded-full bg-ink transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <p className="text-[10px] leading-relaxed text-mute">
          <strong className="font-medium text-body">WebM</strong> keeps true alpha for CapCut, Premiere,
          Resolve and OBS. <strong className="font-medium text-body">MP4</strong> bakes a chroma-key
          background you remove with a keyer.
        </p>

        <a
          href="/#learn-more"
          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-body transition-colors hover:text-ink"
        >
          Import guide
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </Panel>
  );
}
