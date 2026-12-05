"use client";

import { useEffect, useState } from "react";

export default function LoadingState({ steps }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % steps.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [steps]);

  return (
    <div className="glass flex flex-col items-center gap-4 rounded-2xl px-6 py-10 text-center">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-white/10 border-t-accent-violet" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-accent-violet/30 to-accent-blue/30 blur-[2px]" />
      </div>
      <p className="shimmer-text font-display text-sm font-medium" aria-live="polite">
        {steps[index]}
      </p>
    </div>
  );
}
