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
    <div className="space-y-3.5">
      {Object.entries(GROUPS).map(([group, ids]) => (
        <div key={group}>
          <div className="mb-1.5 flex items-center justify-between px-0.5">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
              {group}
            </span>
            <span className="font-mono text-[9px] text-zinc-400 dark:text-zinc-600">
              {ids.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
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
                  className={`group relative overflow-hidden rounded-xl border p-2 text-left transition-all ${
                    isActive
                      ? 'border-indigo-500/70 bg-indigo-500/10 shadow-[0_0_0_1px_rgba(99,102,241,0.18)]'
                      : 'border-zinc-200/90 bg-zinc-50/70 hover:border-indigo-400/60 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:border-indigo-500/40 dark:hover:bg-zinc-900/80'
                  }`}
                >
                  <span
                    className={`mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${meta.gradient} text-white shadow-sm`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
                  </span>
                  <span
                    className={`block text-[11px] font-bold leading-tight ${
                      isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-200'
                    }`}
                  >
                    {meta.short}
                  </span>
                  <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-600">
                    {group === 'Typography & Extras' ? 'Extra' : group.split(' ')[0]}
                  </span>
                  {isActive && (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_2px_rgba(99,102,241,0.45)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
