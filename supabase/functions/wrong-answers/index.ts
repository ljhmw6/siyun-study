// 부모 오답 화면 전용: 시윤이가 오답 문제(와 재도전 문제)에 낸 답을 돌려준다.
// api 함수는 파일이 커서 다시 배포하기 부담스러워 읽기 전용 작은 함수로 따로 둔다. 부모 키만 허용.
import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return out({ error: "POST만 받아요" }, 405);
  try {
    const key = request.headers.get("x-access-key") ?? "";
    if (key.length < 16 || key.length > 128) return out({ error: "접속 주소가 올바르지 않아요" }, 401);
    const k = await db.from("access_keys").select("role,expires_at").eq("key_hash", await sha256(key)).is("revoked_at", null).limit(1);
    const r = k.data?.[0];
    if (!r || r.role !== "parent" || (r.expires_at && new Date(r.expires_at) < new Date())) return out({ error: "부모 화면에서만 볼 수 있어요" }, 403);
    const body = await request.json().catch(() => ({}));
    const qids = (Array.isArray(body?.args?.question_ids) ? body.args.question_ids : []).filter((x: unknown) => typeof x === "string").slice(0, 500);
    if (!qids.length) return out({ data: [] });
    const res = await db.from("attempt_answers").select("question_id,answer,final_correct,created_at,attempts!inner(kind,mode)").in("question_id", qids).order("created_at");
    if (res.error) return out({ error: res.error.message }, 500);
    return out({ data: (res.data ?? []).map((a: any) => ({ question_id: a.question_id, answer: a.answer, correct: a.final_correct, at: a.created_at, kind: a.attempts?.kind, mode: a.attempts?.mode })) });
  } catch (e) {
    console.error(e);
    return out({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
