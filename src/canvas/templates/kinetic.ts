// ============================================================================
// Template: Kinetic typography  (per-character reveal + marquee strip)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  easeInCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  TAU,
  win
} from '../../lib/math';
import { partColor, partHidden, partScale } from '../parts';
import {
  drawAvatar,
  drawVerifiedBadge,
  fillRoundedRect,
  roundedRectPath,
  setFont,
  withAlpha
} from '../primitives';

export function renderKineticType({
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

  const enterP = easeOutCubic(win(p, 0.04, 0.16));
  const exitP = easeInCubic(win(p, 0.88, 0.995));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  ctx.save();
  ctx.globalAlpha = (1 - exitP) * clamp(enterP * 3, 0, 1);

  // Background orbit rings
  if (!partHidden(config, 'rings')) {
    const ringColor = partColor(config, 'rings', config.accentColor);
    ctx.save();
    ctx.translate(cx, cy - 10 * u);
    ctx.strokeStyle = withAlpha(ringColor, 0.16);
    ctx.lineWidth = 1.2 * s;
    ctx.setLineDash([4 * s, 20 * s]);
    ctx.rotate(time * 0.18);
    ctx.beginPath();
    ctx.arc(0, 0, 330 * u * partScale(config, 'rings'), 0, TAU);
    ctx.stroke();
    ctx.rotate(-time * 0.36);
    ctx.strokeStyle = withAlpha(config.secondaryAccent, 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, 430 * u * partScale(config, 'rings'), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Title
  const title = config.primaryText.toUpperCase();
  const chars = Array.from(title);
  const maxWidth = width - 180 * s;
  const headlineScale = partScale(config, 'headline');

  let size = 170 * u * headlineScale;
  const tracking = () => size * 0.012;
  const measureAll = () => {
    setFont(ctx, config.fontStyle, size, 800, config.fontStyle === 'serif');
    return chars.reduce((acc, c) => acc + ctx.measureText(c).width, 0) + tracking() * Math.max(0, chars.length - 1);
  };
  let total = measureAll();
  while (total > maxWidth && size > 44 * u) {
    size *= 0.955;
    total = measureAll();
  }

  const baseline = cy + size * 0.34 - 26 * u;
  const startX = cx - total / 2;
  const headlineColor = partColor(config, 'headline', config.textColor);
  const grad = ctx.createLinearGradient(0, baseline - size, 0, baseline);
  grad.addColorStop(0, headlineColor);
  grad.addColorStop(1, withAlpha(headlineColor, 0.82));

  let x = startX;
  const revealExit = easeInCubic(win(p, 0.88, 0.97));

  if (!partHidden(config, 'headline')) {
    chars.forEach((char, i) => {
      const charW = ctx.measureText(char).width;
      if (char !== ' ') {
        const start = 0.07 + i * 0.032;
        const e = easeOutCubic(win(p, start, start + 0.16));
        if (e > 0) {
          const rise = (1 - e) * size * 1.15 + revealExit * size * 1.3;
          const rot = (1 - e) * 0.09 - revealExit * 0.12;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x - 2 * u, baseline - size * 1.04, charW + 4 * u, size * 1.32);
          ctx.clip();
          ctx.translate(x + charW / 2, baseline - rise);
          ctx.rotate(rot);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = grad;
          setFont(ctx, config.fontStyle, size, 800, config.fontStyle === 'serif');
          ctx.fillText(char, 0, 0);
          ctx.restore();
        }
      }
      x += charW + tracking();
    });
  }

  // Accent underline
  const underlineP = easeOutExpo(win(p, 0.42, 0.6));
  if (underlineP > 0 && !partHidden(config, 'underline')) {
    const underlineScale = partScale(config, 'underline');
    const underlineW = total * underlineP * underlineScale;
    const underlineH = 10 * u * underlineScale;
    const underlineY = baseline + 22 * u;
    const underlineColor = partColor(config, 'underline', config.accentColor);
    const lineGrad = ctx.createLinearGradient(startX, 0, startX + total, 0);
    lineGrad.addColorStop(0, underlineColor);
    lineGrad.addColorStop(1, config.secondaryAccent);
    fillRoundedRect(ctx, cx - underlineW / 2, underlineY, underlineW, underlineH, underlineH / 2, lineGrad);
  }

  // Handle pill
  const pillP = easeOutBack(win(p, 0.55, 0.72), 2.1);
  if (pillP > 0 && config.showHandle && config.handleText.trim() && !partHidden(config, 'handle')) {
    const handle = config.handleText.trim();
    const handleScale = partScale(config, 'handle');
    setFont(ctx, 'sans', 18 * u * handleScale, 600);
    const textW = ctx.measureText(handle).width;
    const showAvatar = !partHidden(config, 'avatar');
    const avatarR = showAvatar ? 18 * u * partScale(config, 'avatar') : 0;
    const avatarGap = showAvatar ? 10 * u : 0;
    const pillH = 52 * u;
    const pillW = textW + avatarR * 2 + 36 * u + avatarGap + (config.showVerified ? 26 * u : 0);
    const pillY = baseline + 92 * u;

    ctx.save();
    ctx.translate(cx, pillY);
    ctx.scale(pillP, pillP);
    ctx.globalAlpha *= clamp(pillP * 2, 0, 1);

    fillRoundedRect(
      ctx,
      -pillW / 2,
      -pillH / 2,
      pillW,
      pillH,
      pillH / 2,
      dark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)'
    );
    roundedRectPath(ctx, -pillW / 2 + 0.5, -pillH / 2 + 0.5, pillW - 1, pillH - 1, pillH / 2);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 1.2 * u;
    ctx.stroke();

    const contentW = avatarR * 2 + avatarGap + textW + (config.showVerified ? 22 * u : 0);
    const contentLeft = -contentW / 2;
    if (showAvatar) {
      drawAvatar(ctx, contentLeft + avatarR, 0, avatarR, avatar, {
        colors: [config.accentColor, config.secondaryAccent],
        initial: config.primaryText,
        zoom: config.avatarZoom
      });
    }
    ctx.fillStyle = partColor(config, 'handle', config.textColor);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    setFont(ctx, 'sans', 18 * u * handleScale, 600);
    ctx.fillText(handle, contentLeft + avatarR * 2 + avatarGap, 1 * u);
    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        contentLeft + avatarR * 2 + avatarGap + textW + 12 * u,
        0,
        8.5 * u * partScale(config, 'badge'),
        'instagram',
        '#3b82f6',
        '#ffffff'
      );
    }
    ctx.restore();
  }

  // Marquee strip
  if (config.showSubtitle && config.secondaryText.trim() && !partHidden(config, 'marquee')) {
    const marqueeScale = partScale(config, 'marquee');
    const marqueeY = height - 74 * s;
    const marqueeText = `${config.secondaryText.trim()}   ✦   `;
    setFont(ctx, 'sans', 17 * s * marqueeScale, 700);
    const segW = ctx.measureText(marqueeText).width;
    const loop = 2.6;
    const offset = -((p * loop * segW) % segW);

    ctx.save();
    ctx.globalAlpha *= clamp(win(p, 0.2, 0.4), 0, 1) * (1 - exitP);
    // hairlines
    const hair = ctx.createLinearGradient(0, 0, width, 0);
    hair.addColorStop(0, withAlpha(config.accentColor, 0));
    hair.addColorStop(0.2, withAlpha(config.accentColor, 0.4));
    hair.addColorStop(0.8, withAlpha(config.secondaryAccent, 0.4));
    hair.addColorStop(1, withAlpha(config.secondaryAccent, 0));
    ctx.fillStyle = hair;
    ctx.fillRect(0, marqueeY - 28 * s, width, 1.2 * s);
    ctx.fillRect(0, marqueeY + 28 * s, width, 1.2 * s);

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = withAlpha(partColor(config, 'marquee', config.textColor), 0.62);
    for (let i = -1; i < Math.ceil(width / segW) + 1; i++) {
      ctx.fillText(marqueeText, offset + i * segW, marqueeY);
    }
    ctx.restore();
  }

  ctx.restore();
}
