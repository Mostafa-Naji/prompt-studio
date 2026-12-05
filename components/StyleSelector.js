"use client";

import { STYLE_OPTIONS, STYLE_LABELS } from "../lib/i18n/translations";

export default function StyleSelector({ t, uiLang, value, onChange }) {
  const labels = STYLE_LABELS[uiLang];

  return (
    <div>
      <div className="mb-2 text-sm text-white/55">{t.style}</div>
      <div className="flex flex-wrap gap-2">
        {STYLE_OPTIONS.map((style) => {
          const active = value === style;
          return (
            <button
              key={style}
              type="button"
              onClick={() => onChange(style)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                active
                  ? "border-accent-violet/60 bg-accent-violet/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white/85"
              }`}
            >
              {labels[style]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
