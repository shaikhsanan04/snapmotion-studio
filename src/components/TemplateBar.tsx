import { useEffect, useState } from 'react';
import {
  Bell,
  Captions,
  Heart,
  Instagram,
  Layers,
  MessageCircle,
  Music2,
  TrendingUp,
  Type,
  Youtube,
  Zap
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TEMPLATES, TEMPLATE_ORDER } from '../lib/presets';
import type { TemplateId } from '../types';

const ICONS: Record<string, LucideIcon> = {
  youtube: Youtube,
  instagram: Instagram,
  layers: Layers,
  heart: Heart,
  zap: Zap,
  trending: TrendingUp,
  bell: Bell,
  message: MessageCircle,
  type: Type,
  captions: Captions,
  music: Music2
};

const GROUPS = TEMPLATE_ORDER.reduce<Array<{ name: string; ids: TemplateId[] }>>((acc, id) => {
  const name = TEMPLATES[id].group;
  const group = acc.find((entry) => entry.name === name);
  if (group) {
    group.ids.push(id);
  } else {
    acc.push({ name, ids: [id] });
  }
  return acc;
}, []);

/**
 * Category + template picker that sits above the workspace, so the Content and
 * Style panels stay visible without a tall gallery pushing them down the page.
 */
export function TemplateBar({
  active,
  onSelect
}: {
  active: TemplateId;
  onSelect: (id: TemplateId) => void;
}) {
  const [group, setGroup] = useState(() => TEMPLATES[active].group);

  useEffect(() => {
    setGroup(TEMPLATES[active].group);
  }, [active]);

  const current = GROUPS.find((entry) => entry.name === group) ?? GROUPS[0];

  return (
    <section
      aria-label="Graphic library"
      className="rounded-card border border-hairline bg-elevated"
    >
      <div className="flex flex-col gap-2 p-2 lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label="Graphic categories"
          className="flex shrink-0 flex-wrap gap-0.5 rounded-field border border-hairline bg-canvas p-0.5 lg:flex-nowrap"
        >
          {GROUPS.map((entry) => {
            const isCurrent = entry.name === group;
            return (
              <button
                key={entry.name}
                type="button"
                onClick={() => setGroup(entry.name)}
                aria-pressed={isCurrent}
                className={`h-7 shrink-0 rounded-[4px] px-2.5 text-[10.5px] font-medium transition-colors ${
                  isCurrent ? 'bg-raised text-ink shadow-whisper' : 'text-mute hover:text-ink'
                }`}
              >
                {entry.name}
              </button>
            );
          })}
        </div>

        <span className="hidden h-5 w-px shrink-0 bg-hairline lg:block" aria-hidden="true" />

        <div className="flex flex-1 items-center gap-1 overflow-x-auto pb-0.5 lg:justify-end lg:pb-0" role="group" aria-label="Templates">
          {current.ids.map((id) => {
            const meta = TEMPLATES[id];
            const Icon = ICONS[meta.icon] ?? Heart;
            const isActive = active === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelect(id)}
                title={meta.description}
                aria-pressed={isActive}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-field border px-2.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'border-ink bg-raised text-ink'
                    : 'border-hairline bg-canvas text-body hover:border-faint hover:text-ink'
                }`}
              >
                <Icon className="h-3 w-3" strokeWidth={2.2} />
                {meta.short}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
