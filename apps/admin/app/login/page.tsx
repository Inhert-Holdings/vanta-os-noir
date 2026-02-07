"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Field, GlassPanel, GlowButton, OrgCard } from "@vanta/ui";
import { apiUrl } from "../../lib/api";
import { setSession, type OrgSummary } from "../../lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<OrgSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"org" | "auth">("org");
  const orgMeta: Record<string, { tagline: string; areas: string }> = {
    rubys: { tagline: "Fine Dine", areas: "Lounge · Outside Garden" },
    sip: { tagline: "Cafe · Tea · Lounge", areas: "Lounge · Outside Garden" },
    drip: { tagline: "Fine Dine", areas: "Lounge · Rooftop" }
  };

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
    setStep("auth");
    setError(null);
  }

  async function handleSubmit() {
    if (!email.trim() || !password || !selectedOrg) return;
    setError(null);
    setLoading(true);
    const res = await fetch(`${apiUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, orgId: selectedOrg.id })
    });
    if (!res.ok) {
      setError("Login failed. Check your credentials.");
      setLoading(false);
      return;
    }
    const data = await res.json();
    if (data.user && data.org) {
      setSession(data.user, data.org);
      router.push("/dashboard");
    } else {
      setError("No organization assigned.");
    }
    setLoading(false);
  }

  return (
    <div className="vanta-app px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        {step === "org" ? (
          <GlassPanel className="p-10" strong>
            <div className="text-xs uppercase tracking-[0.4em] text-white/50">Vanta OS</div>
            <h1 className="mt-4 text-4xl font-semibold">Organization Console</h1>
            <p className="mt-2 text-sm text-white/55">
              Choose your venue to access operations, menus, and reports.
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
                Admin Access
              </div>
              <GlowButton
                tone="ghost"
                className="px-4 py-2 text-[11px]"
                onClick={() => setStep("org")}
              >
                Change Organization
              </GlowButton>
            </div>
            <h2 className="mt-4 text-3xl font-semibold">Sign In</h2>
            <div className="mt-2 text-sm text-white/55">
              {selectedOrg?.name ?? "Organization"}
            </div>
            <div className="mt-6 grid gap-4">
              <Field
                label="Email"
                type="email"
                placeholder="admin@rubys.local"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Field
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {error ? (
              <div className="mt-4 text-sm text-[color:var(--vanta-danger)]">{error}</div>
            ) : null}
            <div className="mt-8 flex items-center justify-between">
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                Selected: {selectedOrg?.name ?? "None"}
              </div>
              <GlowButton tone="accent" onClick={handleSubmit} disabled={loading || !selectedOrg}>
                Enter Admin
              </GlowButton>
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  );
}
