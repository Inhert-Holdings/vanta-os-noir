"use client";

import { useEffect, useState } from "react";
import { AppShell, GlassPanel } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface TaxRule {
  id: string;
  name: string;
  rate: number;
  inclusive: boolean;
  active: boolean;
}

interface ServiceRule {
  id: string;
  name: string;
  rate: number;
  dineInOnly: boolean;
  active: boolean;
}

export default function TaxServicePage() {
  const [taxRules, setTaxRules] = useState<TaxRule[]>([]);
  const [serviceRules, setServiceRules] = useState<ServiceRule[]>([]);

  useEffect(() => {
    apiFetch(`/tax-service`)
      .then((res) => res.json())
      .then((data) => {
        setTaxRules(data.taxRules ?? []);
        setServiceRules(data.serviceRules ?? []);
      });
  }, []);

  return (
    <AppShell title="Tax + Service" subtitle="Applied rules and rates." toolbar={<AdminNav />}>
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel className="p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-white/50">Tax Rules</div>
          <div className="mt-4 space-y-3">
            {taxRules.map((rule) => (
              <div key={rule.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                <div className="text-lg font-semibold">{rule.name}</div>
                <div className="mt-2 text-sm text-white/60">
                  {(rule.rate * 100).toFixed(2)}% - {rule.inclusive ? "Inclusive" : "Exclusive"}
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
        <GlassPanel className="p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-white/50">Service Charge</div>
          <div className="mt-4 space-y-3">
            {serviceRules.map((rule) => (
              <div key={rule.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                <div className="text-lg font-semibold">{rule.name}</div>
                <div className="mt-2 text-sm text-white/60">
                  {(rule.rate * 100).toFixed(2)}% - {rule.dineInOnly ? "Dine-in" : "All"}
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </AppShell>
  );
}
