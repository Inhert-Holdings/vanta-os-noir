"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";

const stack = [
  { title: "Local-first core", detail: "SQLite + NestJS keeps the system running even without internet." },
  { title: "Real-time layer", detail: "WebSockets broadcast table, order, and kitchen events instantly." },
  { title: "Brand engine", detail: "Organization badge, reports, and print layouts match each venue." },
  { title: "Blueprints engine", detail: "Define custom models + fields without shipping new code." }
];

const safeguards = [
  "License-gated access by organization",
  "Audit log for critical actions",
  "Shift and closing report discipline",
  "Offline-first resilience"
];

export default function PlatformPage() {
  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <div className="section-kicker">Platform</div>
        <h1 className="text-4xl font-semibold">Local-first architecture built for premium venues.</h1>
        <p className="text-lg text-white/70">
          Vanta OS lives on a single Windows machine today, then scales to Postgres + Docker when you want. It keeps
          venues safe, branded, and fast.
        </p>
        <div className="flex flex-wrap gap-3">
          <GlowButton tone="accent">Book a private demo</GlowButton>
          <GlowButton tone="ghost">Request platform brief</GlowButton>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {stack.map((item) => (
          <GlassPanel key={item.title} className="p-6">
            <div className="section-kicker">Layer</div>
            <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
            <p className="mt-3 text-sm text-white/70">{item.detail}</p>
          </GlassPanel>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassPanel className="p-6">
          <div className="section-kicker">Reliability</div>
          <h2 className="section-title mt-2">Built to stay online.</h2>
          <p className="mt-3 text-sm text-white/70">
            Vanta OS does not depend on a remote cloud to operate. Every device stays in sync when online and stays
            functional when offline.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {["SQLite by default", "Optional Postgres later", "Docker ready", "Single-command startup"].map((item) => (
              <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                {item}
              </div>
            ))}
          </div>
        </GlassPanel>
        <GlassPanel className="p-6">
          <div className="section-kicker">Safeguards</div>
          <div className="mt-4 grid gap-3">
            {safeguards.map((item) => (
              <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                {item}
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/60">
            License required for access · All venues tracked.
          </div>
        </GlassPanel>
      </section>
    </div>
  );
}
