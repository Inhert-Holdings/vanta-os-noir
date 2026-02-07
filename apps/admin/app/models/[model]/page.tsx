"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell, GlassPanel, GlowButton } from "@vanta/ui";
import { AdminNav } from "../../components/AdminNav";
import { apiFetch } from "../../../lib/api";
import { OrgBadge } from "../../components/OrgBadge";

interface MetaField {
  id: string;
  name: string;
  label: string;
  type: string;
  required: boolean;
  order: number;
}

interface MetaModel {
  id: string;
  name: string;
  slug: string;
  label: string;
  category?: string | null;
  icon?: string | null;
  _count?: { records: number };
  fields: MetaField[];
}

const fieldTypes = ["text", "richtext", "number", "money", "date", "datetime", "boolean", "select", "multi-select"];

export default function ModelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.model as string;
  const [model, setModel] = useState<MetaModel | null>(null);
  const [field, setField] = useState<{ name: string; label: string; type: string; required: boolean; options: string }>({
    name: "",
    label: "",
    type: "text",
    required: false,
    options: ""
  });

  async function load() {
    if (!slug) return;
    const res = await apiFetch(`/meta/models/${slug}`);
    if (res.ok) {
      const data = await res.json();
      setModel(data.model);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function addField() {
    if (!model || !field.name.trim() || !field.label.trim()) return;
    const payload: any = {
      name: field.name.trim(),
      label: field.label.trim(),
      type: field.type,
      required: field.required,
      order: (model.fields?.length ?? 0) + 1
    };
    if (field.type.includes("select") && field.options.trim()) {
      payload.options = { values: field.options.split(",").map((s) => s.trim()).filter(Boolean) };
    }
    await apiFetch(`/meta/models/${model.id}/fields`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setField({ name: "", label: "", type: "text", required: false, options: "" });
    load();
  }

  if (!model) {
    return (
      <AppShell title="Blueprints" subtitle="Schema builder" toolbar={<AdminNav />}>
        <GlassPanel className="p-6">Loading model…</GlassPanel>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`${model.label} · Blueprint`}
      subtitle={`${model.slug} · ${model._count?.records ?? 0} entries`}
      toolbar={
        <div className="flex items-center gap-3">
          <OrgBadge />
          <AdminNav />
          <GlowButton tone="accent" onClick={() => router.push(`/models/${model.slug}/records`)}>Open Entries</GlowButton>
        </div>
      }
    >
      <GlassPanel className="p-6">
        <div className="grid gap-3 md:grid-cols-[1.5fr_1.5fr_auto_auto] items-end">
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Attribute Name</span>
            <input
              value={field.name}
              onChange={(e) => setField((f) => ({ ...f, name: e.target.value }))}
              placeholder="vendorCode"
              className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Label</span>
            <input
              value={field.label}
              onChange={(e) => setField((f) => ({ ...f, label: e.target.value }))}
              placeholder="Vendor Code"
              className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Type</span>
            <select
              value={field.type}
              onChange={(e) => setField((f) => ({ ...f, type: e.target.value }))}
              className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
            >
              {fieldTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-white/80">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => setField((f) => ({ ...f, required: e.target.checked }))}
            />
            Required
          </label>
          {field.type.includes("select") ? (
            <div className="md:col-span-4">
              <label className="flex flex-col gap-2 text-sm text-white/80">
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">Options (comma separated)</span>
                <input
                  value={field.options}
                  onChange={(e) => setField((f) => ({ ...f, options: e.target.value }))}
                  placeholder="active, inactive"
                  className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
                />
              </label>
            </div>
          ) : null}
          <div className="md:col-span-4 flex justify-end">
            <GlowButton tone="accent" onClick={addField} disabled={!field.name.trim() || !field.label.trim()}>
              Add Field
            </GlowButton>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="p-6">
        <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">Attributes</div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {model.fields.map((f) => (
            <div key={f.id} className="rounded-xl border border-white/12 bg-white/5 px-4 py-3">
              <div className="text-sm font-semibold">{f.label}</div>
              <div className="text-xs text-white/60">{f.name} · {f.type}</div>
              <div className="text-[11px] text-white/50 mt-1">{f.required ? "Required" : "Optional"}</div>
            </div>
          ))}
          {model.fields.length === 0 ? (
            <div className="text-sm text-white/60">No fields yet. Add your first field above.</div>
          ) : null}
        </div>
      </GlassPanel>
    </AppShell>
  );
}
