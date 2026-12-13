"use client";
// 부모 화면 안의 시윤랩 관리. 루틴 탭과 구분되게 어두운 머리띠와 자체 하위 메뉴를 쓴다.
// 부모는 승인·메모·개입 기록만 쓰고, 아이의 제안서·계획·활동 기록은 읽기만 한다.
import { useCallback, useEffect, useState } from "react";
import { CoachReview } from "@/components/lab/coach";
import { Growth } from "@/components/lab/growth";
import { InventLab } from "@/components/lab/invent";
import { InvPortfolio } from "@/components/lab/invent3";
import { PortfolioList, Story } from "@/components/lab/finish";
import { ActivityItem, LogStats, ProjectSummary, ProjectCard, ProjectFilter, StageBoard, Timeline, toneOf, useProjectDetails, WeekStrip } from "@/components/lab/views";
import { Btn, inputCls } from "@/components/ui";
import { call } from "@/lib/api";
import { CHECKS, DECISION_LABEL, IDEA_STATUS, INTERVENTIONS, labCall, LAB_NAME, NEEDS, PROPOSAL_FIELDS, STATUS_LABEL, STATUS_TONE } from "@/lib/lab";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;

const MENU: [string, string][] = [["overview", "프로젝트 현황"], ["approval", "승인 대기"], ["active", "진행 중"], ["log", "활동 기록"], ["done", "완료"], ["stopped", "중단·반려"], ["coach", "AI 코치"], ["growth", "성장 관찰"], ["invent", "💡 발명 연구소"], ["portfolio", "포트폴리오"]];

function Chip({ s }: { s: string }) { return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${STATUS_TONE[s] ?? "bg-slate-100"}`}>{STATUS_LABEL[s] ?? s}</span>; }
const day = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

export function LabAdmin({ parentKey, say }: { parentKey: string; say: (m: string | null) => void }) {
  const api: Api = useCallback((op: string, args: Any = {}) => labCall<Any>(parentKey, op, args), [parentKey]);
  const [menu, setMenu] = useState("overview");
  const [open, setOpen] = useState<string | null>(null);
  const [invOpen, setInvOpen] = useState<string | null>(null);
  const go = (m: string) => { setMenu(m); setOpen(null); setInvOpen(null); };
  return (
    <div>
      <div className="-mx-4 mb-4 bg-slate-900 px-4 py-4 text-white sm:mx-0 sm:rounded-2xl print:hidden">
        <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400 font-black text-slate-900">S</span><b className="text-lg">{LAB_NAME} 관리</b><span className="text-sm text-slate-400">루틴과 별도 기록</span></div>
        <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto">
          {MENU.map(([k, l]) => <button key={k} onClick={() => go(k)} className={`min-h-10 shrink-0 rounded-lg px-3 text-sm font-semibold ${menu === k ? "bg-teal-400 text-slate-900" : "text-slate-300 hover:bg-white/10"}`}>{l}</button>)}
        </nav>
      </div>
      {open ? <ProjectDetail api={api} id={open} back={() => setOpen(null)} say={say} parentKey={parentKey} /> : (
        <>
          {menu === "overview" && <><CouponWaiting parentKey={parentKey} open={setOpen} /><Overview api={api} go={go} open={setOpen} /></>}
          {menu === "approval" && <List api={api} statuses={["approval", "on_hold"]} open={setOpen} empty="승인 기다리는 제안서가 없어요." />}
          {menu === "active" && <List api={api} statuses={["proposal", "planning", "execution", "checkpoint", "finalization", "reflection"]} open={setOpen} empty="진행 중인 프로젝트가 없어요." />}
          {menu === "coach" && <CoachReview api={api} say={say} />}
          {menu === "invent" && <InventLab key={invOpen ?? "home"} api={api} say={say} ro start={invOpen ? `project:${invOpen}` : undefined} />}
          {menu === "growth" && <Growth api={api} say={say} open={setOpen} />}
          {menu === "log" && <ParentLog api={api} say={say} open={setOpen} />}
          {menu === "done" && <List api={api} statuses={["done"]} open={setOpen} empty="아직 완료한 프로젝트가 없어요." />}
          {menu === "stopped" && <List api={api} statuses={["stopped", "rejected"]} open={setOpen} empty="중단·반려된 프로젝트가 없어요." />}
          {menu === "portfolio" && <><PortfolioList api={api} say={say} open={setOpen} parent /><InvPortfolio api={api} say={say} parent open={(id) => { setMenu("invent"); setInvOpen(id); window.scrollTo(0, 0); }} /></>}
        </>
      )}
    </div>
  );
}

function Overview({ api, go, open }: { api: Api; go: (m: string) => void; open: (id: string) => void }) {
  const [d, setD] = useState<Any>(null);
  const [ideas, setIdeas] = useState<Any[]>([]);
  const [projects, setProjects] = useState<Any[]>([]);
  const [acts, setActs] = useState<Any[]>([]);
  useEffect(() => { api("dashboard").then(setD).catch(() => {}); api("ideas").then(setIdeas).catch(() => {}); api("projects").then(setProjects).catch(() => {}); api("activities").then(setActs).catch(() => {}); }, [api]);
  if (!d) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  const n = (...s: string[]) => d.counts.filter((c: Any) => s.includes(c.status)).reduce((a: number, c: Any) => a + c.n, 0);
  // 최근 상태 변화를 프로젝트별로 묶어 한 줄 흐름으로
  const flows: { id: string; title: string; steps: Any[] }[] = [];
  for (const r of [...d.recent].reverse()) { let f = flows.find((x) => x.id === r.project_id); if (!f) { f = { id: r.project_id, title: r.title, steps: [] }; flows.push(f); } f.steps.push(r); }
  flows.sort((x, y) => String(y.steps.at(-1).created_at).localeCompare(String(x.steps.at(-1).created_at)));
  return (
    <>
      {d.ai && (d.ai.pending > 0 || d.ai.waiting > 0) && <button onClick={() => go("coach")} className="mb-3 w-full rounded-2xl bg-violet-50 px-4 py-3 text-left text-violet-900 ring-1 ring-violet-200">AI 코치: 답 기다리는 질문 {d.ai.waiting}개 · 확인 기다리는 답 {d.ai.pending}개 →</button>}
      {n("approval", "on_hold") > 0 && <button onClick={() => go("approval")} className="mb-3 w-full rounded-2xl bg-amber-50 px-4 py-3 text-left text-amber-900 ring-1 ring-amber-200"><b>확인할 제안서 {n("approval", "on_hold")}개</b>가 있어요 →</button>}
      <h3 className="mb-2 font-bold text-slate-800">단계별 프로젝트</h3>
      <StageBoard projects={projects} open={open} />
      <p className="mt-2 text-sm text-slate-500">아이디어 {d.ideas}개 · <button onClick={() => go("stopped")} className="underline">중단·반려 {n("stopped", "rejected")}개</button></p>
      <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-3"><WeekStrip acts={acts} title="최근 2주 탐구 시간" /><LogStats acts={acts} parent /></div>
        <div>
          <h3 className="mb-2 font-bold text-slate-800">최근 단계 변화</h3>
          <div className="grid gap-2">
            {flows.length === 0 && <p className="rounded-2xl bg-white p-4 text-slate-500">아직 기록이 없어요.</p>}
            {flows.map((f) => (
              <button key={f.id} onClick={() => open(f.id)} className={`rounded-2xl border border-l-4 border-slate-200 bg-white px-4 py-3 text-left ${toneOf(f.id).edge}`}>
                <div className="flex items-baseline gap-2"><b className="flex-1">{f.title}</b><span className="text-xs text-slate-400">{day(f.steps.at(-1).created_at)}</span></div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
                  {f.steps.map((r, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <span className="text-slate-300">→</span>}<span className={`rounded-md px-1.5 py-0.5 font-semibold ${STATUS_TONE[r.to_status] ?? "bg-slate-100"}`}>{STATUS_LABEL[r.to_status]}</span>{r.actor === "parent" && <span className="text-slate-400">(부모)</span>}</span>)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <h3 className="mb-2 mt-6 font-bold text-slate-800">아이디어 보관함 <span className="font-normal text-slate-400">(읽기만)</span></h3>
      <div className="grid gap-2 md:grid-cols-2">
        {ideas.slice(0, 10).map((i) => <div key={i.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><div className="flex gap-2"><b className="flex-1">{i.title}</b><span className="text-sm text-slate-500">{IDEA_STATUS[i.status]}</span></div>{i.wonder && <p className="text-sm text-slate-600">{i.wonder}</p>}</div>)}
        {ideas.length === 0 && <p className="text-slate-500">아직 아이디어가 없어요.</p>}
      </div>
    </>
  );
}

const PARENT_NEXT: Record<string, string> = { proposal: "아이가 제안서 쓰는 중", approval: "제안서 확인이 필요해요", on_hold: "보류 중", planning: "아이가 실행 계획 세우는 중", execution: "활동 기록을 지켜봐 주세요", checkpoint: "중간 점검 중", finalization: "결과물 만드는 중", reflection: "회고 쓰는 중" };
function List({ api, statuses, open, empty }: { api: Api; statuses: string[]; open: (id: string) => void; empty: string }) {
  const [list, setList] = useState<Any[] | null>(null);
  useEffect(() => { api("projects").then((r: Any[]) => setList(r.filter((p) => statuses.includes(p.status)))).catch(() => setList([])); }, [api, statuses.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const rich = statuses.includes("execution") || statuses.includes("done");
  const details = useProjectDetails(api, "project", rich ? (list ?? []).map((p) => p.id) : []);
  if (!list) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  if (!list.length) return <p className="rounded-2xl bg-white p-6 text-slate-500">{empty}</p>;
  if (rich) return <div className="grid gap-3 md:grid-cols-2">{list.map((p) => <ProjectCard key={p.id} p={p} d={details[p.id]} next={PARENT_NEXT[p.status]} onClick={() => open(p.id)} />)}</div>;
  return (
    <div className="grid gap-2">
      {list.map((p) => <button key={p.id} onClick={() => open(p.id)} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-teal-400"><b className="flex-1">{p.title}</b><span className="text-sm text-slate-400">{p.category}</span>{p.submitted_at && p.status === "approval" && <span className="text-sm text-slate-500">제출 {day(p.submitted_at)}</span>}<Chip s={p.status} /></button>)}
    </div>
  );
}

function ProjectDetail({ api, id, back, say, parentKey }: { api: Api; id: string; back: () => void; say: (m: string | null) => void; parentKey: string }) {
  const [d, setD] = useState<Any>(null);
  const [ver, setVer] = useState(0);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<string | null>(null);
  const load = useCallback(() => api("project", { id }).then((x: Any) => { setD(x); setVer(0); }).catch((e: Error) => say(e.message)), [api, id, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  const p = d.project;
  const submitted = d.proposals.filter((x: Any) => x.submitted_at);
  const pr = submitted[ver] ?? d.proposals[0];
  const prev = submitted[ver + 1];
  const working = !["proposal", "approval", "on_hold", "rejected"].includes(p.status);
  const hasStory = ["finalization", "reflection", "done"].includes(p.status);
  const t = tab ?? (p.status === "done" ? "story" : working ? "work" : "proposal");
  const tabs: [string, string][] = [...(hasStory ? [["story", p.status === "done" ? "포트폴리오" : `결과물·회고 ${d.results.length}`]] as [string, string][] : []), ...(working ? [["work", `계획·활동 ${d.activities.length}`], ["check", `점검·개입 ${d.checkpoints.length + (d.interventions?.length ?? 0)}`]] as [string, string][] : []), ["proposal", `제안서·승인${submitted.length > 1 ? ` (버전 ${submitted.length})` : ""}`], ["notes", `이력·메모 ${d.notes?.length ?? 0}`]];
  return (
    <>
      <div className="print:hidden">
      <button onClick={back} className="mb-2 font-semibold text-slate-500">← 목록</button>
      <div className="flex flex-wrap items-start gap-2"><h2 className="flex-1 text-2xl font-extrabold">{p.title}</h2><Chip s={p.status} /></div>
      <p className="text-slate-500">{[p.category, `관심 ${p.interest ?? "-"}/5`, `시작 의향 ${p.want_start ?? "-"}/5`].filter(Boolean).join(" · ")}</p>
      {t !== "story" && <ProjectSummary d={d} parent />}
      </div>
      <div className="sticky top-0 z-10 mt-4 flex gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1 print:hidden">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`min-h-11 shrink-0 rounded-xl px-4 font-semibold ${t === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{l}</button>)}
      </div>
      {p.status === "stopped" && <p className="mt-4 rounded-xl bg-zinc-100 px-4 py-3">중단 이유(아이): {p.stopped_reason}</p>}
      {p.status === "done" && <CouponIssue parentKey={parentKey} projectId={p.id} say={say} />}
      {["finalization", "reflection", "done"].includes(p.status) && <SendBack api={api} parentKey={parentKey} p={p} done={() => { say("되돌려 보냈어요. 시윤이 화면에 이유가 보여요"); setTab(null); load(); }} say={say} />}
      {t === "story" && (d.results.length || d.reflection ? <Story d={d} parent /> : <p className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-violet-900">시윤이가 결과물을 정리하는 중이에요. 올라오면 여기서 볼 수 있어요.</p>)}
      {t === "proposal" && (
        <>
      {submitted.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1">{submitted.map((x: Any, i: number) => <button key={x.id} onClick={() => setVer(i)} className={`rounded-lg px-3 py-1 text-sm font-semibold ${ver === i ? "bg-slate-900 text-white" : "bg-slate-100"}`}>버전 {x.version}</button>)}</div>
      )}
      {!pr?.submitted_at && <p className="mt-3 rounded-xl bg-slate-100 px-4 py-3 text-slate-600">아이가 아직 제안서를 쓰는 중이에요(제출 전).</p>}
      {pr && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-5">
          <dl className="grid gap-3">
            {PROPOSAL_FIELDS.map(([k, l]) => {
              const changed = prev && (prev[k] ?? "") !== (pr[k] ?? "");
              return <div key={k}><dt className="text-sm font-semibold text-slate-500">{l}{changed && <span className="ml-2 rounded bg-amber-100 px-1.5 text-xs text-amber-800">이전 버전과 다름</span>}</dt><dd className="whitespace-pre-wrap text-slate-800">{pr[k] || <span className="text-slate-300">비어 있음</span>}</dd></div>;
            })}
            <div className="flex flex-wrap gap-4"><span>예상 기간 <b>{pr.est_days ?? "-"}일</b></span><span>예상 비용 <b>{pr.est_cost ? `${Number(pr.est_cost).toLocaleString()}원` : "없음"}</b></span><span>예상 난이도 <b>{pr.pre_difficulty ?? "-"}/5</b></span><span>완성 가능성(본인) <b>{pr.pre_likelihood ?? "-"}/5</b></span></div>
            <div className="flex flex-wrap gap-1.5">{NEEDS.map(([k, , l]) => pr.needs?.[k] ? <span key={k} className="rounded-md bg-amber-100 px-2 py-0.5 text-sm font-semibold text-amber-800">{l}</span> : null)}{!NEEDS.some(([k]) => pr.needs?.[k]) && <span className="text-sm text-slate-400">구매·외부·온라인·개인정보·위험 표시 없음</span>}</div>
          </dl>
        </div>
      )}
      {(p.status === "approval" || p.status === "on_hold") && <Decide api={api} id={p.id} needs={pr?.needs ?? {}} done={() => { say("결정을 남겼어요"); load(); }} say={say} />}
      {d.approvals.length > 0 && (
        <>
          <h3 className="mb-2 mt-6 font-bold">승인 기록</h3>
          <div className="grid gap-2">{d.approvals.map((a: Any) => <div key={a.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><div className="flex gap-2"><b>{DECISION_LABEL[a.decision]}</b><span className="text-slate-400">{day(a.created_at)}</span></div>{a.comment && <p className="whitespace-pre-wrap text-slate-700">{a.comment}</p>}<p className="mt-1 text-sm text-slate-500">{CHECKS.map(([k, l]) => `${l} ${a.checks?.[k] === "ok" ? "확인" : a.checks?.[k] === "concern" ? "걱정" : "해당 없음"}`).join(" · ")}</p></div>)}</div>
        </>
      )}
        </>
      )}
      {working && t === "work" && (
        <div className="grid gap-x-5 lg:grid-cols-2 lg:items-start">
          <div>
          <h3 className="mb-0 mt-4 font-bold">실행 계획</h3>
          <PlanVersions d={d} />
          </div>
          <div>
          <h3 className="mb-2 mt-4 font-bold">활동 기록 <span className="font-normal text-slate-400">{d.activities.length}</span></h3>
          {d.activities.length === 0 ? <p className="rounded-xl bg-slate-100 px-4 py-3 text-slate-600">아직 없어요.</p> : <Timeline rail={false} acts={d.activities.map((a: Any) => ({ ...a, milestone_goal: d.plans.flatMap((x: Any) => x.milestones).find((m: Any) => m.id === a.milestone_id)?.goal }))} render={(a) => <ActivityItem a={a} parent extra={<InterveneBox a={a} api={api} done={load} say={say} interventions={d.interventions} />} />} />}
          </div>
        </div>
      )}
      {working && t === "check" && (
        <>
          {d.checkpoints.length > 0 && (
            <>
              <h3 className="mb-2 mt-4 font-bold">중간 점검</h3>
              <div className="grid gap-2">{d.checkpoints.map((c: Any) => <div key={c.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-sm text-slate-500">{day(c.created_at)} · {c.plan_id_after ? "계획 변경 있음" : "계획 유지"}</p>{[["progress", "한 것"], ["plan_vs_actual", "계획과 차이"], ["unexpected", "예상 못 한 결과"], ["problems", "어려움"], ["changes", "바꿀 것"], ["next_action", "다음 행동"]].map(([k, l]) => c[k] ? <p key={k}><span className="text-slate-400">{l} </span>{c[k]}</p> : null)}</div>)}</div>
            </>
          )}
          <h3 className="mb-2 mt-4 font-bold">부모 개입 기록 <span className="font-normal text-slate-400">(평가가 아니라 도움 정도를 보려는 기록)</span></h3>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <Intervene api={api} projectId={p.id} done={load} say={say} />
            <ul className="mt-3 grid gap-1">{(d.interventions ?? []).map((x: Any) => <li key={x.id} className="flex gap-3"><span className="w-24 shrink-0 text-slate-400">{day(x.created_at)}</span><b>{INTERVENTIONS.find(([k]) => k === x.kind)?.[1]}</b><span className="text-slate-600">{x.note}</span>{x.activity_id && <span className="text-sm text-slate-400">(활동에 연결)</span>}</li>)}</ul>
          </div>
        </>
      )}
      {t === "notes" && (
        <>
      <h3 className="mb-2 mt-4 font-bold">상태 이력</h3>
      <ol className="grid gap-1 rounded-2xl border border-slate-200 bg-white p-4">{d.history.map((h: Any, i: number) => <li key={i} className="flex gap-3"><span className="w-24 shrink-0 text-slate-400">{day(h.created_at)}</span><span className="flex-1">{h.from_status ? `${STATUS_LABEL[h.from_status]} → ` : ""}{STATUS_LABEL[h.to_status]}{h.note ? ` · ${h.note}` : ""}</span><span className="text-sm text-slate-400">{h.actor === "parent" ? "부모" : h.actor === "child" ? "아이" : ""}</span></li>)}</ol>
      <h3 className="mb-2 mt-4 font-bold">부모 관찰 메모 <span className="font-normal text-slate-400">(아이에게 안 보여요)</span></h3>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex gap-2"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="관찰한 사실 위주로" /><Btn disabled={!note.trim()} onClick={async () => { try { await api("note.add", { project_id: p.id, body: note }); setNote(""); load(); } catch (e) { say((e as Error).message); } }}>남기기</Btn></div>
        <ul className="mt-3 grid gap-1.5">{(d.notes ?? []).map((n: Any) => <li key={n.id} className="flex gap-3"><span className="w-24 shrink-0 text-slate-400">{day(n.created_at)}</span><span className="whitespace-pre-wrap">{n.body}</span></li>)}</ul>
      </div>
        </>
      )}
    </>
  );
}

// 승인 화면: 7개 항목을 확인하고 승인·수정 요청·반려·보류
function Decide({ api, id, needs, done, say }: { api: Api; id: string; needs: Any; done: () => void; say: (m: string | null) => void }) {
  const flagged: Record<string, string> = { cost: "purchase", outside: "outside", online: "online", privacy: "personal_info", safety: "danger" };
  const [checks, setChecks] = useState<Record<string, string>>(() => Object.fromEntries(CHECKS.map(([k]) => [k, flagged[k] && !needs?.[flagged[k]] ? "na" : ""])));
  const [comment, setComment] = useState("");
  const allSet = CHECKS.every(([k]) => checks[k]);
  const decide = async (decision: string) => { try { await api("decide", { project_id: id, decision, checks, comment }); done(); } catch (e) { say((e as Error).message); } };
  return (
    <div className="mt-4 rounded-2xl border-2 border-teal-400 bg-white p-5">
      <h3 className="mb-3 text-lg font-bold">승인 확인</h3>
      <div className="grid gap-2">
        {CHECKS.map(([k, l]) => (
          <div key={k} className="flex flex-wrap items-center gap-2">
            <span className="w-36 font-semibold">{l}{flagged[k] && needs?.[flagged[k]] && <span className="ml-1 text-amber-600">●</span>}</span>
            {[["ok", "확인"], ["concern", "걱정"], ["na", "해당 없음"]].map(([v, t]) => <button key={v} onClick={() => setChecks({ ...checks, [k]: v })} className={`min-h-9 rounded-lg px-3 text-sm font-semibold ${checks[k] === v ? (v === "concern" ? "bg-rose-600 text-white" : "bg-slate-900 text-white") : "bg-slate-100 text-slate-600"}`}>{t}</button>)}
          </div>
        ))}
      </div>
      <textarea rows={3} className={`${inputCls} mt-4`} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="아이에게 보일 의견 (수정 요청·반려·보류는 필수). 대신 써 주기보다 무엇을 더 생각해 보면 좋을지 질문으로." />
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn disabled={!allSet || Object.values(checks).includes("concern")} onClick={() => decide("approved")}>승인</Btn>
        <Btn kind="soft" disabled={!comment.trim()} onClick={() => decide("revise")}>수정 요청</Btn>
        <Btn kind="sub" disabled={!comment.trim()} onClick={() => decide("hold")}>보류</Btn>
        <Btn kind="warn" disabled={!comment.trim()} onClick={() => decide("rejected")}>반려</Btn>
      </div>
      {!allSet && <p className="mt-2 text-sm text-slate-500">7개 항목을 모두 고르면 승인할 수 있어요.</p>}
    </div>
  );
}

// ---------- 2단계: 실행 계획 버전 비교 · 활동 기록 · 개입 기록 ----------
const ymd = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
function msDiff(cur: Any[], prev: Any[] | undefined) {
  if (!prev) return { tag: (_: Any) => null as string | null, removed: [] as Any[] };
  const pg = new Map(prev.map((m) => [m.goal, m]));
  const cg = new Set(cur.map((m) => m.goal));
  const tag = (m: Any) => { const o = pg.get(m.goal); if (!o) return "새로 생김"; return ["done_criteria", "est_minutes", "target_date", "activities", "materials", "risks"].some((k) => (o[k] ?? "") !== (m[k] ?? "")) ? "내용 바뀜" : null; };
  return { tag, removed: prev.filter((m) => !cg.has(m.goal)) };
}
function PlanVersions({ d }: { d: Any }) {
  const [i, setI] = useState(0);
  const p = d.project, plans = d.plans;
  if (!plans.length) return <p className="mt-3 rounded-xl bg-slate-100 px-4 py-3 text-slate-600">{p.status === "planning" ? "아이가 실행 계획을 세우는 중이에요." : "실행 계획이 없어요."}</p>;
  const pl = plans[i], prev = plans[i + 1];
  const { tag, removed } = msDiff(pl.milestones, prev?.milestones);
  const delay = p.planned_start && p.started_at ? Math.round((new Date(p.started_at.slice(0, 10)).getTime() - new Date(p.planned_start.slice(0, 10)).getTime()) / 86400_000) : null;
  const cp = pl.checkpoint_id ? d.checkpoints.find((c: Any) => c.id === pl.checkpoint_id) : null;
  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap gap-4 text-slate-700">
        <span>시작 예정 <b>{p.planned_start ? ymd(p.planned_start) : "-"}</b></span>
        <span>실제 시작 <b>{p.started_at ? ymd(p.started_at) : "아직"}</b></span>
        {delay != null && <span className={delay > 0 ? "font-semibold text-amber-700" : "text-teal-700"}>{delay > 0 ? `${delay}일 늦게 시작` : delay < 0 ? `${-delay}일 먼저 시작` : "예정대로 시작"}</span>}
        <span>단계 완료 <b>{pl.milestones.filter((m: Any) => d.done_milestones.includes(m.id)).length}/{pl.milestones.length}</b></span>
      </div>
      {plans.length > 1 && <div className="mt-3 flex flex-wrap gap-1">{plans.map((x: Any, j: number) => <button key={x.id} onClick={() => setI(j)} className={`rounded-lg px-3 py-1 text-sm font-semibold ${i === j ? "bg-slate-900 text-white" : "bg-slate-100"}`}>계획 {x.version}{j === 0 ? " (지금)" : ""}</button>)}</div>}
      {pl.change_reason && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-amber-900">바꾼 이유: {pl.change_reason}{cp ? ` (중간 점검 ${ymd(cp.created_at)})` : ""}</p>}
      <p className="mt-3 text-lg font-bold">{pl.final_goal}</p>
      {pl.done_criteria && <p className="text-slate-600">완성 기준: {pl.done_criteria}</p>}
      <ol className="mt-2 grid gap-1.5">
        {pl.milestones.map((m: Any) => { const t = tag(m); return (
          <li key={m.id} className="flex gap-2"><span className="w-6 text-slate-400">{d.done_milestones.includes(m.id) ? "✓" : m.ord}</span>
            <span className="flex-1"><b>{m.goal}</b>{t && <span className="ml-2 rounded bg-amber-100 px-1.5 text-xs text-amber-800">{t}</span>}<span className="block text-sm text-slate-500">{[m.done_criteria && `기준 ${m.done_criteria}`, m.est_minutes && `${m.est_minutes}분`, m.target_date && `${ymd(m.target_date)}까지`, m.materials && `준비물 ${m.materials}`, m.risks && `걱정 ${m.risks}`].filter(Boolean).join(" · ")}</span></span></li>); })}
        {removed.map((m) => <li key={m.id} className="flex gap-2 text-slate-400 line-through"><span className="w-6" />{m.goal}<span className="rounded bg-slate-100 px-1.5 text-xs no-underline">빠짐</span></li>)}
      </ol>
    </div>
  );
}
function Intervene({ api, projectId, activityId, done, say }: { api: Api; projectId: string; activityId?: string; done: () => void; say: (m: string | null) => void }) {
  const [kind, setKind] = useState("");
  const [note, setNote] = useState("");
  return (
    <div className="mt-2 rounded-xl bg-slate-50 p-3">
      <div className="flex flex-wrap gap-1">{INTERVENTIONS.map(([k, l]) => <button key={k} onClick={() => setKind(k)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold ${kind === k ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-200"}`}>{l}</button>)}</div>
      <div className="mt-2 flex gap-2"><input className={`${inputCls} py-2 text-base`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="무엇을 했는지 (선택)" /><Btn size="sm" disabled={!kind} onClick={async () => { try { await api("intervention.add", { project_id: projectId, activity_id: activityId, kind, note }); say("개입을 기록했어요"); done(); } catch (e) { say((e as Error).message); } }}>기록</Btn></div>
    </div>
  );
}
function InterveneBox({ a, api, done, say, interventions }: { a: Any; api: Api; done: () => void; say: (m: string | null) => void; interventions?: Any[] }) {
  const [open, setOpen] = useState(false);
  const mine = (interventions ?? []).filter((x) => x.activity_id === a.id);
  return (
    <div>
      {mine.length > 0 && <p className="text-sm text-slate-500">부모 개입: {mine.map((x) => `${INTERVENTIONS.find(([k]) => k === x.kind)?.[1]}${x.note ? `(${x.note})` : ""}`).join(", ")}</p>}
      <button onClick={() => setOpen(!open)} className="text-sm font-semibold text-slate-500">{open ? "닫기" : "+ 이 활동에 개입 기록"}</button>
      {open && <Intervene api={api} projectId={a.project_id} activityId={a.id} done={() => { setOpen(false); done(); }} say={say} />}
    </div>
  );
}
function ParentLog({ api, say, open }: { api: Api; say: (m: string | null) => void; open: (id: string) => void }) {
  const [list, setList] = useState<Any[] | null>(null);
  const [filter, setFilter] = useState("");
  const load = useCallback(() => api("activities").then(setList).catch(() => setList([])), [api]);
  useEffect(() => { load(); }, [load]);
  if (!list) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  if (!list.length) return <p className="rounded-2xl bg-white p-6 text-slate-500">아직 활동 기록이 없어요.</p>;
  const shown = list.filter((a) => !filter || a.project_id === filter);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="grid gap-3 lg:sticky lg:top-4 lg:order-last"><LogStats acts={list} parent /><WeekStrip acts={list} /></div>
      <div>
        <ProjectFilter acts={list} value={filter} onChange={setFilter} />
        <Timeline acts={shown} render={(a) => <ActivityItem a={a} showProject parent extra={<InterveneBox a={a} api={api} done={load} say={say} />} actions={<Btn size="sm" kind="sub" onClick={() => open(a.project_id)}>프로젝트 보기 →</Btn>} />} />
      </div>
    </div>
  );
}

// 완료 보상 이용권(코인과 무관): 부모가 최종 승인해야 발급된다. 아이는 공부방 보상 탭에서 보고 쓴다
function useCoupons(parentKey: string) {
  const [c, setC] = useState<Any>(null);
  const load = useCallback(() => call<Any>(parentKey, "coupon.list").then(setC).catch(() => setC(null)), [parentKey]);
  useEffect(() => { load(); }, [load]);
  return [c, load] as const;
}
function CouponWaiting({ parentKey, open }: { parentKey: string; open: (id: string) => void }) {
  const [c] = useCoupons(parentKey);
  if (!c?.waiting?.length) return null;
  return (
    <div className="mb-4 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3">
      <b className="text-violet-900">🎟️ 완료 보상 발급을 기다리는 프로젝트 {c.waiting.length}개</b>
      <div className="mt-2 flex flex-wrap gap-2">{c.waiting.map((p: Any) => <button key={p.id} onClick={() => open(p.id)} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold ring-1 ring-violet-200">{p.title} →</button>)}</div>
    </div>
  );
}
function CouponIssue({ parentKey, projectId, say }: { parentKey: string; projectId: string; say: (m: string | null) => void }) {
  const [c, load] = useCoupons(parentKey);
  const [note, setNote] = useState("");
  if (!c) return null;
  const mine = (c.coupons ?? []).find((x: Any) => x.source === "lab" && x.ref === projectId);
  const ST: Record<string, string> = { issued: "발급함 · 시윤이가 아직 안 씀", requested: "시윤이가 쓰겠다고 신청함 · 루틴 '오늘' 탭에서 승인", used: "사용 완료" };
  if (mine) return <p className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-violet-900">🎟️ {mine.name} · {ST[mine.status]}</p>;
  return (
    <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4 print:hidden">
      <b className="text-violet-900">🎟️ 완료 보상: {c.name}</b>
      <p className="text-sm text-slate-600">결과물·회고를 확인한 뒤 발급하세요. 발급하면 시윤이 공부방 보상 탭에 이용권이 생겨요(코인과 상관없음). 고칠 게 있으면 아래 ‘되돌려 보내기’를 쓰세요.</p>
      <div className="mt-2 flex flex-wrap gap-2"><input className={`${inputCls} min-w-0 flex-1 py-2 text-base`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="시윤이에게 한마디 (선택)" /><Btn onClick={async () => { try { await call(parentKey, "coupon.issue", { project_id: projectId, note: note || null }); say("이용권을 발급했어요"); load(); } catch (e) { say((e as Error).message); } }}>이용권 발급</Btn></div>
    </div>
  );
}

// 되돌려 보내기(반려): 결과물·회고·완료 단계에서 이유를 적어 실행(실험 다시) 또는 결과물 단계(결과·결론 고치기)로. 이용권을 이미 줬으면 못 한다.
function SendBack({ api, parentKey, p, done, say }: { api: Api; parentKey: string; p: Any; done: () => void; say: (m: string | null) => void }) {
  const [c] = useCoupons(parentKey);
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState<"execution" | "finalization">(p.status === "finalization" ? "execution" : "finalization");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  if (p.status === "done" && (!c || (c.coupons ?? []).some((x: Any) => x.source === "lab" && x.ref === p.id))) return null;
  const opts: [typeof to, string, string][] = [["execution", "실행 단계로", "실험·기록을 다시 하게"], ...(p.status === "finalization" ? [] : [["finalization", "결과물 단계로", "결과·결론을 고치고 회고 다시"]] as [typeof to, string, string][])];
  if (!open) return <div className="mt-3 print:hidden"><Btn kind="sub" onClick={() => setOpen(true)}>↩️ 되돌려 보내기 (다시 하게 하기)</Btn></div>;
  return (
    <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 print:hidden">
      <b className="text-rose-900">↩️ 되돌려 보내기</b>
      <p className="text-sm text-slate-600">이유가 시윤이 화면 맨 위에 보여요. 지금까지 쓴 기록은 그대로 남고, 시윤이가 고쳐서 다시 끝내면 완료 보상을 다시 확인할 수 있어요.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">{opts.map(([k, l, h]) => <button key={k} onClick={() => setTo(k)} className={`rounded-xl px-3 py-2 text-left ${to === k ? "bg-rose-600 text-white" : "bg-white ring-1 ring-rose-200"}`}><b>{l}</b><span className={`block text-sm ${to === k ? "text-rose-100" : "text-slate-500"}`}>{h}</span></button>)}</div>
      <textarea rows={3} className={`${inputCls} mt-2 text-base`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="예: 실험 결과가 비어 있어. 몇 번 해서 어떻게 나왔는지 적고, 결론이 결과와 맞는지 다시 봐 줘." />
      <div className="mt-2 flex gap-2">
        <Btn disabled={busy || !reason.trim()} onClick={async () => { setBusy(true); try { await api("project.sendBack", { project_id: p.id, to, reason }); setOpen(false); setReason(""); done(); } catch (e) { say((e as Error).message); } finally { setBusy(false); } }}>되돌려 보내기</Btn>
        <Btn kind="sub" onClick={() => setOpen(false)}>닫기</Btn>
      </div>
    </div>
  );
}
