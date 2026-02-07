"use client";

import clsx from "clsx";
import { motion } from "framer-motion";

interface GlowButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  tone?: "default" | "accent" | "ghost" | "danger";
  disabled?: boolean;
}

export function GlowButton({
  children,
  className,
  onClick,
  type = "button",
  tone = "default",
  disabled
}: GlowButtonProps): JSX.Element {
  const tones: Record<string, string> = {
    default:
      "bg-[color:var(--vanta-accent)] border-[color:var(--vanta-accent)] text-white hover:bg-[#ff5772] shadow-[0_12px_40px_rgba(244,63,94,0.28)]",
    accent:
      "bg-[color:var(--vanta-accent)] border-[color:var(--vanta-accent)] text-white hover:bg-[#ff5772] shadow-[0_12px_40px_rgba(244,63,94,0.28)]",
    ghost:
      "bg-white/4 border-white/12 text-white/80 hover:bg-white/8 hover:border-white/22 hover:text-white",
    danger: "bg-red-950/40 border-red-800/60 text-red-200 hover:bg-red-900/60 shadow-[0_12px_38px_rgba(239,68,68,0.2)]"
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.99 }}
      className={clsx(
        "relative rounded-sm border px-6 py-3 text-xs font-mono uppercase tracking-widest transition-all duration-200",
        "disabled:cursor-not-allowed disabled:opacity-50",
        tones[tone],
        className
      )}
    >
      {children}
    </motion.button>
  );
}
