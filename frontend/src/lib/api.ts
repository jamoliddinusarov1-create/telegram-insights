import type { Report } from "../types";

async function req<T>(path: string, body?: unknown): Promise<T> {
  const opt: RequestInit = body
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    : {};
  const r = await fetch(path, opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as any).detail || (j as any).error || `HTTP ${r.status}`);
  return j as T;
}

export interface Status {
  has_client: boolean;
  authorized: boolean;
  has_data: boolean;
}
export interface CollectStatus {
  collecting: boolean;
  progress: string[];
  has_data: boolean;
  error: string | null;
}

export const api = {
  status: () => req<Status>("/api/status"),
  setKeys: (api_id: string, api_hash: string) => req<Status>("/api/keys", { api_id, api_hash }),
  sendCode: (phone: string) => req<{ ok: boolean }>("/api/send_code", { phone }),
  signIn: (code: string, password: string) =>
    req<{ ok?: boolean; need_password?: boolean }>("/api/sign_in", { code, password }),
  collect: () => req<{ started: boolean }>("/api/collect", {}),
  collectStatus: () => req<CollectStatus>("/api/collect_status"),
  data: () => req<Report>("/api/data"),
};
