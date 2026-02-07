"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

const modules = [
  {
    id: "pos",
    title: "POS · Table Universe",
    detail: "Radial actions, status skins, Dine-in/Takeaway, modifiers, and waiter routing.",
    bullets: ["Table halos by status", "Menu stacks + modifier chips", "Dine-in / Takeaway split"]
  },
  {
    id: "kds",
    title: "KDS · Timeline",
    detail: "Lanes per table, NEW → PREPARING → READY → SERVED, bump controls, kitchen-first ergonomics.",
    bullets: ["KDS lanes per table", "Bump-to-advance flow", "Live status broadcast"]
  },
  {
    id: "admin",
    title: "Admin · Control",
    detail: "Menu, tax/service, audit log, daily Z, plus Blueprints/Attributes/Entries for custom data.",
    bullets: ["Blueprints/Attributes/Entries", "Audit log + shifts", "Daily Z + exports"]
  },
  {
    id: "branding",
    title: "Branding · License",
    detail: "Every venue branded with your identity. No license, no access.",
    bullets: ["Org badge everywhere", "Branded reports + prints", "License gating per org"]
  }
];

function ModuleSwitcher() {
  const [active, setActive] = useState(modules[0].id);
  const current = modules.find((m) => m.id === active) ?? modules[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[0.45fr_0.55fr]">
      <div className="space-y-3">
        {modules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setActive(mod.id)}
            className={`w-full rounded-2xl border px-5 py-4 text-left transition ${
              active === mod.id
                ? "border-white/30 bg-white/10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
                : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/8"
            }`}
          >
            <div className="text-xs font-mono uppercase tracking-[0.35em] text-white/50">{mod.id}</div>
            <div className="mt-2 text-base font-semibold">{mod.title}</div>
            <div className="mt-1 text-sm text-white/60">{mod.detail}</div>
          </button>
        ))}
      </div>
      <GlassPanel className="p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="space-y-4"
          >
            <div className="section-kicker">Active module</div>
            <div className="text-2xl font-semibold">{current.title}</div>
            <p className="text-sm text-white/70">{current.detail}</p>
            <div className="grid gap-3">
              {current.bullets.map((item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </GlassPanel>
    </div>
  );
}

export default function ModulesPage() {
  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <div className="section-kicker">Modules</div>
        <h1 className="text-4xl font-semibold">A full-stack suite for front + back of house.</h1>
        <p className="text-lg text-white/70">
          Vanta OS includes POS, KDS, Admin, Blueprints, and reporting—each module tuned for premium hospitality.
        </p>
        <div className="flex flex-wrap gap-3">
          <GlowButton tone="accent">Book a private demo</GlowButton>
          <GlowButton tone="ghost">Download module deck</GlowButton>
        </div>
      </header>

      <ModuleSwitcher />

      <section className="grid gap-4 md:grid-cols-2">
        {modules.map((module) => (
          <GlassPanel key={module.id} className="p-6">
            <div className="section-kicker">{module.id}</div>
            <h3 className="mt-2 text-xl font-semibold">{module.title}</h3>
            <p className="mt-3 text-sm text-white/70">{module.detail}</p>
            <div className="mt-4 grid gap-2">
              {module.bullets.map((item) => (
                <div key={item} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">
                  {item}
                </div>
              ))}
            </div>
          </GlassPanel>
        ))}
      </section>
    </div>
  );
}
