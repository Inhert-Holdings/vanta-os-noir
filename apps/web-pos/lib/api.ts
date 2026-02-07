import { getSession } from "./session";

export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export const wsUrl = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:4000";

export function getAuthHeaders() {
  const headers: Record<string, string> = {};
  const session = getSession();
  if (session?.org?.id) headers["x-org-id"] = session.org.id;
  if (session?.org?.slug) headers["x-org-slug"] = session.org.slug;
  if (session?.user?.id) headers["x-user-id"] = session.user.id;
  return headers;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const authHeaders = getAuthHeaders();
  Object.entries(authHeaders).forEach(([key, value]) => headers.set(key, value));
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${apiUrl}${path}`, { ...init, headers });
}
