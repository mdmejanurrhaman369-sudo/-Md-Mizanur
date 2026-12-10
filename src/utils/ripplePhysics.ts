export interface RippleFrameState {
  radiusPx: number;
  opacity: number;
  refractionPx: number;
}

export const RIPPLE_INTRO_DURATION_MS = 5000;

/**
 * Computes eased circular ripple radius, opacity, and 2–3px surface refraction
 * from elapsed intro time plus smooth scroll carry down toward the footer.
 */
export function computeRippleState(
  elapsedMs: number,
  maxRadiusPx: number,
  scrollCarryPx: number,
  scrollProgressRatio: number
): RippleFrameState {
  const safeMax = Math.max(320, maxRadiusPx);
  const t = Math.max(0, Math.min(1, elapsedMs / RIPPLE_INTRO_DURATION_MS));
  // Smooth cubic ease-out so the wave bursts gently behind the portrait then glides outward
  const introEase = 1 - Math.pow(1 - t, 2.35);
  const baseRadius = introEase * safeMax;
  const radiusPx = baseRadius + Math.max(0, scrollCarryPx);

  // Fade softly in on emergence, maintain moderate visibility through the hero & scroll, dissolve near bottom
  const fadeIn = t < 0.08 ? t / 0.08 : 1;
  const introTailFade = Math.max(0.28, 1 - t * 0.55);
  const bottomScrollFade = Math.max(0, 1 - Math.max(0, scrollProgressRatio - 0.55) / 0.45);
  const opacity = Number((fadeIn * introTailFade * bottomScrollFade).toFixed(3));

  // Subtle 2–3px refraction crest decaying gracefully as the circular arc spreads
  const refractionPx = Number((2.8 * (1 - 0.45 * t) * bottomScrollFade).toFixed(2));

  return { radiusPx, opacity, refractionPx };
}

/**
 * Computes vertical lift in px (0 to ~2.8px) for an individual headline letter as
 * the circular ripple wave front passes its radial distance from the portrait origin.
 */
export function computeLetterRippleLiftPx(
  waveRadiusPx: number,
  letterDistancePx: number,
  bandWidthPx: number = 96,
  maxLiftPx: number = 2.8
): number {
  if (waveRadiusPx <= 0 || bandWidthPx <= 0) return 0;
  const delta = waveRadiusPx - letterDistancePx;
  if (Math.abs(delta) >= bandWidthPx) return 0;
  // Smooth cosine bell wave peaked right as the ripple edge crosses the letter
  const norm = delta / bandWidthPx;
  const lift = 0.5 * (1 + Math.cos(Math.PI * norm)) * maxLiftPx;
  return Number(lift.toFixed(2));
}

/**
 * Computes water splash audio gain (0..peakGain) tied to the circular ripple propagation:
 * brief crisp attack, full splash presence, then smooth decay dissolving into silence.
 */
export function computeRippleSoundGain(
  elapsedMs: number,
  durationMs: number = RIPPLE_INTRO_DURATION_MS,
  peakGain: number = 0.52
): number {
  if (elapsedMs < 0 || durationMs <= 0 || elapsedMs >= durationMs) return 0;
  const attackMs = 20;
  if (elapsedMs < attackMs) {
    return Number(((elapsedMs / attackMs) * peakGain).toFixed(4));
  }
  const progress = Math.min(1, Math.max(0, (elapsedMs - attackMs) / Math.max(1, durationMs - attackMs)));
  const decay = Math.pow(1 - progress, 1.85);
  return Number((peakGain * decay).toFixed(4));
}

