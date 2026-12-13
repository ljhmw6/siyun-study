"use client";
// 시윤랩 발명 연구소 Phase 2: 기존 제품 조사 · 설계 및 제작실 · 실험 및 검증실 · 개선 이력 · 부모 안전 확인.
// 원칙: 설계는 고치면 새 버전(예전 것은 그대로), 실험은 회차로 쌓임, 위험 표시가 있으면 부모 안전 확인 뒤에만 만들기·실험 기록.
// 부모(ro)는 보기와 '안전 확인'만 한다. 결정은 시윤이 몫.
import { useCallback, useMemo, useRef, useState } from "react";
import { CoachBox, Panel } from "./bits";
import { Btn, Field, inputCls } from "@/components/ui";
import {
  coachDesign, coachResearch, coachTest, DIFF, DIFF_LABEL, HAZARD_ICON, HAZARD_LABEL, HAZARDS, INV_STATUS_LABEL, RESEARCH_KIND,
  RESEARCH_KIND_LABEL, SURE, SURE_LABEL, SURE_TONE,
} from "@/lib/invention";
import { Attach, Empty, InvChip, md, mdt, Thumbs, upload, useLoad, type Any, type Api, type Ctx, type Say } from "./invent";
import { CoachThread } from "./invent3";

const ymd = (v: unknown) => { const s = String(v ?? "").slice(0, 10); return s ? `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}` : ""; };
const todayKST = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
const run = (say: Say, fn: () => Promise<unknown>, ok: string, after?: () => void) => fn().then(() => { say(ok); after?.(); }).catch((e) => say((e as Error).message));

// ---------- 공용 조각 ----------
function HazardChips({ hz, note }: { hz?: string[]; note?: string | null }) {
  if (!hz?.length) return null;
  return <div className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-900 ring-1 ring-rose-200"><b>어른과 함께:</b> {hz.map((h) => `${HAZARD_ICON[h]} ${HAZARD_LABEL[h]}`).join(" · ")}{note && <p className="mt-0.5 text-rose-800">{note}</p>}</div>;
}
function SafetyState({ safe, hz, safety }: { safe: boolean; hz?: string[]; safety?: Any[] }) {
  if (!hz?.length) return null;
  const last = safety?.[0];
  if (safe) return <p className="mt-1.5 text-sm font-semibold text-emerald-700">✓ 어른 안전 확인 완료 {last && `(${md(last.created_at)}${last.note ? ` · ${last.note}` : ""})`}</p>;
  if (last?.decision === "hold") return <p className="mt-1.5 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">✋ 어른이 잠깐 멈춰 달래: {last.note}</p>;
  return <p className="mt-1.5 text-sm font-semibold text-amber-700">⏳ 어른 안전 확인을 기다리는 중 (확인 전엔 기록을 못 남겨)</p>;
}
// 부모 전용: 안전 확인 버튼(설계 또는 실험)
export function SafetyBox({ api, say, target, done }: { api: Api; say: Say; target: { design_id?: string; experiment_id?: string }; done: () => void }) {
  const [note, setNote] = useState("");
  return (
    <div className="mt-2 rounded-xl bg-white p-3 ring-1 ring-rose-200">
      <p className="text-sm font-semibold text-slate-700">부모 안전 확인: 재료·도구·장소를 보고 함께할 수 있으면 확인해 주세요. 아이디어나 설계 내용은 바꾸지 않아요.</p>
      <input className={`${inputCls} mt-2`} placeholder="메모 (예: 가위는 어른과 함께, 글루건은 저온용)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-2 flex flex-wrap gap-2">
        <Btn size="sm" onClick={() => run(say, () => api("inv.safety.check", { ...target, decision: "ok", note }), "안전 확인을 남겼어요", done)}>✓ 안전 확인</Btn>
        <Btn size="sm" kind="sub" onClick={() => run(say, () => api("inv.safety.check", { ...target, decision: "hold", note }), "잠깐 멈춤을 남겼어요", done)}>✋ 잠깐 멈춤(이유 필수)</Btn>
      </div>
    </div>
  );
}
function HazardPick({ v, set, note, setNote }: { v: string[]; set: (v: string[]) => void; note?: string; setNote?: (v: string) => void }) {
  return (
    <div>
      <p className="mb-1.5 font-semibold text-slate-700">어른과 함께 해야 하는 게 있어?</p>
      <div className="flex flex-wrap gap-1.5">{HAZARDS.map(([k, l, i]) => <button key={k} onClick={() => set(v.includes(k) ? v.filter((x) => x !== k) : [...v, k])} className={`min-h-11 rounded-xl px-3 text-sm font-semibold ${v.includes(k) ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-600"}`}>{i} {l}</button>)}</div>
      {v.length > 0 && <p className="mt-1.5 text-sm text-rose-700">표시하면 어른이 안전 확인을 해 준 다음에 만들기·실험 기록을 남길 수 있어.</p>}
      {v.length > 0 && setNote && <input className={`${inputCls} mt-2`} placeholder="어떤 작업이 위험할 수 있어? (예: 칼로 우유팩 자르기)" value={note ?? ""} onChange={(e) => setNote(e.target.value)} />}
    </div>
  );
}
// 프로젝트 고르기(설계·실험실 위쪽)
function ProjectPick({ projects, cur, set }: { projects: Any[]; cur: string | null; set: (id: string) => void }) {
  return (
    <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
      {projects.map((p) => <button key={p.id} onClick={() => set(p.id)} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 font-semibold ${cur === p.id ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}><span className="max-w-48 truncate">{p.title}</span><span className={`rounded px-1.5 text-xs ${cur === p.id ? "bg-white/20" : "bg-slate-100"}`}>{INV_STATUS_LABEL[p.status]}</span></button>)}
    </div>
  );
}
function useProjects(api: Api, say: Say, initial?: string | null) {
  const fn = useCallback(() => api("inv.project.list"), [api]);
  const [ps] = useLoad<Any[]>(fn, say);
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const list = useMemo(() => (ps ?? []).filter((p) => p.status !== "done" || p.id === initial).concat((ps ?? []).filter((p) => p.status === "done" && p.id !== initial)), [ps, initial]);
  const cur = sel ?? list.find((p) => ["design", "build", "test", "improve"].includes(p.status))?.id ?? list[0]?.id ?? null;
  return { ps, list, cur, setSel };
}
function Rows({ rows, set, cols }: { rows: Any[]; set: (v: Any[]) => void; cols: [string, string, string][] }) {
  return (
    <div className="grid gap-1.5">
      {rows.map((r, n) => (
        <div key={n} className="flex gap-1.5">
          {cols.map(([k, ph, w]) => <input key={k} className={`${inputCls} ${w}`} placeholder={ph} value={r[k] ?? ""} onChange={(e) => set(rows.map((x, i) => i === n ? { ...x, [k]: e.target.value } : x))} />)}
          <button aria-label="줄 지우기" onClick={() => set(rows.filter((_, i) => i !== n))} className="min-h-11 shrink-0 rounded-xl bg-slate-100 px-3 text-slate-500">✕</button>
        </div>
      ))}
      <button onClick={() => set([...rows, {}])} className="min-h-10 justify-self-start rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-700">＋ 한 줄 더</button>
    </div>
  );
}
function Modal({ children, close, title }: { children: React.ReactNode; close: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm sm:p-4">
      <div className="mx-auto my-4 max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center"><h2 className="flex-1 text-xl font-extrabold">{title}</h2><button onClick={close} className="min-h-10 rounded-xl px-3 text-slate-500">닫기</button></div>
        {children}
      </div>
    </div>
  );
}

// ================= 기존 제품·기술 조사 (프로젝트 상세 안) =================
export function ResearchPanel({ api, say, ro, project, rows, reload }: { api: Api; say: Say; ro?: boolean; project: Any; rows: Any[]; reload: () => void }) {
  const [form, setForm] = useState<Any | null>(null);
  return (
    <Panel>
      <div className="flex items-center gap-2"><b className="flex-1 text-slate-800">기존 제품·기술 조사 {rows.length}개</b>{!ro && <Btn size="sm" kind="soft" onClick={() => setForm({ kind: "product", sure: "guess" })}>＋ 조사</Btn>}</div>
      <p className="mt-1 text-sm text-slate-500">비슷한 게 있어도 괜찮아. 그 물건이 못 푸는 문제를 찾는 게 중요해.</p>
      {rows.length ? <div className="mt-2 grid gap-2">{rows.map((r) => (
        <div key={r.id} className="rounded-xl bg-slate-50 p-3">
          <div className="flex flex-wrap items-center gap-1.5"><span className="rounded bg-white px-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">{RESEARCH_KIND_LABEL[r.kind]}</span><span className={`rounded px-1.5 text-xs font-semibold ${SURE_TONE[r.sure]}`}>{SURE_LABEL[r.sure]}</span>{r.author !== "child" && <span className="rounded bg-violet-100 px-1.5 text-xs font-semibold text-violet-800">{r.author === "ai" ? "AI가 찾음" : "부모"}</span>}<b className="min-w-0 flex-1 truncate">{r.name}</b>{!ro && r.author === "child" && <button onClick={() => setForm(r)} className="text-sm font-semibold text-indigo-600">고치기</button>}</div>
          <dl className="mt-1 grid gap-1 text-sm">{[["what", "무엇·어떻게"], ["strengths", "좋은 점"], ["limits", "한계·못 푸는 문제"], ["difference", "내 아이디어와 다른 점"]].map(([k, l]) => r[k] ? <div key={k}><dt className="inline text-slate-400">{l}: </dt><dd className="inline whitespace-pre-wrap">{r[k]}</dd></div> : null)}</dl>
          {(r.source_url || r.source_note) && <p className="mt-1 text-xs text-slate-500">출처: {r.source_note}{r.source_url && <> <a href={r.source_url} target="_blank" rel="noreferrer" className="break-all text-indigo-600 underline">{r.source_url}</a></>}</p>}
          <Thumbs files={r.files} />
        </div>))}</div> : <div className="mt-2"><Empty>{ro ? "아직 조사 기록이 없어요." : "아직 없어. 비슷한 물건을 하나 찾아 적어 봐."}</Empty></div>}
      {!ro && <div className="mt-3"><CoachBox items={coachResearch(rows)} /></div>}
      <CoachThread api={api} say={say} ro={ro} kind="research" id={project.id} />
      {form && <ResearchForm api={api} say={say} project={project} init={form} close={() => setForm(null)} saved={() => { setForm(null); reload(); }} />}
    </Panel>
  );
}
function ResearchForm({ api, say, project, init, close, saved }: { api: Api; say: Say; project: Any; init: Any; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ ...init });
  const [files, setFiles] = useState<Any[]>([]);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Modal title={init.id ? "조사 고치기" : "기존 제품·기술 조사"} close={close}>
      <div className="mt-3 grid gap-3">
        <div className="flex flex-wrap gap-1.5">{RESEARCH_KIND.map(([k, l, h]) => <button key={k} onClick={() => set("kind", k)} className={`rounded-xl px-3 py-2 text-left ${f.kind === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}><b className="text-sm">{l}</b><span className={`block text-xs ${f.kind === k ? "text-slate-300" : "text-slate-500"}`}>{h}</span></button>)}</div>
        <Field label="이름 *"><input className={inputCls} maxLength={80} value={f.name ?? ""} onChange={(e) => set("name", e.target.value)} placeholder="예: 우산 빗물 제거기" /></Field>
        <Field label="무엇이고 어떻게 작동해?"><textarea className={inputCls} rows={2} value={f.what ?? ""} onChange={(e) => set("what", e.target.value)} /></Field>
        <Field label="좋은 점"><textarea className={inputCls} rows={2} value={f.strengths ?? ""} onChange={(e) => set("strengths", e.target.value)} /></Field>
        <Field label="한계 · 아직 못 푸는 문제"><textarea className={inputCls} rows={2} value={f.limits ?? ""} onChange={(e) => set("limits", e.target.value)} /></Field>
        <Field label="내 아이디어와 다른 점"><textarea className={inputCls} rows={2} value={f.difference ?? ""} onChange={(e) => set("difference", e.target.value)} placeholder={project.final_title ? `「${project.final_title}」와 비교하면?` : ""} /></Field>
        <div><p className="mb-1.5 font-semibold text-slate-700">확인한 거야, 짐작이야?</p><div className="flex flex-wrap gap-1.5">{SURE.map(([k, l]) => <button key={k} onClick={() => set("sure", k)} className={`min-h-11 rounded-xl px-3 font-semibold ${f.sure === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>)}</div></div>
        <Field label={`어디서 봤어? ${f.sure === "checked" ? "*" : ""}`}><input className={inputCls} value={f.source_note ?? ""} onChange={(e) => set("source_note", e.target.value)} placeholder="책 이름, 가게, 영상, 물어본 사람" /></Field>
        <Field label="인터넷 주소(있으면)"><input className={inputCls} value={f.source_url ?? ""} onChange={(e) => set("source_url", e.target.value)} placeholder="https://" /></Field>
        {!init.id && <Attach items={files} setItems={setFiles} say={say} />}
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.research.save", { id: init.id, project_id: project.id, fields: f }); await upload(api, "inv_research", r.id, files); say(init.id ? "고쳤어" : "조사를 남겼어"); saved(); } catch (e) { say((e as Error).message); } }}>저장</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}

// ================= 설계 및 제작실 =================
export function MakeRoom({ api, say, ro, go, initial }: Ctx & { initial?: string | null }) {
  const { ps, list, cur, setSel } = useProjects(api, say, initial);
  if (!ps) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">설계 및 제작실</h1>
      <p className="mt-1 text-slate-600">{ro ? "시윤이가 그린 설계와 만들기 기록이에요." : "고른 아이디어를 설계도로 그리고, 만든 과정을 날마다 남기는 곳이야."}</p>
      {list.length ? <ProjectPick projects={list} cur={cur} set={setSel} /> : <div className="mt-4"><Empty action={!ro && <Btn onClick={() => go("projects")}>발명 프로젝트로</Btn>}>먼저 발명 프로젝트를 만들어 줘.</Empty></div>}
      {cur && <MakeBoard key={cur} api={api} say={say} ro={ro} pid={cur} />}
    </>
  );
}
function MakeBoard({ api, say, ro, pid }: { api: Api; say: Say; ro?: boolean; pid: string }) {
  const fn = useCallback(() => api("inv.work", { project_id: pid }), [api, pid]);
  const [w, load] = useLoad<Any>(fn, say);
  const [dform, setDform] = useState<Any | null>(null);
  const [bform, setBform] = useState<Any | null>(null);
  const [hist, setHist] = useState(false);
  if (!w) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const d = w.designs[0] ?? null;
  const older = w.designs.slice(1);
  const canBuild = !!d && d.safe;
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="grid min-w-0 gap-4">
        {w.final ? <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200"><p className="text-sm font-semibold text-amber-700">★ 만들 아이디어</p><p className="font-bold">{w.final.title}</p>{w.final.how && <p className="text-sm text-slate-600">{w.final.how}</p>}</div>
          : <p className="rounded-2xl bg-slate-50 px-4 py-3 text-slate-600">아직 최종 아이디어를 안 골랐어. 골라 두면 설계에 연결돼. (안 골라도 설계는 할 수 있어)</p>}
        <Panel>
          <div className="flex flex-wrap items-center gap-2"><b className="flex-1 text-slate-800">설계도 {d ? `· ${d.version}번째` : ""}</b>{!ro && <Btn size="sm" kind={d ? "sub" : "main"} onClick={() => setDform(d ? { ...d, change_reason: "" } : { title: w.final?.title ?? "", how: w.final?.how ?? "" })}>{d ? "설계 고치기(새 버전)" : "＋ 첫 설계"}</Btn>}</div>
          {d ? <DesignView d={d} /> : <div className="mt-2"><Empty>{ro ? "아직 설계가 없어요." : "부품, 재료, 만드는 순서를 적고 설계도를 그려 봐."}</Empty></div>}
          {d && ro && !d.safe && d.hazards?.length > 0 && <SafetyBox api={api} say={say} target={{ design_id: d.id }} done={load} />}
          {d && <CoachThread key={d.id} api={api} say={say} ro={ro} kind="design" id={d.id} />}
          {older.length > 0 && <button onClick={() => setHist(!hist)} className="mt-3 font-semibold text-slate-500">예전 설계 {older.length}개 {hist ? "▲" : "▼"}</button>}
          {hist && <ol className="mt-2 grid gap-3 border-l-2 border-indigo-200 pl-3">{older.map((x: Any) => <li key={x.id}><p className="text-sm text-slate-400">{x.version}번째 · {mdt(x.created_at)}</p><DesignView d={x} small /></li>)}</ol>}
        </Panel>
        <Panel>
          <div className="flex flex-wrap items-center gap-2"><b className="flex-1 text-slate-800">만들기 기록 {w.builds.length}개</b>{!ro && <Btn size="sm" disabled={!canBuild} onClick={() => setBform({ work_on: todayKST() })}>＋ 오늘 만든 것</Btn>}</div>
          {!ro && d && !d.safe && <p className="mt-1 text-sm text-amber-700">어른 안전 확인을 받으면 기록할 수 있어.</p>}
          {!ro && !d && <p className="mt-1 text-sm text-slate-500">설계를 먼저 남기면 만들기 기록을 쓸 수 있어.</p>}
          {w.builds.length ? <ol className="mt-3 grid gap-3 border-l-2 border-orange-200 pl-3">{w.builds.map((b: Any) => (
            <li key={b.id}>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400"><span>{ymd(b.work_on)}</span><span>설계 {b.design_version}번</span>{b.finished && <span className="rounded bg-emerald-100 px-1.5 font-semibold text-emerald-800">✓ 완성</span>}{!ro && <button onClick={() => setBform({ ...b })} className="ml-auto font-semibold text-indigo-600">고치기</button>}</div>
              <p className="whitespace-pre-wrap font-semibold">{b.did}</p>
              {b.materials && <p className="text-sm text-slate-600">재료: {b.materials}</p>}
              {b.problem && <p className="text-sm text-rose-700">생긴 문제: {b.problem}</p>}
              {b.solution && <p className="text-sm text-emerald-700">이렇게 해결: {b.solution}</p>}
              <Thumbs files={b.files} />
            </li>))}</ol> : <div className="mt-2"><Empty>아직 만들기 기록이 없어.</Empty></div>}
        </Panel>
      </div>
      <aside className="grid gap-4 lg:sticky lg:top-20">
        {!ro && <CoachBox items={coachDesign(d, !!w.final)} />}
        <Panel className="!p-4"><b className="text-slate-800">안전 약속</b><ul className="mt-1.5 grid gap-1 text-sm text-slate-600"><li>· 전기·열·날카로운 도구는 꼭 어른과 함께</li><li>· 설계에 표시하면 어른이 확인한 뒤 시작</li><li>· 비싸거나 위험한 재료 대신 집에 있는 재료부터</li></ul></Panel>
      </aside>
      {dform && <DesignForm api={api} say={say} pid={pid} init={dform} revising={!!d} close={() => setDform(null)} saved={() => { setDform(null); load(); }} />}
      {bform && <BuildForm api={api} say={say} pid={pid} init={bform} close={() => setBform(null)} saved={() => { setBform(null); load(); }} />}
    </div>
  );
}
function DesignView({ d, small }: { d: Any; small?: boolean }) {
  return (
    <div className={small ? "" : "mt-2"}>
      <p className={`${small ? "" : "text-lg"} font-bold`}>{d.title}{d.difficulty && <span className="ml-2 rounded bg-slate-100 px-1.5 text-sm font-semibold text-slate-600">{DIFF_LABEL[d.difficulty]}</span>}</p>
      {d.change_reason && <p className="text-sm text-indigo-700">바꾼 이유: {d.change_reason}</p>}
      {d.how && <p className="mt-1 whitespace-pre-wrap text-slate-700"><span className="text-sm text-slate-400">작동 원리 · </span>{d.how}</p>}
      {!small && d.parts?.length > 0 && <div className="mt-2 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-slate-50 text-left"><th className="p-1.5">부품</th><th className="p-1.5">하는 일</th></tr></thead><tbody>{d.parts.map((p: Any, n: number) => <tr key={n} className="border-t border-slate-100"><td className="p-1.5 font-semibold">{p.name}</td><td className="p-1.5">{p.role}</td></tr>)}</tbody></table></div>}
      {d.materials?.length > 0 && <p className="mt-2 text-sm"><span className="text-slate-400">재료 · </span>{d.materials.map((m: Any) => `${m.name}${m.qty ? ` ${m.qty}` : ""}`).join(", ")}</p>}
      {!small && d.steps?.length > 0 && <ol className="mt-2 list-inside list-decimal text-sm text-slate-700">{d.steps.map((s: string, n: number) => <li key={n}>{s}</li>)}</ol>}
      {!small && d.expected_problems && <p className="mt-2 text-sm"><span className="text-slate-400">예상되는 문제 · </span>{d.expected_problems}</p>}
      <HazardChips hz={d.hazards} note={d.hazard_note} />
      <SafetyState safe={d.safe} hz={d.hazards} safety={d.safety} />
      <Thumbs files={d.files} />
    </div>
  );
}
function DesignFields({ f, setF }: { f: Any; setF: (v: Any) => void }) {
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <div className="grid gap-3">
      <Field label="설계 이름 *"><input className={inputCls} maxLength={80} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></Field>
      <Field label="작동 원리"><textarea className={inputCls} rows={2} value={f.how ?? ""} onChange={(e) => set("how", e.target.value)} placeholder="어떤 원리로 문제를 해결해?" /></Field>
      <div><p className="mb-1.5 font-semibold text-slate-700">주요 부품과 하는 일</p><Rows rows={f.parts?.length ? f.parts : [{}]} set={(v) => set("parts", v)} cols={[["name", "부품", "w-2/5"], ["role", "하는 일", "flex-1"]]} /></div>
      <div><p className="mb-1.5 font-semibold text-slate-700">재료</p><Rows rows={f.materials?.length ? f.materials : [{}]} set={(v) => set("materials", v)} cols={[["name", "재료", "flex-1"], ["qty", "얼마나", "w-28"]]} /></div>
      <Field label="만드는 순서 (한 줄에 하나)"><textarea className={inputCls} rows={4} value={f.stepsText ?? (f.steps ?? []).join("\n")} onChange={(e) => set("stepsText", e.target.value)} /></Field>
      <Field label="예상되는 문제"><textarea className={inputCls} rows={2} value={f.expected_problems ?? ""} onChange={(e) => set("expected_problems", e.target.value)} /></Field>
      <div><p className="mb-1.5 font-semibold text-slate-700">만들기 어려운 정도</p><div className="flex gap-1.5">{DIFF.map(([k, l]) => <button key={k} onClick={() => set("difficulty", f.difficulty === k ? null : k)} className={`min-h-11 rounded-xl px-4 font-semibold ${f.difficulty === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>)}</div></div>
      <HazardPick v={f.hazards ?? []} set={(v) => set("hazards", v)} note={f.hazard_note} setNote={(v) => set("hazard_note", v)} />
    </div>
  );
}
const designOut = (f: Any) => ({ ...f, steps: String(f.stepsText ?? (f.steps ?? []).join("\n")).split("\n").map((s: string) => s.trim()).filter(Boolean) });
function DesignForm({ api, say, pid, init, revising, close, saved }: { api: Api; say: Say; pid: string; init: Any; revising: boolean; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ ...init });
  const [files, setFiles] = useState<Any[]>([]);
  return (
    <Modal title={revising ? "설계 고치기 (새 버전)" : "첫 설계"} close={close}>
      {revising && <p className="mt-1 text-sm text-slate-500">예전 설계는 그대로 남아. 무엇이 달라졌는지 볼 수 있어.</p>}
      <div className="mt-3 grid gap-3">
        {revising && <Field label="왜 바꿔? *"><textarea className={inputCls} rows={2} value={f.change_reason ?? ""} onChange={(e) => setF({ ...f, change_reason: e.target.value })} /></Field>}
        <DesignFields f={f} setF={setF} />
        <div><p className="mb-1.5 font-semibold text-slate-700">설계도(그림·사진)</p><Attach items={files} setItems={setFiles} say={say} /></div>
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.design.save", { project_id: pid, fields: designOut(f) }); await upload(api, "inv_design", r.id, files); say(revising ? "새 설계를 남겼어" : "설계를 남겼어!"); saved(); } catch (e) { say((e as Error).message); } }}>저장</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}
function BuildForm({ api, say, pid, init, close, saved }: { api: Api; say: Say; pid: string; init: Any; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ ...init, work_on: String(init.work_on ?? todayKST()).slice(0, 10) });
  const [files, setFiles] = useState<Any[]>([]);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Modal title={init.id ? "만들기 기록 고치기" : "오늘 만든 것"} close={close}>
      <div className="mt-3 grid gap-3">
        <Field label="날짜"><input type="date" className={inputCls} value={f.work_on} onChange={(e) => set("work_on", e.target.value)} /></Field>
        <Field label="오늘 한 일 *"><textarea className={inputCls} rows={2} value={f.did ?? ""} onChange={(e) => set("did", e.target.value)} /></Field>
        <Field label="쓴 재료"><input className={inputCls} value={f.materials ?? ""} onChange={(e) => set("materials", e.target.value)} /></Field>
        <Field label="만들다가 생긴 문제"><textarea className={inputCls} rows={2} value={f.problem ?? ""} onChange={(e) => set("problem", e.target.value)} /></Field>
        <Field label="어떻게 해결했어?"><textarea className={inputCls} rows={2} value={f.solution ?? ""} onChange={(e) => set("solution", e.target.value)} placeholder="아직 못 했으면 비워 둬" /></Field>
        <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5" checked={!!f.finished} onChange={(e) => set("finished", e.target.checked)} /> 다 만들었어(완성)</label>
        <div><p className="mb-1.5 font-semibold text-slate-700">만드는 과정 사진</p><Attach items={files} setItems={setFiles} say={say} />{init.files?.length > 0 && <Thumbs files={init.files} />}</div>
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.build.save", { id: init.id, project_id: pid, fields: f }); await upload(api, "inv_build", r.id, files); say(f.finished ? "완성! 이제 실험해 볼까?" : "만들기 기록을 남겼어"); saved(); } catch (e) { say((e as Error).message); } }}>저장</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}

// ================= 실험 및 검증실 (+ 개선) =================
export function TestRoom({ api, say, ro, go, initial }: Ctx & { initial?: string | null }) {
  const { ps, list, cur, setSel } = useProjects(api, say, initial);
  if (!ps) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">실험 및 검증실</h1>
      <p className="mt-1 text-slate-600">{ro ? "실험 계획, 회차별 기록, 개선 과정이에요." : "발명품이 정말 문제를 해결하는지 여러 번 실험하고, 결과를 보고 고치는 곳이야. 예상과 다른 결과도 중요한 발견이야."}</p>
      {list.length ? <ProjectPick projects={list} cur={cur} set={setSel} /> : <div className="mt-4"><Empty action={!ro && <Btn onClick={() => go("projects")}>발명 프로젝트로</Btn>}>먼저 발명 프로젝트를 만들어 줘.</Empty></div>}
      {cur && <TestBoard key={cur} api={api} say={say} ro={ro} pid={cur} />}
    </>
  );
}
function TestBoard({ api, say, ro, pid }: { api: Api; say: Say; ro?: boolean; pid: string }) {
  const fn = useCallback(() => api("inv.work", { project_id: pid }), [api, pid]);
  const [w, load] = useLoad<Any>(fn, say);
  const [eform, setEform] = useState<Any | null>(null);
  const [mform, setMform] = useState(false);
  if (!w) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const d = w.designs[0] ?? null;
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="grid min-w-0 gap-4">
        <div className="flex flex-wrap items-center gap-2"><InvChip s={w.project.status} /><span className="text-slate-500">{d ? `지금 설계: ${d.version}번째 「${d.title}」` : "설계 없이도 실험 계획은 세울 수 있어"}</span><span className="flex-1" />{!ro && <Btn onClick={() => setEform({ hazards: [] })}>＋ 실험 계획</Btn>}</div>
        {w.experiments.length ? w.experiments.map((e: Any) => <ExperimentCard key={e.id} e={e} api={api} say={say} ro={ro} reload={load} onEdit={() => setEform(e)} />)
          : <Empty>{ro ? "아직 실험이 없어요." : "무엇을 어떻게 비교할지 실험 계획부터 세워 봐."}</Empty>}
        <Panel>
          <div className="flex flex-wrap items-center gap-2"><b className="flex-1 text-slate-800">개선 이력 {w.improvements.length}개</b>{!ro && <Btn size="sm" kind="soft" disabled={!d} onClick={() => setMform(true)}>＋ 개선하기</Btn>}</div>
          <p className="mt-1 text-sm text-slate-500">고치면 새 설계 버전이 생기고, 예전 설계와 기록은 그대로 남아.</p>
          {w.improvements.length ? <ol className="mt-3 grid gap-3 border-l-2 border-violet-200 pl-3">{w.improvements.map((m: Any) => <ImprovementItem key={m.id} m={m} exps={w.experiments} api={api} say={say} ro={ro} reload={load} />)}</ol> : <div className="mt-2"><Empty>아직 개선한 적이 없어.</Empty></div>}
        </Panel>
      </div>
      <aside className="grid gap-4 lg:sticky lg:top-20">
        {!ro && <CoachBox items={coachTest(w.experiments, w.improvements)} />}
        <Panel className="!p-4"><b className="text-slate-800">실험 요령</b><ul className="mt-1.5 grid gap-1 text-sm text-slate-600"><li>· 지금 쓰는 방법과 내 발명품을 나란히 비교</li><li>· 숫자로 잴 수 있는 걸 정하기</li><li>· 같은 조건으로 두 번 이상</li><li>· 예상과 다르면 이유를 적기 (실패 아님!)</li></ul></Panel>
      </aside>
      {eform && <ExpForm api={api} say={say} pid={pid} init={eform} close={() => setEform(null)} saved={() => { setEform(null); load(); }} />}
      {mform && d && <ImproveForm api={api} say={say} pid={pid} d={d} close={() => setMform(false)} saved={() => { setMform(false); load(); }} />}
    </div>
  );
}
function ExperimentCard({ e, api, say, ro, reload, onEdit }: { e: Any; api: Api; say: Say; ro?: boolean; reload: () => void; onEdit: () => void }) {
  const [tform, setTform] = useState(false);
  const [res, setRes] = useState<Any | null>(null);
  const items = useMemo(() => [...new Set((e.trials as Any[]).flatMap((t) => (t.measurements ?? []).map((m: Any) => m.item)).filter(Boolean))] as string[], [e.trials]);
  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-2"><b className="min-w-0 flex-1 text-lg">{e.title}</b>{e.design_version && <span className="text-sm text-slate-400">설계 {e.design_version}번</span>}{!ro && <Btn size="sm" kind="ghost" onClick={onEdit}>계획 고치기</Btn>}</div>
      <dl className="mt-1 grid gap-1 text-sm sm:grid-cols-2">{[["purpose", "목적"], ["hypothesis", "가설(이렇게 될 것 같아)"], ["method", "방법"], ["compare", "비교 기준"], ["measures", "잴 것"]].map(([k, l]) => e[k] ? <div key={k}><dt className="text-slate-400">{l}</dt><dd className="whitespace-pre-wrap">{e[k]}</dd></div> : null)}</dl>
      <HazardChips hz={e.hazards} />
      <SafetyState safe={e.safe} hz={e.hazards} safety={e.safety} />
      {ro && !e.safe && e.hazards?.length > 0 && <SafetyBox api={api} say={say} target={{ experiment_id: e.id }} done={reload} />}
      <div className="mt-3 flex items-center gap-2"><b className="flex-1 text-slate-800">실험 기록 {e.trials.length}회</b>{!ro && <Btn size="sm" disabled={!e.safe} onClick={() => setTform(true)}>＋ {e.trials.length + 1}회차</Btn>}</div>
      {items.length > 0 && <MeasureTable trials={e.trials} items={items} />}
      {e.trials.length > 0 && <ol className="mt-2 grid gap-2">{e.trials.map((t: Any) => (
        <li key={t.id} className="rounded-xl bg-slate-50 p-3 text-sm">
          <p className="font-semibold text-slate-500">{t.round}회차 · {ymd(t.done_on)}{t.conditions && ` · ${t.conditions}`}</p>
          <p className="mt-0.5 whitespace-pre-wrap text-base">{t.observation}</p>
          {t.unexpected && <p className="mt-1 text-amber-800">예상과 달랐던 점: {t.unexpected}</p>}
          {t.cause_guess && <p className="text-slate-600">왜 그랬을까: {t.cause_guess}</p>}
          <Thumbs files={t.files} />
        </li>))}</ol>}
      <div className="mt-3 rounded-xl bg-cyan-50 p-3">
        <div className="flex items-center"><b className="flex-1 text-cyan-900">결과 정리</b>{!ro && e.trials.length > 0 && <Btn size="sm" kind="sub" onClick={() => setRes({ result: e.result ?? "", interpretation: e.interpretation ?? "" })}>{e.result ? "고치기" : "정리하기"}</Btn>}</div>
        {e.result ? <><p className="mt-1 whitespace-pre-wrap"><span className="text-sm text-slate-500">결과 · </span>{e.result}</p>{e.interpretation && <p className="mt-1 whitespace-pre-wrap"><span className="text-sm text-slate-500">해석 · </span>{e.interpretation}</p>}</> : <p className="mt-1 text-sm text-slate-500">{e.trials.length ? "회차 기록을 모아 결과를 정리해 봐." : "실험을 한 번 이상 하면 정리할 수 있어."}</p>}
        {res && <div className="mt-2 grid gap-2"><textarea className={inputCls} rows={2} placeholder="결과: 무엇이 어떻게 됐어? (숫자로)" value={res.result} onChange={(x) => setRes({ ...res, result: x.target.value })} /><textarea className={inputCls} rows={2} placeholder="해석: 그래서 문제가 해결됐다고 할 수 있어? 왜?" value={res.interpretation} onChange={(x) => setRes({ ...res, interpretation: x.target.value })} /><div className="flex gap-2"><Btn size="sm" onClick={() => run(say, () => api("inv.exp.result", { id: e.id, ...res }), "결과를 정리했어", () => { setRes(null); reload(); })}>저장</Btn><Btn size="sm" kind="ghost" onClick={() => setRes(null)}>취소</Btn></div></div>}
      </div>
      <CoachThread api={api} say={say} ro={ro} kind="experiment" id={e.id} />
      {tform && <TrialForm api={api} say={say} e={e} items={items} close={() => setTform(false)} saved={() => { setTform(false); reload(); }} />}
    </Panel>
  );
}
// 회차별 측정값을 표로(내 발명품 vs 비교 대상)
function MeasureTable({ trials, items }: { trials: Any[]; items: string[] }) {
  const hasBase = trials.some((t) => (t.measurements ?? []).some((m: Any) => m.base));
  return (
    <div className="mt-2 overflow-x-auto rounded-xl ring-1 ring-slate-200">
      <table className="w-full min-w-[360px] text-sm">
        <thead><tr className="bg-slate-50 text-left"><th className="p-1.5">잰 것</th>{trials.map((t) => <th key={t.id} className="p-1.5">{t.round}회</th>)}</tr></thead>
        <tbody>{items.map((it) => <tr key={it} className="border-t border-slate-100"><td className="p-1.5 font-semibold">{it}</td>{trials.map((t) => { const m = (t.measurements ?? []).find((x: Any) => x.item === it); return <td key={t.id} className="p-1.5">{m ? <><b>{m.mine ?? "-"}</b>{hasBase && <span className="text-slate-400"> / {m.base ?? "-"}</span>}{m.unit && <span className="text-slate-400"> {m.unit}</span>}</> : <span className="text-slate-300">-</span>}</td>; })}</tr>)}</tbody>
      </table>
      {hasBase && <p className="border-t border-slate-100 px-2 py-1 text-xs text-slate-500">굵은 글씨 = 내 발명품, 회색 = 비교 대상(지금 쓰는 방법)</p>}
    </div>
  );
}
function ExpForm({ api, say, pid, init, close, saved }: { api: Api; say: Say; pid: string; init: Any; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ ...init, hazards: init.hazards ?? [] });
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Modal title={init.id ? "실험 계획 고치기" : "실험 계획"} close={close}>
      <div className="mt-3 grid gap-3">
        <Field label="실험 이름 *"><input className={inputCls} maxLength={80} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="실험 목적 * (무엇을 알아보려고?)"><textarea className={inputCls} rows={2} value={f.purpose ?? ""} onChange={(e) => set("purpose", e.target.value)} /></Field>
        <Field label="가설 (이렇게 될 것 같아)"><textarea className={inputCls} rows={2} value={f.hypothesis ?? ""} onChange={(e) => set("hypothesis", e.target.value)} /></Field>
        <Field label="실험 방법"><textarea className={inputCls} rows={3} value={f.method ?? ""} onChange={(e) => set("method", e.target.value)} /></Field>
        <Field label="비교 기준 (무엇과 비교해?)"><input className={inputCls} value={f.compare ?? ""} onChange={(e) => set("compare", e.target.value)} placeholder="예: 그냥 세워 둘 때 vs 내 발명품" /></Field>
        <Field label="잴 것"><input className={inputCls} value={f.measures ?? ""} onChange={(e) => set("measures", e.target.value)} placeholder="예: 바닥 물 자국 크기(cm), 걸린 시간(초)" /></Field>
        <HazardPick v={f.hazards} set={(v) => set("hazards", v)} />
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={() => run(say, () => api("inv.exp.save", { id: init.id, project_id: pid, fields: f }), init.id ? "고쳤어" : "실험 계획을 세웠어", saved)}>저장</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}
function TrialForm({ api, say, e, items, close, saved }: { api: Api; say: Say; e: Any; items: string[]; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ done_on: todayKST(), measurements: items.length ? items.map((item) => ({ item })) : [{}] });
  const [files, setFiles] = useState<Any[]>([]);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Modal title={`${e.title} · ${e.trials.length + 1}회차`} close={close}>
      <div className="mt-3 grid gap-3">
        <Field label="날짜"><input type="date" className={inputCls} value={f.done_on} onChange={(x) => set("done_on", x.target.value)} /></Field>
        <Field label="실험 조건"><input className={inputCls} value={f.conditions ?? ""} onChange={(x) => set("conditions", x.target.value)} placeholder="예: 우산 1개, 10분, 현관" /></Field>
        <Field label="관찰 결과 * (본 그대로)"><textarea className={inputCls} rows={3} value={f.observation ?? ""} onChange={(x) => set("observation", x.target.value)} /></Field>
        <div><p className="mb-1.5 font-semibold text-slate-700">측정값</p><Rows rows={f.measurements} set={(v) => set("measurements", v)} cols={[["item", "잰 것", "w-1/3"], ["mine", "내 발명품", "flex-1"], ["base", "비교 대상", "flex-1"], ["unit", "단위", "w-16"]]} /></div>
        <Field label="예상과 다른 결과"><textarea className={inputCls} rows={2} value={f.unexpected ?? ""} onChange={(x) => set("unexpected", x.target.value)} /></Field>
        <Field label="왜 그랬을까? (내 생각)"><textarea className={inputCls} rows={2} value={f.cause_guess ?? ""} onChange={(x) => set("cause_guess", x.target.value)} placeholder="틀려도 괜찮아. 다음 실험에서 확인하면 돼" /></Field>
        <div><p className="mb-1.5 font-semibold text-slate-700">실험 사진</p><Attach items={files} setItems={setFiles} say={say} /></div>
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.trial.add", { experiment_id: e.id, fields: f }); await upload(api, "inv_trial", r.id, files); say(`${r.round}회차 기록 완료!`); saved(); } catch (x) { say((x as Error).message); } }}>기록하기</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}
function ImprovementItem({ m, exps, api, say, ro, reload }: { m: Any; exps: Any[]; api: Api; say: Say; ro?: boolean; reload: () => void }) {
  const [rt, setRt] = useState<Any | null>(null);
  const before = m.files.filter((f: Any) => f.caption === "before"), after = m.files.filter((f: Any) => f.caption !== "before");
  return (
    <li>
      <p className="text-sm text-slate-400">{md(m.created_at)} · 설계 {m.from_version}번 → {m.to_version}번</p>
      <p className="font-semibold">바꾼 것: {m.changed}</p>
      <p className="text-sm text-slate-700">이유: {m.reason}</p>
      {m.expected && <p className="text-sm text-slate-600">기대 효과: {m.expected}</p>}
      {(before.length > 0 || after.length > 0) && <div className="mt-1 grid grid-cols-2 gap-2"><div><p className="text-xs text-slate-400">바꾸기 전</p><Thumbs files={before} /></div><div><p className="text-xs text-slate-400">바꾼 뒤</p><Thumbs files={after} /></div></div>}
      {m.retest_title || m.retest_note ? <p className="mt-1 rounded-lg bg-violet-50 px-2 py-1 text-sm text-violet-900">다시 실험: {m.retest_title && `「${m.retest_title}」 `}{m.retest_note}</p>
        : !ro && <button onClick={() => setRt({ experiment_id: exps[exps.length - 1]?.id ?? "", note: "" })} className="mt-1 text-sm font-semibold text-indigo-600">고친 걸로 다시 실험했어 →</button>}
      {rt && <div className="mt-2 grid gap-2 rounded-xl bg-slate-50 p-3"><select className={inputCls} value={rt.experiment_id} onChange={(e) => setRt({ ...rt, experiment_id: e.target.value })}><option value="">(실험 고르지 않음)</option>{exps.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select><textarea className={inputCls} rows={2} placeholder="다시 해 보니 어땠어?" value={rt.note} onChange={(e) => setRt({ ...rt, note: e.target.value })} /><div className="flex gap-2"><Btn size="sm" onClick={() => run(say, () => api("inv.improve.retest", { id: m.id, experiment_id: rt.experiment_id || null, note: rt.note }), "다시 실험한 결과를 남겼어", () => { setRt(null); reload(); })}>저장</Btn><Btn size="sm" kind="ghost" onClick={() => setRt(null)}>취소</Btn></div></div>}
    </li>
  );
}
function ImproveForm({ api, say, pid, d, close, saved }: { api: Api; say: Say; pid: string; d: Any; close: () => void; saved: () => void }) {
  const [f, setF] = useState<Any>({ changed: "", reason: "", expected: "" });
  const [nd, setNd] = useState<Any>({ title: d.title, how: d.how, parts: d.parts, materials: d.materials, steps: d.steps, expected_problems: d.expected_problems, difficulty: d.difficulty, hazards: d.hazards, hazard_note: d.hazard_note });
  const [before, setBefore] = useState<Any[]>([]);
  const [after, setAfter] = useState<Any[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Modal title="개선하기" close={close}>
      <div ref={top} className="mt-3 grid gap-3">
        <p className="rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900">지금 설계 {d.version}번 「{d.title}」을 고쳐서 {d.version + 1}번을 만들어. {d.version}번은 그대로 남아.</p>
        <Field label="무엇을 바꿔? *"><textarea className={inputCls} rows={2} value={f.changed} onChange={(e) => set("changed", e.target.value)} placeholder="한 번에 한 부분씩 바꾸면 효과를 알기 쉬워" /></Field>
        <Field label="왜 바꿔? * (실험에서 본 것)"><textarea className={inputCls} rows={2} value={f.reason} onChange={(e) => set("reason", e.target.value)} /></Field>
        <Field label="바꾸면 어떻게 될 것 같아?"><textarea className={inputCls} rows={2} value={f.expected} onChange={(e) => set("expected", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3"><div><p className="mb-1.5 font-semibold text-slate-700">바꾸기 전 사진</p><Attach items={before} setItems={setBefore} say={say} /></div><div><p className="mb-1.5 font-semibold text-slate-700">바꾼 뒤 사진</p><Attach items={after} setItems={setAfter} say={say} /></div></div>
        <details className="rounded-xl bg-slate-50 p-3"><summary className="cursor-pointer font-semibold text-slate-700">새 설계 내용 (지금 설계에서 바뀐 곳만 고쳐)</summary><div className="mt-3"><DesignFields f={nd} setF={setNd} /></div></details>
      </div>
      <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { const r = await api("inv.improve.add", { project_id: pid, fields: f, design: designOut(nd) }); await upload(api, "inv_improvement", r.id, [...before.map((x) => ({ ...x, caption: "before" })), ...after.map((x) => ({ ...x, caption: "after" }))]); say("개선 기록과 새 설계를 남겼어"); saved(); } catch (e) { say((e as Error).message); } }}>저장</Btn><Btn kind="ghost" onClick={close}>취소</Btn></div>
    </Modal>
  );
}

// ================= 대시보드·부모용 =================
// 진행 중 프로젝트마다 조사·설계·제작·실험·개선 한 줄
export function WorkSummary({ projects, go }: { projects: Any[]; go: (s: string, id?: string | null) => void }) {
  const ps = projects.filter((p) => p.research + p.designs + p.builds + p.experiments + p.improvements > 0 || ["research", "design", "build", "test", "improve"].includes(p.status));
  if (!ps.length) return <Empty>설계·제작실과 실험·검증실에 기록을 남기면 여기에 진행 상황이 보여.</Empty>;
  const cell = (n: number, l: string, on: () => void, sub?: string) => <button onClick={on} className={`rounded-xl px-2 py-2 text-center ${n ? "bg-white ring-1 ring-slate-200" : "bg-slate-50 text-slate-400"}`}><p className="text-xl font-black">{n}</p><p className="text-xs">{l}</p>{sub && <p className="text-[11px] text-emerald-700">{sub}</p>}</button>;
  return (
    <div className="grid gap-3">{ps.map((p) => (
      <div key={p.id} className="rounded-2xl bg-slate-50 p-3">
        <div className="flex items-center gap-2"><b className="min-w-0 flex-1 truncate">{p.title}</b>{p.safety_wait && <span className="rounded bg-amber-100 px-1.5 text-xs font-semibold text-amber-800">안전 확인 대기</span>}<InvChip s={p.status} /></div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {cell(p.research, "조사", () => go("projects", p.id))}
          {cell(p.designs, "설계 버전", () => go("make", p.id))}
          {cell(p.builds, "제작 기록", () => go("make", p.id), p.builds_done ? "완성" : undefined)}
          {cell(p.trials, "실험 회차", () => go("test", p.id))}
          {cell(p.improvements, "개선", () => go("test", p.id))}
        </div>
      </div>))}</div>
  );
}
// 부모 전용: 확인이 필요한 활동(안전 확인 대기)
export function ParentChecks({ api, say, go }: { api: Api; say: Say; go: (s: string, id?: string | null) => void }) {
  const fn = useCallback(() => api("inv.safety.pending"), [api]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  if (!rows?.length) return null;
  return (
    <Panel className="mt-4 ring-2 ring-rose-200">
      <b className="text-rose-900">부모 확인이 필요한 활동 {rows.length}개</b>
      <div className="mt-2 grid gap-3">{rows.map((r) => (
        <div key={`${r.kind}${r.id}`} className="rounded-xl bg-rose-50 p-3">
          <p className="text-sm text-slate-500">{r.project_title} · {r.kind === "design" ? `설계 ${r.version}번` : "실험"}{r.last === "hold" && " · 지난번에 멈춤"}</p>
          <button onClick={() => go(r.kind === "design" ? "make" : "test", r.project_id)} className="text-left font-bold underline-offset-2 hover:underline">{r.title}</button>
          <HazardChips hz={r.hazards} note={r.kind === "design" ? r.hazard_note : null} />
          {r.materials?.length > 0 && <p className="mt-1 text-sm">재료: {r.materials.map((m: Any) => m.name).join(", ")}</p>}
          <SafetyBox api={api} say={say} target={r.kind === "design" ? { design_id: r.id } : { experiment_id: r.id }} done={load} />
        </div>))}</div>
    </Panel>
  );
}
