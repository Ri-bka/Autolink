// Talks to the AutoLink backend. In development, vite proxies /api to localhost:3000.
// In production, set VITE_API_URL to the backend address (for example https://autolink-api.onrender.com).
const BASE = ((import.meta.env["VITE_API_URL"] as string | undefined) ?? "").replace(/\/$/, "");
const KEY = "autolink_token";

export const getToken = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const setToken = (t: string | null) => {
  try {
    if (t) localStorage.setItem(KEY, t);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function api<T = any>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(BASE + path, body !== undefined ? { method, headers, body: JSON.stringify(body) } : { method, headers });
  } catch {
    throw new ApiError("Cannot reach the AutoLink server. Check your connection.", 0);
  }
  let data: { error?: string } = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) throw new ApiError(data.error || "Something went wrong.", res.status);
  return data as T;
}

export const ussdUrl = `${BASE}/ussd`;

// Live updates: the server pushes a "refresh" event whenever something changes for this user.
// EventSource cannot send headers, so this reads the stream with fetch and reconnects on failure.
export function openEvents(onRefresh: () => void): () => void {
  const ctrl = new AbortController();
  let stopped = false;
  (async () => {
    while (!stopped) {
      try {
        const token = getToken();
        if (!token) return;
        const res = await fetch(`${BASE}/api/events`, { headers: { Authorization: `Bearer ${token}` }, signal: ctrl.signal });
        if (res.status === 401) return;
        if (!res.ok || !res.body) throw new Error("stream");
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (dec.decode(value, { stream: true }).includes("event: refresh")) onRefresh();
        }
      } catch {
        /* retry below */
      }
      if (!stopped) await new Promise((r) => setTimeout(r, 3000));
    }
  })();
  return () => {
    stopped = true;
    ctrl.abort();
  };
}
