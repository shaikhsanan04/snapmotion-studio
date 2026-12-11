// ============================================================================
// Template: Follower counter  (odometer count-up + growth sparkline)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  easeInCubic,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  mulberry32,
  randBetween,
  win
} from '../../lib/math';
import { partColor, partHidden, partScale, partText } from '../parts';
import {
  drawAvatar,
  drawIcon,
  drawVerifiedBadge,
  fillRoundedRect,
  roundedRectPath,
  setFont,
  shineSweep,
  withAlpha
} from '../primitives';

export function renderFollowerCounter({
  ctx,
  width,
  height,
  time,
  duration,
  config,
  avatar
}: FrameArgs) {
  const s = width / 1280;
  const u = s * config.cardScale;
  const cx = width / 2;
  const cy = height / 2;
  const p = clamp(time / duration);
  const dark = config.cardTheme === 'dark';

  const enterP = easeOutBack(win(p, 0.04, 0.22), 1.35);
  const exitP = easeInCubic(win(p, 0.87, 0.99));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  const cardW = 920 * u;
  const cardH = 390 * u;
  const radius = Math.min(Math.max(config.borderRadius, 24) * 1.5 * u, 64 * u);

  const lift = (1 - Math.min(enterP, 1)) * 60 * u + exitP * 40 * u;
  const scale = 0.94 + 0.06 * Math.min(enterP, 1) - exitP * 0.04;

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2.4, 0, 1) * (1 - exitP);
  ctx.translate(cx, cy + lift);
  ctx.scale(scale, scale);

  // Card
  ctx.save();
  if (config.shadowIntensity !== 'none') {
    ctx.shadowColor = config.shadowIntensity === 'deep' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = (config.shadowIntensity === 'deep' ? 60 : 36) * u;
    ctx.shadowOffsetY = (config.shadowIntensity === 'deep' ? 24 : 14) * u;
  }
  fillRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, config.cardBg);
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.clip();

  // Top sheen + accent wash
  const sheen = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  sheen.addColorStop(0, dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.65)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  const wash = ctx.createRadialGradient(0, cardH * 0.5, 10 * u, 0, cardH * 0.5, cardW * 0.6);
  wash.addColorStop(0, withAlpha(config.accentColor, 0.14));
  wash.addColorStop(1, withAlpha(config.accentColor, 0));
  ctx.fillStyle = wash;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  if (config.showCardBorder !== false) {
    roundedRectPath(ctx, -cardW / 2 + 0.5, -cardH / 2 + 0.5, cardW - 1, cardH - 1, radius);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.4 * u;
    ctx.stroke();
  }

  // ---------- Header: avatar + name + handle ----------
  const headY = -cardH / 2 + 58 * u;
  const avatarR = 26 * u * partScale(config, 'avatar');
  const headX = -cardW / 2 + 52 * u;
  if (!partHidden(config, 'avatar')) {
    drawAvatar(ctx, headX + avatarR, headY, avatarR, avatar, {
      colors: [config.accentColor, config.secondaryAccent],
      initial: config.primaryText,
      zoom: config.avatarZoom
    });
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const nameSize = 22 * u * partScale(config, 'name');
  const nameX = partHidden(config, 'avatar') ? headX : headX + avatarR * 2 + 16 * u;
  let nameW = 0;

  if (!partHidden(config, 'name')) {
    ctx.fillStyle = partColor(config, 'name', config.textColor);
    setFont(ctx, 'sans', nameSize, 700);
    ctx.fillText(config.primaryText, nameX, headY - 9 * u, cardW * 0.42);
    nameW = Math.min(ctx.measureText(config.primaryText).width, cardW * 0.42);
    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        nameX + nameW + 12 * u,
        headY - 9 * u,
        9.5 * u * partScale(config, 'badge'),
        'instagram',
        '#3b82f6',
        '#ffffff'
      );
    }
  }

  if (config.showHandle && !partHidden(config, 'handle')) {
    ctx.fillStyle = partColor(config, 'handle', config.subTextColor);
    setFont(ctx, 'sans', 14 * u * partScale(config, 'handle'), 500);
    ctx.fillText(config.handleText, nameX, headY + 16 * u);
  }

  if (config.showBell) {
    const ringP = win(p, 0.28, 0.56);
    const angle = ringP > 0 && ringP < 1 ? Math.sin(ringP * Math.PI * 6) * (1 - ringP) * 0.35 : 0;
    ctx.save();
    ctx.translate(cardW / 2 - 56 * u, -cardH / 2 + 54 * u);
    ctx.rotate(angle);
    drawIcon(ctx, 'bell', 0, 0, 22 * u * partScale(config, 'bell'), {
      color: partColor(config, 'bell', config.subTextColor),
      lineWidth: 1.8
    });
    ctx.restore();
  }

  // ---------- Sparkline ----------
  if (!partHidden(config, 'sparkline')) {
    const chartW = 150 * u;
    const chartH = 54 * u;
    const chartX = cardW / 2 - chartW - 56 * u;
    const chartY = -cardH / 2 + 42 * u;
    drawSparkline(
      ctx,
      chartX,
      chartY,
      chartW,
      chartH,
      p,
      partColor(config, 'sparkline', config.accentColor),
      easeOutCubic(win(p, 0.2, 0.82))
    );
  }

  // ---------- Rolling number ----------
  const target = Math.max(0, config.countValue);
  const value = target * easeOutCubic(win(p, 0.14, 0.8));
  const numberY = 26 * u;
  const numberScale = partScale(config, 'number');
  const number = drawOdometer(
    ctx,
    0,
    numberY,
    132 * u * numberScale,
    target,
    value,
    config,
    s,
    partColor(config, 'number', config.textColor),
    partHidden(config, 'number')
  );

  if (config.countSuffix.trim() && !partHidden(config, 'number')) {
    setFont(ctx, 'sans', number.size * 0.34, 800);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = withAlpha(partColor(config, 'number', config.textColor), 0.82);
    ctx.fillText(config.countSuffix.trim(), number.width / 2 + 8 * u, numberY + number.size * 0.22);
  }

  // Label
  if (!partHidden(config, 'followersLabel')) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = partColor(config, 'followersLabel', config.accentColor);
    setFont(ctx, 'sans', 16 * u * partScale(config, 'followersLabel'), 800);
    drawTrackedCentered(
      ctx,
      partText(config, 'followersLabel', 'FOLLOWERS'),
      0,
      numberY + 92 * u,
      5 * u
    );
  }

  // ---------- Footer ----------
  const footY = cardH / 2 - 54 * u;

  // growth pill
  const growthText = config.showSubtitle ? config.secondaryText.trim() : '';
  if (growthText && !partHidden(config, 'growth')) {
    const growthScale = partScale(config, 'growth');
    const growthColor = partColor(config, 'growth', '#22c55e');
    setFont(ctx, 'sans', 15 * u * growthScale, 700);
    const textW = ctx.measureText(growthText).width;
    const pillW = textW + 56 * u * growthScale;
    const pillH = 40 * u * growthScale;
    const pillX = -cardW / 2 + 52 * u;
    fillRoundedRect(ctx, pillX, footY - pillH / 2, pillW, pillH, pillH / 2, withAlpha(growthColor, 0.14));
    roundedRectPath(ctx, pillX + 0.5, footY - pillH / 2 + 0.5, pillW - 1, pillH - 1, pillH / 2);
    ctx.strokeStyle = withAlpha(growthColor, 0.3);
    ctx.lineWidth = 1 * u;
    ctx.stroke();

    drawIcon(ctx, 'arrowUp', pillX + 26 * u * growthScale, footY, 15 * u * growthScale, {
      color: growthColor,
      lineWidth: 2.4
    });
    ctx.fillStyle = growthColor;
    setFont(ctx, 'sans', 15 * u * growthScale, 700);
    ctx.textAlign = 'left';
    ctx.fillText(growthText, pillX + 42 * u * growthScale, footY + 1 * u);
    ctx.textAlign = 'center';
  }

  // avatar cluster
  if (!partHidden(config, 'cluster')) {
    const clusterR = 17 * u * partScale(config, 'cluster');
    const gap = 15 * u * partScale(config, 'cluster');
    const clusterRight = cardW / 2 - 52 * u;
    for (let i = 3; i >= 0; i--) {
      const ax = clusterRight - clusterR - i * gap;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, footY, clusterR + 2.5 * u, 0, Math.PI * 2);
      ctx.fillStyle = config.cardBg;
      ctx.fill();
      ctx.restore();
      drawAvatar(ctx, ax, footY, clusterR, i === 0 ? avatar : null, {
        colors: i % 2 === 0 ? [config.accentColor, config.secondaryAccent] : [config.secondaryAccent, config.accentColor],
        initial: ['A', 'M', 'J', 'K'][i % 4],
        zoom: config.avatarZoom
      });
    }
  }

  shineSweep(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, win(p, 0.58, 0.76), dark ? 0.09 : 0.2);

  ctx.restore(); // card clip
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Odometer
// ---------------------------------------------------------------------------

function drawOdometer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  startSize: number,
  target: number,
  value: number,
  config: FrameArgs['config'],
  s: number,
  color: string,
  hidden: boolean
): { width: number; size: number } {
  const finalStr = Math.floor(target).toLocaleString('en-US');
  const totalDigits = finalStr.replace(/[^0-9]/g, '').length;

  let size = startSize;
  setFont(ctx, config.fontStyle, size, 800, config.fontStyle === 'serif');
  const maxWidth = 760 * s * config.cardScale;
  const measure = () => {
    const digitW = Math.max(...Array.from('0123456789').map((d) => ctx.measureText(d).width));
    const commaW = ctx.measureText(',').width * 1.1;
    const total = totalDigits * digitW + (finalStr.length - totalDigits) * commaW;
    return { digitW, commaW, total };
  };
  let metrics = measure();
  if (metrics.total > maxWidth) {
    size *= maxWidth / metrics.total;
    setFont(ctx, config.fontStyle, size, 800, config.fontStyle === 'serif');
    metrics = measure();
  }

  if (hidden) return { width: metrics.total, size };

  const gradient = ctx.createLinearGradient(cx, cy - size * 0.55, cx, cy + size * 0.55);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, withAlpha(color, 0.66));

  const cellH = size * 1.12;
  let x = cx - metrics.total / 2;
  let digitIndex = 0;

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  for (const char of finalStr) {
    if (char === ',') {
      ctx.fillStyle = withAlpha(color, 0.55);
      ctx.fillText(',', x + metrics.commaW / 2, cy + size * 0.12);
      x += metrics.commaW;
      continue;
    }

    const place = Math.pow(10, totalDigits - 1 - digitIndex);
    const raw = (value / place) % 10;
    const whole = Math.floor(raw) % 10;
    const fracRaw = raw - Math.floor(raw);
    // Hold the digit crisp, then roll quickly on carry (odometer feel).
    const roll = easeInOutSine(clamp((fracRaw - 0.82) / 0.18));
    const offset = roll * cellH;
    const next = (whole + 1) % 10;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 2, cy - cellH / 2, metrics.digitW + 4, cellH);
    ctx.clip();
    ctx.fillStyle = gradient;
    ctx.fillText(String(whole), x + metrics.digitW / 2, cy - offset);
    if (roll > 0.001) {
      ctx.fillText(String(next), x + metrics.digitW / 2, cy - offset + cellH);
    }
    ctx.restore();

    x += metrics.digitW;
    digitIndex += 1;
  }

  ctx.restore();

  return { width: metrics.total, size };
}

// ---------------------------------------------------------------------------
// Sparkline
// ---------------------------------------------------------------------------

function drawSparkline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  p: number,
  color: string,
  progress: number
) {
  const rng = mulberry32(771);
  const points = Array.from({ length: 9 }, (_, i) => ({
    x: i / 8,
    y: 0.82 - i * 0.075 + randBetween(rng, -0.1, 0.1)
  }));

  const count = Math.max(2, Math.ceil(points.length * progress));
  const visible = points.slice(0, count);

  ctx.save();
  ctx.globalAlpha *= clamp(progress * 3, 0, 1);

  // area fill
  ctx.beginPath();
  visible.forEach((pt, i) => {
    const px = x + pt.x * w;
    const py = y + pt.y * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.lineTo(x + visible[visible.length - 1].x * w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, withAlpha(color, 0.3));
  fill.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = fill;
  ctx.fill();

  // line
  ctx.beginPath();
  visible.forEach((pt, i) => {
    const px = x + pt.x * w;
    const py = y + pt.y * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // end dot
  if (progress > 0.98) {
    const last = visible[visible.length - 1];
    const px = x + last.x * w;
    const py = y + last.y * h;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function drawTrackedCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number
) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let x = cx - total / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + tracking;
  });
  ctx.textAlign = prev;
}
