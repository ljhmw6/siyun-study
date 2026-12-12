// 부모 화면 과학 학습 기록 작은 함수(12/12): 회차별 · 자주 틀리는 내용 · 서술형 기록(사회 기록 화면과 같은 구성).
// 코드는 api/sci_records.ts. 부모 키만 받는다. 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/scirec/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --minify-whitespace --minify-syntax --external:@supabase/supabase-js --outfile=/tmp/scirec.js
import { db, HttpError, must, sha256 } from "../api/shared.ts";
import { scienceRecords } from "../api/sci_records.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const ops: Record<string, (b: any) => Promise<unknown>> = {
  "scirec.records": scienceRecords,
};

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
    if ((await roleOf(request.headers.get("x-access-key"))) !== "parent") throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (!Object.hasOwn(ops, op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await ops[op](body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), { status, headers });
  }
});
