"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { AppShell, Chip, GlassPanel, GlowButton, StatCard, StatusHalo } from "@vanta/ui";
import type { TableStatus } from "@vanta/shared";
import { apiFetch, wsUrl } from "../../lib/api";
import { getSession } from "../../lib/session";
import { OrgBadge } from "../components/OrgBadge";

interface TableCard {
  id: string;
  name: string;
  status: TableStatus;
  assignedWaiterId: string | null;
  orderId?: string | null;
}

interface AreaWithTables {
  id: string;
  name: string;
  tables: TableCard[];
}

interface Waiter {
  id: string;
  name: string;
}

const statusLabel: Record<TableStatus, string> = {
  FREE: "Free",
  OCCUPIED: "Occupied",
  SENT_TO_KITCHEN: "Sent",
  READY: "Ready",
  BILLING: "Billing"
};

const statusSkin: Record<
  TableStatus,
  {
    bar: string;
    chip: "accent" | "warning" | "success" | "default" | "danger";
    panel: string;
    border: string;
    shadow: string;
  }
> = {
  FREE: {
    bar: "linear-gradient(90deg, rgba(148,163,184,0.5), rgba(255,255,255,0.22))",
    chip: "default",
    panel: "linear-gradient(145deg, rgba(17,24,39,0.78), rgba(31,41,55,0.7))",
    border: "rgba(255,255,255,0.08)",
    shadow: "0 15px 45px rgba(0,0,0,0.28)"
  },
  OCCUPIED: {
    bar: "linear-gradient(90deg, rgba(234,179,8,0.7), rgba(245,158,11,0.55))",
    chip: "warning",
    panel: "linear-gradient(145deg, rgba(55,41,12,0.9), rgba(33,24,7,0.82))",
    border: "rgba(245,158,11,0.45)",
    shadow: "0 18px 48px rgba(234,179,8,0.22)"
  },
  SENT_TO_KITCHEN: {
    bar: "linear-gradient(90deg, rgba(94,234,212,0.65), rgba(59,130,246,0.55))",
    chip: "accent",
    panel: "linear-gradient(145deg, rgba(7,44,56,0.9), rgba(11,22,38,0.82))",
    border: "rgba(94,234,212,0.35)",
    shadow: "0 18px 48px rgba(59,130,246,0.25)"
  },
  READY: {
    bar: "linear-gradient(90deg, rgba(34,197,94,0.75), rgba(16,185,129,0.6))",
    chip: "success",
    panel: "linear-gradient(145deg, rgba(10,41,26,0.92), rgba(8,29,21,0.82))",
    border: "rgba(34,197,94,0.4)",
    shadow: "0 18px 48px rgba(16,185,129,0.24)"
  },
  BILLING: {
    bar: "linear-gradient(90deg, rgba(244,63,94,0.78), rgba(248,113,113,0.6))",
    chip: "danger",
    panel: "linear-gradient(145deg, rgba(46,9,17,0.92), rgba(30,7,14,0.82))",
    border: "rgba(244,63,94,0.45)",
    shadow: "0 18px 48px rgba(244,63,94,0.28)"
  }
};

export default function TablesPage() {
  const router = useRouter();
  const [areas, setAreas] = useState<AreaWithTables[]>([]);
  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [actionView, setActionView] = useState<"main" | "transfer" | "split" | "merge" | "close">("main");
  const [query, setQuery] = useState("");
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hideEmpty, setHideEmpty] = useState(true);

  const selectedTable = useMemo(() => {
    if (!selectedTableId) return null;
    for (const area of areas) {
      const match = area.tables.find((table) => table.id === selectedTableId);
      if (match) return match;
    }
    return null;
  }, [areas, selectedTableId]);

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
        setWaiters(data.waiters ?? []);
        setSelectedAreaId((prev) => prev ?? data.areas?.[0]?.id ?? null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load tables.");
      }
    }

    loadTables();

    const session = getSession();
    const socket: Socket | null = session?.org?.id
      ? io(wsUrl, {
          transports: ["websocket"],
          query: { orgId: session?.org?.id ?? "" }
        })
      : null;
    socket?.on("table.updated", (payload: AreaWithTables[]) => {
      setAreas(payload);
    });
    return () => {
      active = false;
      socket?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!areas.length) return;
    const exists = areas.some((area) => area.id === selectedAreaId);
    if (!exists) {
      setSelectedAreaId(areas[0].id);
    }
  }, [areas, selectedAreaId]);

  useEffect(() => {
    if (selectedTableId && !selectedTable) {
      setSelectedTableId(null);
      setActionView("main");
    }
  }, [selectedTableId, selectedTable]);

  const summary = useMemo(() => {
    const scopeTables = (areas.find((area) => area.id === selectedAreaId) ?? areas[0] ?? { tables: [] }).tables;
    const countBy = (status: TableStatus) =>
      scopeTables.filter((table) => table.status === status).length;
    return {
      total: scopeTables.length,
      free: countBy("FREE"),
      occupied: countBy("OCCUPIED"),
      sent: countBy("SENT_TO_KITCHEN"),
      ready: countBy("READY"),
      billing: countBy("BILLING")
    };
  }, [areas, selectedAreaId]);

  const waiterMap = useMemo(() => {
    return new Map(waiters.map((waiter) => [waiter.id, waiter.name]));
  }, [waiters]);

  const selectedArea = useMemo(() => {
    return areas.find((area) => area.id === selectedAreaId) ?? areas[0] ?? null;
  }, [areas, selectedAreaId]);

  const statusColumns = useMemo(() => {
    const tables = selectedArea?.tables ?? [];
    const filteredTables = query.trim()
      ? tables.filter((table) => table.name.toLowerCase().includes(query.trim().toLowerCase()))
      : tables;
    const statuses: { status: TableStatus; label: string }[] = [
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

  const freeColumn = statusColumns.find((c) => c.status === "FREE");
  const otherColumns = statusColumns.filter(
    (c) => c.status !== "FREE" && (!hideEmpty || c.tables.length)
  );

  const renderTableCard = (table: TableCard) => {
    const tone = statusSkin[table.status];
    const card = (
      <GlassPanel
        className="relative overflow-hidden p-5 min-h-[150px]"
        style={{
          background: tone.panel,
          borderColor: tone.border,
          boxShadow: tone.shadow
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-1.5 opacity-90"
          style={{ background: tone.bar }}
        />
        <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/5 blur-2xl" />
        <div className="flex items-start justify-between">
          <div>
            <div className="text-lg font-semibold">{table.name}</div>
            <div className="mt-2 text-[10px] font-mono uppercase tracking-widest text-white/70">
              {statusLabel[table.status]}
            </div>
          </div>
          <Chip
            label={table.assignedWaiterId ? "Assigned" : "Unassigned"}
            tone={table.assignedWaiterId ? tone.chip : "warning"}
          />
        </div>
        <div className="mt-4 text-[11px] font-mono uppercase tracking-widest text-white/70">
          {table.assignedWaiterId
            ? `Waiter: ${waiterMap.get(table.assignedWaiterId) ?? "Assigned"}`
            : "Waiter: Unassigned"}
        </div>
        <div className="mt-3 text-sm text-white/80">
          {table.orderId ? `Order: ${table.orderId.slice(0, 6)}` : "No open order"}
        </div>
      </GlassPanel>
    );

    return (
      <button
        key={table.id}
        type="button"
        className="text-left"
        onClick={() => {
          setSelectedTableId(table.id);
          setActionView("main");
        }}
      >
        {table.status === "FREE" ? card : <StatusHalo status={table.status}>{card}</StatusHalo>}
      </button>
    );
  };

  if (error) {
    return (
      <AppShell
        title="Table Universe"
        subtitle="Live floor view with staff assignments and order status."
        toolbar={<Link href="/login"><GlowButton tone="ghost">Switch Staff</GlowButton></Link>}
      >
        <GlassPanel className="p-8">
          <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">Access</div>
          <h2 className="mt-3 text-2xl font-semibold">Session Required</h2>
          <p className="mt-2 text-sm text-white/60">{error}</p>
          <div className="mt-6">
            <GlowButton tone="accent" onClick={() => router.push("/login")}>
              Return to Login
            </GlowButton>
          </div>
        </GlassPanel>
      </AppShell>
    );
  }

  async function assignWaiter(waiterId: string) {
    if (!selectedTableId) return;
    await apiFetch(`/tables/${selectedTableId}/assign`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ waiterId })
    });
    setActionView("main");
    setSelectedTableId(null);
  }

  return (
    <AppShell
      title="Table Universe"
      subtitle="Live floor view with staff assignments and order status."
      toolbar={(
        <div className="flex items-center gap-3">
          <OrgBadge />
          <Link href="/login"><GlowButton tone="ghost">Switch Staff</GlowButton></Link>
        </div>
      )}
    >
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Tables" value={summary.total} />
        <StatCard label="Free" value={summary.free} />
        <StatCard label="Occupied" value={summary.occupied} />
        <StatCard label="Sent" value={summary.sent} />
        <StatCard label="Ready" value={summary.ready} />
        <StatCard label="Billing" value={summary.billing} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {areas.map((area) => (
            <Chip
              key={area.id}
              label={area.name}
              selected={selectedAreaId === area.id}
              onClick={() => {
                setSelectedAreaId(area.id);
                setSelectedTableId(null);
              }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search table"
            className="rounded-sm border border-white/10 bg-black/30 px-4 py-2 text-sm text-white placeholder:text-white/40"
          />
          <Chip
            label={hideEmpty ? "Hide Empty" : "Show Empty"}
            selected={hideEmpty}
            onClick={() => setHideEmpty((v) => !v)}
          />
        </div>
      </div>
      <div className="mt-8 space-y-8">
        {freeColumn && (!hideEmpty || freeColumn.tables.length) ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1 text-white/80">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/60">Free</span>
              <span className="rounded-full border border-white/15 px-2 py-[2px] text-[10px] text-white/70">
                {freeColumn.tables.length}
              </span>
            </div>
            {freeColumn.tables.length ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {freeColumn.tables.map(renderTableCard)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-5 text-sm text-white/40">
                No free tables
              </div>
            )}
          </div>
        ) : null}

        {otherColumns.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {otherColumns.map((column) => (
              <div key={column.status} className="space-y-3">
                <div className="flex items-center gap-2 px-1 text-white/80">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/60">
                    {column.label}
                  </span>
                  <span className="rounded-full border border-white/15 px-2 py-[2px] text-[10px] text-white/70">
                    {column.tables.length}
                  </span>
                </div>
                {column.tables.length ? (
                  <div className="flex flex-col gap-3">
                    {column.tables.map(renderTableCard)}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-5 text-sm text-white/40">
                    No tables in {column.label.toLowerCase()}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {selectedTable ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => {
            setSelectedTableId(null);
            setActionView("main");
          }}
        >
          <div className="absolute inset-y-0 right-0 w-full max-w-md p-6" onClick={(event) => event.stopPropagation()}>
            <GlassPanel className="flex h-full flex-col p-6" strong>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                    Table Actions
                  </div>
                  <h2 className="mt-2 text-2xl font-semibold">{selectedTable.name}</h2>
                  <div className="mt-2 text-xs uppercase tracking-[0.3em] text-white/50">
                    {selectedArea?.name ?? "Area"} · {statusLabel[selectedTable.status]}
                  </div>
                </div>
                <GlowButton
                  tone="ghost"
                  className="px-3 py-2 text-[10px]"
                  onClick={() => {
                    setSelectedTableId(null);
                    setActionView("main");
                  }}
                >
                  Close
                </GlowButton>
              </div>

              {actionView === "main" ? (
                <>
                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    {selectedTable.assignedWaiterId
                      ? `Assigned to ${waiterMap.get(selectedTable.assignedWaiterId) ?? "Waiter"}`
                      : "Unassigned. Assign a waiter to start service."}
                  </div>
                  <div className="mt-6 grid gap-3">
                    <GlowButton
                      tone="accent"
                      className="w-full justify-center"
                      onClick={() => router.push(`/table/${selectedTable.id}`)}
                    >
                      Open Order
                    </GlowButton>
                    <GlowButton
                      tone="ghost"
                      className="w-full justify-center"
                      onClick={() => setActionView("transfer")}
                    >
                      Transfer / Assign
                    </GlowButton>
                    <button
                      type="button"
                      className="w-full rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-xs font-mono uppercase tracking-widest text-white/70 transition hover:bg-white/10"
                      onClick={() => setActionView("split")}
                    >
                      Split (coming soon)
                    </button>
                    <button
                      type="button"
                      className="w-full rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-xs font-mono uppercase tracking-widest text-white/70 transition hover:bg-white/10"
                      onClick={() => setActionView("merge")}
                    >
                      Merge (coming soon)
                    </button>
                    <GlowButton
                      tone="danger"
                      className="w-full justify-center"
                      onClick={() => setActionView("close")}
                    >
                      Close Table
                    </GlowButton>
                  </div>
                </>
              ) : null}

              {actionView === "transfer" ? (
                <>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    {selectedTable.assignedWaiterId
                      ? `Assigned to ${waiterMap.get(selectedTable.assignedWaiterId) ?? "Waiter"}`
                      : "Unassigned. Select a waiter to begin service."}
                  </div>
                  <div className="mt-6 text-xs uppercase tracking-[0.3em] text-white/50">
                    Assign Waiter
                  </div>
                  <div className="mt-4 grid gap-3">
                    {waiters.map((waiter) => (
                      <button
                        key={waiter.id}
                        type="button"
                        className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-left text-white/80 transition hover:bg-white/10"
                        onClick={() => assignWaiter(waiter.id)}
                      >
                        {waiter.name}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {actionView === "split" ? (
                <>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    Split service is staged for a future release. Keep this table as a single order for now.
                  </div>
                  <div className="mt-6 text-xs uppercase tracking-[0.3em] text-white/50">
                    Split Options
                  </div>
                  <div className="mt-4 grid gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white/60">
                      Item-level splits and guest splits will appear here.
                    </div>
                  </div>
                </>
              ) : null}

              {actionView === "merge" ? (
                <>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    Merge service is staged for a future release. Keep this table separate for now.
                  </div>
                  <div className="mt-6 text-xs uppercase tracking-[0.3em] text-white/50">
                    Merge Preview
                  </div>
                  <div className="mt-4 grid gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white/60">
                      Table selection for merging will appear here.
                    </div>
                  </div>
                </>
              ) : null}

              {actionView === "close" ? (
                <>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    Closing a table will mark the order closed and reset the table status.
                  </div>
                  <div className="mt-6 text-xs uppercase tracking-[0.3em] text-white/50">
                    Confirm Close
                  </div>
                  <div className="mt-4 grid gap-3">
                    <GlowButton
                      tone="danger"
                      className="w-full justify-center"
                      onClick={async () => {
                        await apiFetch(`/tables/${selectedTable.id}/close`, {
                          method: "POST"
                        });
                        setSelectedTableId(null);
                        setActionView("main");
                      }}
                    >
                      Close Table
                    </GlowButton>
                  </div>
                </>
              ) : null}

              <div className="mt-auto pt-6">
                <GlowButton
                  tone="ghost"
                  className="w-full justify-center"
                  onClick={() => setActionView("main")}
                >
                  Back to Actions
                </GlowButton>
              </div>
            </GlassPanel>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
