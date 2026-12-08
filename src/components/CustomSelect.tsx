import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  labelId?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CustomSelect({
  id,
  labelId,
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-label={!labelId ? ariaLabel : undefined}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        className={`w-full min-h-[46px] px-4 rounded-xl bg-[var(--bg)] border text-sm text-[var(--text)] flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed ${
          open
            ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/20"
            : "border-[var(--border)] hover:border-[var(--border-strong)]"
        }`}
      >
        <span className="truncate text-left">{selectedOption?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-[var(--accent)] shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={labelId}
          aria-label={!labelId ? ariaLabel : undefined}
          className="dropdown-panel absolute left-0 right-0 top-full mt-2 z-50 max-h-64 overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] p-1.5 shadow-2xl"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer text-left ${
                    isSelected
                      ? "bg-[var(--glow)] text-[var(--accent)] font-semibold"
                      : "text-[var(--text)] hover:bg-[var(--bg)]/60 hover:translate-x-0.5"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
