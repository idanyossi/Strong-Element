import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Accessibility, Minus, Plus, RotateCcw, X } from "lucide-react";
import { createPageUrl } from "@/utils";
import { he } from "@/locales/he";

const { a11yMenu: t } = he;
const KEY = "a11y_settings";
const SIZES = [100, 112.5, 125, 137.5, 150];
const DEFAULTS = { size: 0, contrast: false, links: false, motion: false };

const load = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return DEFAULTS;
  }
};

/**
 * Accessibility menu: text size, high contrast, underlined links and stopping
 * animations. Settings are saved in the browser and applied as classes on <html>.
 * Wraps the page so animations from framer-motion also stop when asked.
 * @param {{ children: React.ReactNode }} props
 */
export default function AccessibilityMenu({ children }) {
  const [settings, setSettings] = useState(load);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = settings.size ? `${SIZES[settings.size]}%` : "";
    root.classList.toggle("a11y-contrast", settings.contrast);
    root.classList.toggle("a11y-links", settings.links);
    root.classList.toggle("a11y-no-motion", settings.motion);
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      // Storage unavailable: settings still apply for this visit.
    }
  }, [settings]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const set = (patch) => setSettings((prev) => ({ ...prev, ...patch }));

  const toggles = [
    { key: "contrast", label: t.contrast },
    { key: "links", label: t.links },
    { key: "motion", label: t.motion },
  ];

  return (
    <MotionConfig reducedMotion={settings.motion ? "always" : "user"}>
      {children}

      <div className="fixed bottom-24 left-3 z-50 sm:bottom-6 sm:left-6">
        {open && (
          <div
            id="a11y-panel"
            role="dialog"
            aria-label={t.title}
            className="mb-3 w-72 rounded-[20px] bg-white p-5 text-[#082b86] shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black">{t.title}</h2>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                aria-label={t.close}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f4f4] hover:bg-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mb-2 text-sm font-extrabold">{t.textSize}</p>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => set({ size: Math.max(0, settings.size - 1) })}
                disabled={settings.size === 0}
                aria-label={t.smaller}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f4f4] hover:bg-slate-200 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="flex-1 text-center font-black" aria-live="polite">
                {SIZES[settings.size]}%
              </span>
              <button
                type="button"
                onClick={() => set({ size: Math.min(SIZES.length - 1, settings.size + 1) })}
                disabled={settings.size === SIZES.length - 1}
                aria-label={t.larger}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f4f4] hover:bg-slate-200 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              {toggles.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={settings[key]}
                  onClick={() => set({ [key]: !settings[key] })}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
                    settings[key] ? "bg-[#082b86] text-white" : "bg-[#f4f4f4] hover:bg-slate-200"
                  }`}
                >
                  {label}
                  <span aria-hidden="true">{settings[key] ? "✓" : ""}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-sm font-bold">
              <button
                type="button"
                onClick={() => setSettings(DEFAULTS)}
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.reset}
              </button>
              <Link
                to={createPageUrl("Accessibility")}
                onClick={() => setOpen(false)}
                className="underline"
              >
                {t.statement}
              </Link>
            </div>
          </div>
        )}

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="a11y-panel"
          aria-label={t.open}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#082b86] text-white shadow-lg hover:bg-[#06216b]"
        >
          <Accessibility className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </MotionConfig>
  );
}
