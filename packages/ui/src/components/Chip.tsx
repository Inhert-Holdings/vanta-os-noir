import clsx from "clsx";

interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  tone?: "default" | "accent" | "warning" | "success" | "danger";
  className?: string;
}

export function Chip({
  label,
  selected,
  onClick,
  tone = "default",
  className
}: ChipProps): JSX.Element {
  const tones: Record<string, string> = {
    default: "border-white/12 text-white/80",
    accent: "border-[color:var(--vanta-accent)]/45 text-[color:var(--vanta-accent-strong)]",
    warning: "border-[color:var(--vanta-warning)]/50 text-[color:var(--vanta-warning)]",
    success: "border-[color:var(--vanta-success)]/50 text-[color:var(--vanta-success)]",
    danger: "border-[color:var(--vanta-danger)]/50 text-[color:var(--vanta-danger)]"
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "rounded-full border px-3 py-1 text-[10px] font-mono uppercase tracking-widest transition",
        selected ? "bg-white/10 text-white" : "bg-white/5 text-white/70",
        tones[tone],
        className
      )}
    >
      {label}
    </button>
  );
}
