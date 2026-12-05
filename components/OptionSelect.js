"use client";

export default function OptionSelect({ label, value, onChange, options, labels }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-white/55">{label}</span>
      <div className="glass-input relative rounded-xl">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl bg-transparent ps-3.5 pe-8 py-2.5 text-sm text-white outline-none [&>option]:bg-base-900"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {labels[opt] || opt}
            </option>
          ))}
        </select>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          className="pointer-events-none absolute inset-y-0 end-3 my-auto text-white/40"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </label>
  );
}
