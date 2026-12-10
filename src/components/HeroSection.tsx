import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { BRAND_CONFIG, BRAND_LOGO_ASSETS, DICTIONARY, type Language } from "../data/portfolioData";
import { GoogleIcon, WhatsAppIcon } from "./BrandIcons";
import {
  INITIAL_SLOT_ANGLES_DEG,
  ORBIT_CATALOG,
  ORBIT_SLOT_COUNT,
  computeApertureRevealState,
  computeHandoffCount,
  computeSlotQueueIndices,
  type OrbitBrandItem,
} from "../utils/orbitQueue";
import { buildWhatsAppUrl } from "../utils/portfolioLogic";
import {
  RIPPLE_INTRO_DURATION_MS,
  computeLetterRippleLiftPx,
  computeRippleState,
} from "../utils/ripplePhysics";
import { playWaterSplashSound, preloadWaterSplashAudio } from "../utils/waterAudio";

interface HeroSectionProps {
  lang: Language;
  reducedMotion: boolean;
  onRippleProgress?: (detail: { radiusPx: number; opacity: number; refractionPx: number }) => void;
}

// Steady angular speed: 18 deg/s -> 20s per full circle, ~3.33s per hidden 60° chain swap
const ORBIT_DEG_PER_SEC = 18;
const INNER_LINE_DEG_PER_SEC = 34;

function OrbitBadgeGraphic({ brand }: { brand: OrbitBrandItem }) {
  if (brand.id === "google") {
    return <GoogleIcon className="w-full h-full select-none" />;
  }

  const src = BRAND_LOGO_ASSETS[brand.id];
  const isGemini = brand.id === "gemini";
  const isAiWeb = brand.id === "ai-web";

  return (
    <img
      src={src}
      alt={brand.name}
      loading="eager"
      decoding="sync"
      className={`w-full h-full object-contain select-none ${
        isGemini ? "scale-[1.48]" : isAiWeb ? "scale-[1.15]" : ""
      }`}
    />
  );
}

const LINE_MD = ["M", "D"];
const LINE_MIZANUR = ["M", "I", "Z", "A", "N", "U", "R"];
const LINE_RAHAMAN = ["R", "A", "H", "A", "M", "A", "N"];

export function HeroSection({ lang: _lang, reducedMotion }: HeroSectionProps) {
  const t = DICTIONARY.en.hero;
  const whatsappUrl = buildWhatsAppUrl(BRAND_CONFIG.whatsappNumber, t.hireMessage);

  const [handoffCount, setHandoffCount] = useState(0);
  const [rippleReplayTick, setRippleReplayTick] = useState(0);

  const heroSectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const outerTrackRef = useRef<SVGSVGElement>(null);
  const innerLineRef = useRef<SVGSVGElement>(null);
  const faceEffectRef = useRef<HTMLDivElement>(null);
  const orbitingLightRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null, null, null]);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const letterDistancesRef = useRef<number[]>([]);
  const radiusRef = useRef<number>(238);
  const handoffRef = useRef<number>(0);
  const scrollYRef = useRef<number>(0);
  const metricsRef = useRef<{ cx: number; cy: number; maxScroll: number; maxWaveR: number }>({
    cx: 860,
    cy: 340,
    maxScroll: 2400,
    maxWaveR: 1160,
  });

  // Preload all PNG brand logos & water splash audio so chain swaps and click audio play instantaneously
  useEffect(() => {
    preloadWaterSplashAudio();
    const preloaded: HTMLImageElement[] = [];
    for (const item of ORBIT_CATALOG) {
      if (item.id === "google") continue;
      const img = new Image();
      img.src = BRAND_LOGO_ASSETS[item.id];
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, []);

  // Measure radial distance & origin coordinates only on mount/resize (never inside 60fps rAF loop)
  useEffect(() => {
    const measureLayout = () => {
      const originEl = ringRef.current;
      if (!originEl) return;

      const rr = originEl.getBoundingClientRect();
      const ox = rr.left + rr.width * 0.5;
      const oy = rr.top + rr.height * 0.42;

      const shellEl = originEl.closest(".site-shell");
      const shellRect = shellEl?.getBoundingClientRect();
      const cx = ox - (shellRect ? shellRect.left : 0);
      const cy = oy - (shellRect ? shellRect.top : -window.scrollY);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const maxWaveR = window.innerWidth >= 900 ? 1160 : 680;
      metricsRef.current = { cx, cy, maxScroll, maxWaveR };

      const rootEl = document.documentElement;
      rootEl.style.setProperty("--ripple-cx", `${cx.toFixed(1)}px`);
      rootEl.style.setProperty("--ripple-cy", `${cy.toFixed(1)}px`);
      rootEl.style.setProperty("--ripple-d", `${(maxWaveR * 2).toFixed(0)}px`);

      letterDistancesRef.current = letterRefs.current.map((el) => {
        if (!el) return 420;
        const lr = el.getBoundingClientRect();
        const lx = lr.left + lr.width * 0.5;
        const ly = lr.top + lr.height * 0.5;
        return Math.hypot(lx - ox, ly - oy);
      });
    };

    const rafMeasure = window.requestAnimationFrame(measureLayout);
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureLayout, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafMeasure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureLayout);
    };
  }, []);

  // Drive synced Aperture Orbit Reveal (0-0.3s compact, 0.3-1.2s curved expand, 1.2s+ continuous) + inner rotating arc + behind-head ripple
  useEffect(() => {
    const ringEl = ringRef.current;
    if (!ringEl) return;

    const positionSlots = (elapsedMs: number) => {
      const r = radiusRef.current;
      const aperture = computeApertureRevealState(elapsedMs, ORBIT_DEG_PER_SEC);
      const slotR = r * aperture.radiusScale;
      ringEl.setAttribute("data-aperture-phase", aperture.phase);

      let upperAngleRad = (-90 * Math.PI) / 180;
      let bestUpperDist = Infinity;

      // Outer circular track scales identically with badges so every badge stays pinned right onto the line
      if (outerTrackRef.current) {
        outerTrackRef.current.style.transform = `scale(${aperture.radiusScale.toFixed(4)})`;
      }

      for (let i = 0; i < ORBIT_SLOT_COUNT; i++) {
        const el = slotRefs.current[i];
        const deg = (INITIAL_SLOT_ANGLES_DEG[i] + aperture.orbitDeltaDeg + aperture.angleTwistDeg) % 360;
        const angleRad = (deg * Math.PI) / 180;
        const x = slotR * Math.cos(angleRad);
        const y = slotR * Math.sin(angleRad);

        // Badges stay 100% opaque, sharp, zero blur, and pinned directly onto the outer orbit line
        if (el) {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${aperture.badgeScale.toFixed(3)})`;
        }

        const distToTop = Math.abs((((deg - 270) % 360) + 540) % 360 - 180);
        if (distToTop < bestUpperDist) {
          bestUpperDist = distToTop;
          upperAngleRad = angleRad;
        }
      }

      const elapsedSec = elapsedMs / 1000;
      if (innerLineRef.current) {
        const innerDeg = (elapsedSec * INNER_LINE_DEG_PER_SEC) % 360;
        innerLineRef.current.style.transform = `rotate(${innerDeg.toFixed(2)}deg)`;
      }

      if (faceEffectRef.current) {
        const lx = 50 + 18 * Math.cos(upperAngleRad);
        const ly = 20 + 10 * Math.sin(upperAngleRad);
        faceEffectRef.current.style.setProperty("--lx", `${lx.toFixed(1)}%`);
        faceEffectRef.current.style.setProperty("--ly", `${ly.toFixed(1)}%`);
      }

      if (orbitingLightRef.current) {
        const bx = 50 + 32 * Math.cos(upperAngleRad);
        const by = 40 + 22 * Math.sin(upperAngleRad);
        const cycleWave = 0.22 + 0.14 * (0.5 + 0.5 * Math.sin(elapsedSec * 1.9));
        orbitingLightRef.current.style.setProperty("--bx", `${bx.toFixed(1)}%`);
        orbitingLightRef.current.style.setProperty("--by", `${by.toFixed(1)}%`);
        orbitingLightRef.current.style.opacity = `${cycleWave.toFixed(3)}`;
      }

      return aperture.orbitDeltaDeg;
    };

    const syncRadius = () => {
      radiusRef.current = ringEl.clientWidth / 2;
      if (reducedMotion) {
        positionSlots(2000);
      }
    };

    syncRadius();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncRadius) : null;
    ro?.observe(ringEl);
    window.addEventListener("resize", syncRadius, { passive: true });

    if (reducedMotion) {
      handoffRef.current = 0;
      setHandoffCount(0);
      positionSlots(2000);
      for (const el of letterRefs.current) {
        if (el) el.style.transform = "";
      }
      return () => {
        ro?.disconnect();
        window.removeEventListener("resize", syncRadius);
      };
    }

    let rafId = 0;
    let startTime: number | null = null;
    let rippleStart: number | null = null;
    let smoothScrollCarry = 0;
    let lettersReset = false;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      if (rippleStart === null) rippleStart = now;

      const elapsedMs = now - startTime;
      const orbitDeltaDeg = positionSlots(elapsedMs);

      const nextHandoff = computeHandoffCount(orbitDeltaDeg);
      if (nextHandoff !== handoffRef.current) {
        handoffRef.current = nextHandoff;
        setHandoffCount(nextHandoff);
      }

      // Compute 5s behind-head water ripple wave + eased scroll carry with zero layout reads
      const rippleElapsed = now - rippleStart;
      const { maxScroll, maxWaveR } = metricsRef.current;
      const targetScrollY = scrollYRef.current;
      smoothScrollCarry += (targetScrollY * 0.72 - smoothScrollCarry) * 0.09;
      const scrollRatio = Math.min(1, targetScrollY / maxScroll);

      const waveState = computeRippleState(rippleElapsed, maxWaveR, smoothScrollCarry, scrollRatio);

      const rootEl = document.documentElement;
      const scaleRatio = Math.min(1.8, Math.max(0.02, waveState.radiusPx / maxWaveR));
      rootEl.style.setProperty("--ripple-s", scaleRatio.toFixed(4));
      rootEl.style.setProperty("--ripple-op", `${waveState.opacity}`);

      const introActive = rippleElapsed <= RIPPLE_INTRO_DURATION_MS + 350;
      const dists = letterDistancesRef.current;
      if (introActive) {
        lettersReset = false;
        for (let idx = 0; idx < letterRefs.current.length; idx++) {
          const span = letterRefs.current[idx];
          if (!span) continue;
          const dist = dists[idx] ?? 420;
          const liftPx = computeLetterRippleLiftPx(waveState.radiusPx, dist, 118, 3.2);
          span.style.transform = liftPx > 0.05 ? `translate3d(0, -${liftPx}px, 0)` : "";
        }
      } else if (!lettersReset) {
        lettersReset = true;
        for (const span of letterRefs.current) {
          if (span) span.style.transform = "";
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", syncRadius);
    };
  }, [reducedMotion, rippleReplayTick]);

  const activeQueueIndices = computeSlotQueueIndices(handoffCount, ORBIT_CATALOG.length);

  let runningLetterIdx = 0;

  return (
    <section
      ref={heroSectionRef}
      id="home"
      className="relative pt-28 pb-1 min-[375px]:pt-28 sm:pt-32 min-[900px]:pt-28 sm:pb-2 lg:pt-28 lg:pb-3 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left 50%: Barlow Condensed 3-Line Display Name + Single-Row View Work & WhatsApp 24/7 */}
          <div className="min-[900px]:col-span-6 flex flex-col items-start relative z-20">
            <h1
              aria-label="MD MIZANUR RAHAMAN"
              className="flex flex-col items-start select-none w-full uppercase"
            >
              {/* Line 1: MD in smaller SemiBold accent, raised ~5px */}
              <span
                aria-hidden="true"
                className="font-display font-semibold text-[clamp(2.1rem,10.5vw,3.95rem)] leading-[0.86] tracking-[0.04em] text-[var(--accent)] -translate-y-[5px] inline-flex"
              >
                {LINE_MD.map((ch) => {
                  const idx = runningLetterIdx++;
                  return (
                    <span
                      key={`md-${idx}`}
                      ref={(el) => {
                        letterRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>

              {/* Line 2: MIZANUR in large solid ExtraBold (White dark / Near-Black light) */}
              <span
                aria-hidden="true"
                className="font-display font-extrabold text-[clamp(3.35rem,17.5vw,7.35rem)] leading-[0.83] tracking-[0.02em] text-[#0a1f18] dark:text-white inline-flex"
              >
                {LINE_MIZANUR.map((ch) => {
                  const idx = runningLetterIdx++;
                  return (
                    <span
                      key={`miz-${idx}`}
                      ref={(el) => {
                        letterRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>

              {/* Line 3: RAHAMAN ~6% larger, transparent fill + crisp emerald/mint outline, stays 1-line at 320px */}
              <span
                aria-hidden="true"
                className="hero-rahaman-outline font-display font-extrabold text-[clamp(3.55rem,18.6vw,7.8rem)] leading-[0.82] tracking-[0.02em] inline-flex whitespace-nowrap text-[#047857] dark:text-[#2fd6a1]"
                style={{
                  WebkitTextStrokeWidth: "2px",
                  WebkitTextStrokeColor: "currentColor",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {LINE_RAHAMAN.map((ch) => {
                  const idx = runningLetterIdx++;
                  return (
                    <span
                      key={`rah-${idx}`}
                      ref={(el) => {
                        letterRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            </h1>

            {/* View Work + WhatsApp 24/7 Available strictly side-by-side on ONE row down to 320px */}
            <div className="mt-6 sm:mt-8 flex flex-nowrap items-center gap-2 sm:gap-3.5 w-full min-[900px]:w-auto">
              <a
                href="#work"
                className="btn-mint font-sub flex-1 min-[900px]:flex-none min-h-[44px] sm:min-h-[48px] px-3 sm:px-7 py-2.5 sm:py-3 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[13px] min-[375px]:text-sm sm:text-base font-semibold text-white whitespace-nowrap active:scale-95"
              >
                <span className="text-white">{t.viewWork}</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-white" aria-hidden="true" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-mint font-nav-stylish wa-24h-pill flex-1 min-[900px]:flex-none min-h-[44px] sm:min-h-[48px] px-2.5 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[12px] min-[375px]:text-[13px] sm:text-[15px] font-semibold whitespace-nowrap active:scale-95 group"
              >
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                  <WhatsAppIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
                <span>{t.liveVoiceBtn}</span>
              </a>
            </div>
          </div>

          {/* Right 50%: Stationary 3D Layered Portrait Stage with Aperture Orbit Reveal + 6-Slot Chain */}
          <div className="min-[900px]:col-span-6 flex flex-col items-center justify-end relative pt-4 min-[900px]:pt-4">
            <div
              onClick={() => {
                if (!reducedMotion) {
                  setRippleReplayTick((n) => n + 1);
                  void playWaterSplashSound(RIPPLE_INTRO_DURATION_MS);
                }
              }}
              className="relative flex items-end justify-center w-[288px] h-[312px] min-[375px]:w-[358px] min-[375px]:h-[388px] sm:w-[464px] sm:h-[496px] lg:w-[526px] lg:h-[560px] cursor-pointer touch-manipulation"
            >
              {/* Layer 0 (z-[5], BACKMOST): Soft Feathered Studio Back Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-14 sm:-inset-20 z-[5]"
                style={{
                  background:
                    "radial-gradient(circle 46% at 50% 48%, rgba(47, 214, 161, 0.24) 0%, rgba(47, 214, 161, 0.11) 44%, transparent 74%)",
                }}
              />

              {/* Layer 1 (z-10, MIDDLE — Behind Stationary Portrait): Outer Ring + Inner Rotating Line + 6 Crisp Pinned Badges */}
              <div
                aria-label={t.orbitAria}
                data-testid="hero-orbit-stage"
                className="pointer-events-none absolute inset-x-0 bottom-[64px] min-[375px]:bottom-[81px] sm:bottom-[101px] lg:bottom-[110px] flex justify-center z-10"
              >
                <div
                  ref={ringRef}
                  className="relative w-[216px] h-[216px] min-[375px]:w-[272px] min-[375px]:h-[272px] sm:w-[356px] sm:h-[356px] lg:w-[408px] lg:h-[408px] rounded-full"
                >
                  {/* z-[1] Ring Tracks Strictly Behind Solid White Badges So Track Lines Never Cut Over Badges */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full z-[1] pointer-events-none"
                  >
                    {/* Outer thin orbit track expanding smoothly with badges so badges stay pinned onto the ring */}
                    <svg
                      ref={outerTrackRef}
                      viewBox="0 0 200 200"
                      className="absolute inset-0 w-full h-full overflow-visible will-change-transform"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="99.4"
                        fill="none"
                        stroke="var(--accent)"
                        strokeOpacity="0.32"
                        strokeWidth="0.9"
                      />
                    </svg>

                    {/* Inner circular track + ONE rotating crisp green arc line inside the badges */}
                    <svg
                      ref={innerLineRef}
                      viewBox="0 0 200 200"
                      data-testid="hero-inner-ring"
                      className="absolute inset-[18.5%] w-[63%] h-[63%] overflow-visible"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="99"
                        fill="none"
                        stroke="var(--accent)"
                        strokeOpacity="0.28"
                        strokeWidth="0.95"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="99"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2.35"
                        strokeLinecap="round"
                        strokeDasharray="104 520"
                      />
                    </svg>
                  </div>

                  {/* Soft ambient light moving gently with the active incoming orbit badge (zero hard beams) */}
                  <div
                    ref={orbitingLightRef}
                    data-testid="hero-moving-light"
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 z-[2] rounded-full blur-xl opacity-25 transition-opacity duration-300"
                    style={{
                      background:
                        "radial-gradient(circle 42% at var(--bx, 50%) var(--by, 24%), rgba(167, 243, 208, 0.55) 0%, rgba(47, 214, 161, 0.24) 44%, transparent 74%)",
                    }}
                  />

                  {/* z-[10] 6 Solid Crisp Upright Orbit Badges (5 Visible Outside + 1 Hidden Behind Solid Chest at 90°) */}
                  {activeQueueIndices.map((queueIdx, slotIndex) => {
                    const brand = ORBIT_CATALOG[queueIdx];
                    const initRad = ((INITIAL_SLOT_ANGLES_DEG[slotIndex] - 32) * Math.PI) / 180;
                    const initR = 238 * 0.5;

                    return (
                      <div
                        key={slotIndex}
                        ref={(el) => {
                          slotRefs.current[slotIndex] = el;
                        }}
                        data-orbit-slot={slotIndex}
                        data-brand-id={brand.id}
                        className="orbit-slot-node absolute left-1/2 top-1/2 z-[10] will-change-transform"
                        style={{
                          transform: `translate3d(${(initR * Math.cos(initRad)).toFixed(2)}px, ${(initR * Math.sin(initRad)).toFixed(2)}px, 0) translate(-50%, -50%) scale(0.84)`,
                        }}
                      >
                        <div className="relative flex items-center justify-center">
                          {/* Crisp rotating outer orbital arc ring hugging around each circular logo badge */}
                          <svg
                            viewBox="0 0 64 64"
                            aria-hidden="true"
                            className={`pointer-events-none absolute -inset-[5px] w-[calc(100%+10px)] h-[calc(100%+10px)] overflow-visible ${
                              reducedMotion ? "" : "animate-[spin_6.5s_linear_infinite]"
                            }`}
                          >
                            <circle
                              cx="32"
                              cy="32"
                              r="30.5"
                              fill="none"
                              stroke="var(--accent)"
                              strokeOpacity="0.22"
                              strokeWidth="1"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="30.5"
                              fill="none"
                              stroke="var(--accent)"
                              strokeOpacity="0.88"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeDasharray="38 160"
                            />
                          </svg>

                          {/* Solid 100% opaque white badge circle with zero blur so ring line never bleeds through */}
                          <div
                            aria-label={brand.name}
                            className={`relative z-[2] w-[32px] h-[32px] min-[375px]:w-[36px] min-[375px]:h-[36px] sm:w-[42px] sm:h-[42px] lg:w-[46px] lg:h-[46px] rounded-full bg-white overflow-hidden flex items-center justify-center shadow-[0_6px_18px_rgba(4,24,18,0.16)] ring-1 ring-[var(--accent)]/45 ${
                              brand.id === "ai-web" ? "p-1" : "p-1.5"
                            }`}
                          >
                            <OrbitBadgeGraphic brand={brand} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Layer 2 (z-[14]): Wide Soft Theme-Matched Glow Behind Waist */}
              <div
                aria-hidden="true"
                data-testid="hero-floor-pool"
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[2px] w-[280px] h-[74px] sm:w-[390px] sm:h-[98px] lg:w-[450px] lg:h-[114px] z-[14] rounded-full blur-md"
                style={{
                  background:
                    "radial-gradient(ellipse 50% 48% at 50% 54%, rgba(167, 243, 208, 0.58) 0%, rgba(110, 231, 183, 0.28) 46%, transparent 78%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden dark:block absolute left-1/2 -translate-x-1/2 bottom-[2px] w-[280px] h-[74px] sm:w-[390px] sm:h-[98px] lg:w-[450px] lg:h-[114px] z-[15] rounded-full blur-md"
                style={{
                  background:
                    "radial-gradient(ellipse 50% 48% at 50% 54%, rgba(22, 130, 96, 0.48) 0%, rgba(16, 95, 70, 0.22) 50%, transparent 78%)",
                }}
              />

              {/* Layer 3 (z-20, FOREGROUND): Stationary Sharp Portrait Cutout — Bottom 15% Smooth Fade + 100% Opaque Chest Over 90° Handoff */}
              <div
                data-testid="hero-tilt-frame"
                className="relative z-20 w-[184px] h-[244px] min-[375px]:w-[232px] min-[375px]:h-[308px] sm:w-[300px] sm:h-[400px] lg:w-[340px] lg:h-[452px] select-none pointer-events-none overflow-hidden"
                style={{
                  filter: "drop-shadow(0 12px 24px rgba(6, 20, 15, 0.16))",
                }}
              >
                <img
                  src={BRAND_CONFIG.photoPath}
                  alt={t.portraitAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top translate-x-[2px] contrast-[1.04] saturate-[1.06]"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, #000 0%, #000 85%, rgba(0,0,0,0.7) 91%, rgba(0,0,0,0.25) 96.5%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, #000 0%, #000 85%, rgba(0,0,0,0.7) 91%, rgba(0,0,0,0.25) 96.5%, transparent 100%)",
                  }}
                />
                {/* Subtle studio key-light sheen masked strictly onto foreground portrait */}
                <div
                  ref={faceEffectRef}
                  aria-hidden="true"
                  data-testid="hero-face-light"
                  className="pointer-events-none absolute inset-0 translate-x-[2px] mix-blend-soft-light opacity-75"
                  style={{
                    background:
                      "radial-gradient(circle 120px at var(--lx, 50%) var(--ly, 20%), rgba(167, 243, 208, 0.42) 0%, rgba(47, 214, 161, 0.14) 48%, transparent 78%)",
                    WebkitMaskImage: `url(${BRAND_CONFIG.photoPath})`,
                    maskImage: `url(${BRAND_CONFIG.photoPath})`,
                    WebkitMaskSize: "cover",
                    maskSize: "cover",
                    WebkitMaskPosition: "center top",
                    maskPosition: "center top",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
