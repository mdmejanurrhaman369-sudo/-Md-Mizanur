import { BRAND_LOGO_ASSETS } from "../data/portfolioData";

export type OrbitBrandId = keyof typeof BRAND_LOGO_ASSETS | "google";

export interface OrbitBrandItem {
  id: OrbitBrandId;
  name: string;
}

export const ORBIT_CATALOG: OrbitBrandItem[] = [
  { id: "grok", name: "Grok AI" },
  { id: "claude", name: "Claude" },
  { id: "perplexity", name: "Perplexity" },
  { id: "gemini", name: "Gemini" },
  { id: "google", name: "Google" },
  { id: "google-ads", name: "Google Ads" },
  { id: "openai", name: "ChatGPT" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "meta", name: "Meta" },
  { id: "facebook", name: "Facebook" },
  { id: "youtube", name: "YouTube" },
  { id: "instagram", name: "Instagram" },
  { id: "whatsapp", name: "WhatsApp" },
  { id: "ai-web", name: "AI Website" },
];

/**
 * 6 orbiting slots spaced strictly 60 degrees apart:
 * - Slot 0 (150°): visible on lower-left outer ring
 * - Slot 1 (210°): visible on upper-left outer ring
 * - Slot 2 (270°): visible at top crown of outer ring
 * - Slot 3 (330°): visible on upper-right outer ring
 * - Slot 4 (30°): visible on lower-right outer ring
 * - Slot 5 (90°): hidden directly behind the portrait's opaque chest/jacket
 * Every 60° clockwise rotation, the next slot enters 90° behind the chest,
 * advances the sequential 14-item brand chain, and emerges crisply on the left.
 */
export const ORBIT_SLOT_COUNT = 6;
export const ORBIT_STEP_DEG = 360 / ORBIT_SLOT_COUNT; // 60 deg
export const INITIAL_SLOT_ANGLES_DEG = [150, 210, 270, 330, 30, 90] as const;

export const APERTURE_COMPACT_END_MS = 300;
export const APERTURE_OPEN_END_MS = 1200;

export interface ApertureRevealState {
  phase: "compact" | "opening" | "orbit";
  radiusScale: number;
  angleTwistDeg: number;
  badgeScale: number;
  orbitDeltaDeg: number;
}

/**
 * Computes how many times a badge slot has entered/crossed the bottom-center (90°)
 * hidden zone behind the portrait torso for a positive clockwise rotation angle.
 */
export function computeHandoffCount(deltaDeg: number): number {
  if (deltaDeg <= 0.001) return 0;
  return 1 + Math.floor(deltaDeg / ORBIT_STEP_DEG);
}

/**
 * Maps each of the 6 angular slots to a unique catalog index in ORBIT_CATALOG,
 * updating only the slot currently hidden behind the chest (90°) in strict FIFO chain order
 * so all 14 logos appear sequentially with zero duplicates or skips.
 */
export function computeSlotQueueIndices(
  handoffCount: number,
  catalogLength: number = ORBIT_CATALOG.length
): number[] {
  const safeCount = Math.max(0, handoffCount);
  const indices: number[] = [];

  for (let slot = 0; slot < ORBIT_SLOT_COUNT; slot++) {
    const firstPassAt = ORBIT_SLOT_COUNT - slot;
    if (safeCount < firstPassAt) {
      indices.push(slot % catalogLength);
    } else {
      const lastHandoffForSlot =
        firstPassAt + ORBIT_SLOT_COUNT * Math.floor((safeCount - firstPassAt) / ORBIT_SLOT_COUNT);
      indices.push((ORBIT_SLOT_COUNT - 1 + lastHandoffForSlot) % catalogLength);
    }
  }

  return indices;
}

/**
 * C¹-continuous DSLR-aperture-inspired radial reveal synchronized with the outer ring:
 * - Frame 01 (0.00–0.30s): compact radial cluster behind portrait (radiusScale = 0.50), crisp opaque badges
 * - Frame 02–03 (0.30–1.20s): curved spiral radial opening matching outer track scale (0.50 -> 1.00)
 * - Frame 04 (1.20s+): continuous constant-speed clockwise orbit at exact velocity match
 */
export function computeApertureRevealState(
  elapsedMs: number,
  orbitDegPerSec: number = 18
): ApertureRevealState {
  const tMs = Math.max(0, elapsedMs);

  if (tMs <= APERTURE_COMPACT_END_MS) {
    return {
      phase: "compact",
      radiusScale: 0.5,
      angleTwistDeg: -32,
      badgeScale: 0.84,
      orbitDeltaDeg: 0,
    };
  }

  const rampDurationSec = (APERTURE_OPEN_END_MS - APERTURE_COMPACT_END_MS) / 1000;
  const maxRampDeg = 0.5 * orbitDegPerSec * rampDurationSec;

  if (tMs < APERTURE_OPEN_END_MS) {
    const p = (tMs - APERTURE_COMPACT_END_MS) / (APERTURE_OPEN_END_MS - APERTURE_COMPACT_END_MS);
    const radiusEase = 1 - Math.pow(1 - p, 2.8);
    const twistEase = Math.pow(1 - p, 2.4);
    const badgeScaleEase = 1 - Math.pow(1 - p, 2.5);

    return {
      phase: "opening",
      radiusScale: Number((0.5 + 0.5 * radiusEase).toFixed(4)),
      angleTwistDeg: Number((-32 * twistEase).toFixed(3)),
      badgeScale: Number((0.84 + 0.16 * badgeScaleEase).toFixed(4)),
      orbitDeltaDeg: maxRampDeg * p * p,
    };
  }

  const postRampSec = (tMs - APERTURE_OPEN_END_MS) / 1000;
  return {
    phase: "orbit",
    radiusScale: 1,
    angleTwistDeg: 0,
    badgeScale: 1,
    orbitDeltaDeg: maxRampDeg + postRampSec * orbitDegPerSec,
  };
}
