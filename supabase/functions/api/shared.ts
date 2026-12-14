import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type Role = "parent" | "child";
export type Ctx = { role: Role; db: SupabaseClient; today: string };

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

let _db: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (!_db) {
    _db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _db;
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function seoulToday(offsetDays = 0): string {
  const d = new Date(Date.now() + 9 * 3600_000 + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
}
export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function weekday(date: string): number {
  return new Date(date + "T00:00:00Z").getUTCDay();
}
export function mondayOf(date: string): string {
  const wd = weekday(date);
  return addDays(date, wd === 0 ? -6 : 1 - wd);
}

// supabase 결과에서 에러가 있으면 던진다
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new HttpError(500, res.error.message);
  return res.data as T;
}

export function req<T>(v: T | undefined | null, name: string): T {
  if (v === undefined || v === null || v === "") throw new HttpError(400, `${name} 값이 필요해요`);
  return v;
}

export const CAUSES = ["concept", "interpretation", "missed_condition", "calculation", "reasoning", "data", "expression", "careless", "other", "unsure", "strategy", "no_check", "apply"];
export const WRONG_OPEN = ["grading", "wrong_confirmed", "retry_waiting", "retry_submitted", "remedial_needed"];
export const REVIEW_INTERVALS = [3, 7, 21];

export function normalize(s: unknown): string {
  return String(s ?? "").trim().replace(/\s+/g, "").replace(/[.,!?'"“”‘’]/g, "").toLowerCase();
}

// 아이 행동 기록 종류(아이가 남기는 것 / 부모가 남기는 것)
export const CHILD_EVENTS = ["pause", "resume", "away", "help", "self_check"];
export const PARENT_EVENTS = ["prompt_start", "parent_help", "parent_did"];

// 12/13 지향: 누적 복습(맞힌 뒤 날짜 지나 다시 푸는 문제)은 하루 5개까지. 처음 틀려서 맞을 때까지 다시 푸는 오답은 세지 않는다.
// 개수는 app_settings wrong_review_daily_max {n}, 없으면 5. 오늘 이미 시작한 복습 문제는 계속 풀 수 있다.
export async function reviewDailyMax(): Promise<number> {
  const cfg = must(await db().from("app_settings").select("value").eq("key", "wrong_review_daily_max").maybeSingle()) as any;
  const n = Number(cfg?.value?.n);
  return Number.isFinite(n) && n > 0 ? n : 5;
}
export async function reviewTouchedToday(): Promise<string[]> {
  const start = new Date(`${seoulToday()}T00:00:00+09:00`).toISOString();
  const rows = must(await db().from("attempts").select("wrong_item_id").eq("kind", "review").gte("created_at", start).not("wrong_item_id", "is", null)) as any[];
  return [...new Set(rows.map((r) => r.wrong_item_id as string))];
}

// 12/14 지향: app_settings wrong_review_enabled {on:false}면 누적 복습(맞힌 뒤 날짜 돼서 다시 푸는 것, attempts kind review)을 쉰다.
// 처음 틀린 문제를 맞을 때까지 다시 푸는 오답(retry·remedial)은 그대로.
export async function cumReviewOn() {
  const r = must(await db().from("app_settings").select("value").eq("key", "wrong_review_enabled").maybeSingle()) as any;
  return r?.value?.on !== false;
}
