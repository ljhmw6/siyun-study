// 끝낸 학습 다시 보기 작은 함수(12/18 지향: "과학이나 정보 다 마무리된 거라도 학습 자료 다시 볼 수 있으면").
// 영어 문법: 오답 카드에서 그 주제 학습을 다시 본다(relook.grammar_for).
// 과학: 시윤이가 한 번이라도 읽은(science_lesson_reads) 승인된 학습만 목록·본문을 준다.
// 수학(12/19): 한 문제라도 낸 단원의 대표 개념 그림(마스터 문제 data.concepts) 모아 보기.
// 내 기록(12/19): 정한 행동 실천을 주별로 바르게 세기 + 끝난 과목을 뺀 최근 돌아보기(api mystats를 다시 배포하지 않으려고 여기서 준다).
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

const ops: Record<string, (b: any) => Promise<unknown>> = {
  // 읽은 과학 학습 목록(처음 읽은 순)
  async "relook.science"() {
    return await sql`select l.id, l.day, l.title, u.code, u.title as unit, min(r.read_at) as read_at
      from public.science_lessons l join public.science_lesson_reads r on r.lesson_id = l.id left join public.units u on u.id = l.unit_id
      where l.review_status = 'approved' group by l.id, u.code, u.title order by min(r.read_at)`;
  },
  // 학습 하나(읽은 적 있는 것만)
  async "relook.science_lesson"(b) {
    const id = String(b.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new HttpError(400, "id가 필요해");
    const r = await sql`select l.id, l.day, l.title, l.minutes, l.source_ref, l.sections, l.summary from public.science_lessons l
      where l.id = ${id} and l.review_status = 'approved' and exists (select 1 from public.science_lesson_reads r where r.lesson_id = l.id) limit 1`;
    return r[0] ?? null;
  },
  // 12/19 지향: 영어 오답(문법·영작)을 다시 풀 때 그 문제가 나온 문법 주제의 학습(만화·개념·예문)을 다시 본다.
  // 문제와 같은 단원(unit)의 승인된 문법 주제만, 시윤이가 시작한 적 있는 것만 준다.
  async "relook.grammar_for"(b) {
    const qid = String(b.question_id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(qid)) throw new HttpError(400, "question_id가 필요해");
    const r = await sql`select l.id, l.lesson_number, l.part_no, l.part_title, l.title, l.cartoon, l.cartoon_note, l.sections
      from public.questions q join public.grammar_lessons l on l.unit_id = q.unit_id
      where q.id = ${qid} and l.review_status = 'approved' and exists (select 1 from public.grammar_progress p where p.lesson_id = l.id) limit 1`;
    return r[0] ?? null;
  },
  // 수학: 한 문제라도 낸 단원 목록(진도 순)과 대표 개념 수
  async "relook.math"() {
    return await sql`select u.id, u.code, u.title, u.seq, (select count(distinct x->>'src') from public.questions q2, jsonb_array_elements(q2.data->'concepts') x where q2.unit_id = u.id) as n
      from public.units u where u.subject = 'math'
        and exists (select 1 from public.questions q where q.unit_id = u.id and q.data ? 'concepts')
        and exists (select 1 from public.attempt_answers aa join public.questions q on q.id = aa.question_id where q.unit_id = u.id)
      order by u.seq`;
  },
  // 수학 단원 하나의 대표 개념 그림(대표 번호 순, 낸 적 있는 단원만)
  async "relook.math_unit"(b) {
    const id = String(b.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new HttpError(400, "id가 필요해");
    const u = await sql`select u.id, u.title from public.units u where u.id = ${id} and u.subject = 'math'
      and exists (select 1 from public.attempt_answers aa join public.questions q on q.id = aa.question_id where q.unit_id = u.id) limit 1`;
    if (!u.length) return null;
    const cs = await sql`select distinct x->>'src' as src, x->>'label' as label from public.questions q, jsonb_array_elements(q.data->'concepts') x where q.unit_id = ${id}`;
    const num = (l: string) => Number((l.match(/대표\s*(\d+)/) ?? [])[1] ?? 99);
    return { ...u[0], concepts: (cs as any[]).sort((a, b) => num(a.label) - num(b.label) || a.label.localeCompare(b.label)) };
  },
  // 내 기록 보조: 정한 행동 실천(그 주에 확인한 것만) + 최근 돌아보기(끝난 과목 빼고 15개)
  async "relook.mine"() {
    const f = await sql`with t as (select (now() at time zone 'Asia/Seoul')::date as d), w as (select date_trunc('week', d)::date as mon from t)
      select count(*) filter (where (checked_at at time zone 'Asia/Seoul')::date >= w.mon) as this_week,
             count(*) filter (where (checked_at at time zone 'Asia/Seoul')::date >= w.mon - 7 and (checked_at at time zone 'Asia/Seoul')::date < w.mon) as last_week
      from public.action_plans, w where followed = true and checked_at is not null group by w.mon`;
    const recent = await sql`select subject, why_diff, next_action, est_correct, actual_correct, total, est_minutes, actual_minutes, followed, created_at
      from public.action_plans where (est_correct is not null or est_minutes is not null) and subject not in ('social','society','vocab','writing','english')
      order by created_at desc limit 15`;
    return { followed: { this_week: Number(f[0]?.this_week ?? 0), last_week: Number(f[0]?.last_week ?? 0) }, recent };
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
    return new Response(JSON.stringify({ data: await ops[op](body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
