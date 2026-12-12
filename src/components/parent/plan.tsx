"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Btn, Card, Field, H, inputCls, Loading, Pill, Segmented, overlayCls, sheetCls, Empty, fmtDate } from "../ui";
import { Crud, DaysChips } from "../crud";
import { ITEM_STATUS, SUBJECT_ICON, SUBJECT_LABEL } from "@/lib/api";
import { KVocabAdmin } from "./kvocab";
import { SocialAdmin } from "./social";
import { ScienceAdmin } from "./science";
import { GrammarAdmin, GrammarPlan } from "./grammar";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const SUBJ = ["math", "arith", "science", "social", "vocab", "writing", "english"];

export function Plan({ api, say }: P) {
  const [sub, setSub] = useState("sched");
  return (
    <>
      <Segmented items={[["sched", "일정"], ["prog", "진도 계획"], ["rules", "자동 제안 기준"], ["set", "과목별 빈도·양"]] as [string, string][]} active={sub} onChange={setSub} />
      {sub === "sched" && <Schedule api={api} say={say} />}
      {sub === "prog" && <Progress api={api} say={say} />}
      {sub === "rules" && <Rules api={api} say={say} />}
      {sub === "set" && <Crud api={api} table="subject_settings" title="과목별 빈도·양" keyField="subject" order="subject" titleKey="subject" toggleKey="active" canDelete={false}
        desc="요일·하루 분량·예상 시간이에요. 바꾸면 다음에 일정을 만들 때부터 반영돼요."
        icon={(r) => <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">{({ math: "🔢", arith: "➗", science: "🔬", social: "🌏", vocab: "📝", kvocab: "📚", society: "🌏", grammar: "🔤", writing: "✍️", english: "🔤" } as Any)[r.subject] ?? "📘"}</span>}
        sub={(r) => r.amount}
        meta={(r) => <>{r.minutes ? <Pill tone="sky">⏱ {r.minutes}분</Pill> : null}<DaysChips days={r.days} /></>}
        cols={[{ k: "subject", label: "과목", type: "select", options: Object.entries(SUBJECT_LABEL), readOnlyExisting: true }, { k: "days", label: "요일", type: "days" }, { k: "amount", label: "하루 분량 (보여 줄 글)", half: true }, { k: "minutes", label: "예상 시간(분)", type: "number", half: true }, { k: "first_step", label: "첫 행동 (시윤이 화면에 '처음 할 일'로 보여요)" }, { k: "config", label: "세부 설정", type: "json", show: false, hint: 'per_day: 하루 문제 수 · per_day_by_date: 날짜별 문제 수 · 기초연산은 level(1~6)·count' }, { k: "active", label: "사용", type: "bool" }]}
        defaults={{ days: [1, 2, 3, 4, 5], active: true }} />}
    </>
  );
}

function Schedule({ api, say }: P) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const [from, setFrom] = useState(today);
  const to = new Date(new Date(from + "T00:00:00Z").getTime() + 6 * 86400e3).toISOString().slice(0, 10);
  const [items, setItems] = useState<Any[]>([]);
  const [add, setAdd] = useState<Any | null>(null);
  const load = useCallback(() => api("schedule.range", { from, to }).then(setItems), [api, from, to]);
  useEffect(() => { load(); }, [load]);
  const days = [...new Set(items.map((i) => i.date))];
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-2"><input type="date" className={inputCls + " w-auto max-w-[11rem]"} value={from} onChange={(e) => setFrom(e.target.value)} /><span className="text-slate-500">~ {fmtDate(to)}</span><span className="basis-full sm:hidden" />
        <Btn kind="sub" onClick={async () => { const r = await api("schedule.generate", { from, to }); say(`규칙으로 ${r.created}개 만들었어요(직접 넣은 건 그대로)`); load(); }}>이 주 일정 만들기</Btn><Btn kind="sub" onClick={() => setAdd({ date: from, kind: "study", subject: "math", title: "", seq: 50, source: "parent" })}>＋ 직접 추가</Btn></div>
      <p className="mb-2 text-sm text-slate-500">규칙으로 만든 일정은 과목별 빈도·양 설정과 진도 계획을 따라요. 시윤이는 여기 있는 것만 봐요.</p>
      {days.map((d) => <div key={d}><H>{fmtDate(d)}</H><div className="grid gap-2">{items.filter((i) => i.date === d).map((i) => <Card key={i.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-3"><div className="flex min-w-0 flex-1 items-start gap-3"><span className="w-7 shrink-0 text-center text-xl">{SUBJECT_ICON[i.subject ?? i.kind] ?? "📌"}</span><span className="min-w-0 flex-1"><b className="block leading-snug">{i.title}</b>{i.detail && <span className="block text-sm text-slate-500">{i.detail}</span>}</span></div><div className="flex flex-wrap items-center gap-1.5 pl-10 sm:pl-0"><Pill tone={i.source === "parent" ? "indigo" : "slate"}>{i.source === "parent" ? "직접" : "규칙"}</Pill><Pill tone={i.status === "done" ? "green" : i.status === "in_progress" ? "amber" : "slate"}>{ITEM_STATUS[i.status] ?? i.status}</Pill><span className="ml-auto flex gap-1 sm:ml-1"><Btn kind="ghost" size="sm" onClick={() => setAdd(i)}>수정</Btn><Btn kind="ghost" size="sm" className="!text-rose-600 hover:!bg-rose-50" onClick={async () => { if (!confirm(`"${i.title}" 일정을 지울까요?`)) return; await api("crud.delete", { table: "schedule_items", id: i.id }); load(); }}>삭제</Btn></span></div></Card>)}</div></div>)}
      {!items.length && <Empty icon="🗓️">이 기간에 일정이 없어요. 진도 계획을 만든 뒤 &quot;이 주 일정 만들기&quot;를 눌러요.</Empty>}
      {add && <Edit title="일정" row={add} setRow={setAdd} fields={[["date", "날짜", "date"], ["kind", "종류(study/english/checkin/reflection/wrong_review/arith/prep)"], ["subject", "과목 코드"], ["title", "제목"], ["detail", "내용"], ["minutes", "분", "number"], ["start_time", "시작 시간", "time"], ["assignment_id", "과제 ID(있으면)"], ["seq", "순서", "number"]]} onSave={async (r: Any) => { await api("crud.save", { table: "schedule_items", row: { ...r, source: r.source ?? "parent" } }); setAdd(null); load(); }} />}
    </>
  );
}

export function Edit({ title, row, setRow, fields, onSave }: Any) {
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className={overlayCls}><div className={sheetCls + " max-w-xl"}>
      <h3 className="mb-3 text-lg font-bold">{title}</h3>
      {fields.map(([k, label, type]: string[]) => <Field key={k} label={label}><input className={inputCls} type={type ?? "text"} value={row[k] ?? ""} onChange={(e) => setRow({ ...row, [k]: type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value || null })} /></Field>)}
      {err && <p className="text-rose-700">{err}</p>}
      <div className="flex gap-2"><Btn onClick={async () => { try { await onSave(row); } catch (e) { setErr((e as Error).message); } }}>저장</Btn><Btn kind="sub" onClick={() => setRow(null)}>닫기</Btn></div>
    </div></div>
  );
}

// ---------- 진도 계획 ----------
const PLAN_FROM = "2026-12-07", PLAN_TO = "2027-02-28";
const SUBJ_COLOR: Record<string, string> = { math: "bg-indigo-500", science: "bg-emerald-500", social: "bg-amber-500", society: "bg-amber-500", vocab: "bg-sky-500", kvocab: "bg-sky-500", writing: "bg-fuchsia-500", grammar: "bg-violet-500" };
// 진도 계획에 보여 줄 과목. 예전 어휘(vocab)·영작(writing)·사회(social)는 12/13까지만 해서 국어 어휘(kvocab)·영어 문법(grammar)·사회 60회차(society)로 바꿔 보여 준다
const PLAN_SUBJ = ["math", "science", "society", "kvocab", "grammar"];
// 자기 관리 화면이 따로 있는 과목(진도 계획 자리에 그 화면을 보여 준다)
const OWN_ADMIN = ["kvocab", "society", "grammar"];
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const addD = (d: string, n: number) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 86400e3).toISOString().slice(0, 10);
const dayDiff = (a: string, b: string) => Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86400e3);
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
// 그 과목이 공부하는 날(요일 설정)과 하루 문제 수(날짜별 설정 반영)
function perDay(st: Any, date: string) {
  let n = Number(st?.config?.per_day ?? 6);
  for (const e of [...(st?.config?.per_day_by_date ?? [])].sort((a: Any, b: Any) => String(a.from).localeCompare(String(b.from)))) if (e?.from && e.from <= date && Number(e.n) > 0) n = Number(e.n);
  return n;
}
function studyDays(st: Any, from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addD(d, 1)) if ((st?.days ?? []).includes(new Date(d + "T00:00:00Z").getUTCDay())) out.push(d);
  return out;
}

function Progress({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [sub, setSub] = useState("math");
  const [make, setMake] = useState(false);
  const load = useCallback(async () => {
    const [ov, qs, asg, items, sets] = await Promise.all([
      api("progress.overview"),
      api("crud.list", { table: "questions", select: "id,unit_id,review_status,qtype,core,similar_of,day:data->day", eq: { review_status: "approved" }, limit: 2000 }),
      api("crud.list", { table: "assignments", select: "id,question_ids", limit: 2000 }),
      api("crud.list", { table: "schedule_items", select: "assignment_id,status,date", limit: 2000 }),
      api("crud.list", { table: "subject_settings" }),
    ]);
    setO({ ...ov, qs, asg, items, sets });
  }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return <Empty icon="⏳">불러오는 중…</Empty>;
  const today = kstToday();
  const st = (id: string) => o.progress.find((p: Any) => p.unit_id === id && p.stage === "unit")?.status ?? "not_started";
  // 문제 상태: 준비됨(승인) / 배정됨 / 끝냄(일정 완료)
  const doneAsg = new Set(o.items.filter((i: Any) => i.status === "done" && i.assignment_id).map((i: Any) => i.assignment_id));
  const assigned = new Set<string>(o.asg.flatMap((a: Any) => a.question_ids ?? []));
  const finished = new Set<string>(o.asg.filter((a: Any) => doneAsg.has(a.id)).flatMap((a: Any) => a.question_ids ?? []));
  const plans = o.plans.filter((p: Any) => p.subject === sub).sort((a: Any, b: Any) => a.start_date.localeCompare(b.start_date));
  const set = o.sets.find((x: Any) => x.subject === sub);
  // 일정 만들기(nextBatch)와 같은 기준: 승인·원본·(종이는 핵심만), 하루 묶음(과학 KPSO)은 day 있는 문제만
  const byDay = set?.config?.batch === "day";
  const pool = (unitIds: string[]) => o.qs.filter((q: Any) => unitIds.includes(q.unit_id) && q.review_status === "approved" && !q.similar_of && (q.qtype !== "paper" || q.core) && (!byDay || q.day != null));
  const asgQ = new Map<string, string[]>(o.asg.map((a: Any) => [a.id, a.question_ids ?? []]));

  return (
    <>
      <Timeline plans={o.plans} today={today} />
      <div className="mb-3 mt-6 flex flex-wrap items-center gap-2">{PLAN_SUBJ.map((s) => <button key={s} onClick={() => setSub(s)} className={`min-h-10 rounded-full px-4 font-semibold ring-1 ${sub === s ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-600 ring-slate-200"}`}>{SUBJECT_ICON[s]} {SUBJECT_LABEL[s]}</button>)}
        <span className="ml-auto" />{!OWN_ADMIN.includes(sub) && <Btn kind="soft" onClick={() => setMake(true)}>＋ 새 계획</Btn>}</div>
      {sub === "kvocab" && <KVocabAdmin api={api} say={say} />}
      {sub === "society" && <SocialAdmin api={api} say={say} />}
      {sub === "science" && <div className="mb-6"><ScienceAdmin api={api} say={say} /><h3 className="mt-6 text-lg font-bold text-slate-700">진도 계획</h3></div>}
      {!OWN_ADMIN.includes(sub) && !plans.length && <Empty icon="🗺️">이 과목은 진도 계획이 없어요.</Empty>}
      {sub === "grammar" && <GrammarAdmin api={api} say={say} top={plans.map((p: Any) => <GrammarPlan key={p.id} api={api} plan={p} set={set} today={today} />)} />}
      {!OWN_ADMIN.includes(sub) && plans.map((p: Any) => {
        const qs = pool(p.unit_ids);
        const nDone = qs.filter((q: Any) => finished.has(q.id)).length;
        const left = qs.filter((q: Any) => !assigned.has(q.id)).length;
        const days = studyDays(set, p.start_date, p.end_date);
        const passed = days.filter((d) => d < today);
        const expected = passed.reduce((s, d) => s + perDay(set, d), 0);
        const need = days.reduce((s, d) => s + perDay(set, d), 0);
        const pd = perDay(set, today < p.start_date ? p.start_date : today);
        const live = today >= p.start_date && today <= p.end_date;
        const state = today > p.end_date ? "끝남" : live ? "진행 중" : `D-${dayDiff(today, p.start_date)}`;
        const gap = live || today > p.end_date ? Math.round((nDone - expected) / Math.max(1, pd)) : 0;
        // 문제가 언제까지 채워져 있나: 이미 일정에 들어간 날(배정된 문제) + 아직 배정 안 된 문제로 이어 갈 수 있는 날
        const fromD = today < p.start_date ? p.start_date : today;
        const futureDays = studyDays(set, fromD, p.end_date);
        const ids = new Set(qs.map((q: Any) => q.id));
        const lastSched = o.items.filter((i: Any) => i.assignment_id && i.date && (asgQ.get(i.assignment_id) ?? []).some((id) => ids.has(id))).map((i: Any) => i.date as string).sort().pop() ?? "";
        const after = futureDays.filter((d) => d > lastSched);
        const extra = Math.min(Math.floor(left / Math.max(1, pd)), after.length);
        const coverUntil: string | undefined = extra > 0 ? after[extra - 1] : lastSched >= fromD ? lastSched : undefined;
        const firstGap = futureDays.find((d) => !coverUntil || d > coverUntil);
        // 2주 안에 문제가 비는 날이 오면 경고, 그보다 뒤면 안내만
        const short = today <= p.end_date && !!firstGap && firstGap <= addD(today, 14);
        const later = today <= p.end_date && !!firstGap && !short;
        const prepBy = addD(p.start_date, -14);
        const unitsInPlan = p.unit_ids.map((id: string) => o.units.find((u: Any) => u.id === id)).filter(Boolean);
        const uDone = unitsInPlan.filter((u: Any) => st(u.id) === "done" || st(u.id) === "skipped").length;
        return (
          <Card key={p.id} className="mb-4">
            <div className="flex flex-wrap items-start gap-2">
              <div className="min-w-0 flex-1"><h3 className="text-xl font-bold">{p.label}</h3><p className="text-sm text-slate-500">{md(p.start_date)} ~ {md(p.end_date)} · 공부하는 날 {days.length}일 · {set?.config?.batch === "day" ? (set?.amount ?? "한 단원 이틀") : `하루 ${pd}문제`}</p></div>
              <Pill tone={state === "진행 중" ? "indigo" : state === "끝남" ? "slate" : "sky"}>{state}</Pill>
              {(live || today > p.end_date) && expected > 0 && <Pill tone={gap >= 0 ? "green" : gap >= -2 ? "amber" : "rose"}>{gap >= 0 ? (gap === 0 ? "예정대로" : `${gap}일 앞섬`) : `${-gap}일 늦음`}</Pill>}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Stat label="끝낸 문제" value={`${nDone}`} sub={`필요 ${need} · 준비 ${qs.length}`} />
              <Stat label="오늘까지 예정" value={`${expected}`} sub={live ? "지난 공부 날 기준" : "–"} />
              <Stat label="끝낸 단원" value={`${uDone} / ${unitsInPlan.length}`} sub="단원 진행 표시 기준" />
            </div>
            <PlanBar start={p.start_date} end={p.end_date} today={today} done={nDone} need={need} />
            {short && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">⚠️ {coverUntil ? `준비된 문제는 ${md(coverUntil)}까지 분량이라` : "아직 준비된 문제가 없어"} {md(firstGap!)}부터 낼 문제가 없어요. 2주 앞서 준비하려면 문제를 더 넣어야 해요. (Claude에게 &quot;{SUBJECT_LABEL[sub]} 문제 추가해줘&quot;)</p>}
            {later && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">📦 {coverUntil ? `준비된 문제는 ${md(coverUntil)}까지 분량이에요.` : "아직 준비된 문제가 없어요."} 나머지는 {p.start_date > addD(today, 14) ? `시작 2주 전(${md(prepBy)})부터` : "2주씩 앞서"} 채워 넣을 예정이에요.</p>}
            <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-indigo-700">단원 {unitsInPlan.length}개 보기·진행 표시</summary>
              <ol className="mt-2 divide-y divide-slate-100">{unitsInPlan.map((u: Any, k: number) => {
                const uq = pool([u.id]); const ud = uq.filter((q: Any) => finished.has(q.id)).length;
                return <li key={u.id} className="flex items-center gap-3 py-2"><span className="w-6 text-center text-sm font-bold text-slate-400">{k + 1}</span><span className="min-w-0 flex-1"><span className="font-semibold">{u.title}</span>{u.is_enrichment && <Pill tone="amber" className="ml-1">심화</Pill>}<span className="block text-xs text-slate-500">문제 {ud}/{uq.length}</span></span>
                  <select className="rounded-lg border-0 bg-slate-100 px-2 py-1.5 text-sm font-semibold" value={st(u.id)} onChange={async (e) => { await api("unit.mark", { unit_id: u.id, status: e.target.value }); say("단원 상태를 바꿨어요"); load(); }}>{[["not_started", "시작 전"], ["in_progress", "진행 중"], ["done", "끝냄"], ["skipped", "건너뜀"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></li>;
              })}</ol>
              <p className="mt-2 text-xs text-slate-500">&apos;끝냄·건너뜀&apos;으로 바꾸면 다음 일정부터 그 단원 문제를 내지 않아요.</p>
            </details>
            <div className="mt-3 flex justify-end"><button className="text-sm font-semibold text-rose-600" onClick={async () => { if (!confirm(`"${p.label}" 계획을 지울까요? 이미 만든 일정은 남아요.`)) return; await api("crud.delete", { table: "progress_plans", id: p.id }); load(); }}>계획 삭제</button></div>
          </Card>
        );
      })}
      {make && <NewPlan o={o} sub={sub} api={api} say={say} close={() => setMake(false)} reload={load} />}
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-extrabold">{value}</p>{sub && <p className="text-xs text-slate-400">{sub}</p>}</div>;
}

// 계획 기간 막대: 진한 부분 = 끝낸 문제 비율, 세로선 = 오늘(시간이 지난 비율)
function PlanBar({ start, end, today, done, need }: { start: string; end: string; today: string; done: number; need: number }) {
  const total = Math.max(1, dayDiff(start, end) + 1);
  const t = Math.min(1, Math.max(0, (dayDiff(start, today) + 0.5) / total));
  const d = Math.min(1, need ? done / need : 0);
  return (
    <div className="mt-4">
      <div className="relative h-3 rounded-full bg-slate-100">
        <div className="h-3 rounded-full bg-indigo-500" style={{ width: `${d * 100}%` }} />
        {today >= start && today <= end && <div className="absolute -top-1 h-5 w-0.5 bg-slate-800" style={{ left: `${t * 100}%` }} title="오늘" />}
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate-400"><span>{md(start)}</span>{today >= start && today <= end && <span className="text-slate-600">오늘까지 기간의 {Math.round(t * 100)}% · 문제의 {Math.round(d * 100)}%</span>}<span>{md(end)}</span></div>
    </div>
  );
}

// 전체 기간(12/7~2/28) 한눈에 보기
function Timeline({ plans, today }: { plans: Any[]; today: string }) {
  const total = dayDiff(PLAN_FROM, PLAN_TO) + 1;
  const pos = (d: string) => Math.min(100, Math.max(0, (dayDiff(PLAN_FROM, d) / total) * 100));
  const subs = PLAN_SUBJ.filter((s) => plans.some((p) => p.subject === s));
  const months = ["2026-12-07", "2027-01-01", "2027-02-01", "2027-02-28"];
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between"><h3 className="text-xl font-bold">전체 일정표</h3><span className="text-sm text-slate-500">12/7 ~ 2/28 · 세로선은 오늘</span></div>
      <div className="relative">
        <div className="ml-16 flex justify-between text-xs text-slate-400">{months.map((m) => <span key={m}>{md(m)}</span>)}</div>
        {subs.map((s) => (
          <div key={s} className="mt-2 flex items-center gap-2">
            <span className="w-14 shrink-0 text-sm font-semibold text-slate-600">{s === "kvocab" ? "국어" : s === "grammar" ? "영어" : SUBJECT_LABEL[s]}</span>
            <div className="relative h-8 flex-1 rounded-lg bg-slate-50">
              {plans.filter((p) => p.subject === s).map((p) => {
                const past = p.end_date < today;
                return <div key={p.id} className={`absolute top-0.5 flex h-7 items-center overflow-hidden rounded-md px-2 text-xs font-semibold text-white ${SUBJ_COLOR[s] ?? "bg-slate-400"} ${past ? "opacity-40" : ""}`} style={{ left: `${pos(p.start_date)}%`, width: `calc(${pos(addD(p.end_date, 1)) - pos(p.start_date)}% - 2px)` }} title={`${p.label} ${md(p.start_date)}~${md(p.end_date)}`}><span className="truncate">{p.label}</span></div>;
              })}
            </div>
          </div>
        ))}
        {today >= PLAN_FROM && today <= PLAN_TO && <div className="pointer-events-none absolute bottom-0 top-4 w-0.5 bg-rose-500" style={{ left: `calc(4rem + 0.5rem + (100% - 4.5rem) * ${pos(today) / 100})` }} />}
      </div>
    </Card>
  );
}

function NewPlan({ o, sub, api, say, close, reload }: Any) {
  const [pick, setPick] = useState<string[]>([]);
  const last = o.plans.filter((p: Any) => p.subject === sub).sort((a: Any, b: Any) => b.end_date.localeCompare(a.end_date))[0];
  const [pf, setPf] = useState({ label: "", start: last ? addD(last.end_date, 1) : PLAN_FROM, end: "" });
  const [gf, setGf] = useState("");
  const used = new Set<string>(o.plans.filter((p: Any) => p.subject === sub).flatMap((p: Any) => p.unit_ids));
  const units = o.units.filter((u: Any) => u.subject === sub && (!gf || String(u.grade) === gf));
  return (
    <div className={overlayCls} onClick={(e) => { if (e.target === e.currentTarget) close(); }}><div className={sheetCls + " max-w-2xl"}>
      <h3 className="mb-3 text-xl font-bold">{SUBJECT_LABEL[sub]} 새 진도 계획</h3>
      <Field label="이름"><input className={inputCls} placeholder="예: 5학년 과정" value={pf.label} onChange={(e) => setPf({ ...pf, label: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="시작"><input type="date" className={inputCls} value={pf.start} onChange={(e) => setPf({ ...pf, start: e.target.value })} /></Field><Field label="끝"><input type="date" className={inputCls} value={pf.end} onChange={(e) => setPf({ ...pf, end: e.target.value })} /></Field></div>
      <div className="mb-2 flex items-center justify-between"><p className="font-semibold">단원을 공부할 순서대로 눌러요 <span className="text-slate-400">{pick.length}개</span></p><select className={inputCls + " max-w-32"} value={gf} onChange={(e) => setGf(e.target.value)}><option value="">전체 학년</option>{[3, 4, 5, 6].map((g) => <option key={g} value={g}>{g}학년</option>)}</select></div>
      <div className="grid max-h-80 gap-1 overflow-y-auto md:grid-cols-2">{units.map((u: Any) => { const i = pick.indexOf(u.id); return <button key={u.id} onClick={() => setPick(i >= 0 ? pick.filter((x) => x !== u.id) : [...pick, u.id])} className={`flex items-center gap-2 rounded-xl p-2 text-left ring-1 ${i >= 0 ? "bg-indigo-50 ring-indigo-400" : "bg-white ring-slate-200"}`}><span className="w-7 text-center font-bold text-indigo-700">{i >= 0 ? i + 1 : ""}</span><span className="flex-1 text-sm">{u.title}</span>{used.has(u.id) && <Pill className="!text-xs">다른 계획에 있음</Pill>}</button>; })}</div>
      <div className="mt-4 flex gap-2"><Btn disabled={!pick.length || !pf.label || !pf.end} onClick={async () => { await api("crud.save", { table: "progress_plans", row: { subject: sub, label: pf.label, start_date: pf.start, end_date: pf.end, unit_ids: pick, seq: o.plans.filter((p: Any) => p.subject === sub).length + 1 } }); say("계획을 저장했어요"); close(); reload(); }}>계획 저장</Btn><Btn kind="sub" onClick={close}>닫기</Btn></div>
    </div></div>
  );
}

const RULE_DEFAULT = { advance_accuracy: 80, hold_accuracy: 60, min_answers: 10, overdue_days: 1, repeat_wrong_concept: 3, postpone_days: 2, hold_days: 2 };
function Rules({ api, say }: P) {
  const [r, setR] = useState<Any>(null);
  const [saved, setSaved] = useState<string>("");
  useEffect(() => { api("crud.list", { table: "app_settings" }).then((rows: Any[]) => { const v = { ...RULE_DEFAULT, ...(rows.find((x) => x.key === "progress_rules")?.value ?? {}) }; setR(v); setSaved(JSON.stringify(v)); }); }, [api]);
  if (!r) return <Loading />;
  const dirty = JSON.stringify(r) !== saved;
  const bad = r.hold_accuracy >= r.advance_accuracy;
  const N = (k: string, unit?: string, w = "w-20") => (
    <span className="mx-1 inline-flex items-center gap-1 align-middle"><input type="number" min={0} className={`${w} rounded-xl border border-slate-200 bg-white px-2 py-1 text-center text-lg font-bold text-indigo-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100`} value={r[k] ?? ""} onChange={(e) => setR({ ...r, [k]: Number(e.target.value) })} />{unit && <span className="text-slate-600">{unit}</span>}</span>
  );
  const Rule = (icon: string, title: string, tone: string, children: ReactNode, then: ReactNode) => (
    <Card className="mb-3">
      <div className="mb-2 flex items-center gap-2"><span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${tone}`}>{icon}</span><h3 className="text-lg font-bold">{title}</h3></div>
      <p className="text-base leading-[2.6rem] text-slate-700"><span className="mr-1 font-semibold text-slate-500">언제</span>{children}</p>
      <p className="mt-1 text-base leading-[2.6rem] text-slate-700"><span className="mr-1 font-semibold text-slate-500">제안</span>{then}</p>
    </Card>
  );
  return (
    <>
      <Card className="mb-3 bg-indigo-50/60 ring-indigo-100">
        <p className="text-slate-700">AI 없이 아래 숫자로만 판단해요. 하루에 한 번 부모 화면을 열 때 자동으로 점검하고, 제안은 <b>오늘 탭</b>에 떠요. 승인해야 일정에 반영되고, 승인할 때 일수는 바꿀 수 있어요.</p>
        <p className="mt-1 text-sm text-slate-500">정답률은 지금 공부하는 단원에서 <b>처음 푼 답</b>만 셉니다(다시 풀기는 빼고).</p>
      </Card>
      {Rule("🚀", "다음 단원으로", "bg-emerald-50", <>처음 푼 문제가{N("min_answers", "개")}이상이고, 정답률{N("advance_accuracy", "%")}이상이며 남은 오답이 없을 때</>, <>지금 단원을 끝내고 다음 단원으로 넘어가자</>)}
      {Rule("🧱", "멈추고 보충", "bg-amber-50", <>처음 푼 문제가 {r.min_answers}개 이상인데 정답률이{N("hold_accuracy", "%")}미만이거나, 같은 개념에서 틀린 문제가{N("repeat_wrong_concept", "개")}이상일 때</>, <>진도를{N("hold_days", "일")}멈추고 오답·보충 먼저</>)}
      {Rule("📅", "일정 뒤로 미루기", "bg-rose-50", <>못 끝낸 공부는 다음 날로 이어지고 일요일에 끝내는 게 원칙이에요. 그래도 월요일에 지난주 공부가{N("overdue_days", "일치")}이상 남아 있을 때</>, <>남은 일정을{N("postpone_days", "일")}뒤로 미루자</>)}
      {bad && <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">보충 기준({r.hold_accuracy}%)은 다음 단원 기준({r.advance_accuracy}%)보다 낮아야 해요.</p>}
      <div className="flex gap-2"><Btn disabled={!dirty || bad} onClick={async () => { await api("crud.save", { table: "app_settings", row: { key: "progress_rules", value: r, updated_at: new Date().toISOString() } }); setSaved(JSON.stringify(r)); say("저장했어요"); }}>{dirty ? "저장" : "저장됨"}</Btn>{dirty && <Btn kind="sub" onClick={() => setR(JSON.parse(saved))}>되돌리기</Btn>}<Btn kind="ghost" onClick={() => setR({ ...RULE_DEFAULT })}>기본값</Btn></div>
    </>
  );
}
