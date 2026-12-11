// ============================================================================
// Template: Subscribe / Follow card  (YouTube · Instagram · Combo)
// ============================================================================

import type { FrameArgs, TemplateVariant } from '../../types';
import { clamp, easeInCubic, easeOutBack, easeOutCubic, win } from '../../lib/math';
import { partColor, partHidden, partScale } from '../parts';
import {
  drawAvatar,
  drawCursor,
  drawIcon,
  drawVerifiedBadge,
  fillRoundedRect,
  roundedRectPath,
  setFont,
  shineSweep,
  withAlpha
} from '../primitives';

export function renderSubscribeCard({
  ctx,
  width,
  height,
  time,
  duration,
  config,
  avatar,
  bgMode
}: FrameArgs) {
  const variant = (config.template.split('-')[1] || 'youtube') as TemplateVariant;
  const isYouTube = variant === 'youtube';
  const isInstagram = variant === 'instagram';
  const isCombo = variant === 'combo';

  const s = width / 1280;
  const userScale = config.cardScale || 1;
  const scaleFactor = s * userScale;

  const p = clamp(time / duration);
  const rawEnter = win(p, 0.03, 0.22);
  const exitP = easeInCubic(win(p, 0.84, 0.98));
  const enterP =
    config.animationStyle === 'springBounce' ? easeOutBack(rawEnter, 2.15) : easeOutBack(rawEnter, 1.3);

  if (rawEnter <= 0.001 || exitP >= 0.999) return;

  // Card geometry
  const cardW = (isCombo ? 800 : 770) * scaleFactor;
  const cardH = 148 * scaleFactor;
  const centerX = width / 2;
  const centerY = height / 2;

  let offsetX = 0;
  let offsetY = 0;
  let animScale = 1;

  if (config.animationStyle === 'popScale') {
    animScale = 0.52 + 0.48 * enterP - 0.35 * exitP;
  } else if (config.animationStyle === 'slideLeft') {
    offsetX = -(1 - enterP) * 170 * scaleFactor - exitP * 150 * scaleFactor;
    animScale = 0.95 + 0.05 * enterP - 0.04 * exitP;
  } else if (config.animationStyle === 'springBounce') {
    offsetY = (1 - enterP) * 88 * scaleFactor + exitP * 70 * scaleFactor;
    animScale = 0.76 + 0.24 * enterP - 0.12 * exitP;
  } else {
    offsetY = (1 - enterP) * 80 * scaleFactor + exitP * 70 * scaleFactor;
    animScale = 0.88 + 0.12 * enterP - 0.08 * exitP;
  }

  // Gentle idle float during the hold
  offsetY += Math.sin(win(p, 0.26, 0.82) * Math.PI * 2) * 2.4 * scaleFactor;

  const dark = config.cardTheme === 'dark' || isYouTube;

  // Timeline for interaction
  const cursorEnterP = easeOutCubic(win(p, 0.22, 0.42));
  const clickDownP = win(p, 0.43, 0.47);
  const clickUpP = win(p, 0.47, 0.52);
  const cursorExitP = easeInCubic(win(p, 0.7, 0.84));
  const isClicked = p >= 0.47;

  const clickSquish = clickDownP > 0 && clickUpP < 1 ? Math.sin((clickDownP * 0.5 + clickUpP * 0.5) * Math.PI) : 0;
  const rippleP = win(p, 0.47, 0.66);
  const bellRingP = win(p, 0.49, 0.8);
  const bellAngle = bellRingP > 0 && bellRingP < 1 ? Math.sin(bellRingP * Math.PI * 7) * (1 - bellRingP) * 0.4 : 0;

  ctx.save();
  ctx.globalAlpha = clamp(rawEnter * 3.6, 0, 1) * (1 - exitP);
  ctx.translate(centerX + offsetX, centerY + offsetY);
  ctx.scale(animScale, animScale);

  const left = -cardW / 2;
  const top = -cardH / 2;
  const radius = Math.min(config.borderRadius * scaleFactor, cardH / 2);

  // Card shadow + background
  ctx.save();
  if (config.shadowIntensity === 'soft') {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 28 * scaleFactor;
    ctx.shadowOffsetY = 12 * scaleFactor;
  } else if (config.shadowIntensity === 'deep') {
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 48 * scaleFactor;
    ctx.shadowOffsetY = 20 * scaleFactor;
  }
  fillRoundedRect(ctx, left, top, cardW, cardH, radius, config.cardBg);
  ctx.restore();

  // Clip content to the rounded card
  ctx.save();
  roundedRectPath(ctx, left, top, cardW, cardH, radius);
  ctx.clip();

  // Ambient glow behind the CTA
  if (dark) {
    const glowX = left + cardW * 0.68;
    const glow = ctx.createRadialGradient(glowX, 0, 8 * scaleFactor, glowX, 0, 250 * scaleFactor);
    glow.addColorStop(0, withAlpha(config.accentColor, 0.24));
    glow.addColorStop(1, withAlpha(config.accentColor, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(left, top, cardW, cardH);
  }

  // Top sheen
  const sheen = ctx.createLinearGradient(left, top, left, top + cardH * 0.55);
  sheen.addColorStop(0, dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.55)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(left, top, cardW, cardH * 0.55);

  // Card outline
  if (config.showCardBorder !== false) {
    roundedRectPath(ctx, left + 0.5, top + 0.5, cardW - 1, cardH - 1, radius);
    ctx.lineWidth = 1.5 * scaleFactor;
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.09)';
    ctx.stroke();
  }

  // Avatar + Instagram story ring
  const avatarR = 46 * scaleFactor * partScale(config, 'avatar');
  const avatarVisible = !partHidden(config, 'avatar');
  const avatarCx = left + 34 * scaleFactor + avatarR;
  const avatarCy = 0;

  if (avatarVisible && (isInstagram || isCombo)) {
    const ringR = avatarR + 6 * scaleFactor;
    const ringGrad = ctx.createLinearGradient(avatarCx - ringR, -ringR, avatarCx + ringR, ringR);
    ringGrad.addColorStop(0, '#feda75');
    ringGrad.addColorStop(0.25, '#fa7e1e');
    ringGrad.addColorStop(0.5, '#d62976');
    ringGrad.addColorStop(0.75, '#962fbf');
    ringGrad.addColorStop(1, '#4f5bd5');
    ctx.save();
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 4 * scaleFactor;
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (avatarVisible) {
    drawAvatar(ctx, avatarCx, avatarCy, avatarR, avatar, {
      variant: isInstagram || isCombo ? 'instagram' : 'youtube',
      initial: config.primaryText,
      zoom: config.avatarZoom
    });
  }

  // Text
  const handlePart =
    config.showHandle !== false && config.handleText.trim().length > 0 ? config.handleText.trim() : '';
  const subPart =
    config.showSubtitle !== false && config.secondaryText.trim().length > 0
      ? config.secondaryText.trim()
      : '';
  const combinedSubtitle = [handlePart, subPart].filter(Boolean).join('  •  ');
  const hasSubtitle = combinedSubtitle.length > 0;

  const textStartX = avatarVisible
    ? avatarCx + avatarR + 24 * scaleFactor
    : left + 34 * scaleFactor;
  const basePrimarySize = config.fontStyle === 'serif' ? 36 : 32;
  const primarySize =
    (hasSubtitle ? basePrimarySize : basePrimarySize + 3) *
    scaleFactor *
    partScale(config, 'name');
  const secondarySize = 20 * scaleFactor * partScale(config, 'subtitle');
  const primaryY = hasSubtitle ? -16 * scaleFactor : 1 * scaleFactor;
  const secondaryY = 21 * scaleFactor;

  const hasBell = Boolean(config.showBell);
  const btnScale = partScale(config, 'button');
  const showButton = !partHidden(config, 'button');
  const btnW = (hasBell ? 190 : 208) * scaleFactor * btnScale;
  const btnH = 66 * scaleFactor * btnScale;
  const btnRightMargin = (hasBell ? 88 : 32) * scaleFactor;
  const btnX = left + cardW - btnRightMargin - btnW;
  const btnCenterX = btnX + btnW / 2;
  const maxTextWidth = btnX - textStartX - 18 * scaleFactor;

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const showName = !partHidden(config, 'name');
  const title = config.primaryText;
  let titleWidth = 0;

  if (showName) {
    ctx.fillStyle = partColor(config, 'name', config.textColor);
    let size = primarySize;
    setFont(ctx, config.fontStyle, size, 700, config.fontStyle === 'serif');
    while (ctx.measureText(title).width > maxTextWidth && size > 12 * scaleFactor) {
      size *= 0.96;
      setFont(ctx, config.fontStyle, size, 700, config.fontStyle === 'serif');
    }
    titleWidth = Math.min(ctx.measureText(title).width, maxTextWidth);
    ctx.fillText(title, textStartX, primaryY, maxTextWidth);

    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        textStartX + titleWidth + 16 * scaleFactor,
        primaryY,
        11.5 * scaleFactor * partScale(config, 'badge'),
        isYouTube ? 'youtube' : 'instagram',
        isYouTube ? '#a1a1aa' : '#3b82f6',
        isYouTube ? '#18181b' : '#ffffff'
      );
    }
  }

  if (hasSubtitle && !partHidden(config, 'subtitle')) {
    ctx.fillStyle = partColor(config, 'subtitle', config.subTextColor);
    setFont(ctx, 'sans', secondarySize, 500);
    ctx.fillText(combinedSubtitle, textStartX, secondaryY, maxTextWidth);
  }
  ctx.restore();

  if (showButton) {
    // CTA button
    const btnPressScale = 1 - clickSquish * 0.08;
    ctx.save();
    ctx.translate(btnCenterX, 0);
    ctx.scale(btnPressScale, btnPressScale);

    const accent = partColor(config, 'button', config.accentColor);
    const btnBg = isYouTube ? accent : isClicked ? config.clickedBtnBg : accent;
    const btnText = partColor(
      config,
      'buttonLabel',
      isYouTube ? '#ffffff' : isClicked ? config.clickedBtnText : '#ffffff'
    );

    if (isClicked && !isYouTube) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = 6 * scaleFactor;
      fillRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2, btnBg);
      ctx.restore();
      roundedRectPath(ctx, -btnW / 2 + 0.5, -btnH / 2 + 0.5, btnW - 1, btnH - 1, btnH / 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1.2 * scaleFactor;
      ctx.stroke();
    } else {
      ctx.save();
      ctx.shadowColor = withAlpha(accent, 0.45);
      ctx.shadowBlur = 18 * scaleFactor;
      ctx.shadowOffsetY = 4 * scaleFactor;
      fillRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2, btnBg);
      ctx.restore();
    }

    // Press ripple
    if (rippleP > 0 && rippleP < 1) {
      ctx.save();
      roundedRectPath(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
      ctx.clip();
      ctx.beginPath();
      ctx.arc(0, 0, rippleP * btnW * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${(1 - rippleP) * 0.4})`;
      ctx.fill();
      ctx.restore();
    }

    // Button label
    const label = isClicked ? config.ctaClicked : config.ctaInitial;
    const btnFontSize = 23 * scaleFactor * partScale(config, 'buttonLabel');
    setFont(ctx, 'sans', btnFontSize, 700);
    ctx.fillStyle = btnText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let labelX = 0;
    if (isClicked) {
      const labelW = ctx.measureText(label).width;
      const checkSize = 17 * scaleFactor * partScale(config, 'buttonLabel');
      labelX = labelW * 0.04;
      ctx.fillStyle = btnText;
      drawIcon(ctx, 'check', labelX - labelW / 2 - checkSize * 0.7, 1 * scaleFactor, checkSize, {
        color: btnText,
        lineWidth: 2.6
      });
    }
    ctx.fillStyle = btnText;
    setFont(ctx, 'sans', btnFontSize, 700);
    ctx.fillText(label, labelX, 1 * scaleFactor);
    ctx.restore();
  }

  // Notification bell
  if (hasBell) {
    ctx.save();
    ctx.translate(left + cardW - 46 * scaleFactor, 0);
    ctx.rotate(bellAngle);
    drawIcon(ctx, 'bell', 0, 0, 38 * scaleFactor * partScale(config, 'bell'), {
      color: partColor(
        config,
        'bell',
        isClicked ? config.textColor : config.subTextColor
      ),
      filled: isClicked,
      lineWidth: 1.9
    });
    ctx.restore();
  }

  // Light sweep across the card
  shineSweep(ctx, left, top, cardW, cardH, radius, win(p, 0.55, 0.72), dark ? 0.1 : 0.24);

  ctx.restore(); // end card clip

  // Animated cursor
  if (showButton && config.showCursor && cursorEnterP > 0 && cursorExitP < 1) {
    const startX = btnCenterX + 100 * scaleFactor;
    const startY = cardH / 2 + 70 * scaleFactor;
    const targetX = btnCenterX + 10 * scaleFactor;
    const targetY = 8 * scaleFactor;
    const exitX = targetX + 74 * scaleFactor;
    const exitY = targetY + 92 * scaleFactor;

    let curX = startX + (targetX - startX) * cursorEnterP;
    let curY = startY + (targetY - startY) * cursorEnterP;
    if (cursorExitP > 0) {
      curX += (exitX - targetX) * cursorExitP;
      curY += (exitY - targetY) * cursorExitP;
    }

    ctx.save();
    ctx.globalAlpha *= clamp(cursorEnterP * 2, 0, 1) * (1 - cursorExitP);
    drawCursor(ctx, curX, curY, 1.15 * scaleFactor * partScale(config, 'cursor'), clickSquish);
    ctx.restore();
  }

  ctx.restore();
}
