export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

/** Calls the Souqly API through this app's /api proxy. */
export async function api<T = unknown>(path: string, { method = "GET", body }: Options = {}) {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api/${path}`, {
    method,
    headers: body && !isForm ? { "content-type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) window.location.assign("/?expired=1");
  if (!response.ok) throw new ApiError(data.error ?? "Request failed", response.status);
  return data as T;
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";
