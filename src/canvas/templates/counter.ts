// ============================================================================
// Template: Follower counter  (hero count-up + sparkline)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  easeInCubic,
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
  fitFont,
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

  const cardW = 900 * u;
  const cardH = 424 * u;
  const padX = 50 * u;
  const radius = Math.min(Math.max(config.borderRadius * 1.2, 26), 46) * u;

  const lift = (1 - Math.min(enterP, 1)) * 60 * u + exitP * 40 * u;
  const scale = 0.94 + 0.06 * Math.min(enterP, 1) - exitP * 0.04;

  const textColor = config.textColor;
  const subText = config.subTextColor;
  const accent = config.accentColor;

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2.4, 0, 1) * (1 - exitP);
  ctx.translate(cx, cy + lift);
  ctx.scale(scale, scale);

  // ---------- Ambient accent glow behind the card ----------
  const glow = ctx.createRadialGradient(0, 0, cardW * 0.08, 0, 0, cardW * 0.62);
  glow.addColorStop(0, withAlpha(accent, dark ? 0.22 : 0.12));
  glow.addColorStop(0.55, withAlpha(accent, dark ? 0.07 : 0.05));
  glow.addColorStop(1, withAlpha(accent, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(-cardW * 0.8, -cardH * 0.9, cardW * 1.6, cardH * 1.8);

  // ---------- Card ----------
  ctx.save();
  if (config.shadowIntensity !== 'none') {
    ctx.shadowColor = config.shadowIntensity === 'deep' ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = (config.shadowIntensity === 'deep' ? 74 : 46) * u;
    ctx.shadowOffsetY = (config.shadowIntensity === 'deep' ? 30 : 18) * u;
  }
  fillRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, config.cardBg);
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.clip();

  // Rich surface: top light, bottom shade, corner accent wash
  const surface = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  surface.addColorStop(0, dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)');
  surface.addColorStop(0.5, dark ? 'rgba(255,255,255,0)' : 'rgba(255,255,255,0.14)');
  surface.addColorStop(1, dark ? 'rgba(0,0,0,0.24)' : 'rgba(15,15,20,0.03)');
  ctx.fillStyle = surface;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  const corner = ctx.createRadialGradient(
    -cardW * 0.34,
    -cardH * 0.5,
    0,
    -cardW * 0.34,
    -cardH * 0.5,
    cardW * 0.62
  );
  corner.addColorStop(0, withAlpha(accent, dark ? 0.14 : 0.08));
  corner.addColorStop(0.55, withAlpha(accent, dark ? 0.035 : 0.02));
  corner.addColorStop(1, withAlpha(accent, 0));
  ctx.fillStyle = corner;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  // ---------- Header: avatar, name, handle ----------
  const headY = -cardH / 2 + 54 * u;
  const avatarR = 22 * u * partScale(config, 'avatar');
  const headX = -cardW / 2 + padX;

  const headerIn = easeOutCubic(win(p, 0.03, 0.2));
  ctx.save();
  ctx.globalAlpha *= headerIn;
  ctx.translate(0, (1 - headerIn) * 12 * u);

  if (!partHidden(config, 'avatar')) {
    drawAvatar(ctx, headX + avatarR, headY, avatarR, avatar, {
      colors: [accent, config.secondaryAccent],
      initial: config.primaryText,
      zoom: config.avatarZoom,
      ring: { color: withAlpha(accent, dark ? 0.5 : 0.38), width: 1.4 * u }
    });
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const nameSize = 20.5 * u * partScale(config, 'name');
  const nameX = partHidden(config, 'avatar') ? headX : headX + avatarR * 2 + 15 * u;
  const nameY = headY - 10 * u;

  if (!partHidden(config, 'name')) {
    ctx.fillStyle = partColor(config, 'name', textColor);
    setFont(ctx, 'sans', nameSize, 600);
    const name = config.primaryText;
    const maxName = cardW * 0.4;
    ctx.fillText(name, nameX, nameY, maxName);
    const nameW = Math.min(ctx.measureText(name).width, maxName);
    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        nameX + nameW + 10 * u,
        nameY - 0.5 * u,
        8.5 * u * partScale(config, 'badge'),
        'instagram',
        '#3b82f6',
        '#ffffff'
      );
    }
  }

  if (config.showHandle && !partHidden(config, 'handle')) {
    ctx.fillStyle = withAlpha(partColor(config, 'handle', subText), 0.9);
    setFont(ctx, 'sans', 13 * u * partScale(config, 'handle'), 500);
    ctx.fillText(config.handleText, nameX, headY + 15 * u);
  }
  ctx.restore();

  // ---------- Sparkline + bell, sharing the header row ----------
  const bellX = cardW / 2 - padX - 17 * u;
  const bellR = 17 * u;

  if (!partHidden(config, 'sparkline')) {
    const chartScale = partScale(config, 'sparkline');
    const chartH = 40 * u * chartScale;
    const chartW = 116 * u * chartScale;
    const chartRight = bellX - bellR - 16 * u;
    drawSparkline(
      ctx,
      chartRight - chartW,
      headY - chartH / 2,
      chartW,
      chartH,
      partColor(config, 'sparkline', accent),
      easeOutCubic(win(p, 0.16, 0.78)),
      u
    );
  }

  if (config.showBell) {
    const ringP = win(p, 0.3, 0.58);
    const angle = ringP > 0 && ringP < 1 ? Math.sin(ringP * Math.PI * 6) * (1 - ringP) * 0.32 : 0;

    ctx.save();
    ctx.translate(bellX, headY);
    fillRoundedRect(ctx, -bellR, -bellR, bellR * 2, bellR * 2, 11 * u, dark ? 'rgba(255,255,255,0.055)' : 'rgba(15,15,20,0.03)');
    roundedRectPath(ctx, -bellR + 0.5, -bellR + 0.5, bellR * 2 - 1, bellR * 2 - 1, 11 * u);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,15,20,0.08)';
    ctx.lineWidth = 1 * u;
    ctx.stroke();
    ctx.rotate(angle);
    drawIcon(ctx, 'bell', 0, 0.5 * u, 15 * u * partScale(config, 'bell'), {
      color: withAlpha(partColor(config, 'bell', subText), 0.92),
      lineWidth: 1.9
    });
    ctx.restore();
  }

  // ---------- Eyebrow label ----------
  const labelY = -16 * u;
  if (!partHidden(config, 'followersLabel')) {
    const labelIn = easeOutCubic(win(p, 0.1, 0.26));
    ctx.save();
    ctx.globalAlpha *= labelIn;
    ctx.translate(0, (1 - labelIn) * 10 * u);

    const labelSize = 11.5 * u * partScale(config, 'followersLabel');
    const tracking = 4.6 * u * partScale(config, 'followersLabel');
    const label = partText(config, 'followersLabel', 'FOLLOWERS');
    setFont(ctx, 'sans', labelSize, 700);

    const chars = Array.from(label);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const textW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    const dotR = 3 * u;
    const gap = 10 * u;
    const totalW = dotR * 2 + gap + textW;
    const startX = -totalW / 2;

    ctx.fillStyle = partColor(config, 'followersLabel', accent);
    ctx.beginPath();
    ctx.arc(startX + dotR, labelY, dotR, 0, Math.PI * 2);
    ctx.fill();
    drawTracked(ctx, label, startX + dotR * 2 + gap, labelY, tracking, 'left');
    ctx.restore();
  }

  // ---------- Hero number ----------
  const target = Math.max(0, config.countValue);
  const value = target * easeOutCubic(win(p, 0.12, 0.68));
  // Thin-space grouping: a comma at this display size reads as a stray tick,
  // so the hero number groups its digits with air instead.
  const shown = Math.round(value).toLocaleString('en-US').replace(/,/g, '\u2009');
  const numberY = 52 * u;
  const numberIn = easeOutCubic(win(p, 0.12, 0.3));

  let numberW = 0;
  let numberSize = 132 * u * partScale(config, 'number');
  if (!partHidden(config, 'number')) {
    const maxWidth = cardW - padX * 2 - 30 * u;
    numberSize = fitFont(
      ctx,
      shown,
      config.fontStyle,
      700,
      numberSize,
      maxWidth,
      config.fontStyle === 'serif'
    );

    const numberColor = partColor(config, 'number', textColor);
    const gradient = ctx.createLinearGradient(0, numberY - numberSize * 0.55, 0, numberY + numberSize * 0.55);
    gradient.addColorStop(0, dark ? numberColor : withAlpha(numberColor, 0.94));
    gradient.addColorStop(1, withAlpha(numberColor, dark ? 0.68 : 0.78));

    ctx.save();
    ctx.globalAlpha *= numberIn;
    ctx.translate(0, (1 - numberIn) * 16 * u);
    ctx.shadowColor = dark ? 'rgba(0,0,0,0.5)' : 'rgba(15,15,20,0.07)';
    ctx.shadowBlur = dark ? 26 * u : 16 * u;
    ctx.shadowOffsetY = dark ? 7 * u : 4 * u;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const italic = config.fontStyle === 'serif';
    setFont(ctx, config.fontStyle, numberSize, 700, italic);
    const chars = Array.from(shown);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const tracking = -numberSize * 0.012;
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let cursor = -totalW / 2;

    ctx.fillStyle = gradient;
    chars.forEach((char, i) => {
      ctx.fillText(char, cursor + widths[i] / 2, numberY);
      cursor += widths[i] + tracking;
    });

    numberW = totalW;
    ctx.restore();

    const suffix = config.countSuffix.trim();
    if (suffix) {
      ctx.save();
      ctx.globalAlpha *= numberIn;
      ctx.fillStyle = withAlpha(numberColor, 0.55);
      setFont(ctx, 'sans', numberSize * 0.28, 600);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(suffix, numberW / 2 + 12 * u, numberY - numberSize * 0.26);
      ctx.restore();
    }
  }

  // ---------- Footer ----------
  const footY = cardH / 2 - 49 * u;
  const footerIn = easeOutCubic(win(p, 0.2, 0.38));

  ctx.save();
  ctx.globalAlpha *= footerIn;
  ctx.translate(0, (1 - footerIn) * 10 * u);

  const growthText = config.showSubtitle ? config.secondaryText.trim() : '';
  if (growthText && !partHidden(config, 'growth')) {
    const growthScale = partScale(config, 'growth');
    const growthColor = partColor(config, 'growth', '#22c55e');
    const pillH = 36 * u * growthScale;
    setFont(ctx, 'sans', 13.5 * u * growthScale, 600);
    const textW = ctx.measureText(growthText).width;
    const pillW = textW + 50 * u * growthScale;
    const pillX = -cardW / 2 + padX;

    fillRoundedRect(
      ctx,
      pillX,
      footY - pillH / 2,
      pillW,
      pillH,
      pillH / 2,
      dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,15,20,0.03)'
    );
    roundedRectPath(ctx, pillX + 0.5, footY - pillH / 2 + 0.5, pillW - 1, pillH - 1, pillH / 2);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.09)' : 'rgba(15,15,20,0.07)';
    ctx.lineWidth = 1 * u;
    ctx.stroke();

    drawIcon(ctx, 'arrowUp', pillX + 19 * u * growthScale, footY, 13 * u * growthScale, {
      color: growthColor,
      lineWidth: 2.4
    });
    ctx.fillStyle = growthColor;
    setFont(ctx, 'sans', 13.5 * u * growthScale, 600);
    ctx.textAlign = 'left';
    ctx.fillText(growthText, pillX + 33 * u * growthScale, footY + 0.5 * u);
    ctx.textAlign = 'center';
  }

  if (!partHidden(config, 'cluster')) {
    const clusterScale = partScale(config, 'cluster');
    const clusterR = 14.5 * u * clusterScale;
    const step = 20.5 * u * clusterScale;
    const clusterRight = cardW / 2 - padX;
    const clusterLeft = clusterRight - clusterR * 2 - step * 2;

    for (let i = 0; i < 3; i++) {
      const ax = clusterLeft + clusterR + i * step;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, footY, clusterR + 2.6 * u, 0, Math.PI * 2);
      ctx.fillStyle = config.cardBg;
      ctx.fill();
      ctx.restore();
      drawAvatar(ctx, ax, footY, clusterR, i === 2 ? avatar : null, {
        colors: i % 2 === 0 ? [accent, config.secondaryAccent] : [config.secondaryAccent, accent],
        initial: ['A', 'M', 'J'][i],
        zoom: config.avatarZoom
      });
    }
  }

  ctx.restore();

  if (config.showCardBorder !== false) {
    const edge = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
    edge.addColorStop(0, dark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.95)');
    edge.addColorStop(0.42, dark ? 'rgba(255,255,255,0.07)' : 'rgba(15,15,20,0.04)');
    edge.addColorStop(1, dark ? 'rgba(255,255,255,0.05)' : 'rgba(15,15,20,0.09)');
    roundedRectPath(ctx, -cardW / 2 + 0.6, -cardH / 2 + 0.6, cardW - 1.2, cardH - 1.2, radius - 0.6);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2 * u;
    ctx.stroke();
  }

  shineSweep(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, win(p, 0.56, 0.74), dark ? 0.07 : 0.18);

  ctx.restore(); // card clip
  ctx.restore();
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
  color: string,
  progress: number,
  u: number
) {
  if (progress <= 0) return;

  const rng = mulberry32(771);
  const points = Array.from({ length: 10 }, (_, i) => ({
    x: i / 9,
    y: 0.88 - i * 0.066 + randBetween(rng, -0.085, 0.085)
  }));

  const count = Math.max(2, Math.ceil(points.length * progress));
  const visible = points.slice(0, count);
  const px = (pt: { x: number }) => x + pt.x * w;
  const py = (pt: { y: number }) => y + pt.y * h;

  ctx.save();
  ctx.globalAlpha *= clamp(progress * 3, 0, 1);

  // Smooth growth curve
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(px(visible[0]), py(visible[0]));
    for (let i = 1; i < visible.length; i++) {
      const prev = visible[i - 1];
      const cur = visible[i];
      const mx = (px(prev) + px(cur)) / 2;
      const my = (py(prev) + py(cur)) / 2;
      ctx.quadraticCurveTo(px(prev), py(prev), mx, my);
    }
    const last = visible[visible.length - 1];
    ctx.lineTo(px(last), py(last));
  };

  // Area
  trace();
  ctx.lineTo(px(visible[visible.length - 1]), y + h);
  ctx.lineTo(px(visible[0]), y + h);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, withAlpha(color, 0.22));
  fill.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = fill;
  ctx.fill();

  // Line
  trace();
  ctx.strokeStyle = withAlpha(color, 0.92);
  ctx.lineWidth = 2.2 * u;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // End dot with a soft halo
  if (progress > 0.94) {
    const last = visible[visible.length - 1];
    const halo = ctx.createRadialGradient(px(last), py(last), 0, px(last), py(last), 9 * u);
    halo.addColorStop(0, withAlpha(color, 0.45));
    halo.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px(last), py(last), 9 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(last), py(last), 3.1 * u, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Tracked type
// ---------------------------------------------------------------------------

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: 'left' | 'center' | 'right'
) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const previousAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, cursor, y);
    cursor += widths[i] + tracking;
  });
  ctx.textAlign = previousAlign;
  return total;
}
