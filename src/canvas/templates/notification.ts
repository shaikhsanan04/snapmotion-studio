// ============================================================================
// Template: Notification toast  (drop-in alert + follow-back micro-interaction)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  easeInCubic,
  easeOutBack,
  easeOutCubic,
  win
} from '../../lib/math';
import { partColor, partHidden, partScale, partText } from '../parts';
import {
  drawCursor,
  drawIcon,
  drawVerifiedBadge,
  fillRoundedRect,
  fitFont,
  radialGlow,
  roundedRectPath,
  setFont,
  shineSweep,
  truncateText,
  withAlpha
} from '../primitives';

export function renderNotification({
  ctx,
  width,
  height,
  time,
  duration,
  config
}: FrameArgs) {
  const s = width / 1280;
  const u = s * config.cardScale;
  const cx = width / 2;
  const targetY = height * 0.5 - 150 * u;
  const p = clamp(time / duration);
  const dark = config.cardTheme === 'dark';

  const dropP = easeOutBack(win(p, 0.06, 0.32), 1.8);
  const exitP = easeInCubic(win(p, 0.88, 0.99));
  if (dropP <= 0.001 || exitP >= 0.999) return;

  const cardW = 820 * u;
  const cardH = 178 * u;
  const radius = Math.min(Math.max(config.borderRadius, 20) * 1.3 * u, 44 * u);

  const drop = (1 - dropP) * -420 * u - exitP * 300 * u;

  ctx.save();
  ctx.globalAlpha = clamp(dropP * 2.2, 0, 1) * (1 - exitP);
  ctx.translate(cx, targetY + drop);

  // Ambient glow
  radialGlow(ctx, 0, 0, 480 * u, config.accentColor, dark ? 0.2 : 0.12);

  // Card
  ctx.save();
  if (config.shadowIntensity !== 'none') {
    ctx.shadowColor = config.shadowIntensity === 'deep' ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = (config.shadowIntensity === 'deep' ? 60 : 40) * u;
    ctx.shadowOffsetY = (config.shadowIntensity === 'deep' ? 26 : 16) * u;
  }
  fillRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, config.cardBg);
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.clip();

  const sheen = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  sheen.addColorStop(0, dark ? 'rgba(255,255,255,0.085)' : 'rgba(255,255,255,0.7)');
  sheen.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  if (config.showCardBorder !== false) {
    roundedRectPath(ctx, -cardW / 2 + 0.5, -cardH / 2 + 0.5, cardW - 1, cardH - 1, radius);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.4 * u;
    ctx.stroke();
  }

  // App icon
  const iconSize = 60 * u * partScale(config, 'appIcon');
  const iconX = -cardW / 2 + 34 * u;
  const iconCy = 0;
  const appTint = partColor(config, 'appIcon', config.accentColor);
  const appGrad = ctx.createLinearGradient(
    iconX,
    iconCy - iconSize / 2,
    iconX + iconSize,
    iconCy + iconSize / 2
  );
  appGrad.addColorStop(0, appTint);
  appGrad.addColorStop(1, config.secondaryAccent);

  const iconScale = easeOutBack(win(p, 0.16, 0.34), 2.4);
  if (!partHidden(config, 'appIcon')) {
    ctx.save();
    ctx.translate(iconX + iconSize / 2, iconCy);
    ctx.scale(iconScale, iconScale);
    ctx.save();
    ctx.shadowColor = withAlpha(appTint, 0.5);
    ctx.shadowBlur = 18 * u;
    ctx.shadowOffsetY = 5 * u;
    fillRoundedRect(ctx, -iconSize / 2, -iconSize / 2, iconSize, iconSize, 16 * u, appGrad);
    ctx.restore();

    // bell glyph with wiggle
    const ringP = win(p, 0.34, 0.62);
    const bellAngle = ringP > 0 && ringP < 1 ? Math.sin(ringP * Math.PI * 7) * (1 - ringP) * 0.32 : 0;
    ctx.save();
    ctx.rotate(bellAngle);
    drawIcon(ctx, 'bell', 0, 0, 30 * u, { color: '#ffffff', lineWidth: 1.8 });
    ctx.restore();
    ctx.restore();
  }

  // unread dot
  const dotP = easeOutBack(win(p, 0.42, 0.58), 2.8);
  if (dotP > 0 && !partHidden(config, 'unreadDot')) {
    ctx.save();
    ctx.translate(iconX + iconSize - 6 * u, iconCy - iconSize / 2 + 6 * u);
    ctx.scale(dotP, dotP);
    ctx.beginPath();
    ctx.arc(0, 0, 8 * u * partScale(config, 'unreadDot'), 0, Math.PI * 2);
    ctx.fillStyle = partColor(config, 'unreadDot', '#ef4444');
    ctx.fill();
    ctx.strokeStyle = config.cardBg;
    ctx.lineWidth = 2.5 * u;
    ctx.stroke();
    ctx.restore();
  }

  // Up-next pill state
  const clickP = win(p, 0.82, 0.86);
  const clicked = p >= 0.86;
  const appName = config.handleText.trim() || 'Instagram';

  // Text block
  const textX = partHidden(config, 'appIcon')
    ? -cardW / 2 + 34 * u
    : iconX + iconSize + 24 * u;
  const pillText = clicked ? config.ctaClicked : config.ctaInitial;
  const showPill = Boolean(config.ctaInitial.trim());
  const pillScale = partScale(config, 'button');
  const labelScale = partScale(config, 'buttonLabel');
  setFont(ctx, 'sans', 14 * u * labelScale, 700);
  const pillTextW = ctx.measureText(pillText).width;
  const pillW = Math.max(110 * u, pillTextW + 42 * u) * pillScale;
  const pillH = 44 * u * pillScale;
  const pillRight = cardW / 2 - 30 * u;
  const maxTextW = showPill ? pillRight - pillW - 24 * u - textX : cardW / 2 - 30 * u - textX;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // app name + timestamp
  const timeText = partText(config, 'timestamp', 'now');
  const showApp = !partHidden(config, 'appName');
  const appW = showApp
    ? ctx.measureText(appName.toUpperCase()).width + 1.8 * u * appName.length
    : 0;
  if (showApp) {
    setFont(ctx, 'sans', 12.5 * u * partScale(config, 'appName'), 700);
    ctx.fillStyle = partColor(config, 'appName', config.subTextColor);
    drawTracked(ctx, appName.toUpperCase(), textX, -cardH / 2 + 43 * u, 1.8 * u);
  }
  if (!partHidden(config, 'timestamp')) {
    ctx.fillStyle = partColor(config, 'timestamp', withAlpha(config.subTextColor, 0.7));
    setFont(ctx, 'sans', 12.5 * u * partScale(config, 'timestamp'), 500);
    ctx.fillText(`•  ${timeText}`, textX + (showApp ? appW + 8 * u : 0), -cardH / 2 + 43 * u);
  }

  // primary name
  let nameW = 0;
  if (!partHidden(config, 'name')) {
    const nameScale = partScale(config, 'name');
    const nameText = truncateText(ctx, config.primaryText, maxTextW - (config.showVerified ? 26 * u : 0));
    const nameSize = fitFont(
      ctx,
      nameText,
      'sans',
      800,
      25 * u * nameScale,
      maxTextW - (config.showVerified ? 26 * u : 0)
    );
    setFont(ctx, 'sans', nameSize, 800);
    ctx.fillStyle = partColor(config, 'name', config.textColor);
    ctx.fillText(nameText, textX, -6 * u);
    nameW = ctx.measureText(nameText).width;
    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        textX + nameW + 14 * u,
        -6 * u,
        10 * u * partScale(config, 'badge'),
        'instagram',
        '#3b82f6',
        '#ffffff'
      );
    }
  }

  // secondary message
  if (!partHidden(config, 'message')) {
    ctx.fillStyle = partColor(config, 'message', config.subTextColor);
    setFont(ctx, 'sans', 17 * u * partScale(config, 'message'), 500);
    const message = truncateText(ctx, config.secondaryText, maxTextW);
    ctx.fillText(message, textX, 32 * u);
  }

  // Follow-back pill
  if (showPill) {
    const pillAppear = easeOutBack(win(p, 0.5, 0.68), 2.2);
    if (pillAppear > 0) {
      const pillX = pillRight - pillW;
      const pillTint = partColor(config, 'button', config.accentColor);
      ctx.save();
      ctx.translate(pillX + pillW / 2, 2 * u);
      ctx.scale(pillAppear, pillAppear);

      const fill = clicked ? pillTint : dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.06)';
      fillRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2, fill);
      roundedRectPath(ctx, -pillW / 2 + 0.5, -pillH / 2 + 0.5, pillW - 1, pillH - 1, pillH / 2);
      ctx.strokeStyle = clicked ? withAlpha(pillTint, 0.9) : dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();

      setFont(ctx, 'sans', 14.5 * u * labelScale, 700);
      ctx.fillStyle = partColor(
        config,
        'buttonLabel',
        clicked ? '#ffffff' : config.textColor
      );
      ctx.textAlign = 'center';
      ctx.fillText(pillText, 0, 1 * u);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }

  shineSweep(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, win(p, 0.36, 0.6), dark ? 0.11 : 0.24);
  ctx.restore(); // card clip

  // Cursor taps the follow button
  if (config.showCursor && showPill) {
    const cursorIn = easeOutCubic(win(p, 0.66, 0.8));
    const cursorOut = easeInCubic(win(p, 0.94, 1));
    if (cursorIn > 0 && cursorOut < 1) {
      const pillCx = cardW / 2 - 30 * u - pillW / 2;
      const startX = pillCx + 150 * u;
      const startY = cardH / 2 + 90 * u;
      const x = startX + (pillCx + 8 * u - startX) * cursorIn + cursorOut * 80 * u;
      const y = startY + (2 * u - startY) * cursorIn + cursorOut * 90 * u;
      const squish =
        clickP > 0 && win(p, 0.86, 0.9) < 1
          ? Math.sin((clickP * 0.5 + win(p, 0.86, 0.9) * 0.5) * Math.PI)
          : 0;
      ctx.save();
      ctx.globalAlpha *= clamp(cursorIn * 2, 0, 1) * (1 - cursorOut);
      drawCursor(ctx, x, y, 1.0 * u * partScale(config, 'cursor'), squish);
      ctx.restore();
    }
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
  let cursor = x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c) => {
    ctx.fillText(c, cursor, y);
    cursor += ctx.measureText(c).width + tracking;
  });
  ctx.textAlign = prev;
}
