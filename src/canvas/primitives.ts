// ============================================================================
// Canvas primitives: shapes, icons, typography, avatars, cursors
// All drawing happens in logical 1280x720 space unless noted.
// ============================================================================

import type { FontStyle, TemplateVariant } from '../types';
import { TAU, clamp } from '../lib/math';

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

export function hexToRgb(hex: string): [number, number, number] | null {
  let value = hex.trim().replace('#', '');
  if (!/^[0-9a-f]{3,8}$/i.test(value)) return null;
  if (value.length === 3 || value.length === 4) {
    value = value
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (value.length === 8) value = value.slice(0, 6);
  if (value.length !== 6) return null;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return null;
  return [r, g, b];
}

/** Adds alpha to a hex / rgb() colour. Falls back gracefully. */
export function withAlpha(color: string, alpha: number): string {
  const a = clamp(alpha);
  if (color.startsWith('#')) {
    const rgb = hexToRgb(color);
    if (rgb) return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
  }
  if (color.startsWith('rgba(')) {
    return color.replace(
      /rgba\(([^)]+)\)/,
      (_m, body: string) => {
        const parts = body.split(',').map((p) => p.trim());
        return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${a})`;
      }
    );
  }
  if (color.startsWith('rgb(')) {
    return color.replace('rgb(', 'rgba(').replace(')', `, ${a})`);
  }
  return color;
}

export function isDarkColor(color: string) {
  const rgb = hexToRgb(color);
  if (!rgb) return true;
  const [r, g, b] = rgb;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;
}

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient
) {
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function withShadow(
  ctx: CanvasRenderingContext2D,
  shadow: { color: string; blur: number; x?: number; y?: number } | null,
  draw: () => void
) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = shadow.color;
    ctx.shadowBlur = shadow.blur;
    ctx.shadowOffsetX = shadow.x ?? 0;
    ctx.shadowOffsetY = shadow.y ?? 0;
  }
  draw();
  ctx.restore();
}

export function radialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha = 0.5
) {
  if (radius <= 0) return;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, withAlpha(color, alpha));
  grad.addColorStop(0.55, withAlpha(color, alpha * 0.35));
  grad.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

export function ringPulse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  progress: number,
  color: string,
  lineWidth = 3,
  maxScale = 2.2
) {
  if (progress <= 0 || progress >= 1) return;
  const eased = 1 - Math.pow(1 - progress, 2);
  ctx.save();
  ctx.strokeStyle = withAlpha(color, (1 - progress) * 0.75);
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, radius * (1 + (maxScale - 1) * eased), 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** Diagonal light sweep across a rounded card. */
export function shineSweep(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  progress: number,
  strength = 0.14
) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  const sweepX = x - w * 0.35 + w * 1.7 * progress;
  const grad = ctx.createLinearGradient(sweepX - w * 0.18, y, sweepX + w * 0.18, y + h);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, `rgba(255,255,255,${strength})`);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

export const FONT_STACKS: Record<FontStyle, string> = {
  sans: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  serif: '"Playfair Display", "Brush Script MT", Georgia, serif',
  geometric: '"Archivo Black", "Arial Black", system-ui, sans-serif'
};

export function setFont(
  ctx: CanvasRenderingContext2D,
  style: FontStyle,
  size: number,
  weight: 400 | 500 | 600 | 700 | 800 | 900 = 700,
  italic = false
) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT_STACKS[style]}`;
}

/** Shrinks the font until the text fits maxWidth. Returns the resulting size. */
export function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: FontStyle,
  weight: 400 | 500 | 600 | 700 | 800 | 900,
  size: number,
  maxWidth: number,
  italic = false,
  minSize = 10
) {
  let current = size;
  setFont(ctx, style, current, weight, italic);
  while (ctx.measureText(text).width > maxWidth && current > minSize) {
    current *= 0.965;
    setFont(ctx, style, current, weight, italic);
  }
  return current;
}

/** Letterspaced text. Returns the drawn width. */
export function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: 'left' | 'center' | 'right' = 'left'
) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const previousAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((char, i) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[i] + tracking;
  });
  ctx.textAlign = previousAlign;
  return total;
}

// ---------------------------------------------------------------------------
// Avatars
// ---------------------------------------------------------------------------

export interface AvatarOptions {
  variant?: TemplateVariant | 'generic';
  colors?: [string, string];
  initial?: string;
  ring?: { color: string; width: number } | null;
  zoom?: number;
}

export function drawAvatar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  image: HTMLImageElement | null,
  options: AvatarOptions = {}
) {
  const { variant = 'generic', colors = ['#6366f1', '#ec4899'], initial = '', ring = null } =
    options;

  ctx.save();

  if (ring) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius + ring.width, 0, TAU);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.clip();

  if (image && image.width > 0) {
    const zoom = clamp(options.zoom || 1, 0.5, 3);
    const aspect = image.width / image.height;
    let drawW = radius * 2 * zoom;
    let drawH = radius * 2 * zoom;
    if (aspect > 1) drawW = drawH * aspect;
    else drawH = drawW / aspect;
    ctx.drawImage(image, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  } else if (variant === 'youtube' || variant === 'instagram') {
    if (variant === 'instagram') {
      const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.5, '#ec4899');
      grad.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy - radius * 0.14, radius * 0.34, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + radius * 0.82, radius * 0.58, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillStyle = '#7da2e8';
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = '#3566c9';
      ctx.beginPath();
      ctx.arc(cx, cy - radius * 0.16, radius * 0.35, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + radius * 0.86, radius * 0.62, Math.PI, 0);
      ctx.fill();
    }
  } else {
    const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // soft highlight
    const highlight = ctx.createRadialGradient(
      cx - radius * 0.35,
      cy - radius * 0.45,
      0,
      cx - radius * 0.35,
      cy - radius * 0.45,
      radius * 1.4
    );
    highlight.addColorStop(0, 'rgba(255,255,255,0.28)');
    highlight.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = highlight;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    if (initial) {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.font = `800 ${radius * 0.95}px ${FONT_STACKS.sans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyph = Array.from(initial.trim())[0] ?? '';
      ctx.fillText(glyph.toUpperCase(), cx, cy + radius * 0.04);
    }
  }

  ctx.restore();

  // inner hairline for crispness
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 0.5, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Icons (24x24 design grid)
// ---------------------------------------------------------------------------

export type IconName =
  | 'heart'
  | 'comment'
  | 'send'
  | 'bookmark'
  | 'bell'
  | 'check'
  | 'plus'
  | 'arrowUp'
  | 'sparkle'
  | 'music'
  | 'chevron'
  | 'play'
  | 'repeat'
  | 'userPlus';

export function iconPath(ctx: CanvasRenderingContext2D, name: IconName) {
  ctx.beginPath();
  switch (name) {
    case 'heart':
      ctx.moveTo(12, 20.6);
      ctx.bezierCurveTo(12, 20.6, 2.6, 14.7, 2.6, 8.7);
      ctx.bezierCurveTo(2.6, 5.3, 5.2, 2.7, 8.5, 2.7);
      ctx.bezierCurveTo(10.5, 2.7, 12, 3.8, 12, 3.8);
      ctx.bezierCurveTo(12, 3.8, 13.5, 2.7, 15.5, 2.7);
      ctx.bezierCurveTo(18.8, 2.7, 21.4, 5.3, 21.4, 8.7);
      ctx.bezierCurveTo(21.4, 14.7, 12, 20.6, 12, 20.6);
      ctx.closePath();
      break;
    case 'comment':
      ctx.moveTo(7.5, 4.5);
      ctx.lineTo(16.5, 4.5);
      ctx.quadraticCurveTo(20.5, 4.5, 20.5, 8.5);
      ctx.lineTo(20.5, 12.5);
      ctx.quadraticCurveTo(20.5, 16.5, 16.5, 16.5);
      ctx.lineTo(11.5, 16.5);
      ctx.lineTo(7.2, 20.6);
      ctx.lineTo(7.2, 16.5);
      ctx.lineTo(7.5, 16.5);
      ctx.quadraticCurveTo(3.5, 16.5, 3.5, 12.5);
      ctx.lineTo(3.5, 8.5);
      ctx.quadraticCurveTo(3.5, 4.5, 7.5, 4.5);
      ctx.closePath();
      break;
    case 'send':
      ctx.moveTo(21.4, 2.6);
      ctx.lineTo(2.8, 10.1);
      ctx.quadraticCurveTo(2.2, 10.4, 2.8, 10.7);
      ctx.lineTo(10.1, 13.6);
      ctx.lineTo(13.4, 21.2);
      ctx.quadraticCurveTo(13.7, 21.8, 14.1, 21.2);
      ctx.closePath();
      ctx.moveTo(10.2, 13.6);
      ctx.lineTo(21.4, 2.6);
      break;
    case 'bookmark':
      ctx.moveTo(6.2, 3.6);
      ctx.lineTo(17.8, 3.6);
      ctx.quadraticCurveTo(18.6, 3.6, 18.6, 4.4);
      ctx.lineTo(18.6, 20.8);
      ctx.lineTo(12, 15.9);
      ctx.lineTo(5.4, 20.8);
      ctx.lineTo(5.4, 4.4);
      ctx.quadraticCurveTo(5.4, 3.6, 6.2, 3.6);
      ctx.closePath();
      break;
    case 'bell':
      ctx.moveTo(18, 8.6);
      ctx.arc(12, 8.6, 6, 0, Math.PI, true);
      ctx.bezierCurveTo(6, 14.6, 3, 17, 3, 17);
      ctx.lineTo(21, 17);
      ctx.bezierCurveTo(21, 17, 18, 14.6, 18, 8.6);
      ctx.closePath();
      ctx.moveTo(10.3, 21);
      ctx.arc(12, 21, 1.8, Math.PI, 0, true);
      break;
    case 'check':
      ctx.moveTo(4.5, 12.5);
      ctx.lineTo(9.5, 17.4);
      ctx.lineTo(19.6, 6.6);
      break;
    case 'plus':
      ctx.moveTo(12, 5);
      ctx.lineTo(12, 19);
      ctx.moveTo(5, 12);
      ctx.lineTo(19, 12);
      break;
    case 'arrowUp':
      ctx.moveTo(12, 19.5);
      ctx.lineTo(12, 4.8);
      ctx.moveTo(5.4, 11.2);
      ctx.lineTo(12, 4.6);
      ctx.lineTo(18.6, 11.2);
      break;
    case 'sparkle':
      ctx.moveTo(12, 2.2);
      ctx.bezierCurveTo(12.6, 7.7, 16.3, 11.4, 21.8, 12);
      ctx.bezierCurveTo(16.3, 12.6, 12.6, 16.3, 12, 21.8);
      ctx.bezierCurveTo(11.4, 16.3, 7.7, 12.6, 2.2, 12);
      ctx.bezierCurveTo(7.7, 11.4, 11.4, 7.7, 12, 2.2);
      ctx.closePath();
      break;
    case 'music':
      ctx.arc(6.6, 18, 3, 0, TAU);
      ctx.moveTo(20.4, 16.2);
      ctx.arc(17.4, 16.2, 3, 0, TAU);
      ctx.moveTo(9.6, 18);
      ctx.lineTo(9.6, 5.2);
      ctx.lineTo(20.4, 3.4);
      ctx.lineTo(20.4, 16.2);
      break;
    case 'chevron':
      ctx.moveTo(9.5, 5.5);
      ctx.lineTo(16, 12);
      ctx.lineTo(9.5, 18.5);
      break;
    case 'play':
      ctx.moveTo(8.4, 5.2);
      ctx.lineTo(19, 12);
      ctx.lineTo(8.4, 18.8);
      ctx.closePath();
      break;
    case 'repeat':
      ctx.moveTo(4.4, 8.6);
      ctx.lineTo(17.2, 8.6);
      ctx.lineTo(14, 5.4);
      ctx.moveTo(19.6, 15.4);
      ctx.lineTo(6.8, 15.4);
      ctx.lineTo(10, 18.6);
      break;
    case 'userPlus':
      ctx.moveTo(10, 11.5);
      ctx.arc(10, 7.4, 4.1, 0, TAU);
      ctx.moveTo(2.8, 20.4);
      ctx.arc(10, 20.4, 7.2, Math.PI, TAU);
      ctx.moveTo(18.4, 8.2);
      ctx.lineTo(18.4, 14.2);
      ctx.moveTo(15.4, 11.2);
      ctx.lineTo(21.4, 11.2);
      break;
    default:
      break;
  }
}

export interface IconStyle {
  color: string;
  filled?: boolean;
  stroke?: boolean;
  lineWidth?: number;
}

export function drawIcon(
  ctx: CanvasRenderingContext2D,
  name: IconName,
  cx: number,
  cy: number,
  size: number,
  style: IconStyle
) {
  const scale = size / 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-12, -12);
  iconPath(ctx, name);
  if (style.filled) {
    ctx.fillStyle = style.color;
    ctx.fill();
  }
  if (style.stroke !== false) {
    ctx.strokeStyle = style.color;
    ctx.lineWidth = style.lineWidth ?? 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Verified badge
// ---------------------------------------------------------------------------

export function drawVerifiedBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  variant: TemplateVariant | 'generic' = 'instagram',
  fill = '#3b82f6',
  check = '#ffffff'
) {
  ctx.save();
  ctx.translate(cx, cy);

  if (variant === 'youtube') {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.94, 0, TAU);
    ctx.fill();
  } else {
    ctx.fillStyle = fill;
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.8;
      const angle = (i * Math.PI) / spikes;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = check;
  ctx.lineWidth = Math.max(1.8, radius * 0.24);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-radius * 0.38, radius * 0.02);
  ctx.lineTo(-radius * 0.1, radius * 0.3);
  ctx.lineTo(radius * 0.4, -radius * 0.28);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Mouse cursor
// ---------------------------------------------------------------------------

export function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  clickSquish = 0
) {
  ctx.save();
  ctx.translate(x, y);
  const s = scale * (1 - clickSquish * 0.14);
  ctx.scale(s, s);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 32);
  ctx.lineTo(7.5, 24.5);
  ctx.lineTo(13.5, 37);
  ctx.lineTo(18.5, 34.5);
  ctx.lineTo(12.5, 22);
  ctx.lineTo(23, 22);
  ctx.closePath();

  ctx.fillStyle = '#111111';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.translate(-12, -12);
  iconPath(ctx, 'sparkle');
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  fill: string,
  border?: string
) {
  fillRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2, fill);
  if (border) {
    roundedRectPath(ctx, cx - w / 2 + 0.5, cy - h / 2 + 0.5, w - 1, h - 1, h / 2);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}
