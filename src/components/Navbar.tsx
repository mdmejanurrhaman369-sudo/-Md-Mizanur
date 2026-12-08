import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Code2,
  Languages,
  Layers,
  Layout,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import {
  DICTIONARY,
  type Language,
  type ProjectCategory,
  type ThemeMode,
} from "../data/portfolioData";

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  activeSection: string;
  onSelectWorkCategory: (category: ProjectCategory) => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  lang,
  activeSection,
  onSelectWorkCategory,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"services" | "work" | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const hoverOpenedAtRef = useRef<{ menu: "services" | "work"; time: number } | null>(null);

  const openMenuOnHover = (menu: "services" | "work") => {
    setOpenDropdown((prev) => {
      if (prev !== menu) {
        hoverOpenedAtRef.current = { menu, time: Date.now() };
      }
      return menu;
    });
  };

  const toggleMenuOnClick = (menu: "services" | "work") => {
    const hoverInfo = hoverOpenedAtRef.current;
    if (hoverInfo && hoverInfo.menu === menu && Date.now() - hoverInfo.time < 350) {
      hoverOpenedAtRef.current = null;
      setOpenDropdown(menu);
      return;
    }
    hoverOpenedAtRef.current = null;
    setOpenDropdown((prev) => (prev === menu ? null : menu));
  };

  const dict = DICTIONARY[lang];
  const t = dict.nav;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleAnchorClick = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const handleWorkFilter = (category: ProjectCategory) => {
    onSelectWorkCategory(category);
    setOpenDropdown(null);
    setMobileOpen(false);
    const workEl = document.getElementById("work");
    if (workEl) {
      workEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const linkClass = (id: string) =>
    `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      activeSection === id
        ? "text-[var(--accent)]"
        : "text-[var(--muted)] hover:text-[var(--text)]"
    }`;

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] z-50 transition-all duration-300 ${
          scrolled
            ? "py-2.5 bg-[var(--surface-glass)] backdrop-blur-md border-b border-[var(--border)] shadow-lg"
            : "pt-4 pb-0 bg-transparent"
        }`}
      >
        <div
          className={`w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 ${
            scrolled ? "" : "pb-3.5 border-b border-[var(--accent)]/25"
          }`}
        >
          {/* Left: Brand Logo */}
          <a
            href="#home"
            aria-label={dict.homeAria}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-lg"
          >
            <BrandMark lang={lang} size={scrolled ? 32 : 36} showWordmark wordmark="MIZANUR" />
          </a>

          {/* Center: Desktop Links (>= 900px) */}
          <nav
            aria-label={dict.navAria}
            className="hidden min-[900px]:flex items-center gap-6"
          >
            <a href="#home" className={linkClass("home")}>
              {t.home}
            </a>
            <a href="#about" className={linkClass("about")}>
              {t.about}
            </a>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => openMenuOnHover("services")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "services"}
                aria-haspopup="menu"
                onClick={() => toggleMenuOnClick("services")}
                className={`${linkClass("services")} inline-flex items-center gap-1 cursor-pointer`}
              >
                <span>{t.services}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openDropdown === "services" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openDropdown === "services" && (
                <div
                  role="menu"
                  className="dropdown-panel absolute top-full left-0 pt-2.5 w-72 z-50"
                >
                  <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-2xl flex flex-col gap-1">
                    {t.servicesMenu.map((item, idx) => {
                      const ServiceIcons = [Layout, Code2, Sparkles, Layers];
                      const Icon = ServiceIcons[idx % ServiceIcons.length];
                      return (
                        <a
                          key={item.label}
                          role="menuitem"
                          href={item.href}
                          onClick={handleAnchorClick}
                          className="group px-3 py-2.5 rounded-xl flex items-start gap-3 text-[var(--text)] hover:bg-[var(--glow)] transition-all duration-150 hover:translate-x-1"
                        >
                          <span className="w-8 h-8 rounded-lg bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--accent)] group-hover:border-[var(--accent)] transition-colors">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold leading-tight">
                              {item.label}
                            </span>
                            <span className="block text-xs text-[var(--muted)] mt-0.5 truncate">
                              {item.desc}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Work Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => openMenuOnHover("work")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "work"}
                aria-haspopup="menu"
                onClick={() => toggleMenuOnClick("work")}
                className={`${linkClass("work")} inline-flex items-center gap-1 cursor-pointer`}
              >
                <span>{t.work}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openDropdown === "work" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {openDropdown === "work" && (
                <div
                  role="menu"
                  className="dropdown-panel absolute top-full left-0 pt-2.5 w-60 z-50"
                >
                  <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-2xl flex flex-col gap-1">
                    {t.workMenu.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        role="menuitem"
                        onClick={() => handleWorkFilter(item.value)}
                        className="group w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl text-[var(--text)] hover:bg-[var(--glow)] hover:text-[var(--accent)] transition-all duration-150 hover:translate-x-1 flex items-center justify-between gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <Check
                          className="w-3.5 h-3.5 text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <a href="#process" className={linkClass("process")}>
              {t.process}
            </a>
            <a href="#contact" className={linkClass("contact")}>
              {t.contact}
            </a>
          </nav>

          {/* Right: Desktop Theme Toggle + Live Translate | Mobile Menu Icon + Theme Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label={mobileOpen ? dict.menuCloseAria : dict.menuOpenAria}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="min-[900px]:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)]/75 text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? dict.themeLightAria : dict.themeDarkAria}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)]/75 text-[var(--accent)] hover:border-[var(--accent)] transition-colors shrink-0 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <a
              href="#translator"
              className="hidden min-[900px]:inline-flex items-center gap-1.5 h-10 px-4 text-sm btn-mint whitespace-nowrap shrink-0 active:scale-95"
            >
              <Languages className="w-4 h-4" aria-hidden="true" />
              <span>{dict.hero.liveVoiceBtn}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Navigation Drawer (< 900px) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.navAria}
          className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] z-40 bg-[var(--bg)]/95 backdrop-blur-xl flex flex-col justify-center px-8 pt-24 pb-10 min-[900px]:hidden"
        >
          <div className="max-w-5xl mx-auto w-full">
            <nav className="flex flex-col gap-3">
              {[
                { label: t.home, href: "#home" },
                { label: t.about, href: "#about" },
                { label: t.services, href: "#services" },
                { label: t.work, href: "#work" },
                { label: t.process, href: "#process" },
                { label: dict.translator.heading, href: "#translator" },
                { label: t.contact, href: "#contact" },
              ].map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={handleAnchorClick}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className={`hero-letter min-h-[44px] flex items-center text-3xl tracking-wider text-[var(--text)] hover:text-[var(--accent)] transition-colors ${
                    lang === "bn" ? "font-bn font-bold" : "font-display"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Quick Work Category Shortcuts */}
            <div className="mt-7 pt-6 border-t border-[var(--border)] flex flex-wrap gap-2">
              {t.workMenu.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleWorkFilter(item.value)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 text-xs sm:text-sm font-medium text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#translator"
                onClick={handleAnchorClick}
                className="btn-mint min-h-[44px] px-6 inline-flex items-center gap-2 text-sm active:scale-95"
              >
                <Languages className="w-4 h-4" aria-hidden="true" />
                <span>{dict.hero.liveVoiceBtn}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
