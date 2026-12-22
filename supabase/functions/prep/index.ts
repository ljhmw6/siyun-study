// 준비물 미리 알림 작은 함수(12/22 지향: "시윤이가 스스로 확인하고 나한테 이야기할 수 있게 수업 3일 전부터 준비물 목록으로").
// 과학 학습 자료(science_lessons.sections) 안에 머리칸이 '준비물'인 표가 있으면 그 수업 3일 전부터 끝낼 때까지 보여 준다.
// 시윤이가 챙긴 표시는 prep_marks에 저장해 부모 화면(오늘)에서도 본다.
// 12/22 지향: 부모 화면은 일주일 전부터(준비해 주려고), 아이 화면은 3일 전부터 보여 준다.
// 3일째 실험은 일요일까지 할 수 있어서 수업 날이 지나도 이틀은 남겨 둔다. 준비물을 따로 등록할 필요가 없다.
import postgres from "postgres";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const r = await sql`select role from public.access_keys where key_hash = ${await sha256(key)} and revoked_at is null and (expires_at is null or expires_at > now()) limit 1`;
  return r.length ? r[0].role as string : null;
}

const ops: Record<string, (a: any, role: string) => Promise<unknown>> = {
  async "prep.list"() {
    const rows = await sql`
      with t as (select (now() at time zone 'Asia/Seoul')::date as d),
      x as (
        select s.id, s.date, a.unit_id, (
          select (q.data->>'day')::int from public.questions q
          where q.id = any(a.question_ids) and coalesce(q.data->>'role', '') <> 'opener' and q.data->>'day' ~ '^[0-9]+$'
          group by 1 order by count(*) desc limit 1) as day
        from public.schedule_items s join public.assignments a on a.id = s.assignment_id, t
        where s.subject = 'science' and s.status not in ('done', 'skipped') and s.date between t.d - 2 and t.d + 7)
      select x.id, x.date::text as date, x.date - t.d as days_left, l.title, u.title as unit, l.sections, coalesce(m.have, '{}') as have, m.told_at
      from x join public.science_lessons l on l.unit_id = x.unit_id and l.day = x.day and l.review_status = 'approved'
        left join public.units u on u.id = x.unit_id
        left join public.prep_marks m on m.schedule_item_id = x.id, t
      order by x.date`;
    return (rows as any[]).map(({ sections, ...r }) => ({
      ...r,
      items: (sections ?? []).flatMap((s: any) => s.blocks ?? [])
        .filter((b: any) => b.t === "table" && b.head?.[0] === "준비물")
        .flatMap((b: any) => b.rows ?? []).map((c: string[]) => ({ name: c[0], hint: c[1] || null })),
    })).filter((r) => r.items.length);
  },
  // 아이 화면에서만: 챙긴 것 표시·부모님께 말했어
  async "prep.mark"(a, role) {
    if (role !== "child") throw new HttpError(403, "아이 화면에서만 표시할 수 있어요");
    const id = String(a.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new HttpError(400, "일정이 올바르지 않아요");
    const have = Array.isArray(a.have) ? a.have.map(String).slice(0, 30) : [];
    const told = a.told === true;
    const ok = await sql`select 1 from public.schedule_items where id = ${id} and subject = 'science'`;
    if (!ok.length) throw new HttpError(404, "일정을 찾을 수 없어요");
    await sql`insert into public.prep_marks (schedule_item_id, have, told_at) values (${id}, ${have}, ${told ? new Date() : null})
      on conflict (schedule_item_id) do update set have = excluded.have, told_at = case when ${told} then coalesce(prep_marks.told_at, now()) else null end, updated_at = now()`;
    return { ok: true };
  },
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (role !== "child" && role !== "parent") throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (!Object.hasOwn(ops, op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await ops[op](body.args ?? {}, role) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
