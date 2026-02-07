import clsx from "clsx";
import type { HTMLAttributes } from "react";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
}

export function GlassPanel({ strong, className, ...props }: GlassPanelProps): JSX.Element {
  return (
    <div
      className={clsx(strong ? "vanta-glass-strong" : "vanta-glass", "border", className)}
      {...props}
    />
  );
}
