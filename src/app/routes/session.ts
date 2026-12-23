import type { ActionFunctionArgs } from "react-router";
import {
  apiUrl,
  assertSameOrigin,
  commitSession,
  destroySession,
} from "@/server/session.server";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** POST signs an admin in, DELETE signs out. */
export async function action({ request }: ActionFunctionArgs) {
  assertSameOrigin(request);

  if (request.method === "DELETE") {
    return Response.json({ ok: true }, { headers: { "Set-Cookie": await destroySession() } });
  }

  const { email, password } = await request.json();
  let response: Response;
  try {
    response = await fetch(apiUrl("auth/signIn"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return fail("Can't reach the Souqly API. Check that it is running and API_URL is right.", 502);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.token) {
    return fail(body?.error ?? "Sign in failed", response.ok ? 502 : response.status);
  }

  // The token comes straight from the API, so its payload can be read without verifying it.
  const payload = JSON.parse(Buffer.from(body.token.split(".")[1], "base64url").toString("utf8"));
  if (payload.role !== "admin") return fail("Only admins can use this dashboard.", 403);

  const session = {
    token: body.token,
    user: { id: payload.userId, name: payload.name, role: payload.role },
  };
  return Response.json({ ok: true }, { headers: { "Set-Cookie": await commitSession(session) } });
}
