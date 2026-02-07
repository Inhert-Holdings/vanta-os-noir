export type OrgSummary = {
  id: string;
  name: string;
  slug: string;
};

export type UserSession = {
  id: string;
  name: string;
  role: string;
  orgId: string;
  orgSlug?: string;
  isSuperAdmin?: boolean;
};

const USER_KEY = "vanta.user";
const ORG_KEY = "vanta.org";

export function getSession() {
  if (typeof window === "undefined") return null;
  try {
    const userRaw = window.localStorage.getItem(USER_KEY);
    const orgRaw = window.localStorage.getItem(ORG_KEY);
    const user = userRaw ? (JSON.parse(userRaw) as UserSession) : null;
    const org = orgRaw ? (JSON.parse(orgRaw) as OrgSummary) : null;
    if (!user || !org) return null;
    return { user, org };
  } catch {
    return null;
  }
}

export function setSession(user: UserSession, org: OrgSummary) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.localStorage.setItem(ORG_KEY, JSON.stringify(org));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_KEY);
  window.localStorage.removeItem(ORG_KEY);
}
