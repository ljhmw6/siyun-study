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
const FILE_KINDS = ["inv_problem", "inv_idea"] as const; // Phase 2에서 설계·제작·실험 추가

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
    if (p.status === "idea") {
      if (!p.cause) return "문제가 왜 생기는지(원인)부터 적어 보기";
      if (p.ideas === 0) return "해결 아이디어 하나 적어 보기";
      if (p.ideas < 3) return `다른 해결 방법도 생각해 보기 (지금 ${p.ideas}개)`;
      if (!p.final_idea_id) return "아이디어를 비교하고 최종 하나 고르기";
      return "기존 제품 조사 단계로 넘어가기";
    }
    return "이 단계 기록 칸은 곧 열려. 지금은 아이디어를 다듬어 봐";
  }

  async function projects(tx: Tx, id?: string) {
    const rows = await tx`select p.*,
        (select count(*)::int from lab.inv_ideas i where i.project_id = p.id and i.status = 'active') as ideas,
        (select count(*)::int from lab.inv_problems q where q.project_id = p.id) as problems,
        (select title from lab.inv_idea_versions v where v.idea_id = p.final_idea_id order by version desc limit 1) as final_title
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
        0 as builds,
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
    // ---------- 사진·그림 첨부(비공개 저장소 lab-files) ----------
    async "inv.file.add"(tx, a) {
      const kind = oneOf(a.owner_kind, FILE_KINDS, "첨부 위치");
      const ownerId = uuid(a.owner_id, "owner_id");
      const owner = kind === "inv_problem"
        ? (await tx`select project_id from lab.inv_problems where id = ${ownerId}`)[0]
        : (await tx`select i.project_id from lab.inv_idea_versions v join lab.inv_ideas i on i.id = v.idea_id where v.id = ${ownerId}`)[0];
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

  // 부모: Phase 1은 보기만(아이디어·결정은 시윤이 몫). 안전 확인·메모는 Phase 2·5에서.
  return { child, parent: { ...shared } };
}
