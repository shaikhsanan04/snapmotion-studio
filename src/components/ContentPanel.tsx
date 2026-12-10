import { Bell, BadgeCheck, Image as ImageIcon, MousePointer2, RefreshCw, Sliders, Trash2, Upload } from 'lucide-react';
import { TEMPLATE_FIELDS, TEMPLATE_TOGGLES, TEMPLATES } from '../lib/presets';
import type { Config } from '../types';
import { GhostButton, Panel, RangeField, TextInput, ToggleRow } from './ui';

export function ContentPanel({
  config,
  patch,
  avatarUrl,
  onAvatarFile,
  onRemoveAvatar,
  onReset
}: {
  config: Config;
  patch: (patch: Partial<Config>) => void;
  avatarUrl: string | null;
  onAvatarFile: (file: File) => void;
  onRemoveAvatar: () => void;
  onReset: () => void;
}) {
  const fields = TEMPLATE_FIELDS[config.template];
  const toggles = TEMPLATE_TOGGLES[config.template];
  const meta = TEMPLATES[config.template];

  return (
    <Panel
      title="Content"
      icon={<Sliders className="h-3.5 w-3.5" />}
      action={
        <GhostButton onClick={onReset} title="Restore this template's default copy and style">
          <RefreshCw className="h-3 w-3" />
          Reset
        </GhostButton>
      }
    >
      <div className="space-y-3.5">
        {/* Avatar */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-950/40">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              <ImageIcon className="h-3.5 w-3.5 text-indigo-500" />
              Profile picture
            </span>
            {avatarUrl && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                className="flex items-center gap-1 text-[10px] font-semibold text-zinc-400 transition-colors hover:text-rose-500"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-indigo-500/40 bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/30">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  className="h-full w-full object-cover"
                  style={{ transform: `scale(${config.avatarZoom})` }}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                  Auto
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[11px] font-bold text-white shadow-sm shadow-indigo-600/25 transition-colors hover:bg-indigo-500">
                <Upload className="h-3.5 w-3.5" />
                {avatarUrl ? 'Replace image' : 'Upload image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) onAvatarFile(file);
                    event.target.value = '';
                  }}
                />
              </label>
              <p className="mt-1.5 text-[10px] leading-snug text-zinc-400 dark:text-zinc-500">
                {avatarUrl ? 'Cropped to a circle in every template.' : 'A gradient avatar is generated when empty.'}
              </p>
            </div>
          </div>

          {avatarUrl && (
            <div className="mt-3">
              <RangeField
                label="Photo crop zoom"
                value={config.avatarZoom}
                min={1}
                max={2.4}
                step={0.05}
                onChange={(value) => patch({ avatarZoom: value })}
                display={`${Math.round(config.avatarZoom * 100)}%`}
              />
            </div>
          )}
        </div>

        {/* Fields */}
        <div className="space-y-2.5">
          {fields.map((field) => (
            <TextInput
              key={field.key}
              label={field.label}
              value={config[field.key]}
              placeholder={field.placeholder}
              onChange={(value) => patch({ [field.key]: value } as Partial<Config>)}
            />
          ))}
        </div>

        {/* Toggles */}
        <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-950/40">
          <ToggleRow
            label="Show @handle"
            description={
              !config.showHandle && !config.showSubtitle
                ? 'Both sub-lines hidden — name is auto-centred.'
                : 'Secondary line under the title'
            }
            checked={config.showHandle}
            onChange={(value) => patch({ showHandle: value })}
          />
          <ToggleRow
            label="Show stats line"
            description="Subscribers, followers or caption"
            checked={config.showSubtitle}
            onChange={(value) => patch({ showSubtitle: value })}
          />
          {toggles.includes('verified') && (
            <ToggleRow
              label={
                <span className="flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                  Verified badge
                </span>
              }
              checked={config.showVerified}
              onChange={(value) => patch({ showVerified: value })}
            />
          )}
          {toggles.includes('bell') && (
            <ToggleRow
              label={
                <span className="flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-amber-500" />
                  Notification bell
                </span>
              }
              checked={config.showBell}
              onChange={(value) => patch({ showBell: value })}
            />
          )}
          {toggles.includes('cursor') && (
            <ToggleRow
              label={
                <span className="flex items-center gap-1.5">
                  <MousePointer2 className="h-3.5 w-3.5 text-indigo-500" />
                  Animated cursor
                </span>
              }
              checked={config.showCursor}
              onChange={(value) => patch({ showCursor: value })}
            />
          )}
        </div>

        <p className="px-0.5 text-[10px] leading-relaxed text-zinc-400 dark:text-zinc-600">
          <span className="font-semibold text-zinc-500 dark:text-zinc-400">{meta.short}:</span>{' '}
          {meta.description}
        </p>
      </div>
    </Panel>
  );
}
