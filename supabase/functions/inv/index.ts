// 시윤랩 발명 연구소(inv.*) 작은 함수. lab 함수는 건드리지 않고, 같은 키(아이 lab_child / 부모 parent)와 같은 비공개 저장소(lab-files)를 쓴다.
// 데이터는 lab.inv_* 표만(작업 내용은 ops.ts). 화면은 src/lib/lab.ts labCall이 'inv.'로 시작하는 작업을 이 함수로 보낸다.
// 배포: npx esbuild supabase/functions/inv/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:postgres --outfile=/tmp/inv.js
//       → index.ts(묶은 것) + deno.json, verify_jwt 끔
import postgres from "postgres";
import { invOps } from "./ops.ts";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 3, idle_timeout: 20 });
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null): Promise<"lab_child" | "parent" | null> {
  if (!key || key.length < 16 || key.length > 128) return null;
  const h = await sha256(key);
  if ((await sql`select 1 from lab.keys where key_hash = ${h} and role = 'lab_child' and revoked_at is null`).length) return "lab_child";
  const p = await sql`select 1 from public.access_keys where key_hash = ${h} and role = 'parent' and revoked_at is null and (expires_at is null or expires_at > now())`;
  return p.length ? "parent" : null;
}

const str = (v: unknown, max = 2000) => { if (v == null) return null; const s = String(v).trim(); if (!s) return null; if (s.length > max) throw new HttpError(400, `글이 너무 길어(최대 ${max}자)`); return s; };
const uuid = (v: unknown, name = "id") => { const s = String(v ?? ""); if (!/^[0-9a-f-]{36}$/i.test(s)) throw new HttpError(400, `${name}가 올바르지 않아요`); return s; };
const oneOf = <T extends string>(v: unknown, list: readonly T[], name: string): T => { if (!list.includes(v as T)) throw new HttpError(400, `${name} 값이 올바르지 않아요`); return v as T; };

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BUCKET = "lab-files";
async function storagePut(path: string, bytes: Uint8Array, mime: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path}`, { method: "POST", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": mime, "x-upsert": "false" }, body: bytes as unknown as BodyInit });
  if (!r.ok) throw new HttpError(500, `파일을 올리지 못했어요(${r.status})`);
}
async function storageDel(path: string) {
  await fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) });
}
async function signAll(rows: Any[]) {
  const paths = rows.filter((r) => r.storage_path).map((r) => r.storage_path);
  if (!paths.length) return rows;
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}`, { method: "POST", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 600, paths }) });
  const j = r.ok ? await r.json() : [];
  const map = new Map<string, string>((j as Any[]).filter((x) => x.signedURL).map((x) => [x.path, `${SB_URL}/storage/v1${x.signedURL}`]));
  return rows.map((x) => ({ ...x, url: x.storage_path ? map.get(x.storage_path) ?? null : x.link }));
}

const OPS = invOps({ HttpError, str, uuid, oneOf, storagePut, storageDel, signAll });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    const table = role === "parent" ? OPS.parent : OPS.child;
    const fn = Object.hasOwn(table, op) ? table[op] : null;
    if (!fn) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    const data = await sql.begin(async (tx) => {
      await tx`select set_config('lab.actor', ${role === "parent" ? "parent" : "child"}, true)`;
      return await fn(tx, body.args ?? {});
    });
    return new Response(JSON.stringify({ data }), { headers });
  } catch (e) {
    let status = e instanceof HttpError ? e.status : 500;
    let msg = e instanceof Error ? e.message : String(e);
    const pg = e as { code?: string };
    if (pg?.code === "P0001") status = 400;
    else if (pg?.code === "23505") { status = 400; msg = "이미 있는 기록이에요"; }
    else if (status === 500) { console.error(e); msg = "서버 오류가 났어요. 잠시 뒤 다시 해 주세요"; }
    return new Response(JSON.stringify({ error: msg }), { status, headers });
  }
});
