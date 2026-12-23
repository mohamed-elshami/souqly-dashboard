import { createCookie, redirect } from "react-router";

export type SessionUser = { id: string; name: string; role: string };
export type Session = { token: string; user: SessionUser };

function requireEnv(name: "API_URL" | "SESSION_SECRET") {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  return value;
}

export function apiUrl(path: string) {
  return `${requireEnv("API_URL").replace(/\/+$/, "")}/api/v1/${path}`;
}

// The API token lives in a signed, httpOnly cookie, so page scripts cannot read it.
function sessionCookie() {
  return createCookie("souqly_session", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
    secrets: [requireEnv("SESSION_SECRET")],
  });
}

export async function getSession(request: Request): Promise<Session | null> {
  const value = await sessionCookie().parse(request.headers.get("Cookie"));
  return value?.token && value.user?.role === "admin" ? (value as Session) : null;
}

export async function requireAdmin(request: Request): Promise<Session> {
  const session = await getSession(request);
  if (!session) throw redirect("/");
  return session;
}

export const commitSession = (session: Session) => sessionCookie().serialize(session);
export const destroySession = () => sessionCookie().serialize("", { maxAge: 0 });

/** Refuses state-changing requests sent from another site. */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  if (!origin) return;
  const host = request.headers.get("X-Forwarded-Host") ?? request.headers.get("Host");
  if (new URL(origin).host !== host) throw new Response("Forbidden", { status: 403 });
}
