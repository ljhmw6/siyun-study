"use client";
// 시윤랩 아이 화면. 루틴 앱 메뉴는 하나도 없다. 문구는 친구 같은 반말.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Btn, Field, inputCls, Toast, useAsync } from "@/components/ui";
import { ACTIVE, coachIdea, coachProposal, DECISION_LABEL, fmtDay, IDEA_STATUS, LAB_NAME, NEEDS, PROPOSAL_FIELDS, STAGES, STATUS_LABEL, STATUS_TONE, type Coach } from "@/lib/lab";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;

const NAV: [string, string, string][] = [["home", "대시보드", "◎"], ["ideas", "아이디어", "✦"], ["projects", "프로젝트", "▤"], ["log", "활동 기록", "✎"], ["coach", "AI 코치", "?"], ["portfolio", "포트폴리오", "❒"]];

export function LabApp({ api }: { api: Api }) {
  const [tab, setTab] = useState("home");
  const [openId, setOpenId] = useState<string | null>(null);
  const { msg, setMsg } = useAsync();
  const go = (t: string, id: string | null = null) => { setTab(t); setOpenId(id); window.scrollTo(0, 0); };
  return (
    <div className="pb-28 lg:pb-10 lg:pl-28">
      <header className="sticky top-0 z-20 bg-slate-900 text-white shadow-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400 text-lg font-black text-slate-900">S</span>
          <div className="flex-1"><b className="text-lg tracking-tight">{LAB_NAME}</b><p className="text-xs text-slate-300">생각을 시작하고, 끝까지 완성하다.</p></div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "home" && <Home api={api} go={go} say={setMsg} />}
        {tab === "ideas" && <Ideas api={api} go={go} say={setMsg} />}
        {tab === "projects" && (openId ? <ProjectView id={openId} api={api} back={() => setOpenId(null)} say={setMsg} /> : <Projects api={api} open={(id) => setOpenId(id)} />)}
        {tab === "log" && <Soon title="활동 기록" step="실행 계획을 세우고 나면 여기에 활동을 기록해. 다음 단계에서 열려." />}
        {tab === "coach" && <Soon title="AI 코치" step="지금은 제안서를 쓸 때 옆에 나오는 질문 코치를 써. 질문을 남기면 나중에 답을 받는 AI 코치는 다음 단계에서 열려." />}
        {tab === "portfolio" && <Soon title="포트폴리오" step="프로젝트를 끝까지 완성하면 여기에 모여. 결과물 단계와 함께 열려." />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-28 lg:border-r lg:border-t-0 lg:bg-slate-900 lg:pb-0 lg:pt-20">
        <div className="mx-auto flex max-w-3xl lg:flex-col lg:gap-1">
          {NAV.map(([k, l, i]) => (
            <button key={k} onClick={() => go(k)} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold sm:text-sm lg:mx-2 lg:flex-none lg:rounded-2xl lg:py-3 ${tab === k ? "text-teal-700 lg:bg-teal-400/15 lg:text-teal-300" : "text-slate-400 lg:text-slate-400 lg:hover:text-white"}`}>
              <span className="text-xl leading-none">{i}</span>{l}
            </button>
          ))}
        </div>
      </nav>
      <Toast msg={msg} onDone={() => setMsg(null)} />
    </div>
  );
}

// ---------- 공통 ----------
function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</section>;
}
function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <div className="mb-3 mt-6 flex items-center gap-2"><h2 className="flex-1 text-lg font-bold tracking-tight text-slate-800">{children}</h2>{right}</div>;
}
function StatusChip({ s }: { s: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${STATUS_TONE[s] ?? "bg-slate-100"}`}>{STATUS_LABEL[s] ?? s}</span>;
}
function Soon({ title, step }: { title: string; step: string }) {
  return <Panel className="mt-2"><h1 className="mb-2 text-2xl font-extrabold">{title}</h1><p className="text-slate-600">{step}</p></Panel>;
}
function Scale({ value, onChange, labels }: { value: number | null; onChange: (v: number) => void; labels: [string, string] }) {
  return (
    <div>
      <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => onChange(n)} className={`min-h-11 flex-1 rounded-xl text-lg font-bold ${value === n ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{n}</button>)}</div>
      <div className="mt-1 flex justify-between text-xs text-slate-500"><span>{labels[0]}</span><span>{labels[1]}</span></div>
    </div>
  );
}
// 규칙 코치: 질문을 한 번에 하나씩 보여 준다
function CoachBox({ items, onFocus }: { items: Coach[]; onFocus?: (field?: string) => void }) {
  const [i, setI] = useState(0);
  if (!items.length) return <div className="rounded-2xl bg-teal-50 p-4 text-teal-900 ring-1 ring-teal-200"><b>질문 코치</b><p className="mt-1">지금은 더 물어볼 게 없어. 준비됐으면 내 봐.</p></div>;
  const at = i % items.length;
  const c = items[at];
  return (
    <div className="rounded-2xl bg-slate-900 p-4 text-white">
      <div className="flex items-center gap-2 text-sm text-teal-300"><b>질문 코치</b><span className="text-slate-400">{at + 1} / {items.length}</span></div>
      <p className="mt-1.5 text-lg font-semibold leading-snug">{c.q}</p>
      {c.why && <p className="mt-1 text-sm text-slate-300">{c.why}</p>}
      <div className="mt-3 flex gap-2">
        {c.field && onFocus && <button onClick={() => onFocus(c.field)} className="min-h-10 rounded-xl bg-teal-400 px-3 font-semibold text-slate-900">그 칸으로 가기</button>}
        {items.length > 1 && <button onClick={() => setI(at + 1)} className="min-h-10 rounded-xl bg-white/10 px-3 font-semibold">다른 질문</button>}
      </div>
    </div>
  );
}
function StageBar({ status }: { status: string }) {
  const map: Record<string, number> = { proposal: 1, approval: 2, on_hold: 2, rejected: 2, planning: 3, execution: 4, checkpoint: 5, finalization: 6, reflection: 7, done: 8, stopped: -1 };
  const at = map[status] ?? 0;
  return (
    <ol className="flex gap-1 overflow-x-auto pb-1">
      {STAGES.map(([k, l], n) => (
        <li key={k} className={`flex min-w-16 flex-1 flex-col items-center rounded-lg px-1 py-1.5 text-center text-xs font-semibold ${n < at ? "bg-teal-100 text-teal-800" : n === at ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"}`}>{l}</li>
      ))}
    </ol>
  );
}

// ---------- 대시보드 ----------
function nextStep(p: Any): string {
  switch (p.status) {
    case "proposal": return p.last_decision === "revise" ? `부모님이 고쳐 달래: ${p.last_comment ?? ""}` : "제안서 마저 쓰고 내기";
    case "approval": return "부모님 확인 기다리는 중";
    case "on_hold": return `부모님이 잠깐 보류했어: ${p.last_comment ?? ""}`;
    case "planning": return "승인됐어! 실행 계획 세우기 (다음 단계에서 열려)";
    default: return STATUS_LABEL[p.status] ?? "";
  }
}
function Home({ api, go, say }: { api: Api; go: (t: string, id?: string | null) => void; say: Say }) {
  const [d, setD] = useState<Any>(null);
  useEffect(() => { api("home").then(setD).catch((e) => say(e.message)); }, [api, say]);
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const count = (s: string) => d.counts.find((c: Any) => c.status === s)?.n ?? 0;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">오늘은 뭘 탐구해 볼까?</h1>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["아이디어", d.ideas, "ideas"], ["진행 중", `${d.active} / ${d.limit}`, "projects"], ["승인 대기", count("approval"), "projects"], ["완료", count("done"), "projects"]].map(([l, v, t]) => (
          <button key={l as string} onClick={() => go(t as string)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm"><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-3xl font-extrabold">{v}</p></button>
        ))}
      </div>
      <Title right={<Btn size="sm" onClick={() => go("ideas")}>+ 아이디어</Btn>}>지금 하고 있는 프로젝트</Title>
      {d.projects.length === 0 ? <Panel><p className="text-slate-600">아직 없어. 떠오른 아이디어를 먼저 보관함에 넣어 봐.</p></Panel> : (
        <div className="grid gap-3 md:grid-cols-2">
          {d.projects.map((p: Any) => (
            <button key={p.id} onClick={() => go("projects", p.id)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-400">
              <div className="flex items-start gap-2"><b className="flex-1 text-lg leading-snug">{p.title}</b><StatusChip s={p.status} /></div>
              {p.category && <p className="text-sm text-slate-500">{p.category}</p>}
              <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-slate-700">다음: {nextStep(p)}</p>
            </button>
          ))}
        </div>
      )}
      {d.active >= d.limit && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200">프로젝트는 동시에 2개까지야. 새 아이디어는 보관함에 넣어 두고, 하나를 끝내거나 멈춘 뒤에 시작하자.</p>}
    </>
  );
}

// ---------- 아이디어 보관함 ----------
function CategoryPick({ api, value, onChange, say }: { api: Api; value: number | null; onChange: (v: number | null) => void; say: Say }) {
  const [cats, setCats] = useState<Any[]>([]);
  const [adding, setAdding] = useState("");
  const load = useCallback(() => api("categories").then(setCats).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {cats.map((c) => <button key={c.id} onClick={() => onChange(value === c.id ? null : c.id)} className={`min-h-10 rounded-xl px-3 text-sm font-semibold ${value === c.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{c.name}</button>)}
      </div>
      <div className="mt-2 flex gap-2"><input className={`${inputCls} py-2 text-base`} placeholder="새 분야 직접 만들기" value={adding} onChange={(e) => setAdding(e.target.value)} />
        <Btn size="sm" kind="sub" disabled={!adding.trim()} onClick={async () => { try { const r = await api("category.add", { name: adding }); setAdding(""); await load(); onChange(r.id); } catch (e) { say((e as Error).message); } }}>추가</Btn></div>
    </div>
  );
}
function IdeaForm({ api, init, done, say }: { api: Api; init?: Any; done: () => void; say: Say }) {
  const [f, setF] = useState<Any>(init ?? { title: "", trigger_note: "", wonder: "", category_id: null });
  const coach = useMemo(() => coachIdea(f), [f]);
  return (
    <Panel className="mb-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div>
          <Field label="아이디어 제목"><input id="f-title" className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="예: 몬스터가 진화하는 게임" /></Field>
          <Field label="떠오른 계기"><input id="f-trigger_note" className={inputCls} value={f.trigger_note ?? ""} onChange={(e) => setF({ ...f, trigger_note: e.target.value })} placeholder="어디서 무엇을 보고?" /></Field>
          <Field label="궁금한 점"><textarea id="f-wonder" rows={2} className={inputCls} value={f.wonder ?? ""} onChange={(e) => setF({ ...f, wonder: e.target.value })} /></Field>
          <p className="mb-1.5 font-semibold text-slate-600">관련 분야</p>
          <CategoryPick api={api} value={f.category_id} onChange={(v) => setF({ ...f, category_id: v })} say={say} />
        </div>
        <CoachBox items={coach} onFocus={(k) => document.getElementById(`f-${k}`)?.focus()} />
      </div>
      <div className="mt-4 flex gap-2">
        <Btn disabled={!f.title.trim()} onClick={async () => { try { await api("idea.save", f); say("보관함에 넣었어"); done(); } catch (e) { say((e as Error).message); } }}>저장</Btn>
        <Btn kind="sub" onClick={done}>닫기</Btn>
      </div>
    </Panel>
  );
}
function Ideas({ api, go, say }: { api: Api; go: (t: string, id?: string | null) => void; say: Say }) {
  const [list, setList] = useState<Any[] | null>(null);
  const [form, setForm] = useState<Any | null>(null);
  const [convert, setConvert] = useState<Any | null>(null);
  const load = useCallback(() => api("idea.list").then(setList).catch((e) => say(e.message)), [api, say]);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <div className="flex items-end gap-3"><div className="flex-1"><h1 className="text-2xl font-extrabold">아이디어 보관함</h1><p className="text-slate-500">떠오르면 일단 넣어 둬. 개수 제한 없어.</p></div>{!form && <Btn onClick={() => setForm({})}>+ 새 아이디어</Btn>}</div>
      <div className="mt-4">{form && <IdeaForm api={api} init={form.id ? form : undefined} done={() => { setForm(null); load(); }} say={say} />}</div>
      {convert && <ConvertSheet api={api} idea={convert} close={() => setConvert(null)} done={(id) => { setConvert(null); go("projects", id); }} say={say} />}
      {!list ? <p className="p-8 text-center text-slate-400">불러오는 중…</p> : list.length === 0 ? <Panel><p className="text-slate-600">아직 비어 있어.</p></Panel> : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((i) => (
            <Panel key={i.id} className={i.status === "converted" || i.status === "on_hold" ? "opacity-70" : ""}>
              <div className="flex items-start gap-2"><b className="flex-1 text-lg">{i.title}</b><span className="rounded-md bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-600">{IDEA_STATUS[i.status]}</span></div>
              <p className="text-sm text-slate-500">{[i.category, fmtDay(i.created_at)].filter(Boolean).join(" · ")}</p>
              {i.trigger_note && <p className="mt-2 text-slate-700"><span className="text-slate-400">계기 </span>{i.trigger_note}</p>}
              {i.wonder && <p className="text-slate-700"><span className="text-slate-400">궁금 </span>{i.wonder}</p>}
              {i.status === "converted" ? <button onClick={() => go("projects", i.project_id)} className="mt-3 font-semibold text-teal-700">프로젝트 보기 →</button> : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Btn size="sm" onClick={() => setConvert(i)}>프로젝트로 만들기</Btn>
                  <Btn size="sm" kind="sub" onClick={() => setForm(i)}>고치기</Btn>
                  {(["kept", "developing", "on_hold"] as const).filter((s) => s !== i.status).map((s) => <Btn key={s} size="sm" kind="ghost" onClick={async () => { try { await api("idea.status", { id: i.id, status: s }); load(); } catch (e) { say((e as Error).message); } }}>{IDEA_STATUS[s]}로</Btn>)}
                </div>
              )}
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
// 아이디어 → 프로젝트: 관심과 시작 의향을 따로 묻는다(관심이 높아도 바로 시작하고 싶은 건 아닐 수 있음)
function ConvertSheet({ api, idea, close, done, say }: { api: Api; idea: Any; close: () => void; done: (id: string) => void; say: Say }) {
  const [interest, setInterest] = useState<number | null>(null);
  const [want, setWant] = useState<number | null>(null);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/50 p-3 sm:items-center">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-extrabold">「{idea.title}」 프로젝트로 만들기</h2>
        <p className="mb-4 text-slate-500">제안서를 쓰고 부모님 승인을 받으면 시작할 수 있어.</p>
        <p className="mb-1.5 font-semibold">이 주제, 얼마나 궁금해?</p>
        <Scale value={interest} onChange={setInterest} labels={["조금", "엄청"]} />
        <p className="mb-1.5 mt-4 font-semibold">지금 바로 시작하고 싶은 마음은?</p>
        <Scale value={want} onChange={setWant} labels={["나중에", "지금 당장"]} />
        <div className="mt-5 flex gap-2">
          <Btn className="flex-1" disabled={!interest || !want} onClick={async () => { try { const r = await api("project.create", { idea_id: idea.id, interest, want_start: want }); done(r.id); } catch (e) { say((e as Error).message); } }}>제안서 쓰기 시작</Btn>
          <Btn kind="sub" onClick={close}>취소</Btn>
        </div>
      </div>
    </div>
  );
}

// ---------- 프로젝트 ----------
function Projects({ api, open }: { api: Api; open: (id: string) => void }) {
  const [list, setList] = useState<Any[] | null>(null);
  useEffect(() => { api("project.list").then(setList).catch(() => setList([])); }, [api]);
  if (!list) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const groups: [string, (p: Any) => boolean][] = [["진행 중", (p) => p.status === "proposal" || ACTIVE.includes(p.status)], ["완료", (p) => p.status === "done"], ["멈춤·반려", (p) => p.status === "stopped" || p.status === "rejected"]];
  return (
    <>
      <h1 className="text-2xl font-extrabold">프로젝트</h1>
      {list.length === 0 && <Panel className="mt-4"><p className="text-slate-600">아이디어 보관함에서 &apos;프로젝트로 만들기&apos;를 눌러 시작해.</p></Panel>}
      {groups.map(([label, fn]) => {
        const items = list.filter(fn);
        if (!items.length) return null;
        return (
          <div key={label}>
            <Title>{label} <span className="text-slate-400">{items.length}</span></Title>
            <div className="grid gap-2">
              {items.map((p) => <button key={p.id} onClick={() => open(p.id)} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm hover:border-teal-400"><b className="flex-1">{p.title}</b><span className="text-sm text-slate-400">{p.category}</span><StatusChip s={p.status} /></button>)}
            </div>
          </div>
        );
      })}
    </>
  );
}
function ProjectView({ id, api, back, say }: { id: string; api: Api; back: () => void; say: Say }) {
  const [d, setD] = useState<Any>(null);
  const [stopping, setStopping] = useState(false);
  const [reason, setReason] = useState("");
  const load = useCallback(() => api("project.get", { id }).then(setD).catch((e) => say(e.message)), [api, id, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const p = d.project, last = d.approvals[0];
  const canStop = !["done", "stopped", "rejected"].includes(p.status);
  return (
    <>
      <button onClick={back} className="mb-2 font-semibold text-slate-500">← 프로젝트 목록</button>
      <div className="flex flex-wrap items-start gap-2"><h1 className="flex-1 text-2xl font-extrabold">{p.title}</h1><StatusChip s={p.status} /></div>
      <div className="mt-3"><StageBar status={p.status} /></div>
      {last && last.decision !== "approved" && (p.status === "proposal" || p.status === "on_hold" || p.status === "rejected") && (
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200"><b>부모님 의견 ({DECISION_LABEL[last.decision]})</b><p className="mt-1 whitespace-pre-wrap">{last.comment}</p></div>
      )}
      {p.status === "proposal" ? <ProposalEditor api={api} projectId={p.id} draft={d.proposals[0]} reload={load} say={say} /> : <ProposalRead pr={d.proposals.find((x: Any) => x.submitted_at) ?? d.proposals[0]} />}
      {p.status === "approval" && <Panel className="mt-4"><p className="text-slate-700">부모님이 확인하고 있어. 그동안 다른 아이디어를 보관함에 넣어 둬도 좋아.</p></Panel>}
      {p.status === "planning" && <Panel className="mt-4"><p className="text-slate-700">승인됐어! 실행 계획 세우기는 다음 단계에서 열려.</p></Panel>}
      {p.status === "stopped" && <Panel className="mt-4"><p className="text-slate-700">멈춘 이유: {p.stopped_reason}</p><p className="text-sm text-slate-500">지금까지 쓴 기록은 그대로 남아 있어.</p></Panel>}
      <Title>지나온 길</Title>
      <Panel><ol className="grid gap-1.5">{d.history.map((h: Any, n: number) => <li key={n} className="flex gap-3 text-slate-700"><span className="w-12 shrink-0 text-slate-400">{fmtDay(h.created_at)}</span><span>{STATUS_LABEL[h.to_status] ?? h.to_status}{h.note ? ` · ${h.note}` : ""}</span></li>)}</ol></Panel>
      {canStop && (
        <div className="mt-6">
          {!stopping ? <button onClick={() => setStopping(true)} className="text-slate-500 underline">이 프로젝트 멈추기</button> : (
            <Panel>
              <p className="mb-2 font-semibold">왜 멈추는지 한 줄만 적어 줘. 지금까지 기록은 지워지지 않아.</p>
              <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="예: 다른 게 더 궁금해져서 / 재료를 구하기 어려워서" />
              <div className="mt-3 flex gap-2"><Btn kind="warn" disabled={!reason.trim()} onClick={async () => { try { await api("project.stop", { id: p.id, reason }); setStopping(false); load(); } catch (e) { say((e as Error).message); } }}>멈추기</Btn><Btn kind="sub" onClick={() => setStopping(false)}>취소</Btn></div>
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
function ProposalRead({ pr }: { pr: Any }) {
  if (!pr) return null;
  return (
    <>
      <Title>제안서 (버전 {pr.version})</Title>
      <Panel>
        <dl className="grid gap-3">
          {PROPOSAL_FIELDS.map(([k, l]) => pr[k] ? <div key={k}><dt className="text-sm font-semibold text-slate-500">{l}</dt><dd className="whitespace-pre-wrap text-slate-800">{pr[k]}</dd></div> : null)}
          <div className="flex flex-wrap gap-4 text-slate-700"><span>예상 기간 {pr.est_days ?? "-"}일</span><span>예상 비용 {pr.est_cost ? `${pr.est_cost.toLocaleString()}원` : "없음"}</span></div>
        </dl>
      </Panel>
    </>
  );
}
function ProposalEditor({ api, projectId, draft, reload, say }: { api: Api; projectId: string; draft: Any; reload: () => void; say: Say }) {
  const blank = draft?.submitted_at ? { ...draft, submitted_at: null } : draft; // 수정 요청 뒤엔 마지막 제출본에서 이어 쓴다
  const [f, setF] = useState<Any>({ needs: {}, ...blank });
  const [dirty, setDirty] = useState(false);
  const set = (k: string, v: unknown) => { setF((o: Any) => ({ ...o, [k]: v })); setDirty(true); };
  const coach = useMemo(() => coachProposal(f), [f]);
  const save = async (quiet = false) => { await api("proposal.save", { project_id: projectId, fields: f }); setDirty(false); if (!quiet) say("저장했어"); };
  const focus = (k?: string) => { const el = document.getElementById(`p-${k}`); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.focus(); };
  return (
    <>
      <Title>제안서 쓰기</Title>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Panel>
          {PROPOSAL_FIELDS.map(([k, l, hint, req]) => (
            <Field key={k} label={`${l}${req ? " *" : ""}`}>
              {k === "title" ? <input id={`p-${k}`} className={inputCls} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={hint} />
                : <textarea id={`p-${k}`} rows={2} className={inputCls} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={hint} />}
            </Field>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="예상 기간(일) *"><input id="p-est_days" type="number" inputMode="numeric" min={1} max={365} className={inputCls} value={f.est_days ?? ""} onChange={(e) => set("est_days", e.target.value === "" ? null : Number(e.target.value))} /></Field>
            <Field label="예상 비용(원)"><input id="p-est_cost" type="number" inputMode="numeric" min={0} className={inputCls} value={f.est_cost ?? ""} onChange={(e) => set("est_cost", e.target.value === "" ? null : Number(e.target.value))} placeholder="없으면 비워 둬" /></Field>
          </div>
          <p className="mb-1.5 mt-2 font-semibold text-slate-600">해당되는 게 있으면 눌러 줘 (부모님이 같이 확인해)</p>
          <div className="flex flex-wrap gap-1.5">{NEEDS.map(([k, l]) => <button key={k} onClick={() => set("needs", { ...f.needs, [k]: !f.needs?.[k] })} className={`min-h-10 rounded-xl px-3 text-sm font-semibold ${f.needs?.[k] ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-700"}`}>{l}</button>)}</div>
          <div id="p-pre" className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
            <div><p className="mb-1.5 font-semibold">얼마나 어려울 것 같아?</p><Scale value={f.pre_difficulty ?? null} onChange={(v) => set("pre_difficulty", v)} labels={["쉬움", "아주 어려움"]} /></div>
            <div><p className="mb-1.5 font-semibold">끝까지 완성할 수 있을 것 같아?</p><Scale value={f.pre_likelihood ?? null} onChange={(v) => set("pre_likelihood", v)} labels={["잘 모르겠어", "꼭 할 수 있어"]} /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Btn kind="sub" onClick={async () => { try { await save(); } catch (e) { say((e as Error).message); } }}>{dirty ? "저장" : "저장됨"}</Btn>
            <Btn onClick={async () => { try { await save(true); await api("proposal.submit", { project_id: projectId }); say("부모님께 냈어!"); reload(); } catch (e) { say((e as Error).message); } }}>부모님께 내기</Btn>
          </div>
        </Panel>
        <div className="order-first lg:order-none lg:sticky lg:top-20 lg:self-start"><CoachBox items={coach} onFocus={focus} /><p className="mt-2 px-1 text-sm text-slate-500">코치는 질문만 해. 답은 네가 직접 써.</p></div>
      </div>
    </>
  );
}
