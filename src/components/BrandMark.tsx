import { useState } from "react";
import { BRAND_CONFIG, type Language } from "../data/portfolioData";

interface BrandMarkProps {
  lang?: Language;
  size?: number;
  showWordmark?: boolean;
  wordmark?: string;
}

/**
 * <!-- REPLACE: Place your raster logo at /public/assets/logo.png to override the bespoke SVG monogram automatically -->
 */
export function BrandMark({
  lang = "en",
  size = 36,
  showWordmark = true,
  wordmark,
}: BrandMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const label = wordmark ?? BRAND_CONFIG.ownerShort[lang];

  const showRaster = Boolean(BRAND_CONFIG.logoPath) && !imgFailed;

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      {showRaster ? (
        <img
          src={BRAND_CONFIG.logoPath}
          alt={label}
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="rounded-lg object-contain shrink-0"
          style={{ width: size, height: size }}
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="10"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <path
            d="M9 28V12L15.5 21L22 12V28"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 28V12L31 20V28"
            stroke="var(--text)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {showWordmark && (
        <span
          className={`text-lg sm:text-xl tracking-[0.06em] text-[var(--text)] dark:text-white whitespace-nowrap ${
            lang === "bn" ? "font-bn font-bold" : "font-display font-bold"
          }`}
        >
          {label}
        </span>
      )}
    </span>
  );
}
