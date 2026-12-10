import {
  BadgeCheck,
  Bell,
  Image as ImageIcon,
  MousePointer2,
  RefreshCw,
  Trash2,
  Upload
} from 'lucide-react';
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
      action={
        <GhostButton onClick={onReset} title="Restore this template's default copy and style">
          <RefreshCw className="h-3 w-3" />
          Reset
        </GhostButton>
      }
    >
      <div className="space-y-3">
        {/* Avatar */}
        <div className="rounded-field border border-hairline bg-canvas p-3">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-mute">
              <ImageIcon className="h-3 w-3" />
              Profile picture
            </span>
            {avatarUrl && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                className="flex items-center gap-1 text-[10px] font-medium text-mute transition-colors hover:text-ink"
              >
                <Trash2 className="h-2.5 w-2.5" />
                Remove
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-hairline bg-hairline-soft">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  className="h-full w-full object-cover"
                  style={{ transform: `scale(${config.avatarZoom})` }}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-mono text-[8px] uppercase tracking-[0.1em] text-mute">
                  Auto
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <label className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-pill bg-ink px-3 text-[11px] font-medium text-canvas transition-opacity hover:opacity-85">
                <Upload className="h-3 w-3" />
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
              <p className="mt-1.5 text-[10px] leading-snug text-mute">
                {avatarUrl
                  ? 'Cropped to a circle in every template.'
                  : 'A gradient avatar is generated when empty.'}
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
        <div className="space-y-1 rounded-field border border-hairline bg-canvas p-3">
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
                  <BadgeCheck className="h-3 w-3 text-accent" />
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
                  <Bell className="h-3 w-3 text-body" />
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
                  <MousePointer2 className="h-3 w-3 text-body" />
                  Animated cursor
                </span>
              }
              checked={config.showCursor}
              onChange={(value) => patch({ showCursor: value })}
            />
          )}
        </div>

        <p className="px-1 text-[10px] leading-relaxed text-mute">
          <span className="font-medium text-body">{meta.short}:</span> {meta.description}
        </p>
      </div>
    </Panel>
  );
}
