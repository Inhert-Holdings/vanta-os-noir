"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const LICENSE_KEY = "vanta.license.key";

export function LicenseGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const allowed = pathname.startsWith("/license");
    const hasLicense = typeof window !== "undefined" && Boolean(window.localStorage.getItem(LICENSE_KEY));
    if (!hasLicense && !allowed) {
      router.replace("/license");
      return;
    }
    setReady(true);
  }, [pathname, router]);

  if (!ready) return null;
  return <>{children}</>;
}

export function setLicense(code: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LICENSE_KEY, code.trim());
}

export function clearLicense() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LICENSE_KEY);
}
