// ============================================================================
// Template: Social action bar  (Like · Comment · Share · Save)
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
  drawCursor,
  drawIcon,
  fillRoundedRect,
  fitFont,
  radialGlow,
  roundedRectPath,
  setFont,
  shineSweep,
  withAlpha
} from '../primitives';

const ICONS = [
  { id: 'like', name: 'heart' as const, label: 'Like' },
  { id: 'comment', name: 'comment' as const, label: 'Comment' },
  { id: 'share', name: 'send' as const, label: 'Share' },
  { id: 'save', name: 'bookmark' as const, label: 'Save' }
];

export function renderSocialActions({
  ctx,
  width,
  height,
  time,
  duration,
  config,
  avatar
}: FrameArgs) {
  const s = width / 1280;
  const cx = width / 2;
  const cy = height / 2;
  const p = clamp(time / duration);
  const dark = config.cardTheme === 'dark';

  const enterP = easeOutBack(win(p, 0.04, 0.22), 1.5);
  const exitP = easeInCubic(win(p, 0.86, 0.99));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  const cardW = 820 * s * config.cardScale;
  const cardH = 300 * s * config.cardScale;
  const radius = Math.min(config.borderRadius * 1.6 * s, cardH / 2);

  // Easing windows
  const clickP = win(p, 0.46, 0.5);
  const releaseP = win(p, 0.5, 0.54);
  const squish = clickP > 0 && releaseP < 1 ? Math.sin((clickP * 0.5 + releaseP * 0.5) * Math.PI) : 0;
  const isLiked = p >= 0.5;

  const lift = (1 - Math.min(enterP, 1)) * 70 * s + exitP * 60 * s;
  const scale = 0.94 + 0.06 * Math.min(enterP, 1) - 0.05 * exitP;

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2.2, 0, 1) * (1 - exitP);
  ctx.translate(cx, cy + lift);
  ctx.scale(scale, scale * (1 - exitP * 0.04));

  // Soft accent halo behind card
  radialGlow(ctx, 0, 0, 520 * s, config.accentColor, dark ? 0.18 : 0.12);

  // Card
  ctx.save();
  if (config.shadowIntensity === 'deep') {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 60 * s;
    ctx.shadowOffsetY = 24 * s;
  } else if (config.shadowIntensity === 'soft') {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 34 * s;
    ctx.shadowOffsetY = 14 * s;
  }
  fillRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, config.cardBg);
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.clip();

  const sheen = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  sheen.addColorStop(0, dark ? 'rgba(255,255,255,0.065)' : 'rgba(255,255,255,0.6)');
  sheen.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  if (config.showCardBorder !== false) {
    roundedRectPath(ctx, -cardW / 2 + 0.5, -cardH / 2 + 0.5, cardW - 1, cardH - 1, radius);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();
  }

  // Headline
  if (!partHidden(config, 'headline')) {
    const headlineScale = partScale(config, 'headline');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = partColor(config, 'headline', config.subTextColor);
    const headline = config.primaryText.toUpperCase();
    const headlineSize = fitFont(ctx, headline, 'sans', 700, 20 * s * headlineScale, cardW - 140 * s);
    setFont(ctx, 'sans', headlineSize, 700);
    const headlineWidth = ctx.measureText(headline).width;
    ctx.fillText(headline, 0, -cardH / 2 + 52 * s, cardW - 100 * s);

    // tiny accent rules around the headline
    const ruleY = -cardH / 2 + 52 * s;
    ctx.strokeStyle = withAlpha(partColor(config, 'headline', config.accentColor), 0.6);
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-headlineWidth / 2 - 34 * s, ruleY);
    ctx.lineTo(-headlineWidth / 2 - 14 * s, ruleY);
    ctx.moveTo(headlineWidth / 2 + 14 * s, ruleY);
    ctx.lineTo(headlineWidth / 2 + 34 * s, ruleY);
    ctx.stroke();
  }

  // Notification bell (optional) in the top-right corner
  if (config.showBell) {
    const ringP = win(p, 0.3, 0.55);
    const angle = ringP > 0 && ringP < 1 ? Math.sin(ringP * Math.PI * 6) * (1 - ringP) * 0.35 : 0;
    ctx.save();
    ctx.translate(cardW / 2 - 46 * s, -cardH / 2 + 46 * s);
    ctx.rotate(angle);
    drawIcon(ctx, 'bell', 0, 0, 24 * s * partScale(config, 'bell'), {
      color: partColor(config, 'bell', config.subTextColor),
      lineWidth: 1.8
    });
    ctx.restore();
  }

  // Action buttons
  const iconY = -6 * s;
  const spacing = 176 * s;
  const buttonR = 58 * s;

  ICONS.forEach((icon, i) => {
    const partId = icon.id;
    if (partHidden(config, partId)) return;

    const x = (i - 1.5) * spacing;
    const start = 0.12 + i * 0.055;
    const popP = easeOutBack(win(p, start, start + 0.2), 2.2);
    if (popP <= 0) return;

    // Secondary idle bounce for the non-liked icons
    const bounceP = win(p, 0.58 + i * 0.05, 0.72 + i * 0.05);
    const bounce = bounceP > 0 && bounceP < 1 ? Math.sin(bounceP * Math.PI) * 0.06 : 0;

    const isHeart = i === 0;
    const press = isHeart ? 1 - squish * 0.14 : 1;
    const buttonScale = popP * press * (1 + bounce);
    const partSize = partScale(config, partId);
    const partAccent = partColor(config, 'like', config.accentColor);

    ctx.save();
    ctx.translate(x, iconY);
    ctx.scale(buttonScale, buttonScale);

    // Button disc
    const discBg = isHeart && isLiked ? withAlpha(partAccent, 0.14) : dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)';
    ctx.fillStyle = discBg;
    ctx.beginPath();
    ctx.arc(0, 0, buttonR, 0, Math.PI * 2);
    ctx.fill();

    // Ring
    ctx.strokeStyle = isHeart && isLiked ? withAlpha(partAccent, 0.7) : dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, 0, buttonR, 0, Math.PI * 2);
    ctx.stroke();

    // Icon
    drawIcon(ctx, icon.name, 0, isHeart ? 1 * s : 0, 44 * s * partSize, {
      color: partColor(config, partId, isHeart && isLiked ? partAccent : config.textColor),
      filled: isHeart && isLiked,
      lineWidth: 1.9
    });

    // Like click ripple
    if (isHeart && isLiked) {
      const ripple = win(p, 0.5, 0.72);
      if (ripple > 0 && ripple < 1) {
        ctx.strokeStyle = withAlpha(partAccent, (1 - ripple) * 0.7);
        ctx.lineWidth = 2.5 * s;
        ctx.beginPath();
        ctx.arc(0, 0, buttonR * (1 + ripple * 0.55), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Label
    const labelAlpha = clamp((popP - 0.3) * 2, 0, 1);
    ctx.save();
    ctx.globalAlpha *= labelAlpha;
    ctx.fillStyle = partColor(
      config,
      partId,
      isHeart && isLiked ? config.textColor : config.subTextColor
    );
    setFont(ctx, 'sans', 13 * s * partSize, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTracked(
      ctx,
      partText(config, partId, icon.label.toUpperCase()),
      x,
      iconY + buttonR + 34 * s,
      2.2 * s
    );
    ctx.restore();
  });

  // "+1" floating above the heart
  if (isLiked && !partHidden(config, 'like')) {
    const floatP = win(p, 0.5, 0.8);
    ctx.save();
    ctx.globalAlpha *= Math.sin(Math.min(floatP, 1) * Math.PI) * 0.95;
    ctx.fillStyle = partColor(config, 'like', config.accentColor);
    setFont(ctx, 'sans', 20 * s, 800);
    ctx.textAlign = 'center';
    ctx.fillText('+1', -1.5 * spacing, iconY - 66 * s - floatP * 30 * s);
    ctx.restore();
  }

  // Click particles
  const burstP = win(p, 0.48, 0.86);
  if (burstP > 0 && burstP < 1 && config.particleDensity > 0 && !partHidden(config, 'particles')) {
    const rng = mulberry32(7331);
    const count = Math.round(14 * config.particleDensity);
    for (let i = 0; i < count; i++) {
      const angle = randBetween(rng, -Math.PI * 0.95, -Math.PI * 0.05);
      const dist = randBetween(rng, 40, 130) * s;
      const delay = randBetween(rng, 0, 0.12);
      const life = clamp((burstP - delay) / (1 - delay));
      if (life <= 0) continue;
      const size = randBetween(rng, 5, 11) * s;
      const px = -1.5 * spacing + Math.cos(angle) * dist * life;
      const py = iconY + Math.sin(angle) * dist * life + life * life * 30 * s;
      ctx.save();
      ctx.globalAlpha *= (1 - life) * 0.9;
      ctx.fillStyle =
        i % 3 === 0 ? config.secondaryAccent : partColor(config, 'particles', config.accentColor);
      ctx.beginPath();
      ctx.arc(px, py, size * (1 - life * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore(); // card clip

  // Footer: avatar + handle + followers
  const footerY = cardH / 2 + 58 * s;
  const footerParts = [config.showHandle ? config.handleText : '', config.showSubtitle ? config.secondaryText : ''].filter(
    (t) => t && t.trim().length > 0
  );
  if (footerParts.length > 0 && !partHidden(config, 'footer')) {
    const footerText = footerParts.join('   •   ');
    const footerScale = partScale(config, 'footer');
    setFont(ctx, 'sans', 19 * s * footerScale, 500);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(footerText).width;
    const avatarR = 17 * s;
    const totalW = avatarR * 2 + 14 * s + textW;
    const startX = -totalW / 2;
    drawAvatar(ctx, startX + avatarR, footerY, avatarR, avatar, {
      colors: [config.accentColor, config.secondaryAccent],
      initial: config.primaryText,
      zoom: config.avatarZoom
    });
    ctx.fillStyle = partColor(config, 'footer', config.subTextColor);
    setFont(ctx, 'sans', 19 * s * footerScale, 500);
    ctx.fillText(footerText, startX + avatarR * 2 + 14 * s, footerY + 1 * s);
  }

  shineSweep(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius, win(p, 0.56, 0.74), dark ? 0.09 : 0.22);

  ctx.restore();

  // Cursor
  const cursorIn = easeOutCubic(win(p, 0.32, 0.46));
  const cursorOut = easeInCubic(win(p, 0.6, 0.76));
  if (config.showCursor && cursorIn > 0 && cursorOut < 1) {
    const heartX = -1.5 * spacing;
    const startX = heartX + 150 * s;
    const startY = iconY + 190 * s;
    let x = startX + (heartX + 4 * s - startX) * cursorIn;
    let y = startY + (iconY + 2 * s - startY) * cursorIn;
    x += 90 * s * cursorOut;
    y += 110 * s * cursorOut;
    ctx.save();
    ctx.globalAlpha *= clamp(cursorIn * 2, 0, 1) * (1 - cursorOut);
    drawCursor(ctx, x, y, 1.05 * s * partScale(config, 'cursor'), squish);
    ctx.restore();
  }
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
