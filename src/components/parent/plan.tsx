"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Field, H, inputCls, Pill, Segmented, overlayCls, sheetCls, Empty, fmtDate } from "../ui";
import { Crud, DaysChips } from "../crud";
import { ITEM_STATUS, SUBJECT_ICON, SUBJECT_LABEL } from "@/lib/api";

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
        icon={(r) => <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">{({ math: "🔢", arith: "➗", science: "🔬", social: "🌏", vocab: "📝", writing: "✍️", english: "🔤" } as Any)[r.subject] ?? "📘"}</span>}
        sub={(r) => r.amount}
        meta={(r) => <>{r.minutes ? <Pill tone="sky">⏱ {r.minutes}분</Pill> : null}<DaysChips days={r.days} /></>}
        cols={[{ k: "subject", label: "과목", type: "select", options: Object.entries(SUBJECT_LABEL), readOnlyExisting: true }, { k: "days", label: "요일", type: "days" }, { k: "amount", label: "하루 분량 (보여 줄 글)", half: true }, { k: "minutes", label: "예상 시간(분)", type: "number", half: true }, { k: "config", label: "세부 설정", type: "json", show: false, hint: 'per_day: 하루 문제 수 · per_day_by_date: 날짜별 문제 수 · 기초연산은 level(1~6)·count' }, { k: "active", label: "사용", type: "bool" }]}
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
      <div className="mb-2 flex flex-wrap items-center gap-2"><input type="date" className={inputCls + " max-w-xs"} value={from} onChange={(e) => setFrom(e.target.value)} /><span className="text-slate-500">~ {fmtDate(to)}</span>
        <Btn kind="sub" onClick={async () => { const r = await api("schedule.generate", { from, to }); say(`규칙으로 ${r.created}개 만들었어요(직접 넣은 건 그대로)`); load(); }}>이 주 일정 만들기</Btn><Btn kind="sub" onClick={() => setAdd({ date: from, kind: "study", subject: "math", title: "", seq: 50, source: "parent" })}>＋ 직접 추가</Btn></div>
      <p className="mb-2 text-sm text-slate-500">규칙으로 만든 일정은 과목별 빈도·양 설정과 진도 계획을 따라요. 시윤이는 여기 있는 것만 봐요.</p>
      {days.map((d) => <div key={d}><H>{fmtDate(d)}</H><div className="grid gap-2">{items.filter((i) => i.date === d).map((i) => <Card key={i.id} className="flex flex-wrap items-center gap-2 p-4"><span className="text-xl">{SUBJECT_ICON[i.subject ?? i.kind] ?? "📌"}</span><span className="min-w-0 flex-1"><b>{i.title}</b>{i.detail && <span className="block text-sm text-slate-500">{i.detail}</span>}</span><Pill tone={i.source === "parent" ? "indigo" : "slate"}>{i.source === "parent" ? "직접" : "규칙"}</Pill><Pill tone={i.status === "done" ? "green" : "slate"}>{ITEM_STATUS[i.status] ?? i.status}</Pill><Btn kind="ghost" onClick={() => setAdd(i)}>수정</Btn><Btn kind="ghost" onClick={async () => { await api("crud.delete", { table: "schedule_items", id: i.id }); load(); }}>삭제</Btn></Card>)}</div></div>)}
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

function Progress({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [sub, setSub] = useState("math");
  const [pick, setPick] = useState<string[]>([]);
  const [pf, setPf] = useState({ label: "", start: "2026-12-07", end: "" });
  const [gf, setGf] = useState("");
  const load = useCallback(() => api("progress.overview").then(setO), [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return null;
  const units = o.units.filter((u: Any) => u.subject === sub && (!gf || String(u.grade) === gf));
  const st = (id: string) => o.progress.find((p: Any) => p.unit_id === id && p.stage === "unit")?.status ?? "not_started";
  return (
    <>
      <div className="mb-2 flex flex-wrap gap-2">{["math", "science", "social", "vocab", "writing"].map((s) => <Btn key={s} kind={sub === s ? "main" : "sub"} onClick={() => { setSub(s); setPick([]); }}>{SUBJECT_LABEL[s]}</Btn>)}</div>
      <H>등록된 계획</H>
      {o.plans.filter((p: Any) => p.subject === sub).map((p: Any) => <Card key={p.id} className="mb-1 flex items-center gap-2"><span className="flex-1"><b>{p.label}</b> {p.start_date} ~ {p.end_date} · 단원 {p.unit_ids.length}개</span><Btn kind="ghost" onClick={async () => { await api("crud.delete", { table: "progress_plans", id: p.id }); load(); }}>삭제</Btn></Card>)}
      <H>새 계획 만들기 (단원을 순서대로 눌러 고르세요)</H>
      <div className="mb-2 flex flex-wrap gap-2"><input className={inputCls + " max-w-xs"} placeholder="이름(예: 1개월차 초4 수학)" value={pf.label} onChange={(e) => setPf({ ...pf, label: e.target.value })} /><input type="date" className={inputCls + " max-w-44"} value={pf.start} onChange={(e) => setPf({ ...pf, start: e.target.value })} /><input type="date" className={inputCls + " max-w-44"} value={pf.end} onChange={(e) => setPf({ ...pf, end: e.target.value })} /><select className={inputCls + " max-w-32"} value={gf} onChange={(e) => setGf(e.target.value)}><option value="">전체 학년</option>{[3, 4, 5, 6].map((g) => <option key={g} value={g}>{g}학년</option>)}</select></div>
      <div className="grid gap-1 md:grid-cols-2">{units.map((u: Any) => { const i = pick.indexOf(u.id); return <button key={u.id} onClick={() => setPick(i >= 0 ? pick.filter((x) => x !== u.id) : [...pick, u.id])} className={`flex items-center gap-2 rounded-xl p-2 text-left ring-1 ${i >= 0 ? "bg-indigo-50 ring-indigo-400" : "bg-white ring-slate-200"}`}><span className="w-7 text-center font-bold text-indigo-700">{i >= 0 ? i + 1 : ""}</span><span className="flex-1">{u.grade ? `${u.grade}-${u.semester ?? ""} ` : ""}{u.title}{u.is_enrichment && <Pill tone="amber">심화</Pill>}</span><Pill tone={st(u.id) === "done" ? "green" : "slate"}>{st(u.id) === "done" ? "완료" : "—"}</Pill></button>; })}</div>
      {!units.length && <Card>이 과목에 등록된 단원이 없어요. 자료·문제 탭에서 단원을 먼저 넣어요.</Card>}
      <div className="mt-2"><Btn disabled={!pick.length || !pf.label || !pf.end} onClick={async () => { await api("crud.save", { table: "progress_plans", row: { subject: sub, label: pf.label, start_date: pf.start, end_date: pf.end, unit_ids: pick, seq: o.plans.filter((p: Any) => p.subject === sub).length } }); setPick([]); say("계획을 저장했어요"); load(); }}>계획 저장</Btn></div>
      <H>단원 진행 표시</H>
      {units.map((u: Any) => <div key={u.id} className="flex items-center gap-2 border-b py-1"><span className="flex-1">{u.title}</span>{["not_started", "in_progress", "done", "skipped"].map((s) => <button key={s} onClick={async () => { await api("unit.mark", { unit_id: u.id, status: s }); load(); }} className={`rounded-full px-2 py-1 text-sm ${st(u.id) === s ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{{ not_started: "전", in_progress: "중", done: "완료", skipped: "건너뜀" }[s]}</button>)}</div>)}
    </>
  );
}

function Rules({ api, say }: P) {
  const [r, setR] = useState<Any>(null);
  useEffect(() => { api("crud.list", { table: "app_settings" }).then((rows: Any[]) => setR(rows.find((x) => x.key === "progress_rules")?.value ?? {})); }, [api]);
  if (!r) return null;
  const f: [string, string][] = [["advance_accuracy", "다음 단원 제안 정답률(%)"], ["hold_accuracy", "보충 제안 정답률(%) 미만"], ["min_answers", "판단에 필요한 최소 푼 문제 수"], ["overdue_days", "밀린 날 수가 이 이상이면 미루기 제안"], ["repeat_wrong_concept", "같은 개념 오답이 이 이상이면 보충 제안"], ["postpone_days", "미루는 일수"]];
  return (
    <Card>
      <p className="mb-3 text-slate-600">AI가 아니라 이 숫자로 제안이 만들어져요. 제안은 승인해야 일정에 반영돼요.</p>
      {f.map(([k, l]) => <Field key={k} label={l}><input type="number" className={inputCls + " max-w-40"} value={r[k] ?? ""} onChange={(e) => setR({ ...r, [k]: Number(e.target.value) })} /></Field>)}
      <Btn onClick={async () => { await api("crud.save", { table: "app_settings", row: { key: "progress_rules", value: r, updated_at: new Date().toISOString() } }); say("저장했어요"); }}>저장</Btn>
    </Card>
  );
}
