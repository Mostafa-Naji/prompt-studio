"use client";

export default function LanguageToggle({ uiLang, onChange }) {
  return (
    <div className="glass flex items-center rounded-full p-1 text-sm">
      <button
        type="button"
        onClick={() => onChange("en")}
        aria-pressed={uiLang === "en"}
        className={`rounded-full px-3.5 py-1.5 transition-colors ${
          uiLang === "en"
            ? "bg-white/12 text-white"
            : "text-white/50 hover:text-white/80"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("ar")}
        aria-pressed={uiLang === "ar"}
        className={`rounded-full px-3.5 py-1.5 font-arabic transition-colors ${
          uiLang === "ar"
            ? "bg-white/12 text-white"
            : "text-white/50 hover:text-white/80"
        }`}
      >
        عربي
      </button>
    </div>
  );
}
