// ============================================================================
// Deterministic easing + math helpers
// ============================================================================

export const TAU = Math.PI * 2;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mix = lerp;

export const inverseLerp = (a: number, b: number, v: number) =>
  a === b ? 0 : clamp((v - a) / (b - a));

/** Normalised progress of `t` through the window [a, b]. */
export const win = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
export const easeOutSine = (t: number) => Math.sin((clamp(t) * Math.PI) / 2);

export const easeOutBack = (t: number, s = 1.7) => {
  const x = clamp(t);
  return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
};

export const easeOutElastic = (t: number) => {
  const x = clamp(t);
  if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1;
};

/** Standard entrance / exit envelope used by most templates. */
export const envelope = (
  p: number,
  inStart = 0.02,
  inEnd = 0.16,
  outStart = 0.86,
  outEnd = 0.99
) => {
  const inP = win(p, inStart, inEnd);
  const outP = win(p, outStart, outEnd);
  return {
    inP,
    inRaw: inP,
    outP,
    exitEase: easeInCubic(outP),
    alpha: clamp(inP * 4, 0, 1) * (1 - easeInCubic(outP))
  };
};

/** Deterministic PRNG so particles are identical in preview and export. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randBetween = (rng: () => number, a: number, b: number) => a + (b - a) * rng();

export const compactNumber = (value: number, fractionDigits = 1) =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: fractionDigits
  }).format(value);

export const commaNumber = (value: number) =>
  Math.floor(value).toLocaleString('en-US');

/** Oscillating 0 → 1 → 0 pulse for a normalised window. */
export const pulse = (p: number, a: number, b: number) => {
  const t = win(p, a, b);
  return t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
};

export const seededRange = (seed: number, index: number, min: number, max: number) => {
  const rng = mulberry32(seed + index * 9973);
  return min + (max - min) * rng();
};
