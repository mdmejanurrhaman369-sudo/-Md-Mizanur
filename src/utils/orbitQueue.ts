export type OrbitBrandId =
  | "deepseek"
  | "meta"
  | "grok"
  | "google"
  | "google-ads"
  | "facebook"
  | "youtube"
  | "instagram"
  | "whatsapp"
  | "ai-web"
  | "openai"
  | "claude"
  | "gemini"
  | "perplexity";

export interface OrbitBrandItem {
  id: OrbitBrandId;
  name: string;
}

/**
 * Full 14-logo brand cycle (Google and Google Ads are distinct entries).
 * Slots start with [DeepSeek, Meta, Grok AI, Google], so the very first
 * hidden handoff behind the shirt retires Meta and introduces Google Ads,
 * then walks through every remaining brand before repeating.
 */
export const ORBIT_CATALOG: readonly OrbitBrandItem[] = [
  { id: "deepseek", name: "DeepSeek" },
  { id: "grok", name: "Grok AI" },
  { id: "openai", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
  { id: "google", name: "Google" },
  { id: "meta", name: "Meta" },
  { id: "google-ads", name: "Google Ads" },
  { id: "facebook", name: "Facebook" },
  { id: "youtube", name: "YouTube" },
  { id: "instagram", name: "Instagram" },
  { id: "whatsapp", name: "WhatsApp" },
  { id: "ai-web", name: "AI Website Builder" },
  { id: "gemini", name: "Gemini" },
  { id: "perplexity", name: "Perplexity" },
] as const;

export const ORBIT_SLOT_COUNT = 6;

// Six evenly spaced orbit positions (60° apart): 5 sit cleanly outside the portrait (210°, 270°, 330°, 30°, 150°)
// while the 6th sits hidden inside the opaque shirt (90°) to retire the old logo and emerge with the next brand.
export const INITIAL_SLOT_ANGLES_DEG = [210, 270, 330, 30, 90, 150] as const;

// Angle (6 o'clock) where the whole badge sits behind the opaque shirt torso
export const HANDOFF_CENTER_ANGLE_DEG = 90;

/**
 * Only 3 alternating orbit slots (0, 2, 4 — skipping 1, 3, 5) carry a rotating
 * glowing ring around the AI badge so not every badge spins individually.
 */
export function hasBadgeRotatingRing(slotIndex: number): boolean {
  return slotIndex >= 0 && slotIndex < ORBIT_SLOT_COUNT && slotIndex % 2 === 0;
}

export interface ComputedOrbitSlot {
  slotIndex: number;
  angleDeg: number;
  queueIndex: number;
  brand: OrbitBrandItem;
}

/**
 * Total hidden handoffs that have occurred after advancing `deltaDeg >= 0` clockwise.
 * First crossing occurs at deltaDeg = 60 (when slot 3 moves from 30° -> 90°),
 * and subsequent handoffs occur strictly every 60° thereafter.
 */
export function computeHandoffCount(deltaDeg: number): number {
  if (deltaDeg < 60) return 0;
  return Math.floor((deltaDeg - 60) / 60) + 1;
}

/**
 * Computes which queue item index each of the 6 orbit slots currently holds
 * after `handoffCount` hidden handoffs behind the portrait shirt.
 */
// 1-based pass order in which each slot reaches 90° clockwise:
// slot 3 (30°) -> 1st, slot 2 (330°) -> 2nd, slot 1 (270°) -> 3rd, slot 0 (210°) -> 4th, slot 5 (150°) -> 5th, slot 4 (90°) -> 6th
const SLOT_FIRST_HANDOFF: readonly [number, number, number, number, number, number] = [4, 3, 2, 1, 6, 5];

export function computeSlotQueueIndices(
  handoffCount: number,
  catalogLength: number = ORBIT_CATALOG.length
): [number, number, number, number, number, number] {
  const safeCount = Math.max(0, Math.floor(handoffCount));
  const indices: [number, number, number, number, number, number] = [0, 1, 2, 3, 4, 5];

  for (let slot = 0; slot < ORBIT_SLOT_COUNT; slot++) {
    const firstH = SLOT_FIRST_HANDOFF[slot];
    if (safeCount >= firstH) {
      const lastH = safeCount - ((safeCount - firstH) % ORBIT_SLOT_COUNT);
      indices[slot] = (5 + lastH) % catalogLength;
    }
  }

  return indices;
}

/**
 * Returns the exact 6 active slots spaced 60° apart for any clockwise rotation offset `deltaDeg >= 0`.
 */
export function computeOrbitSlots(deltaDeg: number): ComputedOrbitSlot[] {
  const safeDelta = Math.max(0, deltaDeg);
  const handoffCount = computeHandoffCount(safeDelta);
  const queueIndices = computeSlotQueueIndices(handoffCount, ORBIT_CATALOG.length);

  return INITIAL_SLOT_ANGLES_DEG.map((startDeg, slotIndex) => {
    const angleDeg = ((startDeg + safeDelta) % 360 + 360) % 360;
    const queueIndex = queueIndices[slotIndex];
    return {
      slotIndex,
      angleDeg,
      queueIndex,
      brand: ORBIT_CATALOG[queueIndex],
    };
  });
}
