// 수학 승인 대기 목록(mathrev.list) 전용 작은 함수. api 함수(v26)의 questions.review는 200개까지만 돌려줘서
// (12/28 수학 초안 263개) 단원마다 문제가 빠져 "마스터 6 · 대표 4"처럼 적게 보였다. 여기서는 1000개씩 끝까지 받는다.
// 승인은 그대로 api의 questions.review(ids, status)를 쓴다. 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/mathrev/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/mathrev.js
import { db, HttpError, must, sha256 } from "../api/shared.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};

async function list(b: any) {
  const status = typeof b.review_status === "string" ? b.review_status : "draft";
  const subject = typeof b.subject === "string" ? b.subject : "math";
  const out: unknown[] = [];
  for (let from = 0; ; from += 1000) {
    const rows = must(await db().from("questions").select("*, question_keys(*)").eq("review_status", status).eq("subject", subject)
      .order("created_at").order("id").range(from, from + 999)) as unknown[];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

const ROUTES: Record<string, Record<string, (b: any) => Promise<unknown>>> = { parent: { "mathrev.list": list } };

async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const rows = must(await db().from("access_keys").select("role,expires_at").eq("key_hash", await sha256(key)).is("revoked_at", null).limit(1)) as any[];
  const r = rows[0];
  if (!r) return null;
  if (r.expires_at && new Date(r.expires_at) < new Date()) return null;
  return r.role as string;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role || !ROUTES[role]) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    const fn = ROUTES[role][op];
    if (!fn || !Object.hasOwn(ROUTES[role], op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await fn(body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), { status, headers });
  }
});
