"use client";
// 부모 화면 안의 시윤랩 관리. 루틴 탭과 구분되게 어두운 머리띠와 자체 하위 메뉴를 쓴다.
// 부모는 승인·메모만 쓰고, 아이의 제안서·기록은 읽기만 한다.
import { useCallback, useEffect, useState } from "react";
import { Btn, inputCls } from "@/components/ui";
import { CHECKS, DECISION_LABEL, IDEA_STATUS, labCall, LAB_NAME, NEEDS, PROPOSAL_FIELDS, STATUS_LABEL, STATUS_TONE } from "@/lib/lab";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;

const MENU: [string, string][] = [["overview", "프로젝트 현황"], ["approval", "승인 대기"], ["active", "진행 중"], ["log", "활동 기록"], ["done", "완료"], ["stopped", "중단·반려"], ["growth", "성장 관찰"], ["portfolio", "포트폴리오"]];
const LATER: Record<string, string> = { log: "아이가 실행 계획을 세우고 활동을 기록하기 시작하면(다음 단계) 여기서 날짜순으로 봅니다.", growth: "자발적 시작, 개입 정도, 계획과 실행의 차이 같은 관찰 지표는 활동 기록이 쌓인 뒤(6단계) 열립니다.", portfolio: "완료한 프로젝트의 전체 과정은 결과물·회고 단계(7단계)와 함께 열립니다." };

function Chip({ s }: { s: string }) { return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${STATUS_TONE[s] ?? "bg-slate-100"}`}>{STATUS_LABEL[s] ?? s}</span>; }
const day = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

export function LabAdmin({ parentKey, say }: { parentKey: string; say: (m: string | null) => void }) {
  const api: Api = useCallback((op: string, args: Any = {}) => labCall<Any>(parentKey, op, args), [parentKey]);
  const [menu, setMenu] = useState("overview");
  const [open, setOpen] = useState<string | null>(null);
  const go = (m: string) => { setMenu(m); setOpen(null); };
  return (
    <div>
      <div className="-mx-4 mb-4 bg-slate-900 px-4 py-4 text-white sm:mx-0 sm:rounded-2xl">
        <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400 font-black text-slate-900">S</span><b className="text-lg">{LAB_NAME} 관리</b><span className="text-sm text-slate-400">루틴과 별도 기록</span></div>
        <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto">
          {MENU.map(([k, l]) => <button key={k} onClick={() => go(k)} className={`min-h-10 shrink-0 rounded-lg px-3 text-sm font-semibold ${menu === k ? "bg-teal-400 text-slate-900" : "text-slate-300 hover:bg-white/10"}`}>{l}</button>)}
        </nav>
      </div>
      {open ? <ProjectDetail api={api} id={open} back={() => setOpen(null)} say={say} /> : (
        <>
          {menu === "overview" && <Overview api={api} go={go} open={setOpen} />}
          {menu === "approval" && <List api={api} statuses={["approval", "on_hold"]} open={setOpen} empty="승인 기다리는 제안서가 없어요." />}
          {menu === "active" && <List api={api} statuses={["proposal", "planning", "execution", "checkpoint", "finalization", "reflection"]} open={setOpen} empty="진행 중인 프로젝트가 없어요." />}
          {menu === "done" && <List api={api} statuses={["done"]} open={setOpen} empty="아직 완료한 프로젝트가 없어요." />}
          {menu === "stopped" && <List api={api} statuses={["stopped", "rejected"]} open={setOpen} empty="중단·반려된 프로젝트가 없어요." />}
          {LATER[menu] && <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-6 text-slate-600">{LATER[menu]}</div>}
        </>
      )}
    </div>
  );
}

function Overview({ api, go, open }: { api: Api; go: (m: string) => void; open: (id: string) => void }) {
  const [d, setD] = useState<Any>(null);
  const [ideas, setIdeas] = useState<Any[]>([]);
  useEffect(() => { api("dashboard").then(setD).catch(() => {}); api("ideas").then(setIdeas).catch(() => {}); }, [api]);
  if (!d) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  const n = (...s: string[]) => d.counts.filter((c: Any) => s.includes(c.status)).reduce((a: number, c: Any) => a + c.n, 0);
  const tiles: [string, number, string][] = [["전체 아이디어", d.ideas, "overview"], ["승인 대기", n("approval", "on_hold"), "approval"], ["진행 중", n("proposal", "planning", "execution", "checkpoint", "finalization", "reflection"), "active"], ["완료", n("done"), "done"], ["중단·반려", n("stopped", "rejected"), "stopped"]];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiles.map(([l, v, m]) => <button key={l} onClick={() => go(m)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm"><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-3xl font-extrabold">{v}</p></button>)}
      </div>
      <h3 className="mb-2 mt-6 font-bold text-slate-800">최근 활동</h3>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        {d.recent.length === 0 ? <p className="text-slate-500">아직 기록이 없어요.</p> : (
          <ul className="grid gap-1.5">{d.recent.map((r: Any, i: number) => <li key={i}><button onClick={() => open(r.project_id)} className="flex w-full gap-3 text-left"><span className="w-24 shrink-0 text-slate-400">{day(r.created_at)}</span><b className="flex-1">{r.title}</b><span className="text-slate-600">{r.from_status ? `${STATUS_LABEL[r.from_status]} → ` : ""}{STATUS_LABEL[r.to_status]}</span><span className="w-10 text-right text-sm text-slate-400">{r.actor === "parent" ? "부모" : r.actor === "child" ? "아이" : ""}</span></button></li>)}</ul>
        )}
      </div>
      <h3 className="mb-2 mt-6 font-bold text-slate-800">아이디어 보관함 <span className="font-normal text-slate-400">(읽기만)</span></h3>
      <div className="grid gap-2 md:grid-cols-2">
        {ideas.slice(0, 10).map((i) => <div key={i.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><div className="flex gap-2"><b className="flex-1">{i.title}</b><span className="text-sm text-slate-500">{IDEA_STATUS[i.status]}</span></div>{i.wonder && <p className="text-sm text-slate-600">{i.wonder}</p>}</div>)}
        {ideas.length === 0 && <p className="text-slate-500">아직 아이디어가 없어요.</p>}
      </div>
    </>
  );
}

function List({ api, statuses, open, empty }: { api: Api; statuses: string[]; open: (id: string) => void; empty: string }) {
  const [list, setList] = useState<Any[] | null>(null);
  useEffect(() => { api("projects").then((r: Any[]) => setList(r.filter((p) => statuses.includes(p.status)))).catch(() => setList([])); }, [api, statuses.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  if (!list.length) return <p className="rounded-2xl bg-white p-6 text-slate-500">{empty}</p>;
  return (
    <div className="grid gap-2">
      {list.map((p) => <button key={p.id} onClick={() => open(p.id)} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-teal-400"><b className="flex-1">{p.title}</b><span className="text-sm text-slate-400">{p.category}</span>{p.submitted_at && p.status === "approval" && <span className="text-sm text-slate-500">제출 {day(p.submitted_at)}</span>}<Chip s={p.status} /></button>)}
    </div>
  );
}

function ProjectDetail({ api, id, back, say }: { api: Api; id: string; back: () => void; say: (m: string | null) => void }) {
  const [d, setD] = useState<Any>(null);
  const [ver, setVer] = useState(0);
  const [note, setNote] = useState("");
  const load = useCallback(() => api("project", { id }).then((x: Any) => { setD(x); setVer(0); }).catch((e: Error) => say(e.message)), [api, id, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  const p = d.project;
  const submitted = d.proposals.filter((x: Any) => x.submitted_at);
  const pr = submitted[ver] ?? d.proposals[0];
  const prev = submitted[ver + 1];
  return (
    <>
      <button onClick={back} className="mb-2 font-semibold text-slate-500">← 목록</button>
      <div className="flex flex-wrap items-start gap-2"><h2 className="flex-1 text-2xl font-extrabold">{p.title}</h2><Chip s={p.status} /></div>
      <p className="text-slate-500">{[p.category, `관심 ${p.interest ?? "-"}/5`, `시작 의향 ${p.want_start ?? "-"}/5`].filter(Boolean).join(" · ")}</p>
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
      {p.status === "stopped" && <p className="mt-4 rounded-xl bg-zinc-100 px-4 py-3">중단 이유(아이): {p.stopped_reason}</p>}
      <h3 className="mb-2 mt-6 font-bold">상태 이력</h3>
      <ol className="grid gap-1 rounded-2xl border border-slate-200 bg-white p-4">{d.history.map((h: Any, i: number) => <li key={i} className="flex gap-3"><span className="w-24 shrink-0 text-slate-400">{day(h.created_at)}</span><span className="flex-1">{h.from_status ? `${STATUS_LABEL[h.from_status]} → ` : ""}{STATUS_LABEL[h.to_status]}{h.note ? ` · ${h.note}` : ""}</span><span className="text-sm text-slate-400">{h.actor === "parent" ? "부모" : h.actor === "child" ? "아이" : ""}</span></li>)}</ol>
      <h3 className="mb-2 mt-6 font-bold">부모 관찰 메모 <span className="font-normal text-slate-400">(아이에게 안 보여요)</span></h3>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex gap-2"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="관찰한 사실 위주로" /><Btn disabled={!note.trim()} onClick={async () => { try { await api("note.add", { project_id: p.id, body: note }); setNote(""); load(); } catch (e) { say((e as Error).message); } }}>남기기</Btn></div>
        <ul className="mt-3 grid gap-1.5">{(d.notes ?? []).map((n: Any) => <li key={n.id} className="flex gap-3"><span className="w-24 shrink-0 text-slate-400">{day(n.created_at)}</span><span className="whitespace-pre-wrap">{n.body}</span></li>)}</ul>
      </div>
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
