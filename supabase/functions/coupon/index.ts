// 이용권(쿠폰) 작은 함수. 코인과 상관없는 보상: 시윤랩 프로젝트를 끝내면 부모가 최종 승인해서 "게임 또는 애니 1시간 이용권"을 발급한다.
// 아이(공부방 /c)는 보상 탭에서 보고 "쓸래" → 부모가 오늘 탭에서 승인하면 사용 완료. api·lab 함수는 건드리지 않는다.
// 역할: parent·child(public.access_keys), lab_child(lab.keys, 보기만)
import postgres from "postgres";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Tx = postgres.TransactionSql;

export const LAB_COUPON = "게임 또는 애니 1시간 이용권";
const COLS = "id, name, source, ref, ref_title, note, status, issued_at, requested_at, used_at";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const h = await sha256(key);
  const r = await sql`select role from public.access_keys where key_hash = ${h} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  if (r.length) return r[0].role as string;
  const c = await sql`select 1 from lab.keys where key_hash = ${h} and role = 'lab_child' and revoked_at is null`;
  return c.length ? "lab_child" : null;
}
const uuid = (v: unknown, name = "id") => { const s = String(v ?? ""); if (!/^[0-9a-f-]{36}$/i.test(s)) throw new HttpError(400, `${name}가 올바르지 않아요`); return s; };
const text = (v: unknown, max: number) => { const s = v == null ? "" : String(v).trim(); return s ? s.slice(0, max) : null; };

const list = (tx: Tx) => tx.unsafe(`select ${COLS} from public.coupons order by issued_at desc limit 50`);

const child: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async "coupon.list"(tx) { return await list(tx); },
  async "coupon.use"(tx, a) {
    const r = await tx`update public.coupons set status = 'requested', requested_at = now() where id = ${uuid(a.id)} and status = 'issued' returning id`;
    if (!r.length) throw new HttpError(400, "지금은 쓸 수 없는 이용권이야");
    return { ok: true };
  },
};

const parent: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async "coupon.list"(tx) {
    const coupons = await list(tx);
    // 끝낸 프로젝트 중 아직 이용권을 안 준 것(부모가 최종 승인해야 발급)
    const waiting = await tx`select p.id, p.title, p.completed_at from lab.projects p
      where p.status = 'done' and not exists (select 1 from public.coupons c where c.source = 'lab' and c.ref = p.id)
      order by p.completed_at desc nulls last`;
    return { coupons, waiting, name: LAB_COUPON };
  },
  async "coupon.issue"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select id, title, status from lab.projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어요");
    if (p.status !== "done") throw new HttpError(400, "완료한 프로젝트에만 이용권을 줄 수 있어요");
    const r = await tx`insert into public.coupons (name, source, ref, ref_title, note) values (${text(a.name, 100) ?? LAB_COUPON}, 'lab', ${pid}, ${p.title}, ${text(a.note, 300)})
      on conflict (source, ref) do nothing returning id`;
    if (!r.length) throw new HttpError(409, "이 프로젝트 이용권은 이미 발급했어요");
    return r[0];
  },
  async "coupon.decide"(tx, a) {
    const id = uuid(a.id);
    const approve = a.action === "approve";
    const r = approve
      ? await tx`update public.coupons set status = 'used', used_at = now() where id = ${id} and status = 'requested' returning id`
      : await tx`update public.coupons set status = 'issued', requested_at = null where id = ${id} and status = 'requested' returning id`;
    if (!r.length) throw new HttpError(400, "사용 신청 중인 이용권이 아니에요");
    return { ok: true };
  },
};

const ROUTES: Record<string, Record<string, (tx: Tx, a: Any) => Promise<unknown>>> = {
  parent, child, lab_child: { "coupon.list": child["coupon.list"] },
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role || !ROUTES[role]) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (!Object.hasOwn(ROUTES[role], op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    const data = await sql.begin((tx) => ROUTES[role][op](tx, body.args ?? {}));
    return new Response(JSON.stringify({ data }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
