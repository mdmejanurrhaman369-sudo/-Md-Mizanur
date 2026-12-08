import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Languages } from "lucide-react";
import { BRAND_CONFIG, BRAND_LOGO_ASSETS, DICTIONARY, type Language } from "../data/portfolioData";
import { GoogleIcon } from "./BrandIcons";
import {
  INITIAL_SLOT_ANGLES_DEG,
  ORBIT_CATALOG,
  ORBIT_SLOT_COUNT,
  computeHandoffCount,
  computeSlotQueueIndices,
  hasBadgeRotatingRing,
  type OrbitBrandItem,
} from "../utils/orbitQueue";

interface HeroSectionProps {
  lang: Language;
  reducedMotion: boolean;
}

// Steady angular speed: 18 deg/s -> 20s per full circle, ~3.33s per hidden 60° handoff
const ORBIT_DEG_PER_SEC = 18;
// Counter-rotating inner smaller ring angular speed (deg/s)
const INNER_RING_DEG_PER_SEC = -30;
// Individual rotating ring angular speed on alternating 3 of 6 badges (deg/s)
const BADGE_RING_DEG_PER_SEC = 72;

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
      decoding="async"
      className={`w-full h-full object-contain select-none ${
        isGemini ? "scale-[1.48]" : isAiWeb ? "scale-[1.15]" : ""
      }`}
    />
  );
}

export function HeroSection({ lang: _lang, reducedMotion }: HeroSectionProps) {
  const t = DICTIONARY.en.hero;
  const [handoffCount, setHandoffCount] = useState(0);

  const ringRef = useRef<HTMLDivElement>(null);
  const outerArcRef = useRef<SVGSVGElement>(null);
  const innerRingRef = useRef<SVGSVGElement>(null);
  const headLightRef = useRef<HTMLDivElement>(null);
  const faceEffectRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null, null, null]);
  const badgeRingRefs = useRef<Array<SVGSVGElement | null>>([null, null, null, null, null, null]);
  const radiusRef = useRef<number>(238);
  const handoffRef = useRef<number>(0);

  // Preload all PNG brand logos so emerging badges render immediately with zero pop-in
  useEffect(() => {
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

  // Track responsive circular orbit radius & drive steady continuous rAF motion
  useEffect(() => {
    const ringEl = ringRef.current;
    if (!ringEl) return;

    const positionSlots = (deltaDeg: number) => {
      const r = radiusRef.current;
      let upperAngleRad = (-90 * Math.PI) / 180;
      let bestUpperDist = Infinity;

      for (let i = 0; i < ORBIT_SLOT_COUNT; i++) {
        const el = slotRefs.current[i];
        const deg = (INITIAL_SLOT_ANGLES_DEG[i] + deltaDeg) % 360;
        const angleRad = (deg * Math.PI) / 180;
        const x = r * Math.cos(angleRad);
        const y = r * Math.sin(angleRad);
        if (el) {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
        }

        // Track whichever logo is currently sweeping closest to 12 o'clock (270°) above the head
        const distToTop = Math.abs((((deg - 270) % 360) + 540) % 360 - 180);
        if (distToTop < bestUpperDist) {
          bestUpperDist = distToTop;
          upperAngleRad = angleRad;
        }
      }

      // Rotate inner smaller circle, outer arc line, & 3 alternating badge rings smoothly
      if (outerArcRef.current) {
        outerArcRef.current.style.transform = `rotate(${(deltaDeg % 360).toFixed(2)}deg)`;
      }
      if (innerRingRef.current) {
        const innerDeg = ((deltaDeg / ORBIT_DEG_PER_SEC) * INNER_RING_DEG_PER_SEC) % 360;
        innerRingRef.current.style.transform = `rotate(${innerDeg.toFixed(2)}deg)`;
      }
      for (let i = 0; i < ORBIT_SLOT_COUNT; i++) {
        const ringSvg = badgeRingRefs.current[i];
        if (ringSvg) {
          const badgeDeg = (((deltaDeg / ORBIT_DEG_PER_SEC) * BADGE_RING_DEG_PER_SEC) + i * 60) % 360;
          ringSvg.style.transform = `rotate(${badgeDeg.toFixed(2)}deg)`;
        }
      }

      // Move ambient glow behind head & subtle key light across face toward active upper logo
      if (headLightRef.current) {
        const hlR = r * 0.56;
        const hx = hlR * Math.cos(upperAngleRad);
        const hy = hlR * Math.sin(upperAngleRad);
        headLightRef.current.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (faceEffectRef.current) {
        const lx = 50 + 24 * Math.cos(upperAngleRad);
        const ly = 24 + 14 * Math.sin(upperAngleRad);
        faceEffectRef.current.style.setProperty("--lx", `${lx.toFixed(1)}%`);
        faceEffectRef.current.style.setProperty("--ly", `${ly.toFixed(1)}%`);
      }
    };

    const syncRadius = () => {
      radiusRef.current = ringEl.clientWidth / 2;
      if (reducedMotion) {
        positionSlots(0);
      }
    };

    syncRadius();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncRadius) : null;
    ro?.observe(ringEl);
    window.addEventListener("resize", syncRadius, { passive: true });

    if (reducedMotion) {
      handoffRef.current = 0;
      setHandoffCount(0);
      positionSlots(0);
      return () => {
        ro?.disconnect();
        window.removeEventListener("resize", syncRadius);
      };
    }

    let rafId = 0;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsedSec = (now - startTime) / 1000;
      const deltaDeg = elapsedSec * ORBIT_DEG_PER_SEC;

      positionSlots(deltaDeg);

      const nextHandoff = computeHandoffCount(deltaDeg);
      if (nextHandoff !== handoffRef.current) {
        handoffRef.current = nextHandoff;
        setHandoffCount(nextHandoff);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", syncRadius);
    };
  }, [reducedMotion]);

  const activeQueueIndices = computeSlotQueueIndices(handoffCount, ORBIT_CATALOG.length);

  return (
    <section
      id="home"
      className="relative pt-32 pb-4 min-[375px]:pt-32 sm:pt-32 min-[900px]:pt-28 sm:pb-6 lg:pt-28 lg:pb-8 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left 50%: Large 3-Line Display Name + Single-Line View Work & Live Translate */}
          <div className="min-[900px]:col-span-6 flex flex-col items-start">
            <h1 className="flex flex-col items-start select-none w-full">
              <span className="font-display text-[clamp(2.9rem,11.2vw,4.65rem)] leading-[0.86] tracking-wide text-[var(--accent)]">
                MD
              </span>
              <span className="font-display text-[clamp(3.85rem,15.2vw,6.75rem)] leading-[0.84] tracking-wide text-[var(--text)]">
                MIZANUR
              </span>
              <span
                className="font-display text-[clamp(5.05rem,20.2vw,9.4rem)] leading-[0.82] tracking-wide"
                style={{
                  WebkitTextStroke: "2px var(--accent)",
                  color: "transparent",
                }}
              >
                RAHAMAN
              </span>
            </h1>

            {/* View Work + Live Translate strictly side-by-side on ONE row down to 320px */}
            <div className="mt-6 sm:mt-8 flex flex-nowrap items-center gap-2 sm:gap-3.5 w-full min-[900px]:w-auto">
              <a
                href="#work"
                className="btn-mint flex-1 min-[900px]:flex-none min-h-[44px] sm:min-h-[48px] px-2.5 sm:px-7 py-2.5 sm:py-3 inline-flex items-center justify-center gap-1.5 sm:gap-2.5 text-[13px] min-[375px]:text-sm sm:text-base font-bold whitespace-nowrap active:scale-95"
              >
                <span>{t.viewWork}</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#translator"
                className="btn-outline-mint flex-1 min-[900px]:flex-none min-h-[44px] sm:min-h-[48px] px-2 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-1 sm:gap-2 text-[13px] min-[375px]:text-sm sm:text-base whitespace-nowrap active:scale-95"
              >
                <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>{t.liveVoiceBtn}</span>
              </a>
            </div>
          </div>

          {/* Right 50%: Symmetric Double-Ring Orbit (Single Inner Light Ring + 3 Alternating Badge Rings) */}
          <div className="min-[900px]:col-span-6 flex flex-col items-center justify-end relative pt-4 min-[900px]:pt-4">
            <div className="relative flex items-end justify-center w-[288px] h-[324px] min-[375px]:w-[358px] min-[375px]:h-[396px] sm:w-[474px] sm:h-[516px] lg:w-[538px] lg:h-[584px]">
              {/* Layer 1 (z-10, STRICTLY BEHIND Portrait & Symmetrically Centered): Outer Orbit + Rotating Inner Light Ring */}
              <div
                aria-label={t.orbitAria}
                data-testid="hero-orbit-stage"
                className="pointer-events-none absolute inset-x-0 bottom-[36px] min-[375px]:bottom-[46px] sm:bottom-[60px] lg:bottom-[68px] flex justify-center z-10"
              >
                <div
                  ref={ringRef}
                  className="relative w-[244px] h-[244px] min-[375px]:w-[312px] min-[375px]:h-[312px] sm:w-[420px] sm:h-[420px] lg:w-[476px] lg:h-[476px] rounded-full"
                >
                  {/* Rotating outer circle with faint traveling light arc */}
                  <svg
                    ref={outerArcRef}
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="outerArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                        <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#8effd8" stopOpacity="1" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="100"
                      cy="100"
                      r="99.4"
                      fill="none"
                      stroke="var(--accent)"
                      strokeOpacity="0.32"
                      strokeWidth="0.7"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="99.4"
                      fill="none"
                      stroke="url(#outerArcGrad)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeDasharray="68 560"
                      strokeDashoffset="-120"
                    />
                  </svg>

                  {/* Rotating inner smaller circle framing the head with one clean glowing light arc */}
                  <svg
                    ref={innerRingRef}
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                    data-testid="hero-inner-ring"
                    className="absolute inset-[17.5%] w-[65%] h-[65%] overflow-visible"
                  >
                    <defs>
                      <linearGradient id="innerArcGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                        <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="var(--accent)" stopOpacity="1" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="100"
                      cy="100"
                      r="99"
                      fill="none"
                      stroke="var(--accent)"
                      strokeOpacity="0.28"
                      strokeWidth="1"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="99"
                      fill="none"
                      stroke="url(#innerArcGrad1)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeDasharray="115 515"
                    />
                  </svg>

                  {/* Orbiting soft halo glow tracking near the head/upper logos */}
                  <div
                    ref={headLightRef}
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 w-36 h-36 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-full pointer-events-none"
                    style={{
                      transform: "translate3d(0px, -120px, 0) translate(-50%, -50%)",
                      background:
                        "radial-gradient(circle, rgba(94, 248, 196, 0.34) 0%, rgba(47, 214, 161, 0.14) 48%, transparent 74%)",
                    }}
                  />

                  {activeQueueIndices.map((queueIdx, slotIndex) => {
                    const brand = ORBIT_CATALOG[queueIdx];
                    const initRad = (INITIAL_SLOT_ANGLES_DEG[slotIndex] * Math.PI) / 180;
                    const showBadgeRing = hasBadgeRotatingRing(slotIndex);

                    return (
                      <div
                        key={slotIndex}
                        ref={(el) => {
                          slotRefs.current[slotIndex] = el;
                        }}
                        data-orbit-slot={slotIndex}
                        data-brand-id={brand.id}
                        data-has-rotating-ring={showBadgeRing ? "true" : "false"}
                        className="orbit-slot-node absolute left-1/2 top-1/2"
                        style={{
                          transform: `translate3d(${(238 * Math.cos(initRad)).toFixed(2)}px, ${(238 * Math.sin(initRad)).toFixed(2)}px, 0) translate(-50%, -50%)`,
                        }}
                      >
                        <div className="relative flex items-center justify-center">
                          {showBadgeRing && (
                            <svg
                              ref={(el) => {
                                badgeRingRefs.current[slotIndex] = el;
                              }}
                              viewBox="0 0 64 64"
                              aria-hidden="true"
                              data-testid={`badge-rotating-ring-${slotIndex}`}
                              className="pointer-events-none absolute -inset-[4px] sm:-inset-[5px] w-[calc(100%+8px)] h-[calc(100%+8px)] sm:w-[calc(100%+10px)] sm:h-[calc(100%+10px)] overflow-visible"
                            >
                              <defs>
                                <linearGradient id={`badgeRingGrad-${slotIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                                  <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.85" />
                                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="1" />
                                </linearGradient>
                              </defs>
                              <circle
                                cx="32"
                                cy="32"
                                r="30.5"
                                fill="none"
                                stroke="var(--accent)"
                                strokeOpacity="0.26"
                                strokeWidth="1"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r="30.5"
                                fill="none"
                                stroke={`url(#badgeRingGrad-${slotIndex})`}
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeDasharray="68 124"
                              />
                            </svg>
                          )}
                          <div
                            aria-label={brand.name}
                            className={`relative w-[34px] h-[34px] min-[375px]:w-[38px] min-[375px]:h-[38px] sm:w-[44px] sm:h-[44px] lg:w-[48px] lg:h-[48px] rounded-full bg-white overflow-hidden flex items-center justify-center shadow-md ring-1 ${
                              showBadgeRing ? "ring-[var(--accent)]/65" : "ring-[var(--accent)]/40"
                            } ${brand.id === "ai-web" ? "p-1" : "p-1.5"}`}
                          >
                            <OrbitBadgeGraphic brand={brand} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Layer 2 (z-[14]): Soft Ambient Mint Glow Behind Portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[14]"
                style={{
                  background:
                    "radial-gradient(circle 205px at 50% 52%, rgba(47, 214, 161, 0.22) 0%, rgba(47, 214, 161, 0.09) 48%, transparent 76%)",
                }}
              />

              {/* Layer 3 (z-20): Crisp Still Portrait (Centered on Head) + Silhouette-Masked Face Light Sheen */}
              <div
                data-testid="hero-tilt-frame"
                className="relative z-20 w-[180px] h-[222px] min-[375px]:w-[228px] min-[375px]:h-[282px] sm:w-[300px] sm:h-[370px] lg:w-[340px] lg:h-[420px] select-none pointer-events-none overflow-hidden"
                style={{
                  filter: "drop-shadow(0 10px 22px rgba(10, 31, 24, 0.12))",
                }}
              >
                <img
                  src={BRAND_CONFIG.photoPath}
                  alt={t.portraitAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top translate-x-[3px] contrast-[1.06] saturate-[1.08] brightness-[1.01]"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, #000 0%, #000 91%, rgba(0,0,0,0.68) 95.5%, rgba(0,0,0,0.2) 98.5%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, #000 0%, #000 91%, rgba(0,0,0,0.68) 95.5%, rgba(0,0,0,0.2) 98.5%, transparent 100%)",
                  }}
                />
                {/* Subtle studio key-light sheen masked strictly onto portrait head/face silhouette */}
                <div
                  ref={faceEffectRef}
                  aria-hidden="true"
                  data-testid="hero-face-light"
                  className="pointer-events-none absolute inset-0 translate-x-[3px] mix-blend-soft-light opacity-85"
                  style={{
                    background:
                      "radial-gradient(circle 125px at var(--lx, 50%) var(--ly, 18%), rgba(155, 255, 224, 0.45) 0%, rgba(47, 214, 161, 0.16) 46%, transparent 78%)",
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
