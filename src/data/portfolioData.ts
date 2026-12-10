export type Language = "en" | "bn";
export type ThemeMode = "dark" | "light";
export type ProjectCategory = "all" | "ui-design" | "web-apps" | "saas" | "billing";

// <!-- REPLACE: Update owner contact details, logo path, and portrait path here -->
export const BRAND_CONFIG = {
  ownerShort: {
    en: "MD MEJAN",
    bn: "এমডি মেজান",
  },
  ownerFull: {
    en: "SK MD Mizanur Rahaman",
    bn: "শেখ মোহাম্মদ মিজানুর রহমান",
  },
  // WhatsApp number in international format without '+'
  whatsappNumber: "919046878184",
  // Contact email address
  email: "mdmejanurrhaman369@gmail.com",
  emailDisplay: {
    en: "mdmejanurrhaman369@gmail.com",
    bn: "mdmejanurrhaman369@gmail.com",
  },
  // Display phone number
  phoneDisplay: {
    en: "+91 90468 78184",
    bn: "+৯১ ৯০৪৬৮ ৭৮১৮৪",
  },
  // Optional raster logo path (leave empty to render inline M/M monogram cleanly without 404s)
  logoPath: "",
  // Profile photo provided by user (black-jacket Fayex portrait cutout)
  photoPath: "/assets/aistudio/image_9cd26fe5.png",
  roles: {
    en: [
      "Entrepreneur",
      "New Startup Builder",
      "Founder · Fayex",
      "AI & SaaS Architect",
    ],
    bn: ["উদ্যোক্তা", "স্টার্টআপ নির্মাতা", "প্রতিষ্ঠাতা · ফায়েক্স", "এআই ও স্যাস আর্কিটেক্ট"],
  },
  socials: {
    github: "https://github.com/mdmejanurrhaman369-sudo",
    google: "https://sk-md-mizanur.vercel.app/",
    linkedin: "https://in.linkedin.com/in/sk-md-mizanur-rahaman",
  },
};

export const BRAND_LOGO_ASSETS = {
  gemini: "/assets/aistudio/image_ab8d0019.png",
  openai: "/assets/aistudio/image_7512c748.png",
  grok: "/assets/aistudio/image_b455bc27.png",
  claude: "/assets/aistudio/image_0a445d1d.png",
  meta: "/assets/aistudio/image_1d747392.png",
  "google-ads": "/assets/aistudio/image_b9aa2cfa.png",
  deepseek: "/assets/aistudio/image_d9b5a04e.png",
  facebook: "/assets/aistudio/image_1fd7323b.png",
  youtube: "/assets/aistudio/image_f2bcae46.png",
  instagram: "/assets/aistudio/image_7b04d573.png",
  whatsapp: "/assets/aistudio/image_eb8cbf58.png",
  "ai-web": "/assets/aistudio/image_deaed236.png",
  perplexity: "/assets/aistudio/image_88c3cc12.png",
} as const;

export interface ProjectItem {
  id: string;
  category: Exclude<ProjectCategory, "all">;
  categoryLabel: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  summaryLines?: [string, string, string];
  description: Record<Language, string>;
  techStack: Record<Language, string[]>;
  year: Record<Language, string>;
  metrics: Record<Language, string>;
  previewCode: Record<Language, string>;
  accentHue: string;
  previewType: "fayex" | "saas" | "billing" | "fintech" | "commerce" | "clinic";
  proposalHighlights?: Record<Language, string[]>;
  // REPLACE: Optional custom image URL per project (/assets/project-1.jpg, etc.)
  imagePath?: string;
}

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: "fayex-ecosystem",
    category: "saas",
    categoryLabel: { en: "Flagship Ecosystem · SaaS", bn: "ফ্ল্যাগশিপ ইকোসিস্টেম · স্যাস" },
    title: {
      en: "Fayex Digital Ecosystem Platform",
      bn: "ফায়েক্স ডিজিটাল ইকোসিস্টেম প্ল্যাটফর্ম",
    },
    summary: {
      en: "3-app platform uniting recharge, BBPS utility billing, verified institutions, and live quizzes.",
      bn: "ইউজার অ্যাপ, ইনস্টিটিউশন স্টুডিও এবং সুপার অ্যাডমিন সমন্বিত পূর্ণাঙ্গ ডিজিটাল প্ল্যাটফর্ম।",
    },
    summaryLines: [
      "3-app system uniting recharge,",
      "BBPS utility pay, institutions,",
      "and live community quizzes.",
    ],
    description: {
      en: "Complete multi-service digital venture uniting daily mobile recharge & BBPS utility with verified community institutions (mosques, madrasas, temples), digital contributions (Zakat, Fitra, monthly member bills), auditable reward coin ledgers, and high-concurrency real-time quizzes.",
      bn: "ইউজার অ্যাপ, ইনস্টিটিউশন স্টুডিও অ্যাপ এবং সুপার অ্যাডমিন ওয়েব প্যানেল নিয়ে গঠিত পূর্ণাঙ্গ ফায়েক্স ডিজিটাল ইকোসিস্টেম।",
    },
    proposalHighlights: {
      en: [
        "3 Connected Apps: User App (Flutter), Institution Studio App (Flutter) & Super Admin Web Panel (Next.js) backed by one modular Node.js + PostgreSQL + Redis API.",
        "Idempotent Recharge & BBPS Engine: WhatsApp OTP sign-in, server-side duplicate protection, automated reconciliation & instant QR-verified PDF receipts.",
        "Verified Institutions & Studio Suite: Location/PIN discovery, role-based committee access, recurring monthly bills, automated reminders & transparent settlement tracking.",
        "Auditable Reward Coins & Live Quiz: Append-only coin ledger plus server-synchronized quizzes load-tested for 2,000+ simultaneous players with dynamic speed scoring (0–3s: 3 pts, 3–4s: 2 pts, 4–10s: 1 pt).",
        "Zero Hard-Coded Business Rules: Runtime fees, coin caps, quiz rules, feature flags, ad safety & 2FA audit logs controlled live from Super Admin.",
      ],
      bn: [
        "৩টি সমন্বিত অ্যাপ: ইউজার অ্যাপ, ইনস্টিটিউশন স্টুডিও অ্যাপ এবং সুপার অ্যাডমিন প্যানেল।",
        "নিরাপদ রিচার্জ ও বিবিপিএস পেমেন্ট, হোয়াটসঅ্যাপ ওটিপি এবং QR-ভেরিফাইড পিডিএফ রসিদ।",
        "ভেরিফাইড প্রতিষ্ঠান, মাসিক বিলিং এবং রিয়েল-টাইম ২,০০০+ প্লেয়ার লাইভ কুইজ।",
      ],
    },
    techStack: {
      en: ["Flutter (User & Studio)", "Next.js Super Admin", "Node.js + PostgreSQL", "Redis + Socket.IO", "BBPS & WhatsApp OTP"],
      bn: ["ফ্লাটার", "নেক্সটজেএস", "নোডজেএস + পোস্টগ্রেএসকিউএল", "রেডিস + ওয়েবসকেট", "বিবিপিএস ও হোয়াটসঅ্যাপ ওটিপি"],
    },
    year: { en: "2026", bn: "২০২৬" },
    metrics: { en: "3 Apps · 2,000+ Live Quiz Players", bn: "৩ অ্যাপ · ২,০০০+ লাইভ কুইজ প্লেয়ার" },
    previewCode: { en: "fayex-ecosystem · 3 apps", bn: "ফায়েক্স-ইকোসিস্টেম" },
    accentHue: "#2fd6a1",
    previewType: "fayex",
  },
  {
    id: "ledgerflow-billing",
    category: "billing",
    categoryLabel: { en: "Billing Software", bn: "বিলিং সফটওয়্যার" },
    title: {
      en: "LedgerFlow GST & POS Suite",
      bn: "লেজারফ্লো জিএসটি ও পিওএস সুইট",
    },
    summary: {
      en: "Multi-branch retail POS billing, thermal invoice printing, and live stock ledger sync.",
      bn: "মাল্টি-ব্রাঞ্চ রিটেল বিলিং, থার্মাল ইনভয়েস প্রিন্টিং ও রিয়েল-টাইম স্টক লেজার।",
    },
    summaryLines: [
      "Multi-branch retail POS billing,",
      "thermal receipt printing, and",
      "live stock ledger tracking.",
    ],
    description: {
      en: "Designed and engineered a keyboard-first billing & inventory platform handling 12,000+ daily invoices with offline queue sync, GST tax breakdowns, and automated WhatsApp receipt sharing.",
      bn: "কীবোর্ড-ফার্স্ট বিলিং ও ইনভেন্টরি প্ল্যাটফর্ম যা অফলাইন সিঙ্ক, জিএসটি হিসাব এবং স্বয়ংক্রিয় হোয়াটসঅ্যাপ রসিদ শেয়ারিংসহ দৈনিক ১২,০০০+ ইনভয়েস পরিচালনা করে।",
    },
    techStack: {
      en: ["React", "TypeScript", "Node.js", "PostgreSQL", "Thermal Print API"],
      bn: ["রিয়্যাক্ট", "টাইপস্ক্রিপ্ট", "নোডজেএস", "পোস্টগ্রেএসকিউএল", "থার্মাল প্রিন্ট এপিআই"],
    },
    year: { en: "2026", bn: "২০২৬" },
    metrics: { en: "12K+ Daily Invoices", bn: "দৈনিক ১২,০০০+ ইনভয়েস" },
    previewCode: { en: "ledgerflow-billing", bn: "লেজারফ্লো-বিলিং" },
    accentHue: "#2fd6a1",
    previewType: "billing",
  },
  {
    id: "pulseboard-saas",
    category: "saas",
    categoryLabel: { en: "SaaS", bn: "স্যাস" },
    title: {
      en: "PulseBoard Revenue Ops",
      bn: "পালসবোর্ড রেভিনিউ অপস",
    },
    summary: {
      en: "Subscription analytics, churn risk forecasting, and team controls inside one deck.",
      bn: "সাবস্ক্রিপশন বিশ্লেষণ, গ্রাহক ধরে রাখার পূর্বাভাস এবং টিম ওয়ার্কস্পেস নিয়ন্ত্রণ।",
    },
    summaryLines: [
      "Subscription analytics, cohort",
      "churn tracking, and smart team",
      "controls inside one deck.",
    ],
    description: {
      en: "Full-stack B2B SaaS platform enabling founders to monitor MRR movements, automate dunning sequences, and manage role-based workspace permissions from a unified dark-mode command deck.",
      bn: "ব্যবসায়িক স্যাস প্ল্যাটফর্ম যা উদ্যোক্তাদের মাসিক আয় পর্যবেক্ষণ, স্বয়ংক্রিয় রিমাইন্ডার এবং রোল-ভিত্তিক টিম এক্সেস পরিচালনা সহজ করে।",
    },
    techStack: {
      en: ["Next.js", "Tailwind CSS", "Stripe Webhooks", "Chart Engine"],
      bn: ["নেক্সটজেএস", "টেলউইন্ড সিএসএস", "পেমেন্ট ওয়েবহুক", "চার্ট ইঞ্জিন"],
    },
    year: { en: "2026", bn: "২০২৬" },
    metrics: { en: "+38% Retention Lift", bn: "+৩৮% গ্রাহক ধরে রাখার হার" },
    previewCode: { en: "pulseboard-saas", bn: "পালসবোর্ড-স্যাস" },
    accentHue: "#34d399",
    previewType: "saas",
  },
  {
    id: "kashpay-ui",
    category: "ui-design",
    categoryLabel: { en: "Product Systems", bn: "প্রোডাক্ট সিস্টেম" },
    title: {
      en: "KashPay Digital Wallet System",
      bn: "ক্যাশপে ডিজিটাল ওয়ালেট সিস্টেম",
    },
    summary: {
      en: "Mobile fintech wallet flows with reusable components and biometric QR transfers.",
      bn: "দ্রুত লেনদেন ও মোবাইল ব্যাংকিংয়ের জন্য পূর্ণাঙ্গ ডিজাইন সিস্টেম।",
    },
    summaryLines: [
      "Mobile fintech wallet flows with",
      "reusable system modules and",
      "instant QR payment sheets.",
    ],
    description: {
      en: "Crafted a bilingual mobile fintech interface system with 90+ reusable Figma components, high-contrast dark surfaces, biometric confirmation sheets, and instant QR scan flows.",
      bn: "৯০+ পুনঃব্যবহারযোগ্য ডিজাইন কম্পোনেন্ট, স্পষ্ট ডার্ক সারফেস এবং বায়োমেট্রিক পেমেন্ট ফ্লো সহ ফিনটেক ইন্টারফেস।",
    },
    techStack: {
      en: ["Figma", "Design Tokens", "Prototyping", "WCAG AA"],
      bn: ["ফিগমা", "ডিজাইন টোকেন", "প্রোটোটাইপিং", "অ্যাক্সেসিবিলিটি মান"],
    },
    year: { en: "2025", bn: "২০২৫" },
    metrics: { en: "1.8s Transfer Flow", bn: "১.৮ সেকেন্ডে লেনদেন" },
    previewCode: { en: "kashpay-ui", bn: "ক্যাশপে-ইউআই" },
    accentHue: "#10b981",
    previewType: "fintech",
  },
  {
    id: "novacare-webapp",
    category: "web-apps",
    categoryLabel: { en: "Web Apps", bn: "ওয়েব অ্যাপস" },
    title: {
      en: "NovaCare Clinic Portal",
      bn: "নোভাকেয়ার ক্লিনিক পোর্টাল",
    },
    summary: {
      en: "Doctor scheduling, digital records, and live patient queue tracking web platform.",
      bn: "ডাক্তার অ্যাপয়েন্টমেন্ট, ডিজিটাল প্রেসক্রিপশন ও রোগীর সিরিয়াল ট্র্যাকিং ওয়েব অ্যাপ।",
    },
    summaryLines: [
      "Doctor booking, smart patient",
      "records, and live token queue",
      "tracking built for clinics.",
    ],
    description: {
      en: "Built an end-to-end clinic operations web application featuring real-time token displays, automated SMS/WhatsApp reminders, and structured patient visit timelines.",
      bn: "রিয়েল-টাইম টোকেন প্রদর্শন, স্বয়ংক্রিয় এসএমএস/হোয়াটসঅ্যাপ রিমাইন্ডার এবং রোগীর ইতিহাস সংরক্ষণসহ সম্পূর্ণ ক্লিনিক পরিচালনা অ্যাপ।",
    },
    techStack: {
      en: ["React", "Express", "WebSockets", "PDF Generator"],
      bn: ["রিয়্যাক্ট", "এক্সপ্রেস", "ওয়েবসকেট", "পিডিএফ জেনারেটর"],
    },
    year: { en: "2025", bn: "২০২৫" },
    metrics: { en: "42% Faster Check-in", bn: "৪২% দ্রুত চেক-ইন" },
    previewCode: { en: "novacare-webapp", bn: "নোভাকেয়ার-অ্যাপ" },
    accentHue: "#2fd6a1",
    previewType: "clinic",
  },
  {
    id: "verdant-commerce",
    category: "web-apps",
    categoryLabel: { en: "Web Apps", bn: "ওয়েব অ্যাপস" },
    title: {
      en: "Verdant D2C Storefront",
      bn: "ভার্ডান্ট অনলাইন স্টোরফ্রন্ট",
    },
    summary: {
      en: "High-speed headless storefront with instant cart drawer and WhatsApp COD checkout.",
      bn: "দ্রুতগতির অনলাইন শপ, তাৎক্ষণিক কার্ট ও ক্যাশ-অন-ডেলিভারি যাচাইকরণ।",
    },
    summaryLines: [
      "Fast headless D2C storefront",
      "with instant cart drawers and",
      "one-tap WhatsApp checkout.",
    ],
    description: {
      en: "Engineered a conversion-focused e-commerce storefront featuring sub-second page transitions, smart bundle upsells, and one-tap WhatsApp order confirmation.",
      bn: "অতি দ্রুত পেজ পরিবর্তন, স্মার্ট বান্ডেল অফার ও এক ক্লিকে হোয়াটসঅ্যাপ অর্ডার নিশ্চিতকরণসহ আধুনিক ই-কমার্স স্টোর।",
    },
    techStack: {
      en: ["TypeScript", "Vite", "Edge Cache", "WhatsApp API"],
      bn: ["টাইপস্ক্রিপ্ট", "ভাইট", "এজ ক্যাশ", "হোয়াটসঅ্যাপ এপিআই"],
    },
    year: { en: "2025", bn: "২০২৫" },
    metrics: { en: "4.6% Checkout Rate", bn: "৪.৬% চেকআউট হার" },
    previewCode: { en: "verdant-commerce", bn: "ভার্ডান্ট-স্টোর" },
    accentHue: "#22c55e",
    previewType: "commerce",
  },
];

export const DICTIONARY = {
  en: {
    pageTitle: "MD Mejan — AI App Builder, Digital Ads & SaaS Architect",
    langToggleLabel: "BN",
    langToggleAria: "Switch language to Bengali",
    themeLightAria: "Switch to light mode",
    themeDarkAria: "Switch to dark mode",
    navAria: "Primary navigation",
    footerNavAria: "Footer quick links",
    homeAria: "MD Mejan Home",
    menuOpenAria: "Open navigation menu",
    menuCloseAria: "Close navigation menu",
    nav: {
      home: "Home",
      about: "About",
      services: "Services",
      work: "Work",
      process: "Process",
      contact: "Contact",
      whatsapp: "WhatsApp",
      available24h: "24/7 Available",
      available24hShort: "24/7",
      servicesMenu: [
        { label: "Digital Marketing", desc: "Meta, Google & ChatGPT Ads", href: "#services" },
        { label: "Full-Stack AI Apps", desc: "Fast AI web applications", href: "#services" },
        { label: "SaaS Platforms", desc: "Scalable multi-tenant software", href: "#services" },
        { label: "Brand AI Ads Creation", desc: "High-converting brand campaigns", href: "#services" },
      ],
      mobileSubItems: [
        { label: "Digital Marketing", href: "#services" },
        { label: "AI Web Apps", href: "#services" },
        { label: "SaaS Platforms", href: "#services" },
        { label: "Brand AI Ads Creation", href: "#services" },
        { label: "Portfolio", href: "#work" },
      ],
      workMenu: [
        { label: "All", value: "all" as ProjectCategory },
        { label: "Product Systems", value: "ui-design" as ProjectCategory },
        { label: "Web Apps", value: "web-apps" as ProjectCategory },
        { label: "SaaS", value: "saas" as ProjectCategory },
        { label: "Billing Software", value: "billing" as ProjectCategory },
      ],
    },
    hero: {
      kicker: "Venture Architect · Founder",
      headline: "AI & SAAS STARTUPS",
      intro: "Building AI web apps, digital ad engines, and scalable SaaS.",
      hireMe: "Build Together",
      viewWork: "View Work",
      liveVoiceBtn: "24/7 Available",
      hireMessage: "Hi MD Mejan, I would like to discuss building a new app or business venture.",
      portraitAlt: "Portrait of MD Mejan (SK MD Mizanur Rahaman)",
      orbitAria: "Rotating AI ecosystem logos",
      aiStack: [
        { id: "grok", name: "Grok", note: "Real-time intelligence & social web" },
        { id: "openai", name: "ChatGPT", note: "Next-gen AI automation & product intelligence" },
        { id: "claude", name: "Claude", note: "Deep code synthesis & system architecture" },
        { id: "meta", name: "Meta AI", note: "Open ecosystem models & social scale" },
        { id: "deepseek", name: "DeepSeek", note: "Fast reasoning & scalable engineering" },
      ],
    },
    about: {
      kicker: "About",
      heading: "About",
      lines: [
        "Co-Founder at Fayex | Building Next-Gen Digital Ecosystems.",
      ],
      moreViewBtn: "More View",
      lessViewBtn: "Hide Details",
      goalsTitle: "My Business Goals",
      goalsName: "SK MD Mizanur",
      goalsLeadRest:
        "my goal is to build an innovative digital startup blending smart business services, fast mobile recharge tools, live educational quizzes, student engagement, and partner skill growth inside one unified digital platform.",
      goalsLead:
        "I'm SK MD Mizanur — my goal is to build an innovative digital startup blending smart business services, fast mobile recharge tools, live educational quizzes, student engagement, and partner skill growth inside one unified digital platform.",
      goalsItems: [
        {
          num: "01",
          title: "Planning",
          desc: "Structuring clear product architecture, operational roadmaps, and sustainable venture growth.",
        },
        {
          num: "02",
          title: "Web & Mobile Products",
          desc: "Developing fast, reliable cross-platform web applications and mobile products built for daily users.",
        },
        {
          num: "03",
          title: "Workflow Digitization",
          desc: "Automating everyday institutional records, recurring member billing, and community workflows cleanly.",
        },
        {
          num: "04",
          title: "Service Integration",
          desc: "Connecting secure mobile recharge, BBPS utility workflows, and QR-verified digital receipts.",
        },
        {
          num: "05",
          title: "Quiz & Educational Products",
          desc: "Launching real-time interactive quizzes, student engagement modules, and partner skill-learning tools.",
        },
        {
          num: "06",
          title: "Testing & Improvement",
          desc: "Running continuous quality audits, real user feedback cycles, and rapid system performance tuning.",
        },
      ],
      stats: [],
    },
    services: {
      kicker: "Capabilities & Tiers",
      heading: "AI-Driven Builds",
      cards: [
        {
          num: "01",
          title: "Digital Marketing",
          desc: "Targeted campaigns across Meta, Google, and ChatGPT Ads built to scale qualified brand leads.",
          lines: [
            "Targeted campaigns across Meta,",
            "Google, and ChatGPT Ads built",
            "to scale qualified brand leads.",
          ] as [string, string, string],
        },
        {
          num: "02",
          title: "Full-Stack AI Web Apps",
          desc: "Custom AI web applications with conversion-ready ad funnels engineered cleanly for scale.",
          lines: [
            "Custom AI web applications with",
            "conversion-ready ad funnels",
            "engineered cleanly for scale.",
          ] as [string, string, string],
        },
        {
          num: "03",
          title: "SaaS & Business Platforms",
          desc: "Multi-tenant subscription SaaS, smart workflow dashboards, and scalable POS billing software.",
          lines: [
            "Multi-tenant subscription SaaS,",
            "smart workflow dashboards, and",
            "scalable POS billing software.",
          ] as [string, string, string],
        },
        {
          num: "04",
          title: "Brand AI Ads Creation",
          desc: "High-impact AI brand creatives, smart conversion copy, and ad funnels built for rapid ROI.",
          lines: [
            "High-impact AI brand creatives,",
            "smart conversion copy, and ad",
            "funnels built for rapid ROI.",
          ] as [string, string, string],
        },
      ],
      marqueeAria: "AI & Social Tech Stack",
      marqueeItems: [
        { id: "openai", label: "ChatGPT" },
        { id: "claude", label: "Claude AI" },
        { id: "gemini", label: "Gemini AI" },
        { id: "perplexity", label: "Perplexity AI" },
        { id: "deepseek", label: "DeepSeek AI" },
        { id: "grok", label: "Grok AI" },
        { id: "meta", label: "Meta" },
        { id: "google-ads", label: "Google Ads" },
        { id: "facebook", label: "Facebook" },
        { id: "youtube", label: "YouTube" },
        { id: "instagram", label: "Instagram" },
        { id: "whatsapp", label: "WhatsApp" },
        { id: "ai-web", label: "AI Website Builder" },
      ],
      pricingTitle: "Transparent Build Tiers",
      popularBadge: "Popular",
      chooseBtn: "Get Started",
      chooseMessagePrefix: "Hi MD Mejan, I want to start with",
      tiers: [
        {
          name: "Starter",
          price: "₹7,000",
          period: "/ Launch & Ads",
          featured: false,
          desc: "Clean AI launch site and ad-ready brand foundation for new ventures.",
          features: [
            "Custom AI Launch Website Setup",
            "WhatsApp & Direct Email Lead Setup",
            "Meta & Google Ad Pixel Integration",
            "Fast Turnaround Launch",
          ],
        },
        {
          name: "Growth",
          price: "₹15,000",
          period: "/ AI Web App",
          featured: true,
          desc: "Complete interactive AI web app with ad tracking and admin workflows.",
          features: [
            "Complete Frontend + Backend API",
            "AI & Marketing Workflow Automation",
            "Database & Auth Setup",
            "30 Days Post-Launch Support",
          ],
        },
        {
          name: "Enterprise",
          price: "Custom",
          period: "/ AI & SaaS Suite",
          featured: false,
          desc: "Full-scale multi-tenant SaaS ecosystems, brand ads, and custom ventures.",
          features: [
            "Multi-Tenant SaaS Architecture",
            "Billing / Ad Analytics / Reporting",
            "Dedicated AI Engineering & QA",
            "24/7 Priority Scaling Support",
          ],
        },
      ],
    },
    work: {
      kicker: "Portfolio & Proposal Highlights",
      heading: "Selected Work",
      filterAria: "Filter projects by category",
      viewProject: "View Project",
      closeModal: "Close project preview",
      techLabel: "Technology Stack",
      highlightsLabel: "Key Ecosystem Capabilities",
      inquireBtn: "Build Similar Project",
      inquireMessagePrefix: "Hi MD Mejan, I saw",
      inquireMessageSuffix: "and want to discuss a similar project.",
      htmlStudioBtn: "Preview AI HTML",
      htmlStudioTitle: "AI HTML Live Project Showcase",
      htmlStudioSubtitle: "Paste any standalone AI-generated HTML/CSS/JS build to preview & showcase live inside your portfolio.",
    },
    process: {
      kicker: "Workflow",
      heading: "The 4-Step Process",
      steps: [
        {
          num: "01",
          title: "Understand",
          desc: "Deep discovery into your business goals, target audience needs, and key revenue growth metrics.",
          descLines: [
            "Deep discovery into your business",
            "goals, target audience needs, and",
            "key revenue growth metrics.",
          ] as [string, string, string],
        },
        {
          num: "02",
          title: "Architect",
          desc: "Clear campaign funnels, smart AI blueprints, and fast interactive user flows built to convert.",
          descLines: [
            "Clear campaign funnels, smart AI",
            "blueprints, and fast interactive",
            "user flows built to convert.",
          ] as [string, string, string],
        },
        {
          num: "03",
          title: "Develop",
          desc: "Clean modular frontend code and scalable AI backends engineered for daily speed and security.",
          descLines: [
            "Clean modular frontend code and",
            "scalable AI backends engineered",
            "for daily speed and security.",
          ] as [string, string, string],
        },
        {
          num: "04",
          title: "Deliver",
          desc: "Complete cross-browser QA tests, live cloud deployment, training guides, and scaling support.",
          descLines: [
            "Complete cross-browser QA tests,",
            "live cloud deployment, training",
            "guides, and scaling support.",
          ] as [string, string, string],
        },
      ],
    },
    testimonials: {
      regionAria: "Client testimonials",
      kicker: "Testimonials",
      heading: "Client Trust",
      prevAria: "Previous testimonial",
      nextAria: "Next testimonial",
      dotAriaPrefix: "Show testimonial",
      items: [
        {
          quote:
            "MD Mejan redesigned our wholesale billing portal from scratch. Invoice speed doubled and our staff learned the keyboard shortcuts in a single afternoon.",
          name: "Rajesh Verma",
          role: "Uttar Pradesh",
          company: "India",
          outcome: "2x Faster Daily Billing Workflow",
        },
        {
          quote:
            "Our SaaS onboarding drop-off fell dramatically after his UI overhaul. Clean visual hierarchy, thoughtful mobile responsiveness, and rock-solid engineering.",
          name: "Priya Deshmukh",
          role: "Mumbai",
          company: "India",
          outcome: "+38% Trial-To-Paid Conversion",
        },
        {
          quote:
            "From initial Figma wireframes to live deployment, communication was seamless. The bilingual support helped us reach regional merchants effortlessly.",
          name: "Arifuzzaman Khan",
          role: "West Bengal",
          company: "India",
          outcome: "42% Reduction In Patient Wait Times",
        },
      ],
    },

    contact: {
      kicker: "Build a Venture",
      heading: "Let's Build Something New",
      nameLabel: "Your Name",
      namePlaceholder: "Enter your full name",
      phoneLabel: "Phone Number",
      phonePlaceholder: "Enter mobile / WhatsApp number",
      focusLabel: "Project / Business Focus",
      messageLabel: "Business or App Idea",
      messagePlaceholder: "Share what app, product, or business we are building...",
      submitBtn: "Send to Email",
      sendingBtn: "Sending...",
      sendEmailBtn: "Open in Email App",
      sendWhatsappBtn: "Send on WhatsApp",
      successTitle: "Details Received!",
      successBody:
        "Your message is saved and ready for mdmejanurrhaman369@gmail.com. You can also send it directly via your email app or WhatsApp below.",
      sideTitle: "Direct Channels",
      hoursLabel: "Availability",
      hoursValue: "Open 24 Hours · 7 Days a Week",
      focusOptions: [
        "AI Web Application",
        "New SaaS Venture",
        "Business Platform",
        "Landing Page",
        "Custom Partnership",
      ],
    },
    footer: {
      pagesHeading: "Pages",
      connectHeading: "Connect",
      copyright: "© 2026 MD Mejan. All rights reserved.",
      tagline: "AI App Builder · Digital Ads · SaaS Architect",
      hoursBadge: "Open 24 Hours",
      tooltipWhatsapp: "Chat on WhatsApp",
    },
  },
  bn: {
    pageTitle: "এমডি মেজান — ইউআই ডিজাইনার, ওয়েব ডেভেলপার ও স্যাস নির্মাতা",
    langToggleLabel: "ইংরেজি",
    langToggleAria: "ভাষা ইংরেজিতে পরিবর্তন করুন",
    themeLightAria: "লাইট মোডে যান",
    themeDarkAria: "ডার্ক মোডে যান",
    navAria: "মূল নেভিগেশন",
    footerNavAria: "ফুটার লিংকসমূহ",
    homeAria: "এমডি মেজান হোম",
    menuOpenAria: "মেনু খুলুন",
    menuCloseAria: "মেনু বন্ধ করুন",
    nav: {
      home: "হোম",
      about: "পরিচিতি",
      services: "সেবাসমূহ",
      work: "প্রজেক্ট",
      process: "কর্মপদ্ধতি",
      contact: "যোগাযোগ",
      whatsapp: "হোয়াটসঅ্যাপ",
      available24h: "২৪ ঘণ্টা অ্যাভেলেবেল",
      available24hShort: "২৪ ঘণ্টা",
      servicesMenu: [
        { label: "ডিজিটাল মার্কেটিং", desc: "মেটা, গুগল ও চ্যাটজিপিটি অ্যাডস", href: "#services" },
        { label: "এআই ওয়েব অ্যাপ", desc: "দ্রুত ও নির্ভরযোগ্য এআই ওয়েব সিস্টেম", href: "#services" },
        { label: "স্যাস প্ল্যাটফর্ম", desc: "পূর্ণাঙ্গ সাবস্ক্রিপশন সফটওয়্যার", href: "#services" },
        { label: "ব্র্যান্ড অ্যাড ক্রিয়েশন", desc: "কনভার্সন-ফোকাসড ব্র্যান্ড অ্যাড", href: "#services" },
      ],
      mobileSubItems: [
        { label: "Digital Marketing", href: "#services" },
        { label: "AI Web Apps", href: "#services" },
        { label: "SaaS Platforms", href: "#services" },
        { label: "Brand AI Ads Creation", href: "#services" },
        { label: "Portfolio", href: "#work" },
      ],
      workMenu: [
        { label: "সবগুলো", value: "all" as ProjectCategory },
        { label: "প্রোডাক্ট সিস্টেম", value: "ui-design" as ProjectCategory },
        { label: "ওয়েব অ্যাপস", value: "web-apps" as ProjectCategory },
        { label: "স্যাস", value: "saas" as ProjectCategory },
        { label: "বিলিং সফটওয়্যার", value: "billing" as ProjectCategory },
      ],
    },
    hero: {
      intro: "আধুনিক ইউআই, দ্রুতগতির ওয়েব অ্যাপ ও স্কেলেবল স্যাস নির্মাতা।",
      hireMe: "কাজ শুরু করুন",
      viewWork: "প্রজেক্ট দেখুন",
      liveVoiceBtn: "২৪ ঘণ্টা অ্যাভেলেবেল",
      hireMessage: "হ্যালো এমডি মেজান, আমি একটি নতুন প্রজেক্ট নিয়ে কথা বলতে চাই।",
      portraitAlt: "এমডি মেজান (শেখ মোহাম্মদ মিজানুর রহমান)-এর প্রতিকৃতি",
      orbitAria: "সোশ্যাল মিডিয়া ও ডিজিটাল গ্রোথ প্ল্যাটফর্ম",
      platforms: [
        {
          id: "meta",
          name: "মেটা",
          note: "সোশ্যাল মিডিয়া গ্রোথ ও আকর্ষণীয় ব্র্যান্ডিং",
        },
        {
          id: "whatsapp",
          name: "হোয়াটসঅ্যাপ",
          note: "তাৎক্ষণিক ক্লায়েন্ট যোগাযোগ ও লিড অটোমেশন",
        },
        {
          id: "google-ads",
          name: "গুগল অ্যাডস",
          note: "সার্চ ক্যাম্পেইন ও কনভার্সন ল্যান্ডিং পেজ",
        },
      ],
    },
    about: {
      kicker: "আমার সম্পর্কে",
      heading: "ডিজিটাল সিস্টেম নির্মাণ",
      lines: [
        "আমি আধুনিক ইউআই ডিজাইন, দ্রুতগতির ওয়েব অ্যাপ এবং স্কেলেবল স্যাস তৈরি করি।",
        "প্রতিটি প্রজেক্টে থাকে নান্দনিক ডিজাইন ও শক্তিশালী কোডের সমন্বয়।",
        "আপনার ব্র্যান্ডকে এগিয়ে নিতে ও প্রবৃদ্ধি বাড়াতে।",
      ],
      stats: [
        { target: 48, suffix: "+", label: "সম্পন্ন প্রজেক্ট" },
        { target: 5, suffix: "+", label: "বছরের অভিজ্ঞতা" },
        { target: 32, suffix: "+", label: "সন্তুষ্ট ক্লায়েন্ট" },
      ],
    },
    services: {
      kicker: "সেবাসমূহ ও প্রাইসিং",
      heading: "ব্যবসার প্রবৃদ্ধির জন্য সেবা",
      cards: [
        {
          num: "০১",
          title: "ইউআই/ইউএক্স ও প্রোডাক্ট ডিজাইন",
          desc: "স্পষ্ট টাইপোগ্রাফি ও আধুনিক লেআউটে তৈরি কনভার্সন-রেডি ইন্টারফেস এবং ডিজাইন সিস্টেম।",
        },
        {
          num: "০২",
          title: "ফুল-স্ট্যাক ওয়েব অ্যাপস",
          desc: "সার্চ অপ্টিমাইজেশন ও দ্রুত লোডিং স্পিডের জন্য উপযোগী রেসপন্সিভ ওয়েব অ্যাপ ও ল্যান্ডিং পেজ।",
        },
        {
          num: "০৩",
          title: "স্যাস ও বিলিং প্ল্যাটফর্ম",
          desc: "সাবস্ক্রিপশন স্যাস প্রোডাক্ট, অ্যাডমিন প্যানেল এবং কাস্টম জিএসটি/পিওএস বিলিং সফটওয়্যার।",
        },
      ],
      marqueeAria: "মূল দক্ষতাসমূহ",
      marqueeItems: [
        "ইউআই/ইউএক্স ডিজাইন",
        "ল্যান্ডিং পেজ",
        "স্যাস প্ল্যাটফর্ম",
        "বিলিং সফটওয়্যার",
        "অ্যাডমিন প্যানেল",
        "রেসপন্সিভ ওয়েব",
      ],
      pricingTitle: "স্বচ্ছ প্রজেক্ট প্যাকেজ",
      popularBadge: "জনপ্রিয়",
      chooseBtn: "বেছে নিন",
      chooseMessagePrefix: "হ্যালো এমডি মেজান, আমি বেছে নিতে চাই",
      tiers: [
        {
          name: "স্টার্টার",
          price: "₹১৪,৯৯৯",
          period: "/ ল্যান্ডিং পেজ",
          featured: false,
          desc: "ব্যক্তিগত ব্র্যান্ড, পোর্টফোলিও এবং প্রোডাক্ট লঞ্চের জন্য আদর্শ।",
          features: [
            "কাস্টম রেসপন্সিভ ইউআই/ইউএক্স",
            "বাংলা বা একক ভাষা সেটআপ",
            "হোয়াটসঅ্যাপ ও কন্টাক্ট ইন্টিগ্রেশন",
            "সার্চ ও স্পিড অপ্টিমাইজেশন",
          ],
        },
        {
          name: "গ্রোথ",
          price: "₹৩৯,৯৯৯",
          period: "/ ওয়েব অ্যাপ",
          featured: true,
          desc: "অ্যাডমিন ড্যাশবোর্ড ও কাস্টম ওয়ার্কফ্লো প্রয়োজন এমন ব্যবসার জন্য।",
          features: [
            "সম্পূর্ণ ফ্রন্টএন্ড + ব্যাকএন্ড এপিআই",
            "অ্যাডমিন ড্যাশবোর্ড ও রোল এক্সেস",
            "ডেটাবেজ ও অথেনটিকেশন সেটআপ",
            "লঞ্চের পর ৩০ দিনের সাপোর্ট",
          ],
        },
        {
          name: "এন্টারপ্রাইজ",
          price: "কাস্টম",
          period: "/ স্যাস ও বিলিং",
          featured: false,
          desc: "পূর্ণাঙ্গ মাল্টি-ইউজার স্যাস বা কাস্টম পিওএস ও বিলিং সফটওয়্যার।",
          features: [
            "স্যাস আর্কিটেকচার ও সাবস্ক্রিপশন",
            "থার্মাল ইনভয়েস ও জিএসটি রিপোর্টিং",
            "ডেডিকেটেড ডিজাইন সিস্টেম ও মান যাচাই",
            "অগ্রাধিকার সাপোর্ট ও স্কেলিং",
          ],
        },
      ],
    },
    work: {
      kicker: "নির্বাচিত প্রজেক্টসমূহ",
      heading: "সাম্প্রতিক কাজ",
      filterAria: "ক্যাটাগরি অনুযায়ী প্রজেক্ট বাছাই করুন",
      viewProject: "বিস্তারিত দেখুন",
      closeModal: "প্রিভিউ বন্ধ করুন",
      techLabel: "ব্যবহৃত প্রযুক্তি",
      inquireBtn: "এমন প্রজেক্ট তৈরি করুন",
      inquireMessagePrefix: "হ্যালো এমডি মেজান, আমি দেখেছি",
      inquireMessageSuffix: "এবং এমন একটি প্রজেক্ট নিয়ে কথা বলতে চাই।",
    },
    process: {
      kicker: "কাজের ধাপসমূহ",
      heading: "৪ ধাপের কর্মপদ্ধতি",
      steps: [
        {
          num: "০১",
          title: "বোঝা ও বিশ্লেষণ",
          desc: "আপনার ব্যবসার লক্ষ্য, ইউজারদের সমস্যা এবং প্রয়োজনীয় ফিচারগুলো স্পষ্ট করা।",
        },
        {
          num: "০২",
          title: "ডিজাইন",
          desc: "হাই-কনট্রাস্ট ওয়্যারফ্রেম, প্রোটোটাইপ এবং আধুনিক ভিজ্যুয়াল ডিজাইন তৈরি।",
        },
        {
          num: "০৩",
          title: "ডেভেলপমেন্ট",
          desc: "দ্রুত, নিরাপদ ও স্কেলেবল ফ্রন্টএন্ড এবং ব্যাকএন্ড কোডিং।",
        },
        {
          num: "০৪",
          title: "ডেলিভারি",
          desc: "সম্পূর্ণ টেস্টিং, লাইভ ডেপ্লয়মেন্ট এবং লঞ্চ-পরবর্তী গাইডলাইন।",
        },
      ],
    },
    testimonials: {
      regionAria: "ক্লায়েন্টদের মতামত",
      kicker: "ক্লায়েন্টদের মতামত",
      heading: "ক্লায়েন্ট রিভিউ",
      prevAria: "পূর্ববর্তী মতামত",
      nextAria: "পরবর্তী মতামত",
      dotAriaPrefix: "মতামত দেখুন",
      items: [
        {
          quote:
            "এমডি মেজান আমাদের হোলসেল বিলিং পোর্টাল নতুন করে তৈরি করেছেন। ইনভয়েস গতি দ্বিগুণ হয়েছে এবং টিম খুব সহজেই ব্যবহার করতে পারছে।",
          name: "রাজেশ ভার্মা",
          role: "উত্তরপ্রদেশ",
          company: "ভারত",
          outcome: "দৈনিক বিলিংয়ে ২গুণ গতি",
        },
        {
          quote:
            "তাঁর ইউআই ডিজাইন পরিবর্তনের পর আমাদের স্যাস প্ল্যাটফর্মে পেইড কনভার্সন ৩৮% বেড়েছে। কোডের মান ও রেসপন্সিভনেস অসাধারণ।",
          name: "প্রিয়া দেশমুখ",
          role: "মুম্বাই",
          company: "ভারত",
          outcome: "+৩৮% ট্রায়াল থেকে পেইড কনভার্সন",
        },
        {
          quote:
            "প্রথম স্কেচ থেকে লাইভ লঞ্চ পর্যন্ত যোগাযোগ ছিল চমৎকার। সহজ ইন্টারফেস থাকায় আমাদের ক্লায়েন্টরা সহজে ব্যবহার করছে।",
          name: "আরিফুজ্জামান খান",
          role: "পশ্চিমবঙ্গ",
          company: "ভারত",
          outcome: "অপেক্ষার সময় ৪২% কমেছে",
        },
      ],
    },

    contact: {
      kicker: "প্রজেক্ট নিয়ে কথা বলুন",
      heading: "যোগাযোগ করুন",
      nameLabel: "আপনার নাম",
      namePlaceholder: "সম্পূর্ণ নাম লিখুন",
      contactLabel: "ফোন বা ইমেইল",
      contactPlaceholder: "হোয়াটসঅ্যাপ নম্বর বা ইমেইল",
      serviceLabel: "প্রয়োজনীয় সেবা",
      budgetLabel: "আনুমানিক বাজেট",
      messageLabel: "প্রজেক্টের বিবরণ",
      messagePlaceholder: "আপনার প্রজেক্ট, সময়সীমা ও ফিচার সম্পর্কে লিখুন...",
      submitBtn: "তথ্য পাঠান",
      sendWhatsappBtn: "হোয়াটসঅ্যাপে পাঠান",
      successTitle: "তথ্য প্রস্তুত!",
      successBody:
        "ধন্যবাদ! আপনার প্রজেক্টের তথ্য যাচাই সম্পন্ন হয়েছে। দ্রুত উত্তরের জন্য নিচের বাটনে ক্লিক করে হোয়াটসঅ্যাপে পাঠান।",
      sideTitle: "সরাসরি যোগাযোগ",
      hoursLabel: "কর্মঘণ্টা",
      hoursValue: "শনি – বৃহঃ · সকাল ১০টা – রাত ৮টা",
      servicesOptions: [
        "ইউআই/ইউএক্স ডিজাইন",
        "ওয়েব অ্যাপ্লিকেশন",
        "ল্যান্ডিং পেজ",
        "স্যাস প্ল্যাটফর্ম",
        "বিলিং / পিওএস সফটওয়্যার",
      ],
      budgetOptions: [
        "₹১৫,০০০ – ₹৩০,০০০",
        "₹৩০,০০০ – ₹৭৫,০০০",
        "₹৭৫,০০০+",
        "মাসিক রিটেনার",
      ],
    },
    footer: {
      quickLinks: "দ্রুত লিংক",
      connect: "সংযুক্ত থাকুন",
      copyright: "© ২০২৬ এমডি মেজান। সর্বস্বত্ব সংরক্ষিত।",
      tagline: "ইউআই ডিজাইনার · ওয়েব ডেভেলপার · স্যাস নির্মাতা",
      tooltipWhatsapp: "হোয়াটসঅ্যাপে চ্যাট করুন",
    },
  },
} as const;
