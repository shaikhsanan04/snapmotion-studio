import { Eye, EyeOff, Image as ImageIcon, Minus, Plus, RotateCcw } from 'lucide-react';
import { TEMPLATE_PARTS } from '../lib/presets';
import type { Config, PartDef, PartStyle } from '../types';
import { GhostButton, Panel } from './ui';

const GROUP_ORDER: Array<PartDef['group']> = ['Text', 'Media', 'Controls', 'Details'];

const GROUP_LABEL: Record<PartDef['group'], string> = {
  Text: 'Text & labels',
  Media: 'Media',
  Controls: 'Controls & buttons',
  Details: 'Details'
};

export function ElementsPanel({
  config,
  patch
}: {
  config: Config;
  patch: (patch: Partial<Config>) => void;
}) {
  const defs = TEMPLATE_PARTS[config.template] ?? [];
  const parts = config.parts ?? {};

  const setPart = (id: string, next: Partial<PartStyle>) => {
    const merged: PartStyle = { ...parts[id], ...next };

    // Keep stored overrides clean so "no override" really means the default.
    if (merged.color !== undefined && !merged.color.trim()) delete merged.color;
    if (merged.text === undefined) delete merged.text;
    if (merged.scale === undefined || merged.scale === 1) delete merged.scale;
    if (merged.hidden === false) delete merged.hidden;

    const nextParts = { ...parts };
    if (Object.keys(merged).length > 0) nextParts[id] = merged;
    else delete nextParts[id];

    patch({ parts: nextParts });
  };

  const resetParts = () => patch({ parts: {} });

  const colorDefault = (def: PartDef) =>
    def.colorKey ? String(config[def.colorKey]) : def.defaultColor ?? '#ffffff';

  return (
    <Panel
      title="Elements"
      action={
        <GhostButton onClick={resetParts} title="Clear all colour, size, visibility and label overrides">
          <RotateCcw className="h-3 w-3" />
          Reset
        </GhostButton>
      }
    >
      <div className="space-y-3">
        {GROUP_ORDER.map((group) => {
          const groupDefs = defs.filter((def) => def.group === group);
          if (groupDefs.length === 0) return null;

          return (
            <div key={group}>
              <span className="mb-1.5 block px-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.16em] text-mute">
                {GROUP_LABEL[group]}
              </span>

              <div className="space-y-1">
                {groupDefs.map((def) => {
                  const style = parts[def.id] ?? {};
                  const hasColor = Boolean(def.colorKey || def.defaultColor);
                  const shown = def.toggleKey
                    ? Boolean(config[def.toggleKey])
                    : style.hidden !== true;
                  const scale = Math.round((style.scale ?? 1) * 100);
                  const textValue = style.text ?? def.textDefault ?? '';

                  const toggle = () => {
                    if (def.toggleKey) {
                      patch({ [def.toggleKey]: !shown } as Partial<Config>);
                    } else {
                      setPart(def.id, { hidden: shown });
                    }
                  };

                  return (
                    <div
                      key={def.id}
                      className={`rounded-field border border-hairline bg-canvas px-1.5 py-1 transition-opacity ${
                        shown ? '' : 'opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {hasColor ? (
                          <label
                            className="relative h-4 w-4 shrink-0 cursor-pointer overflow-hidden rounded-full border border-hairline ring-1 ring-black/5"
                            style={{ background: style.color ?? colorDefault(def) }}
                            title={`${def.label} colour`}
                          >
                            <input
                              type="color"
                              value={style.color ?? colorDefault(def)}
                              onChange={(event) => setPart(def.id, { color: event.target.value })}
                              className="absolute inset-0 cursor-pointer opacity-0"
                              aria-label={`${def.label} colour`}
                            />
                          </label>
                        ) : (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center text-faint">
                            <ImageIcon className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}

                        <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-body">
                          {def.label}
                        </span>

                        <div className="flex shrink-0 items-center rounded-[4px] border border-hairline bg-elevated">
                          <button
                            type="button"
                            onClick={() => setPart(def.id, { scale: Math.max(0.5, (style.scale ?? 1) - 0.05) })}
                            className="flex h-5 w-4 items-center justify-center text-mute transition-colors hover:text-ink"
                            aria-label={`Make ${def.label} smaller`}
                          >
                            <Minus className="h-2.5 w-2.5" />
                          </button>
                          <input
                            type="number"
                            min={50}
                            max={200}
                            step={5}
                            value={scale}
                            onChange={(event) => {
                              const value = Number(event.target.value);
                              if (!Number.isFinite(value) || value <= 0) return;
                              setPart(def.id, { scale: Math.min(2, Math.max(0.5, value / 100)) });
                            }}
                            className="h-5 w-9 border-x border-hairline bg-transparent text-center font-mono text-[9px] tabular-nums text-ink outline-none focus:bg-canvas"
                            aria-label={`${def.label} size percent`}
                            title="Size % — 100 is the template default"
                          />
                          <button
                            type="button"
                            onClick={() => setPart(def.id, { scale: Math.min(2, (style.scale ?? 1) + 0.05) })}
                            className="flex h-5 w-4 items-center justify-center text-mute transition-colors hover:text-ink"
                            aria-label={`Make ${def.label} larger`}
                          >
                            <Plus className="h-2.5 w-2.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={toggle}
                          aria-pressed={shown}
                          aria-label={shown ? `Hide ${def.label}` : `Show ${def.label}`}
                          title={shown ? 'Hide element' : 'Show element'}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] transition-colors ${
                            shown ? 'text-mute hover:bg-hairline-soft hover:text-ink' : 'text-faint hover:text-ink'
                          }`}
                        >
                          {shown ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </button>
                      </div>

                      {def.textDefault !== undefined && (
                        <input
                          type="text"
                          value={textValue}
                          placeholder={def.textDefault}
                          onChange={(event) => setPart(def.id, { text: event.target.value })}
                          className="mt-1 h-6 w-full rounded-[4px] border border-hairline bg-elevated px-1.5 text-[10.5px] text-ink outline-none transition-colors placeholder:text-faint hover:border-faint focus:border-accent"
                          aria-label={`${def.label} text`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
