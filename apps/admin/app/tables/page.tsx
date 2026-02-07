"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell, Chip, GlassPanel, GlowButton } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface TableItem {
  id: string;
  name: string;
  status: string;
}

interface AreaWithTables {
  id: string;
  name: string;
  tables: TableItem[];
}

export default function TablesPage() {
  const [areas, setAreas] = useState<AreaWithTables[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadTables() {
      try {
        const res = await apiFetch(`/tables`);
        if (!res.ok) {
          throw new Error(
            res.status === 401 ? "Session expired. Please sign in again." : "Unable to load tables."
          );
        }
        const data = await res.json();
        if (!active) return;
        setAreas(data.areas ?? []);
        setSelectedAreaId((prev) => prev ?? data.areas?.[0]?.id ?? null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load tables.");
      }
    }

    loadTables();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!areas.length) return;
    const exists = areas.some((area) => area.id === selectedAreaId);
    if (!exists) {
      setSelectedAreaId(areas[0].id);
    }
  }, [areas, selectedAreaId]);

  const selectedArea = useMemo(() => {
    return areas.find((area) => area.id === selectedAreaId) ?? areas[0] ?? null;
  }, [areas, selectedAreaId]);

  const statusColumns = useMemo(() => {
    const tables = selectedArea?.tables ?? [];
    const filteredTables = query.trim()
      ? tables.filter((table) => table.name.toLowerCase().includes(query.trim().toLowerCase()))
      : tables;
    const statuses: { status: string; label: string }[] = [
      { status: "FREE", label: "Free" },
      { status: "OCCUPIED", label: "Occupied" },
      { status: "SENT_TO_KITCHEN", label: "Sent" },
      { status: "READY", label: "Ready" },
      { status: "BILLING", label: "Billing" }
    ];
    return statuses.map((entry) => ({
      ...entry,
      tables: filteredTables.filter((table) => table.status === entry.status)
    }));
  }, [selectedArea, query]);

  if (error) {
    return (
      <AppShell title="Floor Plan" subtitle="Tables grouped by area." toolbar={<AdminNav />}>
        <GlassPanel className="p-8">
          <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">Access</div>
          <h2 className="mt-3 text-2xl font-semibold">Session Required</h2>
          <p className="mt-2 text-sm text-white/60">{error}</p>
          <div className="mt-6">
            <Link href="/login">
              <GlowButton tone="accent">Return to Login</GlowButton>
            </Link>
          </div>
        </GlassPanel>
      </AppShell>
    );
  }

  return (
    <AppShell title="Floor Plan" subtitle="Tables grouped by area." toolbar={<AdminNav />}>
      <GlassPanel className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {areas.map((area) => (
              <Chip
                key={area.id}
                label={area.name}
                selected={selectedAreaId === area.id}
                onClick={() => setSelectedAreaId(area.id)}
              />
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search table"
            className="rounded-sm border border-white/10 bg-black/30 px-4 py-2 text-sm text-white placeholder:text-white/40"
          />
        </div>
      </GlassPanel>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
        {statusColumns.map((column) => (
          <div key={column.status} className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                {column.label}
              </div>
              <div className="text-xs text-white/50">{column.tables.length}</div>
            </div>
            <div className="space-y-4">
              {column.tables.length ? (
                column.tables.map((table) => (
                  <GlassPanel key={table.id} className="p-5">
                    <div className="text-lg font-semibold">{table.name}</div>
                    <div className="mt-2 text-xs uppercase tracking-[0.3em] text-white/50">
                      {table.status}
                    </div>
                  </GlassPanel>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-white/40">
                  No tables
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
