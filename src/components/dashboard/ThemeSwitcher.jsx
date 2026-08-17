import { useState, useRef, useEffect } from "react";
import { Palette, Check, ChevronDown } from "lucide-react";
import { DASHBOARD_THEMES } from "@/lib/dashboardThemes";

export default function ThemeSwitcher({ themeId, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = DASHBOARD_THEMES.find((t) => t.id === themeId) || DASHBOARD_THEMES[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 text-xs font-bold text-[var(--dash-text)] bg-[var(--dash-input-bg)] border border-[var(--dash-input-border)] px-3 py-1.5 rounded-md hover:bg-[var(--dash-panel-hover)] transition-colors"
      >
        <Palette className="w-3.5 h-3.5 text-[var(--dash-accent)]" />
        <span className="hidden sm:inline">{current.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-52 rounded-xl p-1.5 shadow-2xl border border-[var(--dash-input-border)] bg-[var(--dash-header-bg)] backdrop-blur-2xl z-50">
          {DASHBOARD_THEMES.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                onClick={() => { onChange(t.id); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${active ? "bg-[var(--dash-row-active)] text-[var(--dash-accent-text)]" : "text-[var(--dash-text)] hover:bg-[var(--dash-panel-hover)]"}`}
              >
                <span className="flex items-center gap-0.5">
                  {t.swatch.map((c) => (
                    <span key={c} className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 text-right">{t.name}</span>
                {active && <Check className="w-4 h-4 text-[var(--dash-accent)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}