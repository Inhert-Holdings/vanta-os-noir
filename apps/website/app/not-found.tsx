"use client";

import { GlassPanel } from "@vanta/ui";

export default function NotFound() {
  return (
    <main className="vanta-app">
      <div className="vanta-container px-6 py-20">
        <div className="mx-auto max-w-2xl">
          <GlassPanel className="p-8 text-center">
            <div className="section-kicker">Vanta OS · Powered by Inhert Studio</div>
            <h1 className="mt-4 text-3xl font-semibold">Page not found</h1>
            <p className="mt-3 text-sm text-white/70">
              The page you’re looking for doesn’t exist. Return to the Vanta OS overview.
            </p>
            <a
              href="/"
              className="mt-6 inline-flex items-center justify-center rounded-full border border-white/15 bg-white/8 px-5 py-2 text-xs font-mono uppercase tracking-[0.3em] text-white/80 transition hover:border-white/30 hover:bg-white/12"
            >
              Back to Home
            </a>
          </GlassPanel>
        </div>
      </div>
    </main>
  );
}
