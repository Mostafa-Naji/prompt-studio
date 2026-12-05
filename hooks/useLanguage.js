"use client";

import { useCallback, useEffect, useState } from "react";
import { translations } from "../lib/i18n/translations";

const STORAGE_KEY = "promptstudio_ui_lang";

export function useLanguage() {
  const [uiLang, setUiLangState] = useState("en");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "ar") {
        setUiLangState(stored);
      }
    } catch {
      // localStorage unavailable (private mode, etc.) — silently fall back.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = uiLang;
    document.documentElement.dir = translations[uiLang].dir;
    document.body.dir = translations[uiLang].dir;
  }, [uiLang]);

  const setUiLang = useCallback((lang) => {
    setUiLangState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  return {
    uiLang,
    setUiLang,
    t: translations[uiLang],
    hydrated,
  };
}
