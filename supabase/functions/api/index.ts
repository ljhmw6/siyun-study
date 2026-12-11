// 단일 API 입구. 접속 키(부모/아이/작업자)로 역할을 판단하고, 역할별로 허용된 동작만 실행한다.
import { db, HttpError, must, sha256 } from "./shared.ts";
import { child } from "./child.ts";
import { parent } from "./parent.ts";
import { parentAi, worker } from "./aiq.ts";
import { grammarChild, grammarParent } from "./grammar.ts";
import { kvocabChild, kvocabParent } from "./kvocab.ts";
import { socialChild, socialParent } from "./social.ts";

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim());

function cors(origin: string | null) {
  const allow = ALLOWED_ORIGINS.includes("*") ? "*" : (origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

const ROUTES: Record<string, Record<string, (b: any) => Promise<unknown>>> = {
  child: { ...child, ...grammarChild, ...kvocabChild, ...socialChild },
  parent: { ...parent, ...parentAi, ...grammarParent, ...kvocabParent, ...socialParent, "child.today": child.today },
  worker,
};

async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const rows = must(await db().from("access_keys").select("role,expires_at").eq("key_hash", await sha256(key)).is("revoked_at", null).limit(1)) as any[];
  const r = rows[0];
  if (!r) return null;
  if (r.expires_at && new Date(r.expires_at) < new Date()) return null;
  return r.role as "parent" | "child" | "worker";
}

Deno.serve(async (request) => {
  const headers = { ...cors(request.headers.get("origin")), "content-type": "application/json; charset=utf-8" };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (op === "whoami") return new Response(JSON.stringify({ role }), { headers });
    const fn = ROUTES[role][op];
    if (!fn || !Object.hasOwn(ROUTES[role], op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    const data = await fn(body.args ?? {});
    return new Response(JSON.stringify({ data }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), { status, headers });
  }
});
