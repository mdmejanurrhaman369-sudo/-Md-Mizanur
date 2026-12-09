import test from "node:test";
import assert from "node:assert/strict";
import { computeLetterRippleLiftPx, computeRippleState } from "./ripplePhysics";

test("computeRippleState expands smoothly over 5 seconds, carries with scroll, and fades toward bottom", () => {
  const start = computeRippleState(0, 900, 0, 0);
  const mid = computeRippleState(2500, 900, 0, 0);
  const end = computeRippleState(5000, 900, 300, 0.2);
  const bottom = computeRippleState(5000, 900, 900, 1);

  assert.equal(start.radiusPx, 0);
  assert.ok(mid.radiusPx > 400 && mid.radiusPx < 900);
  assert.equal(end.radiusPx, 1200);
  assert.ok(end.refractionPx >= 1 && end.refractionPx <= 3);
  assert.equal(bottom.opacity, 0);
});

test("computeLetterRippleLiftPx lifts each letter by 2–3px at crest and settles back to 0 cleanly", () => {
  assert.equal(computeLetterRippleLiftPx(200, 500, 90, 2.8), 0);
  const peak = computeLetterRippleLiftPx(500, 500, 90, 2.8);
  assert.ok(peak >= 2.5 && peak <= 3.0);
  const settled = computeLetterRippleLiftPx(700, 500, 90, 2.8);
  assert.equal(settled, 0);
});
