"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";

const workflows = [
  {
    title: "Seat + Assign",
    detail: "Choose a table, assign waiter, and open an order in seconds."
  },
  {
    title: "Compose + Fire",
    detail: "Fast menu stacks, modifier chips, send to kitchen instantly."
  },
  {
    title: "Progress + Serve",
    detail: "KDS lanes show live status with bump-to-advance."
  },
  {
    title: "Bill + Close",
    detail: "Tax + service rules, cash/card, branded daily closing."
  }
];

export default function WorkflowPage() {
  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <div className="section-kicker">Workflow</div>
        <h1 className="text-4xl font-semibold">A calm operating rhythm for busy services.</h1>
        <p className="text-lg text-white/70">
          Each step is deliberate: open, fire, bump, bill. The system keeps teams aligned without noise.
        </p>
        <div className="flex flex-wrap gap-3">
          <GlowButton tone="accent">See a live demo</GlowButton>
          <GlowButton tone="ghost">Download workflow guide</GlowButton>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassPanel className="p-6">
          <div className="section-kicker">Service flow</div>
          <div className="mt-4 grid gap-3">
            {workflows.map((step, index) => (
              <div key={step.title} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-mono uppercase tracking-[0.3em] text-white/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="text-sm font-semibold">{step.title}</div>
                </div>
                <p className="mt-2 text-sm text-white/70">{step.detail}</p>
              </div>
            ))}
          </div>
        </GlassPanel>
        <GlassPanel className="p-6">
          <div className="section-kicker">Operations benefits</div>
          <div className="mt-4 grid gap-3">
            {[
              "Waiter assignment with transfer controls",
              "Modifiers without modal clutter",
              "Kitchen lanes with bump actions",
              "Billing + service + tax automation"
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
