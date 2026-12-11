import { ArrowUpRight, Download, Film, ImageDown } from 'lucide-react';
import type { BgMode } from '../types';
import { Panel } from './ui';

export function ExportPanel({
  exporting,
  progress,
  label,
  bgMode,
  onExport,
  onPng
}: {
  exporting: boolean;
  progress: number;
  label: string;
  bgMode: BgMode;
  onExport: (format: 'webm' | 'mp4') => void;
  onPng: () => void;
}) {
  return (
    <Panel
      title="Export"
      action={
        <a
          href="/#learn-more"
          className="inline-flex items-center gap-0.5 text-[9.5px] font-medium text-mute transition-colors hover:text-ink"
        >
          Import guide
          <ArrowUpRight className="h-2.5 w-2.5" />
        </a>
      }
    >
      <div className="space-y-2">
        <button
          type="button"
          disabled={exporting}
          onClick={() => onExport('webm')}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-field bg-ink text-[11.5px] font-medium text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download transparent WebM
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={() => onExport('mp4')}
            className="flex h-8 items-center justify-center gap-1.5 rounded-field border border-hairline bg-elevated text-[10.5px] font-medium text-ink transition-colors hover:bg-hairline-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Film className="h-3 w-3 text-mute" />
            MP4 video
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={onPng}
            className="flex h-8 items-center justify-center gap-1.5 rounded-field border border-hairline bg-elevated text-[10.5px] font-medium text-ink transition-colors hover:bg-hairline-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImageDown className="h-3 w-3 text-mute" />
            PNG poster
          </button>
        </div>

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

        <p className="text-[9.5px] leading-relaxed text-mute">
          WebM keeps alpha ·{' '}
          {bgMode === 'dark'
            ? 'MP4 keeps the dark plate.'
            : `MP4 bakes a ${bgMode === 'magenta' ? 'magenta' : 'green'} chroma key.`}
        </p>
      </div>
    </Panel>
  );
}
