import { useEffect, useState } from "react";

interface BurstItem {
  id: number;
  x: number;
  y: number;
}

export function ClickBurstOverlay({ reducedMotion }: { reducedMotion: boolean }) {
  const [bursts, setBursts] = useState<BurstItem[]>([]);

  useEffect(() => {
    if (reducedMotion) return;

    let nextId = 1;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest("a, button, [role='button'], [role='option'], select, input");
      if (!interactive) return;

      const id = nextId++;
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 460);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [reducedMotion]);

  if (reducedMotion || bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      style={{ clipPath: "inset(0 max(0px, calc((100vw - 1280px) / 2)))" }}
    >
      {bursts.map((burst) => (
        <span
          key={burst.id}
          className="click-burst-ring"
          style={{ left: burst.x, top: burst.y }}
        />
      ))}
    </div>
  );
}
