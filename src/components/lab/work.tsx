"use client";
// 시윤랩 2단계: 실행 계획 · 활동 기록 · 사진 첨부 · 중간 점검 (아이 화면, 반말)
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Btn, Field, inputCls } from "@/components/ui";
import { shrinkPhoto } from "@/lib/api";
import { ACTIVITY_MORE, CHECKPOINT_FIELDS, coachActivity, coachPlan, fmtDay, localToday, STATUS_LABEL } from "@/lib/lab";
import { CoachBox, Panel, Title } from "./bits";
import { ActivityItem, LogStats, ProjectFilter, Timeline, toneOf, WeekStrip } from "./views";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;
const err = (say: Say) => (e: unknown) => say((e as Error).message);
// 아이가 고치거나 지울 수 있는 기간(서버도 같은 규칙으로 막는다)
const withinWeek = (iso: string) => Date.now() - new Date(iso).getTime() < 7 * 86400_000;
const focusId = (id?: string) => { const el = document.getElementById(id ?? ""); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.focus(); };

// ---------- 실행 계획 편집(제어형: 계획 저장과 중간 점검에서 같이 쓴다) ----------
const MS_FIELDS: [key: string, label: string, hint: string][] = [
  ["activities", "할 일", "손으로 할 일"], ["done_criteria", "끝났다는 기준", "무엇을 보면 끝?"],
  ["materials", "준비물", ""], ["risks", "막힐 것 같은 곳·그때 할 일", ""],
];
export type PlanDraft = { final_goal: string; done_criteria: string; planned_start: string; change_reason?: string; milestones: Any[] };
export function planFrom(pl: Any | null, proposal: Any | null): PlanDraft {
  if (pl) return { final_goal: pl.final_goal ?? "", done_criteria: pl.done_criteria ?? "", planned_start: "", milestones: pl.milestones.map((m: Any) => ({ goal: m.goal, activities: m.activities ?? "", done_criteria: m.done_criteria ?? "", est_minutes: m.est_minutes ?? "", target_date: m.target_date?.slice(0, 10) ?? "", materials: m.materials ?? "", risks: m.risks ?? "" })) };
  return { final_goal: "", done_criteria: proposal?.done_criteria ?? "", planned_start: localToday(), milestones: [{ goal: "" }, { goal: "" }] };
}
function PlanEditor({ v, set, showStart, reasonField }: { v: PlanDraft; set: (p: PlanDraft) => void; showStart: boolean; reasonField: boolean }) {
  const ms = v.milestones;
  const setM = (i: number, k: string, val: unknown) => set({ ...v, milestones: ms.map((m, j) => (j === i ? { ...m, [k]: val } : m)) });
  const move = (i: number, d: number) => { const n = [...ms]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); set({ ...v, milestones: n }); };
  return (
    <div>
      <Field label="최종 목표 *"><input id="final_goal" className={inputCls} value={v.final_goal} onChange={(e) => set({ ...v, final_goal: e.target.value })} placeholder="끝나면 무엇이 완성돼 있어?" /></Field>
      <Field label="다 했다는 기준"><input id="plan_done" className={inputCls} value={v.done_criteria} onChange={(e) => set({ ...v, done_criteria: e.target.value })} /></Field>
      {showStart && <Field label="처음 시작할 날"><input id="planned_start" type="date" className={inputCls} value={v.planned_start} onChange={(e) => set({ ...v, planned_start: e.target.value })} /></Field>}
      {reasonField && <Field label="계획을 바꾸는 이유 *"><input id="change_reason" className={inputCls} value={v.change_reason ?? ""} onChange={(e) => set({ ...v, change_reason: e.target.value })} placeholder="예: 재료가 없어서 실험을 바꿈" /></Field>}
      <p className="mb-2 mt-4 font-bold text-slate-700">단계별 목표 <span className="font-normal text-slate-400">({ms.length}/12)</span></p>
      <ol className="grid gap-3">
        {ms.map((m, i) => (
          <li key={i} className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 font-bold text-white">{i + 1}</span>
              <input id={`m-${i}-goal`} className={`${inputCls} py-2`} value={m.goal ?? ""} onChange={(e) => setM(i, "goal", e.target.value)} placeholder="이 단계의 목표" />
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {MS_FIELDS.map(([k, l, h]) => <label key={k} className="text-sm font-semibold text-slate-500">{l}<input id={`m-${i}-${k}`} className={`${inputCls} mt-0.5 py-2 text-base`} value={m[k] ?? ""} onChange={(e) => setM(i, k, e.target.value)} placeholder={h} /></label>)}
              <label className="text-sm font-semibold text-slate-500">예상 시간(분)<input id={`m-${i}-est_minutes`} type="number" inputMode="numeric" min={1} className={`${inputCls} mt-0.5 py-2 text-base`} value={m.est_minutes ?? ""} onChange={(e) => setM(i, "est_minutes", e.target.value === "" ? "" : Number(e.target.value))} /></label>
              <label className="text-sm font-semibold text-slate-500">언제까지<input id={`m-${i}-target_date`} type="date" className={`${inputCls} mt-0.5 py-2 text-base`} value={m.target_date ?? ""} onChange={(e) => setM(i, "target_date", e.target.value)} /></label>
            </div>
            <div className="mt-2 flex gap-2 text-sm">
              {i > 0 && <button onClick={() => move(i, -1)} className="rounded-lg bg-white px-2 py-1 ring-1 ring-slate-200">위로</button>}
              {i < ms.length - 1 && <button onClick={() => move(i, 1)} className="rounded-lg bg-white px-2 py-1 ring-1 ring-slate-200">아래로</button>}
              {ms.length > 1 && <button onClick={() => set({ ...v, milestones: ms.filter((_, j) => j !== i) })} className="rounded-lg px-2 py-1 text-rose-600">빼기</button>}
            </div>
          </li>
        ))}
      </ol>
      {ms.length < 12 && <button onClick={() => set({ ...v, milestones: [...ms, { goal: "" }] })} className="mt-2 min-h-11 w-full rounded-2xl border-2 border-dashed border-slate-300 font-semibold text-slate-500">+ 단계 더하기</button>}
    </div>
  );
}
const cleanPlan = (v: PlanDraft) => ({ ...v, milestones: v.milestones.filter((m) => String(m.goal ?? "").trim()) });

// 계획 단계: 계획 세우기 → 저장 → 계획대로 시작
export function PlanStage({ api, d, reload, say }: { api: Api; d: Any; reload: () => void; say: Say }) {
  const last = d.plans[0] ?? null;
  const [v, setV] = useState<PlanDraft>(() => planFrom(last, d.proposals.find((x: Any) => x.submitted_at)));
  const [editing, setEditing] = useState(!last);
  const coach = useMemo(() => coachPlan(v), [v]);
  if (last && !editing) return (
    <>
      <PlanView plan={last} done={d.done_milestones} project={d.project} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn onClick={async () => { try { await api("project.begin", { id: d.project.id }); say("시작! 첫 단계부터 해 보자"); reload(); } catch (e) { say((e as Error).message); } }}>이 계획대로 시작하기</Btn>
        <Btn kind="sub" onClick={() => { setV({ ...planFrom(last, null), planned_start: d.project.planned_start?.slice(0, 10) ?? "" }); setEditing(true); }}>계획 고치기</Btn>
      </div>
    </>
  );
  return (
    <>
      <Title>실행 계획 세우기</Title>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Panel>
          <PlanEditor v={v} set={setV} showStart reasonField={!!last} />
          <div className="mt-4 flex gap-2">
            <Btn onClick={async () => { try { await api("plan.save", { project_id: d.project.id, ...cleanPlan(v) }); say("계획을 저장했어"); setEditing(false); reload(); } catch (e) { say((e as Error).message); } }}>계획 저장</Btn>
            {last && <Btn kind="sub" onClick={() => setEditing(false)}>취소</Btn>}
          </div>
        </Panel>
        <div className="order-first lg:order-none lg:sticky lg:top-20 lg:self-start"><CoachBox items={coach} onFocus={focusId} /><p className="mt-2 px-1 text-sm text-slate-500">저장할 때마다 새 버전으로 남아. 이전 계획은 안 지워져.</p></div>
      </div>
    </>
  );
}

export function PlanView({ plan, done, project }: { plan: Any; done: string[]; project?: Any }) {
  const today = localToday();
  const n = plan.milestones.filter((m: Any) => done.includes(m.id)).length;
  return (
    <>
      <Title right={<span className="text-sm text-slate-500">계획 버전 {plan.version}</span>}>실행 계획</Title>
      <Panel>
        <p className="text-lg font-bold">{plan.final_goal}</p>
        {plan.done_criteria && <p className="text-slate-600">다 했다는 기준: {plan.done_criteria}</p>}
        {project?.planned_start && <p className="mt-1 text-sm text-slate-500">시작 예정 {fmtDay(project.planned_start)}{project.started_at ? ` · 실제 시작 ${fmtDay(project.started_at)}` : ""}</p>}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-teal-500" style={{ width: `${(n / Math.max(1, plan.milestones.length)) * 100}%` }} /></div>
        <p className="mt-1 text-sm text-slate-500">단계 {n} / {plan.milestones.length} 끝</p>
        <ol className="mt-3 grid gap-2">
          {plan.milestones.map((m: Any) => {
            const ok = done.includes(m.id), late = !ok && m.target_date && m.target_date.slice(0, 10) < today;
            return (
              <li key={m.id} className={`flex gap-3 rounded-xl px-3 py-2 ${ok ? "bg-teal-50" : "bg-slate-50"}`}>
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${ok ? "bg-teal-500 text-white" : "bg-white text-slate-500 ring-1 ring-slate-300"}`}>{ok ? "✓" : m.ord}</span>
                <div className="flex-1">
                  <b className={ok ? "text-teal-900" : ""}>{m.goal}</b>
                  <p className="text-sm text-slate-500">{[m.done_criteria && `기준: ${m.done_criteria}`, m.est_minutes && `${m.est_minutes}분`, m.target_date && `${fmtDay(m.target_date)}까지`].filter(Boolean).join(" · ")}{late && <span className="ml-1 font-semibold text-amber-700">· 날짜 지남</span>}</p>
                  {m.activities && <p className="text-sm text-slate-600">{m.activities}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>
    </>
  );
}

// ---------- 활동 기록 ----------
export function ActivityForm({ api, projectId, milestones, init, done, close, say }: { api: Api; projectId: string; milestones: Any[]; init?: Any; done: () => void; close: () => void; say: Say }) {
  const [f, setF] = useState<Any>(() => init ? { ...init, activity_date: init.activity_date?.slice(0, 10), data: init.data ?? [] } : { activity_date: localToday(), did: "", data: [], self_started: null, milestone_done: false, milestone_id: milestones.find((m) => !m.done)?.id ?? "" });
  const [more, setMore] = useState(!!init && ACTIVITY_MORE.some(([k]) => init[k]));
  const [photos, setPhotos] = useState<string[]>([]);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setF((o: Any) => ({ ...o, [k]: v }));
  const coach = useMemo(() => coachActivity(f), [f]);
  const save = async () => {
    setBusy(true);
    try {
      const fields = { ...f, milestone_id: f.milestone_id || null, data: (f.data ?? []).filter((r: Any) => r.label || r.value) };
      const r = await api("activity.save", init ? { id: init.id, fields } : { project_id: projectId, fields });
      for (const p of photos) await api("file.add", { owner_kind: "activity", owner_id: r.id, data_url: p });
      if (link.trim()) await api("file.add", { owner_kind: "activity", owner_id: r.id, link: link.trim() });
      say(init ? "고쳤어" : "기록했어!"); done();
    } catch (e) { say((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Panel className="mb-4 ring-2 ring-teal-400">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="날짜"><input type="date" max={localToday()} className={inputCls} value={f.activity_date} onChange={(e) => set("activity_date", e.target.value)} /></Field>
            <Field label="어느 단계?"><select className={inputCls} value={f.milestone_id ?? ""} onChange={(e) => set("milestone_id", e.target.value)}><option value="">단계 없음</option>{milestones.map((m) => <option key={m.id} value={m.id}>{m.ord}. {m.goal}{m.done ? " (끝)" : ""}</option>)}</select></Field>
          </div>
          <Field label="오늘 목표"><input className={inputCls} value={f.today_goal ?? ""} onChange={(e) => set("today_goal", e.target.value)} placeholder="오늘 하려던 것" /></Field>
          <Field label="실제로 한 것 *"><input id="did" className={inputCls} value={f.did ?? ""} onChange={(e) => set("did", e.target.value)} placeholder="한 줄이면 돼" /></Field>
          <Field label="다음에 할 행동"><input id="next_action" className={inputCls} value={f.next_action ?? ""} onChange={(e) => set("next_action", e.target.value)} /></Field>
          {!more ? <button onClick={() => setMore(true)} className="mb-3 font-semibold text-teal-700">+ 관찰·알게 된 것·막힌 곳 적기</button> : ACTIVITY_MORE.map(([k, l, h]) => <Field key={k} label={l}><input className={inputCls} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={h} /></Field>)}
          <p className="mb-1.5 font-semibold text-slate-600">숫자·측정값 <span className="font-normal text-slate-400">(있으면)</span></p>
          <div className="grid gap-1.5">
            {(f.data ?? []).map((r: Any, i: number) => (
              <div key={i} className="flex gap-2">
                <input className={`${inputCls} py-2 text-base`} value={r.label} onChange={(e) => set("data", f.data.map((x: Any, j: number) => j === i ? { ...x, label: e.target.value } : x))} placeholder="무엇 (예: 10분 뒤 온도)" />
                <input className={`${inputCls} py-2 text-base`} value={r.value} onChange={(e) => set("data", f.data.map((x: Any, j: number) => j === i ? { ...x, value: e.target.value } : x))} placeholder="값 (예: 3℃)" />
                <button onClick={() => set("data", f.data.filter((_: Any, j: number) => j !== i))} className="px-2 text-slate-400">✕</button>
              </div>
            ))}
            {(f.data ?? []).length < 30 && <button onClick={() => set("data", [...(f.data ?? []), { label: "", value: "" }])} className="min-h-10 rounded-xl bg-slate-100 font-semibold text-slate-600">+ 줄 더하기</button>}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="걸린 시간(분)"><input type="number" inputMode="numeric" min={0} className={inputCls} value={f.minutes ?? ""} onChange={(e) => set("minutes", e.target.value === "" ? null : Number(e.target.value))} /></Field>
            <div><p className="mb-1.5 font-semibold text-slate-600">어떻게 시작했어?</p>
              <div className="flex gap-1.5">{[[true, "내가 먼저"], [false, "누가 알려줘서"]].map(([v, l]) => <button key={String(v)} onClick={() => set("self_started", f.self_started === v ? null : v)} className={`min-h-11 flex-1 rounded-xl text-sm font-semibold ${f.self_started === v ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l as string}</button>)}</div>
            </div>
          </div>
          {f.milestone_id && <label className="mt-1 flex min-h-11 items-center gap-2 rounded-xl bg-teal-50 px-3 font-semibold text-teal-900"><input type="checkbox" className="h-5 w-5" checked={!!f.milestone_done} onChange={(e) => set("milestone_done", e.target.checked)} />이 기록으로 이 단계가 끝났어</label>}
          {!init && (
            <div className="mt-4">
              <p className="mb-1.5 font-semibold text-slate-600">사진·링크 <span className="font-normal text-slate-400">(사진은 10장까지)</span></p>
              <div className="flex flex-wrap gap-2">
                {photos.map((p, i) => <div key={i} className="relative"><img src={p} alt="" className="h-20 w-20 rounded-xl object-cover" /><button onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-slate-900 text-xs text-white">✕</button></div>)}
                {photos.length < 9 && <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-2xl text-slate-400">+<input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { const fs = [...(e.target.files ?? [])].slice(0, 9 - photos.length); const out: string[] = []; for (const x of fs) out.push(await shrinkPhoto(x)); setPhotos((o) => [...o, ...out]); e.target.value = ""; }} /></label>}
              </div>
              <input className={`${inputCls} mt-2 py-2 text-base`} value={link} onChange={(e) => setLink(e.target.value)} placeholder="링크 (https://…)" />
            </div>
          )}
        </div>
        <div className="order-first lg:order-none"><CoachBox items={coach} onFocus={focusId} /></div>
      </div>
      <div className="mt-4 flex gap-2"><Btn disabled={busy || !String(f.did ?? "").trim()} onClick={save}>{busy ? "올리는 중…" : init ? "고친 것 저장" : "기록 남기기"}</Btn><Btn kind="sub" onClick={close}>닫기</Btn></div>
    </Panel>
  );
}

export function ActivityCard({ a, onEdit, onAddFile, onRemoveFile, showProject }: { a: Any; onEdit?: () => void; onAddFile?: () => void; onRemoveFile?: (id: string) => void; showProject?: boolean }) {
  const editable = onEdit && withinWeek(a.created_at);
  const actions = editable || onAddFile ? <>{editable && <Btn size="sm" kind="sub" onClick={onEdit}>고치기</Btn>}{onAddFile && <Btn size="sm" kind="sub" onClick={onAddFile}>사진 더하기</Btn>}</> : undefined;
  return <ActivityItem a={a} showProject={showProject} actions={actions} onRemoveFile={onRemoveFile} removable={(f) => f.author === "child" && withinWeek(f.created_at)} />;
}
function AddPhoto({ api, ownerId, done, say }: { api: Api; ownerId: string; done: () => void; say: Say }) {
  return (
    <label className="mb-3 flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-teal-400 bg-teal-50 font-semibold text-teal-800">
      사진 고르기
      <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { try { for (const x of [...(e.target.files ?? [])]) await api("file.add", { owner_kind: "activity", owner_id: ownerId, data_url: await shrinkPhoto(x) }); say("사진을 붙였어"); } catch (er) { say((er as Error).message); } done(); }} />
    </label>
  );
}

// ---------- 중간 점검 ----------
function CheckpointForm({ api, d, done, close, say }: { api: Api; d: Any; done: () => void; close: () => void; say: Say }) {
  const [f, setF] = useState<Any>({});
  const [replan, setReplan] = useState(false);
  const [plan, setPlan] = useState<PlanDraft>(() => planFrom(d.plans[0], null));
  const [busy, setBusy] = useState(false);
  return (
    <Panel className="mb-4 ring-2 ring-cyan-400">
      <h3 className="mb-1 text-xl font-extrabold">중간 점검</h3>
      <p className="mb-3 text-slate-500">잘했는지 평가하는 게 아니야. 지금 어디쯤인지 보고 다음 행동을 정하는 거야.</p>
      {CHECKPOINT_FIELDS.map(([k, l, h, req]) => <Field key={k} label={`${l}${req ? " *" : ""}`}><input className={inputCls} value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={h} /></Field>)}
      <label className="mb-3 flex min-h-11 items-center gap-2 rounded-xl bg-slate-50 px-3 font-semibold"><input type="checkbox" className="h-5 w-5" checked={replan} onChange={(e) => setReplan(e.target.checked)} />계획도 바꿀래 (원래 계획은 그대로 남아)</label>
      {replan && <div className="mb-3 rounded-2xl bg-cyan-50/50 p-3 ring-1 ring-cyan-200"><PlanEditor v={{ ...plan, change_reason: plan.change_reason ?? f.changes ?? "" }} set={setPlan} showStart={false} reasonField /></div>}
      <div className="flex gap-2">
        <Btn disabled={busy || !String(f.progress ?? "").trim() || !String(f.next_action ?? "").trim()} onClick={async () => {
          setBusy(true);
          try {
            const p = replan ? { ...cleanPlan(plan), change_reason: plan.change_reason || f.changes } : undefined;
            await api("checkpoint.add", { project_id: d.project.id, fields: f, plan: p }); say(replan ? "점검하고 계획을 새 버전으로 바꿨어" : "점검 끝! 다음 행동부터 해 보자"); done();
          } catch (e) { say((e as Error).message); } finally { setBusy(false); }
        }}>점검 남기기</Btn>
        <Btn kind="sub" onClick={close}>닫기</Btn>
      </div>
    </Panel>
  );
}

// 실행 단계 화면: 계획 + 기록하기 + 중간 점검 + 지난 기록
export function ExecutionStage({ api, d, reload, say }: { api: Api; d: Any; reload: () => void; say: Say }) {
  const [mode, setMode] = useState<null | "log" | "check" | "plan">(null);
  const [edit, setEdit] = useState<Any>(null);
  const [photoFor, setPhotoFor] = useState<string | null>(null);
  const [oldPlan, setOldPlan] = useState<number | null>(null);
  const [tab, setTab] = useState("plan");
  const plan = d.plans[0];
  const ms = (plan?.milestones ?? []).map((m: Any) => ({ ...m, done: d.done_milestones.includes(m.id) }));
  const canLog = ["execution", "checkpoint"].includes(d.project.status);
  const fin = () => { setMode(null); setEdit(null); setPhotoFor(null); reload(); };
  const msGoal = (id: string) => ms.find((m: Any) => m.id === id)?.goal ?? d.plans.flatMap((p: Any) => p.milestones).find((m: Any) => m.id === id)?.goal;
  return (
    <>
      {canLog && !mode && (
        <div className="sticky top-16 z-10 mt-4 flex flex-wrap gap-2 rounded-2xl bg-white/90 py-2 backdrop-blur">
          <Btn onClick={() => setMode("log")}>+ 오늘 활동 기록</Btn>
          {d.project.status === "execution" && <Btn kind="sub" onClick={() => setMode("check")}>중간 점검</Btn>}
          {d.project.status === "execution" && <Btn kind="ghost" onClick={() => setMode("plan")}>계획만 고치기</Btn>}
          {d.project.status === "execution" && d.activities.length > 0 && <Btn kind="soft" className="ml-auto" onClick={async () => { if (!window.confirm("결과물 만들기 단계로 넘어갈까? 필요하면 다시 실행으로 돌아올 수 있어.")) return; try { await api("project.finalize", { id: d.project.id }); say("이제 결과물을 정리해 올려 보자!"); reload(); } catch (e) { say((e as Error).message); } }}>다 했어 → 결과물 만들기</Btn>}
        </div>
      )}
      <div className="mt-4">
        {mode === "log" && <ActivityForm api={api} projectId={d.project.id} milestones={ms} done={fin} close={() => setMode(null)} say={say} />}
        {mode === "check" && <CheckpointForm api={api} d={d} done={fin} close={() => setMode(null)} say={say} />}
        {mode === "plan" && <ReplanOnly api={api} d={d} done={fin} close={() => setMode(null)} say={say} />}
      </div>
      <div className="mt-4 flex gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1">
        {([["plan", <><span className="lg:hidden">계획</span><span className="hidden lg:inline">계획·활동 기록</span></>, ""], ["log", `활동 기록 ${d.activities.length}`, "lg:hidden"], ["check", `중간 점검 ${d.checkpoints.length}`, ""], ...(d.plans.length > 1 ? [["old", `예전 계획 ${d.plans.length - 1}`, ""]] : [])] as [string, ReactNode, string][]).map(([k, l, c]) => (
          <button key={k} onClick={() => setTab(k)} className={`min-h-11 shrink-0 rounded-xl px-4 font-semibold ${c} ${tab === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{l}</button>
        ))}
      </div>
      {(tab === "plan" || tab === "log") && (
        <div className="grid gap-x-5 lg:grid-cols-2 lg:items-start">
          <div className={tab === "plan" ? "" : "hidden lg:block"}>
    {plan && <PlanView plan={plan} done={d.done_milestones} project={d.project} />}
          </div>
          <div className={tab === "log" ? "" : "hidden lg:block"}>
      <Title>활동 기록 <span className="text-slate-400">{d.activities.length}</span></Title>
      {d.activities.length === 0 ? <Panel><p className="text-slate-600">아직 기록이 없어. 오늘 한 걸 한 줄로 남겨 봐.</p></Panel> : (
        <div className="grid gap-3">
          {d.activities.map((a: Any) => edit?.id === a.id
            ? <ActivityForm key={a.id} api={api} projectId={d.project.id} milestones={ms} init={a} done={fin} close={() => setEdit(null)} say={say} />
            : <div key={a.id}>
                {photoFor === a.id && <AddPhoto api={api} ownerId={a.id} done={fin} say={say} />}
                <ActivityCard a={{ ...a, milestone_goal: a.milestone_id ? msGoal(a.milestone_id) : null }} onEdit={canLog ? () => setEdit(a) : undefined} onAddFile={canLog ? () => setPhotoFor(photoFor === a.id ? null : a.id) : undefined} onRemoveFile={!canLog ? undefined : async (id) => { try { await api("file.remove", { id }); fin(); } catch (e) { say((e as Error).message); } }} />
              </div>)}
        </div>
      )}
          </div>
        </div>
      )}
      {tab === "check" && (d.checkpoints.length === 0 ? <Panel className="mt-4"><p className="text-slate-600">아직 중간 점검을 안 했어. 실행하다가 계획이랑 달라지면 위의 &apos;중간 점검&apos;을 눌러.</p></Panel> : <div className="mt-4">
      {d.checkpoints.length > 0 && (
        <>
          <div className="grid gap-3">{d.checkpoints.map((c: Any) => (
            <Panel key={c.id}>
              <p className="text-sm text-slate-500">{fmtDay(c.created_at)}{c.plan_id_after && " · 계획을 새 버전으로 바꿈"}</p>
              {CHECKPOINT_FIELDS.map(([k, l]) => c[k] ? <p key={k}><span className="text-slate-400">{l} </span>{c[k]}</p> : null)}
            </Panel>
          ))}</div>
        </>
      )}
      </div>)}
      {tab === "old" && <div className="mt-4">
      {d.plans.length > 1 && (
        <>
          <div className="flex flex-wrap gap-1.5">{d.plans.slice(1).map((p: Any) => <button key={p.id} onClick={() => setOldPlan(oldPlan === p.version ? null : p.version)} className={`rounded-lg px-3 py-1.5 font-semibold ${oldPlan === p.version ? "bg-slate-900 text-white" : "bg-slate-100"}`}>버전 {p.version}</button>)}</div>
          {oldPlan != null && (() => { const p = d.plans.find((x: Any) => x.version === oldPlan); const next = d.plans.find((x: Any) => x.version === oldPlan + 1); return <div className="opacity-80">{next?.change_reason && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-amber-900">버전 {oldPlan + 1}로 바꾼 이유: {next.change_reason}</p>}<PlanView plan={p} done={d.done_milestones} /></div>; })()}
        </>
      )}
      </div>}
    </>
  );
}

function ReplanOnly({ api, d, done, close, say }: { api: Api; d: Any; done: () => void; close: () => void; say: Say }) {
  const [v, setV] = useState<PlanDraft>(() => planFrom(d.plans[0], null));
  const coach = useMemo(() => coachPlan({ ...v, planned_start: "x" }), [v]);
  return (
    <div className="mb-4 grid gap-4 lg:grid-cols-[1fr_300px]">
      <Panel className="ring-2 ring-slate-300">
        <PlanEditor v={v} set={setV} showStart={false} reasonField />
        <div className="mt-4 flex gap-2"><Btn onClick={async () => { try { await api("plan.save", { project_id: d.project.id, ...cleanPlan(v) }); say("새 버전으로 저장했어"); done(); } catch (e) { say((e as Error).message); } }}>새 버전 저장</Btn><Btn kind="sub" onClick={close}>닫기</Btn></div>
      </Panel>
      <div className="order-first lg:order-none"><CoachBox items={coach} onFocus={focusId} /></div>
    </div>
  );
}

// ---------- 활동 기록 탭: 모든 프로젝트 기록을 날짜별 타임라인으로, 여기서 바로 기록하기 ----------
export function LogTab({ api, say, open }: { api: Api; say: Say; open: (id: string) => void }) {
  const [list, setList] = useState<Any[] | null>(null);
  const [projects, setProjects] = useState<Any[]>([]);
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState<Any>(null);
  const [filter, setFilter] = useState("");
  const load = useCallback(() => {
    api("activity.list").then(setList).catch(err(say));
    api("project.list").then((r: Any[]) => setProjects(r.filter((p) => ["planning", "execution", "checkpoint", "finalization"].includes(p.status)))).catch(() => {});
  }, [api, say]);
  useEffect(() => { load(); }, [load]);
  const choose = async (id: string) => { try { setPick(await api("project.get", { id })); } catch (e) { say((e as Error).message); } };
  const startAdd = () => { setAdding(true); if (projects.length === 1) choose(projects[0].id); };
  const closeAdd = () => { setAdding(false); setPick(null); };
  const ms = pick?.plans[0]?.milestones.map((m: Any) => ({ ...m, done: pick.done_milestones.includes(m.id) })) ?? [];
  const shown = (list ?? []).filter((a) => !filter || a.project_id === filter);
  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1"><h1 className="text-2xl font-extrabold">활동 기록</h1><p className="text-slate-500">길게 안 써도 돼. 한 줄, 사진, 숫자면 충분해.</p></div>
        {!adding && projects.length > 0 && <Btn onClick={startAdd}>+ 오늘 기록 남기기</Btn>}
      </div>
      {adding && (
        <div className="mt-4">
          {!pick && (
            <Panel>
              <p className="mb-2 font-bold">어떤 프로젝트 기록이야?</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {projects.map((p) => <button key={p.id} onClick={() => choose(p.id)} className="flex min-h-14 items-center gap-2 rounded-xl bg-slate-50 px-4 text-left font-semibold ring-1 ring-slate-200 hover:ring-teal-400"><span className={`h-3 w-3 rounded-full ${toneOf(p.id).dot}`} /><span className="flex-1">{p.title}</span><span className="text-sm font-normal text-slate-500">{STATUS_LABEL[p.status]}</span></button>)}
              </div>
              <button onClick={closeAdd} className="mt-3 text-sm font-semibold text-slate-500">닫기</button>
            </Panel>
          )}
          {pick && (pick.plans.length === 0
            ? <Panel><p>먼저 실행 계획을 세워야 해. <button onClick={() => open(pick.project.id)} className="font-semibold text-teal-700">계획 세우러 가기 →</button></p><button onClick={closeAdd} className="mt-2 text-sm font-semibold text-slate-500">닫기</button></Panel>
            : <><p className="mb-2 flex items-center gap-2 font-bold"><span className={`h-3 w-3 rounded-full ${toneOf(pick.project.id).dot}`} />{pick.project.title}</p><ActivityForm api={api} projectId={pick.project.id} milestones={ms} done={() => { closeAdd(); load(); }} close={closeAdd} say={say} /></>)}
        </div>
      )}
      {projects.length === 0 && <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-slate-600">기록할 수 있는 프로젝트가 없어. 승인받고 실행 계획을 세우면 기록할 수 있어.</p>}
      {!list ? <p className="p-8 text-center text-slate-400">불러오는 중…</p> : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="grid gap-3 lg:sticky lg:top-20 lg:order-last">
            <LogStats acts={list} />
            <WeekStrip acts={list} />
          </div>
          <div>
            <ProjectFilter acts={list} value={filter} onChange={setFilter} />
            <Timeline acts={shown} empty={<Panel><p className="text-slate-600">아직 기록이 없어. 오늘 한 걸 한 줄로 남겨 봐.</p></Panel>}
              render={(a) => <ActivityItem a={a} showProject actions={<Btn size="sm" kind="sub" onClick={() => open(a.project_id)}>프로젝트로 가기 →</Btn>} />} />
          </div>
        </div>
      )}
    </>
  );
}
