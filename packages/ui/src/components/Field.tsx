import clsx from "clsx";
import type { InputHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  containerClassName?: string;
}

export function Field({
  label,
  hint,
  containerClassName,
  className,
  ...props
}: FieldProps): JSX.Element {
  return (
    <label className={clsx("flex flex-col gap-2", containerClassName)}>
      {label ? (
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/60">{label}</span>
      ) : null}
      <input
        className={clsx(
          "rounded-sm border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/40",
          className
        )}
        {...props}
      />
      {hint ? <span className="text-xs text-white/40">{hint}</span> : null}
    </label>
  );
}
