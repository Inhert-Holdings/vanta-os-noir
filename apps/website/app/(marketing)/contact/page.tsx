"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";

export default function ContactPage() {
  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <div className="section-kicker">Contact</div>
        <h1 className="text-4xl font-semibold">Book a private demo or request pricing.</h1>
        <p className="text-lg text-white/70">
          Tell us about your venue group. We’ll schedule a demo and map Vanta OS to your service flow.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassPanel className="p-6">
          <div className="section-kicker">Inquiry</div>
          <form className="mt-4 grid gap-4">
            <input
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40"
              placeholder="Your name"
            />
            <input
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40"
              placeholder="Venue group"
            />
            <input
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40"
              placeholder="Email"
              type="email"
            />
            <textarea
              className="min-h-[140px] rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40"
              placeholder="Tell us about your venues and goals"
            />
            <div className="flex flex-wrap gap-3">
              <GlowButton tone="accent">Request demo</GlowButton>
              <GlowButton tone="ghost">Get pricing</GlowButton>
            </div>
            <p className="text-xs text-white/50">
              We’ll reach out with a tailored deployment plan. No license, no access—everything stays controlled.
            </p>
          </form>
        </GlassPanel>
        <GlassPanel className="p-6">
          <div className="section-kicker">What happens next</div>
          <div className="mt-4 grid gap-3">
            {[
              "We review your venue count and service style.",
              "We propose a local-first rollout plan.",
              "We align on branding and licensing per org.",
              "We schedule a private demo."
            ].map((item) => (
              <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                {item}
              </div>
            ))}
          </div>
        </GlassPanel>
      </section>
    </div>
  );
}
