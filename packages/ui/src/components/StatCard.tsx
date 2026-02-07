import clsx from "clsx";
import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  caption?: string;
  className?: string;
}

export function StatCard({ label, value, caption, className }: StatCardProps): JSX.Element {
  return (
    <div className={clsx("vanta-glass p-6", className)}>
      <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
      {caption ? <div className="mt-2 text-sm text-white/50">{caption}</div> : null}
    </div>
  );
}
