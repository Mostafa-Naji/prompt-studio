"use client";

import { useState } from "react";

export default function ResultCard({
  t,
  prompt,
  onRegenerate,
  onImprove,
  onSave,
  onEditSave,
  busyAction,
  justSaved,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(prompt);
  const [copied, setCopied] = useState(false);

  if (editing) {
    // Keep draft in sync if a fresh prompt arrives while not actively editing.
  }

  function startEdit() {
    setDraft(prompt);
    setEditing(true);
  }

  function saveEdit() {
    onEditSave(draft.trim() || prompt);
    setEditing(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable — select text as a fallback affordance.
    }
  }

  return (
    <div className="glass animate-fadeUp rounded-2xl p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-white/90">
          {t.resultTitle}
        </h2>
        {justSaved && (
          <span className="text-xs text-emerald-400/90">{t.saved}</span>
        )}
      </div>

      {editing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={7}
          className="glass-input w-full resize-none rounded-xl px-4 py-3 text-sm leading-relaxed text-white/90 outline-none"
        />
      ) : (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/85 sm:text-[15px]">
          {prompt}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {editing ? (
          <>
            <button
              type="button"
              onClick={saveEdit}
              className="btn-primary rounded-full px-4 py-2 text-sm font-medium text-white"
            >
              {t.saveEdit}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 hover:text-white"
            >
              {t.cancelEdit}
            </button>
          </>
        ) : (
          <>
            <ActionButton onClick={handleCopy} primary>
              {copied ? t.copied : t.copy}
            </ActionButton>
            <ActionButton
              onClick={onRegenerate}
              loading={busyAction === "regenerate"}
            >
              {t.regenerate}
            </ActionButton>
            <ActionButton onClick={onImprove} loading={busyAction === "improve"}>
              {t.improveMore}
            </ActionButton>
            <ActionButton onClick={startEdit}>{t.edit}</ActionButton>
            <ActionButton onClick={onSave}>{t.save}</ActionButton>
          </>
        )}
      </div>
    </div>
  );
}

function ActionButton({ children, onClick, primary, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={
        primary
          ? "btn-primary rounded-full px-4 py-2 text-sm font-medium text-white"
          : "rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/75 transition-colors hover:text-white disabled:opacity-50"
      }
    >
      {loading ? "…" : children}
    </button>
  );
}
