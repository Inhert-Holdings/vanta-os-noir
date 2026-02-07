"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { AppShell, Chip, GlassPanel, GlowButton, StatCard } from "@vanta/ui";
import type { OrderItemStatus } from "@vanta/shared";
import { apiFetch, wsUrl } from "../../lib/api";
import { getSession } from "../../lib/session";
import { OrgBadge } from "../components/OrgBadge";

interface KitchenItem {
  id: string;
  name: string;
  qty: number;
  status: OrderItemStatus;
  notes?: string | null;
  modifiers?: { name: string }[];
}

interface KitchenLane {
  orderId: string;
  tableName: string | null;
  items: KitchenItem[];
  createdAt: string;
}

const statusTone: Record<OrderItemStatus, "default" | "accent" | "success" | "warning"> = {
  NEW: "warning",
  PREPARING: "accent",
  READY: "success",
  SERVED: "default"
};

export default function KitchenPage() {
  const [lanes, setLanes] = useState<KitchenLane[]>([]);
  const summary = lanes.reduce(
    (acc, lane) => {
      lane.items.forEach((item) => {
        acc[item.status] += item.qty;
      });
      return acc;
    },
    { NEW: 0, PREPARING: 0, READY: 0, SERVED: 0 } as Record<OrderItemStatus, number>
  );

  useEffect(() => {
    apiFetch(`/kitchen`)
      .then((res) => res.json())
      .then((data) => setLanes(data.lanes ?? []));

    const session = getSession();
    const socket: Socket = io(wsUrl, {
      transports: ["websocket"],
      query: { orgId: session?.org?.id ?? "" }
    });
    socket.on("kitchen.updated", (payload: KitchenLane[]) => {
      setLanes(payload);
    });
    return () => socket.disconnect();
  }, []);

  async function bumpItem(orderId: string, itemId: string) {
    await apiFetch(`/orders/${orderId}/items/${itemId}/bump`, { method: "POST" });
  }

  return (
    <AppShell
      title="Kitchen Timeline"
      subtitle="Bump items to move them forward."
      toolbar={(
        <div className="flex items-center gap-3">
          <OrgBadge />
          <GlowButton tone="ghost" onClick={() => (window.location.href = "/login")}>Switch</GlowButton>
        </div>
      )}
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="New" value={summary.NEW} />
        <StatCard label="Preparing" value={summary.PREPARING} />
        <StatCard label="Ready" value={summary.READY} />
        <StatCard label="Served" value={summary.SERVED} />
      </div>
      <div className="space-y-6">
        {lanes.map((lane) => (
          <GlassPanel key={lane.orderId} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">Lane</div>
                <h2 className="mt-2 text-2xl font-semibold">
                  {lane.tableName ? `Table ${lane.tableName}` : "Takeaway"}
                </h2>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                {new Date(lane.createdAt).toLocaleTimeString()}
              </div>
            </div>
            <div className="mt-2 text-[10px] font-mono uppercase tracking-widest text-white/40">
              Elapsed {Math.max(1, Math.floor((Date.now() - new Date(lane.createdAt).getTime()) / 60000))} min
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {lane.items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-lg font-semibold">{item.name}</div>
                      <div className="mt-2 text-xs text-white/50">
                        {item.modifiers?.map((modifier) => modifier.name).join(" / ") || "No modifiers"}
                      </div>
                      {item.notes ? <div className="mt-2 text-xs text-white/40">{item.notes}</div> : null}
                    </div>
                    <Chip label={item.status} tone={statusTone[item.status]} />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-white/60">Qty {item.qty}</div>
                    <GlowButton tone="accent" onClick={() => bumpItem(lane.orderId, item.id)}>
                      Bump
                    </GlowButton>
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
