/**
 * Browser-side API calls. Paths are relative (/api/...), so Next.js forwards them to the
 * Express server and the session cookie is sent automatically.
 */
export type ApiResult<T> = { ok: boolean; status: number; data: T; error?: string };

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; form?: FormData };

export async function call<T = unknown>(path: string, opts: Options = {}): Promise<ApiResult<T>> {
  const init: RequestInit = { method: opts.method ?? "GET", credentials: "same-origin" };
  if (opts.form) {
    init.body = opts.form;
  } else if (opts.body !== undefined) {
    init.headers = { "content-type": "application/json" };
    init.body = JSON.stringify(opts.body);
  }

  try {
    const res = await fetch(path, init);
    const text = await res.text();
    const data = text ? (JSON.parse(text) as T & { error?: string }) : ({} as T & { error?: string });
    return { ok: res.ok, status: res.status, data, error: res.ok ? undefined : (data as { error?: string }).error };
  } catch {
    return { ok: false, status: 0, data: {} as T, error: "Network error. Check your connection and try again." };
  }
}
