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
const date = (v: unknown, name = "날짜") => { if (v == null || v === "") return null; const s = String(v); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new HttpError(400, `${name}가 올바르지 않아`); return s; };
const bool = (v: unknown) => v == null || v === "" ? null : !!v;

// ---------- 비공개 저장소(lab-files): 서버만 올리고, 10분짜리 서명 주소로만 내보낸다 ----------
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BUCKET = "lab-files";
async function storagePut(path: string, bytes: Uint8Array, mime: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path}`, { method: "POST", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": mime, "x-upsert": "false" }, body: bytes });
  if (!r.ok) throw new HttpError(500, `파일을 올리지 못했어요(${r.status})`);
}
async function storageDel(path: string) {
  await fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) });
}
async function signAll(rows: Any[]) {
  const paths = rows.filter((r) => r.storage_path).map((r) => r.storage_path);
  if (!paths.length) return rows;
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}`, { method: "POST", headers: { authorization: `Bearer ${SB_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 600, paths }) });
  const j = r.ok ? await r.json() : [];
  const map = new Map<string, string>((j as Any[]).filter((x) => x.signedURL).map((x) => [x.path, `${SB_URL}/storage/v1${x.signedURL}`]));
  return rows.map((x) => ({ ...x, url: x.storage_path ? map.get(x.storage_path) ?? null : x.link }));
}
async function attachmentsFor(tx: Tx | typeof sql, kind: string, ids: string[]) {
  if (!ids.length) return [];
  return await signAll(await tx`select id, owner_kind, owner_id, storage_path, link, mime, caption, author, created_at from lab.attachments where owner_kind = ${kind} and owner_id = any(${ids}::uuid[]) order by created_at`);
}

const COMPETENCIES = ["initiative", "questioning", "planning", "execution", "persistence", "problem_solving", "evidence", "completion", "explanation", "reflection"] as const;
const ACTIVE = ["approval", "on_hold", "planning", "execution", "checkpoint", "finalization", "reflection"];
const NEED_KEYS = ["purchase", "outside", "online", "personal_info", "danger"] as const;
const CHECK_KEYS = ["topic", "safety", "cost", "materials", "outside", "online", "privacy"] as const;
// 제출 전에 꼭 있어야 하는 칸(나머지는 비어도 제출 가능, 규칙 코치가 질문으로 안내)
const RESULT_KINDS = ["report", "data", "build", "code", "game", "app", "slides", "video", "writing", "drawing", "design", "other"] as const;
const REFLECT_REQUIRED: [string, string][] = [["q1_wondered", "처음 궁금했던 것"], ["q2_found", "알아낸 것"], ["q3_diff", "예상과 다른 점"], ["q4_hardest", "가장 어려웠던 것"], ["q8_learned", "새로 배운 것"], ["next_behavior", "다음에 바꿀 행동"]];
// 포트폴리오: 끝낸 프로젝트 요약
async function portfolio(tx: Tx) {
  return await tx`select p.id, p.title, p.status, p.started_at, p.completed_at, c.name as category,
      (select count(*)::int from lab.activities a where a.project_id = p.id) as activities,
      (select coalesce(sum(minutes), 0)::int from lab.activities a where a.project_id = p.id) as minutes,
      (select count(distinct activity_date)::int from lab.activities a where a.project_id = p.id) as days,
      (select json_agg(json_build_object('kind', r.kind, 'title', r.title) order by r.created_at) from lab.results r where r.project_id = p.id) as results,
      (select key_question from lab.proposals s where s.project_id = p.id and s.submitted_at is not null order by version desc limit 1) as key_question,
      (select q2_found from lab.reflections f where f.project_id = p.id) as found,
      (select self_completeness from lab.reflections f where f.project_id = p.id) as self_completeness,
      (select a.storage_path from lab.attachments a where a.project_id = p.id and a.mime like 'image/%' order by (a.owner_kind = 'result') desc, a.created_at desc limit 1) as storage_path
    from lab.projects p left join lab.categories c on c.id = p.category_id where p.status = 'done' order by p.completed_at desc`.then((r) => signAll(r as Any[]));
}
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
  const plans = await tx`select * from lab.plans where project_id = ${id} order by version desc`;
  const milestones = plans.length ? await tx`select * from lab.milestones where plan_id = any(${plans.map((x: Any) => x.id)}::uuid[]) order by ord` : [];
  for (const pl of plans as Any[]) pl.milestones = (milestones as Any[]).filter((m) => m.plan_id === pl.id);
  const activities = await tx`select * from lab.activities where project_id = ${id} order by activity_date desc, created_at desc`;
  const files = await attachmentsFor(tx, "activity", activities.map((a: Any) => a.id));
  for (const a of activities as Any[]) a.files = files.filter((f: Any) => f.owner_id === a.id);
  const checkpoints = await tx`select * from lab.checkpoints where project_id = ${id} order by created_at desc`;
  // 단계 목표별 완료 여부: 그 목표에 '끝났어'로 남긴 활동이 있으면 완료.
  // 계획이 새 버전으로 바뀌어도 같은 목표(글자가 같은 단계)는 완료로 이어진다.
  const doneIds = new Set((activities as Any[]).filter((a) => a.milestone_done && a.milestone_id).map((a) => a.milestone_id));
  const doneGoals = new Set((milestones as Any[]).filter((m) => doneIds.has(m.id)).map((m) => m.goal));
  const doneMilestones = (milestones as Any[]).filter((m) => doneIds.has(m.id) || doneGoals.has(m.goal)).map((m) => m.id);
  const results = await tx`select * from lab.results where project_id = ${id} order by created_at`;
  const rfiles = await attachmentsFor(tx, "result", results.map((r: Any) => r.id));
  for (const r of results as Any[]) r.files = rfiles.filter((f: Any) => f.owner_id === r.id);
  const reflection = (await tx`select * from lab.reflections where project_id = ${id}`)[0] ?? null;
  const out: Any = { project: p, proposals, approvals, history, plans, activities, checkpoints, done_milestones: doneMilestones, results, reflection };
  if (forParent) {
    out.notes = await tx`select id, body, created_at from lab.parent_notes where project_id = ${id} order by created_at desc`;
    out.interventions = await tx`select id, activity_id, kind, note, created_at from lab.interventions where project_id = ${id} order by created_at desc`;
  }
  return out;
}

async function savePlan(tx: Tx, pid: string, a: Any, checkpointId: string | null) {
  const final_goal = str(a.final_goal, 500);
  if (!final_goal) throw new HttpError(400, "최종 목표를 적어 줘");
  const ms = Array.isArray(a.milestones) ? a.milestones : [];
  if (!ms.length) throw new HttpError(400, "단계별 목표를 하나 이상 적어 줘");
  if (ms.length > 12) throw new HttpError(400, "단계는 12개까지야");
  const last = (await tx`select version from lab.plans where project_id = ${pid} order by version desc limit 1`)[0];
  const change_reason = str(a.change_reason, 1000);
  if (last && !change_reason) throw new HttpError(400, "계획을 바꾸는 이유를 적어 줘");
  const plan = (await tx`insert into lab.plans (project_id, version, final_goal, done_criteria, change_reason, checkpoint_id)
    values (${pid}, ${(last?.version ?? 0) + 1}, ${final_goal}, ${str(a.done_criteria, 1000)}, ${change_reason}, ${checkpointId}) returning id, version`)[0];
  let ord = 1;
  for (const m of ms) {
    const goal = str(m.goal, 300);
    if (!goal) throw new HttpError(400, `${ord}번째 단계 목표가 비어 있어`);
    await tx`insert into lab.milestones (plan_id, ord, goal, activities, done_criteria, est_minutes, target_date, materials, risks)
      values (${plan.id}, ${ord}, ${goal}, ${str(m.activities, 1000)}, ${str(m.done_criteria, 500)}, ${int(m.est_minutes, 1, 6000)}, ${date(m.target_date, "목표 날짜")}, ${str(m.materials, 500)}, ${str(m.risks, 500)})`;
    ord++;
  }
  const ps = date(a.planned_start, "시작 날짜");
  if (ps) await tx`update lab.projects set planned_start = ${ps} where id = ${pid}`;
  return plan;
}


// ---------- AI 코치(늦은 답변): 아이 질문 → 규칙 코치가 바로 한 마디 → Claude가 나중에 답 초안 → 부모 승인 뒤 공개 ----------
const COACH_OF: Record<string, string> = { proposal: "question", approval: "question", on_hold: "question", rejected: "question", planning: "planning", execution: "execution", checkpoint: "execution", finalization: "execution", reflection: "reflection", done: "reflection", stopped: "reflection" };
const ABSTRACT = /(열심히|노력|최선|잘\s*하|꾸준히|많이|제대로)/;
const GHOST = /(대신\s*해|(만들어|써|짜|풀어)\s*줘|정답\s*(알려|뭐))/;
function ruleReply(q: string, thought: string | null, coach: string) {
  if (GHOST.test(q)) return "코치는 대신 만들어 주지는 않아. 어디까지 해 봤는지, 어디서 막혔는지 알려 주면 다음 한 걸음을 같이 찾아볼게.";
  if (ABSTRACT.test(q)) return `'${q.match(ABSTRACT)![0]}' 대신 실제로 할 행동으로 바꿔 보면 어때? 무엇을, 몇 번, 언제?`;
  if (!thought) return "답이 오기 전에 네 생각을 먼저 해 봐. 네가 짐작하는 답은 뭐야? 틀려도 괜찮아.";
  const tip: Record<string, string> = {
    question: "그걸 확인하려면 직접 해 볼 수 있는 가장 작은 실험이나 조사는 뭘까?",
    planning: "지금 계획에서 제일 먼저 할 단계는 30분 안에 끝낼 수 있을 만큼 작아?",
    execution: "막힌 곳 바로 앞까지는 무엇이 잘 됐어? 거기서 하나만 바꿔 본다면?",
    reflection: "처음 예상이랑 실제 결과에서 제일 달랐던 한 가지는 뭐야?",
  };
  return `좋아, 네 생각을 먼저 적었네. 답을 기다리는 동안 이것도 생각해 봐: ${tip[coach] ?? tip.question}`;
}
// 답(ai)은 그 답이 가리키는 질문 바로 뒤(그 질문의 규칙 코치 말 다음)에 놓는다
function threadOrder(ms: Any[]) {
  const answers = ms.filter((m) => m.role === "ai" && m.reply_to);
  const out: Any[] = [];
  for (const m of ms) {
    if (m.role === "ai" && m.reply_to) continue;
    out.push(m);
    if (m.role === "rule") { const q = [...out].reverse().find((x) => x.role === "child"); for (const a of answers) if (q && a.reply_to === q.id && !out.includes(a)) out.push(a); }
  }
  for (const a of answers) if (!out.includes(a)) out.push(a);
  return out;
}
async function coachThreads(tx: Tx, forParent: boolean) {
  const sessions = await tx`select s.*, p.title as project_title, p.status as project_status, i.title as idea_title
    from lab.ai_sessions s left join lab.projects p on p.id = s.project_id left join lab.ideas i on i.id = s.idea_id order by s.created_at desc limit 100`;
  const ids = sessions.map((x: Any) => x.id);
  const msgs = ids.length ? await tx`select * from lab.ai_messages where session_id = any(${ids}::uuid[]) order by created_at` : [];
  return (sessions as Any[]).map((s) => ({
    ...s,
    messages: threadOrder((msgs as Any[]).filter((m) => m.session_id === s.id)).map((m) => {
      if (forParent || m.role !== "ai" || m.status === "visible") return m;
      return { id: m.id, session_id: m.session_id, role: "ai", status: m.status, body: null, created_at: m.created_at }; // 승인 전 답은 아이에게 안 보냄
    }),
  })).filter((s) => s.messages.length);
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
    const coach = (await tx`select count(*) filter (where role = 'ai' and status = 'visible' and approved_at > now() - interval '3 days')::int as answered, count(*) filter (where role = 'child' and status = 'waiting')::int as waiting from lab.ai_messages`)[0];
    return { projects, ideas: ideas[0].n, counts, active: projects.filter((p: Any) => ACTIVE.includes(p.status)).length, limit: 2, coach };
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
  // ---------- 실행 계획: 저장할 때마다 새 버전(이전 버전 보존) ----------
  async "plan.save"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
    if (!["planning", "execution", "checkpoint"].includes(p.status)) throw new HttpError(400, "지금은 계획을 고칠 수 없는 단계야");
    return await savePlan(tx, pid, a, null);
  },
  // 계획대로 시작: planning → execution
  async "project.begin"(tx, a) {
    const id = uuid(a.id);
    const pl = (await tx`select 1 from lab.plans where project_id = ${id} limit 1`)[0];
    if (!pl) throw new HttpError(400, "실행 계획을 먼저 저장해 줘");
    const r = await tx`update lab.projects set status = 'execution' where id = ${id} and status = 'planning' returning id`;
    if (!r.length) throw new HttpError(400, "계획 단계의 프로젝트만 시작할 수 있어");
    return r[0];
  },
  // ---------- 활동 기록 ----------
  async "activity.save"(tx, a) {
    const f = a.fields ?? {};
    const v: Any = {
      activity_date: date(f.activity_date) ?? today(), milestone_id: f.milestone_id ? uuid(f.milestone_id, "단계") : null,
      today_goal: str(f.today_goal), did: str(f.did), observed: str(f.observed), learned: str(f.learned), surprise: str(f.surprise),
      difficulty: str(f.difficulty), next_action: str(f.next_action), changed_condition: str(f.changed_condition),
      data: Array.isArray(f.data) ? f.data.filter((r: Any) => r && (r.label || r.value)).slice(0, 30).map((r: Any) => ({ label: String(r.label ?? "").slice(0, 40), value: String(r.value ?? "").slice(0, 80) })) : null,
      minutes: int(f.minutes, 0, 1440), self_started: bool(f.self_started), milestone_done: !!f.milestone_done,
    };
    if (!v.did) throw new HttpError(400, "실제로 한 걸 한 줄이라도 적어 줘");
    if (v.activity_date > today()) throw new HttpError(400, "앞으로의 날짜에는 기록할 수 없어");
    if (a.id) {
      const id = uuid(a.id);
      const old = (await tx`select project_id, created_at from lab.activities where id = ${id}`)[0];
      if (!old) throw new HttpError(404, "기록을 찾을 수 없어");
      if (Date.now() - new Date(old.created_at).getTime() > 7 * 86400_000) throw new HttpError(400, "일주일이 지난 기록은 고칠 수 없어. 새로 남겨 줘");
      await tx`update lab.activities set ${tx({ ...v, data: v.data ? tx.json(v.data) : null })} where id = ${id}`;
      return { id };
    }
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
    if (p.status === "planning") {
      if (!(await tx`select 1 from lab.plans where project_id = ${pid} limit 1`).length) throw new HttpError(400, "실행 계획을 먼저 저장해 줘");
      await tx`update lab.projects set status = 'execution' where id = ${pid}`;
    } else if (!["execution", "checkpoint", "finalization"].includes(p.status)) throw new HttpError(400, "지금은 활동을 기록할 수 없는 단계야");
    if (v.milestone_id && !(await tx`select 1 from lab.milestones m join lab.plans pl on pl.id = m.plan_id where m.id = ${v.milestone_id} and pl.project_id = ${pid}`).length) throw new HttpError(400, "이 프로젝트의 단계가 아니야");
    const r = await tx`insert into lab.activities ${tx({ ...v, project_id: pid, data: v.data ? tx.json(v.data) : null })} returning id`;
    return r[0];
  },
  async "activity.list"(tx) {
    const rows = await tx`select a.*, p.title as project_title, m.goal as milestone_goal from lab.activities a join lab.projects p on p.id = a.project_id left join lab.milestones m on m.id = a.milestone_id order by a.activity_date desc, a.created_at desc limit 200`;
    const files = await attachmentsFor(tx, "activity", rows.map((x: Any) => x.id));
    return (rows as Any[]).map((x) => ({ ...x, files: files.filter((f: Any) => f.owner_id === x.id) }));
  },
  // ---------- 첨부: 사진(줄여서 data URL) 또는 링크 ----------
  async "file.add"(tx, a) {
    const kind = oneOf(a.owner_kind, ["idea", "proposal", "activity", "checkpoint", "result", "reflection"] as const, "첨부 위치");
    const ownerId = uuid(a.owner_id, "owner_id");
    const table = { idea: "ideas", proposal: "proposals", activity: "activities", checkpoint: "checkpoints", result: "results", reflection: "reflections" }[kind];
    const owner = (await tx`select ${tx(kind === "idea" ? "id" : "project_id")} as project_id from ${tx("lab." + table)} where id = ${ownerId}`)[0];
    if (!owner) throw new HttpError(404, "붙일 곳을 찾을 수 없어");
    const projectId = kind === "idea" ? null : owner.project_id;
    const n = (await tx`select count(*)::int as n from lab.attachments where owner_kind = ${kind} and owner_id = ${ownerId}`)[0].n;
    if (n >= 10) throw new HttpError(400, "한 기록에 첨부는 10개까지야");
    const caption = str(a.caption, 200);
    if (a.link) {
      const link = str(a.link, 500)!;
      if (!/^https?:\/\//i.test(link)) throw new HttpError(400, "링크는 http로 시작해야 해");
      return (await tx`insert into lab.attachments (project_id, owner_kind, owner_id, link, caption, author) values (${projectId}, ${kind}, ${ownerId}, ${link}, ${caption}, 'child') returning id`)[0];
    }
    const m = /^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,(.+)$/.exec(String(a.data_url ?? ""));
    if (!m) throw new HttpError(400, "사진(jpg·png·webp)이나 PDF만 올릴 수 있어");
    const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    if (bytes.length > 8 * 1024 * 1024) throw new HttpError(400, "파일이 너무 커(8MB까지)");
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }[m[1]];
    const path = `${projectId ?? "ideas"}/${kind}/${ownerId}/${crypto.randomUUID()}.${ext}`;
    await storagePut(path, bytes, m[1]);
    return (await tx`insert into lab.attachments (project_id, owner_kind, owner_id, storage_path, mime, size_bytes, caption, author) values (${projectId}, ${kind}, ${ownerId}, ${path}, ${m[1]}, ${bytes.length}, ${caption}, 'child') returning id`)[0];
  },
  async "file.list"(tx, a) {
    const kind = oneOf(a.owner_kind, ["idea", "proposal", "activity", "checkpoint", "result", "reflection"] as const, "첨부 위치");
    return await attachmentsFor(tx, kind, [uuid(a.owner_id, "owner_id")]);
  },
  async "file.remove"(tx, a) {
    const r = (await tx`select storage_path, author, created_at from lab.attachments where id = ${uuid(a.id)}`)[0];
    if (!r || r.author !== "child") throw new HttpError(404, "첨부를 찾을 수 없어");
    if (Date.now() - new Date(r.created_at).getTime() > 7 * 86400_000) throw new HttpError(400, "일주일이 지난 첨부는 지울 수 없어");
    await tx`delete from lab.attachments where id = ${uuid(a.id)}`;
    if (r.storage_path) await storageDel(r.storage_path);
    return { ok: true };
  },
  // ---------- 중간 점검: 원래 계획과 바뀐 계획을 둘 다 남긴다 ----------
  async "checkpoint.add"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p || p.status !== "execution") throw new HttpError(400, "실행 중인 프로젝트만 중간 점검할 수 있어");
    const f = a.fields ?? {};
    const v = { progress: str(f.progress), plan_vs_actual: str(f.plan_vs_actual), unexpected: str(f.unexpected), problems: str(f.problems), changes: str(f.changes), next_action: str(f.next_action) };
    if (!v.progress || !v.next_action) throw new HttpError(400, "지금까지 한 것과 다음 행동은 꼭 적어 줘");
    const before = (await tx`select id from lab.plans where project_id = ${pid} order by version desc limit 1`)[0];
    await tx`update lab.projects set status = 'checkpoint' where id = ${pid}`;
    const cid = crypto.randomUUID();
    let after: string | null = null;
    if (a.plan) after = (await savePlan(tx, pid, { ...a.plan, change_reason: a.plan.change_reason ?? v.changes }, cid)).id;
    await tx`insert into lab.checkpoints ${tx({ id: cid, project_id: pid, plan_id_before: before?.id ?? null, plan_id_after: after, ...v } as Any)}`;
    await tx`update lab.projects set status = 'execution' where id = ${pid}`;
    return { id: cid, plan_id_after: after };
  },
  // ---------- AI 코치 ----------
  async "coach.list"(tx) { return await coachThreads(tx, false); },
  async "coach.ask"(tx, a) {
    const q = str(a.question, 500); if (!q) throw new HttpError(400, "질문을 적어 줘");
    const thought = str(a.my_thought, 500);
    const pid = a.project_id ? uuid(a.project_id, "project_id") : null;
    const iid = !pid && a.idea_id ? uuid(a.idea_id, "idea_id") : null;
    const waiting = (await tx`select count(*)::int as n from lab.ai_messages where role = 'child' and status = 'waiting'`)[0].n;
    if (waiting >= 5) throw new HttpError(400, "답을 기다리는 질문이 5개야. 답이 온 뒤에 더 물어봐 줘");
    let coach = "question";
    if (pid) { const p = (await tx`select status from lab.projects where id = ${pid}`)[0]; if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어"); coach = COACH_OF[p.status] ?? "question"; }
    let sess = (await tx`select id from lab.ai_sessions where coach = ${coach} and project_id is not distinct from ${pid}::uuid and idea_id is not distinct from ${iid}::uuid order by created_at desc limit 1`)[0];
    if (!sess) sess = (await tx`insert into lab.ai_sessions (project_id, idea_id, coach) values (${pid}, ${iid}, ${coach}) returning id`)[0];
    const body = thought ? `${q}\n\n내 생각: ${thought}` : q;
    const m = (await tx`insert into lab.ai_messages (session_id, role, body, status) values (${sess.id}, 'child', ${body}, 'waiting') returning id`)[0];
    await tx`insert into lab.ai_messages (session_id, role, body, reply_to) values (${sess.id}, 'rule', ${ruleReply(q, thought, coach)}, ${m.id})`;
    return { id: m.id, session_id: sess.id };
  },
  // ---------- 7단계: 결과물 → 회고 → 완료 ----------
  async "project.finalize"(tx, a) {
    const id = uuid(a.id);
    if (!(await tx`select 1 from lab.activities where project_id = ${id} limit 1`).length) throw new HttpError(400, "활동 기록이 하나는 있어야 마무리할 수 있어");
    const r = await tx`update lab.projects set status = 'finalization' where id = ${id} and status = 'execution' returning id`;
    if (!r.length) throw new HttpError(400, "실행 중인 프로젝트만 마무리 단계로 갈 수 있어");
    return r[0];
  },
  async "project.resume"(tx, a) {
    const id = uuid(a.id);
    const r = await tx`update lab.projects set status = 'execution' where id = ${id} and status = 'finalization' returning id`;
    if (!r.length) throw new HttpError(400, "결과물 단계에서만 실행으로 돌아갈 수 있어");
    return r[0];
  },
  async "result.add"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p || p.status !== "finalization") throw new HttpError(400, "결과물은 마무리 단계에서 올릴 수 있어");
    const f = a.fields ?? {};
    const v = { kind: oneOf(f.kind, RESULT_KINDS, "결과물 종류"), title: str(f.title, 100), description: str(f.description), link: str(f.link, 500), conclusion: str(f.conclusion), criteria_met: f.criteria_met ? oneOf(f.criteria_met, ["yes", "partly", "no"] as const, "완성 기준") : null };
    if (!v.title) throw new HttpError(400, "결과물 이름을 적어 줘");
    if (!v.description) throw new HttpError(400, "결과물이 뭔지 한두 줄로 설명해 줘");
    if (v.link && !/^https?:\/\//i.test(v.link)) throw new HttpError(400, "링크는 http로 시작해야 해");
    return (await tx`insert into lab.results ${tx({ ...v, project_id: pid } as Any)} returning id`)[0];
  },
  // 부모가 되돌려 보낸 뒤 결과물 단계에서만 고칠 수 있다(DB 트리거도 막음)
  async "result.update"(tx, a) {
    const id = uuid(a.id);
    const r0 = (await tx`select r.project_id, p.status from lab.results r join lab.projects p on p.id = r.project_id where r.id = ${id}`)[0];
    if (!r0) throw new HttpError(404, "결과물을 찾을 수 없어");
    if (r0.status !== "finalization") throw new HttpError(400, "결과물은 결과물 단계에서만 고칠 수 있어");
    const f = a.fields ?? {};
    const v = { kind: oneOf(f.kind, RESULT_KINDS, "결과물 종류"), title: str(f.title, 100), description: str(f.description), link: str(f.link, 500), conclusion: str(f.conclusion), criteria_met: f.criteria_met ? oneOf(f.criteria_met, ["yes", "partly", "no"] as const, "완성 기준") : null };
    if (!v.title) throw new HttpError(400, "결과물 이름을 적어 줘");
    if (!v.description) throw new HttpError(400, "결과물이 뭔지 한두 줄로 설명해 줘");
    if (v.link && !/^https?:\/\//i.test(v.link)) throw new HttpError(400, "링크는 http로 시작해야 해");
    await tx`update lab.results set ${tx(v as Any)} where id = ${id}`;
    return { id };
  },
  async "project.toReflect"(tx, a) {
    const id = uuid(a.id);
    if (!(await tx`select 1 from lab.results where project_id = ${id} limit 1`).length) throw new HttpError(400, "결과물을 하나는 올려야 회고로 넘어갈 수 있어");
    const r = await tx`update lab.projects set status = 'reflection' where id = ${id} and status = 'finalization' returning id`;
    if (!r.length) throw new HttpError(400, "결과물 단계에서만 회고로 갈 수 있어");
    return r[0];
  },
  async "reflection.save"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const p = (await tx`select status, started_at from lab.projects where id = ${pid}`)[0];
    if (!p || p.status !== "reflection") throw new HttpError(400, "회고 단계에서만 쓸 수 있어");
    const f = a.fields ?? {};
    const days = (await tx`select greatest(1, (current_date - min(activity_date)) + 1)::int as d from lab.activities where project_id = ${pid}`)[0]?.d ?? null;
    const v: Any = {
      q1_wondered: str(f.q1_wondered), q2_found: str(f.q2_found), q3_diff: str(f.q3_diff), q4_hardest: str(f.q4_hardest), q5_solved: str(f.q5_solved),
      q6_unsolved: str(f.q6_unsolved), q7_change: str(f.q7_change), q8_learned: str(f.q8_learned), q9_next_topic: str(f.q9_next_topic),
      post_difficulty: int(f.post_difficulty, 1, 5), self_completeness: int(f.self_completeness, 1, 5),
      criteria_met: f.criteria_met ? oneOf(f.criteria_met, ["yes", "partly", "no"] as const, "완성 기준") : null,
      gap_note: str(f.gap_note), next_behavior: str(f.next_behavior, 500), post_days: days,
    };
    await tx`insert into lab.reflections ${tx({ ...v, project_id: pid })} on conflict (project_id) do update set ${tx(v)}`;
    return { ok: true };
  },
  async "project.complete"(tx, a) {
    const id = uuid(a.id);
    const r = (await tx`select * from lab.reflections where project_id = ${id}`)[0];
    if (!r) throw new HttpError(400, "회고를 먼저 저장해 줘");
    const missing = REFLECT_REQUIRED.filter(([k]) => !r[k]).map(([, l]) => l);
    if (r.post_difficulty == null || r.self_completeness == null || !r.criteria_met) missing.push("끝나고 스스로 평가");
    if (missing.length) throw new HttpError(400, `아직 빈 칸이 있어: ${missing.join(", ")}`);
    const u = await tx`update lab.projects set status = 'done' where id = ${id} and status = 'reflection' returning id`;
    if (!u.length) throw new HttpError(400, "회고 단계에서만 끝낼 수 있어");
    return u[0];
  },
  async portfolio(tx) { return await portfolio(tx); },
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
    const ai = (await tx`select count(*) filter (where role = 'child' and status = 'waiting')::int as waiting, count(*) filter (where role = 'ai' and status = 'pending_approval')::int as pending from lab.ai_messages`)[0];
    return { counts, ideas: ideas[0].n, recent, ai };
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
  // 되돌려 보내기: 결과물·회고·완료 단계에서 이유를 적어 실행(실험·기록 다시) 또는 결과물 단계(결과물·결론 고치기)로
  async "project.sendBack"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const to = oneOf(a.to, ["execution", "finalization"] as const, "돌려보낼 단계");
    const reason = str(a.reason, 1000);
    if (!reason) throw new HttpError(400, "되돌려 보내는 이유를 적어 주세요");
    const p = (await tx`select status from lab.projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어요");
    const from = to === "execution" ? ["finalization", "reflection", "done"] : ["reflection", "done"];
    if (!from.includes(p.status)) throw new HttpError(400, "지금 단계에서는 그쪽으로 되돌릴 수 없어요");
    const c = (await tx`select status from public.coupons where source = 'lab' and ref = ${pid}`)[0];
    if (c) throw new HttpError(400, "이미 이용권을 발급한 프로젝트라 되돌릴 수 없어요");
    await tx`select set_config('lab.note', ${reason}, true)`;
    await tx`update lab.projects set status = ${to} where id = ${pid}`;
    return { ok: true, status: to };
  },
  async activities(tx) {
    const rows = await tx`select a.*, p.title as project_title, m.goal as milestone_goal from lab.activities a join lab.projects p on p.id = a.project_id left join lab.milestones m on m.id = a.milestone_id order by a.activity_date desc, a.created_at desc limit 300`;
    const files = await attachmentsFor(tx, "activity", rows.map((x: Any) => x.id));
    return (rows as Any[]).map((x) => ({ ...x, files: files.filter((f: Any) => f.owner_id === x.id) }));
  },
  // 부모 개입 기록(평가가 아니라 어느 정도 도움이 있어야 혼자 하는지 보려는 것)
  async "intervention.add"(tx, a) {
    const kind = oneOf(a.kind, ["safety", "cost", "materials", "schedule", "direct_help", "advice"] as const, "개입 종류");
    const pid = uuid(a.project_id, "project_id");
    return (await tx`insert into lab.interventions (project_id, activity_id, kind, note) values (${pid}, ${a.activity_id ? uuid(a.activity_id) : null}, ${kind}, ${str(a.note, 1000)}) returning id`)[0];
  },
  // AI 코치: Claude가 만든 답 초안을 확인(고쳐서 승인 가능)·반려
  async "coach.queue"(tx) {
    const counts = (await tx`select count(*) filter (where role = 'child' and status = 'waiting')::int as waiting, count(*) filter (where role = 'ai' and status = 'pending_approval')::int as pending from lab.ai_messages`)[0];
    return { ...counts, threads: await coachThreads(tx, true) };
  },
  async "coach.decide"(tx, a) {
    const id = uuid(a.message_id, "message_id");
    const action = oneOf(a.action, ["approve", "reject"] as const, "결정");
    const m = (await tx`select * from lab.ai_messages where id = ${id}`)[0];
    if (!m || m.role !== "ai" || m.status !== "pending_approval") throw new HttpError(400, "확인 기다리는 답이 아니에요");
    const prev = m.reply_to ? { id: m.reply_to } : (await tx`select id from lab.ai_messages where session_id = ${m.session_id} and role = 'child' and status = 'waiting' and created_at <= ${m.created_at} order by created_at limit 1`)[0];
    if (action === "approve") {
      const body = str(a.body, 2000) ?? m.body;
      await tx`update lab.ai_messages set status = 'visible', approved_at = now(), body = ${body} where id = ${id}`;
    } else {
      await tx`update lab.ai_messages set status = 'rejected' where id = ${id}`;
      await tx`insert into lab.ai_messages (session_id, role, body, reply_to) values (${m.session_id}, 'rule', ${str(a.note, 500) ?? "이 질문은 부모님이 직접 이야기해 주실 거야."}, ${prev?.id ?? null})`;
    }
    if (prev) await tx`update lab.ai_messages set status = 'visible' where id = ${prev.id}`;
    return { ok: true };
  },
  // ---------- 성장 관찰: 실행 지표(뷰에서 계산)와 역량 관찰(근거 활동 기록 필수) ----------
  async growth(tx) {
    const num = (r: Any) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, k !== "title" && typeof v === "string" && /^-?\d+$/.test(v) ? Number(v) : v]));
    const metrics = (await tx`select * from lab.project_metrics order by coalesce(started_at, now()) desc`).map(num);
    const assessments = await tx`select a.*, p.title as project_title from lab.assessments a join lab.projects p on p.id = a.project_id order by a.created_at desc`;
    const activities = await tx`select a.id, a.project_id, a.activity_date, a.did, a.minutes, a.self_started, a.milestone_done, a.created_at, p.title as project_title
      from lab.activities a join lab.projects p on p.id = a.project_id order by a.activity_date desc, a.created_at desc limit 500`;
    const interventions = await tx`select id, project_id, activity_id, kind, note, created_at from lab.interventions order by created_at desc`;
    return { metrics, assessments, activities, interventions };
  },
  async "assessment.add"(tx, a) {
    const pid = uuid(a.project_id, "project_id");
    const competency = oneOf(a.competency, COMPETENCIES, "역량");
    const level = oneOf(a.level, ["not_yet", "needs_help", "partial", "independent"] as const, "단계");
    const ev = Array.isArray(a.evidence) ? a.evidence.slice(0, 20).map((x: unknown) => uuid(x, "근거")) : [];
    if (!ev.length) throw new HttpError(400, "근거 활동 기록을 하나 이상 골라 주세요");
    return (await tx`insert into lab.assessments (project_id, competency, level, evidence, note) values (${pid}, ${competency}, ${level}, ${ev}::uuid[], ${str(a.note, 1000)}) returning id`)[0];
  },
  async portfolio(tx) { return await portfolio(tx); },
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
