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
import { WhatsAppIcon } from "./BrandIcons";
import {
  BRAND_CONFIG,
  DICTIONARY,
  type Language,
  type ProjectCategory,
  type ThemeMode,
} from "../data/portfolioData";
import { buildWhatsAppUrl } from "../utils/portfolioLogic";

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
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true);
  const [clickedHref, setClickedHref] = useState<string | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const hoverOpenedAtRef = useRef<{ menu: "services" | "work"; time: number } | null>(null);

  const dict = DICTIONARY[lang];
  const t = dict.nav;
  const whatsappUrl = buildWhatsAppUrl(BRAND_CONFIG.whatsappNumber, dict.hero.hireMessage);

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

  const handleAnchorClick = (href?: string) => {
    if (href) setClickedHref(href);
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const handleWorkFilter = (category: ProjectCategory) => {
    onSelectWorkCategory(category);
    setClickedHref("#work");
    setOpenDropdown(null);
    setMobileOpen(false);
    const workEl = document.getElementById("work");
    if (workEl) {
      workEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const linkClass = (id: string) =>
    `nav-link-fx relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
      activeSection === id || clickedHref === `#${id}`
        ? "text-[var(--accent)] font-semibold"
        : "text-[var(--muted)] hover:text-[var(--text)]"
    }`;

  // Mobile Menu sequence: Title Case (first letter capitalized), compact bold hierarchy, larger submenu items
  const mobileNavItems = [
    { label: "Home", href: "#home", sizeClass: "text-[1.42rem] sm:text-[1.58rem] font-bold" },
    { label: "Work", href: "#work", sizeClass: "text-[1.26rem] sm:text-[1.4rem] font-semibold" },
    { label: "About", href: "#about", sizeClass: "text-[1.18rem] sm:text-[1.3rem] font-semibold" },
    { label: "Process", href: "#process", sizeClass: "text-[1.12rem] sm:text-[1.24rem] font-semibold" },
    { label: "Services", href: "#services", sizeClass: "text-[1.08rem] sm:text-[1.18rem] font-semibold", hasSub: true },
    { label: "Contact", href: "#contact", sizeClass: "text-[1.02rem] sm:text-[1.12rem] font-semibold" },
    { label: "Live Translator", href: "#translator", sizeClass: "text-[0.98rem] sm:text-[1.08rem] font-semibold" },
  ];

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] z-50 transition-all duration-300 pt-[env(safe-area-inset-top)] ${
          scrolled
            ? "pb-2.5 bg-[var(--surface-glass)] backdrop-blur-md border-b border-[var(--border)] shadow-lg"
            : "pb-0 bg-transparent"
        }`}
      >
        <div
          className={`w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 ${
            scrolled ? "pt-2.5" : "pt-4 pb-3.5 border-b border-[var(--accent)]/25"
          }`}
        >
          {/* Left: Brand Logo */}
          <a
            href="#home"
            aria-label={dict.homeAria}
            onClick={() => handleAnchorClick("#home")}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-lg"
          >
            <BrandMark lang={lang} size={scrolled ? 32 : 36} showWordmark wordmark="MIZANUR" />
          </a>

          {/* Right-Aligned Group: Desktop Nav Links (shifted from center to right) + Controls */}
          <div className="flex items-center gap-3 min-[900px]:gap-5 ml-auto shrink-0">
            <nav
              aria-label={dict.navAria}
              className="hidden min-[900px]:flex items-center gap-5"
            >
              <a
                href="#home"
                data-active={activeSection === "home"}
                onClick={() => handleAnchorClick("#home")}
                className={linkClass("home")}
              >
                {t.home}
              </a>

              {/* Work Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => openMenuOnHover("work")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  data-active={activeSection === "work"}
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
                    className="dropdown-panel absolute top-full right-0 pt-2.5 w-56 z-50"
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

              <a
                href="#about"
                data-active={activeSection === "about"}
                onClick={() => handleAnchorClick("#about")}
                className={linkClass("about")}
              >
                {t.about}
              </a>

              <a
                href="#process"
                data-active={activeSection === "process"}
                onClick={() => handleAnchorClick("#process")}
                className={linkClass("process")}
              >
                {t.process}
              </a>

              {/* Services Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => openMenuOnHover("services")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  data-active={activeSection === "services"}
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
                    className="dropdown-panel absolute top-full right-0 pt-2.5 w-72 z-50"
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
                            onClick={() => handleAnchorClick(item.href)}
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

              <a
                href="#contact"
                data-active={activeSection === "contact"}
                onClick={() => handleAnchorClick("#contact")}
                className={linkClass("contact")}
              >
                {t.contact}
              </a>
            </nav>

            {/* Right Controls: Mobile Menu Button, Theme Toggle, Animated WhatsApp 24 Hours Available */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                aria-label={mobileOpen ? dict.menuCloseAria : dict.menuOpenAria}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="min-[900px]:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)]/75 text-[var(--text)] hover:border-[var(--accent)] active:scale-95 transition-all cursor-pointer"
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
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)]/75 text-[var(--accent)] hover:border-[var(--accent)] active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-[900px]:inline-flex items-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold btn-mint wa-24h-pill whitespace-nowrap shrink-0 active:scale-95 group"
              >
                <span className="w-5 h-5 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                </span>
                <span>{t.available24h}</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Drawer (< 900px): Slim Thin Typography + Progressive Hierarchy + Submenu */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.navAria}
          className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1280px] z-40 bg-[var(--bg)]/97 backdrop-blur-xl flex flex-col justify-between px-6 sm:px-10 pt-24 pb-8 overflow-y-auto min-[900px]:hidden"
        >
          <nav className="flex flex-col items-start gap-1.5 w-full">
            {mobileNavItems.map((item, idx) => {
              const isCurrent =
                activeSection === item.href.replace("#", "") || clickedHref === item.href;

              if (item.hasSub) {
                return (
                  <div
                    key={item.href}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className="drawer-item-enter w-full"
                  >
                    <div className="flex items-center justify-between w-full">
                      <a
                        href={item.href}
                        onClick={() => handleAnchorClick(item.href)}
                        className={`font-modern tracking-[0.02em] py-1 inline-flex items-center gap-2 transition-all duration-200 hover:translate-x-2 active:scale-[0.98] ${item.sizeClass} ${
                          isCurrent
                            ? "text-[var(--accent)]"
                            : "text-[var(--text)] hover:text-[var(--accent)]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-[2px] transition-all duration-200 bg-[var(--accent)] ${
                            isCurrent ? "w-4" : "w-0"
                          }`}
                        />
                        <span>{item.label}</span>
                      </a>

                      <button
                        type="button"
                        aria-expanded={mobileServicesOpen}
                        aria-label="Toggle service disciplines"
                        onClick={() => setMobileServicesOpen((s) => !s)}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[var(--muted)] hover:text-[var(--accent)] active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            mobileServicesOpen ? "rotate-180 text-[var(--accent)]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {mobileServicesOpen && (
                      <div className="w-full flex flex-col items-center justify-center gap-2 py-2.5 px-4 my-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/55 text-center">
                        {t.mobileSubItems.map((sub, subIdx) => (
                          <a
                            key={sub.label}
                            href={sub.href}
                            onClick={() => {
                              if (sub.label.toLowerCase() === "portfolio") {
                                onSelectWorkCategory("all");
                              }
                              handleAnchorClick(sub.href);
                            }}
                            style={{ animationDelay: `${(idx + subIdx) * 35}ms` }}
                            className="drawer-item-enter font-modern font-medium text-base sm:text-lg tracking-normal text-[var(--muted)] hover:text-[var(--accent)] hover:scale-105 active:scale-[0.98] transition-all py-0.5 inline-flex items-center justify-center gap-2"
                          >
                            <span className="text-[var(--accent)] text-sm" aria-hidden="true">
                              ·
                            </span>
                            <span>{sub.label}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => handleAnchorClick(item.href)}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className={`drawer-item-enter font-modern tracking-[0.02em] py-1 w-full inline-flex items-center gap-2 transition-all duration-200 hover:translate-x-2 active:scale-[0.98] ${item.sizeClass} ${
                    isCurrent
                      ? "text-[var(--accent)]"
                      : "text-[var(--text)] hover:text-[var(--accent)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-[2px] transition-all duration-200 bg-[var(--accent)] ${
                      isCurrent ? "w-4" : "w-0"
                    }`}
                  />
                  {item.href === "#translator" && (
                    <Languages className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Bottom Drawer Action: WhatsApp 24 Hours Available */}
          <div className="pt-6 mt-6 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="btn-mint wa-24h-pill min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm font-semibold active:scale-95"
            >
              <span className="w-5 h-5 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-3.5 h-3.5" />
              </span>
              <span>{t.available24h}</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
