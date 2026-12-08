import test from "node:test";
import assert from "node:assert/strict";
import {
  ORBIT_CATALOG,
  computeHandoffCount,
  computeOrbitSlots,
  computeSlotQueueIndices,
  hasBadgeRotatingRing,
} from "./orbitQueue";

test("ORBIT_CATALOG contains all 14 distinct brands including separate Google and Google Ads", () => {
  assert.equal(ORBIT_CATALOG.length, 14);
  const ids = new Set(ORBIT_CATALOG.map((item) => item.id));
  assert.equal(ids.size, 14);
  assert.ok(ids.has("google"));
  assert.ok(ids.has("google-ads"));
  assert.ok(ids.has("deepseek"));
  assert.ok(ids.has("grok"));
  assert.ok(ids.has("meta"));
  assert.ok(ids.has("facebook"));
  assert.ok(ids.has("youtube"));
  assert.ok(ids.has("instagram"));
  assert.ok(ids.has("whatsapp"));
  assert.ok(ids.has("ai-web"));
  assert.ok(ids.has("openai"));
  assert.ok(ids.has("claude"));
  assert.ok(ids.has("gemini"));
  assert.ok(ids.has("perplexity"));
});

test("6 orbit slots remain strictly 60 degrees apart with 5 visible outside and 1 at 90° initially", () => {
  for (const delta of [0, 17, 59.9, 60, 120, 180, 360, 777.5]) {
    const slots = computeOrbitSlots(delta);
    assert.equal(slots.length, 6);
    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      const diff = (slots[next].angleDeg - slots[i].angleDeg + 360) % 360;
      assert.ok(Math.abs(diff - 60) < 1e-6);
    }
  }

  const initial = computeOrbitSlots(0);
  assert.equal(initial[4].angleDeg, 90);
  assert.deepEqual(
    initial.filter((s) => s.angleDeg !== 90).map((s) => s.angleDeg),
    [210, 270, 330, 30, 150]
  );
});

test("Hidden handoff swaps exactly one badge at 90° (Claude -> Google Ads first) while the other 5 stay intact", () => {
  const before = computeOrbitSlots(59.9);
  assert.deepEqual(
    before.map((s) => s.brand.id),
    ["deepseek", "grok", "openai", "claude", "google", "meta"]
  );

  const atHandoff = computeOrbitSlots(60);
  assert.equal(atHandoff[3].angleDeg, 90);
  assert.equal(atHandoff[3].brand.id, "google-ads");
  assert.equal(atHandoff[0].brand.id, "deepseek");
  assert.equal(atHandoff[1].brand.id, "grok");
  assert.equal(atHandoff[2].brand.id, "openai");
  assert.equal(atHandoff[4].brand.id, "google");
  assert.equal(atHandoff[5].brand.id, "meta");
});

test("Every handoff triggers once per 60° pass, keeps all 6 active logos unique, and cycles all 14 before repeating", () => {
  assert.equal(computeHandoffCount(0), 0);
  assert.equal(computeHandoffCount(59.99), 0);
  assert.equal(computeHandoffCount(60), 1);
  assert.equal(computeHandoffCount(119.99), 1);
  assert.equal(computeHandoffCount(120), 2);

  const seenOrder: string[] = [
    ...computeOrbitSlots(0).map((s) => s.brand.id),
  ];

  for (let h = 1; h <= 20; h++) {
    const prev = computeSlotQueueIndices(h - 1);
    const curr = computeSlotQueueIndices(h);

    const diffs = [0, 1, 2, 3, 4, 5].filter((s) => prev[s] !== curr[s]);
    assert.equal(diffs.length, 1);
    assert.equal(new Set(curr).size, 6);

    if (h <= 8) {
      const changedSlot = diffs[0];
      seenOrder.push(ORBIT_CATALOG[curr[changedSlot]].id);
    }
  }

  assert.equal(seenOrder.length, 14);
  assert.equal(new Set(seenOrder).size, 14);

  const h8 = computeSlotQueueIndices(8);
  const h9 = computeSlotQueueIndices(9);
  const diff9 = [0, 1, 2, 3, 4, 5].find((s) => h8[s] !== h9[s])!;
  assert.equal(ORBIT_CATALOG[h9[diff9]].id, "deepseek");
});

test("Alternating 3 of 6 slots (0, 2, 4) carry the rotating badge ring while skipped slots (1, 3, 5) do not", () => {
  const results = [0, 1, 2, 3, 4, 5].map((slot) => hasBadgeRotatingRing(slot));
  assert.deepEqual(results, [true, false, true, false, true, false]);
  assert.equal(results.filter(Boolean).length, 3);
  assert.equal(hasBadgeRotatingRing(-1), false);
  assert.equal(hasBadgeRotatingRing(6), false);
});
