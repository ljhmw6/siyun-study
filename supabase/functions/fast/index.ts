// 첫 화면 두 개(아이 today, 부모 dashboard)만 따로 내보내는 작은 함수 (12/18 속도 개선).
// api 함수는 크기 때문에 다시 배포하기 어려워서, 같은 코드(api/today.ts, api/dash.ts)를 한 파일로 묶어 올린다:
//   npx esbuild supabase/functions/fast/index.ts --bundle --minify --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/fast.js
import { db, HttpError, must, sha256 } from "../api/shared.ts";
import { childToday } from "../api/today.ts";
import { parentDashboard } from "../api/dash.ts";
import { evaluateProgress } from "../api/progress.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};

const ops: Record<string, Record<string, () => Promise<unknown>>> = {
  parent: { "fast.dashboard": parentDashboard, "fast.evaluate": () => evaluateProgress() },
  child: { "fast.today": childToday },
};

async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const k = (must(await db().from("access_keys").select("role,expires_at").eq("key_hash", await sha256(key)).is("revoked_at", null).limit(1)) as any[])[0];
  if (!k || (k.expires_at && new Date(k.expires_at) < new Date())) return null;
  return k.role as string;
}

Deno.serve(async (r) => {
  if (r.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (r.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(r.headers.get("x-access-key"));
    if (!role || !ops[role]) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await r.json().catch(() => ({}));
    const op = String(body.op ?? "");
    const fn = ops[role][op];
    if (!fn || !Object.hasOwn(ops[role], op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await fn() }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), { status, headers });
  }
});
