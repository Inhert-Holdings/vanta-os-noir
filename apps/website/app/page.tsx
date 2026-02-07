"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";

const pillars = [
  { title: "Local-first reliability", text: "Runs on a single Windows PC with SQLite; no cloud dependency. Switch to Postgres or Docker when you’re ready." },
  { title: "Quiet luxury UX", text: "Black-glass UI, Manrope + Playfair, fluid loaders. Designed to feel like a private members’ lounge, not a cafeteria POS." },
  { title: "Real-time everywhere", text: "NestJS WebSockets keep POS, KDS, and Admin in sync—tables, tickets, lanes, billing—instantly." }
];

const modules = [
  { title: "POS · Table Universe", detail: "Radial actions, table skins by status, Dine-in/Takeaway, modifier chips, waiter routing." },
  { title: "KDS · Timeline", detail: "Lanes for each table, NEW → PREPARING → READY → SERVED, bump controls, kitchen-first ergonomics." },
  { title: "Admin · Control", detail: "Menu, tax/service rules, reporting (Daily Z), audit log, dynamic Blueprints/Attributes/Entries for bespoke data." }
];

const faqs = [
  {
    q: "Is Vanta OS local-first?",
    a: "Yes. It runs on a single Windows PC with SQLite by default and works without cloud services."
  },
  {
    q: "Can Vanta OS go to the cloud later?",
    a: "Yes. The same codebase supports Postgres and Docker for hosted deployments."
  },
  {
    q: "Does it include a Kitchen Display System (KDS)?",
    a: "Yes. Orders flow in real time to the KDS timeline lanes with bump controls."
  },
  {
    q: "How is licensing handled?",
    a: "Each organization is licensed. No license means no access."
  },
  {
    q: "Can we customize data models?",
    a: "Yes. Use the Blueprints/Attributes/Entries engine to add bespoke data without new code."
  },
  {
    q: "Is printing supported?",
    a: "Yes. A printer adapter interface is built in and ready for ESC/POS integration."
  }
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Inhert Studio",
      url: "https://vantaos.com",
      brand: {
        "@type": "Brand",
        name: "Vanta OS"
      }
    },
    {
      "@type": "SoftwareApplication",
      name: "Vanta OS",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Windows",
      description:
        "Local-first restaurant POS, KDS, and Admin suite with real-time sync, premium UI, and offline reliability.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/PreOrder",
        url: "https://vantaos.com"
      }
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a
        }
      }))
    }
  ]
};

export default function Page() {
  return (
    <main className="vanta-app">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="vanta-container px-6 py-16">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.4em] text-white/60">Inhert Studio · Vanta OS</p>
            <h1 className="mt-3 text-4xl font-bold">The quiet-luxury operating system for restaurants.</h1>
            <p className="mt-4 text-lg text-white/70">
              POS, KDS, Admin, and reporting—local-first today, cloud-ready tomorrow. Premium glass aesthetics, business-grade controls.
            </p>
            <div className="mt-6 flex gap-3">
              <GlowButton tone="accent">Book a private demo</GlowButton>
              <GlowButton tone="ghost">View product deck</GlowButton>
            </div>
          </div>
          <GlassPanel className="p-6 w-full max-w-md">
            <div className="text-sm text-white/70">“We designed Vanta OS to feel like a boutique hotel lobby—calm, decisive, and unmistakably premium.”</div>
            <div className="mt-4 text-xs font-mono uppercase tracking-[0.3em] text-white/60">Powered by Inhert Studio</div>
          </GlassPanel>
        </header>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          {pillars.map((p) => (
            <GlassPanel key={p.title} className="p-5">
              <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/60">Pillar</div>
              <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-white/70">{p.text}</p>
            </GlassPanel>
          ))}
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">Why teams switch</div>
            <h2 className="mt-3 text-2xl font-semibold">Designed for premium dining operations.</h2>
            <p className="mt-3 text-sm text-white/70">
              Vanta OS is built for venues that care about pace, polish, and control. The system keeps your floor calm,
              your kitchen focused, and your numbers clean—without a cloud dependency.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {[
                "Local-first uptime on one machine",
                "Real-time table and ticket sync",
                "Audit log for critical actions",
                "Blueprints for custom data fields",
                "Brand-aware printing and reports",
                "License gating per organization"
              ].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                  {item}
                </div>
              ))}
            </div>
          </GlassPanel>
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">Deployment</div>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li>• Local PC setup with SQLite (no server room).</li>
              <li>• Optional Postgres + Docker later.</li>
              <li>• Works offline; syncs instantly when online.</li>
              <li>• Clean upgrade path for ESC/POS printing.</li>
            </ul>
          </GlassPanel>
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">Modules</div>
            <div className="mt-4 space-y-4">
              {modules.map((m) => (
                <div key={m.title} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="text-sm font-semibold">{m.title}</div>
                  <div className="text-sm text-white/70 mt-1">{m.detail}</div>
                </div>
              ))}
            </div>
          </GlassPanel>
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">Brand promises</div>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li>• Licensed access with org badge everywhere; Powered by Inhert Studio footer/print.</li>
              <li>• Blueprint/Attribute/Entry engine for custom data without shipping new code.</li>
              <li>• Audit log of critical actions; Daily Z with PDF/print styling.</li>
              <li>• Printer adapter interface ready for ESC/POS upgrade.</li>
            </ul>
            <div className="mt-6">
              <GlowButton tone="accent">Get on the launch list</GlowButton>
            </div>
          </GlassPanel>
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-2">
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">Search-ready info</div>
            <p className="mt-3 text-sm text-white/70">
              Vanta OS is a restaurant POS, KDS, and Admin suite with local-first reliability, real-time lanes,
              premium UI, and license-based access. It supports tax/service rules, audit logs, daily Z reports,
              and a printer adapter for ESC/POS.
            </p>
            <p className="mt-4 text-sm text-white/70">
              Use cases: fine dining, cafes, lounges, rooftop venues, boutique hospitality, multi-venue groups.
            </p>
          </GlassPanel>
          <GlassPanel className="p-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">FAQ</div>
            <div className="mt-4 space-y-4">
              {faqs.map((f) => (
                <div key={f.q} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="text-sm font-semibold">{f.q}</div>
                  <div className="text-sm text-white/70 mt-1">{f.a}</div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </section>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
          <span>Vanta OS · Powered by Inhert Studio</span>
          <span>Local-first · Quiet luxury · Business serious</span>
        </footer>
      </div>
    </main>
  );
}
