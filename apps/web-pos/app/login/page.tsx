"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlassPanel, GlowButton, OrgCard } from "@vanta/ui";
import { apiUrl } from "../../lib/api";
import { setSession, type OrgSummary } from "../../lib/session";

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const orgMeta: Record<string, { tagline: string; areas: string }> = {
  rubys: { tagline: "Fine Dine", areas: "Lounge · Outside Garden" },
  sip: { tagline: "Cafe · Tea · Lounge", areas: "Lounge · Outside Garden" },
  drip: { tagline: "Fine Dine", areas: "Lounge · Rooftop" }
};

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<OrgSummary | null>(null);
  const [step, setStep] = useState<"org" | "pin">("org");

  useEffect(() => {
    fetch(`${apiUrl}/orgs`)
      .then((res) => res.json())
      .then((data) => {
        const list = data.orgs ?? [];
        setOrgs(list);
        setSelectedOrg(null);
      })
      .catch(() => null);
  }, []);

  function handleSelectOrg(org: OrgSummary) {
    setSelectedOrg(org);
    setStep("pin");
    setPin("");
    setError(null);
  }

  async function handleSubmit() {
    if (!pin.trim() || !selectedOrg) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/auth/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, orgId: selectedOrg.id })
      });
      if (!res.ok) {
        throw new Error("Invalid PIN");
      }
      const data = await res.json();
      if (data.user && data.org) {
        setSession(data.user, data.org);
      }
      router.push("/tables");
    } catch (err) {
      setError("PIN not recognized. Try again.");
      setPin("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="vanta-app px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        {step === "org" ? (
          <GlassPanel className="p-10" strong>
            <div className="text-xs uppercase tracking-[0.4em] text-white/50">
              Vanta OS
            </div>
            <h1 className="mt-4 text-4xl font-semibold">Select Organization</h1>
            <p className="mt-2 text-sm text-white/55">
              Choose your venue and continue to staff access.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {orgs.map((org) => {
                const meta = orgMeta[org.slug] ?? { tagline: "Hospitality", areas: "Dining Spaces" };
                return (
                  <OrgCard
                    key={org.id}
                    name={org.name}
                    tagline={meta.tagline}
                    areas={meta.areas}
                    selected={selectedOrg?.id === org.id}
                    onClick={() => handleSelectOrg(org)}
                  />
                );
              })}
            </div>
          </GlassPanel>
        ) : (
          <GlassPanel className="p-10" strong>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                Staff Access
              </div>
              <GlowButton
                tone="ghost"
                className="px-4 py-2 text-[11px]"
                onClick={() => setStep("org")}
              >
                Change Organization
              </GlowButton>
            </div>
            <h2 className="mt-4 text-3xl font-semibold">Staff PIN</h2>
            <div className="mt-2 text-sm text-white/55">
              {selectedOrg?.name ?? "Organization"}
            </div>
            <div className="mt-6 rounded-full border border-white/10 bg-white/5 px-6 py-4 text-center text-2xl tracking-[0.6em]">
              {pin.padEnd(4, "*")}
            </div>
            {error ? (
              <div className="mt-4 text-sm text-[color:var(--vanta-danger)]">{error}</div>
            ) : null}
            <div className="mt-8 grid grid-cols-3 gap-3">
              {digits.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className="rounded-2xl border border-white/10 bg-white/5 py-4 text-xl text-white/80 transition hover:bg-white/10"
                  onClick={() => setPin((prev) => (prev + digit).slice(0, 4))}
                >
                  {digit}
                </button>
              ))}
            </div>
            <div className="mt-8 flex items-center justify-between">
              <GlowButton tone="ghost" className="px-6" onClick={() => setPin("")}>
                Clear
              </GlowButton>
              <GlowButton
                tone="accent"
                className="px-6"
                onClick={handleSubmit}
                disabled={loading || pin.length < 4 || !selectedOrg}
              >
                Enter
              </GlowButton>
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  );
}
