import { useEffect, useRef, useState } from "react";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { AboutAndServices } from "./components/AboutAndServices";
import { WorkSection } from "./components/WorkSection";
import { ProcessAndTestimonials } from "./components/ProcessAndTestimonials";
import { ContactSection, SiteFooter } from "./components/ContactAndFooter";
import { ClickBurstOverlay } from "./components/ClickBurstOverlay";
import { DICTIONARY, type Language, type ProjectCategory, type ThemeMode } from "./data/portfolioData";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem("mdmejan-theme-v2");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "light";
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const lang: Language = "en";
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("all");
  const [activeSection, setActiveSection] = useState("home");
  const [reducedMotion, setReducedMotion] = useState(false);

  const scrollBarRef = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  // Sync theme to documentElement, colorScheme, localStorage & mobile/desktop browser chrome tint
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    const barColor = theme === "dark" ? "#0b1f1a" : "#bfe6d8";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", barColor);
    }
    const tileTheme = document.querySelector('meta[name="msapplication-TileColor"]');
    if (tileTheme) {
      tileTheme.setAttribute("content", barColor);
    }
    const appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleStatus) {
      appleStatus.setAttribute("content", theme === "dark" ? "black-translucent" : "default");
    }
    try {
      window.localStorage.setItem("mdmejan-theme-v2", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync language attribute & page title to <html>
  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.title = DICTIONARY[lang].pageTitle;
  }, [lang]);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Top scroll progress bar driven directly via GPU scaleX (zero React re-renders on scroll)
  useEffect(() => {
    let rafPending = false;
    const updateScrollBar = () => {
      rafPending = false;
      const bar = scrollBarRef.current;
      if (!bar) return;
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateScrollBar);
      }
    };
    updateScrollBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Desktop cursor glow driven via direct transform3d (zero React re-renders on mousemove)
  useEffect(() => {
    if (reducedMotion || !window.matchMedia?.("(pointer: fine)").matches) {
      return;
    }
    const onMove = (e: MouseEvent) => {
      const el = cursorGlowRef.current;
      if (!el) return;
      el.style.opacity = "0.2";
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };
    const onLeave = () => {
      const el = cursorGlowRef.current;
      if (el) el.style.opacity = "0";
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion]);

  // Scroll reveal + Active section highlight via IntersectionObserver (never leaves jumped/above-fold elements invisible)
  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll(".reveal-item, .reveal-line"));
    let scrollRaf = 0;

    const revealPassedOrVisible = () => {
      scrollRaf = 0;
      const cutoff = window.innerHeight + 90;
      let remaining = 0;
      for (const el of revealEls) {
        if (el.classList.contains("is-visible")) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= cutoff) {
          el.classList.add("is-visible");
        } else {
          remaining++;
        }
      }
      if (remaining === 0) {
        window.removeEventListener("scroll", onRevealScroll);
        window.removeEventListener("hashchange", onRevealScroll);
      }
    };

    const onRevealScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(revealPassedOrVisible);
      }
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: "90px 0px 90px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    revealPassedOrVisible();
    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("hashchange", onRevealScroll);

    const sectionIds = ["home", "about", "services", "work", "process", "contact"];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0, rootMargin: "-20% 0px -55% 0px" }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onRevealScroll);
      window.removeEventListener("hashchange", onRevealScroll);
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [lang, activeCategory]);

  return (
    <div
      data-testid="site-shell"
      className="site-shell cinematic-backdrop min-h-screen relative overflow-x-clip"
    >
      {/* Top Scroll Progress Bar (GPU scaleX, Contained to 1280px edges) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] h-[3px] z-[60] pointer-events-none overflow-hidden"
      >
        <div
          ref={scrollBarRef}
          className="w-full h-full bg-[var(--accent)] origin-left will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Subtle Desktop Cursor Glow (Direct GPU translate3d, Clipped inside 1280px shell boundaries) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
          style={{ clipPath: "inset(0 max(0px, calc((100vw - 1280px) / 2)))" }}
        >
          <div
            ref={cursorGlowRef}
            className="absolute left-0 top-0 w-72 h-72 rounded-full opacity-0 blur-3xl transition-opacity duration-300 will-change-transform"
            style={{
              transform: "translate3d(-300px, -300px, 0) translate(-50%, -50%)",
              background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
            }}
          />
        </div>
      )}

      {/* GPU-Composited Circular Water Ripple Traveling From Behind Portrait Head Across Hero & Scroll */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          data-testid="water-ripple-layer"
          className="pointer-events-none absolute inset-0 z-[12] overflow-hidden"
        >
          <div
            className="absolute rounded-full will-change-transform"
            style={{
              left: "var(--ripple-cx, 72%)",
              top: "var(--ripple-cy, 260px)",
              width: "var(--ripple-d, 2320px)",
              height: "var(--ripple-d, 2320px)",
              opacity: "var(--ripple-op, 0)",
              transform: "translate3d(-50%, -50%, 0) scale(var(--ripple-s, 0.02))",
              background:
                theme === "dark"
                  ? "radial-gradient(circle closest-side, transparent 0%, transparent 84%, rgba(10, 48, 36, 0.22) 89%, rgba(47, 214, 161, 0.24) 93.5%, rgba(167, 255, 226, 0.34) 96.5%, rgba(47, 214, 161, 0.12) 98.5%, transparent 100%)"
                  : "radial-gradient(circle closest-side, transparent 0%, transparent 84%, rgba(47, 214, 161, 0.06) 89%, rgba(0, 176, 116, 0.13) 93.5%, rgba(0, 160, 106, 0.2) 96.5%, rgba(47, 214, 161, 0.08) 98.5%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(circle closest-side, transparent 0%, transparent 83%, rgba(0,0,0,0.45) 90%, #000 96%, transparent 100%)",
              maskImage:
                "radial-gradient(circle closest-side, transparent 0%, transparent 83%, rgba(0,0,0,0.45) 90%, #000 96%, transparent 100%)",
            }}
          />
        </div>
      )}

      <ClickBurstOverlay reducedMotion={reducedMotion} />

      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        lang={lang}
        activeSection={activeSection}
        onSelectWorkCategory={setActiveCategory}
      />

      <main className="relative z-20">
        <HeroSection lang={lang} reducedMotion={reducedMotion} />
        <AboutAndServices lang={lang} reducedMotion={reducedMotion} />
        <WorkSection
          lang={lang}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          reducedMotion={reducedMotion}
        />
        <ProcessAndTestimonials lang={lang} />
        <ContactSection lang={lang} />
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
