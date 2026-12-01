import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { he } from "@/locales/he";

const { cookieNotice: t } = he;
const KEY = "cookie_consent";

// The saved choice ("all" or "essential") is what any future analytics script
// should check before loading.
export function getCookieConsent() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export default function CookieNotice() {
  const [visible, setVisible] = useState(() => !getCookieConsent());

  const choose = (value) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Storage unavailable (private mode): just hide the notice for this visit.
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label={t.aria}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-[20px] bg-white p-5 shadow-2xl sm:flex-row sm:items-center"
    >
      <p className="flex-1 text-sm font-medium text-slate-600">
        {t.text}{" "}
        <Link to={createPageUrl("Privacy")} className="font-bold text-[#082b86] underline">
          {t.privacyLink}
        </Link>
      </p>
      <div className="flex flex-shrink-0 gap-2">
        <button
          type="button"
          onClick={() => choose("essential")}
          className="rounded-full bg-[#f4f4f4] px-4 py-2.5 text-sm font-extrabold text-[#082b86] hover:bg-slate-200"
        >
          {t.decline}
        </button>
        <button
          type="button"
          onClick={() => choose("all")}
          className="rounded-full bg-[#082b86] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#06216b]"
        >
          {t.accept}
        </button>
      </div>
    </div>
  );
}
