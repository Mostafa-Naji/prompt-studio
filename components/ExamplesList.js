"use client";

export default function ExamplesList({ t, onPick }) {
  return (
    <div>
      <div className="mb-2 text-sm text-white/45">{t.examplesTitle}</div>
      <div className="flex flex-wrap gap-2">
        {t.examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onPick(example)}
            className="rounded-full border border-white/8 bg-white/[0.025] px-3.5 py-1.5 text-xs text-white/60 transition-colors hover:border-accent-violet/40 hover:text-white/90"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
