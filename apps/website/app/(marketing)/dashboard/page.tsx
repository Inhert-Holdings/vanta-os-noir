"use client";

import { Chip, GlassPanel, GlowButton } from "@vanta/ui";

const categories = [
  "Signature",
  "Seasonal",
  "Small Plates",
  "Mains",
  "Desserts",
  "Tea & Coffee",
  "Reserve",
  "Staff Picks"
];

const products = [
  { name: "Obsidian Tartare", price: "$18", tone: "accent" },
  { name: "Citrus Halo", price: "$14", tone: "warning" },
  { name: "Sable Gnocchi", price: "$22", tone: "default" },
  { name: "Velvet Miso", price: "$19", tone: "default" },
  { name: "Noir Truffle", price: "$26", tone: "success" },
  { name: "Smoked Tea", price: "$9", tone: "default" },
  { name: "Ruby Spritz", price: "$12", tone: "danger" },
  { name: "Garden Bloom", price: "$11", tone: "success" }
];

const orderItems = [
  { name: "Obsidian Tartare", qty: 1, price: "$18" },
  { name: "Velvet Miso", qty: 2, price: "$38" },
  { name: "Smoked Tea", qty: 2, price: "$18" }
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="section-kicker">Dashboard · Live floor view</div>
          <h1 className="text-4xl font-semibold">Service Command Center</h1>
          <p className="mt-2 text-sm text-white/70">
            High-signal controls for a calm service. All actions, all venues, one view.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <GlowButton tone="accent">Open new order</GlowButton>
          <GlowButton tone="ghost">Switch venue</GlowButton>
        </div>
      </header>

      <GlassPanel className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Chip label="Ruby’s Lounge" selected tone="accent" />
            <Chip label="SIP Garden" />
            <Chip label="Drip Rooftop" />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/60">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono uppercase tracking-[0.3em]">
              Live
            </span>
            <span>Shift: Evening</span>
            <span>19:42</span>
          </div>
        </div>
      </GlassPanel>

      <div className="grid gap-6 lg:grid-cols-[0.7fr_1.4fr_0.9fr]">
        <GlassPanel className="p-5">
          <div className="section-kicker">Menu Zones</div>
          <div className="mt-4 grid gap-3">
            {categories.map((cat, index) => (
              <button
                key={cat}
                type="button"
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                  index === 1
                    ? "border-white/35 bg-white/12 text-white"
                    : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/8"
                }`}
              >
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">Category</div>
                <div className="mt-1 text-base font-semibold">{cat}</div>
              </button>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="section-kicker">Order Composer</div>
              <h2 className="mt-2 text-xl font-semibold">Tap to build the order</h2>
            </div>
            <input
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40"
              placeholder="Search items"
            />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.name}
                className="rounded-2xl border border-white/12 bg-white/5 p-4 transition hover:border-white/25 hover:bg-white/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{product.name}</div>
                    <div className="mt-2 text-xs text-white/60">Signature plating · 8 min</div>
                  </div>
                  <div className="text-xs text-white/70">{product.price}</div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Chip label={product.tone === "accent" ? "Popular" : "Reserve"} tone={product.tone as any} />
                  <button className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.3em] text-white/80">
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="section-kicker">Active Order</div>
              <h2 className="mt-2 text-xl font-semibold">Table A4 · 2 guests</h2>
            </div>
            <Chip label="Dine-in" selected tone="success" />
          </div>
          <div className="mt-5 space-y-3">
            {orderItems.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div>
                  <div className="text-sm font-semibold">{item.name}</div>
                  <div className="mt-1 text-xs text-white/60">Qty {item.qty}</div>
                </div>
                <div className="text-sm text-white/70">{item.price}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-2 text-sm text-white/70">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>$74</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Service (10%)</span>
              <span>$7.40</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Tax</span>
              <span>$6.18</span>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-white/12 bg-white/8 px-4 py-3">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Total</span>
              <span>$87.58</span>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <GlowButton tone="accent">Send to kitchen</GlowButton>
            <GlowButton tone="ghost">Split bill</GlowButton>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
