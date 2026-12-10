import type { ReactNode } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { PALETTES, SHOW_COUNT_FIELDS, TEMPLATES } from '../lib/presets';
import type { Config, MotionStyle, ShadowIntensity, FontStyle } from '../types';
import {
  ColorField,
  Eyebrow,
  NumberInput,
  Panel,
  RangeField,
  Segmented,
  TextInput,
  ToggleRow
} from './ui';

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

function SectionLabel({ children }: { children: ReactNode }) {
  return <Eyebrow className="mb-1.5 block text-[9px] tracking-[0.16em]">{children}</Eyebrow>;
}

export function StylePanel({
  config,
  patch
}: {
  config: Config;
  patch: (patch: Partial<Config>) => void;
}) {
  const meta = TEMPLATES[config.template];
  const isSubscribe = config.template.startsWith('subscribe');
  const showFont = isSubscribe || config.template === 'kinetic' || config.template === 'counter';
  const showParticles = config.template === 'actions' || config.template === 'likeBurst';
  const showCount = SHOW_COUNT_FIELDS.includes(config.template);

  return (
    <Panel title="Style & motion">
      <div className="space-y-4">
        {/* Presets */}
        <div>
          <SectionLabel>Colour presets</SectionLabel>
          <div className="flex flex-wrap gap-1">
            {PALETTES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => patch(preset.patch)}
                title={`Apply the ${preset.label} palette`}
                className="flex items-center gap-1.5 rounded-pill border border-hairline bg-canvas px-2.5 py-1 text-[10.5px] font-medium text-body transition-colors hover:border-ink hover:text-ink"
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
            <SectionLabel>Entrance & exit</SectionLabel>
            <Segmented
              options={MOTION_OPTIONS}
              value={config.animationStyle}
              onChange={(value) => patch({ animationStyle: value })}
            />
          </div>
        )}

        <div>
          <SectionLabel>Speed</SectionLabel>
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
            <SectionLabel>Typography</SectionLabel>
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
          <SectionLabel>Colours</SectionLabel>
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
            <SectionLabel>Drop shadow</SectionLabel>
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

        <div className="flex items-start gap-2 rounded-field border border-hairline bg-canvas p-2.5 text-[10px] leading-relaxed text-mute">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
          <span>
            Everything renders on canvas, so <strong className="font-medium text-body">{meta.short}</strong>{' '}
            exports with identical motion at 60 fps.
          </span>
        </div>
      </div>
    </Panel>
  );
}
