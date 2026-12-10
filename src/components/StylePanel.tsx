import { Palette, Sparkles } from 'lucide-react';
import { PALETTES, SHOW_COUNT_FIELDS, TEMPLATES } from '../lib/presets';
import type { Config, MotionStyle, ShadowIntensity, FontStyle } from '../types';
import { ColorField, NumberInput, Panel, RangeField, Segmented, TextInput, ToggleRow } from './ui';

const MOTION_OPTIONS: Array<{ value: MotionStyle; label: string }> = [
  { value: 'slideUp', label: 'Slide up' },
  { value: 'popScale', label: 'Pop scale' },
  { value: 'slideLeft', label: 'Slide left' },
  { value: 'springBounce', label: 'Spring' }
];

const FONT_OPTIONS: Array<{ value: FontStyle; label: string }> = [
  { value: 'sans', label: 'Clean sans' },
  { value: 'serif', label: 'Editorial' },
  { value: 'geometric', label: 'Bold block' }
];

export function StylePanel({
  config,
  patch
}: {
  config: Config;
  patch: (patch: Partial<Config>) => void;
}) {
  const meta = TEMPLATES[config.template];
  const isSubscribe = config.template.startsWith('subscribe');
  const showFont =
    isSubscribe || config.template === 'kinetic' || config.template === 'counter';
  const showParticles = config.template === 'actions' || config.template === 'likeBurst';
  const showCount = SHOW_COUNT_FIELDS.includes(config.template);

  return (
    <Panel title="Style & Motion" icon={<Palette className="h-3.5 w-3.5" />}>
      <div className="space-y-4">
        {/* Presets */}
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            Colour presets
          </span>
          <div className="flex flex-wrap gap-1">
            {PALETTES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => patch(preset.patch)}
                title={`Apply the ${preset.label} palette`}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50/60 px-2 py-1 text-[10px] font-semibold text-zinc-500 transition-colors hover:border-indigo-400/60 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                  style={{
                    background: `linear-gradient(135deg, ${preset.swatch[0]}, ${preset.swatch[1]})`
                  }}
                />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Motion */}
        {isSubscribe && (
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Entrance & exit
            </span>
            <Segmented
              options={MOTION_OPTIONS}
              value={config.animationStyle}
              onChange={(value) => patch({ animationStyle: value })}
            />
          </div>
        )}

        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            Speed
          </span>
          <Segmented
            columns={4}
            options={[
              { value: '0.75', label: '0.75×' },
              { value: '1', label: '1×' },
              { value: '1.25', label: '1.25×' },
              { value: '1.5', label: '1.5×' }
            ]}
            value={String(config.speed)}
            onChange={(value) => patch({ speed: Number(value) })}
          />
        </div>

        {showFont && (
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Typography
            </span>
            <Segmented
              columns={3}
              options={FONT_OPTIONS}
              value={config.fontStyle}
              onChange={(value) => patch({ fontStyle: value })}
            />
          </div>
        )}

        {/* Colours */}
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            Colours
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <ColorField
              label="Card / panel"
              value={config.cardBg}
              onChange={(value) => patch({ cardBg: value })}
            />
            <ColorField
              label="Main text"
              value={config.textColor}
              onChange={(value) => patch({ textColor: value })}
            />
            <ColorField
              label="Accent"
              value={config.accentColor}
              onChange={(value) => patch({ accentColor: value })}
            />
            <ColorField
              label="Accent 2"
              value={config.secondaryAccent}
              onChange={(value) => patch({ secondaryAccent: value })}
            />
          </div>
        </div>

        {isSubscribe && (
          <div className="grid grid-cols-2 gap-1.5">
            <ColorField
              label="After-click fill"
              value={config.clickedBtnBg}
              onChange={(value) => patch({ clickedBtnBg: value })}
            />
            <ColorField
              label="After-click text"
              value={config.clickedBtnText}
              onChange={(value) => patch({ clickedBtnText: value })}
            />
          </div>
        )}

        {/* Shape */}
        <div className="space-y-2.5">
          <RangeField
            label="Overlay scale"
            value={config.cardScale}
            min={0.7}
            max={1.3}
            step={0.05}
            onChange={(value) => patch({ cardScale: value })}
            display={`${Math.round(config.cardScale * 100)}%`}
          />
          <RangeField
            label="Corner radius"
            value={config.borderRadius}
            min={6}
            max={72}
            step={1}
            onChange={(value) => patch({ borderRadius: value })}
            display={`${config.borderRadius}px`}
          />
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Drop shadow
            </span>
            <Segmented
              columns={3}
              options={[
                { value: 'none', label: 'Off' },
                { value: 'soft', label: 'Soft' },
                { value: 'deep', label: 'Deep' }
              ]}
              value={config.shadowIntensity}
              onChange={(value) => patch({ shadowIntensity: value as ShadowIntensity })}
            />
          </div>
          <ToggleRow
            label="Hairline outline"
            checked={config.showCardBorder}
            onChange={(value) => patch({ showCardBorder: value })}
          />
        </div>

        {showParticles && (
          <RangeField
            label="Particle density"
            value={config.particleDensity}
            min={0}
            max={1}
            step={0.05}
            onChange={(value) => patch({ particleDensity: value })}
            display={`${Math.round(config.particleDensity * 100)}%`}
          />
        )}

        {showCount && (
          <div className="grid grid-cols-2 gap-2">
            <NumberInput
              label={config.template === 'counter' ? 'Counter target' : 'Like target'}
              value={config.countValue}
              min={0}
              step={100}
              onChange={(value) => patch({ countValue: Math.max(0, value) })}
            />
            <TextInput
              label="Suffix"
              value={config.countSuffix}
              placeholder="K / M"
              onChange={(value) => patch({ countSuffix: value })}
            />
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.07] p-2.5 text-[10px] leading-relaxed text-indigo-600/90 dark:text-indigo-300/90">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
          <span>
            Everything renders on canvas, so <strong>{meta.short}</strong> exports with identical motion at 60 fps.
          </span>
        </div>
      </div>
    </Panel>
  );
}
