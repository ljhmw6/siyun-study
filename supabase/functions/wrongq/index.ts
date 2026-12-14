// 오답 다시 풀기 보조 작은 함수(12/12). 부모 채점을 기다리는 제출이 있는 오답 id를 알려 준다.
// 누적 복습은 내도 상태가 'reviewing' 그대로라, 아이 화면이 이걸 보고 '부모님이 확인하는 중'으로 옮긴다(다시 내지 않게).
// api 함수를 다시 배포하면 wrong.list의 review_pending으로도 같은 값이 온다.
import postgres from "postgres";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const r = await sql`select role from public.access_keys where key_hash = ${await sha256(key)} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  return r.length ? r[0].role as string : null;
}

const ops: Record<string, () => Promise<unknown>> = {
  async "wrongq.pending"() {
    const r = await sql`select distinct wrong_item_id from public.attempts where wrong_item_id is not null and status = 'submitted'`;
    return r.map((x) => x.wrong_item_id as string);
  },
  // 12/13 지향: 누적 복습은 하루 5개까지(처음 틀린 오답은 세지 않음). 오늘 시작한 복습 문제 id와 한도를 알려 준다.
  // api/domain.ts reviewDailyMax·reviewTouchedToday와 같은 기준. DB 트리거 attempts_review_daily_cap이 한 번 더 막는다.
  async "wrongq.today"() {
    const cfg = await sql`select value from public.app_settings where key = 'wrong_review_daily_max'`;
    const n = Number(cfg[0]?.value?.n);
    const r = await sql`select distinct wrong_item_id from public.attempts where kind = 'review' and wrong_item_id is not null and created_at >= (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')`;
    // 12/14 지향: wrong_review_enabled {on:false}면 누적 복습(kind review)을 쉰다(on: false). 처음 틀린 오답 다시 풀기는 그대로
    const sw = await sql`select value from public.app_settings where key = 'wrong_review_enabled'`;
    return { max: Number.isFinite(n) && n > 0 ? n : 5, used: r.map((x) => x.wrong_item_id as string), on: sw[0]?.value?.on !== false };
  },
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (role !== "child" && role !== "parent") throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (!Object.hasOwn(ops, op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await ops[op]() }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
