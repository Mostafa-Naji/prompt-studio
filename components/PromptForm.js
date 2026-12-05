"use client";

import StyleSelector from "./StyleSelector";
import AdvancedSettings from "./AdvancedSettings";
import ExamplesList from "./ExamplesList";
import { MAX_IDEA_LENGTH } from "../lib/validation";

export default function PromptForm({
  t,
  uiLang,
  idea,
  onIdeaChange,
  outputLanguage,
  onOutputLanguageChange,
  options,
  onOptionsChange,
  onSubmit,
  onPickExample,
  loading,
  error,
}) {
  const remaining = MAX_IDEA_LENGTH - idea.length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="glass animate-fadeUp rounded-3xl p-5 shadow-glow sm:p-7"
    >
      <label htmlFor="idea" className="mb-2 block text-sm text-white/70">
        {t.inputLabel}
      </label>
      <div className="glass-input rounded-2xl">
        <textarea
          id="idea"
          value={idea}
          onChange={(e) => onIdeaChange(e.target.value)}
          placeholder={t.placeholder}
          maxLength={MAX_IDEA_LENGTH}
          rows={4}
          className="w-full resize-none rounded-2xl bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-white placeholder:text-white/30 outline-none sm:text-base"
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-xs text-white/35">
        <span>{error ? <span className="text-red-300/90">{error}</span> : "\u00A0"}</span>
        <span className={remaining < 40 ? "text-amber-300/80" : ""}>
          {remaining}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5">
        <StyleSelector
          t={t}
          uiLang={uiLang}
          value={options.style}
          onChange={(style) => onOptionsChange({ ...options, style })}
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="flex flex-col gap-1.5 text-sm sm:w-56">
            <span className="text-white/55">{t.outputLanguage}</span>
            <div className="glass-input flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => onOutputLanguageChange("en")}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  outputLanguage === "en"
                    ? "bg-white/[0.12] text-white"
                    : "text-white/55"
                }`}
              >
                {t.english}
              </button>
              <button
                type="button"
                onClick={() => onOutputLanguageChange("ar")}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-arabic transition-colors ${
                  outputLanguage === "ar"
                    ? "bg-white/[0.12] text-white"
                    : "text-white/55"
                }`}
              >
                {t.arabic}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className="btn-primary w-full rounded-2xl px-6 py-3.5 font-display text-[15px] font-semibold text-white sm:w-auto"
          >
            {loading ? t.generating : t.generate}
          </button>
        </div>

        <AdvancedSettings
          t={t}
          uiLang={uiLang}
          options={options}
          onChange={onOptionsChange}
        />

        <ExamplesList t={t} onPick={onPickExample} />
      </div>
    </form>
  );
}
