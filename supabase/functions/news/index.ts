// 오늘의 어린이 신문(12/20 지향). 매일 밤 12시(서울) 예약 작업이 전날 소식으로 news_issues에 한 호를 넣는다
// (만드는 법: docs/어린이신문_지침.md). 아이는 승인된 호만 읽고 기사 하나를 골라 감상문을 쓴다(하루 한 편, 고쳐 쓰기 가능).
// 부모는 검토(승인·숨기기·기사 빼기), 감상문 보기, 한마디 남기기, 검토 모드 끄고 켜기를 한다.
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
const uuid = (x: unknown) => { const s = String(x ?? ""); if (!/^[0-9a-f-]{36}$/.test(s)) throw new HttpError(400, "id가 필요해요"); return s; };
const today = () => sql`(now() at time zone 'Asia/Seoul')::date`;

// 아이에게는 숨긴 기사·만든 쪽 메모를 빼고 준다
function forChild(i: any) {
  return { id: i.id, issue_date: i.issue_date, news_date: i.news_date, articles: (i.articles ?? []).filter((a: any) => !a.hidden) };
}
function resp(r: any) {
  return r ? { id: r.id, article_id: r.article_id, body: r.body, reply: r.reply, replied_at: r.replied_at, reply_seen: !!r.reply_seen_at, updated_at: r.updated_at } : null;
}

const child: Record<string, (b: any) => Promise<unknown>> = {
  // 오늘 읽을 호(오늘 것이 아직 승인 전이면 가장 최근 승인된 호) + 최근 14호 목록(썼는지 표시)
  async "news.today"(b) {
    const date = b?.date && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : null;
    const list = await sql`select i.id, i.issue_date::text as issue_date, jsonb_array_length(i.articles) as n, r.id as rid, (r.reply is not null and r.reply_seen_at is null) as new_reply
      from public.news_issues i left join public.news_responses r on r.issue_id = i.id
      where i.status = 'approved' and i.issue_date <= ${today()} order by i.issue_date desc limit 14`;
    const pick = date ? list.find((x) => x.issue_date === date) : list[0];
    if (!pick) return { issue: null, response: null, list: [] };
    const [i] = await sql`select id, issue_date::text as issue_date, news_date::text as news_date, articles from public.news_issues where id = ${pick.id}`;
    const [r] = await sql`select * from public.news_responses where issue_id = ${pick.id}`;
    return { issue: forChild(i), response: resp(r), list: list.map((x) => ({ id: x.id, issue_date: x.issue_date, written: !!x.rid, new_reply: x.new_reply })) };
  },
  async "news.write"(b) {
    const id = uuid(b?.issue_id);
    const body = String(b?.body ?? "").trim();
    const aid = String(b?.article_id ?? "");
    if (body.length < 10) throw new HttpError(400, "감상문을 조금 더 써 줘(10자 이상)");
    if (body.length > 2000) throw new HttpError(400, "너무 길어. 2000자 안으로 줄여 줘");
    const [i] = await sql`select articles from public.news_issues where id = ${id} and status = 'approved'`;
    if (!i) throw new HttpError(404, "신문을 찾을 수 없어");
    if (!(i.articles ?? []).some((a: any) => a.id === aid && !a.hidden)) throw new HttpError(400, "감상문 쓸 기사를 골라 줘");
    const [r] = await sql`insert into public.news_responses(issue_id, article_id, body) values (${id}, ${aid}, ${body})
      on conflict (issue_id) do update set article_id = excluded.article_id, body = excluded.body, updated_at = now() returning *`;
    // 12/20 지향: 감상문 내면 코인 3(호마다 한 번, 고쳐 써도 다시 안 줌). 규칙 xp_rules 'news_essay'(하루 한도 3)
    const coin = await sql`insert into public.xp_events (date, code, xp, ref)
      select ${today()}, code, xp, ${"news:" + id} from public.xp_rules where code = 'news_essay'
      on conflict (code, ref) do nothing returning xp`;
    return { ...resp(r), coins: coin.length ? [{ label: "신문 감상문", xp: coin[0].xp }] : [] };
  },
  async "news.reply_seen"(b) {
    await sql`update public.news_responses set reply_seen_at = now() where id = ${uuid(b?.id)} and reply is not null and reply_seen_at is null`;
    return { ok: true };
  },
};

const parent: Record<string, (b: any) => Promise<unknown>> = {
  // 최근 21호(모든 상태) + 감상문 + 검토 모드
  async "news.admin"() {
    const issues = await sql`select i.id, i.issue_date::text as issue_date, i.news_date::text as news_date, i.status, i.articles, i.note, i.created_at, r.id as rid, r.article_id as r_article, r.body as r_body, r.reply as r_reply, r.created_at as r_at, r.updated_at as r_upd
      from public.news_issues i left join public.news_responses r on r.issue_id = i.id order by i.issue_date desc limit 21`;
    const [s] = await sql`select value from public.app_settings where key = 'news'`;
    return {
      review: s?.value?.review !== false,
      today: (await sql`select ${today()}::text as d`)[0].d,
      issues: issues.map((i) => ({ id: i.id, issue_date: i.issue_date, news_date: i.news_date, status: i.status, articles: i.articles, note: i.note, created_at: i.created_at,
        response: i.rid ? { id: i.rid, article_id: i.r_article, body: i.r_body, reply: i.r_reply, created_at: i.r_at, updated_at: i.r_upd } : null })),
    };
  },
  async "news.status"(b) {
    const st = String(b?.status ?? "");
    if (!["approved", "hidden", "draft"].includes(st)) throw new HttpError(400, "상태가 올바르지 않아요");
    await sql`update public.news_issues set status = ${st}, approved_at = case when ${st} = 'approved' then now() else approved_at end where id = ${uuid(b?.id)}`;
    return { ok: true };
  },
  // 기사 하나 빼기/다시 넣기
  async "news.article"(b) {
    const id = uuid(b?.id);
    const aid = String(b?.article_id ?? "");
    const hidden = !!b?.hidden;
    const [i] = await sql`select articles from public.news_issues where id = ${id}`;
    if (!i) throw new HttpError(404, "신문을 찾을 수 없어요");
    const arts = (i.articles ?? []).map((a: any) => a.id === aid ? { ...a, hidden } : a);
    await sql`update public.news_issues set articles = ${sql.json(arts)} where id = ${id}`;
    return { ok: true };
  },
  async "news.reply"(b) {
    const reply = String(b?.reply ?? "").trim();
    if (!reply) throw new HttpError(400, "한마디를 써 주세요");
    await sql`update public.news_responses set reply = ${reply}, replied_at = now(), reply_seen_at = null where id = ${uuid(b?.id)}`;
    return { ok: true };
  },
  async "news.settings"(b) {
    const review = b?.review !== false;
    await sql`insert into public.app_settings(key, value) values ('news', ${sql.json({ review })}) on conflict (key) do update set value = excluded.value, updated_at = now()`;
    return { review };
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
    const table = role === "parent" ? (Object.hasOwn(parent, op) ? parent : null) : (Object.hasOwn(child, op) ? child : null);
    if (!table) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await table[op](body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: status === 500 ? "서버 오류가 났어요. 잠시 뒤 다시 해 주세요" : (e as Error).message }), { status, headers });
  }
});
