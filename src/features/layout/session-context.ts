import { createContext, use } from "react";

import type { SessionUser } from "@/server/session.server";

export const SessionContext = createContext<SessionUser | null>(null);

/** The signed-in admin. */
export function useAdmin() {
  const admin = use(SessionContext);
  if (!admin) throw new Error("useAdmin must be used inside the dashboard");
  return admin;
}
