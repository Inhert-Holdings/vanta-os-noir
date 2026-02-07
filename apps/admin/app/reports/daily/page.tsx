"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell, GlassPanel, GlowButton } from "@vanta/ui";
import { AdminNav } from "../../components/AdminNav";
import { apiFetch } from "../../../lib/api";
import { getSession } from "../../../lib/session";
import { OrgBadge } from "../../components/OrgBadge";

type TopItem = { itemId: string; name: string; qty: number; totalCents: number };
type WaiterTotal = { waiterId: string; name: string; totalCents: number };

export default function DailyReportPage() {
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState<{
    totalSalesCents: number;
    payments: { CASH?: number; CARD?: number };
    taxCollectedCents: number;
    topItems: TopItem[];
    waiterTotals: WaiterTotal[];
  } | null>(null);

  const orgName = useMemo(() => getSession()?.org?.name ?? "Licensed Venue", []);
  const brandLine = "Vanta OS · Powered by Inhert Studio";

  useEffect(() => {
    apiFetch(`/reports/daily?date=${date}`)
      .then((res) => res.json())
      .then((data) => setReport(data));
  }, [date]);

  const payments = report?.payments ?? {};

  return (
    <AppShell
      title="Daily Report"
      subtitle="Z Report snapshot."
      toolbar={
        <div className="flex flex-wrap items-center gap-3">
          <GlowButton
            tone="ghost"
            className="no-print"
            onClick={() => window.print()}
          >
            Print / Save PDF
          </GlowButton>
          <div className="no-print">
            <AdminNav />
          </div>
          <OrgBadge />
        </div>
      }
    >
      <div id="report-print" className="space-y-8">
        <div className="print-header">
          <span>{orgName}</span>
          <span>Daily Z Report</span>
          <span>{date}</span>
        </div>

        <GlassPanel className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-white/60">
                {orgName}
              </div>
              <h2 className="mt-2 text-2xl font-semibold">Daily Z Report</h2>
              <div className="mt-2 text-sm text-white/70">Date: {date}</div>
            </div>
            <div className="no-print text-right">
              <label className="text-xs uppercase tracking-[0.4em] text-white/50">Select Date</label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel className="p-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 text-slate-100">
            <SummaryBlock label="Total Sales" value={report?.totalSalesCents} />
            <SummaryBlock label="Cash" value={payments.CASH} />
            <SummaryBlock label="Card" value={payments.CARD} />
            <SummaryBlock label="Tax Collected" value={report?.taxCollectedCents} />
          </div>
        </GlassPanel>

        <GlassPanel className="p-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionTable
              title="Top Items"
              rows={report?.topItems ?? []}
              render={(item: TopItem) => (
                <>
                  <div>{item.name}</div>
                  <div className="text-right text-sm text-white/70">
                    {item.qty} · ${((item.totalCents ?? 0) / 100).toFixed(2)}
                  </div>
                </>
              )}
              empty="No sales yet for this date."
            />

            <SectionTable
              title="Waiter Totals"
              rows={report?.waiterTotals ?? []}
              render={(row: WaiterTotal) => (
                <>
                  <div>{row.name}</div>
                  <div className="text-right text-sm text-white/70">
                    ${((row.totalCents ?? 0) / 100).toFixed(2)}
                  </div>
                </>
              )}
              empty="No closed orders yet."
            />
          </div>
        </GlassPanel>
        <div className="print-footer">
          <span>{orgName}</span>
          <span>{brandLine}</span>
          <span>Page 1</span>
        </div>
      </div>
    </AppShell>
  );
}

function SummaryBlock({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-xl border border-white/12 bg-white/5 px-4 py-5">
      <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-white/60">{label}</div>
      <div className="mt-3 text-2xl font-semibold">${(((value ?? 0) / 100).toFixed(2))}</div>
    </div>
  );
}

function SectionTable<T>({
  title,
  rows,
  render,
  empty
}: {
  title: string;
  rows: T[];
  render: (row: T) => React.ReactNode;
  empty: string;
}) {
  return (
    <div>
      <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">{title}</div>
      <div className="mt-4 divide-y divide-white/10 rounded-xl border border-white/12 bg-white/3">
        {rows.length ? (
          rows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-3 px-4 py-3">
              {render(row)}
            </div>
          ))
        ) : (
          <div className="px-4 py-3 text-sm text-white/60">{empty}</div>
        )}
      </div>
    </div>
  );
}
