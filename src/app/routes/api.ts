import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { apiUrl, assertSameOrigin, destroySession, getSession } from "@/server/session.server";

// These work without signing in.
const PUBLIC_PATHS = new Set(["auth/forgotPassword", "auth/resetPassword"]);

// Messages the API uses when the token can no longer be used.
const DEAD_SESSION = new Set([
  "Token not Found",
  "invalid Token",
  "user is not exist",
  "You must sign In",
  "this account is blocked from the owner",
  "You not authorized",
]);

const fail = (error: string, status: number, headers?: HeadersInit) =>
  Response.json({ error }, { status, headers });

/** Forwards /api/* to the Souqly API and adds the token from the session cookie. */
async function proxy(request: Request, path: string) {
  if (!/^[\w-]+(\/[\w-]+)*$/.test(path)) return fail("Not found", 404);

  const isRead = request.method === "GET" || request.method === "HEAD";
  if (!isRead) assertSameOrigin(request);

  const session = await getSession(request);
  if (!session && !PUBLIC_PATHS.has(path)) return fail("Please sign in again.", 401);

  const headers = new Headers();
  if (session) headers.set("token", session.token);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  let response: Response;
  try {
    response = await fetch(apiUrl(path) + new URL(request.url).search, {
      method: request.method,
      headers,
      body: isRead ? undefined : await request.arrayBuffer(),
    });
  } catch {
    return fail("Can't reach the Souqly API.", 502);
  }

  const body = await response.json().catch(() => null);
  if (body === null) return fail(`The API failed (${response.status}).`, response.status || 502);

  if (session && !response.ok && DEAD_SESSION.has(body.error)) {
    return fail("Your session ended. Please sign in again.", 401, {
      "Set-Cookie": await destroySession(),
    });
  }
  return Response.json(body, { status: response.status });
}

export const loader = ({ request, params }: LoaderFunctionArgs) => proxy(request, params["*"] ?? "");
export const action = ({ request, params }: ActionFunctionArgs) => proxy(request, params["*"] ?? "");
