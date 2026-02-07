import clsx from "clsx";

interface OrgCardProps {
  name: string;
  tagline?: string;
  areas?: string;
  selected?: boolean;
  onClick?: () => void;
}

export function OrgCard({ name, tagline, areas, selected, onClick }: OrgCardProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "group text-left transition",
        selected ? "scale-[1.01]" : "hover:translate-y-[-2px]"
      )}
    >
      <div
        className={clsx(
          "rounded-2xl border px-5 py-5 transition",
          selected
            ? "border-white/25 bg-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.35)]"
            : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
        )}
      >
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
            Organization
          </div>
          <div
            className={clsx(
              "text-[9px] font-mono uppercase tracking-[0.3em]",
              selected ? "text-[color:var(--vanta-accent-strong)]" : "text-white/35"
            )}
          >
            {selected ? "Selected" : "Select"}
          </div>
        </div>
        <div className="mt-3 text-xl font-semibold">{name}</div>
        {tagline ? (
          <div className="mt-2 text-sm text-white/60">{tagline}</div>
        ) : null}
        {areas ? (
          <div className="mt-3 text-[10px] font-mono uppercase tracking-widest text-white/45">
            {areas}
          </div>
        ) : null}
      </div>
    </button>
  );
}
