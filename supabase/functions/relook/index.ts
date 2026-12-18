// 끝낸 학습 다시 보기 작은 함수(12/18 지향: "과학이나 정보 다 마무리된 거라도 학습 자료 다시 볼 수 있으면").
// 영어 문법: 오답 카드에서 그 주제 학습을 다시 본다(relook.grammar_for).
// 과학: 시윤이가 한 번이라도 읽은(science_lesson_reads) 승인된 학습만 목록·본문을 준다. 정보 과목이 생기면 여기에 함께 넣는다.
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
