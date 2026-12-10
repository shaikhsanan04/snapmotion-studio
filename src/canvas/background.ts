import type { BgMode } from '../types';
import { withAlpha } from './primitives';

/** Paints the export / preview background for the current chroma mode. */
export function paintBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bgMode: BgMode,
  accent = '#6366f1'
) {
  ctx.clearRect(0, 0, width, height);

  if (bgMode === 'green') {
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(0, 0, width, height);
    return;
  }
  if (bgMode === 'magenta') {
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(0, 0, width, height);
    return;
  }
  if (bgMode === 'dark') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      0,
      width * 0.5,
      height * 0.42,
      width * 0.62
    );
    glow.addColorStop(0, withAlpha(accent, 0.1));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  // transparent → leave alpha clear
}
