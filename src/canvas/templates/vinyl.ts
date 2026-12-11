// ============================================================================
// Template: Now playing  (spinning vinyl + equaliser + floating notes)
// ============================================================================

import type { FrameArgs } from '../../types';
import {
  clamp,
  easeInCubic,
  easeOutBack,
  easeOutCubic,
  mulberry32,
  randBetween,
  TAU,
  win
} from '../../lib/math';
import { partColor, partHidden, partScale } from '../parts';
import {
  drawAvatar,
  drawIcon,
  fillRoundedRect,
  radialGlow,
  roundedRectPath,
  setFont,
  shineSweep,
  truncateText,
  withAlpha
} from '../primitives';

export function renderNowPlaying({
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

  const enterP = easeOutBack(win(p, 0.04, 0.24), 1.5);
  const exitP = easeInCubic(win(p, 0.87, 0.995));
  if (enterP <= 0.001 || exitP >= 0.999) return;

  const discR = 214 * u;
  const discCx = cx;
  const discCy = cy - 40 * u;
  const rotation = time * 1.35;
  const scale = 0.94 + 0.06 * Math.min(enterP, 1) - exitP * 0.05;

  ctx.save();
  ctx.globalAlpha = clamp(enterP * 2.2, 0, 1) * (1 - exitP);
  ctx.translate(discCx, discCy);
  ctx.scale(scale, scale);

  // Glow
  radialGlow(ctx, 0, 0, discR * 2.1, config.accentColor, 0.24);
  radialGlow(ctx, discR * 0.3, -discR * 0.25, discR * 1.3, config.secondaryAccent, 0.18);

  // Outer dashed orbits
  ctx.save();
  ctx.rotate(-time * 0.4);
  ctx.strokeStyle = withAlpha(config.secondaryAccent, 0.22);
  ctx.lineWidth = 1.4 * s;
  ctx.setLineDash([2 * s, 14 * s]);
  ctx.beginPath();
  ctx.arc(0, 0, discR + 42 * u, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Disc shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 46 * u;
  ctx.shadowOffsetY = 18 * u;
  ctx.beginPath();
  ctx.arc(0, 0, discR, 0, TAU);
  ctx.fillStyle = '#060608';
  ctx.fill();
  ctx.restore();

  // Vinyl body
  const discGrad = ctx.createRadialGradient(
    -discR * 0.4,
    -discR * 0.5,
    discR * 0.08,
    0,
    0,
    discR
  );
  discGrad.addColorStop(0, '#2c2c34');
  discGrad.addColorStop(0.45, '#18181d');
  discGrad.addColorStop(0.85, '#0c0c10');
  discGrad.addColorStop(1, '#1a1a20');
  ctx.beginPath();
  ctx.arc(0, 0, discR, 0, TAU);
  ctx.fillStyle = discGrad;
  ctx.fill();

  // Grooves
  for (let i = 1; i <= 9; i++) {
    const r = discR * (0.34 + i * 0.066);
    if (r >= discR) continue;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = `rgba(255,255,255,${i % 2 === 0 ? 0.05 : 0.03})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Rotating light sweep
  ctx.save();
  ctx.rotate(rotation);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = discR * 0.16;
  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.86, -0.22, 0.22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.86, Math.PI - 0.16, Math.PI + 0.16);
  ctx.stroke();
  ctx.restore();

  // Rim
  ctx.beginPath();
  ctx.arc(0, 0, discR, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 2 * u;
  ctx.stroke();

  // Album label (rotates with the record)
  ctx.save();
  ctx.rotate(rotation);
  const labelR = discR * 0.54;
  ctx.beginPath();
  ctx.arc(0, 0, labelR, 0, TAU);
  ctx.fillStyle = '#0b0b10';
  ctx.fill();
  drawAvatar(ctx, 0, 0, labelR - 3 * u, avatar, {
    colors: [config.accentColor, config.secondaryAccent],
    initial: config.primaryText,
    zoom: config.avatarZoom
  });
  ctx.beginPath();
  ctx.arc(0, 0, labelR, 0, TAU);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2 * u;
  ctx.stroke();

  // spindle
  ctx.beginPath();
  ctx.arc(0, 0, 7 * u, 0, TAU);
  ctx.fillStyle = '#050507';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.2 * u;
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // disc group

  // Tonearm
  const pivotX = discCx + discR * 1.05;
  const pivotY = discCy - discR * 0.86;
  const baseAngle = Math.atan2(discCy - pivotY, discCx - pivotX);
  const armP = easeOutCubic(win(p, 0.2, 0.55));
  const armAngle = baseAngle - 0.46 + 0.46 * armP;
  const armLen = discR * 1.02;
  const tipX = pivotX + Math.cos(armAngle) * armLen;
  const tipY = pivotY + Math.sin(armAngle) * armLen;

  ctx.save();
  ctx.globalAlpha *= clamp(enterP * 2, 0, 1);

  // pivot base
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 26 * u, 0, TAU);
  ctx.fillStyle = '#2a2a33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.4 * u;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 14 * u, 0, TAU);
  ctx.fillStyle = '#191920';
  ctx.fill();

  // arm
  ctx.save();
  ctx.strokeStyle = '#9b9ba8';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * u;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12 * u;
  ctx.shadowOffsetY = 6 * u;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.restore();

  // headshell
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(armAngle);
  fillRoundedRect(ctx, -9 * u, -7 * u, 30 * u, 14 * u, 6 * u, '#c7c7d2');
  ctx.restore();

  ctx.restore();

  // Floating notes
  const noteColor = partColor(config, 'notes', config.accentColor);
  const noteScale = partScale(config, 'notes');
  const noteCount = 9;
  if (!partHidden(config, 'notes')) {
    for (let i = 0; i < noteCount; i++) {
      const rng = mulberry32(9001 + i * 131);
      const xBase = discCx + randBetween(rng, -discR * 0.95, discR * 0.95);
      const phase = randBetween(rng, 0, 1);
      const q = (p * 0.85 + phase) % 1;
      const y = discCy + discR * 0.95 - q * discR * 1.9;
      const x = xBase + Math.sin(q * TAU * 1.4 + phase * TAU) * 26 * u;
      const alpha = Math.sin(q * Math.PI) * 0.85;
      const size = randBetween(rng, 16, 30) * u * noteScale;
      const rot = Math.sin(q * TAU + phase) * 0.28;
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      drawIcon(ctx, 'music', 0, 0, size, {
        color: i % 2 === 0 ? noteColor : config.secondaryAccent,
        lineWidth: 1.8
      });
      ctx.restore();
    }
  }

  // Now playing pill
  const pillY = discCy + discR + 88 * u;
  const pillW = 620 * u;
  const pillH = 100 * u;
  const pillP = easeOutBack(win(p, 0.38, 0.58), 1.8);

  if (pillP > 0 && !partHidden(config, 'pill')) {
    ctx.save();
    ctx.translate(cx, pillY + (1 - Math.min(pillP, 1)) * 30 * u);
    ctx.scale(pillP, pillP);
    ctx.globalAlpha *= clamp(pillP * 2, 0, 1);

    ctx.save();
    if (config.shadowIntensity !== 'none') {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 36 * u;
      ctx.shadowOffsetY = 14 * u;
    }
    fillRoundedRect(
      ctx,
      -pillW / 2,
      -pillH / 2,
      pillW,
      pillH,
      pillH / 2,
      partColor(config, 'pill', config.cardBg)
    );
    ctx.restore();

    ctx.save();
    roundedRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    ctx.clip();

    // play button
    const playScale = partScale(config, 'playButton');
    const playR = 32 * u * playScale;
    const playCx = -pillW / 2 + 58 * u;
    if (!partHidden(config, 'playButton')) {
      const playTint = partColor(config, 'playButton', config.accentColor);
      const playGrad = ctx.createLinearGradient(playCx - playR, -playR, playCx + playR, playR);
      playGrad.addColorStop(0, playTint);
      playGrad.addColorStop(1, config.secondaryAccent);
      ctx.beginPath();
      ctx.arc(playCx, 0, playR, 0, TAU);
      ctx.fillStyle = playGrad;
      ctx.fill();
      drawIcon(ctx, 'play', playCx + 2 * u, 0, 22 * u * playScale, {
        color: '#ffffff',
        filled: true,
        stroke: false
      });
    }

    // track text
    const textX = playCx + playR + 22 * u;
    if (!partHidden(config, 'track')) {
      setFont(ctx, 'sans', 22 * u * partScale(config, 'track'), 800);
      ctx.fillStyle = partColor(config, 'track', config.textColor);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const title = truncateText(ctx, config.primaryText, pillW * 0.48);
      ctx.fillText(title, textX, -14 * u);
    }

    if (!partHidden(config, 'artist')) {
      setFont(ctx, 'sans', 13.5 * u * partScale(config, 'artist'), 500);
      ctx.fillStyle = partColor(config, 'artist', config.subTextColor);
      const sub = [config.handleText, config.secondaryText].filter((t) => t && t.trim()).join('  •  ');
      ctx.fillText(truncateText(ctx, sub, pillW * 0.42), textX, 16 * u);
    }

    // Equaliser
    if (!partHidden(config, 'eq')) {
      const eqScale = partScale(config, 'eq');
      const barColor = partColor(config, 'eq', config.accentColor);
      const barCount = 5;
      const barW = 5 * u * eqScale;
      const barGap = 6 * u * eqScale;
      const eqRight = pillW / 2 - 40 * u;
      for (let i = 0; i < barCount; i++) {
        const h = (12 + Math.abs(Math.sin(time * 6.2 + i * 1.15)) * 30) * u * eqScale;
        const bx = eqRight - (barCount - 1 - i) * (barW + barGap);
        fillRoundedRect(ctx, bx - barW / 2, 22 * u - h, barW, h, barW / 2, withAlpha(barColor, 0.85));
      }
    }

    // subtle sheen
    shineSweep(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2, win(p, 0.55, 0.72), dark ? 0.1 : 0.24);

    ctx.restore();

    if (config.showCardBorder !== false) {
      roundedRectPath(ctx, -pillW / 2 + 0.5, -pillH / 2 + 0.5, pillW - 1, pillH - 1, pillH / 2);
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();
    }

    ctx.restore();
  }
}
