import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Sun,
  Moon,
  Upload,
  Sparkles,
  Volume2,
  VolumeX,
  Bell,
  BadgeCheck,
  MousePointer2,
  Sliders,
  Layers,
  Check,
  Image as ImageIcon,
  Film,
  Eye,
  Palette,
  RefreshCw,
  Youtube,
  Instagram,
  Type,
  Maximize2,
  Move
} from 'lucide-react';

// ============================================================================
// 1. DETERMINISTIC EASING & SPRING MATH HELPERS
// ============================================================================
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInCubic = (t) => Math.pow(clamp(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const easeOutBack = (t, s = 1.45) => {
  const x = clamp(t);
  return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
};

const getWindowProgress = (time, start, end) => {
  if (time <= start) return 0;
  if (time >= end) return 1;
  return (time - start) / (end - start);
};

// ============================================================================
// 2. WEB AUDIO API SOUND EFFECTS SYNTHESIZER (NO EXTERNAL FILES NEEDED)
// ============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPop() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playBell() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [1318.5, 2637.0]; // E6 & E7 bright bell harmonics
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.16 : 0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }
}

const soundEngine = new SoundEngine();

// ============================================================================
// 3. TEMPLATE PRESETS & DEFAULT CONFIGURATIONS
// ============================================================================
const TEMPLATE_DEFAULTS = {
  youtube: {
    id: 'youtube',
    label: 'YouTube Subscribe',
    primaryText: 'Your Name Here',
    handleText: '@yourhandle',
    showHandle: true,
    secondaryText: '1.80k Subscribers',
    showSubtitle: true,
    ctaInitial: 'Subscribe',
    ctaClicked: 'Subscribed',
    cardTheme: 'dark',
    cardBg: '#09090b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#ef4444',
    clickedBtnBg: '#27272a',
    clickedBtnText: '#e4e4e7',
    borderRadius: 28,
    shadowIntensity: 'soft', // 'none' | 'soft' | 'deep'
    showCardBorder: true,
    showCursor: true,
    showBell: true,
    showVerified: false,
    fontStyle: 'sans', // 'sans' | 'serif' | 'geometric'
    animationStyle: 'slideUp', // 'slideUp' | 'popScale' | 'slideLeft' | 'springBounce'
    cardScale: 1,
    cursorStyle: 'pointer'
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram Follow',
    primaryText: 'Instagram',
    handleText: '@mayarinaudo',
    showHandle: true,
    secondaryText: '24.5k Followers',
    showSubtitle: false,
    ctaInitial: 'Follow',
    ctaClicked: 'Following',
    cardTheme: 'light',
    cardBg: '#ffffff',
    textColor: '#18181b',
    subTextColor: '#3f3f46',
    accentColor: '#3b82f6',
    clickedBtnBg: '#f4f4f5',
    clickedBtnText: '#18181b',
    borderRadius: 28,
    shadowIntensity: 'soft',
    showCardBorder: true,
    showCursor: true,
    showBell: false,
    showVerified: false,
    fontStyle: 'serif',
    animationStyle: 'slideUp',
    cardScale: 1,
    cursorStyle: 'arrow'
  },
  combo: {
    id: 'combo',
    label: 'YT + IG Combo Badge',
    primaryText: 'Alex Rivera',
    handleText: '@alexrivera',
    showHandle: true,
    secondaryText: 'Subscribe & Follow',
    showSubtitle: true,
    ctaInitial: 'Follow & Sub',
    ctaClicked: 'Connected',
    cardTheme: 'dark',
    cardBg: '#111116',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#e11d48',
    clickedBtnBg: '#27272a',
    clickedBtnText: '#ffffff',
    borderRadius: 32,
    shadowIntensity: 'soft',
    showCardBorder: true,
    showCursor: true,
    showBell: true,
    showVerified: true,
    fontStyle: 'sans',
    animationStyle: 'springBounce',
    cardScale: 1,
    cursorStyle: 'pointer'
  }
};

// ============================================================================
// 4. CANVAS DRAWING PRIMITIVES & DETERMINISTIC MOTION GRAPHICS RENDERER
// ============================================================================
function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDefaultAvatar(ctx, cx, cy, radius, variant = 'youtube') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (variant === 'instagram') {
    // Warm portrait-inspired artistic avatar
    const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#ec4899');
    grad.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.14, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + radius * 0.82, radius * 0.58, Math.PI, 0);
    ctx.fill();
  } else {
    // Classic clean blue creator silhouette matching reference
    ctx.fillStyle = '#7da2e8';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = '#3566c9';
    // Head
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.16, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    // Shoulders
    ctx.beginPath();
    ctx.arc(cx, cy + radius * 0.86, radius * 0.62, Math.PI, 0);
    ctx.fill();
  }

  ctx.restore();
}

function drawBellIcon(ctx, cx, cy, size, color, ringAngle = 0, isActive = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ringAngle);

  const s = size / 24;
  ctx.scale(s, s);
  ctx.translate(-12, -12);

  ctx.strokeStyle = color;
  ctx.fillStyle = isActive ? color : 'transparent';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Bell body
  ctx.beginPath();
  ctx.moveTo(18, 8);
  ctx.arc(12, 8, 6, 0, Math.PI, true);
  ctx.bezierCurveTo(6, 15, 3, 17, 3, 17);
  ctx.lineTo(21, 17);
  ctx.bezierCurveTo(21, 17, 18, 15, 18, 8);
  ctx.stroke();
  if (isActive) {
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Bell clapper
  ctx.beginPath();
  ctx.moveTo(10.3, 21);
  ctx.arc(12, 21, 1.8, Math.PI, 0, true);
  ctx.stroke();

  ctx.restore();
}

function drawVerifiedBadge(ctx, cx, cy, radius, variant = 'instagram') {
  ctx.save();
  ctx.translate(cx, cy);

  if (variant === 'youtube') {
    // Sleek circular YouTube-style verified badge
    ctx.fillStyle = '#a1a1aa';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = Math.max(1.8, radius * 0.24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.38, 0.5);
    ctx.lineTo(-radius * 0.1, radius * 0.32);
    ctx.lineTo(radius * 0.4, -radius * 0.28);
    ctx.stroke();
  } else {
    // Classic blue scalloped Instagram-style verified badge
    ctx.fillStyle = '#3b82f6';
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

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.8, radius * 0.22);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.36, 0);
    ctx.lineTo(-radius * 0.1, radius * 0.28);
    ctx.lineTo(radius * 0.4, -radius * 0.26);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCursorIcon(ctx, x, y, scale = 1, clickSquish = 0) {
  ctx.save();
  ctx.translate(x, y);
  const s = scale * (1 - clickSquish * 0.16);
  ctx.scale(s, s);

  // Subtle drop shadow under cursor
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 4;

  // Classic crisp arrow cursor with white border & black interior (like reference)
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

/**
 * Pure deterministic render function called at 60 FPS both for Live Preview and Video Export.
 */
function renderMotionGraphicFrame(ctx, width, height, currentTime, duration, config, avatarImage, bgMode) {
  ctx.clearRect(0, 0, width, height);

  // 1. Background Fill (Transparent when bgMode === 'transparent')
  if (bgMode === 'green') {
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(0, 0, width, height);
  } else if (bgMode === 'magenta') {
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(0, 0, width, height);
  } else if (bgMode === 'dark') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);
  }

  // Timeline Phases (normalized to 4.0s default duration)
  const tNorm = clamp(currentTime / duration, 0, 1);
  const rawEnter = getWindowProgress(tNorm, 0.03, 0.22);
  const exitP = easeInCubic(getWindowProgress(tNorm, 0.84, 0.98));

  const enterP =
    config.animationStyle === 'springBounce'
      ? easeOutBack(rawEnter, 2.15)
      : easeOutBack(rawEnter, 1.25);

  if (rawEnter <= 0.001 || exitP >= 0.999) return;

  // Cursor & Click Timeline
  const cursorEnterP = easeOutCubic(getWindowProgress(tNorm, 0.22, 0.42));
  const clickDownP = getWindowProgress(tNorm, 0.43, 0.47);
  const clickUpP = getWindowProgress(tNorm, 0.47, 0.52);
  const cursorExitP = easeInCubic(getWindowProgress(tNorm, 0.68, 0.82));

  const isClicked = tNorm >= 0.47;
  const clickSquish =
    clickDownP > 0 && clickUpP < 1
      ? Math.sin((clickDownP * 0.5 + clickUpP * 0.5) * Math.PI)
      : 0;

  // Ripple wave on click
  const rippleP = getWindowProgress(tNorm, 0.47, 0.66);

  // Bell ring oscillation after click
  const bellRingP = getWindowProgress(tNorm, 0.49, 0.78);
  const bellAngle =
    bellRingP > 0 && bellRingP < 1
      ? Math.sin(bellRingP * Math.PI * 7) * (1 - bellRingP) * 0.38
      : 0;

  // Card Dimensions (scaled nicely to canvas size + user cardScale option)
  const userScale = config.cardScale || 1;
  const scaleFactor = (width / 1280) * userScale;
  const cardW = (config.id === 'combo' ? 790 : 750) * scaleFactor;
  const cardH = 142 * scaleFactor;
  const centerX = width / 2;
  const centerY = height / 2;

  // Entrance / Exit Transforms by Animation Style
  let offsetX = 0;
  let offsetY = 0;
  let animScale = 1;

  if (config.animationStyle === 'popScale') {
    animScale = 0.52 + 0.48 * enterP - 0.35 * exitP;
  } else if (config.animationStyle === 'slideLeft') {
    offsetX = -(1 - enterP) * 160 * scaleFactor - exitP * 140 * scaleFactor;
    animScale = 0.95 + 0.05 * enterP - 0.04 * exitP;
  } else if (config.animationStyle === 'springBounce') {
    offsetY = (1 - enterP) * 85 * scaleFactor + exitP * 65 * scaleFactor;
    animScale = 0.76 + 0.24 * enterP - 0.12 * exitP;
  } else {
    // Default 'slideUp'
    offsetY = (1 - enterP) * 75 * scaleFactor + exitP * 65 * scaleFactor;
    animScale = 0.88 + 0.12 * enterP - 0.08 * exitP;
  }

  ctx.save();
  ctx.globalAlpha = clamp(rawEnter * 3.5, 0, 1) * (1 - exitP);
  ctx.translate(centerX + offsetX, centerY + offsetY);
  ctx.scale(animScale, animScale);

  const left = -cardW / 2;
  const top = -cardH / 2;
  const radius = Math.min(config.borderRadius * scaleFactor, cardH / 2);

  // 2. Card Shadow & Container Background
  ctx.save();
  if (config.shadowIntensity === 'soft') {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 26 * scaleFactor;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 11 * scaleFactor;
  } else if (config.shadowIntensity === 'deep') {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 44 * scaleFactor;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 18 * scaleFactor;
  }

  drawRoundedRect(ctx, left, top, cardW, cardH, radius);
  ctx.fillStyle = config.cardBg;
  ctx.fill();
  ctx.restore();

  // Clip inner glow & content to rounded card
  ctx.save();
  drawRoundedRect(ctx, left, top, cardW, cardH, radius);
  ctx.clip();

  // Subtle ambient radial glow behind button (matches YouTube dark card look)
  if (config.cardTheme === 'dark' || config.id === 'youtube') {
    const glowX = left + cardW * 0.66;
    const glowGrad = ctx.createRadialGradient(
      glowX,
      0,
      10 * scaleFactor,
      glowX,
      0,
      230 * scaleFactor
    );
    glowGrad.addColorStop(0, `${config.accentColor}38`);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(left, top, cardW, cardH);
  }

  // Subtle card border for crisp contrast on any video background
  if (config.showCardBorder !== false) {
    drawRoundedRect(ctx, left + 0.5, top + 0.5, cardW - 1, cardH - 1, radius);
    ctx.lineWidth = 1.5 * scaleFactor;
    ctx.strokeStyle =
      config.cardTheme === 'dark'
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(0, 0, 0, 0.09)';
    ctx.stroke();
  }

  // 3. Avatar Section (Left Circular Profile Image + Optional IG Gradient Ring)
  const avatarR = 45 * scaleFactor;
  const avatarCx = left + 30 * scaleFactor + avatarR;
  const avatarCy = 0;

  if (config.id === 'instagram' || config.id === 'combo') {
    // Rotating Instagram Gradient Story Ring
    const ringR = avatarR + 5.5 * scaleFactor;
    ctx.save();
    ctx.translate(avatarCx, avatarCy);
    ctx.rotate(tNorm * Math.PI * 1.5);
    const ringGrad = ctx.createLinearGradient(-ringR, -ringR, ringR, ringR);
    ringGrad.addColorStop(0, '#feda75');
    ringGrad.addColorStop(0.25, '#fa7e1e');
    ringGrad.addColorStop(0.5, '#d62976');
    ringGrad.addColorStop(0.75, '#962fbf');
    ringGrad.addColorStop(1, '#4f5bd5');
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 3.5 * scaleFactor;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (avatarImage) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
    ctx.clip();

    const zoom = config.avatarZoom || 1;
    const imgAspect = avatarImage.width / avatarImage.height;
    let drawW = avatarR * 2 * zoom;
    let drawH = avatarR * 2 * zoom;
    if (imgAspect > 1) {
      drawW = drawH * imgAspect;
    } else {
      drawH = drawW / imgAspect;
    }
    ctx.drawImage(
      avatarImage,
      avatarCx - drawW / 2,
      avatarCy - drawH / 2,
      drawW,
      drawH
    );
    ctx.restore();
  } else {
    drawDefaultAvatar(ctx, avatarCx, avatarCy, avatarR, config.id);
  }

  // 4. Text Section (Primary Name + Optional @Handle & Subscribers/Followers)
  const handlePart =
    config.showHandle !== false &&
    config.handleText &&
    config.handleText.trim().length > 0
      ? config.handleText.trim()
      : '';
  const subPart =
    config.showSubtitle !== false &&
    config.secondaryText &&
    config.secondaryText.trim().length > 0
      ? config.secondaryText.trim()
      : '';
  const combinedSubtitle = [handlePart, subPart].filter(Boolean).join(' • ');
  const hasSubtitle = combinedSubtitle.length > 0;

  const textStartX = avatarCx + avatarR + 22 * scaleFactor;
  // Slightly larger primary font when centered without subtitle for balanced visual weight
  const basePrimarySize = config.fontStyle === 'serif' ? 35 : 31;
  const primaryFontSize =
    (hasSubtitle ? basePrimarySize : basePrimarySize + 3) * scaleFactor;
  const secondaryFontSize = 21 * scaleFactor;

  // Vertical Y coordinates: perfectly centered (0) when both handle & subtitle are hidden
  const primaryY = hasSubtitle ? -15 * scaleFactor : 1 * scaleFactor;
  const secondaryY = 20 * scaleFactor;

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = config.textColor;

  if (config.fontStyle === 'serif') {
    ctx.font = `700 italic ${primaryFontSize}px "Georgia", "Brush Script MT", cursive, serif`;
  } else if (config.fontStyle === 'geometric') {
    ctx.font = `800 ${primaryFontSize}px "Arial Black", "Segoe UI", system-ui, sans-serif`;
  } else {
    ctx.font = `700 ${primaryFontSize}px "Inter", system-ui, -apple-system, sans-serif`;
  }

  const maxTextWidth = (config.showVerified ? 242 : 268) * scaleFactor;
  ctx.fillText(config.primaryText, textStartX, primaryY, maxTextWidth);

  // Optional Verified Badge aligned cleanly with Primary Name's vertical center
  if (config.showVerified) {
    const measuredW = Math.min(
      ctx.measureText(config.primaryText).width,
      maxTextWidth
    );
    drawVerifiedBadge(
      ctx,
      textStartX + measuredW + 17 * scaleFactor,
      primaryY,
      11.5 * scaleFactor,
      config.id === 'youtube' ? 'youtube' : 'instagram'
    );
  }

  // Secondary line (@username handle and/or subscriber/follower count)
  if (hasSubtitle) {
    ctx.fillStyle = config.subTextColor;
    ctx.font = `500 ${secondaryFontSize}px "Inter", system-ui, -apple-system, sans-serif`;
    ctx.fillText(combinedSubtitle, textStartX, secondaryY, maxTextWidth);
  }
  ctx.restore();

  // 5. Action Button (Subscribe / Follow)
  const showRightBell = Boolean(config.showBell);
  const btnW = (showRightBell ? 196 : 214) * scaleFactor;
  const btnH = 66 * scaleFactor;
  const btnRightMargin = (showRightBell ? 82 : 30) * scaleFactor;
  const btnX = left + cardW - btnRightMargin - btnW;
  const btnY = -btnH / 2;
  const btnCenterX = btnX + btnW / 2;
  const btnCenterY = 0;

  // Button press bounce transform
  const btnPressScale = 1 - clickSquish * 0.08;

  ctx.save();
  ctx.translate(btnCenterX, btnCenterY);
  ctx.scale(btnPressScale, btnPressScale);

  const activeBtnBg =
    config.id === 'youtube'
      ? config.accentColor
      : isClicked
      ? config.clickedBtnBg
      : config.accentColor;

  const activeBtnText =
    config.id === 'youtube'
      ? '#111111'
      : isClicked
      ? config.clickedBtnText
      : '#ffffff';

  const finalBtnBg =
    config.id === 'youtube' && isClicked ? config.accentColor : activeBtnBg;
  const finalBtnText =
    config.id === 'youtube'
      ? isClicked
        ? '#111111'
        : '#ffffff'
      : activeBtnText;

  drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
  ctx.fillStyle = finalBtnBg;
  ctx.fill();

  if (config.id === 'instagram' && isClicked) {
    ctx.lineWidth = 1.5 * scaleFactor;
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.stroke();
  }

  // Click Ripple Expansion inside button
  if (rippleP > 0 && rippleP < 1) {
    ctx.save();
    drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(0, 0, rippleP * btnW * 0.75, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${(1 - rippleP) * 0.42})`;
    ctx.fill();
    ctx.restore();
  }

  // Button Label
  ctx.fillStyle = finalBtnText;
  ctx.font = `700 ${24 * scaleFactor}px "Inter", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isClicked ? config.ctaClicked : config.ctaInitial, 0, 1 * scaleFactor);
  ctx.restore();

  // 6. Notification Bell Icon (toggleable for any template)
  if (showRightBell) {
    const bellCx = left + cardW - 44 * scaleFactor;
    const bellColor = isClicked ? config.textColor : config.subTextColor;
    drawBellIcon(
      ctx,
      bellCx,
      0,
      36 * scaleFactor,
      bellColor,
      bellAngle,
      isClicked
    );
  }

  ctx.restore(); // End card clip

  // 7. Animated Mouse Cursor Overlay (drawn outside clip so it moves freely)
  if (config.showCursor && cursorEnterP > 0 && cursorExitP < 1) {
    const startCursorX = btnCenterX + 95 * scaleFactor;
    const startCursorY = cardH / 2 + 68 * scaleFactor;
    const targetCursorX = btnCenterX + 8 * scaleFactor;
    const targetCursorY = btnCenterY + 6 * scaleFactor;

    const exitCursorX = targetCursorX + 70 * scaleFactor;
    const exitCursorY = targetCursorY + 85 * scaleFactor;

    let curX =
      startCursorX + (targetCursorX - startCursorX) * cursorEnterP;
    let curY =
      startCursorY + (targetCursorY - startCursorY) * cursorEnterP;

    if (cursorExitP > 0) {
      curX += (exitCursorX - targetCursorX) * cursorExitP;
      curY += (exitCursorY - targetCursorY) * cursorExitP;
    }

    ctx.save();
    ctx.globalAlpha = clamp(cursorEnterP * 2, 0, 1) * (1 - cursorExitP);
    drawCursorIcon(ctx, curX, curY, 1.15 * scaleFactor, clickSquish);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 5. MAIN STUDIO APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // App UI Theme (Light vs Dark Mode)
  const [appDarkMode, setAppDarkMode] = useState(true);

  // Active Template & Customization State
  const [activeTemplateId, setActiveTemplateId] = useState('youtube');
  const [config, setConfig] = useState({
    ...TEMPLATE_DEFAULTS.youtube,
    avatarZoom: 1,
    speed: 1,
    soundPreset: 'full' // 'full' | 'click' | 'mute'
  });

  // Uploaded Avatar State
  const [avatarUrl, setAvatarUrl] = useState(null);
  const avatarImgRef = useRef(null);

  // Playback & Timeline State
  const baseDuration = 4.0;
  const duration = baseDuration / config.speed;
  const [currentTime, setCurrentTime] = useState(1.95); // Start paused near click sweet-spot or auto-play
  const [isPlaying, setIsPlaying] = useState(true);
  const [bgMode, setBgMode] = useState('transparent'); // 'transparent' | 'green' | 'magenta' | 'dark'
  const [resolution, setResolution] = useState('1080p'); // '720p' | '1080p'

  // Video Export State
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportFormatLabel, setExportFormatLabel] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // Refs for Canvas & Animation Loop
  const previewCanvasRef = useRef(null);
  const lastFrameTimeRef = useRef(null);
  const triggeredSoundsRef = useRef({ pop: false, click: false, bell: false });

  // Show temporary notification banner (replaces alert())
  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4200);
  }, []);

  // Load Avatar Image into HTMLImageElement whenever avatarUrl changes
  useEffect(() => {
    if (!avatarUrl) {
      avatarImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      avatarImgRef.current = img;
    };
    img.src = avatarUrl;
  }, [avatarUrl]);

  // Switch Template Preset Handler
  const handleSelectTemplate = (templateId) => {
    const preset = TEMPLATE_DEFAULTS[templateId];
    setActiveTemplateId(templateId);
    setConfig((prev) => ({
      ...prev,
      ...preset
    }));
    triggeredSoundsRef.current = { pop: false, click: false, bell: false };
    setCurrentTime(0);
    setIsPlaying(true);
  };

  // Switch Card Theme (Dark Card vs Light Card)
  const handleCardThemeChange = (theme) => {
    if (theme === 'dark') {
      setConfig((prev) => ({
        ...prev,
        cardTheme: 'dark',
        cardBg: '#09090b',
        textColor: '#ffffff',
        subTextColor: '#a1a1aa',
        clickedBtnBg: '#27272a',
        clickedBtnText: '#ffffff'
      }));
    } else {
      setConfig((prev) => ({
        ...prev,
        cardTheme: 'light',
        cardBg: '#ffffff',
        textColor: '#18181b',
        subTextColor: '#52525b',
        clickedBtnBg: '#f4f4f5',
        clickedBtnText: '#18181b'
      }));
    }
  };

  // Handle Custom Avatar Upload
  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result);
      showToast('Profile picture updated!');
    };
    reader.readAsDataURL(file);
  };

  // Trigger Sound Effects in sync with Playback Timeline
  const checkAndTriggerAudio = useCallback(
    (time, dur) => {
      if (config.soundPreset === 'mute' || !isPlaying) return;
      const tNorm = time / dur;

      if (tNorm >= 0.05 && tNorm < 0.15 && !triggeredSoundsRef.current.pop) {
        triggeredSoundsRef.current.pop = true;
        if (config.soundPreset === 'full') soundEngine.playPop();
      }
      if (tNorm >= 0.46 && tNorm < 0.55 && !triggeredSoundsRef.current.click) {
        triggeredSoundsRef.current.click = true;
        soundEngine.playClick();
      }
      if (
        tNorm >= 0.5 &&
        tNorm < 0.6 &&
        !triggeredSoundsRef.current.bell &&
        config.soundPreset === 'full' &&
        config.showBell
      ) {
        triggeredSoundsRef.current.bell = true;
        soundEngine.playBell();
      }
    },
    [config, isPlaying]
  );

  // Main 60 FPS Preview Loop
  useEffect(() => {
    let animId;

    const tick = (now) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const dt = (now - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = now;

      if (isPlaying && !isExporting) {
        setCurrentTime((prev) => {
          let next = prev + dt;
          if (next >= duration) {
            next = 0;
            triggeredSoundsRef.current = { pop: false, click: false, bell: false };
          }
          checkAndTriggerAudio(next, duration);
          return next;
        });
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      lastFrameTimeRef.current = null;
    };
  }, [isPlaying, isExporting, duration, checkAndTriggerAudio]);

  // Draw current frame onto Preview Canvas whenever state updates
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    renderMotionGraphicFrame(
      ctx,
      canvas.width,
      canvas.height,
      currentTime,
      duration,
      config,
      avatarImgRef.current,
      bgMode
    );
  }, [currentTime, duration, config, bgMode, avatarUrl]);

  // Replay Handler
  const handleReplay = () => {
    triggeredSoundsRef.current = { pop: false, click: false, bell: false };
    setCurrentTime(0);
    setIsPlaying(true);
  };

  // ============================================================================
  // 6. REAL CLIENT-SIDE VIDEO EXPORT (TRANSPARENT WEBM & CHROMA-KEY MP4)
  // ============================================================================
  const handleExportVideo = async (targetFormat) => {
    if (isExporting) return;

    try {
      setIsExporting(true);
      setIsPlaying(false);
      setExportProgress(0);

      const exportW = resolution === '1080p' ? 1920 : 1280;
      const exportH = resolution === '1080p' ? 1080 : 720;
      const fps = 60;
      const totalFrames = Math.round(duration * fps);

      // Offscreen export canvas
      const offCanvas = document.createElement('canvas');
      offCanvas.width = exportW;
      offCanvas.height = exportH;
      const offCtx = offCanvas.getContext('2d', { alpha: true });

      // Determine MimeType & Background Mode
      let mimeType = '';
      let fileExtension = targetFormat;
      let effectiveBgMode = bgMode;

      if (targetFormat === 'mp4') {
        // Check native browser MP4 recording support (Chrome 126+, Safari)
        const mp4Candidates = [
          'video/mp4;codecs=avc1.42E01E',
          'video/mp4;codecs=h264',
          'video/mp4'
        ];
        mimeType = mp4Candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

        // MP4 does not carry alpha transparency; default to Green Screen if user had Transparent selected
        if (effectiveBgMode === 'transparent') {
          effectiveBgMode = 'green';
        }

        if (!mimeType) {
          // Fallback to high-bitrate WebM if browser doesn't expose MP4 MediaRecorder
          mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm';
          fileExtension = 'webm';
          showToast(
            'Your browser only exposes WebM MediaRecorder—exporting Chroma-Key WebM instead!'
          );
        }
      } else {
        // Transparent Overlay (.webm with VP9/VP8 alpha)
        effectiveBgMode = 'transparent';
        const webmCandidates = [
          'video/webm;codecs=vp9',
          'video/webm;codecs=vp8',
          'video/webm'
        ];
        mimeType = webmCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
        fileExtension = 'webm';
      }

      setExportFormatLabel(
        fileExtension === 'mp4'
          ? `MP4 (${effectiveBgMode.toUpperCase()} KEY)`
          : 'TRANSPARENT WEBM (ALPHA)'
      );

      const stream = offCanvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, {
        mimeType: mimeType || undefined,
        videoBitsPerSecond: 10_000_000 // 10 Mbps crisp motion graphics
      });

      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const recordingStopped = new Promise((resolve) => {
        recorder.onstop = resolve;
      });

      recorder.start();

      // Step frame-by-frame deterministically at 60 FPS
      for (let frame = 0; frame <= totalFrames; frame++) {
        const frameTime = (frame / totalFrames) * duration;
        renderMotionGraphicFrame(
          offCtx,
          exportW,
          exportH,
          frameTime,
          duration,
          config,
          avatarImgRef.current,
          effectiveBgMode
        );
        setExportProgress(Math.round((frame / totalFrames) * 100));
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }

      recorder.stop();
      await recordingStopped;

      const blob = new Blob(chunks, { type: mimeType || `video/${fileExtension}` });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const cleanName = config.primaryText
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      a.href = url;
      a.download = `snapmotion-${config.id}-${cleanName || 'overlay'}.${fileExtension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast(
        fileExtension === 'mp4'
          ? 'MP4 downloaded! Use Chroma Key in your editor to remove the green/magenta screen.'
          : 'Transparent WebM overlay downloaded! Ready to drop directly onto your video timeline.'
      );
    } catch (err) {
      console.error('Export failed:', err);
      showToast('Export encountered an issue in this browser. Try Chrome or Edge for full WebM/MP4 support.');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // ============================================================================
  // 7. THEME-AWARE UI CLASSES
  // ============================================================================
  const shellBg = appDarkMode
    ? 'bg-zinc-950 text-zinc-100'
    : 'bg-slate-50 text-slate-900';
  const panelBg = appDarkMode
    ? 'bg-zinc-900/90 border-zinc-800'
    : 'bg-white border-slate-200 shadow-sm';
  const subCardBg = appDarkMode
    ? 'bg-zinc-950/70 border-zinc-800'
    : 'bg-slate-50 border-slate-200';
  const inputBg = appDarkMode
    ? 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-indigo-500'
    : 'bg-white border-slate-300 text-slate-900 focus:border-indigo-600';
  const mutedText = appDarkMode ? 'text-zinc-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${shellBg}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-2xl border border-indigo-400/30 animate-fade-in">
          <Sparkles className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium leading-snug">{toastMessage}</p>
        </div>
      )}

      {/* ====================================================================
          TOP NAVIGATION BAR
         ==================================================================== */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md px-4 lg:px-6 h-16 flex items-center justify-between ${
          appDarkMode
            ? 'bg-zinc-950/85 border-zinc-800'
            : 'bg-white/85 border-slate-200'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight">SnapMotion</span>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                Studio
              </span>
            </div>
            <p className={`text-xs hidden sm:block ${mutedText}`}>
              Transparent YouTube & Instagram Overlay Generator
            </p>
          </div>
        </div>

        {/* Center Template Switcher Pills */}
        <div
          className={`hidden md:flex items-center p-1 rounded-xl border ${subCardBg}`}
        >
          <button
            onClick={() => handleSelectTemplate('youtube')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTemplateId === 'youtube'
                ? 'bg-red-600 text-white shadow-sm'
                : `${mutedText} hover:text-current`
            }`}
          >
            <Youtube className="w-4 h-4" />
            YouTube Subscribe
          </button>
          <button
            onClick={() => handleSelectTemplate('instagram')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTemplateId === 'instagram'
                ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white shadow-sm'
                : `${mutedText} hover:text-current`
            }`}
          >
            <Instagram className="w-4 h-4" />
            Instagram Follow
          </button>
          <button
            onClick={() => handleSelectTemplate('combo')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTemplateId === 'combo'
                ? 'bg-indigo-600 text-white shadow-sm'
                : `${mutedText} hover:text-current`
            }`}
          >
            <Layers className="w-4 h-4" />
            Dual Combo
          </button>
        </div>

        {/* Right Actions: App Dark/Light Mode + Resolution */}
        <div className="flex items-center gap-2.5">
          <select
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            aria-label="Export Resolution"
            className={`text-xs font-semibold px-2.5 py-2 rounded-lg border outline-none cursor-pointer ${inputBg}`}
          >
            <option value="720p">720p HD (60fps)</option>
            <option value="1080p">1080p FHD (60fps)</option>
          </select>

          <button
            onClick={() => setAppDarkMode(!appDarkMode)}
            title={appDarkMode ? 'Switch Studio to Light Mode' : 'Switch Studio to Dark Mode'}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
              appDarkMode
                ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {appDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Light UI</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden sm:inline">Dark UI</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Template Switcher Bar */}
      <div className={`flex md:hidden gap-1.5 p-2.5 border-b overflow-x-auto ${panelBg}`}>
        {Object.values(TEMPLATE_DEFAULTS).map((tpl) => (
          <button
            key={tpl.id}
            onClick={() => handleSelectTemplate(tpl.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border ${
              activeTemplateId === tpl.id
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : `${subCardBg} ${mutedText}`
            }`}
          >
            {tpl.label}
          </button>
        ))}
      </div>

      {/* ====================================================================
          MAIN WORKSPACE: LEFT CUSTOMIZER + CENTER STAGE + RIGHT EXPORT/STYLE
         ==================================================================== */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
        {/* ------------------------------------------------------------------
            LEFT SIDEBAR: CONTENT, TEXT & MOTION ELEMENTS
           ------------------------------------------------------------------ */}
        <section className={`lg:col-span-3 rounded-2xl border p-4 flex flex-col gap-4 ${panelBg}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-500" />
              Profile & Text
            </h2>
            <button
              onClick={() => handleSelectTemplate(activeTemplateId)}
              className={`text-xs flex items-center gap-1 hover:text-indigo-500 transition-colors ${mutedText}`}
              title="Reset Template Defaults"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Avatar Upload & Zoom */}
          <div className={`p-3.5 rounded-xl border space-y-3 ${subCardBg}`}>
            <label className="text-xs font-semibold flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
              Channel / Profile Picture
            </label>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-indigo-500/40 bg-zinc-800 shrink-0 flex items-center justify-center">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar Preview"
                    className="w-full h-full object-cover"
                    style={{ transform: `scale(${config.avatarZoom})` }}
                  />
                ) : (
                  <span className="text-xs font-bold text-zinc-400">Default</span>
                )}
              </div>

              <div className="flex-1 flex flex-col gap-1.5">
                <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    onClick={() => setAvatarUrl(null)}
                    className={`text-[11px] underline text-left ${mutedText} hover:text-red-400`}
                  >
                    Remove custom photo
                  </button>
                )}
              </div>
            </div>

            {avatarUrl && (
              <div className="pt-1">
                <div className="flex justify-between text-[11px] mb-1">
                  <span className={mutedText}>Photo Crop Zoom</span>
                  <span className="font-mono font-semibold">
                    {Math.round(config.avatarZoom * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="2.2"
                  step="0.05"
                  value={config.avatarZoom}
                  onChange={(e) =>
                    setConfig({ ...config, avatarZoom: parseFloat(e.target.value) })
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Text Inputs */}
          <div className="space-y-3">
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                {activeTemplateId === 'instagram'
                  ? 'Platform / Display Title'
                  : 'Channel / Creator Name'}
              </label>
              <input
                type="text"
                value={config.primaryText}
                onChange={(e) =>
                  setConfig({ ...config, primaryText: e.target.value })
                }
                placeholder="Your Name Here"
                className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none transition-colors ${inputBg}`}
              />
            </div>

            {/* Show Username / @Handle Toggle + Conditional Input */}
            <div className={`p-3 rounded-xl border space-y-2.5 ${subCardBg}`}>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-semibold block">
                    Show Username (@Handle)
                  </span>
                  <span className={`text-[10px] block ${mutedText}`}>
                    {config.showHandle
                      ? 'Displayed below channel name'
                      : !config.showSubtitle
                      ? 'Hidden — Name auto-centered'
                      : 'Hidden'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.showHandle}
                  onChange={(e) =>
                    setConfig({ ...config, showHandle: e.target.checked })
                  }
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </label>

              {config.showHandle && (
                <input
                  type="text"
                  value={config.handleText}
                  onChange={(e) =>
                    setConfig({ ...config, handleText: e.target.value })
                  }
                  placeholder="@yourhandle"
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none transition-colors ${inputBg}`}
                />
              )}
            </div>

            {/* Show Subscribers / Followers Toggle + Conditional Input */}
            <div className={`p-3 rounded-xl border space-y-2.5 ${subCardBg}`}>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-semibold block">
                    Show Subscribers / Followers
                  </span>
                  <span className={`text-[10px] block ${mutedText}`}>
                    {config.showSubtitle
                      ? config.showHandle
                        ? 'Shown next to @handle'
                        : 'Shown below channel name'
                      : !config.showHandle
                      ? 'Hidden — Name auto-centered'
                      : 'Hidden'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.showSubtitle}
                  onChange={(e) =>
                    setConfig({ ...config, showSubtitle: e.target.checked })
                  }
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </label>

              {config.showSubtitle && (
                <input
                  type="text"
                  value={config.secondaryText}
                  onChange={(e) =>
                    setConfig({ ...config, secondaryText: e.target.value })
                  }
                  placeholder={
                    activeTemplateId === 'instagram'
                      ? '24.5k Followers'
                      : '1.80k Subscribers'
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none transition-colors ${inputBg}`}
                />
              )}
            </div>

            {/* Font Family Selector */}
            <div>
              <label className={`flex items-center gap-1.5 text-xs font-semibold mb-1.5 ${mutedText}`}>
                <Type className="w-3.5 h-3.5 text-indigo-500" />
                Name Typography
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'sans', label: 'Clean Sans' },
                  { id: 'serif', label: 'Script Serif' },
                  { id: 'geometric', label: 'Bold Block' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setConfig({ ...config, fontStyle: f.id })}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                      config.fontStyle === f.id
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : `${subCardBg} ${mutedText} hover:text-current`
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                  Button Text
                </label>
                <input
                  type="text"
                  value={config.ctaInitial}
                  onChange={(e) =>
                    setConfig({ ...config, ctaInitial: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none transition-colors ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                  Clicked Text
                </label>
                <input
                  type="text"
                  value={config.ctaClicked}
                  onChange={(e) =>
                    setConfig({ ...config, ctaClicked: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-medium outline-none transition-colors ${inputBg}`}
                />
              </div>
            </div>
          </div>

          {/* Interactive Motion Elements */}
          <div className={`p-3.5 rounded-xl border space-y-2.5 ${subCardBg}`}>
            <span className="text-xs font-bold uppercase tracking-wider block">
              Badges & Icons
            </span>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-medium flex items-center gap-2">
                <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />
                Verified Checkmark Badge
              </span>
              <input
                type="checkbox"
                checked={config.showVerified}
                onChange={(e) =>
                  setConfig({ ...config, showVerified: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-medium flex items-center gap-2">
                <Bell className="w-3.5 h-3.5 text-amber-500" />
                Notification Bell Icon
              </span>
              <input
                type="checkbox"
                checked={config.showBell}
                onChange={(e) =>
                  setConfig({ ...config, showBell: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-medium flex items-center gap-2">
                <MousePointer2 className="w-3.5 h-3.5 text-indigo-500" />
                Animated Mouse Cursor
              </span>
              <input
                type="checkbox"
                checked={config.showCursor}
                onChange={(e) =>
                  setConfig({ ...config, showCursor: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            CENTER STAGE: LIVE 60FPS CANVAS PREVIEW & TIMELINE SCRUBBER
           ------------------------------------------------------------------ */}
        <section className="lg:col-span-6 flex flex-col gap-4">
          {/* Stage Top Bar: Background Preview Mode Selector */}
          <div
            className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${panelBg}`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Eye className="w-4 h-4 text-indigo-500" />
              <span>Canvas Background:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'transparent', label: 'No BG (Alpha)', swatch: 'checker' },
                { id: 'green', label: 'Green Screen', swatch: '#00FF00' },
                { id: 'magenta', label: 'Magenta Key', swatch: '#FF00FF' },
                { id: 'dark', label: 'Studio Dark', swatch: '#09090b' }
              ].map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => setBgMode(bg.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    bgMode === bg.id
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                      : `${subCardBg} ${mutedText} hover:text-current`
                  }`}
                >
                  {bg.swatch === 'checker' ? (
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-zinc-400/50 inline-block"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #9ca3af 25%, transparent 25%), linear-gradient(-45deg, #9ca3af 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #9ca3af 75%), linear-gradient(-45deg, transparent 75%, #9ca3af 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0'
                      }}
                    />
                  ) : (
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-black/20 inline-block"
                      style={{ backgroundColor: bg.swatch }}
                    />
                  )}
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Canvas Stage Container */}
          <div
            className={`relative rounded-2xl border overflow-hidden flex items-center justify-center aspect-video shadow-xl ${
              appDarkMode ? 'border-zinc-800' : 'border-slate-300'
            }`}
            style={
              bgMode === 'transparent'
                ? {
                    backgroundColor: appDarkMode ? '#18181b' : '#e2e8f0',
                    backgroundImage: appDarkMode
                      ? 'linear-gradient(45deg, #27272a 25%, transparent 25%), linear-gradient(-45deg, #27272a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #27272a 75%), linear-gradient(-45deg, transparent 75%, #27272a 75%)'
                      : 'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                    backgroundSize: '28px 28px',
                    backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0'
                  }
                : undefined
            }
          >
            <canvas
              ref={previewCanvasRef}
              width={1280}
              height={720}
              className="w-full h-full object-contain block"
            />

            {/* Export Progress Overlay */}
            {isExporting && (
              <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white z-20">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center mb-3 animate-pulse">
                  <Film className="w-6 h-6 text-indigo-400" />
                </div>
                <p className="text-base font-bold">Rendering {exportFormatLabel}</p>
                <p className="text-xs text-zinc-400 mt-1 mb-4">
                  Encoding 60 FPS frames directly in your browser...
                </p>
                <div className="w-64 h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-100"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
                <span className="text-xs font-mono font-bold text-indigo-400 mt-2">
                  {exportProgress}%
                </span>
              </div>
            )}
          </div>

          {/* Playback & Timeline Scrubber Bar */}
          <div className={`rounded-2xl border p-4 space-y-3 ${panelBg}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.init();
                    setIsPlaying(!isPlaying);
                  }}
                  className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 transition-all"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={handleReplay}
                  className={`px-3 h-10 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${subCardBg} hover:border-indigo-500`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay
                </button>
              </div>

              {/* Timestamp Readout */}
              <div className="font-mono text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
              </div>

              {/* Sound Preview Selector */}
              <div className="flex items-center gap-1.5">
                {config.soundPreset === 'mute' ? (
                  <VolumeX className="w-4 h-4 text-zinc-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-indigo-500" />
                )}
                <select
                  value={config.soundPreset}
                  onChange={(e) => {
                    soundEngine.init();
                    setConfig({ ...config, soundPreset: e.target.value });
                  }}
                  className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="full">SFX: Pop + Click + Bell</option>
                  <option value="click">SFX: Soft Click Only</option>
                  <option value="mute">SFX: Muted</option>
                </select>
              </div>
            </div>

            {/* Interactive Timeline Scrubber with Keyframe Markers */}
            <div className="relative pt-2 pb-1">
              <input
                type="range"
                min={0}
                max={duration}
                step={0.01}
                value={currentTime}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTime(parseFloat(e.target.value));
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className={`flex justify-between text-[10px] font-semibold mt-1 ${mutedText}`}>
                <span>0.0s Slide In</span>
                <span className="text-indigo-400">● Cursor Click (47%)</span>
                <span>Exit 100%</span>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            RIGHT SIDEBAR: CARD THEME, COLORS, ANIMATION & EXPORT DOWNLOADS
           ------------------------------------------------------------------ */}
        <section className={`lg:col-span-3 rounded-2xl border p-4 flex flex-col justify-between gap-4 ${panelBg}`}>
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <Palette className="w-4 h-4 text-indigo-500" />
              Card Style & Motion
            </h2>

            {/* Card Dark / Light Mode Switcher */}
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                Overlay Card Appearance
              </label>
              <div className={`grid grid-cols-2 gap-2 p-1 rounded-xl border ${subCardBg}`}>
                <button
                  onClick={() => handleCardThemeChange('dark')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    config.cardTheme === 'dark'
                      ? 'bg-zinc-900 text-white shadow-sm border border-zinc-700'
                      : `${mutedText} hover:text-current`
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  Dark Card
                </button>
                <button
                  onClick={() => handleCardThemeChange('light')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    config.cardTheme === 'light'
                      ? 'bg-white text-zinc-900 shadow-sm border border-slate-200'
                      : `${mutedText} hover:text-current`
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Light Card
                </button>
              </div>
            </div>

            {/* Entrance / Exit Animation Style */}
            <div>
              <label className={`flex items-center gap-1.5 text-xs font-semibold mb-1.5 ${mutedText}`}>
                <Move className="w-3.5 h-3.5 text-indigo-500" />
                Entrance & Exit Motion
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'slideUp', label: 'Slide Up' },
                  { id: 'popScale', label: 'Pop Scale' },
                  { id: 'slideLeft', label: 'Slide Left' },
                  { id: 'springBounce', label: 'Spring Bounce' }
                ].map((anim) => (
                  <button
                    key={anim.id}
                    onClick={() => {
                      setConfig({ ...config, animationStyle: anim.id });
                      handleReplay();
                    }}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-all ${
                      config.animationStyle === anim.id
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : `${subCardBg} ${mutedText} hover:text-current`
                    }`}
                  >
                    {anim.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-3 gap-2">
              <div className={`p-2 rounded-xl border ${subCardBg}`}>
                <span className={`block text-[10px] font-semibold mb-1 ${mutedText}`}>
                  Card BG
                </span>
                <input
                  type="color"
                  value={config.cardBg}
                  onChange={(e) => setConfig({ ...config, cardBg: e.target.value })}
                  className="w-full h-6 rounded cursor-pointer bg-transparent border-0"
                />
              </div>

              <div className={`p-2 rounded-xl border ${subCardBg}`}>
                <span className={`block text-[10px] font-semibold mb-1 ${mutedText}`}>
                  Text Color
                </span>
                <input
                  type="color"
                  value={config.textColor}
                  onChange={(e) => setConfig({ ...config, textColor: e.target.value })}
                  className="w-full h-6 rounded cursor-pointer bg-transparent border-0"
                />
              </div>

              <div className={`p-2 rounded-xl border ${subCardBg}`}>
                <span className={`block text-[10px] font-semibold mb-1 ${mutedText}`}>
                  Button Color
                </span>
                <input
                  type="color"
                  value={config.accentColor}
                  onChange={(e) =>
                    setConfig({ ...config, accentColor: e.target.value })
                  }
                  className="w-full h-6 rounded cursor-pointer bg-transparent border-0"
                />
              </div>
            </div>

            {/* Card Size / Scale & Pill Corner Radius */}
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className={`flex items-center gap-1 ${mutedText}`}>
                    <Maximize2 className="w-3 h-3 text-indigo-500" />
                    Overlay Scale
                  </span>
                  <span className="font-mono font-semibold">
                    {Math.round(config.cardScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.25"
                  step="0.05"
                  value={config.cardScale}
                  onChange={(e) =>
                    setConfig({ ...config, cardScale: parseFloat(e.target.value) })
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className={mutedText}>Pill Corner Radius</span>
                  <span className="font-mono font-semibold">{config.borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="70"
                  value={config.borderRadius}
                  onChange={(e) =>
                    setConfig({ ...config, borderRadius: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Drop Shadow & Border Controls */}
            <div className={`p-3 rounded-xl border space-y-2.5 ${subCardBg}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Drop Shadow</span>
                <div className="flex gap-1">
                  {[
                    { id: 'none', label: 'Off' },
                    { id: 'soft', label: 'Soft' },
                    { id: 'deep', label: 'Deep' }
                  ].map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => setConfig({ ...config, shadowIntensity: sh.id })}
                      className={`px-2 py-1 rounded text-[11px] font-bold border transition-all ${
                        config.shadowIntensity === sh.id
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : `border-transparent ${mutedText} hover:text-current`
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-zinc-500/15">
                <span className="text-xs font-semibold">Subtle Card Outline</span>
                <input
                  type="checkbox"
                  checked={config.showCardBorder}
                  onChange={(e) =>
                    setConfig({ ...config, showCardBorder: e.target.checked })
                  }
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </label>
            </div>

            {/* Animation Speed */}
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                Animation Speed
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[0.75, 1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setConfig({ ...config, speed: spd })}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      config.speed === spd
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : `${subCardBg} ${mutedText}`
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Export Download Panel */}
          <div className={`p-4 rounded-2xl border space-y-3 ${subCardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-emerald-500" />
                Export Video
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                60 FPS • No Watermark
              </span>
            </div>

            {/* Primary Transparent Overlay Download */}
            <button
              disabled={isExporting}
              onClick={() => handleExportVideo('webm')}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Download Transparent (.webm)
            </button>

            {/* Secondary MP4 Download */}
            <button
              disabled={isExporting}
              onClick={() => handleExportVideo('mp4')}
              className={`w-full py-2.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
                appDarkMode
                  ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-100'
                  : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-900'
              }`}
            >
              <Film className="w-4 h-4 text-pink-500" />
              Download MP4 ({bgMode === 'transparent' ? 'Green Key' : bgMode})
            </button>

            <p className={`text-[11px] leading-relaxed ${mutedText}`}>
              <strong>Tip:</strong> Use <strong>Transparent (.webm)</strong> for true alpha transparency in CapCut, Premiere & OBS, or <strong>MP4</strong> with Chroma Key.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}