"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell, GlassPanel, GlowButton } from "@vanta/ui";
import { AdminNav } from "../../../components/AdminNav";
import { apiFetch } from "../../../../lib/api";
import { OrgBadge } from "../../../components/OrgBadge";

interface MetaField {
  id: string;
  name: string;
  label: string;
  type: string;
  required: boolean;
  options?: any;
}

interface MetaModel {
  id: string;
  slug: string;
  label: string;
}

export default function RecordsPage() {
  const params = useParams();
  const slug = params.model as string;
  const [model, setModel] = useState<MetaModel | null>(null);
  const [fields, setFields] = useState<MetaField[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!slug) return;
    setLoading(true);
    const res = await apiFetch(`/meta/${slug}/records`);
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setModel(data.model);
      setFields(data.fields ?? []);
      setRecords(data.records ?? []);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function createRecord() {
    const payload = { data: form, status: "draft" };
    const res = await apiFetch(`/meta/${slug}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setForm({});
      load();
    }
  }

  const fieldInputs = useMemo(() => fields, [fields]);

  return (
    <AppShell
      title={model?.label ? `${model.label} Entries` : "Entries"}
      subtitle={slug}
      toolbar={
        <div className="flex items-center gap-3">
          <OrgBadge />
          <AdminNav />
        </div>
      }
    >
      <GlassPanel className="p-6">
        <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">New Entry</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {fieldInputs.map((field) => {
            const value = form[field.name] ?? "";
            if (field.type === "boolean") {
              return (
                <label key={field.id} className="flex items-center gap-2 text-sm text-white/80">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.checked }))}
                  />
                  {field.label} {field.required ? "*" : ""}
                </label>
              );
            }
            if (field.type === "select" || field.type === "multi-select") {
              const options: string[] = Array.isArray(field.options?.values) ? field.options.values : [];
              return (
                <label key={field.id} className="flex flex-col gap-2 text-sm text-white/80">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                    {field.label} {field.required ? "*" : ""}
                  </span>
                  <select
                    multiple={field.type === "multi-select"}
                    value={value || (field.type === "multi-select" ? [] : "")}
                    onChange={(e) => {
                      const selected = field.type === "multi-select"
                        ? Array.from(e.target.selectedOptions).map((o) => o.value)
                        : e.target.value;
                      setForm((prev) => ({ ...prev, [field.name]: selected }));
                    }}
                    className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
                  >
                    {field.type === "select" ? <option value="">Select…</option> : null}
                    {options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
              );
            }
            return (
              <label key={field.id} className="flex flex-col gap-2 text-sm text-white/80">
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                  {field.label} {field.required ? "*" : ""}
                </span>
                <input
                  type={field.type === "number" || field.type === "money" ? "number" : "text"}
                  value={value}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  className="rounded-md border border-white/12 bg-white/5 px-3 py-2 text-white"
                  placeholder={field.label}
                />
              </label>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end">
          <GlowButton tone="accent" onClick={createRecord} disabled={loading || fields.length === 0}>
            Create Entry
          </GlowButton>
        </div>
      </GlassPanel>

      <GlassPanel className="p-6">
        <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">Recent Entries</div>
        <div className="mt-4 divide-y divide-white/10 rounded-xl border border-white/12 bg-white/3">
          {records.length ? (
            records.map((rec) => (
              <div key={rec.id} className="grid grid-cols-1 md:grid-cols-2 gap-2 px-4 py-3 text-sm text-white/80">
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">{rec.seq ?? rec.id.slice(0, 6)}</div>
                <div className="text-white/70">
                  {fields.map((f) => (
                    <span key={f.id} className="mr-3">
                      <span className="text-white/40">{f.label}:</span> {formatValue(rec.data?.[f.name])}
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-white/60">No entries yet.</div>
          )}
        </div>
      </GlassPanel>
    </AppShell>
  );
}

function formatValue(value: any) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined) return "—";
  return String(value);
}
