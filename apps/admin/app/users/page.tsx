"use client";

import { useEffect, useState } from "react";
import { AppShell, GlassPanel } from "@vanta/ui";
import { AdminNav } from "../components/AdminNav";
import { apiFetch } from "../../lib/api";

interface UserItem {
  id: string;
  name: string;
  role: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);

  useEffect(() => {
    apiFetch(`/users`)
      .then((res) => res.json())
      .then((data) => setUsers(data.users ?? []));
  }, []);

  return (
    <AppShell title="Staff Directory" subtitle="Roles and PIN access." toolbar={<AdminNav />}>
      <GlassPanel className="p-6">
        <div className="grid gap-3 md:grid-cols-2">
          {users.map((user) => (
            <div
              key={user.id}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
            >
              <div className="text-lg font-semibold">{user.name}</div>
              <div className="mt-2 text-xs uppercase tracking-[0.3em] text-white/50">
                {user.role}
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>
    </AppShell>
  );
}
