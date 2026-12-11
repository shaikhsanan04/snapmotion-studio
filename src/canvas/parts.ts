// ============================================================================
// Per-element overrides
// ============================================================================
// Renderers call these helpers with the part id declared in TEMPLATE_PARTS.
// Missing values fall straight through to the template defaults, so the studio
// looks untouched until a creator changes something.

import type { Config, PartStyle } from '../types';

export function partOf(config: Config, id: string): PartStyle | undefined {
  return config.parts?.[id];
}

export function partHidden(config: Config, id: string): boolean {
  return partOf(config, id)?.hidden === true;
}

export function partColor(config: Config, id: string, fallback: string): string {
  const color = partOf(config, id)?.color;
  return color && color.trim() ? color : fallback;
}

export function partScale(config: Config, id: string, fallback = 1): number {
  const scale = partOf(config, id)?.scale;
  return typeof scale === 'number' && Number.isFinite(scale) && scale > 0 ? scale : fallback;
}

export function partText(config: Config, id: string, fallback: string): string {
  const text = partOf(config, id)?.text;
  return text === undefined ? fallback : text;
}
