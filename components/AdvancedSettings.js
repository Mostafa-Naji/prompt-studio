"use client";

import { useState } from "react";
import OptionSelect from "./OptionSelect";
import {
  ASPECT_OPTIONS,
  DETAIL_OPTIONS,
  LIGHTING_OPTIONS,
  CAMERA_OPTIONS,
  OPTION_LABELS,
} from "../lib/i18n/translations";

const DETAIL_LABEL_KEY = {
  standard: "detailStandard",
  detailed: "detailed",
  ultra_detailed: "ultra_detailed",
};

export default function AdvancedSettings({ t, uiLang, options, onChange }) {
  const [open, setOpen] = useState(false);
  const labels = OPTION_LABELS[uiLang];

  const detailLabels = {
    standard: t.detailStandard,
    detailed: t.detailDetailed,
    ultra_detailed: t.detailUltra,
  };

  const autoLabels = { auto: t.auto };

  return (
    <div className="glass rounded-2xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-medium text-white/80"
      >
        <span className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h10M4 12h16M4 18h7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="17" cy="6" r="2" fill="currentColor" />
            <circle cx="9" cy="18" r="2" fill="currentColor" />
          </svg>
          {t.advanced}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="grid grid-cols-1 gap-4 px-5 pb-5 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          <OptionSelect
            label={t.aspectRatio}
            value={options.aspectRatio}
            onChange={(v) => onChange({ ...options, aspectRatio: v })}
            options={ASPECT_OPTIONS}
            labels={{ auto: t.auto }}
          />
          <OptionSelect
            label={t.detailLevel}
            value={options.detailLevel}
            onChange={(v) => onChange({ ...options, detailLevel: v })}
            options={DETAIL_OPTIONS}
            labels={detailLabels}
          />
          <OptionSelect
            label={t.lighting}
            value={options.lighting}
            onChange={(v) => onChange({ ...options, lighting: v })}
            options={LIGHTING_OPTIONS}
            labels={{ ...labels, ...autoLabels }}
          />
          <OptionSelect
            label={t.camera}
            value={options.camera}
            onChange={(v) => onChange({ ...options, camera: v })}
            options={CAMERA_OPTIONS}
            labels={{ ...labels, ...autoLabels }}
          />
        </div>
      )}
    </div>
  );
}
