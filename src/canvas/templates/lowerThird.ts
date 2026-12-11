// ============================================================================
// Template: Creator lower third  (gradient wipe bar + tag)
// ============================================================================

import type { FrameArgs } from '../../types';
import { clamp, easeInCubic, easeOutBack, easeOutCubic, easeOutExpo, win } from '../../lib/math';
import { partColor, partHidden, partScale } from '../parts';
import {
  drawAvatar,
  drawVerifiedBadge,
  fillRoundedRect,
  isDarkColor,
  roundedRectPath,
  setFont,
  shineSweep,
  withAlpha
} from '../primitives';

export function renderLowerThird({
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

  const enterP = easeOutCubic(win(p, 0.06, 0.2));
  const exitP = easeInCubic(win(p, 0.87, 0.995));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  const barW = 1000 * u;
  const barH = 176 * u;
  const barCy = cy + 148 * u;
  const radius = Math.min(Math.max(config.borderRadius, 18) * 1.1 * u, barH / 2);
  const wipe = easeOutExpo(win(p, 0.08, 0.34));
  const barWNow = barW * wipe;

  const onAccentDark = isDarkColor(config.accentColor);
  const onAccent = onAccentDark ? '#ffffff' : '#0b0b12';
  const subOnAccent = onAccentDark ? 'rgba(255,255,255,0.78)' : 'rgba(11,11,18,0.7)';

  ctx.save();
  ctx.globalAlpha = (1 - exitP) * clamp(enterP * 3, 0, 1);
  ctx.translate(0, exitP * 120 * u);

  // Accent rule above the bar
  if (!partHidden(config, 'rule')) {
    const ruleP = easeOutCubic(win(p, 0.12, 0.42));
    const ruleScale = partScale(config, 'rule');
    const ruleW = barW * ruleP * ruleScale;
    const ruleGrad = ctx.createLinearGradient(cx - barW / 2, 0, cx + barW / 2, 0);
    ruleGrad.addColorStop(0, partColor(config, 'rule', config.accentColor));
    ruleGrad.addColorStop(1, config.secondaryAccent);
    fillRoundedRect(
      ctx,
      cx - ruleW / 2,
      barCy - barH / 2 - 18 * u,
      ruleW,
      4 * u * ruleScale,
      2 * u * ruleScale,
      ruleGrad
    );
  }

  // Bar shape (animated width)
  const showBar = !partHidden(config, 'bar');
  const barLeft = cx - barW / 2;
  if (showBar) {
    ctx.save();
    if (config.shadowIntensity !== 'none') {
      ctx.shadowColor = config.shadowIntensity === 'deep' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = (config.shadowIntensity === 'deep' ? 50 : 32) * u;
      ctx.shadowOffsetY = (config.shadowIntensity === 'deep' ? 20 : 12) * u;
    }
    const barGrad = ctx.createLinearGradient(barLeft, barCy - barH / 2, barLeft + barW, barCy + barH / 2);
    barGrad.addColorStop(0, partColor(config, 'bar', config.accentColor));
    barGrad.addColorStop(1, config.secondaryAccent);
    fillRoundedRect(ctx, barLeft, barCy - barH / 2, Math.max(barWNow, 2), barH, radius, barGrad);
    ctx.restore();

    // Inner highlights
    ctx.save();
    roundedRectPath(ctx, barLeft, barCy - barH / 2, barWNow, barH, radius);
    ctx.clip();
    const topSheen = ctx.createLinearGradient(0, barCy - barH / 2, 0, barCy + barH / 2);
    topSheen.addColorStop(0, 'rgba(255,255,255,0.22)');
    topSheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = topSheen;
    ctx.fillRect(barLeft, barCy - barH / 2, barWNow, barH);
    shineSweep(
      ctx,
      barLeft,
      barCy - barH / 2,
      barW,
      barH,
      radius,
      win(p, 0.55, 0.74),
      0.22
    );
    ctx.restore();
  }

  // Content (revealed after most of the bar is drawn)
  const contentP = clamp((wipe - 0.35) / 0.65);
  if (showBar && contentP > 0) {
    ctx.save();
    ctx.globalAlpha *= contentP;
    const contentShift = (1 - contentP) * -26 * u;

    // Avatar
    const avatarR = 34 * u * partScale(config, 'avatar');
    const avatarX = barLeft + 46 * u + avatarR;
    const avatarCy = barCy - 4 * u;
    const avatarScale = easeOutBack(win(p, 0.24, 0.44), 1.9);
    if (!partHidden(config, 'avatar')) {
      ctx.save();
      ctx.translate(avatarX + contentShift, avatarCy);
      ctx.scale(avatarScale, avatarScale);
      ctx.beginPath();
      ctx.arc(0, 0, avatarR + 4 * u, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      drawAvatar(ctx, 0, 0, avatarR, avatar, {
        colors: [config.accentColor, config.secondaryAccent],
        initial: config.primaryText,
        zoom: config.avatarZoom
      });
      ctx.restore();
    }

    // Name + role
    const textX = partHidden(config, 'avatar')
      ? barLeft + 46 * u + contentShift
      : avatarX + avatarR + 26 * u + contentShift;
    const nameScale = partScale(config, 'name');
    let nameW = 0;
    if (!partHidden(config, 'name')) {
      setFont(ctx, 'sans', 33 * u * nameScale, 800);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = partColor(config, 'name', onAccent);
      ctx.fillText(config.primaryText, textX, barCy - 24 * u, 560 * u);
      nameW = Math.min(ctx.measureText(config.primaryText).width, 560 * u);
      if (config.showVerified) {
        drawVerifiedBadge(
          ctx,
          textX + nameW + 16 * u,
          barCy - 24 * u,
          10 * u * partScale(config, 'badge'),
          'youtube',
          onAccentDark ? '#ffffff' : '#0b0b12',
          onAccentDark ? config.accentColor : '#ffffff'
        );
      }
    }

    if (config.showHandle && config.handleText.trim() && !partHidden(config, 'handle')) {
      setFont(ctx, 'sans', 17 * u * partScale(config, 'handle'), 600);
      ctx.fillStyle = partColor(config, 'handle', subOnAccent);
      ctx.fillText(config.handleText, textX, barCy + 20 * u);

      if (config.showSubtitle && config.secondaryText.trim() && !partHidden(config, 'role')) {
        const handleW = ctx.measureText(config.handleText).width;
        setFont(ctx, 'sans', 17 * u * partScale(config, 'role'), 500);
        ctx.fillStyle = partColor(config, 'role', withAlpha(onAccent, 0.6));
        ctx.fillText(`•  ${config.secondaryText}`, textX + handleW + 12 * u, barCy + 20 * u);
      }
    } else if (config.showSubtitle && !partHidden(config, 'role')) {
      setFont(ctx, 'sans', 17 * u * partScale(config, 'role'), 500);
      ctx.fillStyle = partColor(config, 'role', subOnAccent);
      ctx.fillText(config.secondaryText, textX, barCy + 20 * u);
    }

    // CTA pill
    if (config.ctaInitial.trim() && !partHidden(config, 'tag')) {
      const pillP = easeOutBack(win(p, 0.5, 0.66), 2.1);
      if (pillP > 0) {
        const tagScale = partScale(config, 'tag');
        const pillH = 48 * u * tagScale;
        const labelScale = partScale(config, 'tagLabel');
        setFont(ctx, 'sans', 14 * u * labelScale, 800);
        const trackedLabel = config.ctaInitial.toUpperCase();
        const labelW = trackedLabel.length * 9.5 * u * labelScale + 34 * u;
        const pillW = Math.max(140 * u, labelW + 40 * u) * tagScale;
        const pillCx = barLeft + barW - 44 * u - pillW / 2;

        ctx.save();
        ctx.translate(pillCx, barCy);
        ctx.scale(pillP, pillP);
        fillRoundedRect(
          ctx,
          -pillW / 2,
          -pillH / 2,
          pillW,
          pillH,
          pillH / 2,
          partColor(config, 'tag', onAccent)
        );
        setFont(ctx, 'sans', 14 * u * labelScale, 800);
        ctx.fillStyle = partColor(config, 'tagLabel', config.accentColor);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawTracked(ctx, trackedLabel, 0, 1 * u, 1.8 * u * labelScale);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number
) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let cursor = x - total / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, cursor, y);
    cursor += widths[i] + tracking;
  });
  ctx.textAlign = prev;
}
