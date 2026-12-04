export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="vanta-app">
      <div className="vanta-container px-6 py-10">
        <nav className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-white/60">
            <a
              href="/"
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold tracking-[0.4em]"
            >
              Vanta OS
            </a>
            <span>Powered by Inhert Studio</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/70">
            <a href="/platform">Platform</a>
            <a href="/modules">Modules</a>
            <a href="/workflow">Workflow</a>
            <a href="/dashboard">Dashboard</a>
            <a href="/pricing">Pricing</a>
            <a href="/contact">Contact</a>
          </div>
          <a
            href="/contact"
            className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-mono uppercase tracking-[0.3em] text-white/80 transition hover:border-white/30 hover:bg-white/15"
          >
            Book a demo
          </a>
        </nav>
        <div className="mt-10">{children}</div>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
          <span>Vanta OS · Powered by Inhert Studio</span>
          <span>Local-first · License-gated · Real-time</span>
        </footer>
      </div>
    </div>
  );
}
