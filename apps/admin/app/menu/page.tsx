"use client";

import { useEffect, useState } from "react";
import { AppShell, GlassPanel } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface MenuCategory {
  id: string;
  name: string;
  items: { id: string; name: string; priceCents: number; description?: string | null }[];
}

export default function MenuPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);

  useEffect(() => {
    apiFetch(`/menu`)
      .then((res) => res.json())
      .then((data) => setCategories(data.categories ?? []));
  }, []);

  return (
    <AppShell title="Menu Catalog" subtitle="Maintain pricing and active items." toolbar={<AdminNav />}>
      <div className="space-y-6">
        {categories.map((category) => (
          <GlassPanel key={category.id} className="p-6">
            <div className="text-xs uppercase tracking-[0.4em] text-white/50">{category.name}</div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {category.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                >
                  <div className="text-lg font-semibold">{item.name}</div>
                  <div className="mt-2 text-xs text-white/50">{item.description}</div>
                  <div className="mt-3 text-sm text-[color:var(--vanta-accent-strong)]">
                    ${(item.priceCents / 100).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        ))}
      </div>
    </AppShell>
  );
}
