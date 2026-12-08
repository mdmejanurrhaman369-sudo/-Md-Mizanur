import type { SVGProps } from "react";

export function WhatsAppIcon({ className = "w-4 h-4", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.88.52 3.71 1.51 5.3L2 22l4.85-1.48A9.96 9.96 0 0 0 12.03 22c5.52 0 10-4.48 10-10S17.55 2 12.03 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.88.88.91-2.8-.2-.31A8.16 8.16 0 0 1 3.83 12c0-4.52 3.68-8.2 8.2-8.2 4.52 0 8.2 3.68 8.2 8.2 0 4.52-3.68 8.2-8.2 8.2Zm4.49-6.14c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.83-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.74 2.66 4.21 3.73.59.25 1.05.41 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.23-.17-.47-.29Z" />
    </svg>
  );
}

export function MetaIcon({ className = "w-5 h-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M6.7 6.4C4.2 6.4 2.3 9 2.3 12.6c0 3.2 1.6 5 3.6 5 1.7 0 3.1-1.3 4.8-4.2l1.3-2.2 1.3 2.2c1.7 2.9 3.1 4.2 4.8 4.2 2 0 3.6-1.8 3.6-5 0-3.6-1.9-6.2-4.4-6.2-1.8 0-3.2 1.3-4.6 3.5l-.7 1.1-.7-1.1C9.9 7.7 8.5 6.4 6.7 6.4Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleAdsIcon({ className = "w-5 h-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M14.3 4.2a2.4 2.4 0 0 0-3.28.88L4.2 16.9a2.4 2.4 0 1 0 4.16 2.4l6.82-11.82a2.4 2.4 0 0 0-.88-3.28Z"
        fill="#FBBC04"
      />
      <path
        d="M19.8 16.9 13 5.08a2.4 2.4 0 1 0-4.16 2.4L15.65 19.3a2.4 2.4 0 1 0 4.15-2.4Z"
        fill="#4285F4"
      />
      <circle cx="6.28" cy="18.1" r="2.4" fill="#34A853" />
    </svg>
  );
}

export function GoogleIcon({ className = "w-5 h-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...props}>
      <path
        d="M21.8 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.49a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.48Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.3 13.75a5.98 5.98 0 0 1 0-3.5V7.61H2.89a10 10 0 0 0 0 8.78l3.41-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.01 14.74 2 12 2A10 10 0 0 0 2.89 7.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function OpenAIIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5ZM3.6 18.3a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.85L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.67Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.79.79 0 0 0-.4.68v6.72Zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
    </svg>
  );
}

export function ClaudeIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M12 2.2c.6 0 1.02.46 1.12 1.2l.48 4.2 3.16-2.76c.54-.47 1.16-.44 1.56-.04.4.4.43 1.02-.04 1.56L15.52 9.5l4.2.48c.74.1 1.2.52 1.2 1.12 0 .6-.46 1.02-1.2 1.12l-4.2.48 2.76 3.16c.47.54.44 1.16.04 1.56-.4.4-1.02.43-1.56-.04l-3.16-2.76-.48 4.2c-.1.74-.52 1.2-1.12 1.2-.6 0-1.02-.46-1.12-1.2l-.48-4.2-3.16 2.76c-.54.47-1.16.44-1.56.04-.4-.4-.43-1.02.04-1.56l2.76-3.16-4.2-.48c-.74-.1-1.2-.52-1.2-1.12 0-.6.46-1.02 1.2-1.12l4.2-.48L5.68 6.36c-.47-.54-.44-1.16-.04-1.56.4-.4 1.02-.43 1.56.04L10.36 7.6l.48-4.2c.1-.74.52-1.2 1.16-1.2Z" />
    </svg>
  );
}

export function GeminiIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <defs>
        <linearGradient id="geminiGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#2FD6A1" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12.3 7.6 16.4 11.7 22 12C16.4 12.3 12.3 16.4 12 22C11.7 16.4 7.6 12.3 2 12C7.6 11.7 11.7 7.6 12 2Z"
        fill="url(#geminiGrad)"
      />
    </svg>
  );
}

export function PerplexityIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M12 2.5v19M5.2 6.8 12 11.5l6.8-4.7M5.2 17.2 12 12.5l6.8 4.7M5.2 6.8v10.4M18.8 6.8v10.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.8 3.2 12 7.5l4.2-4.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DeepSeekIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M4.5 14.2c1.2 3.3 4.3 5.5 8 5.5 4.7 0 8.5-3.6 8.5-8.2 0-2.5-1.1-4.8-3-6.3-1.4-1.1-3.3-1.1-4.4.3-.7.9-.6 2.1.1 2.9.8.9 1.3 2 1.1 3.3-.3 1.7-1.8 2.9-3.6 2.9-1.7 0-3-1-3.5-2.6-.3-1-1.3-1.6-2.3-1.3-1 .3-1.3 1.5-.9 3.5Z"
        fill="currentColor"
      />
      <circle cx="15.8" cy="9.4" r="1.3" fill="#0B1F1A" />
    </svg>
  );
}

export function GrokIcon({ className = "w-6 h-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M5.5 18.5 18.5 5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function FacebookIcon({ className = "w-5 h-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M13.6 21v-7.9h2.65l.4-3.1H13.6V8.03c0-.9.25-1.51 1.54-1.51h1.64V3.75c-.28-.04-1.26-.12-2.4-.12-2.37 0-4 1.45-4 4.11V10H7.7v3.1h2.68V21h3.22Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "w-5 h-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
    </svg>
  );
}
