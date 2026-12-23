// 코인 차감 작은 함수(지향 12/23). 시윤이가 잘못했을 때 부모가 개수와 이유를 적어 승인하면 코인을 뺀다.
// xp_events에 음수 줄(code 'parent_penalty', note=이유)을 넣으므로 쓸 수 있는 코인과 누적 코인이 함께 줄고,
// 쓸 수 있는 코인이 모자라면 마이너스가 된다. api 함수는 건드리지 않는다.
// 역할: parent(목록·빼기·취소), child(목록만: 보상 탭 "빠진 코인")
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

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const r = await sql`select role from public.access_keys where key_hash = ${await sha256(key)} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  return r.length ? (r[0].role as string) : null;
}
const seoulToday = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

// 최근 차감 목록 + 지금 코인(쓸 수 있는 코인·누적 코인)
async function list(tx: Tx) {
  const items = await tx`select id, date, -xp as amount, note as reason, created_at from public.xp_events
    where code = 'parent_penalty' order by created_at desc limit 30`;
  const [{ earned }] = await tx`select coalesce(sum(xp), 0)::int as earned from public.xp_events`;
  const [{ spent }] = await tx`select coalesce(sum(cost), 0)::int as spent from public.reward_claims where status <> 'rejected'`;
  return { items, earned, balance: earned - spent };
}

const child: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async "coin.penalties"(tx) { return await list(tx); },
};

const parent: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async "coin.penalties"(tx) { return await list(tx); },
  async "coin.penalize"(tx, a) {
    const amount = Math.round(Number(a.amount));
    if (!(amount >= 1 && amount <= 10000)) throw new HttpError(400, "뺄 코인을 1 이상 숫자로 적어 주세요");
    const reason = String(a.reason ?? "").trim().slice(0, 300);
    if (!reason) throw new HttpError(400, "이유를 적어 주세요");
    const r = await tx`insert into public.xp_events (date, code, xp, ref, note)
      values (${seoulToday()}, 'parent_penalty', ${-amount}, ${"penalty:" + crypto.randomUUID()}, ${reason}) returning id`;
    return { id: r[0].id, ...(await list(tx)) };
  },
  // 잘못 뺀 경우 되돌리기(차감 줄만 지운다)
  async "coin.penalty_cancel"(tx, a) {
    const id = String(a.id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new HttpError(400, "id가 올바르지 않아요");
    const r = await tx`delete from public.xp_events where id = ${id} and code = 'parent_penalty' returning id`;
    if (!r.length) throw new HttpError(404, "이미 없는 차감이에요");
    return await list(tx);
  },
};

const ROUTES: Record<string, Record<string, (tx: Tx, a: Any) => Promise<unknown>>> = { parent, child };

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
