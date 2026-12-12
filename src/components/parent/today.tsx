"use client";
import { GoalPace } from "../charts";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Field, H, inputCls, Pill, Loading, overlayCls, sheetCls, Empty, Stat, PageTitle, fmtDate } from "../ui";
import { answerText } from "./content";
import { ITEM_STATUS, STATUS_LABEL, SUBJECT_ICON, SUBJECT_LABEL } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

export function Dashboard({ api, say, go }: P & { go: (t: string) => void }) {
  const [d, setD] = useState<Any>(null);
  // 실제 걸린 시간(멈춤·자동 멈춤·화면 떠난 시간 뺀 것)은 insight 함수에서 따로 받는다
  const load = useCallback(() => Promise.all([api("dashboard"), api("insight.times", { from: undefined, to: undefined }).catch(() => null), api("coupon.list").catch(() => null)]).then(([x, tm, cp]) => setD({ ...x, times: Object.fromEntries((tm?.items ?? []).map((r: Any) => [r.id, r])), coupon: cp })).catch((e) => say(e.message)), [api, say]);
  useEffect(() => { load(); }, [load]);
  // 보상 신청에 어떤 보상인지 이름을 붙이기 위한 목록(지난 보상 포함)
  const [rewards, setRewards] = useState<Any[]>([]);
  useEffect(() => { api("crud.list", { table: "rewards", select: "id,name" }).then((r) => setRewards(r ?? [])).catch(() => {}); }, [api]);
  if (!d) return <Loading />;
  const rewardName = (id: string) => rewards.find((r) => r.id === id)?.name ?? "보상";
  const mood = d.mood.filter((m: Any) => m.mood);
  return (
    <>
      <PageTitle title={`오늘 · ${fmtDate(d.today)}`} sub="시윤이의 오늘 진행 상황과 확인할 일을 모아 봤어요" />
      {[...d.items, ...(d.late ?? [])].filter((i: Any) => i.help).map((i: Any) => <Card key={"h" + i.id} className="mb-3 flex flex-wrap items-center gap-3 bg-rose-50 p-4 ring-rose-200"><span className="text-2xl">🙋</span><div className="min-w-0 flex-1"><b>시윤이가 도움을 요청했어요</b><p className="text-sm text-slate-600">{i.title} · {i.help.where ?? ""} · {new Date(i.help.at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}</p></div><Btn onClick={async () => { await api("item.intervene", { id: i.id, kind: "parent_help" }); say("도움 준 것으로 기록했어요"); load(); }}>도와줬어요</Btn></Card>)}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon="✏️" label="채점 대기" value={d.gradingQueue} onClick={() => go("grade")} />
        <Stat icon="🔁" tone="rose" label="열린 오답" value={(d.wrongByStatus.wrong_confirmed ?? 0) + (d.wrongByStatus.retry_waiting ?? 0) + (d.wrongByStatus.retry_submitted ?? 0) + (d.wrongByStatus.remedial_needed ?? 0)} onClick={() => go("wrong")} />
        <Stat icon="✨" tone="sky" label="AI 요청 대기" value={d.aiRequests.length} onClick={() => go("ai")} />
        <Stat icon="🎁" tone="amber" label="보상 신청" value={d.rewardClaims.length + (d.coupon?.coupons ?? []).filter((c: Any) => c.status === "requested").length + (d.coupon?.waiting?.length ?? 0)} />
      </div>
      <H>진도 조정 제안 <span className="text-base font-medium text-slate-400">승인해야 반영돼요</span></H>
      {!d.proposals.length && <Empty icon="👌">지금은 제안이 없어요.</Empty>}
      {d.proposals.map((p: Any) => <Proposal key={p.id} p={p} api={api} say={say} reload={load} />)}
      <div className="mt-3 flex flex-wrap gap-2"><Btn kind="sub" onClick={async () => { const r = await api("progress.evaluate"); say(`제안 ${r.created}개 만들었어요`); load(); }}>진도 점검하기</Btn><Btn kind="sub" onClick={async () => { const r = await api("schedule.generate", {}); say(`이번 주 일정 ${r.created}개를 만들었어요`); load(); }}>이번 주 일정 만들기</Btn></div>
      {d.coins?.goal?.target && <><H>누적 코인 <span className="text-base font-medium text-slate-400">{d.coins.goal.until.slice(5).replace("-", "/")}까지 {d.coins.goal.target.toLocaleString()}{d.coins.goal.label ? ` · ${d.coins.goal.label}` : ""}</span></H><Card className="mb-3"><p className="mb-2 text-2xl font-extrabold">🏆 {d.coins.earned.toLocaleString()} <span className="text-base font-medium text-slate-500">/ {d.coins.goal.target.toLocaleString()}</span></p><GoalPace earned={d.coins.earned} target={d.coins.goal.target} until={d.coins.goal.until} today={d.today} /></Card></>}
      {d.rewardSuggestions?.length > 0 && <><H>시윤이의 보상 제안 <span className="text-base font-medium text-slate-400">승인하면 보상 목록에 들어가요</span></H>{d.rewardSuggestions.map((g: Any) => <Suggestion key={g.id} g={g} api={api} say={say} reload={load} />)}</>}
      {d.coupon && <CouponBox c={d.coupon} api={api} say={say} reload={load} />}
      {d.rewardClaims.length > 0 && <><H>보상 신청</H>{d.rewardClaims.map((c: Any) => <Card key={c.id} className="mb-2 flex flex-wrap items-center gap-2"><span className="min-w-0 flex-1"><b>🎁 {rewardName(c.reward_id)}</b><span className="ml-2 text-sm text-slate-500">{c.cost} 코인 · {fmtDate(c.created_at.slice(0, 10))}</span></span><Btn onClick={async () => { await api("reward.decide", { id: c.id, status: "approved" }); load(); }}>승인</Btn><Btn kind="sub" onClick={async () => { await api("reward.decide", { id: c.id, status: "rejected" }); load(); }}>보류</Btn></Card>)}</>}
      {d.flagged.length > 0 && <><H>시윤이가 이상하다고 표시한 문제 <span className="text-base font-medium text-slate-400">답장을 보내면 시윤이 오늘 화면에 보여요</span></H>{d.flagged.map((f: Any) => <FlagCard key={f.id} f={f} api={api} say={say} reload={load} />)}</>}
      <H>오늘 일정 진행</H>
      {d.late?.length > 0 && <Card className="mb-2 bg-amber-50 p-4 ring-amber-100"><p className="mb-1 font-semibold text-amber-800">밀린 공부 {d.late.length}개 (시윤이 화면에 오늘 것과 함께 보여요{new Date(d.today + "T00:00:00").getDay() === 0 ? ", 오늘 끝내는 날" : ""})</p>{d.late.map((i: Any) => <p key={i.id} className="text-sm text-amber-900">{SUBJECT_ICON[i.subject ?? i.kind] ?? "📌"} {i.date.slice(5).replace("-", "/")} · {i.title}{i.status === "in_progress" ? " (하는 중)" : ""}</p>)}</Card>}
      {!d.items.length && <Empty icon="🗓️">오늘 일정이 없어요.</Empty>}
      {d.items.filter((i: Any) => i.kind !== "english").map((i: Any) => <TodayItem key={i.id} i={{ ...i, time: d.times?.[i.id] }} api={api} say={say} reload={load} />)}
      {mood.length > 0 && <><H>최근 마음 기록 (시윤이가 직접 고른 값)</H><div className="flex flex-wrap gap-2">{mood.map((m: Any, i: number) => <Pill key={i} tone={m.mood <= 2 ? "rose" : m.mood === 3 ? "amber" : "green"}>{m.date.slice(5)} {["😢", "🙁", "😐", "🙂", "😄"][m.mood - 1]} 공부 마음 {m.energy ?? "-"}{m.note ? ` · ${m.note}` : ""}</Pill>)}</div></>}
    </>
  );
}

// 오늘 일정 한 줄: 시윤이 행동 기록(멈춤·도움·자리 비움)과 부모 개입을 한 번에 남기는 버튼
const INTERVENE: [string, string][] = [["prompt_start", "시작하라고 말함"], ["parent_help", "도움 줌"], ["parent_did", "대신 해 줌"]];
// 이상한 문제: AI가 쓴 답장을 미리 채워 두고, 부모가 고쳐 보낸다
function FlagCard({ f, api, say, reload }: P & { f: Any; reload: () => void }) {
  const q = f.questions ?? f; // 서버 배포 전(예전 모양)에도 깨지지 않게
  const k = Array.isArray(q.question_keys) ? q.question_keys[0] : q.question_keys;
  const ch = (q.choices?.options ?? q.choices) as Any[] | null;
  const [txt, setTxt] = useState<string | null>(null);
  const val = txt ?? f.ai?.feedback ?? "";
  return (
    <Card className="mb-2">
      <p className="font-semibold">{SUBJECT_LABEL[q.subject] ?? ""} · {q.prompt ?? "문제"}</p>
      {ch?.length ? <p className="mt-1 text-sm text-slate-600">{ch.map((c, j) => `${"①②③④⑤⑥⑦⑧"[j] ?? j + 1} ${c}`).join("  ")}</p> : null}
      {k && <p className="mt-1 text-sm font-semibold text-emerald-700">정답: {answerText(k.answer, ch)}</p>}
      {k?.explanation && <p className="text-sm text-slate-600">풀이: {k.explanation}</p>}
      <p className="mt-1 text-sm text-slate-500">{f.created_at ? `${fmtDate(f.created_at.slice(0, 10))} · ` : ""}{f.note ?? f.flag_note}</p>
      {f.ai?.summary && <p className="mt-2 rounded-lg bg-indigo-50 p-2 text-sm">🤖 {f.ai.summary}{f.ai.fix ? <><br /><b>고칠 점:</b> {f.ai.fix}</> : null}</p>}
      {!f.ai && <p className="mt-2 text-sm text-slate-500">{f.ai_pending ? "🤖 AI 답장 준비 중이에요(\"AI 요청 처리해줘\"라고 하면 만들어요)" : <Btn size="sm" kind="ghost" onClick={async () => { await api("flag.ai", { id: f.id }); say("AI 답장 요청을 올렸어요"); reload(); }}>🤖 AI 답장 요청</Btn>}</p>}
      <p className="mt-2 text-sm font-semibold text-slate-600">시윤이에게 보낼 답장</p>
      <textarea rows={3} className={inputCls + " mt-1"} value={val} onChange={(e) => setTxt(e.target.value)} placeholder="왜 이상해 보였는지, 어떻게 보면 되는지 적어 줘요" />
      {txt === null && f.ai?.feedback && <p className="text-xs text-indigo-600">🤖 AI 제안으로 미리 채웠어요. 고치거나 지워도 돼요.</p>}
      <div className="mt-2 flex flex-wrap gap-2"><Btn disabled={!val.trim() || !f.question_id} onClick={async () => { await api("flag.reply", { id: f.id, reply: val }); say("시윤이에게 보냈어요"); reload(); }}>보내기</Btn><Btn kind="ghost" onClick={async () => { await api("flag.close", { id: f.id }); say("보내지 않고 닫았어요"); reload(); }}>보내지 않고 닫기</Btn></div>
    </Card>
  );
}

function TodayItem({ i, api, say, reload }: P & { i: Any; reload: () => void }) {
  const t = (x: string) => new Date(x).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
  const ev = i.ev ?? {};
  const marks = [i.self_started === true && "스스로 시작", i.self_started === false && "말한 뒤 시작", ev.pause && `멈춤 ${ev.pause}`, ev.away && `자리 비움 ${ev.away}`, ev.help && `도움 요청 ${ev.help}`, ev.self_check && "제출 전 확인함", ev.prompt_start && `시작 알림 ${ev.prompt_start}`, ev.parent_help && `도움 줌 ${ev.parent_help}`, ev.parent_did && `대신 함 ${ev.parent_did}`, i.est_correct != null && `예상 ${i.est_correct}개 맞힘`, i.est_minutes != null && `예상 ${i.est_minutes}분`].filter(Boolean) as string[];
  const study = i.kind === "study" || i.kind === "arith";
  return (
    <Card className="mb-2 p-4">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3"><div className="flex min-w-0 flex-1 items-start gap-3"><span className="w-8 shrink-0 text-center text-2xl">{SUBJECT_ICON[i.subject ?? i.kind] ?? "📌"}</span><div className="min-w-0 flex-1"><b className="block leading-snug">{i.title}</b>{i.detail && <p className="text-sm text-slate-500">{i.detail}</p>}</div></div><div className="flex flex-wrap items-center gap-2 pl-11 sm:pl-0"><Pill tone={i.status === "done" ? "green" : i.status === "in_progress" ? "amber" : "slate"}>{{ planned: "예정", in_progress: "하는 중", done: "끝", skipped: "건너뜀" }[i.status as string]}</Pill>{i.started_at && <span className="whitespace-nowrap text-sm text-slate-500">{t(i.started_at)}~{i.completed_at ? t(i.completed_at) : ""}{i.time?.minutes != null && (i.time.outlier ? <b className="ml-1 text-rose-600" title={`시작~끝 ${i.time.raw}분 · 쉰 시간 빼도 ${i.time.minutes}분이라 통계에서 뺐어요`}>· 측정 이상(통계 제외)</b> : <b className="ml-1 text-slate-700">· 실제 {i.time.minutes}분</b>)}</span>}</div></div>
      {marks.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5 pl-11">{marks.map((m) => <Pill key={m} tone="slate">{m}</Pill>)}</div>}
      {study && i.status !== "done" && <div className="mt-2 flex flex-wrap gap-2 pl-11">{INTERVENE.map(([k, l]) => <button key={k} className="min-h-10 rounded-full bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200" onClick={async () => { await api("item.intervene", { id: i.id, kind: k }); say(`'${l}' 기록했어요`); reload(); }}>{l}</button>)}</div>}
    </Card>
  );
}

function Suggestion({ g, api, say, reload }: P & { g: Any; reload: () => void }) {
  const [f, setF] = useState({ name: g.name, cost: g.wish_cost != null ? String(g.wish_cost) : "", note: "" });
  return (
    <Card className="mb-2">
      <p className="text-lg font-bold">🎁 {g.name}</p>
      <p className="text-slate-600">{g.wish_cost != null ? `시윤이가 바란 코인 ${g.wish_cost}` : "코인는 안 정했어요"}{g.reason ? ` · ${g.reason}` : ""}</p>
      <div className="mt-2 grid gap-2 md:grid-cols-[2fr_1fr_2fr]">
        <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="보상 이름" />
        <input className={inputCls} inputMode="numeric" value={f.cost} onChange={(e) => setF({ ...f, cost: e.target.value.replace(/[^0-9]/g, "") })} placeholder="필요 코인" />
        <input className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="시윤이에게 한마디(선택)" />
      </div>
      <div className="mt-2 flex gap-2">
        <Btn disabled={!f.cost || !f.name.trim()} onClick={async () => { await api("reward.suggestion.decide", { id: g.id, action: "approve", name: f.name, cost: Number(f.cost), note: f.note || null }); say("보상에 추가했어요"); reload(); }}>승인</Btn>
        <Btn kind="sub" onClick={async () => { await api("reward.suggestion.decide", { id: g.id, action: "reject", note: f.note || null }); say("보류했어요"); reload(); }}>이번엔 보류</Btn>
      </div>
    </Card>
  );
}

function Proposal({ p, api, say, reload }: P & { p: Any; reload: () => void }) {
  const [days, setDays] = useState(String(p.params?.days ?? ""));
  const label = { advance: "다음 단원으로", hold: "멈추고 보충", postpone: "일정 미루기", reduce: "분량 줄이기" }[p.kind as string];
  return (
    <Card className="mb-2">
      <p className="text-lg font-bold">{SUBJECT_LABEL[p.subject]} · {label}</p>
      <p className="text-slate-700">{p.reason}</p>
      <p className="text-sm text-slate-500">근거: 정답률 {p.metrics.accuracy ?? "-"}% · 푼 문제 {p.metrics.answered ?? 0}개 · 남은 오답 {p.metrics.openWrong ?? 0}개 · 밀린 날 {p.metrics.overdueDays ?? 0}일</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {p.params?.days !== undefined && <label className="flex items-center gap-1">일수 <input className="w-16 rounded border p-2" value={days} onChange={(e) => setDays(e.target.value)} /></label>}
        <Btn onClick={async () => { await api("progress.decide", { id: p.id, action: "approve", params: p.params?.days !== undefined && days !== String(p.params.days) ? { days: Number(days) } : undefined }); say("반영했어요"); reload(); }}>승인</Btn>
        <Btn kind="sub" onClick={async () => { await api("progress.decide", { id: p.id, action: "reject" }); reload(); }}>거절</Btn>
      </div>
    </Card>
  );
}

const DOMAINS: [string, string][] = [["initiation", "시작하기"], ["planning", "계획·순서"], ["focus", "집중 유지"], ["persistence", "과제 지속"], ["completion", "마무리"], ["self_check", "자기 점검"], ["error_fix", "오류 수정"], ["independence", "독립 수행"]];
const LEVELS = ["", "스스로 시작하고 완료", "한 번 알림 후 실행", "한 번 지시 후 실행", "반복 재촉 후 실행", "부모의 직접 도움 필요", "미완료"];
const INTERV: [string, string][] = [["none", "없음"], ["reminder", "알림"], ["instruction", "지시"], ["repeated", "반복 재촉"], ["direct_help", "직접 도움"]];

// 부모의 하루 행동 기록: 빠른 선택 + 짧은 글. 시윤이에게는 보이지 않고, 주간 보고서 AI 분석에 함께 쓰인다
const NOTE_TAGS: [string, string[]][] = [
  ["시작·집중", ["스스로 시작함", "시작을 미룸", "집중을 오래 유지함", "자주 딴짓함", "중간에 자리를 뜸"]],
  ["마무리·태도", ["끝까지 마무리함", "마무리 못함", "밍기적거림", "포기하려 함", "도움을 스스로 요청함", "검토를 스스로 함", "서두르다 실수함"]],
  ["마음·컨디션", ["기분 좋아 보임", "하기 싫어함", "아무 생각이 없음", "짜증·속상함을 보임", "피곤해 보임", "칭찬에 반응이 좋음", "잔소리에 예민함"]],
];
function DayNote({ date, note, api, say, reload }: P & { date: string; note: Any; reload: () => void }) {
  const [f, setF] = useState({ tags: (note?.tags ?? []) as string[], good: note?.good ?? "", hard: note?.hard ?? "", note: note?.note ?? "" });
  const [busy, setBusy] = useState(false);
  const toggle = (t: string) => setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] });
  return (
    <Card className="mt-3">
      <h3 className="text-lg font-bold">📝 오늘 시윤이 행동 기록</h3>
      <p className="mb-3 text-sm text-slate-500">본 것만 골라 주고 짧게 적어 주세요. 시윤이에게는 보이지 않고, 주간 보고서를 만들 때 AI가 함께 참고해요.{note?.updated_at ? ` · 마지막 저장 ${new Date(note.updated_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : ""}</p>
      {NOTE_TAGS.map(([g, ts]) => <div key={g} className="mb-2"><p className="mb-1 text-sm font-semibold text-slate-600">{g}</p><div className="flex flex-wrap gap-1.5">{ts.map((t) => <button key={t} onClick={() => toggle(t)} className={`min-h-10 rounded-full px-3 text-sm font-semibold ${f.tags.includes(t) ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>{t}</button>)}</div></div>)}
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <Field label="잘한 점·좋았던 장면"><textarea rows={3} className={inputCls} value={f.good} onChange={(e) => setF({ ...f, good: e.target.value })} placeholder="예: 수학 사진을 말하기 전에 스스로 올림" /></Field>
        <Field label="어려웠던 점·걱정되는 장면"><textarea rows={3} className={inputCls} value={f.hard} onChange={(e) => setF({ ...f, hard: e.target.value })} placeholder="예: 사회 시작 전에 20분 넘게 미룸" /></Field>
      </div>
      <Field label="그 밖에 (상황·맥락)"><textarea rows={2} className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="예: 학원 늦게 끝나서 피곤했음" /></Field>
      <Btn disabled={busy} onClick={async () => { setBusy(true); try { await api("day.note.save", { date, ...f }); say("행동 기록을 저장했어요"); reload(); } catch (e: Any) { say(e.message); } finally { setBusy(false); } }}>저장</Btn>
    </Card>
  );
}

export function DayCheck({ api, say }: P) {
  const [date, setDate] = useState(new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
  const [v, setV] = useState<Any>(null);
  const [ef, setEf] = useState<Any | null>(null);
  const load = useCallback(() => api("day.view", { date }).then(setV), [api, date]);
  useEffect(() => { load(); }, [load]);
  if (!v) return null;
  const log = (id: string) => v.routineLogs.find((l: Any) => l.routine_id === id);
  const elog = (id: string) => v.englishLogs.find((l: Any) => l.activity_id === id);
  return (
    <>
      <H>하루 확인 · 관찰</H>
      <input type="date" className={inputCls + " mb-2 w-auto max-w-[11rem]"} value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="grid gap-2 md:grid-cols-2">
        {v.routines.filter((r: Any) => !r.days || r.days.includes(new Date(date + "T00:00:00").getDay())).map((r: Any) => { const l = log(r.id); return <Card key={r.id} className="p-4"><div className="flex items-center gap-2"><span className="min-w-0 flex-1"><b>{r.name}</b> <Pill tone={l?.done ? "green" : "slate"}>{l?.done ? "했어요" : "아직"}</Pill></span><Btn kind="ghost" size="sm" onClick={() => setEf({ date, routine_id: r.id, domain: "initiation" })}>관찰</Btn></div><div className="mt-2 flex gap-2">{([["self", "말하기 전에 했음"], ["told", "말하고 했음"]] as [string, string][]).map(([k, lb]) => { const on = l?.parent_confirmed && l?.confirm_kind === k; return <Btn key={k} size="sm" kind={on ? "main" : "sub"} className="flex-1 whitespace-nowrap" onClick={async () => { await api("routine.confirm", { routine_id: r.id, date, kind: on ? null : k }); load(); }}>{lb}</Btn>; })}</div></Card>; })}
        {v.english.filter((a: Any) => !a.days || a.days.includes(new Date(date + "T00:00:00").getDay())).map((a: Any) => { const l = elog(a.id); return <Card key={a.id} className="flex items-center gap-2 p-4"><span className="min-w-0 flex-1"><b>🇬🇧 {a.name}</b> <Pill tone={l?.done ? "green" : "slate"}>{l?.done ? "했어요" : "아직"}</Pill></span><Btn kind={l?.parent_confirmed ? "main" : "sub"} onClick={async () => { await api("english.confirm", { activity_id: a.id, date, confirmed: !l?.parent_confirmed }); load(); }}>{l?.parent_confirmed ? "확인함" : "확인"}</Btn></Card>; })}
        {v.items.filter((i: Any) => i.kind !== "english").map((i: Any) => <Card key={i.id} className="flex items-center gap-2 p-4"><span className="min-w-0 flex-1"><b>{i.title}</b> <Pill tone={i.status === "done" ? "green" : "slate"}>{ITEM_STATUS[i.status] ?? STATUS_LABEL[i.status]}</Pill></span><Btn kind="ghost" size="sm" className="whitespace-nowrap" onClick={() => setEf({ date, schedule_item_id: i.id, domain: "initiation", planned_start: i.start_time?.slice(0, 5), actual_start: i.started_at ? new Date(i.started_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" }) : "", completed_time: i.completed_at ? new Date(i.completed_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" }) : "" })}>관찰 기록</Btn></Card>)}
      </div>
      <DayNote key={date} date={date} note={v.note} api={api} say={say} reload={load} />
      {v.ef.length > 0 && <p className="mt-2 text-slate-600">이 날 관찰 기록 {v.ef.length}건 · {v.ef.map((e: Any) => `${DOMAINS.find((d) => d[0] === e.domain)?.[1]} ${e.level ?? "-"}`).join(", ")}</p>}
      {ef && (
        <div className={overlayCls}><div className={sheetCls + " max-w-xl"}>
          <h3 className="mb-1 text-lg font-bold">실행기능 관찰 기록</h3><p className="mb-3 text-sm text-slate-500">직접 본 것만 적어 주세요. 비워 둔 칸은 비어 있는 그대로 기록돼요.</p>
          <Field label="영역"><select className={inputCls} value={ef.domain} onChange={(e) => setEf({ ...ef, domain: e.target.value })}>{DOMAINS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="수행 수준"><select className={inputCls} value={ef.level ?? ""} onChange={(e) => setEf({ ...ef, level: e.target.value ? Number(e.target.value) : null })}><option value="">-</option>{LEVELS.slice(1).map((l, i) => <option key={i} value={i + 1}>{i + 1}. {l}</option>)}</select></Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="예정 시작"><input type="time" className={inputCls} value={ef.planned_start ?? ""} onChange={(e) => setEf({ ...ef, planned_start: e.target.value || null })} /></Field>
            <Field label="실제 시작"><input type="time" className={inputCls} value={ef.actual_start ?? ""} onChange={(e) => setEf({ ...ef, actual_start: e.target.value || null })} /></Field>
            <Field label="완료"><input type="time" className={inputCls} value={ef.completed_time ?? ""} onChange={(e) => setEf({ ...ef, completed_time: e.target.value || null })} /></Field>
            <Field label="시작 지연(분)"><input type="number" className={inputCls} value={ef.delay_min ?? ""} onChange={(e) => setEf({ ...ef, delay_min: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
            <Field label="중단·이탈(번)"><input type="number" className={inputCls} value={ef.interruptions ?? ""} onChange={(e) => setEf({ ...ef, interruptions: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
            <Field label="재촉(번)"><input type="number" className={inputCls} value={ef.prompts ?? ""} onChange={(e) => setEf({ ...ef, prompts: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
          </div>
          <Field label="부모 개입"><select className={inputCls} value={ef.intervention ?? ""} onChange={(e) => setEf({ ...ef, intervention: e.target.value || null })}><option value="">-</option>{INTERV.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="스스로 점검했나요"><select className={inputCls} value={ef.self_check == null ? "" : String(ef.self_check)} onChange={(e) => setEf({ ...ef, self_check: e.target.value === "" ? null : e.target.value === "true" })}><option value="">모름</option><option value="true">했어요</option><option value="false">안 했어요</option></select></Field>
          <Field label="미완료 이유"><input className={inputCls} value={ef.incomplete_reason ?? ""} onChange={(e) => setEf({ ...ef, incomplete_reason: e.target.value || null })} /></Field>
          <Field label="메모(부모만 봐요)"><textarea rows={2} className={inputCls} value={ef.memo ?? ""} onChange={(e) => setEf({ ...ef, memo: e.target.value || null })} /></Field>
          <div className="flex gap-2"><Btn onClick={async () => { await api("ef.save", { row: ef }); say("기록했어요"); setEf(null); load(); }}>저장</Btn><Btn kind="sub" onClick={() => setEf(null)}>닫기</Btn></div>
        </div></div>
      )}
    </>
  );
}

// 시윤랩 완료 보상 이용권: 부모가 최종 승인해야 발급, 아이가 쓰겠다고 하면 승인해야 사용 완료(코인과 무관)
function CouponBox({ c, api, say, reload }: { c: Any; api: P["api"]; say: P["say"]; reload: () => void }) {
  const [note, setNote] = useState<Record<string, string>>({});
  const req = (c.coupons ?? []).filter((x: Any) => x.status === "requested");
  if (!c.waiting?.length && !req.length) return null;
  const run = async (f: () => Promise<Any>, m: string) => { try { await f(); say(m); reload(); } catch (e) { say((e as Error).message); } };
  return (
    <>
      {c.waiting?.length > 0 && <><H>시윤랩 완료 보상 <span className="text-base font-medium text-slate-400">발급해야 시윤이에게 이용권이 생겨요 · 코인과 상관없어요</span></H>
        {c.waiting.map((p: Any) => <Card key={p.id} className="mb-2 bg-violet-50 ring-violet-200">
          <div className="flex flex-wrap items-center gap-2"><span className="min-w-0 flex-1"><b>🧪 「{p.title}」 완료</b>{p.completed_at && <span className="ml-2 text-sm text-slate-500">{fmtDate(String(p.completed_at).slice(0, 10))}</span>}<span className="block text-sm text-slate-600">🎟️ {c.name}</span></span></div>
          <div className="mt-2 flex flex-wrap gap-2"><input className={`${inputCls} min-w-0 flex-1 py-2 text-base`} value={note[p.id] ?? ""} onChange={(e) => setNote({ ...note, [p.id]: e.target.value })} placeholder="시윤이에게 한마디 (선택)" /><Btn onClick={() => run(() => api("coupon.issue", { project_id: p.id, note: note[p.id] || null }), "이용권을 발급했어요")}>이용권 발급</Btn></div>
        </Card>)}</>}
      {req.length > 0 && <><H>이용권 사용 신청</H>{req.map((x: Any) => <Card key={x.id} className="mb-2 flex flex-wrap items-center gap-2"><span className="min-w-0 flex-1"><b>🎟️ {x.name}</b><span className="ml-2 text-sm text-slate-500">{x.ref_title ? `「${x.ref_title}」 · ` : ""}{fmtDate(String(x.requested_at).slice(0, 10))} 신청</span></span><Btn onClick={() => run(() => api("coupon.decide", { id: x.id, action: "approve" }), "사용 승인했어요")}>승인</Btn><Btn kind="sub" onClick={() => run(() => api("coupon.decide", { id: x.id, action: "later" }), "다음에 쓰도록 돌려놨어요")}>다음에</Btn></Card>)}</>}
    </>
  );
}
