"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";

const tiers = [
  {
    name: "Pilot",
    price: "Custom",
    description: "Single venue rollout with core POS + KDS + Admin.",
    features: ["1 venue", "Local-first setup", "Standard onboarding", "Email support"]
  },
  {
    name: "Multi-venue",
    price: "Custom",
    description: "For groups with multiple venues and shared standards.",
    features: ["Up to 5 venues", "Blueprints engine", "Priority onboarding", "Ops reviews"]
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Complex hospitality groups with bespoke workflows.",
    features: ["Unlimited venues", "Custom integrations", "Dedicated success", "Quarterly roadmap"]
  }
];

export default function PricingPage() {
  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <div className="section-kicker">Pricing</div>
        <h1 className="text-4xl font-semibold">License-first pricing, tailored to your venues.</h1>
        <p className="text-lg text-white/70">
          Vanta OS is licensed by organization. Every deployment is scoped to your operations and brand standards.
        </p>
        <div className="flex flex-wrap gap-3">
          <GlowButton tone="accent">Request pricing</GlowButton>
          <GlowButton tone="ghost">Book a private demo</GlowButton>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-3">
        {tiers.map((tier) => (
          <GlassPanel key={tier.name} className="p-6">
            <div className="section-kicker">{tier.name}</div>
            <div className="mt-3 text-2xl font-semibold">{tier.price}</div>
            <p className="mt-2 text-sm text-white/70">{tier.description}</p>
            <div className="mt-4 grid gap-2">
              {tier.features.map((feature) => (
                <div key={feature} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">
                  {feature}
                </div>
              ))}
            </div>
          </GlassPanel>
        ))}
      </section>

      <GlassPanel className="p-6">
        <div className="section-kicker">License assurance</div>
        <p className="mt-3 text-sm text-white/70">
          Each organization carries its own license, brand, and operational rules. No license, no access.
        </p>
      </GlassPanel>
    </div>
  );
}
