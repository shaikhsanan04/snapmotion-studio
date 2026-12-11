// ============================================================================
// Template: Like explosion  (heart + particle burst + counter)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  compactNumber,
  easeInCubic,
  easeOutBack,
  easeOutCubic,
  mulberry32,
  randBetween,
  TAU,
  win
} from '../../lib/math';
import { partColor, partHidden, partScale, partText } from '../parts';
import {
  drawAvatar,
  drawIcon,
  drawVerifiedBadge,
  fitFont,
  iconPath,
  radialGlow,
  setFont,
  withAlpha
} from '../primitives';

export function renderLikeBurst({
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
  const heartColor = partColor(config, 'heart', config.accentColor);
  const particleColor = partColor(config, 'particles', config.accentColor);

  const enterP = easeOutBack(win(p, 0.04, 0.24), 2.1);
  const exitP = easeInCubic(win(p, 0.86, 0.99));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  // Heartbeat pulses
  const beat1 = win(p, 0.34, 0.5);
  const beat2 = win(p, 0.62, 0.78);
  const beat =
    (beat1 > 0 && beat1 < 1 ? Math.sin(beat1 * Math.PI * 2) * 0.05 : 0) +
    (beat2 > 0 && beat2 < 1 ? Math.sin(beat2 * Math.PI * 2) * 0.045 : 0);

  const heartScale = enterP * (1 + beat) * (1 + exitP * 0.15);
  const heartSize = 330 * s * config.cardScale * partScale(config, 'heart');
  const heartY = cy - 34 * s;

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2, 0, 1) * (1 - exitP);
  ctx.translate(cx, heartY);

  // Ambient glow behind heart
  radialGlow(ctx, 0, 0, 440 * s, config.accentColor, 0.36);
  radialGlow(ctx, 0, 0, 250 * s, config.secondaryAccent, 0.22);

  // Shockwave rings
  if (!partHidden(config, 'heart')) {
  const ring1 = win(p, 0.2, 0.55);
  const ring2 = win(p, 0.46, 0.8);
  [ring1, ring2].forEach((rp, idx) => {
    if (rp <= 0 || rp >= 1) return;
    const eased = easeOutCubic(rp);
    ctx.save();
    ctx.strokeStyle = withAlpha(idx === 0 ? heartColor : config.secondaryAccent, (1 - rp) * 0.55);
    ctx.lineWidth = (idx === 0 ? 4 : 2.5) * s;
    ctx.beginPath();
    ctx.arc(0, 0, heartSize * (0.42 + eased * 0.85), 0, TAU);
    ctx.stroke();
    ctx.restore();
  });
  }

  // Particles (deterministic)
  const burstP = win(p, 0.2, 0.96);
  if (burstP > 0 && burstP < 1 && config.particleDensity > 0 && !partHidden(config, 'particles')) {
    const rng = mulberry32(20240301);
    const count = Math.round(46 * config.particleDensity);
    for (let i = 0; i < count; i++) {
      const angle = randBetween(rng, 0, TAU);
      const speed = randBetween(rng, 160, 460) * s;
      const delay = randBetween(rng, 0, 0.22);
      const life = clamp((burstP - delay) / (1 - delay));
      if (life <= 0) continue;
      const isHeart = i % 3 === 0;
      const size = randBetween(rng, 10, isHeart ? 34 : 16) * s;
      const dist = speed * easeOutCubic(life);
      const gravity = 120 * s * life * life;
      const px = Math.cos(angle) * dist;
      const py = Math.sin(angle) * dist + gravity;
      const rotate = randBetween(rng, -1.4, 1.4) * life;
      const fade = 1 - Math.pow(life, 2.2);

      ctx.save();
      ctx.globalAlpha *= fade * 0.95;
      ctx.translate(px, py);
      ctx.rotate(rotate);
      if (isHeart) {
        ctx.save();
        ctx.scale(size / 24, size / 24);
        ctx.translate(-12, -12);
        iconPath(ctx, 'heart');
        ctx.fillStyle = i % 2 === 0 ? particleColor : config.secondaryAccent;
        ctx.fill();
        ctx.restore();
      } else {
        const color = i % 2 === 0 ? config.secondaryAccent : config.textColor;
        ctx.fillStyle = withAlpha(color, 0.9);
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Orbiting sparkles
  if (config.particleDensity > 0 && !partHidden(config, 'particles')) {
    const sparkleCount = Math.round(9 * config.particleDensity);
    for (let i = 0; i < sparkleCount; i++) {
      const phase = (i / sparkleCount) * TAU + time * 0.9;
      const radius = (240 + Math.sin(i * 2.3) * 40) * s;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.4 + i * 1.7));
      ctx.save();
      ctx.globalAlpha *= twinkle;
      drawIcon(
        ctx,
        'sparkle',
        Math.cos(phase) * radius,
        Math.sin(phase) * radius * 0.82,
        (10 + (i % 3) * 5) * s,
        { color: particleColor, filled: true, stroke: false }
      );
      ctx.restore();
    }
  }

  // Heart
  if (!partHidden(config, 'heart')) {
  ctx.save();
  ctx.scale(heartScale, heartScale);
  ctx.rotate(-0.02);
  ctx.translate(-heartSize / 2, -heartSize / 2);

  const grad = ctx.createLinearGradient(0, 0, heartSize, heartSize);
  grad.addColorStop(0, config.secondaryAccent);
  grad.addColorStop(0.55, heartColor);
  grad.addColorStop(1, heartColor);

  ctx.save();
  ctx.shadowColor = withAlpha(heartColor, 0.6);
  ctx.shadowBlur = 50 * s;
  ctx.shadowOffsetY = 16 * s;
  ctx.save();
  ctx.scale(heartSize / 24, heartSize / 24);
  ctx.translate(-12, -12);
  iconPath(ctx, 'heart');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Glossy highlight on the heart
  ctx.save();
  ctx.scale(heartSize / 24, heartSize / 24);
  ctx.translate(-12, -12);
  ctx.globalAlpha *= 0.28;
  ctx.beginPath();
  ctx.ellipse(8.4, 7.6, 3.4, 2.2, -0.55, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.restore(); // heart transform
  }

  ctx.restore(); // global group

  // Count + labels
  const countProgress = easeOutCubic(win(p, 0.24, 0.72));
  const value = Math.round(config.countValue * countProgress);
  const countText = compactNumber(value, value < 1000 ? 0 : 1);

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2, 0, 1) * (1 - exitP);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // handle pill
  if (config.showHandle && config.handleText.trim() && !partHidden(config, 'handle')) {
    const handleScale = partScale(config, 'handle');
    setFont(ctx, 'sans', 18 * s * handleScale, 600);
    const handle = config.handleText.trim();
    const textW = ctx.measureText(handle).width;
    const avatarR = 17 * s * handleScale;
    const totalW = avatarR * 2 + 12 * s + textW + (config.showVerified ? 30 * s : 0);
    const startX = cx - totalW / 2;
    const pillY = cy - 258 * s;
    drawAvatar(ctx, startX + avatarR, pillY, avatarR, avatar, {
      colors: [config.accentColor, config.secondaryAccent],
      initial: config.primaryText,
      zoom: config.avatarZoom
    });
    ctx.fillStyle = partColor(config, 'handle', config.subTextColor);
    ctx.textAlign = 'left';
    setFont(ctx, 'sans', 18 * s * handleScale, 600);
    ctx.fillText(handle, startX + avatarR * 2 + 12 * s, pillY + 1 * s);
    if (config.showVerified) {
      drawVerifiedBadge(
        ctx,
        startX + avatarR * 2 + 12 * s + textW + 13 * s,
        pillY,
        9 * s,
        'instagram',
        '#3b82f6',
        '#ffffff'
      );
    }
    ctx.textAlign = 'center';
  }

  // big count
  if (!partHidden(config, 'count')) {
    const countScale = partScale(config, 'count');
    setFont(ctx, 'geometric', 84 * s * countScale, 800);
    ctx.fillStyle = partColor(config, 'count', config.textColor);
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 18 * s;
    ctx.fillText(countText, cx, cy + 186 * s);
    ctx.shadowBlur = 0;
  }

  // likes caption
  if (!partHidden(config, 'likesLabel')) {
    const labelScale = partScale(config, 'likesLabel');
    setFont(ctx, 'sans', 18 * s * labelScale, 700);
    ctx.fillStyle = partColor(config, 'likesLabel', config.accentColor);
    drawCenteredTracked(ctx, partText(config, 'likesLabel', 'LIKES'), cx, cy + 244 * s, 4 * s);
  }

  if (config.showSubtitle && config.secondaryText.trim() && !partHidden(config, 'caption')) {
    setFont(ctx, 'sans', 17 * s * partScale(config, 'caption'), 500);
    ctx.fillStyle = partColor(config, 'caption', config.subTextColor);
    ctx.fillText(config.secondaryText.trim(), cx, cy + 282 * s, width * 0.8);
  }

  ctx.restore();
}

function drawCenteredTracked(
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
