"use client";

import Link from "next/link";
import { GlowButton } from "@vanta/ui";
import { clearSession, getSession } from "../../lib/session";
import { OrgBadge } from "./OrgBadge";
import { useEffect, useState } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/menu", label: "Menu" },
  { href: "/tables", label: "Tables" },
  { href: "/users", label: "Users" },
  { href: "/tax-service", label: "Tax + Service" },
  { href: "/reports/daily", label: "Daily Report" },
  { href: "/models", label: "Blueprints" }
];

export function AdminNav() {
  const [orgName, setOrgName] = useState("Organization");

  useEffect(() => {
    const session = getSession();
    if (session?.org?.name) {
      setOrgName(session.org.name);
    }
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          <GlowButton tone="ghost" className="px-4 py-2 text-[11px]">
            {link.label}
          </GlowButton>
        </Link>
      ))}
      <OrgBadge />
      <GlowButton
        tone="ghost"
        className="px-4 py-2 text-[11px]"
        onClick={() => {
          clearSession();
          window.location.href = "/login";
        }}
      >
        Switch Org ({orgName})
      </GlowButton>
    </div>
  );
}
