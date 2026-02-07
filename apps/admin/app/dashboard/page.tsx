"use client";

import { useEffect, useState } from "react";
import { AppShell, GlassPanel, StatCard } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface DailyReport {
  date: string;
  totalSalesCents: number;
  payments: Record<string, number>;
  taxCollectedCents: number;
  topItems: { itemId: string; name: string; qty: number; totalCents: number }[];
  waiterTotals: { waiterId: string; name: string; totalCents: number }[];
}

export default function DashboardPage() {
  const [report, setReport] = useState<DailyReport | null>(null);

  useEffect(() => {
    const date = new Date().toISOString().slice(0, 10);
    apiFetch(`/reports/daily?date=${date}`)
      .then((res) => res.json())
      .then((data) => setReport(data));
  }, []);

  return (
    <AppShell
      title="Operations Dashboard"
      subtitle="Daily performance and staff activity."
      toolbar={<AdminNav />}
    >
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total Sales"
          value={`$${((report?.totalSalesCents ?? 0) / 100).toFixed(2)}`}
          caption={report ? report.date : "Loading"}
        />
        <StatCard
          label="Tax Collected"
          value={`$${((report?.taxCollectedCents ?? 0) / 100).toFixed(2)}`}
        />
        <StatCard
          label="Card Payments"
          value={`$${(((report?.payments ?? {}).CARD ?? 0) / 100).toFixed(2)}`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <GlassPanel className="p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-white/50">Top Items</div>
          <div className="mt-4 space-y-3">
            {report?.topItems?.length ? (
              report.topItems.map((item) => (
                <div key={item.itemId} className="flex items-center justify-between">
                  <div>{item.name}</div>
                  <div className="text-sm text-white/60">
                    {item.qty} - ${((item.totalCents ?? 0) / 100).toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-white/50">No sales yet today.</div>
            )}
          </div>
        </GlassPanel>

        <GlassPanel className="p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-white/50">Waiter Totals</div>
          <div className="mt-4 space-y-3">
            {report?.waiterTotals?.length ? (
              report.waiterTotals.map((waiter) => (
                <div key={waiter.waiterId} className="flex items-center justify-between">
                  <div>{waiter.name}</div>
                  <div className="text-sm text-white/60">
                    ${((waiter.totalCents ?? 0) / 100).toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-white/50">No closed orders yet.</div>
            )}
          </div>
        </GlassPanel>
      </div>
    </AppShell>
  );
}
