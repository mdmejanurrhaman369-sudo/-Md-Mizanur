import test from "node:test";
import assert from "node:assert/strict";
import {
  base64ToFloat32,
  downsampleFloat32,
  float32ToInt16Base64,
} from "./audioPcm";

test("float32ToInt16Base64 and base64ToFloat32 round-trip PCM samples accurately", () => {
  const input = new Float32Array([0, 0.5, -0.5, 0.99, -0.99]);
  const b64 = float32ToInt16Base64(input);
  assert.ok(b64.length > 0);

  const decoded = base64ToFloat32(b64);
  assert.equal(decoded.length, input.length);
  for (let i = 0; i < input.length; i++) {
    assert.ok(Math.abs(decoded[i] - input[i]) < 0.001);
  }
});

test("downsampleFloat32 converts 48kHz audio buffer down to 16kHz length", () => {
  const buffer48k = new Float32Array(4800).fill(0.25);
  const buffer16k = downsampleFloat32(buffer48k, 48000, 16000);
  assert.equal(buffer16k.length, 1600);
  assert.ok(Math.abs(buffer16k[0] - 0.25) < 0.0001);
});
