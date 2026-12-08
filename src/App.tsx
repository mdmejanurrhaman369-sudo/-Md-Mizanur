import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { AboutAndServices } from "./components/AboutAndServices";
import { WorkSection } from "./components/WorkSection";
import { ProcessAndTestimonials } from "./components/ProcessAndTestimonials";
import { LiveTranslatorSection } from "./components/LiveTranslatorSection";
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
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: -300,
    y: -300,
    visible: false,
  });

  // Sync theme to documentElement & localStorage
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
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

  // Top scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
      setScrollProgress(pct);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Desktop cursor glow (pointer: fine only, respects reduced motion)
  useEffect(() => {
    if (reducedMotion || !window.matchMedia?.("(pointer: fine)").matches) {
      return;
    }
    const onMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY, visible: true });
    };
    const onLeave = () => {
      setCursorPos((prev) => ({ ...prev, visible: false }));
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion]);

  // Scroll reveal + Active section highlight via IntersectionObserver
  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll(".reveal-item, .reveal-line"));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -10px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const sectionIds = ["home", "about", "services", "work", "process", "contact"];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.3 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [lang, activeCategory]);

  return (
    <div
      data-testid="site-shell"
      className="site-shell cinematic-backdrop min-h-screen relative overflow-x-clip"
    >
      {/* Top Scroll Progress Bar (Contained to 1280px edges) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] h-[3px] z-[60] pointer-events-none overflow-hidden"
      >
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Subtle Desktop Cursor Glow (Clipped strictly inside 1280px shell boundaries) */}
      {!reducedMotion && cursorPos.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
          style={{ clipPath: "inset(0 max(0px, calc((100vw - 1280px) / 2)))" }}
        >
          <div
            className="absolute w-72 h-72 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-20 blur-3xl transition-opacity duration-300"
            style={{
              left: cursorPos.x,
              top: cursorPos.y,
              background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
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
        <LiveTranslatorSection lang={lang} />
        <ContactSection lang={lang} />
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
