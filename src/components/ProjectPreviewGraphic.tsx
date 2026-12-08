import type { Language, ProjectItem } from "../data/portfolioData";

export function ProjectPreviewGraphic({
  project,
  lang,
}: {
  project: ProjectItem;
  lang: Language;
}) {
  if (project.imagePath) {
    return (
      <img
        src={project.imagePath}
        alt={project.title[lang]}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  const isBn = lang === "bn";

  return (
    <div className="w-full h-full bg-[#071914] p-4 flex flex-col justify-between select-none relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-25 blur-2xl"
        style={{ background: project.accentHue }}
      />

      {/* Top Window Chrome */}
      <div className="flex items-center justify-between text-[11px] text-[#9fc9b9] border-b border-white/10 pb-2">
        <span className="tracking-tight truncate">{project.previewCode[lang]}</span>
        <span className="text-[#2fd6a1]">{project.year[lang]}</span>
      </div>

      {/* Domain-Specific Vector Wireframe Visual */}
      <div className="my-auto py-3">
        {project.previewType === "billing" && (
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 rounded-lg bg-white/5 border border-white/10 p-2.5 space-y-1.5">
              <div className="h-2 w-16 rounded bg-[#2fd6a1]/70" />
              <div className="h-1.5 w-full rounded bg-white/15" />
              <div className="h-1.5 w-5/6 rounded bg-white/15" />
              <div className="h-1.5 w-2/3 rounded bg-white/15" />
            </div>
            <div className="col-span-5 rounded-lg bg-[#2fd6a1]/15 border border-[#2fd6a1]/35 p-2.5 flex flex-col justify-between">
              <div className="text-[10px] text-[#9fc9b9]">
                {isBn ? "জিএসটি মোট" : "GST Total"}
              </div>
              <div className="font-display text-xl text-[#2fd6a1] tracking-wider">
                {isBn ? "₹৪২,৮৯০" : "₹42,890"}
              </div>
            </div>
          </div>
        )}

        {project.previewType === "saas" && (
          <div className="space-y-2">
            <div className="flex items-end gap-1.5 h-16 px-1">
              {[38, 52, 46, 70, 62, 86, 94].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-[#0f7a5c] to-[#2fd6a1]"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-[#9fc9b9]">
              <span>{isBn ? "মাসিক আয় বৃদ্ধি" : "MRR GROWTH"}</span>
              <span className="text-[#2fd6a1]">{isBn ? "+৩৮.৪%" : "+38.4%"}</span>
            </div>
          </div>
        )}

        {project.previewType === "fintech" && (
          <div className="flex items-center justify-center gap-3">
            <div className="w-24 h-20 rounded-xl bg-gradient-to-br from-[#0f7a5c] to-[#194b3d] border border-[#2fd6a1]/40 p-2.5 flex flex-col justify-between">
              <div className="w-4 h-3 rounded-sm bg-[#2fd6a1]/80" />
              <div className="text-[10px] text-white">
                {isBn ? "•••• ৪৮২৯" : "•••• 4829"}
              </div>
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="h-2.5 w-4/5 rounded bg-white/20" />
              <div className="h-2 w-3/5 rounded bg-[#2fd6a1]/50" />
              <div className="h-2 w-2/3 rounded bg-white/10" />
            </div>
          </div>
        )}

        {project.previewType === "clinic" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-3 py-2">
              <span className="text-[10px] text-[#f1fbf7]">
                {isBn ? "টোকেন #১৪ · ডা. সেন" : "Token #14 · Dr. Sen"}
              </span>
              <span className="text-[10px] text-[#2fd6a1]">
                {isBn ? "সক্রিয়" : "ACTIVE"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-3 py-2">
              <span className="text-[10px] text-[#9fc9b9]">
                {isBn ? "টোকেন #১৫ · অপেক্ষমান" : "Token #15 · Waiting"}
              </span>
              <span className="text-[10px] text-[#9fc9b9]">
                {isBn ? "৩ মিনিট" : "3 MIN"}
              </span>
            </div>
          </div>
        )}

        {project.previewType === "commerce" && (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((box) => (
              <div
                key={box}
                className="rounded-lg bg-white/5 border border-white/10 p-2 flex flex-col gap-1.5"
              >
                <div className="h-8 rounded bg-[#2fd6a1]/20" />
                <div className="h-1.5 w-3/4 rounded bg-white/20" />
                <div className="h-1.5 w-1/2 rounded bg-[#2fd6a1]/60" />
              </div>
            ))}
          </div>
        )}

        {project.previewType === "fayex" && (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { name: "User App", sub: "Recharge & BBPS" },
                { name: "Studio App", sub: "Institutions" },
                { name: "Super Admin", sub: "Live Quiz 2K+" },
              ].map((app) => (
                <div
                  key={app.name}
                  className="rounded-lg bg-[#2fd6a1]/12 border border-[#2fd6a1]/35 p-2 flex flex-col justify-between"
                >
                  <span className="text-[10px] font-semibold text-[#2fd6a1] truncate">
                    {app.name}
                  </span>
                  <span className="text-[9px] text-[#f1fbf7]/80 truncate mt-0.5">
                    {app.sub}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 text-[10px]">
              <span className="text-[#9fc9b9]">Verified Receipts &amp; Reward Coins</span>
              <span className="inline-flex items-center gap-1 text-[#2fd6a1] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2fd6a1] animate-pulse" />
                LIVE
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Footer metric line */}
      <div className="text-[11px] font-medium text-[#2fd6a1] tracking-wide">
        {project.metrics[lang]}
      </div>
    </div>
  );
}
