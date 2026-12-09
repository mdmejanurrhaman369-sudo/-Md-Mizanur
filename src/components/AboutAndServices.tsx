import { Check } from "lucide-react";
import { WhatsAppIcon } from "./BrandIcons";
import { BRAND_CONFIG, BRAND_LOGO_ASSETS, DICTIONARY, type Language } from "../data/portfolioData";
import { buildWhatsAppUrl } from "../utils/portfolioLogic";

interface AboutAndServicesProps {
  lang: Language;
  reducedMotion: boolean;
}

type AssetLogoKey = keyof typeof BRAND_LOGO_ASSETS;

function MarqueeLogo({ id, label }: { id: string; label: string }) {
  const assetSrc = BRAND_LOGO_ASSETS[id as AssetLogoKey];
  if (!assetSrc) return null;

  return (
    <span
      className={`w-8 h-8 rounded-lg bg-white overflow-hidden inline-flex items-center justify-center shrink-0 shadow-sm ${
        id === "ai-web" ? "p-0.5" : "p-1.5"
      }`}
    >
      <img
        src={assetSrc}
        alt={label}
        decoding="async"
        className={`w-full h-full object-contain ${id === "gemini" ? "scale-[1.48]" : ""}`}
      />
    </span>
  );
}

export function AboutAndServices({ lang: _lang }: AboutAndServicesProps) {
  const about = DICTIONARY.en.about;
  const services = DICTIONARY.en.services;

  return (
    <>
      {/* ================================================================
          ABOUT + CORE CAPABILITIES (Clean Space Under Hero)
          ================================================================ */}
      <section id="about" className="pt-3 pb-3 sm:pt-4 sm:pb-4 lg:pt-4 lg:pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl reveal-item">
            <h2 className="font-sub font-bold text-3xl sm:text-4xl leading-none tracking-tight text-[var(--text)]">
              {about.heading}
            </h2>
            <p className="mt-3 text-base sm:text-lg font-normal leading-relaxed text-[var(--muted)] text-pretty">
              Building{" "}
              <a
                href="#home"
                className="font-semibold text-[var(--text)] hover:text-[var(--accent)] underline decoration-[var(--accent)]/55 underline-offset-2 transition-colors"
              >
                Fayex
              </a>
              , a next-gen platform for communities and digital services.
            </p>
          </div>
        </div>
      </section>

      <section id="services" className="pt-2 pb-5 sm:pt-3 sm:pb-6 lg:pb-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 01 / 02 / 03 Outlined Numbered Cards Pulled Directly Up Under About */}
          <div className="grid grid-cols-1 min-[900px]:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {services.cards.map((card, idx) => (
              <article
                key={card.num}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="reveal-item glass-card h-full p-5 sm:p-6 flex items-start gap-4"
              >
                <span className="outlined-num text-5xl sm:text-6xl shrink-0">
                  {card.num}
                </span>
                <div>
                  <h3 className="font-sub font-bold text-lg sm:text-xl text-[var(--text)] tracking-tight text-balance">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] sm:text-sm text-[var(--muted)] leading-relaxed text-pretty">
                    {card.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Infinite Horizontal AI + Social Brand Logo Marquee (Using All Uploaded Brand PNGs) */}
        <div
          className="marquee-container mt-8 py-4 border-y border-[var(--border)] bg-[var(--surface-glass)] overflow-hidden"
          aria-label={services.marqueeAria}
        >
          <div className="marquee-track items-center">
            {[...services.marqueeItems, ...services.marqueeItems].map((item, idx) => (
              <span
                key={`${item.id}-${idx}`}
                className="inline-flex items-center gap-3 px-4 py-2 mx-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/85 text-[var(--text)] whitespace-nowrap shadow-sm"
              >
                <MarqueeLogo id={item.id} label={item.label} />
                <span className="font-modern font-semibold text-sm sm:text-base tracking-tight">
                  {item.label}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-9 sm:mt-11">
          <h3 className="font-sub font-bold text-2xl sm:text-3xl text-[var(--text)] tracking-tight mb-5 reveal-item">
            {services.pricingTitle}
          </h3>

          <div className="grid grid-cols-1 min-[900px]:grid-cols-3 gap-5 items-stretch">
            {services.tiers.map((tier) => {
              const tierWhatsapp = buildWhatsAppUrl(
                BRAND_CONFIG.whatsappNumber,
                `${services.chooseMessagePrefix} ${tier.name} (${tier.price}).`
              );

              return (
                <article
                  key={tier.name}
                  className={`reveal-item glass-card p-6 sm:p-7 flex flex-col justify-between ${
                    tier.featured
                      ? "border-[var(--accent)] ring-1 ring-[var(--accent)]/40"
                      : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-modern font-bold text-2xl text-[var(--text)]">
                        {tier.name}
                      </h4>
                      {tier.featured && (
                        <span className="text-xs font-modern font-bold uppercase tracking-wider text-[var(--accent)]">
                          {services.popularBadge}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-4xl sm:text-5xl text-[var(--text)] tabular-nums">
                        {tier.price}
                      </span>
                      <span className="text-sm text-[var(--muted)]">{tier.period}</span>
                    </div>

                    <p className="mt-2.5 text-sm text-[var(--muted)]">{tier.desc}</p>

                    <ul className="mt-5 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-[var(--text)]"
                        >
                          <Check
                            className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={tierWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 min-h-[44px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap ${
                      tier.featured ? "btn-mint" : "btn-outline-mint"
                    }`}
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>
                      {services.chooseBtn} · {tier.name}
                    </span>
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
