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

const GROUPS = TEMPLATE_ORDER.reduce<Record<string, TemplateId[]>>((acc, id) => {
  const group = TEMPLATES[id].group;
  if (!acc[group]) acc[group] = [];
  acc[group].push(id);
  return acc;
}, {});

export function TemplateGallery({
  active,
  onSelect
}: {
  active: TemplateId;
  onSelect: (id: TemplateId) => void;
}) {
  return (
    <div className="space-y-4">
      {Object.entries(GROUPS).map(([group, ids]) => (
        <div key={group}>
          <h3 className="mb-1.5 px-1 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-mute">
            {group}
          </h3>

          <div className="grid grid-cols-2 gap-1">
            {ids.map((id) => {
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
                  className={`group flex flex-col rounded-field border p-2 text-left transition-colors ${
                    isActive
                      ? 'border-ink bg-canvas'
                      : 'border-transparent hover:border-hairline hover:bg-canvas'
                  }`}
                >
                  <span
                    className={`mb-2 grid h-6 w-6 place-items-center rounded-[5px] border transition-colors ${
                      isActive
                        ? 'border-ink bg-ink text-canvas'
                        : 'border-hairline bg-hairline-soft text-body group-hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3 w-3" strokeWidth={2.2} />
                  </span>

                  <span
                    className={`block px-0.5 text-[11.5px] font-medium leading-tight ${
                      isActive ? 'text-ink' : 'text-body group-hover:text-ink'
                    }`}
                  >
                    {meta.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
