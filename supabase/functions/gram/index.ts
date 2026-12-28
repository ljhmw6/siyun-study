// 영어 문법 진도 현황(grammar.overview) 전용 작은 함수. api 함수(v26, 12/10)는 main과 많이 달라져 다시 배포하기 부담스러워 이 동작만 따로 둔다(info와 같은 방식).
// 12/28: 문제가 935개로 늘어 overview가 500(주소 길이) → 고친 코드를 여기로 내보낸다. 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/gram/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/gram.js
import { db, HttpError, must, sha256 } from "../api/shared.ts";
import { grammarParent } from "../api/grammar.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const ROUTES: Record<string, Record<string, (b: any) => Promise<unknown>>> = { parent: { "gram.overview": grammarParent["grammar.overview"] } };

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
