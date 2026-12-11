// ============================================================================
// Template: Comment thread  (typing indicator → message → heart reaction → reply)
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
  drawAvatar,
  drawIcon,
  fillRoundedRect,
  fitFont,
  roundedRectPath,
  setFont,
  withAlpha
} from '../primitives';

export function renderCommentThread({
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

  const exitP = easeInCubic(win(p, 0.9, 0.995));
  if (exitP >= 0.999) return;

  const avatarR = 27 * u;
  const bubbleX = cx - 320 * u;
  const bubbleY = cy - 128 * u;
  const bubbleH = 100 * u;
  const bubbleRadius = 26 * u;

  const message = config.handleText.trim() || 'This edit is insane 🔥';
  const replyText = config.secondaryText.trim();

  // Bubble 1 entrance
  const enter1 = easeOutBack(win(p, 0.06, 0.24), 1.7);
  const alpha1 = clamp(enter1 * 2.4, 0, 1);
  const slide1 = (1 - enter1) * -60 * u;

  ctx.save();
  ctx.globalAlpha = (1 - exitP) * alpha1;
  ctx.translate(slide1, 0);

  // Sender name row
  const nameScale = partScale(config, 'name');
  if (!partHidden(config, 'name')) {
    setFont(ctx, 'sans', 17 * u * nameScale, 700);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = partColor(config, 'name', config.textColor);
    ctx.fillText(config.primaryText, bubbleX + 4 * u, bubbleY - 30 * u);
  }
  const nameW = partHidden(config, 'name')
    ? 0
    : Math.min(
        ctx.measureText(config.primaryText).width,
        420 * u
      );
  if (!partHidden(config, 'timestamp')) {
    setFont(ctx, 'sans', 13 * u * partScale(config, 'timestamp'), 500);
    ctx.fillStyle = partColor(config, 'timestamp', withAlpha(config.subTextColor, 0.8));
    ctx.fillText(
      `•  ${partText(config, 'timestamp', 'now')}`,
      bubbleX + 8 * u + nameW,
      bubbleY - 29 * u
    );
  }

  // Avatar
  if (!partHidden(config, 'avatar')) {
    drawAvatar(
      ctx,
      bubbleX - avatarR - 16 * u,
      bubbleY + bubbleH - avatarR - 4 * u,
      avatarR * partScale(config, 'avatar'),
      avatar,
      {
        colors: [config.accentColor, config.secondaryAccent],
        initial: config.primaryText,
        zoom: config.avatarZoom
      }
    );
  }

  // Bubble width animation (typing pill → full message)
  const typing = p < 0.34;
  const messageScale = partScale(config, 'message');
  setFont(ctx, 'sans', 24 * u * messageScale, 500);
  const textW = Math.min(ctx.measureText(message).width, 520 * u);
  const typingW = 132 * u;
  const targetW = typingW + (textW + 52 * u - typingW) * easeOutCubic(win(p, 0.3, 0.5));
  const bubbleW = Math.max(typingW, targetW);

  const bubbleFill = dark ? 'rgba(255,255,255,0.085)' : '#ffffff';
  ctx.save();
  if (config.shadowIntensity !== 'none') {
    ctx.shadowColor = dark ? 'rgba(0,0,0,0.35)' : 'rgba(15,23,42,0.12)';
    ctx.shadowBlur = 24 * u;
    ctx.shadowOffsetY = 10 * u;
  }
  fillRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, bubbleRadius, bubbleFill);
  ctx.restore();

  if (config.showCardBorder !== false) {
    roundedRectPath(ctx, bubbleX + 0.5, bubbleY + 0.5, bubbleW - 1, bubbleH - 1, bubbleRadius);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 1.2 * u;
    ctx.stroke();
  }

  // speech tail
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bubbleX + 6 * u, bubbleY + bubbleH - 2 * u);
  ctx.quadraticCurveTo(bubbleX - 10 * u, bubbleY + bubbleH + 4 * u, bubbleX - 6 * u, bubbleY + bubbleH + 18 * u);
  ctx.quadraticCurveTo(bubbleX + 10 * u, bubbleY + bubbleH + 10 * u, bubbleX + 26 * u, bubbleY + bubbleH - 2 * u);
  ctx.closePath();
  ctx.fillStyle = bubbleFill;
  ctx.fill();
  ctx.restore();

  // Content
  ctx.save();
  ctx.beginPath();
  ctx.rect(bubbleX, bubbleY, bubbleW, bubbleH);
  ctx.clip();

  if (typing) {
    for (let i = 0; i < 3; i++) {
      const bounce = Math.sin(time * 9 + i * 1.1) * 0.5 + 0.5;
      const dotY = bubbleY + bubbleH / 2 - bounce * 6 * u;
      ctx.beginPath();
      ctx.arc(bubbleX + bubbleW / 2 + (i - 1) * 20 * u, dotY, 6.5 * u, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(config.subTextColor, 0.7);
      ctx.fill();
    }
  } else {
    const revealCount = Math.ceil(message.length * win(p, 0.34, 0.54));
    const visible = Array.from(message).slice(0, revealCount).join('');
    if (!partHidden(config, 'message')) {
      setFont(ctx, 'sans', 24 * u * messageScale, 500);
      ctx.fillStyle = partColor(config, 'message', config.textColor);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(visible, bubbleX + 26 * u, bubbleY + bubbleH / 2 + 1 * u);

      // caret while typing out
      if (revealCount < message.length) {
        const caretX = bubbleX + 26 * u + ctx.measureText(visible).width + 2 * u;
        ctx.fillStyle = withAlpha(partColor(config, 'message', config.accentColor), 0.8);
        ctx.fillRect(caretX, bubbleY + bubbleH / 2 - 14 * u, 2.5 * u, 28 * u);
      }
    }
  }
  ctx.restore();

  // heart reaction on the bubble
  const reactP = easeOutBack(win(p, 0.56, 0.72), 2.6);
  if (reactP > 0 && !partHidden(config, 'reaction')) {
    const reactScale = partScale(config, 'reaction');
    const reactColor = partColor(config, 'reaction', config.accentColor);
    const rx = bubbleX + bubbleW + 2 * u;
    const ry = bubbleY + bubbleH - 6 * u;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(reactP, reactP);
    ctx.beginPath();
    ctx.arc(0, 0, 22 * u * reactScale, 0, Math.PI * 2);
    ctx.fillStyle = config.cardBg;
    ctx.fill();
    ctx.strokeStyle = withAlpha(reactColor, 0.5);
    ctx.lineWidth = 1.2 * u;
    ctx.stroke();
    drawIcon(ctx, 'heart', 0, 1 * u, 20 * u * reactScale, {
      color: reactColor,
      filled: true,
      lineWidth: 1.5
    });
    ctx.restore();

    const pop = win(p, 0.6, 0.8);
    if (pop > 0 && pop < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - pop;
      ctx.strokeStyle = reactColor;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(rx, ry, (22 * u + pop * 22 * u) * reactScale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore(); // bubble 1 group

  // ---------- Reply bubble ----------
  if (replyText && !partHidden(config, 'replyBubble')) {
    const enter2 = easeOutBack(win(p, 0.62, 0.8), 1.8);
    const alpha2 = clamp(enter2 * 2.4, 0, 1);
    if (enter2 > 0) {
      const replyScale = partScale(config, 'replyText');
      setFont(ctx, 'sans', 22 * u * replyScale, 600);
      const replyW = Math.min(ctx.measureText(replyText).width, 430 * u) + 50 * u;
      const replyH = 92 * u;
      const replyX = cx + 336 * u - replyW;
      const replyY = cy + 56 * u;
      const replyTint = partColor(config, 'replyBubble', config.accentColor);

      ctx.save();
      ctx.globalAlpha *= alpha2;
      ctx.translate((1 - enter2) * 70 * u, (1 - enter2) * 24 * u);

      const grad = ctx.createLinearGradient(replyX, replyY, replyX + replyW, replyY + replyH);
      grad.addColorStop(0, replyTint);
      grad.addColorStop(1, config.secondaryAccent);

      ctx.save();
      if (config.shadowIntensity !== 'none') {
        ctx.shadowColor = withAlpha(replyTint, 0.4);
        ctx.shadowBlur = 30 * u;
        ctx.shadowOffsetY = 12 * u;
      }
      fillRoundedRect(ctx, replyX, replyY, replyW, replyH, bubbleRadius, grad);
      ctx.restore();

      // tail bottom-right
      ctx.beginPath();
      ctx.moveTo(replyX + replyW - 26 * u, replyY + replyH - 2 * u);
      ctx.quadraticCurveTo(replyX + replyW + 10 * u, replyY + replyH + 12 * u, replyX + replyW + 6 * u, replyY + replyH + 20 * u);
      ctx.quadraticCurveTo(replyX + replyW - 12 * u, replyY + replyH + 6 * u, replyX + replyW - 6 * u, replyY + replyH - 2 * u);
      ctx.closePath();
      ctx.fillStyle = replyTint;
      ctx.fill();

      if (!partHidden(config, 'replyText')) {
        setFont(ctx, 'sans', 22 * u * replyScale, 600);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = partColor(config, 'replyText', '#ffffff');
        ctx.fillText(replyText, replyX + 25 * u, replyY + replyH / 2 + 1 * u, replyW - 50 * u);
      }

      // small seen ticks
      const seenP = clamp((p - 0.8) / 0.1);
      if (seenP > 0 && !partHidden(config, 'seen')) {
        ctx.save();
        ctx.globalAlpha *= seenP;
        setFont(ctx, 'sans', 12 * u * partScale(config, 'seen'), 500);
        ctx.fillStyle = partColor(config, 'seen', withAlpha(config.subTextColor, 0.9));
        ctx.fillText(
          partText(config, 'seen', 'Seen just now'),
          replyX + replyW - 100 * u,
          replyY + replyH + 24 * u
        );
        ctx.restore();
      }

      ctx.restore();
    }
  }
}
