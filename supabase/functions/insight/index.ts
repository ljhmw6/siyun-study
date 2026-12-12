// 관찰·통계 보조 작은 함수(읽기 전용). 회차형 과목(문법·사회·국어 어휘) 자료를 api 재배포 없이 관찰 탭·AI 보고서에 준다.
// 코드는 api/lessons.ts를 그대로 쓴다. 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/insight/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/insight.js
import { db, HttpError, must, sha256 } from "../api/shared.ts";
import { insightChild, insightOps } from "../api/lessons.ts";
import { reasonOps } from "../api/reasoning.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const PARENT = { ...insightOps, ...reasonOps }; // 사회·과학 사고 유형별(insight.reason)
const ROUTES: Record<string, Record<string, (b: any) => Promise<unknown>>> = { parent: PARENT, worker: PARENT, child: insightChild };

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
