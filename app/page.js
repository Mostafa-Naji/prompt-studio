"use client";

import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import PromptForm from "../components/PromptForm";
import LoadingState from "../components/LoadingState";
import ResultCard from "../components/ResultCard";
import HistoryPanel from "../components/HistoryPanel";
import { useLanguage } from "../hooks/useLanguage";
import { useHistory } from "../hooks/useHistory";

const DEFAULT_OPTIONS = {
  style: "auto",
  aspectRatio: "auto",
  detailLevel: "standard",
  lighting: "auto",
  camera: "auto",
};

export default function Page() {
  const { uiLang, setUiLang, t, hydrated } = useLanguage();
  const history = useHistory();

  const [idea, setIdea] = useState("");
  const [outputLanguage, setOutputLanguage] = useState("en");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);

  const [result, setResult] = useState(null); // { idea, prompt, language, options }
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState(null); // 'regenerate' | 'improve' | null
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Duplicate-request protection: ignore a submit while one is in flight,
  // and ignore identical back-to-back submissions.
  const inFlightRef = useRef(false);
  const lastRequestKeyRef = useRef("");

  useEffect(() => {
    // Keep the output language reasonably in sync with the interface
    // language on first load only, without overriding a manual choice.
    setOutputLanguage((prev) => prev || uiLang);
  }, [uiLang]);

  async function callApi(payload) {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({ ok: false, error: t.errorGeneric }));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || t.errorGeneric);
    }
    return data.prompt;
  }

  async function handleGenerate() {
    const trimmed = idea.trim();
    if (!trimmed) {
      setError(t.errorEmpty);
      return;
    }
    if (trimmed.length > 600) {
      setError(t.errorTooLong);
      return;
    }

    const requestKey = JSON.stringify({ trimmed, outputLanguage, options });
    if (inFlightRef.current) return;
    if (requestKey === lastRequestKeyRef.current && result) {
      // Identical duplicate submit right after a successful generate — no-op.
      return;
    }

    setError("");
    setLoading(true);
    inFlightRef.current = true;

    try {
      const prompt = await callApi({
        idea: trimmed,
        language: outputLanguage,
        action: "generate",
        options,
      });
      setResult({ idea: trimmed, prompt, language: outputLanguage, options });
      setJustSaved(false);
      lastRequestKeyRef.current = requestKey;
    } catch (err) {
      setError(err.message || t.errorGeneric);
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }

  async function handleAction(action) {
    if (!result || busyAction || loading) return;
    setBusyAction(action);
    setError("");
    try {
      const prompt = await callApi({
        idea: result.idea,
        language: result.language,
        action,
        previousPrompt: result.prompt,
        options: result.options,
      });
      setResult((prev) => ({ ...prev, prompt }));
      setJustSaved(false);
    } catch (err) {
      setError(err.message || t.errorGeneric);
    } finally {
      setBusyAction(null);
    }
  }

  function handleEditSave(newText) {
    setResult((prev) => ({ ...prev, prompt: newText }));
  }

  function handleSave() {
    if (!result) return;
    history.addItem({
      idea: result.idea,
      prompt: result.prompt,
      language: result.language,
      style: result.options?.style || "auto",
    });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  }

  function handleReuseFromHistory(item) {
    setIdea(item.idea);
    setOutputLanguage(item.language);
    setResult({
      idea: item.idea,
      prompt: item.prompt,
      language: item.language,
      options: DEFAULT_OPTIONS,
    });
    setHistoryOpen(false);
  }

  if (!hydrated) {
    // Avoid a flash of mismatched language/dir before localStorage is read.
    return <div className="aurora-bg" />;
  }

  return (
    <>
      <div className="aurora-bg">
        <div className="aurora-grid" />
      </div>

      <div className="mx-auto min-h-screen max-w-3xl px-4 pb-20 sm:px-6">
        <Header
          t={t}
          uiLang={uiLang}
          onLangChange={setUiLang}
          onHistoryClick={() => setHistoryOpen(true)}
          historyCount={history.items.length}
        />

        <section className="mb-8 mt-2 text-center sm:mb-10 sm:mt-6">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="text-gradient">{t.brand}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/55 sm:text-base">
            {t.tagline}
          </p>
        </section>

        <PromptForm
          t={t}
          uiLang={uiLang}
          idea={idea}
          onIdeaChange={(v) => {
            setIdea(v);
            if (error) setError("");
          }}
          outputLanguage={outputLanguage}
          onOutputLanguageChange={setOutputLanguage}
          options={options}
          onOptionsChange={setOptions}
          onSubmit={handleGenerate}
          onPickExample={(example) => setIdea(example)}
          loading={loading}
          error={!result ? error : ""}
        />

        <div className="mt-6">
          {loading && <LoadingState steps={t.loadingSteps} />}

          {!loading && result && (
            <>
              {error && (
                <p className="mb-3 text-center text-sm text-red-300/90">{error}</p>
              )}
              <ResultCard
                t={t}
                prompt={result.prompt}
                onRegenerate={() => handleAction("regenerate")}
                onImprove={() => handleAction("improve")}
                onSave={handleSave}
                onEditSave={handleEditSave}
                busyAction={busyAction}
                justSaved={justSaved}
              />
            </>
          )}
        </div>
      </div>

      <HistoryPanel
        t={t}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        items={history.items}
        onReuse={handleReuseFromHistory}
        onDelete={history.removeItem}
      />
    </>
  );
}
