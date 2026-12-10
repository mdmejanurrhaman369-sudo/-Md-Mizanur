import { useEffect, useRef, useState } from "react";
import {
  Compass,
  PenTool,
  Code2,
  Rocket,
  ChevronLeft,
  ChevronRight,
  Quote,
} from "lucide-react";
import { DICTIONARY, type Language } from "../data/portfolioData";
import { clamp, getNextTestimonialIndex } from "../utils/portfolioLogic";
import rajeshVermaImg from "../assets/images/client_rajesh_verma_1796834487795.jpg";
import priyaDeshmukhImg from "../assets/images/client_priya_deshmukh_1796834488045.jpg";
import arifuzzamanKhanImg from "../assets/images/client_arifuzzaman_khan_1796834489442.jpg";

interface ProcessAndTestimonialsProps {
  lang: Language;
}

const STEP_ICONS = [Compass, PenTool, Code2, Rocket];
const CLIENT_AVATARS = [rajeshVermaImg, priyaDeshmukhImg, arifuzzamanKhanImg];

export function ProcessAndTestimonials({ lang }: ProcessAndTestimonialsProps) {
  const process = DICTIONARY[lang].process;
  const testimonials = DICTIONARY[lang].testimonials;
  const headingFont = lang === "bn" ? "font-bn font-bold" : "font-sub font-bold tracking-tight";
  const subFont = lang === "bn" ? "font-bn font-semibold" : "font-sub font-bold";

  // Vertical progress fill tied to scroll inside #process
  const processRef = useRef<HTMLDivElement>(null);
  const [lineProgress, setLineProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const el = processRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const total = rect.height;
      const scrolledInto = viewportH * 0.65 - rect.top;
      setLineProgress(clamp((scrolledInto / Math.max(1, total)) * 100, 0, 100));
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  // Testimonials auto-transferring slider (every 4.5s), pause on hover, swipe on touch
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const totalQuotes = testimonials.items.length;

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => getNextTestimonialIndex(prev, 1, totalQuotes));
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused, totalQuotes]);

  const currentQuote = testimonials.items[activeIdx];
  const currentAvatar = CLIENT_AVATARS[activeIdx % CLIENT_AVATARS.length];

  return (
    <>
      {/* ================================================================
          PROCESS SECTION
          ================================================================ */}
      <section id="process" className="pt-5 pb-7 sm:pt-7 sm:pb-9 lg:pt-8 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6 reveal-item">
            <p className="text-sm font-semibold text-[var(--accent)] mb-1.5">
              {process.kicker}
            </p>
            <h2 className={`${headingFont} text-3xl sm:text-4xl leading-none text-[var(--text)]`}>
              {process.heading}
            </h2>
          </div>

          <div ref={processRef} className="relative pl-8 sm:pl-12">
            {/* Vertical Progress Rail */}
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-0.5 bg-[var(--border)] rounded-full overflow-hidden"
            >
              <div
                className="w-full bg-[var(--accent)] transition-[height] duration-150 ease-out"
                style={{ height: `${lineProgress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 items-stretch">
              {process.steps.map((step, idx) => {
                const Icon = STEP_ICONS[idx % STEP_ICONS.length];
                const descLines = "descLines" in step ? step.descLines : undefined;
                return (
                  <article
                    key={step.num}
                    style={{ transitionDelay: `${idx * 140}ms` }}
                    className="reveal-item glass-card h-full p-5 sm:p-6 relative"
                  >
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className="outlined-num text-4xl sm:text-5xl">
                        {step.num}
                      </span>
                      <span className="w-10 h-10 rounded-xl bg-[var(--glow)] border border-[var(--border)] inline-flex items-center justify-center text-[var(--accent)]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className={`${subFont} text-2xl text-[var(--text)] leading-snug`}>{step.title}</h3>
                    <p className="mt-2 text-[13.5px] sm:text-sm text-[var(--muted)] leading-[1.65]">
                      {descLines
                        ? descLines.map((line, lineIdx) => (
                            <span key={line} className="block sm:inline">
                              {line}
                              {lineIdx < descLines.length - 1 ? " " : ""}
                            </span>
                          ))
                        : step.desc}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          TESTIMONIALS SLIDER SECTION
          ================================================================ */}
      <section aria-label={testimonials.regionAria} className="pt-4 pb-6 sm:pt-5 sm:pb-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 reveal-item">
            <p className="text-sm font-semibold text-[var(--accent)] mb-1.5">
              {testimonials.kicker}
            </p>
            <h2 className={`${headingFont} text-3xl sm:text-4xl leading-none text-[var(--text)]`}>
              {testimonials.heading}
            </h2>
          </div>

          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartX.current;
              const endX = e.changedTouches[0]?.clientX;
              if (startX !== null && endX !== undefined) {
                const diff = endX - startX;
                if (Math.abs(diff) > 40) {
                  setActiveIdx((prev) =>
                    getNextTestimonialIndex(prev, diff < 0 ? 1 : -1, totalQuotes)
                  );
                }
              }
              touchStartX.current = null;
            }}
            className="glass-card overflow-hidden p-5 sm:p-8 relative border-[var(--border-strong)]"
          >
            {/* Top Auto-Transfer Progress Indicator */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[3px] bg-[var(--border)]/40 overflow-hidden"
            >
              {!paused && (
                <div
                  key={`bar-${activeIdx}`}
                  className="testimonial-progress-fill h-full bg-gradient-to-r from-[#0f7a5c] to-[#2fd6a1]"
                />
              )}
            </div>

            <div key={activeIdx} className="testimonial-transfer">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="w-10 h-10 rounded-xl bg-[var(--accent)]/12 border border-[var(--accent)]/35 inline-flex items-center justify-center text-[var(--accent)]">
                  <Quote className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="rounded-lg bg-[var(--accent)]/12 border border-[var(--accent)]/35 px-3 py-1 text-xs font-modern font-semibold text-[var(--accent)] tracking-wide">
                  {currentQuote.outcome}
                </span>
              </div>

              <blockquote className="font-modern text-lg sm:text-2xl font-medium text-[var(--text)] leading-relaxed min-h-[82px]">
                “{currentQuote.quote}”
              </blockquote>

              <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={currentAvatar}
                    alt={currentQuote.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover object-top shrink-0 shadow border border-[var(--accent)]/40"
                  />
                  <div>
                    <p className="font-modern font-bold text-base sm:text-lg text-[var(--text)]">
                      {currentQuote.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--muted)]">
                      {currentQuote.role}, {currentQuote.company}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label={testimonials.prevAria}
                    onClick={() =>
                      setActiveIdx((prev) => getNextTestimonialIndex(prev, -1, totalQuotes))
                    }
                    className="w-11 h-11 rounded-xl border border-[var(--border)] inline-flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={testimonials.nextAria}
                    onClick={() =>
                      setActiveIdx((prev) => getNextTestimonialIndex(prev, 1, totalQuotes))
                    }
                    className="w-11 h-11 rounded-xl border border-[var(--border)] inline-flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Slider Pagination Indicators */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {testimonials.items.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  aria-label={`${testimonials.dotAriaPrefix} ${idx + 1}`}
                  aria-current={idx === activeIdx ? "true" : undefined}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIdx
                      ? "w-8 bg-[var(--accent)]"
                      : "w-2 bg-[var(--border-strong)] hover:bg-[var(--muted)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
