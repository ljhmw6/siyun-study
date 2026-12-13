// 시윤랩 발명 연구소(Invention Lab) 서버 작업. inv 함수(index.ts)가 키 확인·트랜잭션 안에서 부른다.
// 데이터는 lab.inv_* 표에만 쓰고, 기존 탐구 프로젝트 표(lab.projects 등)는 읽지도 쓰지도 않는다.
// 원칙: 시윤이가 쓴 것만 저장(AI·부모는 대신 쓰지 않음), 아이디어는 버전으로 쌓고 덮어쓰지 않는다, 최종 선택은 시윤이만.
import type postgres from "postgres";

type Tx = postgres.TransactionSql;
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Op = (tx: Tx, a: Any) => Promise<unknown>;
export type InvDeps = {
  HttpError: new (status: number, message: string) => Error;
  str: (v: unknown, max?: number) => string | null;
  uuid: (v: unknown, name?: string) => string;
  oneOf: <T extends string>(v: unknown, list: readonly T[], name: string) => T;
  storagePut: (path: string, bytes: Uint8Array, mime: string) => Promise<void>;
  storageDel: (path: string) => Promise<void>;
  signAll: (rows: Any[]) => Promise<Any[]>;
};

export const INV_FIELDS = ["life", "science", "robot", "structure", "creative", "unknown"] as const;
export const INV_STATUS = ["idea", "research", "design", "build", "test", "improve", "done", "on_hold"] as const;
const FREQ = ["daily", "weekly", "sometimes", "rarely"] as const;
const REVIEW_KEYS = ["solves", "different", "principle", "buildable", "safe", "improvable"] as const;
const LEVELS = ["good", "unsure", "weak"] as const;
const PROBLEM_COLS = ["situation", "discomfort", "why_uncomfortable", "who", "current_solution", "limits", "my_reason"] as const;
const FILE_KINDS = ["inv_problem", "inv_idea", "inv_research", "inv_design", "inv_build", "inv_trial", "inv_improvement"] as const;
const HAZARDS = ["electric", "heat", "sharp", "other"] as const;
const DIFF = ["easy", "normal", "hard"] as const;

export function invOps(h: InvDeps): { child: Record<string, Op>; parent: Record<string, Op> } {
  const { HttpError, str, uuid, oneOf } = h;
  const bad = (m: string) => new HttpError(400, m);

  const log = (tx: Tx, project_id: string | null, kind: string, ref_id: string | null, note: string | null = null) =>
    tx`insert into lab.inv_events (project_id, kind, ref_id, note, actor) values (${project_id}, ${kind}, ${ref_id}, ${note}, 'child')`;

  async function files(tx: Tx, kind: string, ids: string[]) {
    if (!ids.length) return [];
    return await h.signAll(await tx`select id, owner_kind, owner_id, storage_path, link, mime, caption, drawing, author, created_at from lab.attachments where owner_kind = ${kind} and owner_id = any(${ids}::uuid[]) order by created_at`);
  }

  function review(v: Any) {
    const out: Record<string, { level: string; note: string | null }> = {};
    for (const k of REVIEW_KEYS) {
      const r = v?.[k];
      if (!r || (!r.level && !r.note)) continue;
      out[k] = { level: r.level ? oneOf(r.level, LEVELS, "검토") : "unsure", note: str(r.note, 500) };
    }
    return out;
  }

  // 아이디어 목록(+버전·첨부). where는 project_id 또는 problem_id 조건
  async function ideasOf(tx: Tx, where: { project_id?: string | null; problem_id?: string | null; all?: boolean }) {
    const ideas = await tx`select i.*, p.title as problem_title from lab.inv_ideas i left join lab.inv_problems p on p.id = i.problem_id
      where ${where.all ? tx`true` : where.project_id ? tx`i.project_id = ${where.project_id}` : tx`i.problem_id = ${where.problem_id!} and i.project_id is null`}
      order by i.created_at`;
    if (!ideas.length) return [];
    const vers = await tx`select * from lab.inv_idea_versions where idea_id = any(${ideas.map((x: Any) => x.id)}::uuid[]) order by version desc`;
    const fs = await files(tx, "inv_idea", vers.map((v: Any) => v.id));
    for (const v of vers as Any[]) v.files = fs.filter((f: Any) => f.owner_id === v.id);
    return (ideas as Any[]).map((i) => { const vs = (vers as Any[]).filter((v) => v.idea_id === i.id); return { ...i, versions: vs, current: vs[0] ?? null }; });
  }

  async function problemsWithFiles(tx: Tx, rows: Any[]) {
    const fs = await files(tx, "inv_problem", rows.map((r) => r.id));
    return rows.map((r) => ({ ...r, files: fs.filter((f: Any) => f.owner_id === r.id) }));
  }

  // 다음에 할 일(대시보드): 기록에서 바로 계산. 지어내지 않는다.
  function nextOf(p: Any): string {
    if (p.status === "on_hold") return "잠깐 쉬는 중이야. 다시 할 때 '다시 시작'을 눌러";
    if (p.status === "done") return "완료!";
    if (p.safety_wait) return "어른 안전 확인을 기다리는 중이야";
    switch (p.status) {
      case "idea":
        if (!p.cause) return "문제가 왜 생기는지(원인)부터 적어 보기";
        if (p.ideas === 0) return "해결 아이디어 하나 적어 보기";
        if (p.ideas < 3) return `다른 해결 방법도 생각해 보기 (지금 ${p.ideas}개)`;
        if (!p.final_idea_id) return "아이디어를 비교하고 최종 하나 고르기";
        return "기존 제품 조사 단계로 넘어가기";
      case "research":
        if (p.research === 0) return "비슷한 물건이 이미 있는지 하나 조사해 보기";
        if (!p.final_idea_id) return "조사한 걸 보고 최종 아이디어 고르기";
        return p.research < 2 ? `조사 하나 더 해 보기 (지금 ${p.research}개)` : "설계 단계로 넘어가기";
      case "design":
        if (p.designs === 0) return "설계도 그리기: 재료·부품·만드는 순서";
        return "설계가 됐으면 제작 단계로 넘어가기";
      case "build":
        if (p.designs === 0) return "먼저 설계를 하나 남기기";
        if (p.builds === 0) return "만들기 시작! 오늘 한 일을 기록하기";
        if (p.builds_done === 0) return "만들기 기록 이어 가기 (다 만들면 '완성' 체크)";
        return "실험 단계로 넘어가기";
      case "test":
        if (p.experiments === 0) return "실험 계획 세우기: 무엇을 어떻게 비교할지";
        if (p.trials === 0) return "1회차 실험하고 기록하기";
        if (p.trials < 2) return "한 번 더 실험해 보기 (한 번으론 알기 어려워)";
        if (!p.results) return "실험 결과를 정리하고 해석하기";
        return "고칠 점이 있으면 개선 단계로, 없으면 완료";
      case "improve":
        if (p.improvements === 0) return "실험 결과를 보고 한 부분 고치기(새 설계)";
        if (!p.retested) return "고친 걸로 다시 실험하기";
        return "완료하거나 한 번 더 개선하기";
    }
    return "";
  }

  async function projects(tx: Tx, id?: string) {
    const rows = await tx`select p.*,
        (select count(*)::int from lab.inv_ideas i where i.project_id = p.id and i.status = 'active') as ideas,
        (select count(*)::int from lab.inv_problems q where q.project_id = p.id) as problems,
        (select title from lab.inv_idea_versions v where v.idea_id = p.final_idea_id order by version desc limit 1) as final_title,
        (select count(*)::int from lab.inv_research r where r.project_id = p.id) as research,
        (select count(*)::int from lab.inv_designs d where d.project_id = p.id) as designs,
        (select count(*)::int from lab.inv_builds b where b.project_id = p.id) as builds,
        (select count(*)::int from lab.inv_builds b where b.project_id = p.id and b.finished) as builds_done,
        (select count(*)::int from lab.inv_experiments e where e.project_id = p.id) as experiments,
        (select count(*)::int from lab.inv_trials t join lab.inv_experiments e on e.id = t.experiment_id where e.project_id = p.id) as trials,
        (select count(*)::int from lab.inv_experiments e where e.project_id = p.id and e.result is not null) as results,
        (select count(*)::int from lab.inv_improvements m where m.project_id = p.id) as improvements,
        exists (select 1 from lab.inv_improvements m where m.project_id = p.id and (m.retest_note is not null or m.retest_experiment_id is not null)) as retested,
        (exists (select 1 from lab.inv_designs d where d.project_id = p.id and d.version = (select max(version) from lab.inv_designs x where x.project_id = p.id) and not lab.inv_safe_ok(d.id, null))
          or exists (select 1 from lab.inv_experiments e where e.project_id = p.id and not lab.inv_safe_ok(null, e.id))) as safety_wait
      from lab.inv_projects p where ${id ? tx`p.id = ${id}` : tx`true`}
      order by (p.status in ('done','on_hold')), p.updated_at desc`;
    return (rows as Any[]).map((p) => ({ ...p, next: nextOf(p) }));
  }

  async function roadmap(tx: Tx) {
    const stages = await tx`select * from lab.inv_roadmap order by plan, stage`;
    const c = (await tx`select
        (select count(*)::int from lab.inv_problems where kind = 'problem') as problems,
        (select count(*)::int from lab.inv_problems where kind = 'observe') as observes,
        (select count(*)::int from lab.inv_ideas where status = 'active') as ideas,
        (select count(*)::int from lab.inv_builds where finished) as builds,
        (select coalesce(json_agg(distinct field), '[]'::json) from lab.inv_projects where field <> 'unknown') as fields`)[0];
    const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
    const ymd = (v: unknown) => (v instanceof Date ? new Date(v.getTime() + 9 * 3600_000).toISOString() : String(v)).slice(0, 10);
    return (stages as Any[]).map((s) => ({ ...s, period_from: ymd(s.period_from), period_to: ymd(s.period_to), current: today >= ymd(s.period_from) && today <= ymd(s.period_to), goals: (s.goals as Any[]).map((g) => g.metric === "fields" ? { ...g, have: c.fields } : g.metric ? { ...g, have: c[g.metric] ?? 0 } : g) }));
  }

  async function home(tx: Tx) {
    const ps = await projects(tx);
    const problems = await tx`select q.id, q.kind, q.title, q.discomfort, q.created_at, q.project_id, p.title as project_title,
        (select count(*)::int from lab.inv_ideas i where i.problem_id = q.id and i.status = 'active') as ideas
      from lab.inv_problems q left join lab.inv_projects p on p.id = q.project_id order by q.created_at desc limit 6`;
    const ideas = await tx`select i.id, i.project_id, i.problem_id, i.status, i.created_at, v.title, v.version,
        coalesce(p.title, q.title) as of_title, (p.final_idea_id = i.id) as chosen
      from lab.inv_ideas i join lateral (select title, version from lab.inv_idea_versions where idea_id = i.id order by version desc limit 1) v on true
      left join lab.inv_projects p on p.id = i.project_id left join lab.inv_problems q on q.id = i.problem_id
      where i.status = 'active' order by i.updated_at desc limit 12`;
    const events = await tx`select e.*, p.title as project_title from lab.inv_events e left join lab.inv_projects p on p.id = e.project_id order by e.id desc limit 12`;
    const counts = (await tx`select (select count(*)::int from lab.inv_problems where kind = 'problem') as problems, (select count(*)::int from lab.inv_problems where kind = 'observe') as observes,
        (select count(*)::int from lab.inv_ideas where status = 'active') as ideas`)[0];
    return { projects: ps, problems, ideas, events, counts, roadmap: await roadmap(tx) };
  }

  async function projectFull(tx: Tx, id: string) {
    const p = (await projects(tx, id))[0];
    if (!p) throw new HttpError(404, "발명 프로젝트를 찾을 수 없어");
    const problems = await problemsWithFiles(tx, await tx`select * from lab.inv_problems where project_id = ${id} order by created_at` as Any[]);
    const ideas = await ideasOf(tx, { project_id: id });
    const events = await tx`select * from lab.inv_events where project_id = ${id} order by id desc limit 200`;
    return { project: p, problems, ideas, events };
  }

  // ---------- Phase 2: 조사·설계·제작·실험·개선 ----------
  async function safetyOf(tx: Tx, col: "design_id" | "experiment_id", ids: string[]) {
    if (!ids.length) return [];
    return await tx`select * from lab.inv_safety where ${tx(col)} = any(${ids}::uuid[]) order by created_at desc`;
  }
  async function attach(tx: Tx, kind: string, rows: Any[]) {
    const fs = await files(tx, kind, rows.map((r) => r.id));
    for (const r of rows) r.files = fs.filter((f: Any) => f.owner_id === r.id);
    return rows;
  }
  async function work(tx: Tx, pid: string) {
    const p = (await projects(tx, pid))[0];
    if (!p) throw new HttpError(404, "발명 프로젝트를 찾을 수 없어");
    const research = await attach(tx, "inv_research", await tx`select * from lab.inv_research where project_id = ${pid} order by created_at` as Any[]);
    const designs = await attach(tx, "inv_design", await tx`select d.*, lab.inv_safe_ok(d.id, null) as safe from lab.inv_designs d where project_id = ${pid} order by version desc` as Any[]);
    const ds = await safetyOf(tx, "design_id", designs.map((d) => d.id));
    for (const d of designs) d.safety = ds.filter((x: Any) => x.design_id === d.id);
    const builds = await attach(tx, "inv_build", await tx`select b.*, d.version as design_version from lab.inv_builds b join lab.inv_designs d on d.id = b.design_id where b.project_id = ${pid} order by b.work_on, b.created_at` as Any[]);
    const exps = await tx`select e.*, d.version as design_version, lab.inv_safe_ok(null, e.id) and (e.design_id is null or lab.inv_safe_ok(e.design_id, null)) as safe
      from lab.inv_experiments e left join lab.inv_designs d on d.id = e.design_id where e.project_id = ${pid} order by e.created_at` as Any[];
    const trials = exps.length ? await attach(tx, "inv_trial", await tx`select * from lab.inv_trials where experiment_id = any(${exps.map((e: Any) => e.id)}::uuid[]) order by round` as Any[]) : [];
    const es = await safetyOf(tx, "experiment_id", exps.map((e: Any) => e.id));
    for (const e of exps) { e.trials = trials.filter((t: Any) => t.experiment_id === e.id); e.safety = es.filter((x: Any) => x.experiment_id === e.id); }
    const improvements = await attach(tx, "inv_improvement", await tx`select m.*, f.version as from_version, t.version as to_version, f.title as from_title, t.title as to_title, x.title as retest_title
      from lab.inv_improvements m join lab.inv_designs f on f.id = m.from_design_id join lab.inv_designs t on t.id = m.to_design_id
      left join lab.inv_experiments x on x.id = m.retest_experiment_id where m.project_id = ${pid} order by m.created_at` as Any[]);
    const final = p.final_idea_id ? (await tx`select title, how, principle from lab.inv_idea_versions where idea_id = ${p.final_idea_id} order by version desc limit 1`)[0] ?? null : null;
    return { project: p, final, research, designs, builds, experiments: exps, improvements };
  }
  async function safetyPending(tx: Tx) {
    const ds = await tx`select 'design' as kind, d.id, d.project_id, p.title as project_title, d.title, d.version, d.hazards, d.hazard_note, d.materials, d.steps, d.created_at,
        (select decision from lab.inv_safety s where s.design_id = d.id order by created_at desc limit 1) as last
      from lab.inv_designs d join lab.inv_projects p on p.id = d.project_id
      where cardinality(d.hazards) > 0 and d.version = (select max(version) from lab.inv_designs x where x.project_id = d.project_id) and not lab.inv_safe_ok(d.id, null)`;
    const es = await tx`select 'experiment' as kind, e.id, e.project_id, p.title as project_title, e.title, null::int as version, e.hazards, e.method as hazard_note, '[]'::jsonb as materials, '[]'::jsonb as steps, e.created_at,
        (select decision from lab.inv_safety s where s.experiment_id = e.id order by created_at desc limit 1) as last
      from lab.inv_experiments e join lab.inv_projects p on p.id = e.project_id where cardinality(e.hazards) > 0 and not lab.inv_safe_ok(null, e.id)`;
    return [...ds, ...es];
  }
  function list(v: unknown, cols: string[], max = 30) {
    if (!Array.isArray(v)) return [];
    return v.slice(0, max).map((r) => {
      if (typeof r === "string") return str(r, 300);
      const o: Any = {}; for (const c of cols) o[c] = str(r?.[c], 300); return o;
    }).filter((r) => r && (typeof r === "string" || Object.values(r).some(Boolean)));
  }
  function designFields(a: Any) {
    const title = str(a.title, 80);
    if (!title) throw bad("설계 이름을 적어 줘");
    const hazards = Array.isArray(a.hazards) ? [...new Set(a.hazards.map((x: unknown) => oneOf(x, HAZARDS, "위험 표시")))] : [];
    return {
      title, how: str(a.how), parts: tx_json(list(a.parts, ["name", "role"])), materials: tx_json(list(a.materials, ["name", "qty"])),
      steps: tx_json(list(a.steps, [], 30)), expected_problems: str(a.expected_problems),
      difficulty: a.difficulty ? oneOf(a.difficulty, DIFF, "어려운 정도") : null, hazards, hazard_note: str(a.hazard_note, 500),
    };
  }
  // tx.json은 트랜잭션마다 달라서, 값만 표시해 두고 insert 때 바꾼다
  function tx_json(v: unknown) { return { __json: v }; }
  function unwrap(tx: Tx, o: Any) { const r: Any = {}; for (const [k, v] of Object.entries(o)) r[k] = v && typeof v === "object" && "__json" in (v as Any) ? tx.json((v as Any).__json) : v; return r; }
  async function newDesign(tx: Tx, pid: string, a: Any, reasonRequired: boolean) {
    const p = (await tx`select final_idea_id from lab.inv_projects where id = ${pid}`)[0];
    if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
    const last = (await tx`select version from lab.inv_designs where project_id = ${pid} order by version desc limit 1`)[0];
    const version = (last?.version ?? 0) + 1;
    const change_reason = str(a.change_reason, 1000);
    if (version > 1 && reasonRequired && !change_reason) throw bad("왜 설계를 바꿨는지 적어 줘. 예전 설계는 그대로 남아");
    const v = unwrap(tx, { ...designFields(a), project_id: pid, idea_id: p.final_idea_id ?? null, version, change_reason });
    const r = (await tx`insert into lab.inv_designs ${tx(v)} returning id, version`)[0];
    await log(tx, pid, version > 1 ? "design_version" : "design_add", r.id, `${v.title} (${version}번째 설계)`);
    return r;
  }
  async function expOwner(tx: Tx, id: string) {
    const e = (await tx`select project_id, title from lab.inv_experiments where id = ${id}`)[0];
    if (!e) throw new HttpError(404, "실험을 찾을 수 없어");
    return e;
  }

  // ---------- Phase 3: AI 발명 코치(늦은 답변) ----------
  const COACH_TARGETS = ["problem", "idea", "research", "design", "experiment", "project"] as const;
  // 요청 당시 시윤이 기록을 그대로 보관한다(AI는 이걸 보고 답하고, 나중에 기록이 바뀌어도 무엇을 봤는지 남는다)
  async function coachContext(tx: Tx, kind: string, id: string): Promise<{ project_id: string | null; context: Any }> {
    const proj = async (pid: string | null) => pid ? (await tx`select title, field, problem, place, cause, why, status, final_reason,
        (select title from lab.inv_idea_versions v where v.idea_id = p.final_idea_id order by version desc limit 1) as final_title from lab.inv_projects p where id = ${pid}`)[0] ?? null : null;
    if (kind === "problem") {
      const q = (await tx`select * from lab.inv_problems where id = ${id}`)[0];
      if (!q) throw new HttpError(404, "노트를 찾을 수 없어");
      return { project_id: q.project_id, context: { note: q, project: await proj(q.project_id) } };
    }
    if (kind === "idea") {
      const i = (await tx`select * from lab.inv_ideas where id = ${id}`)[0];
      if (!i) throw new HttpError(404, "아이디어를 찾을 수 없어");
      const vers = await tx`select version, title, how, principle, risk, review, change_reason, created_at from lab.inv_idea_versions where idea_id = ${id} order by version`;
      const others = await tx`select v.title, v.how from lab.inv_ideas x join lateral (select title, how from lab.inv_idea_versions where idea_id = x.id order by version desc limit 1) v on true
        where x.id <> ${id} and x.status = 'active' and ${i.project_id ? tx`x.project_id = ${i.project_id}` : tx`x.problem_id = ${i.problem_id} and x.project_id is null`}`;
      const note = i.problem_id ? (await tx`select title, discomfort, why_uncomfortable, who, current_solution, limits from lab.inv_problems where id = ${i.problem_id}`)[0] ?? null : null;
      return { project_id: i.project_id, context: { idea_versions: vers, other_ideas: others, note, project: await proj(i.project_id) } };
    }
    if (kind === "research" || kind === "project") {
      const p = await proj(id);
      if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      const research = await tx`select kind, name, what, strengths, limits, difference, source_url, source_note, sure, author from lab.inv_research where project_id = ${id} order by created_at`;
      return { project_id: id, context: { project: p, research } };
    }
    if (kind === "design") {
      const d = (await tx`select * from lab.inv_designs where id = ${id}`)[0];
      if (!d) throw new HttpError(404, "설계를 찾을 수 없어");
      const prev = await tx`select version, title, change_reason from lab.inv_designs where project_id = ${d.project_id} and version < ${d.version} order by version`;
      return { project_id: d.project_id, context: { design: d, previous: prev, project: await proj(d.project_id) } };
    }
    const e = (await tx`select * from lab.inv_experiments where id = ${id}`)[0];
    if (!e) throw new HttpError(404, "실험을 찾을 수 없어");
    const trials = await tx`select round, done_on, conditions, observation, measurements, unexpected, cause_guess from lab.inv_trials where experiment_id = ${id} order by round`;
    const design = e.design_id ? (await tx`select version, title, how, parts, materials from lab.inv_designs where id = ${e.design_id}`)[0] ?? null : null;
    const improvements = await tx`select changed, reason, expected, retest_note from lab.inv_improvements where project_id = ${e.project_id} order by created_at`;
    return { project_id: e.project_id, context: { experiment: e, trials, design, improvements, project: await proj(e.project_id) } };
  }
  // 아이에게 보이는 모양: 승인된 답만 내용 공개, 나머지는 '기다리는 중'. 반려는 숨김.
  const coachForChild = (r: Any) => r.status === "approved"
    ? { id: r.id, target_kind: r.target_kind, target_id: r.target_id, question: r.question, status: "approved", answer: r.answer, facts: r.facts, questions: r.questions, next_checks: r.next_checks, created_at: r.created_at, decided_at: r.decided_at, seen_at: r.seen_at, project_title: r.project_title }
    : { id: r.id, target_kind: r.target_kind, target_id: r.target_id, question: r.question, status: "waiting", created_at: r.created_at, project_title: r.project_title };
  async function coachRows(tx: Tx, a: Any, parent: boolean) {
    const tid = a.target_id ? uuid(a.target_id, "target_id") : null;
    const tk = a.target_kind ? oneOf(a.target_kind, COACH_TARGETS, "무엇을 봐 달라는지") : null;
    const rows = await tx`select c.*, p.title as project_title from lab.inv_coach c left join lab.inv_projects p on p.id = c.project_id
      where ${tid ? tx`c.target_id = ${tid}` : tx`true`} ${tk ? tx`and c.target_kind = ${tk}` : tx`and true`} ${parent ? tx`and true` : tx`and c.status <> 'rejected'`}
      order by (c.status in ('waiting','drafted')) desc, c.created_at desc limit 100`;
    return parent ? rows : (rows as Any[]).map(coachForChild);
  }
  // 포트폴리오: 완성한 발명(대표 사진 = 가장 최근 제작·개선·설계·실험 사진)
  async function portfolio(tx: Tx) {
    const ps = (await projects(tx)).filter((p: Any) => p.status === "done");
    if (!ps.length) return [];
    const covers = await h.signAll(await tx`select distinct on (inv_project_id) inv_project_id, storage_path, link from lab.attachments
      where inv_project_id = any(${ps.map((p: Any) => p.id)}::uuid[]) and owner_kind in ('inv_build','inv_improvement','inv_design','inv_trial')
      order by inv_project_id, (owner_kind = 'inv_build') desc, created_at desc`);
    return ps.map((p: Any) => ({ ...p, cover: (covers as Any[]).find((c) => c.inv_project_id === p.id)?.url ?? null }))
      .sort((x: Any, y: Any) => String(y.completed_at).localeCompare(String(x.completed_at)));
  }

  async function addVersion(tx: Tx, ideaId: string, a: Any, version: number) {
    const title = str(a.title, 80);
    if (!title) throw bad("아이디어 이름을 적어 줘");
    const how = str(a.how);
    if (!how) throw bad("어떻게 작동하는지 한 줄이라도 적어 줘");
    const change_reason = version > 1 ? str(a.change_reason, 1000) : null;
    if (version > 1 && !change_reason) throw bad("왜 바꿨는지 적어 줘. 예전 버전은 그대로 남아");
    return (await tx`insert into lab.inv_idea_versions (idea_id, version, title, how, principle, risk, review, change_reason)
      values (${ideaId}, ${version}, ${title}, ${how}, ${str(a.principle)}, ${str(a.risk)}, ${tx.json(review(a.review))}, ${change_reason}) returning id, version`)[0];
  }

  const shared: Record<string, Op> = {
    async "inv.home"(tx) { return await home(tx); },
    async "inv.project.list"(tx) { return await projects(tx); },
    async "inv.project.get"(tx, a) { return await projectFull(tx, uuid(a.id)); },
    async "inv.problem.list"(tx) {
      const rows = await tx`select q.*, p.title as project_title,
          (select count(*)::int from lab.inv_ideas i where i.problem_id = q.id and i.status = 'active') as ideas
        from lab.inv_problems q left join lab.inv_projects p on p.id = q.project_id order by q.created_at desc limit 300`;
      return await problemsWithFiles(tx, rows as Any[]);
    },
    async "inv.idea.list"(tx) { return await ideasOf(tx, { all: true }); },
    async "inv.events"(tx) {
      return await tx`select e.*, p.title as project_title from lab.inv_events e left join lab.inv_projects p on p.id = e.project_id order by e.id desc limit 300`;
    },
    async "inv.roadmap"(tx) { return await roadmap(tx); },
    async "inv.work"(tx, a) { return await work(tx, uuid(a.project_id, "project_id")); },
    async "inv.safety.pending"(tx) { return await safetyPending(tx); },
    async "inv.portfolio"(tx) { return await portfolio(tx); },
  };

  const child: Record<string, Op> = {
    ...shared,
    // ---------- 문제 발견 노트 ----------
    async "inv.problem.save"(tx, a) {
      const f = a.fields ?? {};
      const v: Any = { title: str(f.title, 80), frequency: f.frequency ? oneOf(f.frequency, FREQ, "얼마나 자주") : null };
      for (const k of PROBLEM_COLS) v[k] = str(f[k]);
      if (!v.title) throw bad("한 줄 제목을 적어 줘");
      if (a.id) {
        const id = uuid(a.id);
        const r = await tx`update lab.inv_problems set ${tx(v)} where id = ${id} returning id, project_id`;
        if (!r.length) throw new HttpError(404, "노트를 찾을 수 없어");
        await log(tx, r[0].project_id, "problem_edit", id, v.title);
        return r[0];
      }
      const kind = oneOf(a.kind ?? "problem", ["problem", "observe"] as const, "노트 종류");
      if (kind === "problem" && !v.discomfort) throw bad("무엇이 불편했는지 적어 줘");
      const r = (await tx`insert into lab.inv_problems ${tx({ ...v, kind })} returning id`)[0];
      await log(tx, null, kind === "observe" ? "observe_add" : "problem_add", r.id, v.title);
      return r;
    },
    // 노트를 프로젝트에 연결: 그 노트에 붙은 아이디어도 함께 프로젝트로 옮긴다
    async "inv.problem.link"(tx, a) {
      const id = uuid(a.id), pid = uuid(a.project_id, "project_id");
      const q = (await tx`select project_id, title from lab.inv_problems where id = ${id}`)[0];
      if (!q) throw new HttpError(404, "노트를 찾을 수 없어");
      if (q.project_id && q.project_id !== pid) throw bad("이미 다른 프로젝트에 연결된 노트야");
      if (!(await tx`select 1 from lab.inv_projects where id = ${pid}`).length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      await tx`update lab.inv_problems set project_id = ${pid} where id = ${id}`;
      await tx`update lab.inv_ideas set project_id = ${pid} where problem_id = ${id} and project_id is null`;
      await log(tx, pid, "problem_link", id, q.title);
      return { ok: true };
    },
    // ---------- 발명 프로젝트 ----------
    async "inv.project.create"(tx, a) {
      const f = a.fields ?? {};
      let src: Any = null;
      if (a.problem_id) {
        src = (await tx`select * from lab.inv_problems where id = ${uuid(a.problem_id, "problem_id")}`)[0];
        if (!src) throw new HttpError(404, "노트를 찾을 수 없어");
        if (src.project_id) throw bad("이 노트는 이미 프로젝트가 있어");
      }
      const v = {
        title: str(f.title, 80) ?? src?.title ?? null,
        field: oneOf(f.field ?? "unknown", INV_FIELDS, "발명 분야"),
        problem: str(f.problem) ?? src?.discomfort ?? null,
        place: str(f.place) ?? src?.situation ?? null,
        cause: str(f.cause) ?? src?.why_uncomfortable ?? null,
        why: str(f.why) ?? src?.my_reason ?? null,
      };
      if (!v.title) throw bad("프로젝트 이름을 적어 줘");
      if (!v.problem) throw bad("어떤 문제를 해결할지 적어 줘");
      const p = (await tx`insert into lab.inv_projects ${tx(v)} returning id`)[0];
      if (src) {
        await tx`update lab.inv_problems set project_id = ${p.id} where id = ${src.id}`;
        await tx`update lab.inv_ideas set project_id = ${p.id} where problem_id = ${src.id} and project_id is null`;
        await log(tx, p.id, "problem_link", src.id, src.title);
      }
      return p;
    },
    async "inv.project.update"(tx, a) {
      const id = uuid(a.id); const f = a.fields ?? {};
      const v: Any = { title: str(f.title, 80), field: oneOf(f.field ?? "unknown", INV_FIELDS, "발명 분야"), problem: str(f.problem), place: str(f.place), cause: str(f.cause), why: str(f.why) };
      if (!v.title) throw bad("프로젝트 이름을 적어 줘");
      if (!v.problem) throw bad("어떤 문제를 해결할지 적어 줘");
      const r = await tx`update lab.inv_projects set ${tx(v)} where id = ${id} returning id`;
      if (!r.length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      await log(tx, id, "edit", null, null);
      return r[0];
    },
    async "inv.project.status"(tx, a) {
      const id = uuid(a.id);
      const p = (await tx`select status, hold_from from lab.inv_projects where id = ${id}`)[0];
      if (!p) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      const note = str(a.note, 500);
      let to: string;
      if (a.resume) {
        if (p.status !== "on_hold") throw bad("보류 중인 프로젝트가 아니야");
        to = p.hold_from ?? "idea";
      } else to = oneOf(a.status, INV_STATUS, "단계");
      if (to === "on_hold" && !note) throw bad("잠깐 멈추는 이유를 한 줄 적어 줘");
      if (note) await tx`select set_config('lab.note', ${note}, true)`;
      await tx`update lab.inv_projects set status = ${to} where id = ${id}`;
      return { ok: true, status: to };
    },
    // ---------- 아이디어 연구실 ----------
    async "inv.idea.add"(tx, a) {
      const pid = a.project_id ? uuid(a.project_id, "project_id") : null;
      const qid = a.problem_id ? uuid(a.problem_id, "problem_id") : null;
      if (!pid && !qid) throw bad("어느 문제(또는 프로젝트)의 아이디어인지 골라 줘");
      if (pid && !(await tx`select 1 from lab.inv_projects where id = ${pid}`).length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      let projectId = pid;
      if (qid) {
        const q = (await tx`select project_id from lab.inv_problems where id = ${qid}`)[0];
        if (!q) throw new HttpError(404, "노트를 찾을 수 없어");
        projectId = projectId ?? q.project_id;
      }
      const n = (await tx`select count(*)::int as n from lab.inv_ideas where status = 'active' and ${projectId ? tx`project_id = ${projectId}` : tx`problem_id = ${qid} and project_id is null`}`)[0].n;
      if (n >= 20) throw bad("한 문제에 아이디어는 20개까지야");
      const i = (await tx`insert into lab.inv_ideas (project_id, problem_id) values (${projectId}, ${qid}) returning id`)[0];
      const v = await addVersion(tx, i.id, a.fields ?? {}, 1);
      await log(tx, projectId, "idea_add", i.id, str(a.fields?.title, 80));
      return { id: i.id, version_id: v.id };
    },
    async "inv.idea.revise"(tx, a) {
      const id = uuid(a.id);
      const i = (await tx`select project_id, status from lab.inv_ideas where id = ${id}`)[0];
      if (!i) throw new HttpError(404, "아이디어를 찾을 수 없어");
      if (i.status !== "active") throw bad("접어 둔 아이디어는 다시 꺼낸 뒤에 고쳐");
      const last = (await tx`select version from lab.inv_idea_versions where idea_id = ${id} order by version desc limit 1`)[0];
      const v = await addVersion(tx, id, a.fields ?? {}, (last?.version ?? 0) + 1);
      await tx`update lab.inv_ideas set updated_at = now() where id = ${id}`;
      await log(tx, i.project_id, "idea_version", id, `${v.version}번째 버전`);
      return { id, version_id: v.id, version: v.version };
    },
    async "inv.idea.status"(tx, a) {
      const id = uuid(a.id);
      const s = oneOf(a.status, ["active", "dropped"] as const, "상태");
      const i = (await tx`select i.project_id, p.final_idea_id from lab.inv_ideas i left join lab.inv_projects p on p.id = i.project_id where i.id = ${id}`)[0];
      if (!i) throw new HttpError(404, "아이디어를 찾을 수 없어");
      if (s === "dropped" && i.final_idea_id === id) throw bad("최종으로 고른 아이디어는 접을 수 없어. 다른 걸 먼저 골라 줘");
      await tx`update lab.inv_ideas set status = ${s} where id = ${id}`;
      await log(tx, i.project_id, s === "dropped" ? "idea_drop" : "idea_restore", id, str(a.note, 500));
      return { ok: true };
    },
    // 최종 아이디어 선택: 시윤이만, 고른 이유 필수
    async "inv.idea.pick"(tx, a) {
      const pid = uuid(a.project_id, "project_id"), id = uuid(a.idea_id, "idea_id");
      const reason = str(a.reason, 1000);
      if (!reason) throw bad("이 아이디어를 고른 이유를 적어 줘");
      await tx`update lab.inv_projects set final_idea_id = ${id}, final_reason = ${reason} where id = ${pid}`;
      await log(tx, pid, "final_pick", id, reason);
      return { ok: true };
    },
    // ---------- 기존 제품·방법·원리 조사 ----------
    async "inv.research.save"(tx, a) {
      const f = a.fields ?? {};
      const v: Any = {
        kind: oneOf(f.kind ?? "product", ["product", "method", "principle"] as const, "조사 종류"),
        name: str(f.name, 80), what: str(f.what), strengths: str(f.strengths), limits: str(f.limits), difference: str(f.difference),
        source_url: str(f.source_url, 500), source_note: str(f.source_note, 300), sure: oneOf(f.sure ?? "guess", ["checked", "guess"] as const, "확인 여부"),
      };
      if (!v.name) throw bad("무엇을 조사했는지 이름을 적어 줘");
      if (v.source_url && !/^https?:\/\//.test(v.source_url)) throw bad("출처 주소는 http로 시작해야 해");
      if (v.sure === "checked" && !v.source_url && !v.source_note) throw bad("'확인했어'로 하려면 어디서 봤는지(출처)를 적어 줘");
      if (a.id) {
        const id = uuid(a.id);
        const r = await tx`update lab.inv_research set ${tx(v)} where id = ${id} and author = 'child' returning id, project_id`;
        if (!r.length) throw new HttpError(404, "조사 기록을 찾을 수 없어");
        await log(tx, r[0].project_id, "research_edit", id, v.name);
        return r[0];
      }
      const pid = uuid(a.project_id, "project_id");
      if (!(await tx`select 1 from lab.inv_projects where id = ${pid}`).length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      const r = (await tx`insert into lab.inv_research ${tx({ ...v, project_id: pid })} returning id`)[0];
      await log(tx, pid, "research_add", r.id, v.name);
      return r;
    },
    // ---------- 설계(새 버전으로만) ----------
    async "inv.design.save"(tx, a) { return await newDesign(tx, uuid(a.project_id, "project_id"), a.fields ?? {}, true); },
    // ---------- 제작 기록 ----------
    async "inv.build.save"(tx, a) {
      const f = a.fields ?? {};
      const v: Any = { did: str(f.did, 2000), materials: str(f.materials), problem: str(f.problem), solution: str(f.solution), finished: !!f.finished };
      if (!v.did) throw bad("오늘 무엇을 만들었는지 적어 줘");
      if (f.work_on) { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.work_on))) throw bad("날짜 형식이 이상해"); v.work_on = f.work_on; }
      if (a.id) {
        const id = uuid(a.id);
        const r = await tx`update lab.inv_builds set ${tx(v)} where id = ${id} returning id, project_id`;
        if (!r.length) throw new HttpError(404, "제작 기록을 찾을 수 없어");
        await log(tx, r[0].project_id, v.finished ? "build_done" : "build_edit", id, null);
        return r[0];
      }
      const pid = uuid(a.project_id, "project_id");
      const d = a.design_id ? uuid(a.design_id, "design_id") : (await tx`select id from lab.inv_designs where project_id = ${pid} order by version desc limit 1`)[0]?.id;
      if (!d) throw bad("먼저 설계를 하나 남겨 줘");
      const r = (await tx`insert into lab.inv_builds ${tx({ ...v, project_id: pid, design_id: d })} returning id`)[0];
      await log(tx, pid, v.finished ? "build_done" : "build_add", r.id, v.did.slice(0, 60));
      return r;
    },
    // ---------- 실험 ----------
    async "inv.exp.save"(tx, a) {
      const f = a.fields ?? {};
      const v: Any = {
        title: str(f.title, 80), purpose: str(f.purpose), hypothesis: str(f.hypothesis), method: str(f.method), compare: str(f.compare), measures: str(f.measures),
        hazards: Array.isArray(f.hazards) ? [...new Set(f.hazards.map((x: unknown) => oneOf(x, HAZARDS, "위험 표시")))] : [],
      };
      if (!v.title) throw bad("실험 이름을 적어 줘");
      if (!v.purpose) throw bad("무엇을 알아보려는 실험인지(목적) 적어 줘");
      if (a.id) {
        const id = uuid(a.id);
        const r = await tx`update lab.inv_experiments set ${tx(v)} where id = ${id} returning id, project_id`;
        if (!r.length) throw new HttpError(404, "실험을 찾을 수 없어");
        await log(tx, r[0].project_id, "exp_edit", id, v.title);
        return r[0];
      }
      const pid = uuid(a.project_id, "project_id");
      if (!(await tx`select 1 from lab.inv_projects where id = ${pid}`).length) throw new HttpError(404, "프로젝트를 찾을 수 없어");
      const d = a.design_id ? uuid(a.design_id, "design_id") : (await tx`select id from lab.inv_designs where project_id = ${pid} order by version desc limit 1`)[0]?.id ?? null;
      const r = (await tx`insert into lab.inv_experiments ${tx({ ...v, project_id: pid, design_id: d })} returning id`)[0];
      await log(tx, pid, "exp_add", r.id, v.title);
      return r;
    },
    async "inv.exp.result"(tx, a) {
      const id = uuid(a.id);
      const e = await expOwner(tx, id);
      const result = str(a.result), interpretation = str(a.interpretation);
      if (!result) throw bad("실험 결과를 적어 줘");
      if (!(await tx`select 1 from lab.inv_trials where experiment_id = ${id}`).length) throw bad("실험 기록(회차)이 하나는 있어야 결과를 정리할 수 있어");
      await tx`update lab.inv_experiments set result = ${result}, interpretation = ${interpretation} where id = ${id}`;
      await log(tx, e.project_id, "exp_result", id, e.title);
      return { ok: true };
    },
    async "inv.trial.add"(tx, a) {
      const id = uuid(a.experiment_id, "experiment_id");
      const e = await expOwner(tx, id);
      const f = a.fields ?? {};
      const observation = str(f.observation);
      if (!observation) throw bad("무엇을 봤는지(관찰 결과) 적어 줘");
      const ms = list(f.measurements, ["item", "mine", "base", "unit"], 20);
      const round = ((await tx`select max(round) as m from lab.inv_trials where experiment_id = ${id}`)[0].m ?? 0) + 1;
      const v: Any = { experiment_id: id, round, conditions: str(f.conditions), observation, measurements: tx.json(ms), unexpected: str(f.unexpected), cause_guess: str(f.cause_guess) };
      if (f.done_on) { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.done_on))) throw bad("날짜 형식이 이상해"); v.done_on = f.done_on; }
      const r = (await tx`insert into lab.inv_trials ${tx(v)} returning id, round`)[0];
      await log(tx, e.project_id, "trial_add", r.id, `${e.title} ${round}회차`);
      return r;
    },
    // ---------- 개선: 새 설계 버전 + 바꾼 부분·이유 ----------
    async "inv.improve.add"(tx, a) {
      const pid = uuid(a.project_id, "project_id");
      const f = a.fields ?? {};
      const changed = str(f.changed), reason = str(f.reason);
      if (!changed) throw bad("무엇을 바꿨는지 적어 줘");
      if (!reason) throw bad("왜 바꿨는지(실험에서 본 것) 적어 줘");
      const from = (await tx`select id from lab.inv_designs where project_id = ${pid} order by version desc limit 1`)[0];
      if (!from) throw bad("고칠 설계가 아직 없어. 설계부터 남겨 줘");
      const to = await newDesign(tx, pid, { ...(a.design ?? {}), change_reason: reason }, false);
      const r = (await tx`insert into lab.inv_improvements (project_id, from_design_id, to_design_id, changed, reason, expected)
        values (${pid}, ${from.id}, ${to.id}, ${changed}, ${reason}, ${str(f.expected)}) returning id`)[0];
      await log(tx, pid, "improve_add", r.id, changed.slice(0, 60));
      return { id: r.id, design_id: to.id };
    },
    async "inv.improve.retest"(tx, a) {
      const id = uuid(a.id);
      const m = (await tx`select project_id from lab.inv_improvements where id = ${id}`)[0];
      if (!m) throw new HttpError(404, "개선 기록을 찾을 수 없어");
      const exp = a.experiment_id ? uuid(a.experiment_id, "experiment_id") : null;
      if (exp && !(await tx`select 1 from lab.inv_experiments where id = ${exp} and project_id = ${m.project_id}`).length) throw bad("이 프로젝트의 실험이 아니야");
      const note = str(a.note);
      if (!exp && !note) throw bad("다시 실험한 결과를 적거나 실험을 골라 줘");
      await tx`update lab.inv_improvements set retest_experiment_id = ${exp}, retest_note = ${note} where id = ${id}`;
      await log(tx, m.project_id, "improve_retest", id, null);
      return { ok: true };
    },
    // ---------- AI 발명 코치: 요청은 쌓이고, 부모 승인 뒤에만 답이 보인다 ----------
    async "inv.coach.ask"(tx, a) {
      const tk = oneOf(a.target_kind, COACH_TARGETS, "무엇을 봐 달라는지");
      const tid = uuid(a.target_id, "target_id");
      const question = str(a.question, 1000);
      if ((await tx`select 1 from lab.inv_coach where target_id = ${tid} and target_kind = ${tk} and status in ('waiting','drafted')`).length) throw bad("이건 이미 코치한테 물어봤어. 답이 오면 알려 줄게");
      if ((await tx`select count(*)::int as n from lab.inv_coach where status in ('waiting','drafted')`)[0].n >= 5) throw bad("기다리는 질문이 5개야. 답이 오면 또 물어봐");
      const { project_id, context } = await coachContext(tx, tk, tid);
      const kind = tk === "project" ? "question" : tk;
      const r = (await tx`insert into lab.inv_coach (project_id, target_kind, target_id, kind, question, context) values (${project_id}, ${tk}, ${tid}, ${kind}, ${question}, ${tx.json(context)}) returning id`)[0];
      await log(tx, project_id, "coach_ask", r.id, question ?? null);
      return r;
    },
    async "inv.coach.list"(tx, a) { return await coachRows(tx, a, false); },
    async "inv.coach.seen"(tx, a) {
      await tx`update lab.inv_coach set seen_at = now() where id = ${uuid(a.id)} and status = 'approved' and seen_at is null`;
      return { ok: true };
    },
    // ---------- 사진·그림 첨부(비공개 저장소 lab-files) ----------
    async "inv.file.add"(tx, a) {
      const kind = oneOf(a.owner_kind, FILE_KINDS, "첨부 위치");
      const ownerId = uuid(a.owner_id, "owner_id");
      const owner = (await ({
        inv_problem: () => tx`select project_id from lab.inv_problems where id = ${ownerId}`,
        inv_idea: () => tx`select i.project_id from lab.inv_idea_versions v join lab.inv_ideas i on i.id = v.idea_id where v.id = ${ownerId}`,
        inv_research: () => tx`select project_id from lab.inv_research where id = ${ownerId}`,
        inv_design: () => tx`select project_id from lab.inv_designs where id = ${ownerId}`,
        inv_build: () => tx`select project_id from lab.inv_builds where id = ${ownerId}`,
        inv_trial: () => tx`select e.project_id from lab.inv_trials t join lab.inv_experiments e on e.id = t.experiment_id where t.id = ${ownerId}`,
        inv_improvement: () => tx`select project_id from lab.inv_improvements where id = ${ownerId}`,
      }[kind])())[0];
      if (!owner) throw new HttpError(404, "붙일 곳을 찾을 수 없어");
      const n = (await tx`select count(*)::int as n from lab.attachments where owner_kind = ${kind} and owner_id = ${ownerId}`)[0].n;
      if (n >= 10) throw bad("한 기록에 첨부는 10개까지야");
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(a.data_url ?? ""));
      if (!m) throw bad("사진(jpg·png·webp)만 올릴 수 있어");
      const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      if (bytes.length > 8 * 1024 * 1024) throw bad("파일이 너무 커(8MB까지)");
      const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[m[1]];
      const path = `invention/${kind}/${ownerId}/${crypto.randomUUID()}.${ext}`;
      await h.storagePut(path, bytes, m[1]);
      return (await tx`insert into lab.attachments (inv_project_id, owner_kind, owner_id, storage_path, mime, size_bytes, caption, drawing, author)
        values (${owner.project_id ?? null}, ${kind}, ${ownerId}, ${path}, ${m[1]}, ${bytes.length}, ${str(a.caption, 200)}, ${!!a.drawing}, 'child') returning id`)[0];
    },
    // 사진은 올린 지 7일 안에만 지울 수 있다(기존 시윤랩과 같은 규칙)
    async "inv.file.remove"(tx, a) {
      const id = uuid(a.id);
      const r = (await tx`select storage_path, author, created_at, owner_kind from lab.attachments where id = ${id}`)[0];
      if (!r || r.author !== "child" || !String(r.owner_kind).startsWith("inv_")) throw new HttpError(404, "첨부를 찾을 수 없어");
      if (Date.now() - new Date(r.created_at).getTime() > 7 * 86400_000) throw bad("일주일이 지난 첨부는 지울 수 없어");
      await tx`delete from lab.attachments where id = ${id}`;
      if (r.storage_path) await h.storageDel(r.storage_path);
      return { ok: true };
    },
  };

  // 부모: 보기 + 안전 확인만(아이디어·설계·결정은 시윤이 몫).
  const parent: Record<string, Op> = {
    ...shared,
    async "inv.coach.list"(tx, a) { return await coachRows(tx, a, true); },
    // 부모: AI 답 초안을 그대로 승인하거나 반려(이유). 답을 대신 고쳐 쓰지 않는다(AI·부모 글 구분 유지).
    async "inv.coach.decide"(tx, a) {
      const id = uuid(a.id);
      const d = oneOf(a.decision, ["approve", "reject"] as const, "결정");
      const note = str(a.note, 1000);
      const c = (await tx`select status, project_id from lab.inv_coach where id = ${id}`)[0];
      if (!c) throw new HttpError(404, "코치 요청을 찾을 수 없어요");
      if (d === "approve" && c.status !== "drafted") throw bad("아직 AI 답 초안이 없어요. 'AI 요청 처리해줘'로 먼저 답을 만들어 주세요");
      if (d === "reject" && !note) throw bad("반려 이유를 적어 주세요(시윤이에게는 안 보여요)");
      await tx`update lab.inv_coach set status = ${d === "approve" ? "approved" : "rejected"}, parent_note = ${note} where id = ${id}`;
      // 반려는 시윤이 활동 기록에 남기지 않는다(코치 요청 표에는 이유와 함께 남음). 시윤이는 같은 걸 다시 물어볼 수 있다.
      if (d === "approve") await tx`insert into lab.inv_events (project_id, kind, ref_id, note, actor) values (${c.project_id}, 'coach_ok', ${id}, null, 'parent')`;
      return { ok: true };
    },
    async "inv.safety.check"(tx, a) {
      const decision = oneOf(a.decision, ["ok", "hold"] as const, "안전 확인");
      const note = str(a.note, 1000);
      if (decision === "hold" && !note) throw bad("무엇이 걱정되는지(어떻게 바꾸면 되는지) 적어 주세요");
      const design_id = a.design_id ? uuid(a.design_id, "design_id") : null;
      const experiment_id = a.experiment_id ? uuid(a.experiment_id, "experiment_id") : null;
      if (!design_id === !experiment_id) throw bad("설계 또는 실험 하나를 골라 주세요");
      const own = design_id ? (await tx`select project_id, title from lab.inv_designs where id = ${design_id}`)[0] : (await tx`select project_id, title from lab.inv_experiments where id = ${experiment_id}`)[0];
      if (!own) throw new HttpError(404, "대상을 찾을 수 없어요");
      const r = (await tx`insert into lab.inv_safety (design_id, experiment_id, decision, note) values (${design_id}, ${experiment_id}, ${decision}, ${note}) returning id`)[0];
      await tx`insert into lab.inv_events (project_id, kind, ref_id, note, actor) values (${own.project_id}, ${decision === "ok" ? "safety_ok" : "safety_hold"}, ${design_id ?? experiment_id}, ${note ?? own.title}, 'parent')`;
      return r;
    },
  };
  return { child, parent };
}
