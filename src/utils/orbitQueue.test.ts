import test from "node:test";
import assert from "node:assert/strict";
import {
  APERTURE_COMPACT_END_MS,
  APERTURE_OPEN_END_MS,
  INITIAL_SLOT_ANGLES_DEG,
  ORBIT_CATALOG,
  ORBIT_SLOT_COUNT,
  ORBIT_STEP_DEG,
  computeApertureRevealState,
  computeHandoffCount,
  computeSlotQueueIndices,
} from "./orbitQueue";

test("ORBIT_CATALOG contains all 14 distinct brands including separate Google and Google Ads", () => {
  assert.equal(ORBIT_CATALOG.length, 14);
  const ids = new Set(ORBIT_CATALOG.map((item) => item.id));
  assert.equal(ids.size, 14);
  assert.equal(ids.has("google"), true);
  assert.equal(ids.has("google-ads"), true);
});

test("6 orbit slots remain strictly 60 degrees apart with 5 visible outside and slot 5 hidden at 90°", () => {
  assert.equal(ORBIT_SLOT_COUNT, 6);
  assert.equal(ORBIT_STEP_DEG, 60);
  assert.deepEqual([...INITIAL_SLOT_ANGLES_DEG], [150, 210, 270, 330, 30, 90]);
  assert.equal(INITIAL_SLOT_ANGLES_DEG[5], 90);
});

test("Hidden handoff swaps only the 90° slot behind torso in sequential FIFO chain order", () => {
  assert.equal(computeHandoffCount(0), 0);
  assert.equal(computeHandoffCount(0.5), 1);
  assert.equal(computeHandoffCount(60), 2);
  assert.equal(computeHandoffCount(120), 3);

  const initial = computeSlotQueueIndices(0);
  assert.deepEqual(initial, [0, 1, 2, 3, 4, 5]);
  assert.equal(ORBIT_CATALOG[initial[5]].id, "google-ads");

  const firstHandoff = computeSlotQueueIndices(1);
  assert.deepEqual(firstHandoff, [0, 1, 2, 3, 4, 6]);
  assert.equal(ORBIT_CATALOG[firstHandoff[5]].id, "openai");
});

test("Every handoff triggers once per 60° pass, keeps all 6 active logos unique, and cycles all 14 without skipping", () => {
  const seenBrands = new Set<string>();

  for (let h = 0; h <= 20; h++) {
    const slots = computeSlotQueueIndices(h);
    assert.equal(new Set(slots).size, 6, `Handoff ${h} produced duplicate active logos`);
    for (const idx of slots) {
      seenBrands.add(ORBIT_CATALOG[idx].id);
    }
  }

  assert.equal(seenBrands.size, 14);
});

test("DSLR-aperture reveal maintains C1 continuity across 0-0.30s compact, 0.30-1.20s opening, and 1.20s+ orbit", () => {
  const f0 = computeApertureRevealState(0, 18);
  const f1End = computeApertureRevealState(APERTURE_COMPACT_END_MS, 18);
  assert.equal(f0.phase, "compact");
  assert.equal(f1End.phase, "compact");
  assert.equal(f1End.radiusScale, 0.5);
  assert.equal(f1End.orbitDeltaDeg, 0);

  const fMid = computeApertureRevealState(750, 18);
  assert.equal(fMid.phase, "opening");
  assert.ok(fMid.radiusScale > 0.5 && fMid.radiusScale < 1);
  assert.ok(fMid.angleTwistDeg < 0 && fMid.angleTwistDeg > -32);

  const fBeforeLock = computeApertureRevealState(APERTURE_OPEN_END_MS - 1, 18);
  const fLock = computeApertureRevealState(APERTURE_OPEN_END_MS, 18);
  const fAfterLock = computeApertureRevealState(APERTURE_OPEN_END_MS + 1000, 18);
  assert.equal(fLock.phase, "orbit");
  assert.equal(fLock.radiusScale, 1);
  assert.equal(fLock.angleTwistDeg, 0);
  assert.ok(Math.abs(fLock.orbitDeltaDeg - fBeforeLock.orbitDeltaDeg) < 0.1);
  assert.equal(Number((fAfterLock.orbitDeltaDeg - fLock.orbitDeltaDeg).toFixed(4)), 18);
});
