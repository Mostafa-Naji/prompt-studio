"use client";

export default function HistoryPanel({ t, open, onClose, items, onReuse, onDelete }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        aria-label={t.close}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <div className="glass relative flex h-full w-full max-w-md flex-col border-s border-white/10 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{t.historyTitle}</h2>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/60 hover:text-white"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-white/45">{t.historyEmpty}</p>
        ) : (
          <div className="scroll-thin flex-1 space-y-3 overflow-y-auto pe-1">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/8 bg-white/[0.03] p-4"
              >
                <p className="mb-1 text-xs text-white/40">
                  {t.idea}: <span className="text-white/60">{item.idea}</span>
                </p>
                <p className="mb-2 line-clamp-3 text-sm text-white/80">
                  {item.prompt}
                </p>
                <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/35">
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                  <span>·</span>
                  <span>{item.language === "ar" ? t.arabic : t.english}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onReuse(item)}
                    className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:text-white"
                  >
                    {t.reuse}
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="rounded-full border border-red-400/20 px-3 py-1 text-xs text-red-300/80 hover:text-red-300"
                  >
                    {t.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
