"use client";

import LanguageToggle from "./LanguageToggle";

export default function Header({ t, uiLang, onLangChange, onHistoryClick, historyCount }) {
  return (
    <header className="flex items-center justify-between gap-2 py-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-blue shadow-glow">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3l2.2 5.6L20 11l-5.8 2.4L12 19l-2.2-5.6L4 11l5.8-2.4L12 3z"
              fill="white"
            />
          </svg>
        </span>
        <span className="hidden sm:inline font-display text-lg font-semibold tracking-tight">
          {t.brand}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onHistoryClick}
          className="glass relative flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/80 transition-colors hover:text-white"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 8v4l3 2M21 12a9 9 0 11-9-9 9 9 0 019 9z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t.historyTitle}
          {historyCount > 0 && (
            <span className="rounded-full bg-accent-violet/80 px-1.5 py-0.5 text-[11px] leading-none">
              {historyCount}
            </span>
          )}
        </button>
        <LanguageToggle uiLang={uiLang} onChange={onLangChange} />
      </div>
    </header>
  );
}
