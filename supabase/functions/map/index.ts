// 모험 지도(지향 12/22): 비공개 버킷 adventure-map의 지도 화면을, 접속 키가 맞을 때만 짧게 쓰는 서명 주소를 끼워 내보낸다.
// 저장소가 공개라서 아이 사진·글은 코드에 넣지 않는다. 지도 원본은 집 컴퓨터(SIYOON_ARCHIVE/08_ADVENTURE_MAP)의 build.mjs로 만든다.
// 새로 올리기: build.mjs가 알려 주는 manifest 지문을 MANIFEST에 넣고 배포한 뒤 PUT ?name=manifest.json, 이어서 나머지 파일.
// PUT은 지문(sha-256)이 똑같은 파일만 받으므로 다른 내용은 올릴 수 없다.
import postgres from "postgres";

const MANIFEST = "5d1368a7f04a4f2b3e6e3df74f03429da7ba9eba3afd80a0af38042d7d586cb0";
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const auth = { authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!}` };
const BUCKET = "adventure-map";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function sha256(data: Uint8Array | string) {
  const buf = await crypto.subtle.digest("SHA-256", typeof data === "string" ? new TextEncoder().encode(data) : data as BufferSource);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const r = await sql`select role from public.access_keys where key_hash = ${await sha256(key)} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  return r.length ? r[0].role as string : null;
}
async function read(name: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${name}`, { headers: auth });
  if (!r.ok) throw new HttpError(404, "모험 지도가 아직 준비되지 않았어");
  return await r.text();
}
const manifest = async () => JSON.parse(await read("manifest.json")) as Record<string, string>;
const TYPES: Record<string, string> = { jpg: "image/jpeg", mp4: "video/mp4", html: "text/html", json: "application/json" };

async function put(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";
  const want = name === "manifest.json" ? MANIFEST : (await manifest())[name];
  if (!want || Number(request.headers.get("content-length") ?? 0) > 12_000_000) throw new HttpError(403, "올릴 수 없는 파일이에요");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (await sha256(bytes) !== want) throw new HttpError(403, "올릴 수 없는 파일이에요");
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${name}`, { method: "POST", headers: { ...auth, "content-type": TYPES[name.split(".").pop()!] ?? "application/octet-stream", "x-upsert": "true" }, body: bytes });
  if (!r.ok) throw new HttpError(502, `저장하지 못했어요(${r.status})`);
  return { ok: true };
}

async function page() {
  const [html, m, [st]] = await Promise.all([read("page.html"), manifest(), sql`select say, goals from public.map_state where id = 1`]);
  const paths = Object.keys(m).filter((n) => n !== "page.html" && n !== "growth.json");
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}`, { method: "POST", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 21600, paths }) });
  if (!r.ok) throw new HttpError(502, "사진을 불러오지 못했어. 잠시 뒤 다시 열어 줘");
  const url = new Map((await r.json() as any[]).filter((x) => x.signedURL).map((x) => [x.path, `${SB_URL}/storage/v1${x.signedURL}`]));
  const state = JSON.stringify({ st: { say: st?.say ?? {}, q: st?.goals ?? [] } }).replace(/</g, "\\u003c");
  return { html: html.replace(/@@([\w/.-]+)/g, (_, n) => url.get(n) ?? "").replace("/*APP*/", () => `window.MAP_APP=${state};`) };
}

async function save(b: any) {
  const say = Object.entries(b?.say ?? {}).filter(([k, v]) => /^L?\d{1,5}$/.test(k) && typeof v === "string" && v.trim()).map(([k, v]) => [k, String(v).slice(0, 1000)]);
  const goals = (Array.isArray(b?.goals) ? b.goals : []).filter((g: any) => typeof g?.t === "string" && g.t.trim()).map((g: any) => ({ t: g.t.slice(0, 200), w: g.w === "inv" ? "inv" : "lab", ...(g.done ? { done: true } : {}) }));
  if (say.length > 500 || goals.length > 300) throw new HttpError(400, "너무 많아서 저장할 수 없어");
  await sql`insert into public.map_state(id, say, goals, updated_at) values (1, ${sql.json(Object.fromEntries(say))}, ${sql.json(goals)}, now())
    on conflict (id) do update set say = excluded.say, goals = excluded.goals, updated_at = now()`;
  return { ok: true };
}

// 부모 화면 성장 기록(지향 12/22): 정리한 글(growth.json)은 비공개 버킷에 있고 부모 키로만 내보낸다. 메모는 growth_notes에 저장한다.
async function growthNote(b: any) {
  const ref = String(b?.ref ?? "");
  if (!/^[\w가-힣 ·-]{1,40}$/.test(ref)) throw new HttpError(400, "메모할 곳이 올바르지 않아요");
  const body = String(b?.body ?? "").trim();
  if (body.length > 3000) throw new HttpError(400, "메모가 너무 길어요(3000자까지)");
  const checked = !!b?.checked;
  if (!body && !checked) await sql`delete from public.growth_notes where ref = ${ref}`;
  else await sql`insert into public.growth_notes(ref, body, checked, updated_at) values (${ref}, ${body}, ${checked}, now())
    on conflict (ref) do update set body = excluded.body, checked = excluded.checked, updated_at = now()`;
  return { ok: true };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  try {
    if (request.method === "PUT") return new Response(JSON.stringify({ data: await put(request) }), { headers });
    if (request.method !== "POST") throw new HttpError(405, "POST만 받아요");
    const role = await roleOf(request.headers.get("x-access-key"));
    if (role !== "child" && role !== "parent") throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    if (body.op === "map.page") return new Response(JSON.stringify({ data: await page() }), { headers });
    if (body.op === "map.save" && role === "child") return new Response(JSON.stringify({ data: await save(body.args) }), { headers });
    if (body.op === "map.growth" && role === "parent") {
      const [data, notes] = await Promise.all([read("growth.json"), sql`select ref, body, checked, updated_at from public.growth_notes`]);
      return new Response(`{"data":{"notes":${JSON.stringify(notes)},"g":${data}}}`, { headers });
    }
    if (body.op === "map.note" && role === "parent") return new Response(JSON.stringify({ data: await growthNote(body.args) }), { headers });
    throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
