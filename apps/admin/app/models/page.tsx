"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, GlassPanel, GlowButton } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface MetaModel {
  id: string;
  name: string;
  slug: string;
  label: string;
  category?: string | null;
  icon?: string | null;
  _count?: { fields: number; records: number };
}

export default function ModelsPage() {
  const router = useRouter();
  const [models, setModels] = useState<MetaModel[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Blueprints");
  const [creating, setCreating] = useState(false);

  async function load() {
    const res = await apiFetch("/meta/models");
    if (res.ok) {
      const data = await res.json();
      setModels(data.models ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createModel() {
    if (!name.trim()) return;
    setCreating(true);
    const res = await apiFetch("/meta/models", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), category })
    });
    setCreating(false);
    if (res.ok) {
      const data = await res.json();
      router.push(`/models/${data.model.id}`);
    }
  }

  return (
    <AppShell
      title="Blueprints"
      subtitle="Define business objects with attributes and entries."
      toolbar={<AdminNav />}
    >
      <GlassPanel className="p-6">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_0.6fr_auto] items-end">
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Blueprint Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Vendors"
              className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Category</span>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Operations"
              className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
            />
          </label>
          <div />
          <GlowButton tone="accent" disabled={creating || !name.trim()} onClick={createModel}>
            Create Blueprint
          </GlowButton>
        </div>
      </GlassPanel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {models.map((model) => (
          <button
            key={model.id}
            type="button"
            className="text-left"
          onClick={() => router.push(`/models/${model.slug}`)}
          >
            <GlassPanel className="p-5 h-full">
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">{model.category ?? "Custom"}</div>
              <div className="mt-2 text-xl font-semibold">{model.label}</div>
              <div className="mt-1 text-sm text-white/60">{model.slug}</div>
              <div className="mt-4 flex gap-3 text-xs text-white/60">
                <span>{model._count?.fields ?? 0} attributes</span>
                <span>{model._count?.records ?? 0} entries</span>
              </div>
            </GlassPanel>
          </button>
        ))}
      </div>
    </AppShell>
  );
}
