// 시윤랩(Siyun Lab) 서버 함수. 루틴 앱의 api 함수와 따로 돌고, DB의 lab 스키마만 읽고 쓴다.
// 역할: lab_child(시윤랩 전용 아이 키, lab.keys) / parent(루틴 앱 부모 키, public.access_keys 읽기만)
import postgres from "postgres";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 3, idle_timeout: 20 });
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim());

class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
type Role = "lab_child" | "parent";
type Tx = postgres.TransactionSql;
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function roleOf(key: string | null): Promise<Role | null> {
  if (!key || key.length < 16 || key.length > 128) return null;
  const h = await sha256(key);
  const c = await sql`select 1 from lab.keys where key_hash = ${h} and role = 'lab_child' and revoked_at is null`;
  if (c.length) return "lab_child";
  const p = await sql`select 1 from public.access_keys where key_hash = ${h} and role = 'parent' and revoked_at is null and (expires_at is null or expires_at > now())`;
  return p.length ? "parent" : null;
}

// ---------- 입력 정리 ----------
const str = (v: unknown, max = 2000) => { if (v == null) return null; const s = String(v).trim(); if (!s) return null; if (s.length > max) throw new HttpError(400, `글이 너무 길어(최대 ${max}자)`); return s; };
const int = (v: unknown, lo: number, hi: number) => { if (v == null || v === "") return null; const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw new HttpError(400, `${lo}~${hi} 사이 숫자로 적어 줘`); return n; };
const uuid = (v: unknown, name = "id") => { const s = String(v ?? ""); if (!/^[0-9a-f-]{36}$/i.test(s)) throw new HttpError(400, `${name}가 올바르지 않아요`); return s; };
const oneOf = <T extends string>(v: unknown, list: readonly T[], name: string): T => { if (!list.includes(v as T)) throw new HttpError(400, `${name} 값이 올바르지 않아요`); return v as T; };
const today = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

const ACTIVE = ["approval", "on_hold", "planning", "execution", "checkpoint", "finalization", "reflection"];
const NEED_KEYS = ["purchase", "outside", "online", "personal_info", "danger"] as const;
const CHECK_KEYS = ["topic", "safety", "cost", "materials", "outside", "online", "privacy"] as const;
// 제출 전에 꼭 있어야 하는 칸(나머지는 비어도 제출 가능, 규칙 코치가 질문으로 안내)
const REQUIRED: [string, string][] = [["title", "프로젝트 제목"], ["why", "시작한 이유"], ["key_question", "핵심 질문"], ["activities", "직접 해보고 싶은 활동"], ["done_criteria", "최종 완성 기준"], ["est_days", "예상 기간"]];

async function latestProposal(tx: Tx | typeof sql, projectId: string) {
  const r = await tx`select * from lab.proposals where project_id = ${projectId} order by version desc limit 1`;
  return r[0] ?? null;
}
async function projectFull(tx: Tx | typeof sql, id: string, forParent: boolean) {
  const p = (await tx`select p.*, c.name as category from lab.projects p left join lab.categories c on c.id = p.category_id where p.id = ${id}`)[0];
  if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어요");
  const proposals = await tx`select * from lab.proposals where project_id = ${id} order by version desc`;
  const approvals = await tx`select id, proposal_id, decision, checks, comment, created_at from lab.approvals where project_id = ${id} order by created_at desc`;
  const history = await tx`select from_status, to_status, actor, note, created_at from lab.status_history where project_id = ${id} order by id`;
  const out: Any = { project: p, proposals, approvals, history };
  if (forParent) out.notes = await tx`select id, body, created_at from lab.parent_notes where project_id = ${id} order by created_at desc`;
  return out;
}

// ---------- 아이(시윤랩) ----------
const child: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async home(tx) {
    const projects = await tx`select p.id, p.title, p.status, p.updated_at, c.name as category,
        (select decision from lab.approvals a where a.project_id = p.id order by created_at desc limit 1) as last_decision,
        (select comment from lab.approvals a where a.project_id = p.id order by created_at desc limit 1) as last_comment
      from lab.projects p left join lab.categories c on c.id = p.category_id
      where p.status not in ('done','stopped','rejected') order by p.updated_at desc`;
    const ideas = await tx`select count(*)::int as n from lab.ideas where status in ('kept','developing')`;
    const counts = await tx`select status, count(*)::int as n from lab.projects group by status`;
    return { projects, ideas: ideas[0].n, counts, active: projects.filter((p: Any) => ACTIVE.includes(p.status)).length, limit: 2 };
  },
  async categories(tx) { return await tx`select id, name, builtin from lab.categories order by sort, id`; },
  async "category.add"(tx, a) {
    const name = str(a.name, 30); if (!name) throw new HttpError(400, "분야 이름을 적어 줘");
    const r = await tx`insert into lab.categories (name, author) values (${name}, 'child') on conflict (name) do update set name = excluded.name returning id, name`;
    return r[0];
  },
  async "idea.list"(tx) {
    return await tx`select i.*, c.name as category from lab.ideas i left join lab.categories c on c.id = i.category_id order by (i.status in ('kept','developing')) desc, i.created_at desc`;
  },
  async "idea.save"(tx, a) {
    const v = { title: str(a.title, 80), trigger_note: str(a.trigger_note), wonder: str(a.wonder), category_id: int(a.category_id, 1, 100000) };
    if (!v.title) throw new HttpError(400, "아이디어 제목을 적어 줘");
    if (a.id) {
      const r = await tx`update lab.ideas set ${tx(v)} where id = ${uuid(a.id)} and status <> 'converted' returning id`;
      if (!r.length) throw new HttpError(400, "프로젝트로 바꾼 아이디어는 고칠 수 없어");
      return r[0];
    }
    return (await tx`insert into lab.ideas ${tx(v)} returning id`)[0];
  },
  async "idea.status"(tx, a) {
    const s = oneOf(a.status, ["kept", "developing", "on_hold"] as const, "상태");
    const r = await tx`update lab.ideas set status = ${s} where id = ${uuid(a.id)} and status <> 'converted' returning id`;
    if (!r.length) throw new HttpError(400, "이 아이디어는 상태를 바꿀 수 없어");
    return r[0];
  },
  // 아이디어(또는 새 주제)에서 프로젝트 제안서 시작
  async "project.create"(tx, a) {
    let title = str(a.title, 80), category_id = int(a.category_id, 1, 100000), ideaId: string | null = null;
    if (a.idea_id) {
      ideaId = uuid(a.idea_id);
      const i = (await tx`select * from lab.ideas where id = ${ideaId}`)[0];
      if (!i) throw new HttpError(404, "아이디어를 찾을 수 없어");
      if (i.status === "converted") throw new HttpError(400, "이미 프로젝트로 바꾼 아이디어야");
      title = title ?? i.title; category_id = category_id ?? i.category_id;
    }
    if (!title) throw new HttpError(400, "프로젝트 제목을 적어 줘");
    const p = (await tx`insert into lab.projects (idea_id, title, category_id, interest, want_start)
      values (${ideaId}, ${title}, ${category_id}, ${int(a.interest, 1, 5)}, ${int(a.want_start, 1, 5)}) returning id`)[0];
    await tx`insert into lab.proposals (project_id, version, title) values (${p.id}, 1, ${title})`;
    if (ideaId) await tx`update lab.ideas set status = 'converted', project_id = ${p.id} where id = ${ideaId}`;
    return p;
  },
  async "project.list"(tx) {
    return await tx`select p.id, p.title, p.status, p.created_at, p.updated_at, p.started_at, p.completed_at, c.name as category
      from lab.projects p left join lab.categories c on c.id = p.category_id order by p.updated_at desc`;
  },
  async "project.get"(tx, a) { return await projectFull(tx, uuid(a.id), false); },
  // 제안서 저장: 제출 전 버전은 덮어쓰고, 제출한 버전 뒤(수정 요청)면 새 버전을 만든다
  async "proposal.save"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
    if (p.status !== "proposal") throw new HttpError(400, "지금은 제안서를 고칠 수 없는 단계야");
    const f = a.fields ?? {};
    const needs: Record<string, boolean> = {};
    for (const k of NEED_KEYS) if (f.needs && k in f.needs) needs[k] = !!f.needs[k];
    const v = {
      title: str(f.title, 80) ?? "제목 없음", why: str(f.why), problem: str(f.problem), key_question: str(f.key_question),
      expected_result: str(f.expected_result), activities: str(f.activities), resources: str(f.resources), materials: str(f.materials),
      est_cost: int(f.est_cost, 0, 10_000_000), est_days: int(f.est_days, 1, 365), done_criteria: str(f.done_criteria),
      needs, pre_difficulty: int(f.pre_difficulty, 1, 5), pre_likelihood: int(f.pre_likelihood, 1, 5),
    };
    const last = await latestProposal(tx, pid);
    if (last && !last.submitted_at) await tx`update lab.proposals set ${tx(v as Any)} where id = ${last.id}`;
    else await tx`insert into lab.proposals ${tx({ ...v, project_id: pid, version: (last?.version ?? 0) + 1 } as Any)}`;
    await tx`update lab.projects set title = ${v.title} where id = ${pid}`;
    return { ok: true };
  },
  async "proposal.submit"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const last = await latestProposal(tx, pid);
    if (!last || last.submitted_at) throw new HttpError(400, "낼 제안서가 없어. 먼저 저장해 줘");
    const missing = REQUIRED.filter(([k]) => last[k] == null || last[k] === "").map(([, l]) => l);
    if (missing.length) throw new HttpError(400, `아직 빈 칸이 있어: ${missing.join(", ")}`);
    await tx`update lab.proposals set submitted_at = now() where id = ${last.id}`;
    await tx`update lab.projects set status = 'approval' where id = ${pid}`;
    return { ok: true };
  },
  async "project.stop"(tx, a) {
    const id = uuid(a.id); const reason = str(a.reason, 500);
    if (!reason) throw new HttpError(400, "멈추는 이유를 한 줄 적어 줘");
    await tx`select set_config('lab.note', ${reason}, true)`;
    const r = await tx`update lab.projects set status = 'stopped', stopped_reason = ${reason} where id = ${id} returning id`;
    if (!r.length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
    return r[0];
  },
};

// ---------- 부모(루틴 앱 부모 화면의 시윤랩 탭) ----------
const parent: Record<string, (tx: Tx, a: Any) => Promise<unknown>> = {
  async dashboard(tx) {
    const counts = await tx`select status, count(*)::int as n from lab.projects group by status`;
    const ideas = await tx`select count(*)::int as n from lab.ideas`;
    const recent = await tx`select h.created_at, h.from_status, h.to_status, h.actor, p.title, p.id as project_id
      from lab.status_history h join lab.projects p on p.id = h.project_id order by h.id desc limit 10`;
    return { counts, ideas: ideas[0].n, recent };
  },
  async projects(tx, a) {
    const st = a.status ? oneOf(a.status, ["proposal", "approval", "on_hold", "rejected", "planning", "execution", "checkpoint", "finalization", "reflection", "done", "stopped"] as const, "상태") : null;
    return await tx`select p.id, p.title, p.status, p.created_at, p.updated_at, p.started_at, c.name as category,
        (select submitted_at from lab.proposals s where s.project_id = p.id order by version desc limit 1) as submitted_at
      from lab.projects p left join lab.categories c on c.id = p.category_id
      where ${st ? tx`p.status = ${st}` : tx`true`} order by p.updated_at desc`;
  },
  async project(tx, a) { return await projectFull(tx, uuid(a.id), true); },
  async ideas(tx) { return await tx`select i.*, c.name as category from lab.ideas i left join lab.categories c on c.id = i.category_id order by i.created_at desc`; },
  // 승인·수정 요청·반려·보류
  async decide(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const decision = oneOf(a.decision, ["approved", "revise", "rejected", "hold"] as const, "결정");
    const comment = str(a.comment, 1000);
    if (decision !== "approved" && !comment) throw new HttpError(400, "수정 요청·반려·보류는 이유를 적어 주세요");
    const checks: Record<string, string> = {};
    for (const k of CHECK_KEYS) checks[k] = oneOf(a.checks?.[k] ?? "na", ["ok", "concern", "na"] as const, "확인 항목");
    if (decision === "approved" && Object.values(checks).includes("concern")) throw new HttpError(400, "걱정 항목이 있으면 승인 대신 수정 요청이나 보류를 골라 주세요");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p || !["approval", "on_hold"].includes(p.status)) throw new HttpError(400, "승인 대기 중인 프로젝트가 아니에요");
    const last = (await tx`select id from lab.proposals where project_id = ${pid} and submitted_at is not null order by version desc limit 1`)[0];
    if (!last) throw new HttpError(400, "제출된 제안서가 없어요");
    await tx`insert into lab.approvals (project_id, proposal_id, decision, checks, comment) values (${pid}, ${last.id}, ${decision}, ${tx.json(checks)}, ${comment})`;
    const to = { approved: "planning", revise: "proposal", rejected: "rejected", hold: "on_hold" }[decision];
    if (to !== p.status) { await tx`select set_config('lab.note', ${comment ?? ""}, true)`; await tx`update lab.projects set status = ${to} where id = ${pid}`; }
    return { ok: true, status: to };
  },
  async "note.add"(tx, a) {
    const body = str(a.body, 2000); if (!body) throw new HttpError(400, "메모 내용을 적어 주세요");
    return (await tx`insert into lab.parent_notes (project_id, body) values (${a.project_id ? uuid(a.project_id) : null}, ${body}) returning id`)[0];
  },
};

const ROUTES: Record<Role, Record<string, (tx: Tx, a: Any) => Promise<unknown>>> = { lab_child: child, parent };

function cors(origin: string | null) {
  const allow = ALLOWED_ORIGINS.includes("*") ? "*" : (origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  return { "Access-Control-Allow-Origin": allow, "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
}

Deno.serve(async (request) => {
  const headers = { ...cors(request.headers.get("origin")), "content-type": "application/json; charset=utf-8" };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    if (op === "whoami") return new Response(JSON.stringify({ role }), { headers });
    const fn = Object.hasOwn(ROUTES[role], op) ? ROUTES[role][op] : null;
    if (!fn) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    const actor = role === "parent" ? "parent" : "child";
    const data = await sql.begin(async (tx) => {
      await tx`select set_config('lab.actor', ${actor}, true)`;
      return await fn(tx, body.args ?? {});
    });
    return new Response(JSON.stringify({ data, today: today() }), { headers });
  } catch (e) {
    let status = e instanceof HttpError ? e.status : 500;
    let msg = e instanceof Error ? e.message : String(e);
    const pg = e as { code?: string };
    if (pg?.code === "P0001") status = 400; // DB 규칙(트리거)이 막은 경우: 메시지를 그대로 보여 준다
    else if (pg?.code === "23505") { status = 400; msg = "이미 있는 이름이에요"; }
    else if (status === 500) { console.error(e); msg = "서버 오류가 났어요. 잠시 뒤 다시 해 주세요"; }
    return new Response(JSON.stringify({ error: msg }), { status, headers });
  }
});
