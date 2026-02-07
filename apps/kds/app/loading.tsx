"use client";
import { useEffect, useState } from "react";

export default function Loading() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="vanta-app min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,63,94,0.16),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(94,234,212,0.12),transparent_40%),linear-gradient(135deg,rgba(16,22,34,0.92),rgba(32,20,30,0.92))]" />
      <div className="relative flex flex-col items-center gap-4 px-6">
        <div className="h-12 w-12 rounded-full border-2 border-white/20 border-t-[color:var(--vanta-accent)] animate-spin" />
        <div className="text-sm font-mono uppercase tracking-[0.35em] text-white/70 text-center">
          Vanta OS · Powered by Inhert Studio
        </div>
        <div className="text-xs font-mono text-white/60">
          Loading… {elapsed}s
        </div>
      </div>
    </div>
  );
}
