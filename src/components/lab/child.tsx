"use client";
// 시윤랩 아이 화면. 루틴 앱 메뉴는 하나도 없다. 문구는 친구 같은 반말.
import { useCallback, useEffect, useMemo, useState } from "react";
import { CoachBox, Panel, Scale, StageBar, StatusChip, Title } from "./bits";
import { ExecutionStage, LogTab, PlanStage } from "./work";
import { LabGuide } from "./guide";
import { InventLab } from "./invent";
import { InvPortfolio } from "./invent3";
import { CoachTab } from "./coach";
import { FinalizeStage, PortfolioList, ReflectStage, Story } from "./finish";
import { ProjectCard, ProjectSummary, useProjectDetails, WeekStrip } from "./views";
import { Btn, Field, inputCls, Toast, useAsync } from "@/components/ui";
import { ACTIVE, coachIdea, coachProposal, DECISION_LABEL, fmtDay, IDEA_STATUS, LAB_NAME, NEEDS, PROPOSAL_FIELDS, STATUS_LABEL } from "@/lib/lab";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;

// 네 번째 칸: 휴대폰처럼 좁은 화면에서 쓰는 짧은 이름
const NAV: [string, string, string, string][] = [["home", "대시보드", "◎", "홈"], ["ideas", "아이디어", "✦", "생각"], ["projects", "프로젝트", "▤", "프로젝트"], ["invent", "발명 연구소", "💡", "발명"], ["log", "활동 기록", "✎", "기록"], ["coach", "AI 코치", "?", "코치"], ["portfolio", "포트폴리오", "❒", "작품"], ["guide", "가이드", "☰", "가이드"]];

export function LabApp({ api, start }: { api: Api; start?: string | null }) {
  const [tab, setTab] = useState(start?.startsWith("invent") ? "invent" : "home");
  const [openId, setOpenId] = useState<string | null>(null);
  const { msg, setMsg } = useAsync();
  const go = (t: string, id: string | null = null) => { setTab(t); setOpenId(id); window.scrollTo(0, 0); };
  return (
    <div className="pb-28 lg:pb-10 lg:pl-28 print:p-0">
      <header className="sticky top-0 z-20 bg-slate-900 text-white shadow-md print:hidden">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400 text-lg font-black text-slate-900">S</span>
          <div className="flex-1"><b className="text-lg tracking-tight">{LAB_NAME}</b><p className="text-xs text-slate-300">생각을 시작하고, 끝까지 완성하다.</p></div>
          {/* 공부방으로 돌아가기(12/22 지향): 공부방 키는 같은 기기에 따로 저장돼 있어 주소만 옮기면 된다 */}
          <a href="/c" className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-semibold text-white hover:bg-white/20">📚 공부방</a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "home" && <Home api={api} go={go} say={setMsg} />}
        {tab === "ideas" && <Ideas api={api} go={go} say={setMsg} />}
        {tab === "projects" && (openId ? <ProjectView id={openId} api={api} back={() => setOpenId(null)} say={setMsg} /> : <Projects api={api} open={(id) => setOpenId(id)} />)}
        {tab === "invent" && <InventLab key={openId ?? "home"} api={api} say={setMsg} start={openId ? `project:${openId}` : start === "invent-problem" ? "problem-new" : undefined} />}
        {tab === "log" && <LogTab api={api} say={setMsg} open={(id) => go("projects", id)} />}
        {tab === "coach" && <CoachTab api={api} say={setMsg} />}
        {tab === "guide" && <LabGuide go={(t) => go(t)} />}
        {tab === "portfolio" && <><PortfolioList api={api} say={setMsg} open={(id) => go("projects", id)} /><InvPortfolio api={api} say={setMsg} open={(id) => go("invent", id)} /></>}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 print:hidden border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-28 lg:border-r lg:border-t-0 lg:bg-slate-900 lg:pb-0 lg:pt-20">
        <div className="mx-auto grid max-w-3xl grid-cols-8 lg:flex lg:flex-col lg:gap-1">
          {NAV.map(([k, l, i, sl]) => (
            <button key={k} onClick={() => go(k)} className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 whitespace-nowrap font-semibold lg:mx-2 lg:flex-none lg:rounded-2xl lg:py-3 ${tab === k ? "text-teal-700 lg:bg-teal-400/15 lg:text-teal-300" : "text-slate-400 lg:text-slate-400 lg:hover:text-white"}`}>
              <span className="text-xl leading-none">{i}</span><span className="text-[12px] tracking-tighter sm:hidden">{sl}</span><span className="hidden text-sm sm:inline">{l}</span>
            </button>
          ))}
        </div>
      </nav>
      <Toast msg={msg} onDone={() => setMsg(null)} />
    </div>
  );
}

// ---------- 대시보드 ----------
function nextStep(p: Any): string {
  switch (p.status) {
    case "proposal": return p.last_decision === "revise" ? `부모님이 고쳐 달래: ${p.last_comment ?? ""}` : "제안서 마저 쓰고 내기";
    case "approval": return "부모님 확인 기다리는 중";
    case "on_hold": return `부모님이 잠깐 보류했어: ${p.last_comment ?? ""}`;
    case "planning": return "승인됐어! 실행 계획 세우고 시작하기";
    case "execution": return "오늘 한 걸 활동 기록에 남기기";
    default: return STATUS_LABEL[p.status] ?? "";
  }
}
function Home({ api, go, say }: { api: Api; go: (t: string, id?: string | null) => void; say: Say }) {
  const [d, setD] = useState<Any>(null);
  const [acts, setActs] = useState<Any[]>([]);
  useEffect(() => { api("home").then(setD).catch((e) => say(e.message)); api("activity.list").then(setActs).catch(() => {}); }, [api, say]);
  const details = useProjectDetails(api, "project.get", (d?.projects ?? []).map((p: Any) => p.id));
  if (!d) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const count = (s: string) => d.counts.find((c: Any) => c.status === s)?.n ?? 0;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">오늘은 뭘 탐구해 볼까?</h1>
      {d.projects.length === 0 && <button onClick={() => go("guide")} className="mt-3 w-full rounded-2xl bg-slate-900 px-5 py-4 text-left text-white"><b className="text-teal-300">처음이야?</b> 시윤랩 가이드부터 읽어 봐. 어떻게 시작하는지 다 나와 있어 →</button>}
      {d.coach?.answered > 0 && <button onClick={() => go("coach")} className="mt-3 w-full rounded-2xl bg-violet-50 px-5 py-3 text-left text-violet-900 ring-1 ring-violet-200"><b>AI 코치 답이 왔어 ({d.coach.answered})</b> 보러 가기 →</button>}
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div>
          <div className="mb-3 flex items-center gap-2"><h2 className="flex-1 text-lg font-bold tracking-tight text-slate-800">지금 하고 있는 프로젝트 <span className="text-slate-400">{d.active} / {d.limit}</span></h2><Btn size="sm" kind="sub" onClick={() => go("ideas")}>+ 아이디어</Btn></div>
          {d.projects.length === 0 ? <Panel><p className="text-slate-600">아직 없어. 떠오른 아이디어를 먼저 보관함에 넣어 봐.</p></Panel> : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {d.projects.map((p: Any) => <ProjectCard key={p.id} p={p} d={details[p.id]} next={nextStep(p)} onClick={() => go("projects", p.id)} />)}
            </div>
          )}
          {d.active >= d.limit && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200">프로젝트는 동시에 2개까지야. 새 아이디어는 보관함에 넣어 두고, 하나를 끝내거나 멈춘 뒤에 시작하자.</p>}
        </div>
        <div className="grid gap-3">
          <WeekStrip acts={acts} title="최근 2주 탐구" />
          <div className="grid grid-cols-3 gap-2">
            {[["아이디어", d.ideas, "ideas"], ["승인 대기", count("approval"), "projects"], ["완료", count("done"), "projects"]].map(([l, v, t]) => (
              <button key={l as string} onClick={() => go(t as string)} className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left shadow-sm"><p className="text-xs font-semibold text-slate-500">{l}</p><p className="mt-0.5 text-2xl font-extrabold">{v}</p></button>
            ))}
          </div>
          <button onClick={() => go("log")} className="rounded-2xl bg-teal-600 px-4 py-3 text-left font-semibold text-white">✎ 오늘 한 거 기록하러 가기 →</button>
        </div>
      </div>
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
const IDEA_TONE: Record<string, string> = { developing: "border-l-teal-400", kept: "border-l-sky-300", on_hold: "border-l-slate-300", converted: "border-l-emerald-300" };
const IDEA_CHIP: Record<string, string> = { developing: "bg-teal-100 text-teal-800", kept: "bg-sky-100 text-sky-800", on_hold: "bg-slate-200 text-slate-600", converted: "bg-emerald-100 text-emerald-800" };
const IDEA_MOVE: Record<string, string> = { developing: "발전", kept: "보관", on_hold: "보류" };
function Ideas({ api, go, say }: { api: Api; go: (t: string, id?: string | null) => void; say: Say }) {
  const [list, setList] = useState<Any[] | null>(null);
  const [form, setForm] = useState<Any | null>(null);
  const [convert, setConvert] = useState<Any | null>(null);
  const [quick, setQuick] = useState("");
  const [tab, setTab] = useState("live");
  const [cat, setCat] = useState("");
  const [showDone, setShowDone] = useState(false);
  const load = useCallback(() => api("idea.list").then(setList).catch((e) => say(e.message)), [api, say]);
  useEffect(() => { load(); }, [load]);
  const all = list ?? [];
  const live = all.filter((i) => i.status !== "converted");
  const converted = all.filter((i) => i.status === "converted");
  const cats = [...new Set(live.map((i) => i.category).filter(Boolean))] as string[];
  const order: Record<string, number> = { developing: 0, kept: 1, on_hold: 2 };
  const shown = live.filter((i) => (tab === "live" ? i.status !== "on_hold" : i.status === tab) && (!cat || i.category === cat)).sort((x, y) => order[x.status] - order[y.status]);
  const count = (s: string) => live.filter((i) => i.status === s).length;
  const addQuick = async () => { if (!quick.trim()) return; try { await api("idea.save", { title: quick.trim() }); setQuick(""); say("보관함에 넣었어. 나중에 '고치기'로 더 적어도 돼"); load(); } catch (e) { say((e as Error).message); } };
  const move = async (id: string, status: string) => { try { await api("idea.status", { id, status }); load(); } catch (e) { say((e as Error).message); } };
  return (
    <>
      <div className="flex flex-wrap items-end gap-3"><div className="flex-1"><h1 className="text-2xl font-extrabold">아이디어 보관함</h1><p className="text-slate-500">떠오르면 일단 넣어 둬. 개수 제한 없어.</p></div>{!form && <Btn kind="sub" onClick={() => setForm({})}>자세히 쓰기</Btn>}</div>
      {!form && (
        <div className="mt-4 flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <input className="min-h-12 flex-1 rounded-xl px-3 text-lg outline-none" value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addQuick(); }} placeholder="떠오른 거 한 줄로 바로 넣기 (예: 개미는 왜 줄 서서 갈까?)" />
          <Btn disabled={!quick.trim()} onClick={addQuick}>넣기</Btn>
        </div>
      )}
      <div className="mt-4">{form && <IdeaForm api={api} init={form.id ? form : undefined} done={() => { setForm(null); load(); }} say={say} />}</div>
      {convert && <ConvertSheet api={api} idea={convert} close={() => setConvert(null)} done={(id) => { setConvert(null); go("projects", id); }} say={say} />}
      {!list ? <p className="p-8 text-center text-slate-400">불러오는 중…</p> : (
        <>
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 [&>*]:shrink-0">
            {([["live", `지금 아이디어 ${count("developing") + count("kept")}`], ["developing", `발전 중 ${count("developing")}`], ["on_hold", `보류 ${count("on_hold")}`]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={`min-h-10 rounded-xl px-3 text-sm font-semibold ${tab === k ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</button>
            ))}
            {cats.length > 1 && <span className="mx-1 h-6 w-px bg-slate-300" />}
            {cats.length > 1 && cats.map((c) => <button key={c} onClick={() => setCat(cat === c ? "" : c)} className={`min-h-10 rounded-xl px-3 text-sm ${cat === c ? "bg-teal-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}>#{c}</button>)}
          </div>
          {shown.length === 0 ? <Panel className="mt-3"><p className="text-slate-600">{live.length === 0 ? "아직 비어 있어. 위 칸에 한 줄로 넣어 봐." : "여기는 비어 있어."}</p></Panel> : (
            <div className="mt-3 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {shown.map((i) => (
                <div key={i.id} className={`flex flex-col rounded-2xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm ${IDEA_TONE[i.status]} ${i.status === "on_hold" ? "opacity-75" : ""}`}>
                  <div className="flex items-start gap-2"><b className="flex-1 text-lg leading-snug">{i.title}</b><button onClick={() => setForm(i)} className="text-sm font-semibold text-slate-400">고치기</button></div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs"><span className={`rounded-md px-2 py-0.5 font-bold ${IDEA_CHIP[i.status]}`}>{IDEA_STATUS[i.status]}</span>{i.category && <span className="text-slate-500">#{i.category}</span>}<span className="text-slate-400">{fmtDay(i.created_at)}</span></div>
                  {i.wonder && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-amber-950">❓ {i.wonder}</p>}
                  {i.trigger_note && <p className="mt-1.5 text-sm text-slate-500">계기: {i.trigger_note}</p>}
                  {!i.wonder && !i.trigger_note && <p className="mt-2 text-sm text-slate-400">궁금한 점을 적어 두면 프로젝트로 키우기 쉬워.</p>}
                  <div className="mt-auto pt-3">
                    <div className="flex items-center gap-2">
                      <Btn size="sm" className="whitespace-nowrap" onClick={() => setConvert(i)}>프로젝트로 →</Btn>
                      <div className="ml-auto flex rounded-lg bg-slate-100 p-0.5">
                        {(["developing", "kept", "on_hold"] as const).map((st) => <button key={st} onClick={() => st !== i.status && move(i.id, st)} className={`min-h-8 rounded-md px-2 text-xs font-semibold ${i.status === st ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{IDEA_MOVE[st]}</button>)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {converted.length > 0 && (
            <div className="mt-6">
              <button onClick={() => setShowDone(!showDone)} className="font-bold text-slate-700">프로젝트가 된 아이디어 {converted.length} {showDone ? "▲" : "▼"}</button>
              {showDone && <div className="mt-2 grid gap-2 md:grid-cols-2">{converted.map((i) => <button key={i.id} onClick={() => go("projects", i.project_id)} className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-left ring-1 ring-slate-200"><span className="flex-1">{i.title}</span><span className="text-sm font-semibold text-teal-700">프로젝트 보기 →</span></button>)}</div>}
            </div>
          )}
        </>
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
  const live = (list ?? []).filter((p) => p.status === "proposal" || ACTIVE.includes(p.status));
  const details = useProjectDetails(api, "project.get", live.map((p) => p.id));
  if (!list) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const done = list.filter((p) => p.status === "done");
  const off = list.filter((p) => p.status === "stopped" || p.status === "rejected");
  return (
    <>
      <h1 className="text-2xl font-extrabold">프로젝트</h1>
      {list.length === 0 && <Panel className="mt-4"><p className="text-slate-600">아이디어 보관함에서 &apos;프로젝트로 만들기&apos;를 눌러 시작해.</p></Panel>}
      {live.length > 0 && (
        <>
          <Title>진행 중 <span className="text-slate-400">{live.length}</span></Title>
          <div className="grid gap-3 md:grid-cols-2">{live.map((p) => <ProjectCard key={p.id} p={p} d={details[p.id]} next={nextStep({ ...p, last_decision: details[p.id]?.approvals?.[0]?.decision, last_comment: details[p.id]?.approvals?.[0]?.comment })} onClick={() => open(p.id)} />)}</div>
        </>
      )}
      {done.length > 0 && (
        <>
          <Title>완료 <span className="text-slate-400">{done.length}</span></Title>
          <div className="grid gap-3 md:grid-cols-2">{done.map((p) => <ProjectCard key={p.id} p={p} onClick={() => open(p.id)} />)}</div>
        </>
      )}
      {off.length > 0 && (
        <>
          <Title>멈춤·반려 <span className="text-slate-400">{off.length}</span></Title>
          <div className="grid gap-2 md:grid-cols-2">{off.map((p) => <button key={p.id} onClick={() => open(p.id)} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-left text-slate-600 ring-1 ring-slate-200"><span className="flex-1">{p.title}</span><StatusChip s={p.status} /></button>)}</div>
        </>
      )}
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
      <button onClick={back} className="mb-2 font-semibold text-slate-500 print:hidden">← 프로젝트 목록</button>
      <div className="print:hidden"><div className="flex flex-wrap items-start gap-2"><h1 className="flex-1 text-2xl font-extrabold">{p.title}</h1><StatusChip s={p.status} /></div>
      {p.category && <p className="text-slate-500">{p.category}</p>}
      <div className="mt-3"><StageBar status={p.status} /></div></div>
      {!["proposal", "approval", "done"].includes(p.status) && <ProjectSummary d={d} />}
      {last && last.decision !== "approved" && (p.status === "proposal" || p.status === "on_hold" || p.status === "rejected") && (
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200"><b>부모님 의견 ({DECISION_LABEL[last.decision]})</b><p className="mt-1 whitespace-pre-wrap">{last.comment}</p></div>
      )}
      {(() => {
        // 부모님이 되돌려 보낸 프로젝트: 다시 끝낼 때까지 이유를 위에 보여 준다
        const h = d.history as Any[];
        const i = h.map((x) => x.actor === "parent" && ["finalization", "reflection", "done"].includes(x.from_status) && ["execution", "finalization"].includes(x.to_status)).lastIndexOf(true);
        if (i < 0 || h.slice(i + 1).some((x) => x.to_status === "done") || ["done", "stopped"].includes(p.status)) return null;
        const sb = h[i];
        return (
          <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-rose-900 ring-1 ring-rose-200 print:hidden">
            <b>↩️ 부모님이 다시 해 보라고 돌려보냈어 ({sb.to_status === "execution" ? "실행 단계로" : "결과물 단계로"})</b>
            <p className="mt-1 whitespace-pre-wrap">{sb.note}</p>
            <p className="mt-2 text-sm text-rose-700">{sb.to_status === "execution" ? "실험을 다시 하고 활동 기록에 실제로 나온 결과를 적어 줘. 그다음 마무리 → 결과물 → 회고 순서로 다시 끝내면 돼." : "아래 결과물에서 ✏️ 고치기를 눌러 결과와 결론을 고친 다음, 회고도 다시 보고 끝내면 돼."}</p>
          </div>
        );
      })()}
      {p.status === "proposal" && <ProposalEditor api={api} projectId={p.id} draft={d.proposals[0]} reload={load} say={say} />}
      {p.status === "approval" && <Panel className="mt-4"><p className="text-slate-700">부모님이 확인하고 있어. 그동안 다른 아이디어를 보관함에 넣어 둬도 좋아.</p></Panel>}
      {p.status === "planning" && <PlanStage key={d.plans.length} api={api} d={d} reload={load} say={say} />}
      {p.status === "finalization" && <FinalizeStage api={api} d={d} reload={load} say={say} />}
      {p.status === "reflection" && <ReflectStage key={p.status} api={api} d={d} reload={load} say={say} />}
      {p.status === "done" && <Story d={d} />}
      {(["execution", "checkpoint"].includes(p.status) || (p.status === "stopped" && d.plans.length > 0)) && <ExecutionStage api={api} d={d} reload={load} say={say} />}
      {["finalization", "reflection", "done"].includes(p.status) && <details className="mt-6 print:hidden"><summary className="cursor-pointer font-bold text-slate-700">계획·활동 기록 다시 보기 ({d.activities.length})</summary><ExecutionStage api={api} d={d} reload={load} say={say} /></details>}
      {p.status !== "proposal" && (
        <details className="mt-6 print:hidden"><summary className="cursor-pointer font-bold text-slate-700">승인받은 제안서 보기</summary><ProposalRead pr={d.proposals.find((x: Any) => x.submitted_at) ?? d.proposals[0]} /></details>
      )}
      {p.status === "stopped" && <Panel className="mt-4"><p className="text-slate-700">멈춘 이유: {p.stopped_reason}</p><p className="text-sm text-slate-500">지금까지 쓴 기록은 그대로 남아 있어.</p></Panel>}
      <details className="mt-4 print:hidden"><summary className="cursor-pointer font-bold text-slate-700">지나온 길 ({d.history.length})</summary>
        <ol className="mt-2 flex flex-wrap items-center gap-1.5">{d.history.map((h: Any, n: number) => <li key={n} className="flex items-center gap-1.5 text-sm">{n > 0 && <span className="text-slate-300">→</span>}<span className="rounded-lg bg-white px-2.5 py-1 ring-1 ring-slate-200"><span className="text-slate-400">{fmtDay(h.created_at)}</span> {STATUS_LABEL[h.to_status] ?? h.to_status}{h.note ? ` · ${h.note}` : ""}</span></li>)}</ol>
      </details>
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
