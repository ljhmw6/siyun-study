// 부모 기록(지향 12/22): 인스타그램 대신 공부방에 시윤이 기록을 쌓는다. 부모 키로만 읽고 쓴다.
// - 오늘 시윤이 행동 기록: 고르기 대신 글로 쓴다(daily_notes.behavior·good·hard·note, 예전 tags는 그대로 둔다). 주간 보고서 AI가 함께 읽는다.
// - 오늘의 사진·기록: 하루에 사진 한 장과 글(day_diary). 사진은 비공개 버킷 photos의 diary/ 아래에 두고 짧게 쓰는 서명 주소로만 내보낸다.
import postgres from "postgres";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const auth = { authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!}` };
const BUCKET = "photos";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const r = await sql`select role from public.access_keys where key_hash = ${await sha256(key)} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  return r.length ? r[0].role as string : null;
}
const day = (x: unknown) => { const s = String(x ?? ""); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new HttpError(400, "날짜가 올바르지 않아요"); return s; };
const cut = (x: unknown, n: number, label: string) => { const s = String(x ?? "").trim(); if (s.length > n) throw new HttpError(400, `${label}이 너무 길어요(${n}자까지)`); return s || null; };

async function sign(paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}`, { method: "POST", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 3600, paths }) });
  if (!r.ok) return new Map<string, string>();
  return new Map((await r.json() as any[]).filter((x) => x.signedURL).map((x) => [x.path as string, `${SB_URL}/storage/v1${x.signedURL}`]));
}
async function removeFile(path: string) {
  await fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) });
}
async function withUrls(rows: any[]) {
  const url = await sign(rows.map((r) => r.photo_path).filter(Boolean));
  return rows.map((r) => ({ date: r.date, body: r.body, updated_at: r.updated_at, photo: r.photo_path ? url.get(r.photo_path) ?? null : null }));
}
const dayRows = (date: string) => sql`select to_char(date, 'YYYY-MM-DD') as date, body, photo_path, updated_at from public.day_diary where date = ${date}`;

const ops: Record<string, (b: any) => Promise<unknown>> = {
  // 행동 기록 글로 저장(예전에 고른 tags는 건드리지 않는다)
  async "diary.note.save"(b) {
    const date = day(b?.date);
    const v = { behavior: cut(b?.behavior, 4000, "행동 기록"), good: cut(b?.good, 2000, "잘한 점"), hard: cut(b?.hard, 2000, "어려웠던 점"), note: cut(b?.note, 4000, "그 밖에") };
    const [r] = await sql`insert into public.daily_notes(date, behavior, good, hard, note, updated_at) values (${date}, ${v.behavior}, ${v.good}, ${v.hard}, ${v.note}, now())
      on conflict (date) do update set behavior = excluded.behavior, good = excluded.good, hard = excluded.hard, note = excluded.note, updated_at = now()
      returning to_char(date, 'YYYY-MM-DD') as date, tags, behavior, good, hard, note, updated_at`;
    return r;
  },
  async "diary.get"(b) {
    const rows = await dayRows(day(b?.date));
    return (await withUrls(rows))[0] ?? null;
  },
  // 사진 한 장 + 글. photo: data URL(새 사진) · remove_photo: 사진 빼기. 사진을 바꾸면 예전 파일은 지운다.
  async "diary.save"(b) {
    const date = day(b?.date);
    const body = cut(b?.body, 5000, "기록") ?? "";
    const [old] = await sql`select photo_path from public.day_diary where date = ${date}`;
    let path: string | null = old?.photo_path ?? null;
    if (typeof b?.photo === "string" && b.photo) {
      const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(b.photo);
      if (!m) throw new HttpError(400, "사진 형식이 올바르지 않아요");
      const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
      if (bytes.length > 6_000_000) throw new HttpError(400, "사진이 너무 커요");
      const np = `diary/${date}-${Date.now()}.${m[2] === "jpeg" ? "jpg" : m[2]}`;
      const up = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${np}`, { method: "POST", headers: { ...auth, "content-type": m[1] }, body: bytes });
      if (!up.ok) throw new HttpError(502, `사진을 저장하지 못했어요(${up.status})`);
      if (path) await removeFile(path);
      path = np;
    } else if (b?.remove_photo && path) { await removeFile(path); path = null; }
    if (!body && !path) { await sql`delete from public.day_diary where date = ${date}`; return null; }
    await sql`insert into public.day_diary(date, body, photo_path, updated_at) values (${date}, ${body}, ${path}, now())
      on conflict (date) do update set body = excluded.body, photo_path = excluded.photo_path, updated_at = now()`;
    return (await withUrls(await dayRows(date)))[0];
  },
  // 쌓인 기록(최근부터). before: 이 날짜 앞의 것만, 한 번에 20일씩
  async "diary.list"(b) {
    const before = b?.before ? day(b.before) : "9999-12-31";
    const rows = await sql`select to_char(date, 'YYYY-MM-DD') as date, body, photo_path, updated_at from public.day_diary where date < ${before} order by date desc limit 21`;
    const [{ n }] = await sql`select count(*)::int as n from public.day_diary`;
    return { items: await withUrls(rows.slice(0, 20)), more: rows.length > 20, total: n };
  },
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  try {
    if (request.method !== "POST") throw new HttpError(405, "POST만 받아요");
    if (await roleOf(request.headers.get("x-access-key")) !== "parent") throw new HttpError(401, "부모 화면에서만 쓸 수 있어요");
    const body = await request.json().catch(() => ({}));
    const fn = ops[body.op];
    if (!fn) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await fn(body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
