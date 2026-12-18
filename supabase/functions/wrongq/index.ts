// 오답 다시 풀기 보조 작은 함수(12/12, 12/19 지난 답 wrongq.tries 추가). 부모 채점을 기다리는 제출이 있는 오답 id를 알려 준다.
// 누적 복습은 내도 상태가 'reviewing' 그대로라, 아이 화면이 이걸 보고 '부모님이 확인하는 중'으로 옮긴다(다시 내지 않게).
// api 함수를 다시 배포하면 wrong.list의 review_pending으로도 같은 값이 온다.
import postgres from "postgres";
import { createClient } from "npm:@supabase/supabase-js@2";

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

// 사진 주소(1시간)는 스토리지 API로 만든다
const storage = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } }).storage;
async function signPaths(paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const r = await storage.from("photos").createSignedUrls(paths, 3600);
  return new Map((r.data ?? []).filter((x) => x.signedUrl && x.path).map((x) => [x.path as string, x.signedUrl as string]));
}

const ops: Record<string, (b?: any) => Promise<unknown>> = {
  // 12/19 지향: 오답을 다시 풀 때 바로 전에 어떻게 냈는지 보이게. 남은 오답마다 처음 답과 다시 낸 답(재도전·보충·복습)을 시간 순으로 준다.
  // 정답·해설은 주지 않는다(아이 화면). 사진은 그 문제에 붙은 것만.
  async "wrongq.tries"() {
    const rows = await sql`
      with w as (select id, question_id, first_answer_id from public.wrong_items where status <> 'retained' and (status <> 'resolved' or next_review_date <= (now() at time zone 'Asia/Seoul')::date))
      select w.id as wrong_id, 'first' as kind, aa.attempt_id, aa.question_id, aa.answer, aa.final_correct, aa.needs_review, aa.created_at as at, a.mode
        from w join public.attempt_answers aa on aa.id = w.first_answer_id join public.attempts a on a.id = aa.attempt_id
      union all
      select w.id, a.kind, aa.attempt_id, aa.question_id, aa.answer, aa.final_correct, aa.needs_review, aa.created_at, a.mode
        from w join public.attempts a on a.wrong_item_id = w.id join public.attempt_answers aa on aa.attempt_id = a.id
      order by at`;
    const att = [...new Set(rows.map((r) => r.attempt_id as string))];
    const ph = att.length ? await sql`select attempt_id, question_id, storage_path from public.attempt_photos where attempt_id = any(${att}::uuid[]) order by created_at` : [];
    // 처음 풀이(과제 전체 사진)는 그 문제 사진만, 오답 다시 풀기 사진은 그 시도 것 모두
    const pick = (r: any) => ph.filter((p) => p.attempt_id === r.attempt_id && (r.kind !== "first" || p.question_id === r.question_id)).map((p) => p.storage_path as string);
    const urls = await signPaths([...new Set(rows.flatMap(pick))]);
    return rows.map((r) => ({
      wrong_id: r.wrong_id, kind: r.kind, question_id: r.question_id, answer: r.answer, at: r.at, mode: r.mode,
      correct: r.final_correct, pending: r.final_correct === null && !!r.needs_review,
      photos: pick(r).map((p) => urls.get(p)).filter(Boolean),
    }));
  },

  // 12/19 지향: 보완하기(맞았지만 더 채울 답)에도 내가 처음 쓴 답이 보이게. 남은 보완마다 처음 답·사진·지난번 보완 글을 준다.
  async "wrongq.polish_answers"() {
    const rows = await sql`select p.id, p.question_id, p.child_text, aa.attempt_id, aa.answer, a.mode, aa.created_at as at
      from public.polish_items p join public.attempt_answers aa on aa.id = p.attempt_answer_id join public.attempts a on a.id = aa.attempt_id
      where p.status in ('open', 'submitted')`;
    const att = [...new Set(rows.map((r) => r.attempt_id as string))];
    const ph = att.length ? await sql`select attempt_id, question_id, storage_path from public.attempt_photos where attempt_id = any(${att}::uuid[]) order by created_at` : [];
    const pick = (r: any) => ph.filter((p) => p.attempt_id === r.attempt_id && p.question_id === r.question_id).map((p) => p.storage_path as string);
    const urls = await signPaths([...new Set(rows.flatMap(pick))]);
    return rows.map((r) => ({ id: r.id, answer: r.answer, mode: r.mode, at: r.at, child_text: r.child_text, photos: pick(r).map((p) => urls.get(p)).filter(Boolean) }));
  },

  // 12/19 지향: 부모 오답 탭에서 보낸 한마디는 오답에 붙어서, 해결로 표시하면 아이 화면 어디에도 안 보였다.
  // 12/19부터 해결된(또는 복습 단계) 오답에 온, 아직 안 본 한마디를 '피드백 확인' 탭에 준다. 남은 오답 것은 오답 카드에 이미 보인다.
  async "wrongq.feedback"() {
    const rows = await sql`
      select f.id, f.body, f.created_at, w.id as wrong_id, w.status, q.id as qid, q.subject, q.qtype, q.prompt, q.choices, q.data
        from public.feedbacks f join public.wrong_items w on w.id = f.wrong_item_id join public.questions q on q.id = w.question_id
       where f.visible_to_child and f.seen_at is null and w.status in ('resolved', 'reviewing', 'retained')
         and f.created_at >= greatest(now() - interval '14 days', '2026-12-19 00:00+09'::timestamptz) -- 그 전에 쌓인 옛 한마디는 한꺼번에 몰려오지 않게 뺌
       order by f.created_at desc limit 30`;
    const tb = rows.map((r) => r.data?.image).filter((x) => x && !String(x).startsWith("/"));
    const signed = new Map<string, string>();
    if (tb.length) {
      const r = await storage.from("textbook").createSignedUrls([...new Set(tb as string[])], 7200);
      for (const x of r.data ?? []) if (x.path && x.signedUrl) signed.set(x.path, x.signedUrl);
    }
    return rows.map((r) => {
      const img = r.data?.image ? (String(r.data.image).startsWith("/") ? r.data.image : signed.get(r.data.image) ?? null) : null;
      return { id: r.id, body: r.body, created_at: r.created_at, wrong_id: r.wrong_id,
        question: { id: r.qid, subject: r.subject, qtype: r.qtype, prompt: r.prompt, choices: r.choices, image_url: img } };
    });
  },
  // 아이가 '확인했어'를 누르면 목록에서 빠짐(오답에 붙은 한마디만)
  async "wrongq.feedback_seen"(b?: any) {
    const id = String(b?.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new HttpError(400, "id가 필요해요");
    await sql`update public.feedbacks set seen_at = now() where id = ${id}::uuid and wrong_item_id is not null and seen_at is null`;
    return { ok: true };
  },

  async "wrongq.pending"() {
    const r = await sql`select distinct wrong_item_id from public.attempts where wrong_item_id is not null and status = 'submitted'`;
    return r.map((x) => x.wrong_item_id as string);
  },
  // 12/13 지향: 누적 복습은 하루 5개까지(처음 틀린 오답은 세지 않음). 오늘 시작한 복습 문제 id와 한도를 알려 준다.
  // api/domain.ts reviewDailyMax·reviewTouchedToday와 같은 기준. DB 트리거 attempts_review_daily_cap이 한 번 더 막는다.
  async "wrongq.today"() {
    const cfg = await sql`select value from public.app_settings where key = 'wrong_review_daily_max'`;
    const n = Number(cfg[0]?.value?.n);
    const r = await sql`select distinct wrong_item_id from public.attempts where kind = 'review' and wrong_item_id is not null and created_at >= (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')`;
    // 12/14 지향: wrong_review_enabled {on:false}면 누적 복습(kind review)을 쉰다(on: false). 처음 틀린 오답 다시 풀기는 그대로
    const sw = await sql`select value from public.app_settings where key = 'wrong_review_enabled'`;
    return { max: Number.isFinite(n) && n > 0 ? n : 5, used: r.map((x) => x.wrong_item_id as string), on: sw[0]?.value?.on !== false };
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
