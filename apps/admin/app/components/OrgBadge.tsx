"use client";

import { useEffect, useState } from "react";
import { getSession } from "../../lib/session";

export function OrgBadge() {
  const [name, setName] = useState("Organization");

  useEffect(() => {
    const session = getSession();
    if (session?.org?.name) {
      setName(session.org.name);
    }
  }, []);

  return (
    <div className="rounded-full border border-white/14 bg-white/6 px-3 py-1 text-[11px] text-white/80">
      {name}
    </div>
  );
}
