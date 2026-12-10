import { RIPPLE_INTRO_DURATION_MS, computeRippleSoundGain } from "./ripplePhysics";

export const WATER_SPLASH_AUDIO_PATH = "/assets/aistudio/universfield-water-splash-229315_efbd4cf7.mp3";

interface ActiveVoice {
  stop: () => void;
}

let audioCtx: AudioContext | null = null;
let cachedArrayBuffer: ArrayBuffer | null = null;
let cachedDecodedBuffer: AudioBuffer | null = null;
let prefetchPromise: Promise<void> | null = null;
let activeVoice: ActiveVoice | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export function preloadWaterSplashAudio(): void {
  if (typeof window === "undefined" || prefetchPromise) return;
  prefetchPromise = fetch(WATER_SPLASH_AUDIO_PATH)
    .then((res) => {
      if (!res.ok) throw new Error(`Audio fetch status ${res.status}`);
      return res.arrayBuffer();
    })
    .then(async (buf) => {
      cachedArrayBuffer = buf;
      const ctx = getAudioContext();
      if (ctx && !cachedDecodedBuffer) {
        try {
          cachedDecodedBuffer = await ctx.decodeAudioData(buf.slice(0));
        } catch {
          // Decoding deferred until user click resumes AudioContext
        }
      }
    })
    .catch(() => {
      prefetchPromise = null;
    });
}

async function ensureDecodedBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (cachedDecodedBuffer) return cachedDecodedBuffer;
  try {
    if (!cachedArrayBuffer) {
      const res = await fetch(WATER_SPLASH_AUDIO_PATH);
      if (!res.ok) return null;
      cachedArrayBuffer = await res.arrayBuffer();
    }
    cachedDecodedBuffer = await ctx.decodeAudioData(cachedArrayBuffer.slice(0));
    return cachedDecodedBuffer;
  } catch {
    return null;
  }
}

function playFallbackHtmlAudio(durationMs: number): void {
  try {
    const audio = new Audio(WATER_SPLASH_AUDIO_PATH);
    audio.volume = 0.48;
    const startMs = performance.now();
    let rafId = 0;

    const fadeStep = () => {
      const elapsed = performance.now() - startMs;
      if (elapsed >= durationMs || audio.paused) {
        audio.pause();
        return;
      }
      audio.volume = Math.max(0, Math.min(1, computeRippleSoundGain(elapsed, durationMs, 0.48)));
      rafId = window.requestAnimationFrame(fadeStep);
    };

    activeVoice = {
      stop: () => {
        window.cancelAnimationFrame(rafId);
        audio.pause();
      },
    };

    void audio.play().then(() => {
      rafId = window.requestAnimationFrame(fadeStep);
    });
  } catch {
    // Ignore playback errors in restricted autoplay contexts
  }
}

/**
 * Plays the water splash audio right when clicking the portrait, starting at a gentle crisp
 * bubbling volume and gradually tapering down & dissolving across the ~5s ripple propagation.
 */
export async function playWaterSplashSound(
  durationMs: number = RIPPLE_INTRO_DURATION_MS
): Promise<void> {
  if (typeof window === "undefined") return;

  if (activeVoice) {
    activeVoice.stop();
    activeVoice = null;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    playFallbackHtmlAudio(durationMs);
    return;
  }

  try {
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
  } catch {
    // Continue to buffer check / fallback
  }

  const buffer = await ensureDecodedBuffer(ctx);
  if (!buffer) {
    playFallbackHtmlAudio(durationMs);
    return;
  }

  const now = ctx.currentTime;
  const totalSec = durationMs / 1000;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.5, now + 0.02);

  // Sample computeRippleSoundGain curve into GainNode so audio fade mirrors visual wave decay
  const curveSteps = 32;
  const fadeStartSec = 0.025;
  const curveValues = new Float32Array(curveSteps);
  for (let i = 0; i < curveSteps; i++) {
    const tMs = 25 + (i / (curveSteps - 1)) * (durationMs - 25);
    curveValues[i] = Math.max(0.0001, computeRippleSoundGain(tMs, durationMs, 0.5));
  }
  masterGain.gain.setValueCurveAtTime(curveValues, now + fadeStartSec, Math.max(0.2, totalSec - fadeStartSec));

  // Progressive high-frequency soften as the water ripple moves farther outward
  const distanceFilter = ctx.createBiquadFilter();
  distanceFilter.type = "lowpass";
  distanceFilter.frequency.setValueAtTime(6800, now);
  distanceFilter.frequency.exponentialRampToValueAtTime(340, now + totalSec);

  distanceFilter.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Primary splash burst (plays full 1.58s crisp splash cleanly)
  const splashSrc = ctx.createBufferSource();
  splashSrc.buffer = buffer;
  const splashGain = ctx.createGain();
  splashGain.gain.setValueAtTime(1.0, now);
  splashGain.gain.linearRampToValueAtTime(0.001, now + Math.max(0.4, buffer.duration));
  splashSrc.connect(splashGain);
  splashGain.connect(distanceFilter);
  splashSrc.start(now);

  // Soft trailing water wash blending smoothly from mid-splash through the remaining wave glide
  const washSrc = ctx.createBufferSource();
  washSrc.buffer = buffer;
  washSrc.loop = true;
  washSrc.loopStart = Math.min(0.28, buffer.duration * 0.25);
  washSrc.loopEnd = Math.max(washSrc.loopStart + 0.35, buffer.duration - 0.12);
  washSrc.playbackRate.setValueAtTime(0.76, now);

  const washGain = ctx.createGain();
  washGain.gain.setValueAtTime(0.0001, now);
  washGain.gain.linearRampToValueAtTime(0.42, now + 0.65);
  washGain.gain.exponentialRampToValueAtTime(0.0001, now + totalSec);

  washSrc.connect(washGain);
  washGain.connect(distanceFilter);
  washSrc.start(now + 0.35, washSrc.loopStart);
  washSrc.stop(now + totalSec + 0.05);

  let stopped = false;
  activeVoice = {
    stop: () => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), t);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        splashSrc.stop(t + 0.05);
        washSrc.stop(t + 0.05);
      } catch {
        // Ignore already-stopped nodes
      }
    },
  };
}
