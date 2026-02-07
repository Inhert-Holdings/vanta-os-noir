"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlassPanel, GlowButton } from "@vanta/ui";
import { setLicense } from "../components/LicenseGate";

export default function LicensePage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit() {
    const trimmed = code.trim();
    if (trimmed.length < 8) {
      setError("Enter the license key provided by Inhert Holdings.");
      return;
    }
    setLicense(trimmed);
    router.replace("/login");
  }

  return (
    <div className="vanta-app px-6 py-12">
      <div className="mx-auto w-full max-w-3xl">
        <GlassPanel className="p-10" strong>
          <div className="text-xs uppercase tracking-[0.4em] text-white/60">Inhert Studio · Vanta OS</div>
          <h1 className="mt-4 text-4xl font-semibold">License Required</h1>
          <p className="mt-2 text-sm text-white/70">
            This venue is licensed under Inhert Studio. Enter your active license key to access POS.
          </p>
          <div className="mt-8 space-y-4">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. INHERT-XXXXX-XXXXX"
              className="w-full rounded-lg border border-white/12 bg-white/5 px-4 py-3 text-lg text-white placeholder:text-white/40"
            />
            {error ? <div className="text-sm text-[color:var(--vanta-danger)]">{error}</div> : null}
            <div className="flex items-center gap-3">
              <GlowButton tone="accent" onClick={handleSubmit}>Activate</GlowButton>
              <GlowButton tone="ghost" onClick={() => router.push("/login")}>Back to Login</GlowButton>
            </div>
            <div className="text-xs text-white/50">
              Need a key? Contact Inhert Holdings licensing to extend or renew your access.
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
