import clsx from "clsx";
import type { ReactNode } from "react";

interface AppShellProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  toolbar?: ReactNode;
  eyebrow?: string | null;
}

export function AppShell({
  title,
  subtitle,
  toolbar,
  children,
  className,
  eyebrow = "Inhert Studio · Vanta OS"
}: AppShellProps): JSX.Element {
  return (
    <div className={clsx("vanta-app px-6 py-10", className)}>
      <div className="vanta-container">
        {(title || toolbar) && (
          <header className="mb-8 flex flex-wrap items-center justify-between gap-6">
            <div>
              {eyebrow ? (
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                  {eyebrow}
                </div>
              ) : null}
              {title ? <h1 className="text-3xl font-semibold">{title}</h1> : null}
              {subtitle ? <p className="mt-2 text-sm text-white/60">{subtitle}</p> : null}
            </div>
            {toolbar}
          </header>
        )}
        <div className="space-y-8">{children}</div>
        <footer className="mt-10 flex items-center justify-end">
          <div className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.25em] text-white/60">
            Powered by Inhert Studio · Vanta OS
          </div>
        </footer>
      </div>
    </div>
  );
}
