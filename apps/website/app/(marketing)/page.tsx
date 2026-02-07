"use client";

import { GlassPanel, GlowButton } from "@vanta/ui";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

const marqueeItems = [
  "Local-first uptime",
  "License-gated access",
  "Real-time table sync",
  "KDS timeline lanes",
  "Blueprint data engine",
  "Audit log tracking",
  "Branded reports",
  "ESC/POS ready"
];

const highlights = [
  {
    label: "Local-first",
    title: "Own the uptime.",
    text: "Runs on a single Windows PC with SQLite—no cloud dependency. Scale to Postgres or Docker when you want."
  },
  {
    label: "Quiet luxury",
    title: "Premium, not theatrical.",
    text: "Black-glass UI, calm motion, large type. It feels like a private lounge, not a commodity POS."
  },
  {
    label: "Real-time",
    title: "Every screen in sync.",
    text: "POS, KDS, and Admin update instantly across tables, tickets, and billing via WebSockets."
  }
];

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

const stats = [
  { value: 99.9, label: "Local-first uptime", suffix: "%" },
  { value: 0, label: "Cloud dependency", suffix: "" },
  { value: 24, label: "Real-time lanes", suffix: "+" }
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

function StatCounter({ value, label, suffix }: { value: number; label: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Number((value * progress).toFixed(1)));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
      <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/60">{label}</div>
      <div className="mt-3 text-2xl font-semibold text-white">
        {display}
        {suffix}
      </div>
    </div>
  );
}

function AntigravityScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const handleMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 24;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 24;
      node.style.setProperty("--mx", `${x.toFixed(1)}px`);
      node.style.setProperty("--my", `${y.toFixed(1)}px`);
    };
    const reset = () => {
      node.style.setProperty("--mx", "0px");
      node.style.setProperty("--my", "0px");
    };
    node.addEventListener("pointermove", handleMove);
    node.addEventListener("pointerleave", reset);
    return () => {
      node.removeEventListener("pointermove", handleMove);
      node.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <div ref={ref} className="antigrav-scene lifted">
      <div className="antigrav-orb orb-blue" style={{ top: "8%", left: "62%" }} />
      <div className="antigrav-orb orb-gold" style={{ top: "56%", left: "6%" }} />
      <div className="antigrav-orb" style={{ top: "48%", left: "70%" }} />
      <div className="flex items-center justify-between text-xs text-white/60">
        <span className="font-mono uppercase tracking-[0.35em]">Live</span>
        <span>Table Universe</span>
      </div>
      <div className="mt-4 antigrav-grid">
        {["Free", "Occupied", "Sent", "Ready"].map((label, index) => (
          <motion.div
            key={label}
            className="antigrav-card"
            animate={{ y: [0, -10, 0], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 6 + index, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">{label}</div>
            <div className="mt-2 text-lg font-semibold text-white">0{index + 1}</div>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          { title: "A3", status: "Preparing" },
          { title: "B1", status: "Sent to kitchen" },
          { title: "C2", status: "Ready" },
          { title: "D4", status: "Billing" }
        ].map((card, idx) => (
          <motion.div
            key={card.title}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-3"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5 + idx, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="text-sm font-semibold text-white">{card.title}</div>
            <div className="mt-1 text-xs text-white/60">{card.status}</div>
          </motion.div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-[11px] text-white/60">
        {["Ruby’s", "SIP", "Drip"].map((brand) => (
          <span key={brand} className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            {brand}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const marquee = useMemo(() => [...marqueeItems, ...marqueeItems], []);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="antigrav-field rounded-[32px] border border-white/10 bg-white/5 p-8 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="section-kicker">Premium restaurant operating system</div>
            <h1 className="text-4xl font-semibold leading-tight lg:text-5xl">
              A living, license-gated OS for modern hospitality brands.
            </h1>
            <p className="text-lg text-white/70">
              POS, KDS, Admin, and reporting—local-first today, cloud-ready tomorrow. Calm visuals, decisive workflows,
              and brand control across every venue.
            </p>
            <div className="flex flex-wrap gap-3">
              <GlowButton tone="accent">Book a private demo</GlowButton>
              <GlowButton tone="ghost">Request pricing</GlowButton>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <StatCounter key={stat.label} {...stat} />
              ))}
            </div>
          </div>
          <AntigravityScene />
        </div>
      </section>

      <section className="mt-10">
        <div className="ticker">
          <div className="ticker-track">
            {marquee.map((item, index) => (
              <span key={`${item}-${index}`} className="text-xs uppercase tracking-[0.3em] text-white/60">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {highlights.map((p) => (
          <GlassPanel key={p.title} className="p-5">
            <div className="section-kicker">{p.label}</div>
            <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm text-white/70">{p.text}</p>
          </GlassPanel>
        ))}
      </section>

      <section className="mt-16 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassPanel className="p-6">
          <div className="section-kicker">Workflow</div>
          <h2 className="section-title mt-2">Designed for clarity, not chaos.</h2>
          <p className="mt-3 text-sm text-white/70">
            Vanta OS keeps your floor calm and your kitchen focused—every action logged, every order on a timeline.
          </p>
          <div className="mt-6 grid gap-3">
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
          <div className="section-kicker">Next steps</div>
          <div className="mt-4 grid gap-3">
            {[
              "Local-first uptime on one machine",
              "Instant table + ticket sync",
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
          <div className="mt-6 flex flex-wrap gap-3">
            <GlowButton tone="accent">View modules</GlowButton>
            <GlowButton tone="ghost">See platform</GlowButton>
          </div>
        </GlassPanel>
      </section>

      <section className="mt-16 grid gap-6 lg:grid-cols-2">
        <GlassPanel className="p-6">
          <div className="section-kicker">Search-ready info</div>
          <p className="mt-3 text-sm text-white/70">
            Vanta OS is a restaurant POS, KDS, and Admin suite with local-first reliability, real-time lanes,
            premium UI, and license-based access. It supports tax/service rules, audit logs, daily Z reports,
            and a printer adapter for ESC/POS.
          </p>
          <p className="mt-4 text-sm text-white/70">
            Ideal for fine dining, cafes, lounges, rooftops, boutique hospitality, and multi-venue groups.
          </p>
        </GlassPanel>
        <GlassPanel className="p-6">
          <div className="section-kicker">FAQ</div>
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
    </>
  );
}
