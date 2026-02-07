"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1200);
    return () => clearInterval(timer);
  }, [pathname]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative flex flex-col items-center gap-3 px-6">
        <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-[color:var(--vanta-accent)] animate-spin" />
        <div className="text-[11px] font-mono uppercase tracking-[0.3em] text-white/70">
          Vanta OS · Powered by Inhert Studio
        </div>
      </div>
    </div>
  );
}
