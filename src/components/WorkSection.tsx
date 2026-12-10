import { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, Code2, Monitor, Smartphone, X } from "lucide-react";
import { WhatsAppIcon } from "./BrandIcons";
import {
  BRAND_CONFIG,
  DICTIONARY,
  PORTFOLIO_PROJECTS,
  type Language,
  type ProjectCategory,
  type ProjectItem,
} from "../data/portfolioData";
import { buildWhatsAppUrl, filterProjects } from "../utils/portfolioLogic";
import { ProjectPreviewGraphic } from "./ProjectPreviewGraphic";

interface WorkSectionProps {
  lang: Language;
  activeCategory: ProjectCategory;
  onSelectCategory: (cat: ProjectCategory) => void;
  reducedMotion: boolean;
}

const DEFAULT_AI_HTML_DEMO = `<!doctype html>
<html>
<head>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #071914; color: #f1fbf7; display: grid; place-items: center; min-height: 100vh; padding: 20px; }
  .card { max-width: 420px; width: 100%; background: rgba(18,51,42,0.85); border: 1px solid rgba(47,214,161,0.35); border-radius: 18px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
  .tag { display: inline-block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #2fd6a1; font-weight: 700; margin-bottom: 10px; }
  h1 { margin: 0 0 8px; font-size: 24px; }
  p { margin: 0 0 18px; color: #9fc9b9; font-size: 14px; line-height: 1.5; }
  .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 18px; }
  .pill { background: rgba(47,214,161,0.12); border: 1px solid rgba(47,214,161,0.28); border-radius: 10px; padding: 10px 8px; text-align: center; font-size: 12px; font-weight: 600; }
  button { width: 100%; padding: 12px; border: 0; border-radius: 12px; background: linear-gradient(90deg,#17a47c,#2fd6a1); color: #041711; font-weight: 700; cursor: pointer; }
</style>
</head>
<body>
  <div class="card">
    <div class="tag">Fayex AI Build Preview</div>
    <h1>Recharge · Verified Studio · Live Quiz</h1>
    <p>Paste any AI-generated standalone HTML code in the editor to preview it live here.</p>
    <div class="row">
      <div class="pill">User App</div>
      <div class="pill">Studio App</div>
      <div class="pill">Admin</div>
    </div>
    <button onclick="this.textContent='Live Preview Active'">Test Interactive Button</button>
  </div>
</body>
</html>`;

export function WorkSection({
  lang,
  activeCategory,
  onSelectCategory,
  reducedMotion,
}: WorkSectionProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [htmlModalOpen, setHtmlModalOpen] = useState(false);
  const [htmlCode, setHtmlCode] = useState(DEFAULT_AI_HTML_DEMO);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");

  const t = DICTIONARY.en.work;
  const categories = DICTIONARY.en.nav.workMenu;
  const visibleProjects = filterProjects(PORTFOLIO_PROJECTS, activeCategory);

  useEffect(() => {
    if (!selectedProject && !htmlModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setHtmlModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedProject, htmlModalOpen]);

  return (
    <section id="work" className="pt-5 pb-6 sm:pt-7 sm:pb-8 lg:pt-8 lg:pb-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col min-[900px]:flex-row min-[900px]:items-end justify-between gap-6 mb-6">
          <div className="reveal-item">
            <p className="text-sm font-modern font-semibold text-[var(--accent)] mb-2">
              {t.kicker}
            </p>
            <h2 className="font-sub font-bold text-3xl sm:text-4xl leading-none tracking-tight text-[var(--text)]">
              {t.heading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Bar */}
            <div
              role="group"
              aria-label={t.filterAria}
              className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[var(--surface-glass)] border border-[var(--border)]"
            >
              {categories.map((cat) => {
                const active = activeCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectCategory(cat.value)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-modern font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "bg-[#059669] text-white font-semibold shadow-sm"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Live AI HTML Preview Trigger */}
            <button
              type="button"
              onClick={() => setHtmlModalOpen(true)}
              className="btn-outline-mint min-h-[44px] px-4 py-2 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t.htmlStudioBtn}</span>
            </button>
          </div>
        </div>

        {/* Project Cards Grid */}
        <div
          data-testid="work-project-grid"
          className="grid grid-cols-1 sm:grid-cols-2 min-[900px]:grid-cols-3 gap-6 items-stretch"
        >
          {visibleProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className={`group slice-card h-full text-left glass-card overflow-hidden flex flex-col cursor-pointer transition-all duration-300 ${
                project.id === "fayex-ecosystem"
                  ? "border-[var(--accent)]/55 ring-1 ring-[var(--accent)]/30 shadow-[0_14px_40px_rgba(47,214,161,0.12)]"
                  : ""
              } ${
                reducedMotion
                  ? ""
                  : "hover:-translate-y-1.5 hover:border-[var(--accent)]/60 hover:[transform:perspective(900px)_rotateX(2deg)_rotateY(-2deg)_translateY(-6px)]"
              }`}
            >
              {/* Preview Frame */}
              <div className="relative h-52 w-full overflow-hidden border-b border-[var(--border)] shrink-0">
                <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                  <ProjectPreviewGraphic project={project} lang={lang} />
                </div>

                {/* Hover Scrim Overlay */}
                <div className="absolute inset-0 bg-[#04140f]/75 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-[#041711] text-sm font-semibold">
                    <span>{t.viewProject}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </div>

              {/* Card Text */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent)]">
                    <span>{project.categoryLabel.en}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--muted)]">{project.year.en}</span>
                  </div>

                  <h3 className="mt-2 font-sub text-xl text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    {project.title.en}
                  </h3>

                  <p className="mt-2 text-[13.5px] sm:text-sm text-[var(--muted)] leading-[1.65]">
                    {project.summaryLines
                      ? project.summaryLines.map((line, lineIdx) => (
                          <span key={line} className="block sm:inline">
                            {line}
                            {lineIdx < 2 ? " " : ""}
                          </span>
                        ))
                      : project.summary.en}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Project Detail Modal (Includes Fayex Proposal Key Points) */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="glass-card bg-[var(--surface)] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent)]">
                <span>{selectedProject.categoryLabel.en}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--muted)]">{selectedProject.year.en}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.metrics.en}</span>
              </div>

              <button
                type="button"
                aria-label={t.closeModal}
                onClick={() => setSelectedProject(null)}
                className="w-11 h-11 rounded-xl border border-[var(--border)] inline-flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="h-56 sm:h-64 rounded-xl overflow-hidden border border-[var(--border)] mb-6">
              <ProjectPreviewGraphic project={selectedProject} lang={lang} />
            </div>

            <h3
              id="project-modal-title"
              className="font-display text-3xl sm:text-4xl text-[var(--text)]"
            >
              {selectedProject.title.en}
            </h3>

            <p className="mt-3 text-base text-[var(--muted)] leading-relaxed">
              {selectedProject.description.en}
            </p>

            {/* Key Proposal Points (Fayex Digital Ecosystem Highlights) */}
            {selectedProject.proposalHighlights && (
              <div className="mt-6 pt-5 border-t border-[var(--border)]">
                <p className="text-xs font-modern font-bold uppercase tracking-wider text-[var(--accent)] mb-3">
                  {t.highlightsLabel}
                </p>
                <ul className="space-y-2.5">
                  {selectedProject.proposalHighlights.en.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[var(--text)] leading-relaxed"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[var(--border)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                {t.techLabel}
              </p>
              <p className="text-sm text-[var(--text)]">
                {selectedProject.techStack.en.join(" · ")}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  BRAND_CONFIG.whatsappNumber,
                  `${t.inquireMessagePrefix} "${selectedProject.title.en}" ${t.inquireMessageSuffix}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-mint min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm active:scale-95"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.inquireBtn}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Sandboxed AI HTML Live Project Showcase Modal */}
      {htmlModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="html-studio-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHtmlModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <div className="glass-card bg-[var(--surface)] w-full max-w-5xl max-h-[92vh] overflow-y-auto p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
              <div>
                <h3
                  id="html-studio-title"
                  className="font-display text-2xl sm:text-3xl text-[var(--text)]"
                >
                  {t.htmlStudioTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)]">
                  {t.htmlStudioSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewViewport("desktop")}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    previewViewport === "desktop"
                      ? "bg-[var(--accent)] text-[#041711] font-semibold"
                      : "border border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewViewport("mobile")}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    previewViewport === "mobile"
                      ? "bg-[var(--accent)] text-[#041711] font-semibold"
                      : "border border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  aria-label="Close AI HTML previewer"
                  onClick={() => setHtmlModalOpen(false)}
                  className="w-10 h-10 rounded-xl border border-[var(--border)] inline-flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 flex flex-col gap-2">
                <label
                  htmlFor="ai-html-input"
                  className="text-xs font-modern font-semibold uppercase tracking-wider text-[var(--accent)]"
                >
                  HTML / CSS / JS Source
                </label>
                <textarea
                  id="ai-html-input"
                  rows={14}
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  spellCheck={false}
                  className="w-full p-3.5 rounded-xl bg-[var(--bg-deep)] border border-[var(--border)] font-mono text-xs text-[var(--text)] leading-relaxed resize-y"
                />
              </div>

              <div className="lg:col-span-7 flex flex-col gap-2">
                <span className="text-xs font-modern font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Live Rendered Output
                </span>
                <div className="flex-1 min-h-[340px] rounded-xl border border-[var(--border-strong)] bg-[#04140f] p-2 flex items-center justify-center overflow-hidden">
                  <iframe
                    title="AI HTML Live Sandbox"
                    sandbox="allow-scripts"
                    srcDoc={htmlCode}
                    className={`h-[340px] sm:h-[380px] rounded-lg bg-white transition-all duration-300 ${
                      previewViewport === "mobile" ? "w-[360px] max-w-full" : "w-full"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
