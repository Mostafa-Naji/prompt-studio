"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "promptstudio_history_v1";
const MAX_ITEMS = 30;

function readHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistory(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or unavailable — fail silently, history is a nice-to-have.
  }
}

export function useHistory() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(readHistory());
  }, []);

  const addItem = useCallback((entry) => {
    setItems((prev) => {
      const next = [
        {
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          createdAt: new Date().toISOString(),
          ...entry,
        },
        ...prev,
      ].slice(0, MAX_ITEMS);
      writeHistory(next);
      return next;
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeHistory(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    writeHistory([]);
  }, []);

  return { items, addItem, removeItem, clearAll };
}
