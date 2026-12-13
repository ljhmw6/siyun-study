"use client";
// 시윤랩 발명 연구소(Invention Lab). 아이 화면과 부모 화면(ro = 보기만)이 같은 조각을 쓴다.
// 원칙: 시윤이가 쓴 내용만 저장, 규칙 코치는 질문만, 아이디어는 버전으로 쌓이고, 최종 선택은 시윤이가 한다.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CoachBox, Panel, Title } from "./bits";
import { Btn, Field, inputCls } from "@/components/ui";
import { shrinkPhoto } from "@/lib/api";
import {
  coachIdeas, coachProblem, coachProject, EVENT_LABEL, FIELD_LABEL, FREQ, FREQ_LABEL, INV_FIELDS, INV_MENU, INV_NAME, INV_STAGES,
  INV_STATUS_LABEL, INV_STATUS_TONE, LEVEL, LEVEL_LABEL, LEVEL_TONE, nextStage, PROBLEM_FIELDS, REVIEW,
} from "@/lib/invention";
import { MakeRoom, ParentChecks, ResearchPanel, TestRoom, WorkSummary } from "./invent2";
import { CoachInbox, CoachThread, ParentCoach } from "./invent3";

export type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Api = (op: string, args?: Any) => Promise<Any>;
export type Say = (m: string | null) => void;
export type Go = (sub: string, id?: string | null) => void;
export type Ctx = { api: Api; say: Say; go: Go; ro?: boolean };

export const md = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
export const mdt = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const err = (say: Say) => (e: unknown) => say((e as Error).message);

export function useLoad<T>(fn: () => Promise<T>, say: Say): [T | null, () => void] {
  const [d, setD] = useState<T | null>(null);
  const load = useCallback(() => { fn().then(setD).catch(err(say)); }, [fn, say]);
  useEffect(() => { load(); }, [load]);
  return [d, load];
}

export function InvChip({ s }: { s: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${INV_STATUS_TONE[s] ?? "bg-slate-100"}`}>{INV_STATUS_LABEL[s] ?? s}</span>;
}
function InvStageBar({ status, hold }: { status: string; hold?: string | null }) {
  const cur = status === "on_hold" ? hold ?? "idea" : status;
  const at = INV_STAGES.findIndex(([k]) => k === cur);
  return (
    <ol className="flex gap-1 overflow-x-auto pb-1">
      {INV_STAGES.map(([k, l], n) => <li key={k} className={`flex min-w-14 flex-1 items-center justify-center rounded-lg px-1 py-1.5 text-center text-xs font-semibold ${n < at ? "bg-amber-100 text-amber-800" : n === at ? (status === "on_hold" ? "bg-zinc-400 text-white" : "bg-slate-900 text-white") : "bg-slate-100 text-slate-400"}`}>{l}</li>)}
    </ol>
  );
}
export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="rounded-2xl border-2 border-dashed border-slate-200 px-5 py-6 text-center text-slate-500">{children}{action && <div className="mt-3">{action}</div>}</div>;
}
export function Thumbs({ files }: { files: Any[] }) {
  if (!files?.length) return null;
  return <div className="mt-2 flex flex-wrap gap-2">{files.map((f) => f.url && <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="relative block"><img src={f.url} alt={f.caption ?? "첨부"} className="h-20 w-20 rounded-xl border border-slate-200 object-cover" />{f.drawing && <span className="absolute bottom-1 left-1 rounded bg-white/90 px-1 text-[10px] font-bold text-slate-600">그림</span>}</a>)}</div>;
}

// ---------- 그림판: 손가락·펜으로 간단히 그리기 → PNG ----------
function DrawPad({ onSave, close }: { onSave: (dataUrl: string) => void; close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState("#0f172a");
  const [erase, setErase] = useState(false);
  const last = useRef<[number, number] | null>(null);
  const drew = useRef(false);
  useEffect(() => { const c = ref.current!; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }, []);
  const pos = (e: React.PointerEvent) => { const c = ref.current!; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)] as [number, number]; };
  const move = (e: React.PointerEvent) => {
    if (!last.current) return;
    const x = ref.current!.getContext("2d")!; const p = pos(e);
    x.strokeStyle = erase ? "#fff" : color; x.lineWidth = erase ? 28 : 5; x.lineCap = "round"; x.lineJoin = "round";
    x.beginPath(); x.moveTo(...last.current); x.lineTo(...p); x.stroke(); last.current = p; drew.current = true;
  };
  const clear = () => { const c = ref.current!; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); drew.current = false; };
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-4 shadow-2xl">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <b className="flex-1 text-lg">그림으로 그려 보기</b>
          {[["#0f172a", "검정"], ["#2563eb", "파랑"], ["#dc2626", "빨강"]].map(([c, l]) => <button key={c} aria-label={l} onClick={() => { setColor(c); setErase(false); }} className={`h-10 w-10 rounded-full ring-2 ${!erase && color === c ? "ring-slate-900 ring-offset-2" : "ring-slate-200"}`} style={{ background: c }} />)}
          <button onClick={() => setErase(!erase)} className={`min-h-10 rounded-xl px-3 font-semibold ${erase ? "bg-slate-900 text-white" : "bg-slate-100"}`}>지우개</button>
          <button onClick={clear} className="min-h-10 rounded-xl bg-slate-100 px-3 font-semibold">다 지우기</button>
        </div>
        <canvas ref={ref} width={1000} height={680} className="w-full touch-none rounded-2xl border border-slate-200 bg-white"
          onPointerDown={(e) => { (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId); last.current = pos(e); }} onPointerMove={move} onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} />
        <div className="mt-3 flex gap-2"><Btn onClick={() => { if (!drew.current) return; onSave(ref.current!.toDataURL("image/png")); close(); }}>이 그림 붙이기</Btn><Btn kind="ghost" onClick={close}>닫기</Btn></div>
      </div>
    </div>
  );
}

// 사진·그림 모으기(저장 전에 미리 보기). items: {data_url, drawing}
export function Attach({ items, setItems, say }: { items: Any[]; setItems: (v: Any[]) => void; say: Say }) {
  const [draw, setDraw] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-slate-100 px-4 font-semibold text-slate-700">📷 사진 붙이기
          <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { try { const add: Any[] = []; for (const x of [...(e.target.files ?? [])]) add.push({ data_url: await shrinkPhoto(x), drawing: false }); setItems([...items, ...add]); } catch (er) { say((er as Error).message); } e.target.value = ""; }} />
        </label>
        <button onClick={() => setDraw(true)} className="min-h-11 rounded-xl bg-slate-100 px-4 font-semibold text-slate-700">✏️ 그림 그리기</button>
      </div>
      {items.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{items.map((it, n) => <div key={n} className="relative"><img src={it.data_url} alt="" className="h-20 w-20 rounded-xl border object-cover" /><button onClick={() => setItems(items.filter((_, k) => k !== n))} className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-slate-900 text-sm text-white">✕</button></div>)}</div>}
      {draw && <DrawPad onSave={(u) => setItems([...items, { data_url: u, drawing: true }])} close={() => setDraw(false)} />}
    </div>
  );
}
export async function upload(api: Api, owner_kind: string, owner_id: string, items: Any[]) {
  for (const it of items) await api("inv.file.add", { owner_kind, owner_id, data_url: it.data_url, drawing: it.drawing, caption: it.caption });
}

// ================= 전체 틀 =================
export function InventLab({ api, say, ro, start }: { api: Api; say: Say; ro?: boolean; start?: string }) {
  const startProject = start?.startsWith("project:") ? start.slice(8) : null;
  const [sub, setSub] = useState(start === "problem-new" ? "problems" : startProject ? "projects" : "dash");
  const [openId, setOpenId] = useState<string | null>(startProject);
  const [newNote, setNewNote] = useState(start === "problem-new");
  const go: Go = (s, id = null) => { setSub(s); setOpenId(id); setNewNote(false); window.scrollTo(0, 0); };
  const c: Ctx = { api, say, go, ro };
  return (
    <div>
      <div className={`${ro ? "" : "-mx-4 px-4"} mb-4 rounded-none bg-amber-50 py-3 ring-1 ring-amber-200 sm:mx-0 sm:rounded-2xl sm:px-4 print:hidden`}>
        <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-lg">💡</span><b className="text-lg text-amber-950">{INV_NAME}</b><span className="hidden text-sm text-amber-800 sm:inline">{ro ? "시윤이가 기록한 그대로 보여요" : "불편함을 찾고, 직접 해결해 보는 곳"}</span></div>
        <nav className="-mx-1 mt-2 flex gap-1 overflow-x-auto xl:flex-wrap">
          {INV_MENU.map(([k, l, s, i]) => <button key={k} onClick={() => go(k)} className={`flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-3 font-semibold ${sub === k ? "bg-amber-400 text-amber-950" : "text-amber-900/70 hover:bg-amber-100"}`}><span>{i}</span><span className="text-sm sm:hidden">{s}</span><span className="hidden text-sm sm:inline">{l}</span></button>)}
        </nav>
      </div>
      {sub === "dash" && <Dash {...c} />}
      {sub === "problems" && <Problems {...c} startNew={newNote} />}
      {sub === "ideas" && <IdeasLab {...c} initial={openId} />}
      {sub === "make" && <MakeRoom {...c} initial={openId} />}
      {sub === "test" && <TestRoom {...c} initial={openId} />}
      {sub === "projects" && (openId ? <ProjectDetail {...c} id={openId} back={() => setOpenId(null)} /> : <Projects {...c} />)}
      {sub === "contests" && <Contests ro={ro} />}
      {sub === "record" && <Record {...c} />}
    </div>
  );
}

// ================= 대시보드 =================
function Dash({ api, say, go, ro }: Ctx) {
  const fn = useCallback(() => api("inv.home"), [api]);
  const [d] = useLoad<Any>(fn, say);
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const active = d.projects.filter((p: Any) => p.status !== "done");
  const done = d.projects.filter((p: Any) => p.status === "done");
  const nothing = !d.projects.length && !d.problems.length;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">{ro ? "발명 연구소 현황" : "오늘은 뭐가 불편했어?"}</h1>
      {nothing && !ro && <button onClick={() => go("problems")} className="mt-3 w-full rounded-2xl bg-amber-400 px-5 py-4 text-left text-amber-950"><b>첫 발명은 ‘불편함 찾기’부터!</b> 생활하다가 불편했던 것 하나를 문제 노트에 적어 봐 →</button>}
      {nothing && ro && <Empty>아직 시윤이가 쓴 발명 기록이 없어요.</Empty>}
      {ro && <ParentChecks api={api} say={say} go={go} />}
      {ro && <ParentCoach api={api} say={say} />}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <Title right={!ro && <Btn size="sm" kind="sub" onClick={() => go("projects")}>프로젝트</Btn>}>진행 중인 발명 프로젝트</Title>
          {active.length ? <div className="grid grid-cols-1 gap-3">{active.map((p: Any) => <ProjectRow key={p.id} p={p} onClick={() => go("projects", p.id)} />)}</div>
            : <Empty>진행 중인 발명 프로젝트가 없어.{!ro && " 문제 노트에서 '이걸로 프로젝트 만들기'를 눌러 시작해."}</Empty>}
          <Title right={!ro && <Btn size="sm" kind="sub" onClick={() => go("problems")}>＋ 노트</Btn>}>최근 문제 발견 노트</Title>
          {d.problems.length ? <div className="grid gap-2 sm:grid-cols-2">{d.problems.map((q: Any) => (
            <button key={q.id} onClick={() => go("problems")} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm">
              <div className="flex items-center gap-2"><span className="text-sm font-semibold text-slate-400">{q.kind === "observe" ? "🔍 관찰" : "😣 불편"} · {md(q.created_at)}</span>{q.ideas > 0 && <span className="ml-auto text-sm font-semibold text-amber-700">아이디어 {q.ideas}</span>}</div>
              <p className="mt-0.5 truncate font-bold">{q.title}</p>
              {q.project_title && <p className="truncate text-sm text-teal-700">▤ {q.project_title}</p>}
            </button>))}</div> : <Empty>아직 노트가 없어.</Empty>}
          <Title right={!ro && <Btn size="sm" kind="sub" onClick={() => go("ideas")}>아이디어 연구실</Btn>}>아이디어 목록</Title>
          {d.ideas.length ? <div className="flex flex-wrap gap-2">{d.ideas.map((i: Any) => <span key={i.id} className={`rounded-xl px-3 py-2 text-sm font-semibold ${i.chosen ? "bg-amber-400 text-amber-950" : "bg-white ring-1 ring-slate-200"}`}>{i.chosen && "★ "}{i.title}<span className="ml-1 font-normal text-slate-500">· {i.of_title}</span></span>)}</div> : <Empty>아이디어가 아직 없어.</Empty>}
          <Title right={!ro && <Btn size="sm" kind="sub" onClick={() => go("make")}>설계·제작실</Btn>}>제작 진행 · 실험과 개선 기록</Title>
          <WorkSummary projects={d.projects} go={go} />
          {done.length > 0 && <><Title>완료한 발명 프로젝트</Title><div className="grid gap-3">{done.map((p: Any) => <ProjectRow key={p.id} p={p} onClick={() => go("projects", p.id)} />)}</div></>}
        </div>
        <aside className="grid gap-4">
          {!ro && <CoachInbox api={api} say={say} go={go} />}
          <Panel>
            <b className="text-slate-800">다음에 할 일</b>
            {active.length ? <ul className="mt-2 grid gap-2">{active.slice(0, 4).map((p: Any) => <li key={p.id}><button onClick={() => go("projects", p.id)} className="w-full rounded-xl bg-amber-50 px-3 py-2 text-left"><span className="block truncate text-sm text-slate-500">{p.title}</span><b className="text-amber-900">{p.next}</b></button></li>)}</ul>
              : <p className="mt-2 text-slate-600">{d.counts.problems < 10 ? `불편함 찾기 ${d.counts.problems}/10. 오늘 불편했던 걸 하나 적어 봐.` : "노트 중 하나를 골라 프로젝트로 만들어 봐."}</p>}
          </Panel>
          <RoadmapCard stages={d.roadmap} compact />
          <Panel>
            <b className="text-slate-800">최근 활동</b>
            {d.events.length ? <ul className="mt-2 grid gap-1.5 text-sm">{d.events.slice(0, 6).map((e: Any) => <li key={e.id} className="flex gap-2"><span className="shrink-0 text-slate-400">{md(e.created_at)}</span><span className="min-w-0">{eventText(e)}{e.project_title && <span className="text-slate-400"> · {e.project_title}</span>}</span></li>)}</ul> : <p className="mt-2 text-slate-500">아직 없어.</p>}
          </Panel>
        </aside>
      </div>
    </>
  );
}
function eventText(e: Any) {
  if (e.kind === "status") return `${INV_STATUS_LABEL[e.from_status] ?? e.from_status} → ${INV_STATUS_LABEL[e.to_status] ?? e.to_status}${e.note ? ` (${e.note})` : ""}`;
  return `${EVENT_LABEL[e.kind] ?? e.kind}${e.note && ["problem_add", "observe_add", "idea_add", "idea_version"].includes(e.kind) ? `: ${e.note}` : ""}`;
}
function ProjectRow({ p, onClick }: { p: Any; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm">
      <div className="flex flex-wrap items-center gap-2"><b className="min-w-0 flex-1 truncate text-lg">{p.title}</b><InvChip s={p.status} /></div>
      <p className="text-sm text-slate-500">{FIELD_LABEL[p.field]} · 아이디어 {p.ideas}개{p.final_title ? ` · ★ ${p.final_title}` : ""}</p>
      <div className="mt-2"><InvStageBar status={p.status} hold={p.hold_from} /></div>
      {p.status !== "done" && <p className="mt-1 text-sm font-semibold text-amber-800">👉 {p.next}</p>}
    </button>
  );
}

// 2027 운영 계획: 실제 기록 수로 채운다
function RoadmapCard({ stages, compact }: { stages: Any[]; compact?: boolean }) {
  if (!stages?.length) return null;
  const cur = stages.find((s) => s.current) ?? stages[0];
  const list = compact ? [cur] : stages;
  const per = (s: Any) => `${Number(s.period_from.slice(5, 7))}월~${s.period_to.slice(0, 4) !== s.period_from.slice(0, 4) ? `${s.period_to.slice(2, 4)}년 ` : ""}${Number(s.period_to.slice(5, 7))}월`;
  return (
    <Panel>
      <b className="text-slate-800">{stages[0].plan}</b>
      <div className="mt-2 grid gap-3">
        {list.map((s) => (
          <div key={s.id} className={`rounded-xl p-3 ${s.id === cur.id ? "bg-amber-50 ring-1 ring-amber-200" : "bg-slate-50"}`}>
            <p className="text-sm text-slate-500">{s.stage}단계 · {per(s)}{s.id === cur.id && <b className="ml-1 text-amber-700">지금</b>}</p>
            <p className="font-bold">{s.title}</p>
            <ul className="mt-1.5 grid gap-1.5">
              {s.goals.map((g: Any) => (
                <li key={g.key} className="text-sm">
                  {g.metric === "fields" ? <span>{g.label}: <b>{(g.have ?? []).length ? (g.have as string[]).map((f) => FIELD_LABEL[f]).join(", ") : "아직 없음"}</b></span>
                    : g.target ? <div><div className="flex justify-between"><span>{g.label}</span><b>{g.have ?? 0}/{g.target}{g.metric === "builds" && <span className="font-normal text-slate-400"> (완성한 것)</span>}</b></div><div className="mt-0.5 h-1.5 rounded-full bg-slate-200"><div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${Math.min(100, ((g.have ?? 0) / g.target) * 100)}%` }} /></div></div>
                    : <span className="text-slate-600">· {g.label}</span>}
                </li>
              ))}
            </ul>
            {s.note && <p className="mt-1.5 text-xs text-slate-500">{s.note}</p>}
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ================= 문제 발견 노트 =================
function Problems({ api, say, go, ro, startNew }: Ctx & { startNew?: boolean }) {
  const fn = useCallback(() => api("inv.problem.list"), [api]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  const [edit, setEdit] = useState<Any | null>(startNew ? { kind: "problem" } : null);
  const [kind, setKind] = useState("all");
  if (edit) return <ProblemForm api={api} say={say} init={edit} close={() => setEdit(null)} saved={() => { setEdit(null); load(); }} />;
  if (!rows) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const list = rows.filter((r) => kind === "all" || r.kind === kind);
  const n = (k: string) => rows.filter((r) => r.kind === k).length;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="flex-1 text-2xl font-extrabold tracking-tight">문제 발견 노트</h1>
        {!ro && <><Btn onClick={() => setEdit({ kind: "problem" })}>😣 불편함 적기</Btn><Btn kind="sub" onClick={() => setEdit({ kind: "observe" })}>🔍 발명품 관찰</Btn></>}
      </div>
      <p className="mt-1 text-slate-600">불편함 {n("problem")}개 · 관찰 {n("observe")}개</p>
      <div className="mt-3 flex gap-1">{[["all", "전부"], ["problem", "불편함"], ["observe", "관찰"]].map(([k, l]) => <button key={k} onClick={() => setKind(k)} className={`min-h-10 rounded-lg px-3 font-semibold ${kind === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>)}</div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {list.map((q) => <ProblemCard key={q.id} q={q} ro={ro} onEdit={() => setEdit(q)} go={go} api={api} say={say} reload={load} />)}
      </div>
      {!list.length && <Empty>{ro ? "아직 노트가 없어요." : "아직 없어. 오늘 '어? 불편하네' 싶었던 걸 적어 봐."}</Empty>}
    </>
  );
}
function ProblemCard({ q, ro, onEdit, go, api, say, reload }: { q: Any; ro?: boolean; onEdit: () => void; go: Go; api: Api; say: Say; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [mk, setMk] = useState(false);
  const fields = PROBLEM_FIELDS[q.kind as "problem" | "observe"].slice(1);
  return (
    <Panel className="!p-4">
      <button onClick={() => setOpen(!open)} className="w-full text-left">
        <div className="flex items-center gap-2 text-sm text-slate-500"><span className="font-semibold">{q.kind === "observe" ? "🔍 발명품 관찰" : "😣 불편함"}</span><span>{md(q.created_at)}</span>{q.frequency && <span>· {FREQ_LABEL[q.frequency]}</span>}<span className="ml-auto">{open ? "접기 ▲" : "펼치기 ▼"}</span></div>
        <p className="mt-0.5 text-lg font-bold">{q.title}</p>
        {!open && q.discomfort && <p className="line-clamp-2 text-slate-600">{q.discomfort}</p>}
      </button>
      {open && <dl className="mt-2 grid gap-1.5">{fields.map(([k, l]) => q[k] ? <div key={k}><dt className="text-sm text-slate-400">{l}</dt><dd className="whitespace-pre-wrap">{q[k]}</dd></div> : null)}</dl>}
      <Thumbs files={q.files} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {q.project_title ? <button onClick={() => go("projects", q.project_id)} className="rounded-lg bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-800">▤ {q.project_title}</button>
          : q.kind === "problem" && !ro && <Btn size="sm" onClick={() => setMk(true)}>이걸로 프로젝트 만들기</Btn>}
        {q.kind === "problem" && <Btn size="sm" kind="soft" onClick={() => go("ideas", q.project_id ? `p:${q.project_id}` : `q:${q.id}`)}>아이디어 {q.ideas}개 {ro ? "보기" : "→"}</Btn>}
        {!ro && <Btn size="sm" kind="ghost" onClick={onEdit}>고치기</Btn>}
      </div>
      {open && q.kind === "problem" && <CoachThread api={api} say={say} ro={ro} kind="problem" id={q.id} />}
      {mk && <NewProject api={api} say={say} from={q} close={() => setMk(false)} done={(id) => { setMk(false); reload(); go("projects", id); }} />}
    </Panel>
  );
}
function ProblemForm({ api, say, init, close, saved }: { api: Api; say: Say; init: Any; close: () => void; saved: () => void }) {
  const kind: "problem" | "observe" = init.kind ?? "problem";
  const [f, setF] = useState<Any>(() => ({ ...init }));
  const [files, setFiles] = useState<Any[]>([]);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const coach = useMemo(() => coachProblem(f, kind), [f, kind]);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  async function save() {
    try {
      const r = await api("inv.problem.save", { id: init.id, kind, fields: f });
      await upload(api, "inv_problem", r.id, files);
      say(init.id ? "고쳤어" : kind === "observe" ? "관찰 노트를 남겼어" : "문제 노트를 남겼어! 좋은 발견이야");
      saved();
    } catch (e) { say((e as Error).message); }
  }
  return (
    <>
      <button onClick={close} className="mb-2 font-semibold text-slate-500">← 노트 목록</button>
      <h1 className="text-2xl font-extrabold tracking-tight">{kind === "observe" ? "🔍 기존 발명품 관찰" : "😣 문제 발견 노트"}</h1>
      <p className="mt-1 text-slate-600">{kind === "observe" ? "주변 발명품이 어떤 불편을 해결하는지 살펴봐." : "모든 칸을 다 채우지 않아도 돼. 생각나는 만큼 써."}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <Panel>
          <div className="grid gap-4">
            {PROBLEM_FIELDS[kind].map(([k, l, hint, req]) => (
              <div key={k} ref={(el) => { refs.current[k] = el; }}>
                <Field label={`${l}${req ? " *" : ""}`}>
                  {k === "title" ? <input className={inputCls} value={f[k] ?? ""} placeholder={hint} maxLength={80} onChange={(e) => set(k, e.target.value)} />
                    : <textarea className={inputCls} rows={2} value={f[k] ?? ""} placeholder={hint} onChange={(e) => set(k, e.target.value)} />}
                </Field>
                {k === "who" && kind === "problem" && <div ref={(el) => { refs.current.frequency = el; }} className="mt-3"><p className="mb-1.5 font-semibold text-slate-700">얼마나 자주 생겨?</p><div className="flex flex-wrap gap-1.5">{FREQ.map(([v, t]) => <button key={v} onClick={() => set("frequency", f.frequency === v ? null : v)} className={`min-h-11 rounded-xl px-4 font-semibold ${f.frequency === v ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{t}</button>)}</div></div>}
              </div>
            ))}
            {!init.id && <div><p className="mb-1.5 font-semibold text-slate-700">사진·그림</p><Attach items={files} setItems={setFiles} say={say} /></div>}
            {init.id && init.files?.length > 0 && <Thumbs files={init.files} />}
          </div>
          <div className="mt-5 flex gap-2"><Btn onClick={save}>{init.id ? "고친 내용 저장" : "노트 남기기"}</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
        </Panel>
        <div className="lg:sticky lg:top-20"><CoachBox items={coach} onFocus={(k) => k && refs.current[k]?.scrollIntoView({ behavior: "smooth", block: "center" })} /><p className="mt-2 px-1 text-sm text-slate-500">코치는 질문만 해. 문제는 네가 찾은 그대로 적으면 돼.</p></div>
      </div>
    </>
  );
}

// ================= 발명 프로젝트 =================
function NewProject({ api, say, from, close, done }: { api: Api; say: Say; from?: Any; close: () => void; done: (id: string) => void }) {
  const [f, setF] = useState<Any>({ title: from?.title ?? "", field: "unknown", problem: from?.discomfort ?? "", place: from?.situation ?? "", cause: from?.why_uncomfortable ?? "", why: from?.my_reason ?? "" });
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="mx-auto my-6 max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-extrabold">새 발명 프로젝트</h2>
        {from && <p className="mt-1 text-sm text-slate-500">문제 노트 「{from.title}」에서 가져왔어. 고쳐도 돼.</p>}
        <ProjectFields f={f} setF={setF} />
        <div className="mt-5 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.project.create", { problem_id: from?.id, fields: f }); say("발명 프로젝트를 만들었어!"); done(r.id); } catch (e) { say((e as Error).message); } }}>만들기</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
      </div>
    </div>
  );
}
function ProjectFields({ f, setF }: { f: Any; setF: (v: Any) => void }) {
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <div className="mt-4 grid gap-4">
      <Field label="프로젝트 이름 *"><input className={inputCls} value={f.title ?? ""} maxLength={80} onChange={(e) => set("title", e.target.value)} /></Field>
      <div><p className="mb-1.5 font-semibold text-slate-700">발명 분야</p><div className="grid gap-1.5 sm:grid-cols-2">{INV_FIELDS.map(([k, l, h]) => <button key={k} onClick={() => set("field", k)} className={`rounded-xl px-3 py-2 text-left ${f.field === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}><b>{l}</b><span className={`block text-xs ${f.field === k ? "text-slate-300" : "text-slate-500"}`}>{h}</span></button>)}</div></div>
      <Field label="발견한 문제 *"><textarea className={inputCls} rows={2} value={f.problem ?? ""} onChange={(e) => set("problem", e.target.value)} /></Field>
      <Field label="문제를 발견한 장소·상황"><textarea className={inputCls} rows={2} value={f.place ?? ""} onChange={(e) => set("place", e.target.value)} /></Field>
      <Field label="문제가 생기는 원인"><textarea className={inputCls} rows={2} value={f.cause ?? ""} placeholder="네 생각대로. 틀려도 괜찮아" onChange={(e) => set("cause", e.target.value)} /></Field>
      <Field label="해결하고 싶은 이유"><textarea className={inputCls} rows={2} value={f.why ?? ""} onChange={(e) => set("why", e.target.value)} /></Field>
    </div>
  );
}
function Projects({ api, say, go, ro }: Ctx) {
  const fn = useCallback(() => api("inv.project.list"), [api]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  const [mk, setMk] = useState(false);
  if (!rows) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2"><h1 className="flex-1 text-2xl font-extrabold tracking-tight">발명 프로젝트</h1>{!ro && <Btn kind="sub" onClick={() => setMk(true)}>＋ 새 프로젝트</Btn>}</div>
      {!ro && <p className="mt-1 text-slate-600">문제 노트에서 ‘이걸로 프로젝트 만들기’를 누르면 노트 내용이 그대로 들어가.</p>}
      <div className="mt-4 grid gap-3 lg:grid-cols-2">{rows.map((p) => <ProjectRow key={p.id} p={p} onClick={() => go("projects", p.id)} />)}</div>
      {!rows.length && <Empty>아직 발명 프로젝트가 없어.</Empty>}
      {mk && <NewProject api={api} say={say} close={() => setMk(false)} done={(id) => { setMk(false); load(); go("projects", id); }} />}
    </>
  );
}
function ProjectDetail({ api, say, go, ro, id, back }: Ctx & { id: string; back: () => void }) {
  const fn = useCallback(async () => { const [x, w] = await Promise.all([api("inv.project.get", { id }), api("inv.work", { project_id: id })]); return { ...x, work: w }; }, [api, id]);
  const [d, load] = useLoad<Any>(fn, say);
  const [edit, setEdit] = useState<Any | null>(null);
  const [hold, setHold] = useState(false);
  const [note, setNote] = useState("");
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const p = d.project;
  const nx = nextStage(p.status);
  const active = d.ideas.filter((i: Any) => i.status === "active");
  const move = async (args: Any, msg: string) => { try { await api("inv.project.status", { id, ...args }); say(msg); setHold(false); setNote(""); load(); } catch (e) { say((e as Error).message); } };
  return (
    <>
      <button onClick={back} className="mb-2 font-semibold text-slate-500 print:hidden">← 프로젝트 목록</button>
      <div className="flex flex-wrap items-center gap-2"><h1 className="min-w-0 flex-1 text-2xl font-extrabold tracking-tight">{p.title}</h1><InvChip s={p.status} /></div>
      <p className="text-slate-500">{FIELD_LABEL[p.field]} · {md(p.created_at)} 시작 · 마지막 수정 {mdt(p.updated_at)}</p>
      <div className="mt-3"><InvStageBar status={p.status} hold={p.hold_from} /></div>
      {!ro && (
        <div className="mt-3 flex flex-wrap gap-2">
          {p.status === "on_hold" ? <Btn onClick={() => move({ resume: true }, "다시 시작!")}>다시 시작 ({INV_STATUS_LABEL[p.hold_from ?? "idea"]})</Btn> : <>
            {nx && <Btn onClick={() => move({ status: nx }, `${INV_STATUS_LABEL[nx]} 단계로 넘어갔어`)} disabled={nx === "done" && !p.final_idea_id}>다음 단계: {INV_STATUS_LABEL[nx]} →</Btn>}
            {p.status !== "done" && <Btn kind="sub" onClick={() => setHold(!hold)}>잠깐 멈추기</Btn>}
            {p.status !== "idea" && <Btn kind="ghost" onClick={() => { const i = INV_STAGES.findIndex(([k]) => k === p.status); move({ status: INV_STAGES[Math.max(0, i - 1)][0] }, "이전 단계로 돌아갔어"); }}>← 이전 단계로</Btn>}
          </>}
        </div>
      )}
      {hold && <div className="mt-2 flex flex-wrap gap-2"><input className={`${inputCls} flex-1`} placeholder="왜 멈춰? (예: 재료가 필요해)" value={note} onChange={(e) => setNote(e.target.value)} /><Btn onClick={() => move({ status: "on_hold", note }, "잠깐 멈췄어")}>멈추기</Btn></div>}
      {nx === "done" && !p.final_idea_id && !ro && <p className="mt-1 text-sm text-slate-500">최종 아이디어를 골라야 완료할 수 있어.</p>}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="grid min-w-0 gap-4">
          <Panel>
            <div className="flex items-center"><b className="flex-1 text-slate-800">프로젝트 기본 정보</b>{!ro && <Btn size="sm" kind="ghost" onClick={() => setEdit({ title: p.title, field: p.field, problem: p.problem, place: p.place, cause: p.cause, why: p.why })}>고치기</Btn>}</div>
            {edit ? <><ProjectFields f={edit} setF={setEdit} /><div className="mt-4 flex gap-2"><Btn onClick={async () => { try { await api("inv.project.update", { id, fields: edit }); setEdit(null); say("고쳤어"); load(); } catch (e) { say((e as Error).message); } }}>저장</Btn><Btn kind="ghost" onClick={() => setEdit(null)}>취소</Btn></div></>
              : <dl className="mt-2 grid gap-2">{[["problem", "발견한 문제"], ["place", "발견한 장소·상황"], ["cause", "문제가 생기는 원인"], ["why", "해결하고 싶은 이유"]].map(([k, l]) => <div key={k}><dt className="text-sm text-slate-400">{l}</dt><dd className={p[k] ? "whitespace-pre-wrap" : "text-slate-400"}>{p[k] ?? "아직 비어 있어"}</dd></div>)}</dl>}
          </Panel>
          <Panel>
            <div className="flex items-center"><b className="flex-1 text-slate-800">아이디어 {active.length}개</b><Btn size="sm" kind="soft" onClick={() => go("ideas", `p:${id}`)}>아이디어 연구실 →</Btn></div>
            {p.final_idea_id && <div className="mt-2 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200"><p className="text-sm font-semibold text-amber-700">★ 최종 아이디어</p><p className="font-bold">{p.final_title}</p>{p.final_reason && <p className="text-sm text-slate-600">고른 이유: {p.final_reason}</p>}</div>}
            {active.length > 0 ? <ul className="mt-2 grid gap-1">{active.map((i: Any) => <li key={i.id} className="truncate">· {i.current?.title} <span className="text-sm text-slate-400">v{i.current?.version}</span></li>)}</ul> : <p className="mt-2 text-slate-500">아직 아이디어가 없어.</p>}
          </Panel>
          <ResearchPanel api={api} say={say} ro={ro} project={p} rows={d.work.research} reload={load} />
          <Panel>
            <b className="text-slate-800">설계·제작·실험</b>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <button onClick={() => go("make", id)} className="rounded-xl bg-orange-50 p-3 text-left"><b className="text-orange-900">⚒ 설계 및 제작실 →</b><p className="text-sm text-slate-600">설계 {p.designs}번째 · 만들기 기록 {p.builds}개{p.builds_done ? " · 완성" : ""}</p></button>
              <button onClick={() => go("test", id)} className="rounded-xl bg-cyan-50 p-3 text-left"><b className="text-cyan-900">⚗ 실험 및 검증실 →</b><p className="text-sm text-slate-600">실험 {p.experiments}개 · {p.trials}회 · 개선 {p.improvements}번</p></button>
            </div>
            {p.safety_wait && <p className="mt-2 text-sm font-semibold text-amber-700">⏳ 어른 안전 확인을 기다리는 설계·실험이 있어</p>}
          </Panel>
          {d.problems.length > 0 && <Panel><b className="text-slate-800">연결된 문제 노트</b>{d.problems.map((q: Any) => <div key={q.id} className="mt-2 border-t border-slate-100 pt-2"><p className="font-semibold">{q.title}</p>{q.discomfort && <p className="text-slate-600">{q.discomfort}</p>}<Thumbs files={q.files} /></div>)}</Panel>}
        </div>
        <aside className="grid gap-4">
          {!ro && <CoachBox items={coachProject(p)} />}
          <Panel className="!p-4"><b className="text-slate-800">🤖 AI 코치에게 묻기</b><p className="text-sm text-slate-500">막힌 점이 있으면 물어봐. 답은 부모님이 확인한 뒤에 와.</p><CoachThread api={api} say={say} ro={ro} kind="project" id={id} /></Panel>
          <Panel><b className="text-slate-800">프로젝트 이력</b><ul className="mt-2 grid gap-1.5 text-sm">{d.events.map((e: Any) => <li key={e.id} className="flex gap-2"><span className="shrink-0 text-slate-400">{md(e.created_at)}</span><span>{eventText(e)}</span></li>)}</ul></Panel>
        </aside>
      </div>
    </>
  );
}

// ================= 아이디어 연구실 =================
// initial: "p:<프로젝트 id>" 또는 "q:<문제 노트 id>"
function IdeasLab({ api, say, ro, initial }: Ctx & { initial?: string | null }) {
  const pfn = useCallback(() => Promise.all([api("inv.project.list"), api("inv.problem.list")]), [api]);
  const [src] = useLoad<Any[]>(pfn, say);
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const options = useMemo(() => {
    if (!src) return [];
    const [ps, qs] = src;
    return [...ps.map((p: Any) => [`p:${p.id}`, `▤ ${p.title}`, p.ideas]), ...qs.filter((q: Any) => q.kind === "problem" && !q.project_id).map((q: Any) => [`q:${q.id}`, `😣 ${q.title}`, q.ideas])] as [string, string, number][];
  }, [src]);
  if (!src) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const cur = sel ?? options[0]?.[0] ?? null;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">아이디어 연구실</h1>
      <p className="mt-1 text-slate-600">하나의 문제를 해결하는 방법을 여러 개 생각해 보고 비교하는 곳이야.</p>
      {options.length ? <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">{options.map(([k, l, n]) => <button key={k} onClick={() => setSel(k)} className={`min-h-11 shrink-0 rounded-xl px-3 font-semibold ${cur === k ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}>{l} <span className="opacity-60">{n}</span></button>)}</div>
        : <div className="mt-4"><Empty>먼저 문제 발견 노트를 써 줘. 아이디어는 문제마다 생각하는 거야.</Empty></div>}
      {cur && <IdeaBoard key={cur} api={api} say={say} ro={ro} target={cur} />}
    </>
  );
}
function IdeaBoard({ api, say, ro, target }: { api: Api; say: Say; ro?: boolean; target: string }) {
  const [t, id] = target.split(":");
  const fn = useCallback(async () => {
    if (t === "p") { const d = await api("inv.project.get", { id }); return { project: d.project, ideas: d.ideas, problem: d.problems[0] ?? null }; }
    const [qs, ideas] = await Promise.all([api("inv.problem.list"), api("inv.idea.list")]);
    return { project: null, problem: qs.find((q: Any) => q.id === id), ideas: ideas.filter((i: Any) => i.problem_id === id && !i.project_id) };
  }, [api, t, id]);
  const [d, load] = useLoad<Any>(fn, say);
  const [form, setForm] = useState<Any | null>(null);
  const [view, setView] = useState("cards");
  const [pick, setPick] = useState<Any | null>(null);
  const [reason, setReason] = useState("");
  const [showDropped, setShowDropped] = useState(false);
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const p = d.project;
  const active = d.ideas.filter((i: Any) => i.status === "active");
  const dropped = d.ideas.filter((i: Any) => i.status === "dropped");
  if (form) return <IdeaForm api={api} say={say} init={form} target={{ project_id: p?.id, problem_id: t === "q" ? id : undefined }} close={() => setForm(null)} saved={() => { setForm(null); load(); }} />;
  const setStatus = async (i: Any, status: string) => { try { await api("inv.idea.status", { id: i.id, status }); say(status === "dropped" ? "접어 뒀어. 기록은 그대로 남아" : "다시 꺼냈어"); load(); } catch (e) { say((e as Error).message); } };
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="min-w-0">
        <Panel className="!p-4">
          <p className="text-sm text-slate-400">해결하려는 문제</p>
          <p className="font-bold">{p?.problem ?? d.problem?.discomfort ?? d.problem?.title}</p>
          {(p?.cause || d.problem?.why_uncomfortable) && <p className="text-sm text-slate-600">원인: {p?.cause ?? d.problem?.why_uncomfortable}</p>}
          {!p && <p className="mt-1 text-sm text-amber-700">아직 프로젝트가 아니야. 최종 아이디어를 고르려면 문제 노트에서 프로젝트를 만들어 줘.</p>}
        </Panel>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex gap-1">{[["cards", "아이디어"], ["compare", "비교하기"]].map(([k, l]) => <button key={k} onClick={() => setView(k)} className={`min-h-10 rounded-lg px-3 font-semibold ${view === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>)}</div>
          <span className="flex-1" />
          {!ro && <Btn onClick={() => setForm({})}>＋ 아이디어</Btn>}
        </div>
        {view === "compare" ? <CompareTable ideas={active} finalId={p?.final_idea_id} /> : (
          <div className="mt-3 grid gap-3">
            {active.map((i: Any) => <IdeaCard key={i.id} i={i} api={api} say={say} final={p?.final_idea_id === i.id} ro={ro} onRevise={() => setForm({ id: i.id, ...i.current })} onDrop={() => setStatus(i, "dropped")} onPick={p ? () => { setPick(i); setReason(""); } : undefined} />)}
            {!active.length && <Empty>{ro ? "아직 아이디어가 없어요." : "아직 아이디어가 없어. 엉성해도 괜찮으니 하나 적어 봐."}</Empty>}
            {dropped.length > 0 && <button onClick={() => setShowDropped(!showDropped)} className="text-left font-semibold text-slate-500">접어 둔 아이디어 {dropped.length}개 {showDropped ? "▲" : "▼"}</button>}
            {showDropped && dropped.map((i: Any) => <IdeaCard key={i.id} i={i} ro={ro} dropped onRestore={() => setStatus(i, "active")} />)}
          </div>
        )}
        {pick && (
          <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"><div className="mx-auto my-10 max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-extrabold">★ 「{pick.current?.title}」을 최종으로 고를래?</h2>
            <p className="mt-1 text-slate-600">다른 아이디어도 기록에 그대로 남아. 나중에 바꿀 수도 있어.</p>
            <Field label="이 아이디어를 고른 이유 *"><textarea className={inputCls} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="다른 아이디어와 비교해서 왜 이게 나아?" /></Field>
            <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { await api("inv.idea.pick", { project_id: p.id, idea_id: pick.id, reason }); say("최종 아이디어를 골랐어!"); setPick(null); load(); } catch (e) { say((e as Error).message); } }}>이걸로 할래</Btn><Btn kind="ghost" onClick={() => setPick(null)}>취소</Btn></div>
          </div></div>
        )}
      </div>
      {!ro && <aside className="lg:sticky lg:top-20"><CoachBox items={coachIdeas(d.ideas, !!p?.final_idea_id)} /><p className="mt-2 px-1 text-sm text-slate-500">아이디어를 3개쯤 생각해 보면 비교하기 좋아. 꼭은 아니야. 고르는 건 네가 해.</p></aside>}
    </div>
  );
}
function IdeaCard({ i, final, ro, dropped, onRevise, onDrop, onPick, onRestore, api, say }: { i: Any; final?: boolean; ro?: boolean; dropped?: boolean; onRevise?: () => void; onDrop?: () => void; onPick?: () => void; onRestore?: () => void; api?: Api; say?: Say }) {
  const [hist, setHist] = useState(false);
  const v = i.current;
  if (!v) return null;
  return (
    <Panel className={`!p-4 ${final ? "ring-2 ring-amber-400" : ""} ${dropped ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">{final && <span className="rounded-md bg-amber-400 px-2 py-0.5 text-sm font-bold text-amber-950">★ 최종</span>}<b className="min-w-0 flex-1 text-lg">{v.title}</b><span className="text-sm text-slate-400">v{v.version} · {md(v.created_at)}</span></div>
      <dl className="mt-1.5 grid gap-1.5">{[["how", "어떻게 작동해?"], ["principle", "왜 해결돼? (원리)"], ["risk", "예상과 다를 수 있는 점"]].map(([k, l]) => v[k] ? <div key={k}><dt className="text-sm text-slate-400">{l}</dt><dd className="whitespace-pre-wrap">{v[k]}</dd></div> : null)}</dl>
      <ReviewChips review={v.review} />
      <Thumbs files={v.files} />
      <div className="mt-3 flex flex-wrap gap-2">
        {!ro && !dropped && <><Btn size="sm" kind="sub" onClick={onRevise}>고치기(새 버전)</Btn>{onPick && !final && <Btn size="sm" kind="soft" onClick={onPick}>★ 최종으로 고르기</Btn>}{!final && <Btn size="sm" kind="ghost" onClick={onDrop}>접어 두기</Btn>}</>}
        {!ro && dropped && <Btn size="sm" kind="sub" onClick={onRestore}>다시 꺼내기</Btn>}
        {i.versions.length > 1 && <Btn size="sm" kind="ghost" onClick={() => setHist(!hist)}>바뀐 과정 {i.versions.length}개 {hist ? "▲" : "▼"}</Btn>}
      </div>
      {api && say && !dropped && <CoachThread api={api} say={say} ro={ro} kind="idea" id={i.id} />}
      {hist && <ol className="mt-3 grid gap-2 border-l-2 border-amber-200 pl-3">{i.versions.map((x: Any) => <li key={x.id}><p className="text-sm text-slate-400">v{x.version} · {mdt(x.created_at)}</p><p className="font-semibold">{x.title}</p>{x.change_reason && <p className="text-sm text-amber-800">바꾼 이유: {x.change_reason}</p>}{x.how && <p className="text-sm text-slate-600">{x.how}</p>}<Thumbs files={x.files} /></li>)}</ol>}
    </Panel>
  );
}
function ReviewChips({ review }: { review: Any }) {
  const ks = REVIEW.filter(([k]) => review?.[k]);
  if (!ks.length) return null;
  return <div className="mt-2 grid gap-1 sm:grid-cols-2">{ks.map(([k, l]) => <div key={k} className="rounded-lg bg-slate-50 px-2 py-1 text-sm"><span className={`mr-1 rounded px-1.5 font-semibold ${LEVEL_TONE[review[k].level] ?? ""}`}>{LEVEL_LABEL[review[k].level]}</span><b>{l}</b>{review[k].note && <span className="text-slate-600"> · {review[k].note}</span>}</div>)}</div>;
}
function CompareTable({ ideas, finalId }: { ideas: Any[]; finalId?: string | null }) {
  if (ideas.length < 2) return <div className="mt-3"><Empty>아이디어가 2개 이상이면 나란히 비교할 수 있어.</Empty></div>;
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <thead><tr className="bg-slate-50"><th className="w-32 p-2 text-left">기준</th>{ideas.map((i) => <th key={i.id} className="p-2 text-left">{finalId === i.id && "★ "}{i.current?.title}</th>)}</tr></thead>
        <tbody>
          {REVIEW.map(([k, l]) => <tr key={k} className="border-t border-slate-100"><td className="p-2 font-semibold">{l}</td>{ideas.map((i) => { const r = i.current?.review?.[k]; return <td key={i.id} className="p-2 align-top">{r ? <><span className={`rounded px-1.5 font-semibold ${LEVEL_TONE[r.level]}`}>{LEVEL_LABEL[r.level]}</span>{r.note && <p className="mt-0.5 text-slate-600">{r.note}</p>}</> : <span className="text-slate-300">안 적음</span>}</td>; })}</tr>)}
          <tr className="border-t border-slate-100"><td className="p-2 font-semibold">예상과 다를 점</td>{ideas.map((i) => <td key={i.id} className="p-2 align-top text-slate-600">{i.current?.risk ?? <span className="text-slate-300">안 적음</span>}</td>)}</tr>
        </tbody>
      </table>
      <p className="border-t border-slate-100 p-2 text-xs text-slate-500">점수가 아니라 네가 적은 근거를 나란히 놓은 거야. 빈 칸은 더 생각해 볼 곳이야.</p>
    </div>
  );
}
function IdeaForm({ api, say, init, target, close, saved }: { api: Api; say: Say; init: Any; target: Any; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>(() => ({ title: init.title ?? "", how: init.how ?? "", principle: init.principle ?? "", risk: init.risk ?? "", review: init.review ?? {}, change_reason: "" }));
  const [files, setFiles] = useState<Any[]>([]);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  const setR = (k: string, part: Any) => setF({ ...f, review: { ...f.review, [k]: { ...(f.review[k] ?? {}), ...part } } });
  const revising = !!init.id;
  async function save() {
    try {
      const r = revising ? await api("inv.idea.revise", { id: init.id, fields: f }) : await api("inv.idea.add", { ...target, fields: f });
      await upload(api, "inv_idea", r.version_id, files);
      say(revising ? `새 버전(v${r.version})으로 남겼어` : "아이디어를 남겼어!");
      saved();
    } catch (e) { say((e as Error).message); }
  }
  return (
    <div className="mt-4">
      <button onClick={close} className="mb-2 font-semibold text-slate-500">← 아이디어 목록</button>
      <h2 className="text-xl font-extrabold">{revising ? `아이디어 고치기 (v${init.version} → v${init.version + 1})` : "새 아이디어"}</h2>
      {revising && <p className="text-slate-600">예전 버전은 지워지지 않고 그대로 남아.</p>}
      <Panel className="mt-3">
        <div className="grid gap-4">
          {revising && <Field label="왜 바꿔? *"><textarea className={inputCls} rows={2} value={f.change_reason} onChange={(e) => set("change_reason", e.target.value)} placeholder="무엇을 알게 돼서, 어디를 바꾸는지" /></Field>}
          <Field label="아이디어 이름 *"><input className={inputCls} maxLength={80} value={f.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="어떻게 작동해? *"><textarea className={inputCls} rows={3} value={f.how} onChange={(e) => set("how", e.target.value)} placeholder="어떤 모양이고, 어떻게 쓰면, 무엇이 바뀌어?" /></Field>
          <Field label="왜 이 방법으로 해결돼? (원리)"><textarea className={inputCls} rows={2} value={f.principle} onChange={(e) => set("principle", e.target.value)} placeholder="아는 과학 원리가 있으면 써. 모르면 짐작해도 돼" /></Field>
          <Field label="예상과 다르게 될 수 있는 점"><textarea className={inputCls} rows={2} value={f.risk} onChange={(e) => set("risk", e.target.value)} /></Field>
          <div>
            <p className="font-semibold text-slate-700">스스로 검토해 보기</p>
            <p className="mb-2 text-sm text-slate-500">점수 대신 왜 그렇게 생각하는지 한 줄씩. 모르는 건 ‘잘 모르겠어’도 좋아.</p>
            <div className="grid gap-3">
              {REVIEW.map(([k, l, q]) => (
                <div key={k} className="rounded-xl bg-slate-50 p-3">
                  <p className="font-semibold">{l} <span className="font-normal text-slate-500">· {q}</span></p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">{LEVEL.map(([v, t]) => <button key={v} onClick={() => setR(k, { level: f.review[k]?.level === v ? null : v })} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${f.review[k]?.level === v ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-200"}`}>{t}</button>)}</div>
                  <input className={`${inputCls} mt-1.5 !py-2 !text-base`} placeholder="근거 한 줄" value={f.review[k]?.note ?? ""} onChange={(e) => setR(k, { note: e.target.value })} />
                </div>
              ))}
            </div>
          </div>
          <div><p className="mb-1.5 font-semibold text-slate-700">스케치·사진</p><Attach items={files} setItems={setFiles} say={say} /></div>
        </div>
        <div className="mt-5 flex gap-2"><Btn onClick={save}>{revising ? "새 버전으로 남기기" : "아이디어 남기기"}</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
      </Panel>
    </div>
  );
}

// ================= 다음 단계에서 열리는 곳 =================
function Contests({ ro }: { ro?: boolean }) {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">발명대회 정보</h1>
      <Panel className="mt-3">
        <p className="font-semibold text-slate-700">{ro ? "Phase 4에서 공식 공고를 확인해 채워요." : "대회 정보는 공식 공고를 확인한 뒤에 올라와."}</p>
        <p className="mt-1 text-slate-600">2027년 일정이 아직 안 나온 대회는 <b className="rounded bg-amber-100 px-1 text-amber-800">예상</b>, 공고가 나온 대회는 <b className="rounded bg-emerald-100 px-1 text-emerald-800">확정</b>으로 나눠서 보여 줄 거야.</p>
        <ul className="mt-3 grid gap-1 text-slate-600">{["대한민국학생발명전시회", "서울학생과학발명품경진대회", "전국학생과학발명품경진대회", "대한민국 학생창의력 챔피언대회", "WONDERCHILD 창의발명대회", "한국학생창의력올림픽", "서울 지역 교육지원청 발명교육 관련 대회"].map((n) => <li key={n}>· {n}</li>)}</ul>
      </Panel>
    </>
  );
}

// ================= 나의 발명 기록 =================
function Record({ api, say, ro }: Ctx) {
  const fn = useCallback(() => Promise.all([api("inv.events"), api("inv.roadmap"), api("inv.home")]), [api]);
  const [d] = useLoad<Any[]>(fn, say);
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const [events, roadmap, home] = d;
  const byDay = new Map<string, Any[]>();
  for (const e of events) { const k = md(e.created_at); byDay.set(k, [...(byDay.get(k) ?? []), e]); }
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">{ro ? "발명 기록" : "나의 발명 기록"}</h1>
      <div className="mt-3 grid grid-cols-3 gap-2">{[["불편함 발견", home.counts.problems], ["발명품 관찰", home.counts.observes], ["아이디어", home.counts.ideas]].map(([l, n]) => <div key={l as string} className="rounded-2xl bg-white p-3 text-center ring-1 ring-slate-200"><p className="text-2xl font-black text-amber-600">{n as number}</p><p className="text-sm text-slate-500">{l as string}</p></div>)}</div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <Panel>
          <b className="text-slate-800">한 일 (날짜별)</b>
          {events.length ? <ol className="mt-2 grid gap-3">{[...byDay.entries()].map(([day, es]) => <li key={day}><p className="text-sm font-bold text-slate-400">{day}</p><ul className="mt-1 grid gap-1 border-l-2 border-amber-200 pl-3">{es.map((e: Any) => <li key={e.id}>{eventText(e)}{e.project_title && <span className="text-sm text-slate-400"> · {e.project_title}</span>}</li>)}</ul></li>)}</ol> : <p className="mt-2 text-slate-500">아직 기록이 없어.</p>}
        </Panel>
        <RoadmapCard stages={roadmap} />
      </div>
    </>
  );
}
