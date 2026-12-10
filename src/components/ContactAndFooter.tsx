import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Send,
  Github,
  Linkedin,
  ArrowUpRight,
} from "lucide-react";
import { GoogleIcon, WhatsAppIcon } from "./BrandIcons";
import { CustomSelect } from "./CustomSelect";
import { BrandMark } from "./BrandMark";
import { BRAND_CONFIG, DICTIONARY, type Language } from "../data/portfolioData";
import {
  buildContactWhatsAppMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "../utils/portfolioLogic";

interface ContactAndFooterProps {
  lang: Language;
}

export function ContactSection({ lang: _lang }: ContactAndFooterProps) {
  const dict = DICTIONARY.en;
  const c = dict.contact;
  const nav = dict.nav;

  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    phone: "",
    focus: c.focusOptions[0],
    message: "",
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(values);
    if (!result.valid) {
      setErrors(result.errors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
    } catch {
      // Non-blocking fallback so confirmation & direct email/WhatsApp links stay available
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    BRAND_CONFIG.whatsappNumber,
    dict.hero.hireMessage
  );

  const whatsappFormUrl = buildWhatsAppUrl(
    BRAND_CONFIG.whatsappNumber,
    buildContactWhatsAppMessage(values)
  );

  const mailtoFormUrl = buildMailtoUrl(BRAND_CONFIG.email, values);

  return (
    <section id="contact" className="pt-4 pb-8 sm:pt-5 sm:pb-10 lg:pt-6 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mb-6 reveal-item">
            <p className="text-sm font-semibold text-[var(--accent)] mb-1.5">
              {c.kicker}
            </p>
            <h2 className="font-sub font-bold text-[clamp(1.35rem,5.2vw,2.2rem)] sm:text-3xl lg:text-4xl leading-none tracking-tight text-[var(--text)] whitespace-nowrap">
              {c.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-8 items-start">
            {/* Form Column */}
            <div className="min-[900px]:col-span-7 glass-card p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[var(--text)] mb-1.5"
                    >
                      {c.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={values.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      placeholder={c.namePlaceholder}
                      aria-invalid={Boolean(errors.name)}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-red-400 font-medium">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-medium text-[var(--text)] mb-1.5"
                    >
                      {c.phoneLabel}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={values.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      placeholder={c.phonePlaceholder}
                      aria-invalid={Boolean(errors.phone)}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1.5 text-xs text-red-400 font-medium">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span
                    id="contact-focus-label"
                    className="block text-sm font-medium text-[var(--text)] mb-1.5"
                  >
                    {c.focusLabel}
                  </span>
                  <CustomSelect
                    id="contact-focus"
                    labelId="contact-focus-label"
                    value={values.focus}
                    onChange={(val) => handleChange("focus", val)}
                    options={c.focusOptions.map((opt) => ({
                      value: opt,
                      label: opt,
                    }))}
                  />
                  {errors.focus && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400 font-medium">
                      {errors.focus}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[var(--text)] mb-1.5"
                  >
                    {c.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    placeholder={c.messagePlaceholder}
                    aria-invalid={Boolean(errors.message)}
                    className="w-full p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400 font-medium">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-mint min-h-[46px] px-7 py-3 inline-flex items-center gap-2 text-sm sm:text-base cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? c.sendingBtn : c.submitBtn}</span>
                </button>
              </form>

              {submitted && (
                <div
                  role="status"
                  className="mt-6 p-5 rounded-xl border border-[var(--accent)] bg-[var(--glow)] transition-all"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-sub text-lg text-[var(--text)]">
                        {c.successTitle}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">{c.successBody}</p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={mailtoFormUrl}
                          className="btn-mint min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm active:scale-95"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>{c.sendEmailBtn}</span>
                        </a>
                        <a
                          href={whatsappFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline-mint min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm active:scale-95"
                        >
                          <WhatsAppIcon className="w-4 h-4 text-[var(--accent)]" />
                          <span>{c.sendWhatsappBtn}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Side Panel */}
            <aside className="min-[900px]:col-span-5 glass-card p-6 sm:p-8 flex flex-col gap-6">
              <div>
                <h3 className="font-sub text-2xl text-[var(--text)]">{c.sideTitle}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {BRAND_CONFIG.ownerFull.en}
                </p>
              </div>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-mint min-h-[46px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base active:scale-95"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{nav.whatsapp} · +91 90468 78184</span>
              </a>

              <div className="space-y-4 pt-4 border-t border-[var(--border)] text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="text-[var(--text)] hover:text-[var(--accent)] transition-colors break-all"
                  >
                    {BRAND_CONFIG.emailDisplay.en}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <a
                    href="tel:+919046878184"
                    className="text-[var(--text)] hover:text-[var(--accent)] transition-colors"
                  >
                    {BRAND_CONFIG.phoneDisplay.en}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[var(--muted)]">{c.hoursLabel}</p>
                    <p className="text-[var(--accent)] font-medium">{c.hoursValue}</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
  );
}

export function SiteFooter({ lang: _lang }: ContactAndFooterProps) {
  const dict = DICTIONARY.en;
  const f = dict.footer;
  const nav = dict.nav;

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "error" | "sent">("idle");

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setNewsletterStatus("error");
      return;
    }
    setNewsletterStatus("sent");
    setNewsletterEmail("");
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    BRAND_CONFIG.whatsappNumber,
    dict.hero.hireMessage
  );

  const footerPages = [
    { label: nav.home, href: "#home" },
    { label: nav.about, href: "#about" },
    { label: nav.services, href: "#services" },
    { label: nav.work, href: "#work" },
    { label: nav.process, href: "#process" },
    { label: nav.contact, href: "#contact" },
  ];

  return (
    <>
      {/* ================================================================
          CURVED WAVE BANNER + 4-COLUMN FOOTER (Website Colors & Fonts)
          ================================================================ */}
      <footer className="relative w-full overflow-hidden border-t border-[var(--border)] bg-[var(--bg-deep)]">
        {/* Top Curved Emerald Banner Band */}
        <div
          className="relative overflow-hidden pt-14 pb-20 sm:pt-16 sm:pb-24"
          style={{ backgroundColor: "var(--footer-wave)" }}
        >
          {/* Decorative sweeping geometric SVG ribbon */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 320"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-15"
            preserveAspectRatio="none"
          >
            <path
              d="M180,-40 C360,180 620,60 760,210 C890,340 1080,100 1240,20"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="44"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <p className="font-modern text-xs sm:text-[13px] font-semibold tracking-[0.06em] text-[#0a1f18] dark:text-white mb-2">
              {f.tagline}
            </p>
            <h2 className="font-sub font-bold text-2xl sm:text-3xl lg:text-4xl leading-[1.08] tracking-tight text-[var(--text)] text-balance">
              Subscribe To Receive Project Updates
            </h2>

            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="mt-7 max-w-md mx-auto flex items-center gap-1.5 rounded-full bg-[var(--bg-deep)] border border-[var(--border-strong)] p-1.5 shadow-lg"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email Address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== "idle") setNewsletterStatus("idle");
                }}
                placeholder="Email Address"
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-sm font-modern text-[var(--text)] placeholder:text-[var(--muted)]/75 focus:outline-none"
              />
              <button
                type="submit"
                className="btn-mint rounded-full min-h-[40px] px-6 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              >
                Submit
              </button>
            </form>

            {newsletterStatus === "error" && (
              <p role="alert" className="mt-2.5 text-xs font-modern text-red-400 font-medium">
                Please enter a valid email address.
              </p>
            )}
            {newsletterStatus === "sent" && (
              <p role="status" className="mt-2.5 text-xs font-modern text-[var(--accent)] font-semibold">
                Thank you — you are on the updates list!
              </p>
            )}
          </div>

          {/* Smooth Concave Arch Curve into Lower Deep-Emerald Footer */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-10 sm:h-14 block"
          >
            <path d="M0,12 Q720,88 1440,12 L1440,72 L0,72 Z" fill="var(--bg-deep)" />
          </svg>
        </div>

        {/* Lower 4-Column Clean Footer */}
        <div className="relative bg-[var(--bg-deep)] pt-4 pb-10 sm:pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[var(--border)]">
              {/* Col 1: Brand Lockup */}
              <div className="lg:col-span-5 flex flex-col items-start gap-4">
                <BrandMark lang="en" size={38} showWordmark wordmark="MIZANUR" />
                <p className="font-modern text-base font-bold text-[var(--text)]">
                  {BRAND_CONFIG.ownerFull.en}
                </p>
                <p className="font-modern text-sm text-[var(--muted)] max-w-sm leading-relaxed text-pretty">
                  Founder,{" "}
                  <a
                    href="#home"
                    className="font-semibold text-[var(--text)] hover:text-[var(--accent)] underline decoration-[var(--accent)]/50 underline-offset-2 transition-colors"
                  >
                    Fayex
                  </a>{" "}
                  Digital Solutions. Crafting AI web apps, digital ads &amp; scalable SaaS.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  {/* WhatsApp: green badge with white mark (active link) */}
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nav.whatsapp}
                    className="w-11 h-11 rounded-xl bg-[#25D366] text-white shadow-md inline-flex items-center justify-center hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                  </a>

                  {/* LinkedIn: blue icon linked to supplied profile */}
                  <a
                    href={BRAND_CONFIG.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-11 h-11 rounded-xl bg-[#0A66C2] text-white shadow-md inline-flex items-center justify-center hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all"
                  >
                    <Linkedin className="w-5 h-5" aria-hidden="true" />
                  </a>

                  {/* Multicolor Google G */}
                  {BRAND_CONFIG.socials.google ? (
                    <a
                      href={BRAND_CONFIG.socials.google}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Google"
                      title="Website"
                      className="w-11 h-11 rounded-xl bg-white border border-[var(--border)] shadow-md inline-flex items-center justify-center hover:brightness-105 hover:-translate-y-0.5 active:scale-95 transition-all"
                    >
                      <GoogleIcon className="w-5 h-5" />
                    </a>
                  ) : (
                    <span
                      role="img"
                      aria-label="Google (URL pending)"
                      title="Google"
                      className="w-11 h-11 rounded-xl bg-white border border-[var(--border)] shadow-sm inline-flex items-center justify-center opacity-90 select-none"
                    >
                      <GoogleIcon className="w-5 h-5" />
                    </span>
                  )}

                  {/* White GitHub mark on charcoal */}
                  {BRAND_CONFIG.socials.github ? (
                    <a
                      href={BRAND_CONFIG.socials.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      title="GitHub"
                      className="w-11 h-11 rounded-xl bg-[#24292F] text-white border border-white/15 shadow-md inline-flex items-center justify-center hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all"
                    >
                      <Github className="w-5 h-5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      role="img"
                      aria-label="GitHub (URL pending)"
                      title="GitHub"
                      className="w-11 h-11 rounded-xl bg-[#24292F] text-white border border-white/15 shadow-sm inline-flex items-center justify-center opacity-90 select-none"
                    >
                      <Github className="w-5 h-5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </div>

              {/* Col 2: Direct Details */}
              <div className="lg:col-span-3 space-y-4 font-modern text-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-1">
                    Phone
                  </p>
                  <a
                    href="tel:+919046878184"
                    className="text-[var(--text)] hover:text-[var(--accent)] transition-colors font-medium tabular-nums"
                  >
                    +91 90468 78184
                  </a>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-1">
                    Email
                  </p>
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="text-[var(--muted)] hover:text-[var(--accent)] transition-colors break-all"
                  >
                    {BRAND_CONFIG.emailDisplay.en}
                  </a>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-1">
                    Availability
                  </p>
                  <p className="text-[var(--text)] inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>{f.hoursBadge}</span>
                  </p>
                </div>
              </div>

              {/* Col 3: Pages */}
              <div className="lg:col-span-2">
                <h3 className="font-display text-lg tracking-wider text-[var(--accent)] mb-3">
                  {f.pagesHeading}
                </h3>
                <nav
                  aria-label={dict.footerNavAria}
                  className="flex flex-col gap-2 text-sm font-modern"
                >
                  {footerPages.slice(0, 5).map((page) => (
                    <a
                      key={page.href}
                      href={page.href}
                      className="text-[var(--muted)] hover:text-[var(--accent)] hover:translate-x-1 transition-all"
                    >
                      {page.label}
                    </a>
                  ))}
                </nav>
              </div>

              {/* Col 4: Connect */}
              <div className="lg:col-span-2">
                <h3 className="font-display text-lg tracking-wider text-[var(--accent)] mb-3">
                  {f.connectHeading}
                </h3>
                <div className="flex flex-col gap-2 text-sm font-modern">
                  <a
                    href="#contact"
                    className="text-[var(--muted)] hover:text-[var(--accent)] hover:translate-x-1 transition-all inline-flex items-center gap-1"
                  >
                    <span>Contact</span>
                  </a>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--muted)] hover:text-[var(--accent)] hover:translate-x-1 transition-all inline-flex items-center gap-1"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="text-[var(--muted)] hover:text-[var(--accent)] hover:translate-x-1 transition-all inline-flex items-center gap-1"
                  >
                    <span>Email</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-6 text-center text-xs font-modern text-[var(--muted)]">
              <p>
                {f.copyright}
                <span className="ml-1">
                  Founder,{" "}
                  <a
                    href="#home"
                    className="font-semibold text-[var(--text)] hover:text-[var(--accent)] underline decoration-[var(--accent)]/50 underline-offset-2 transition-colors"
                  >
                    Fayex
                  </a>{" "}
                  Digital Solutions
                </span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export function ContactAndFooter({ lang }: ContactAndFooterProps) {
  return (
    <>
      <ContactSection lang={lang} />
      <SiteFooter lang={lang} />
    </>
  );
}
