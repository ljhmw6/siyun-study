"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Pill, Segmented, Loading } from "../ui";
import { CAUSE_LABEL, STATUS_LABEL, SUBJECT_LABEL } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const DOM: Record<string, string> = { initiation: "시작하기", planning: "계획·순서", focus: "집중 유지", persistence: "과제 지속", completion: "마무리", self_check: "자기 점검", error_fix: "오류 수정", independence: "독립 수행" };

export function Insight({ api }: P) {
  const [sub, setSub] = useState("stats");
  const [s, setS] = useState<Any>(null), [c, setC] = useState<Any>(null), [r, setR] = useState<Any>(null), [ef, setEf] = useState<Any[]>([]), [pr, setPr] = useState<Any[]>([]);
  const load = useCallback(async () => { setS(await api("stats")); setC(await api("compare")); setR(await api("reflect.view")); setEf(await api("ef.list")); setPr(await api("crud.list", { table: "reflection_prompts" })); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!s) return <Loading />;
  const bar = (v: number | null) => <div className="h-3 w-40 rounded bg-slate-200"><div className="h-3 rounded bg-indigo-500" style={{ width: `${v ?? 0}%` }} /></div>;
  return (
    <>
      <Segmented items={[["stats", "학습·오답 통계"], ["ef", "실행기능"], ["meta", "성찰·자기평가 비교"]] as [string, string][]} active={sub} onChange={setSub} />
      <p className="mb-2 text-sm text-slate-500">{s.from} ~ {s.to} · 시윤이의 능력을 점수로 매기는 용도가 아니라 지켜보는 용도예요.</p>
      {sub === "stats" && (<>
        <H>과목별</H>
        <Card><table className="w-full text-left"><thead><tr className="text-slate-500"><th>과목</th><th>일정 완료</th><th>푼 문제</th><th>처음 정답률</th></tr></thead><tbody>{s.perSubject.map((p: Any) => <tr key={p.subject} className="border-t"><td className="py-2 font-semibold">{p.name}</td><td>{p.done}/{p.planned} {p.completion != null && `(${p.completion}%)`}</td><td>{p.answered}</td><td className="flex items-center gap-2 py-2">{p.accuracy != null ? <>{bar(p.accuracy)}{p.accuracy}%</> : "-"}</td></tr>)}</tbody></table><p className="mt-2 text-sm text-slate-500">영어는 성취도 통계에서 빼고 아래에 했는지만 보여요.</p></Card>
        <H>생활·영어</H>
        <Card>루틴 완료율 {s.routine.rate ?? "-"}% ({s.routine.done}/{s.routine.total}) · 영어 실행 {s.english.done}/{s.english.total}회 · 모은 코인 {s.xp}</Card>
        <H>기초연산</H>
        <Card>{s.arith.length ? s.arith.map((a: Any, i: number) => <p key={i}>{a.date} · {a.levelName} · {a.first_try_correct}/{a.total} 한 번에 정답{a.seconds ? ` · ${Math.round(a.seconds / 60)}분` : ""}</p>) : "아직 기록이 없어요"}</Card>
        <H>오답</H>
        <Card><div className="flex flex-wrap gap-2">{Object.entries(s.wrongStatus).map(([k, v]) => <Pill key={k}>{STATUS_LABEL[k]} {String(v)}</Pill>)}</div>
          {Object.entries(s.causeDist).map(([by, d]: Any) => <p key={by} className="mt-2"><b>{{ child: "시윤이 생각", parent: "부모 판단", ai: "AI 제안" }[by as string]}:</b> {Object.entries(d).map(([k, v]) => `${CAUSE_LABEL[k]} ${v}`).join(", ")}</p>)}</Card>
      </>)}
      {sub === "ef" && (<>
        <H>영역별 평균 수행 수준 (1이 가장 스스로 한 것, 6은 미완료)</H>
        <Card>{Object.entries(s.ef).length ? Object.entries(s.ef).map(([k, v]: Any) => <p key={k}>{DOM[k]}: {v.avg?.toFixed(1)} ({v.n}회 관찰)</p>) : "관찰 기록이 아직 없어요. 오늘 탭 아래에서 기록해요."}</Card>
        <H>최근 기록</H>
        {ef.slice(-30).reverse().map((e) => <Card key={e.id} className="mb-1 text-base">{e.date} · {DOM[e.domain]} · 수준 {e.level ?? "-"} {e.delay_min != null && `· 지연 ${e.delay_min}분`} {e.prompts != null && `· 재촉 ${e.prompts}번`} {e.intervention && `· 개입 ${e.intervention}`} {e.memo && <span className="text-slate-500">· {e.memo}</span>}</Card>)}
      </>)}
      {sub === "meta" && c && r && (<>
        <H>학습 후 자기평가 vs 실제 정답률</H>
        <Card>{c.selfVsActual.length ? c.selfVsActual.map((x: Any, i: number) => <div key={i} className="mb-2 border-b pb-2 last:border-0"><b>{x.date} · {SUBJECT_LABEL[x.subject] ?? x.subject ?? ""}</b> → 실제 처음 정답률 <b>{x.actual_accuracy ?? "-"}%</b><QA answers={x.self} prompts={pr} /></div>) : "비교할 기록이 아직 없어요"}</Card>
        <H>오답 원인: 시윤이 vs 부모 {c.causeAgreement != null && <Pill>일치 {c.causeAgreement}%</Pill>}</H>
        <Card>{c.causePairs.length ? c.causePairs.map((p: Any) => <p key={p.wrong_item_id}>시윤 {CAUSE_LABEL[p.child]} · 부모 {CAUSE_LABEL[p.parent]} {p.ai && `· AI ${CAUSE_LABEL[p.ai]}`} {p.match ? "✓" : "다름"}</p>) : "둘 다 기록한 오답이 아직 없어요"}</Card>
        <H>시윤이의 성찰 (원문)</H>
        {r.reflections.slice().reverse().map((x: Any) => <Card key={x.id} className="mb-2"><p className="font-semibold">{x.period === "weekly" ? "주간" : "월간"} {x.period_start}</p><QA answers={x.answers} prompts={pr} /></Card>)}
        <H>학습 전후 점검</H>
        {r.checkins.slice(-20).reverse().map((x: Any) => <Card key={x.id} className="mb-1 text-base"><b>{x.created_at.slice(0, 10)} {{ before: "시작 전", during: "중간", after: "끝난 뒤" }[x.phase as string]}{x.subject ? ` · ${SUBJECT_LABEL[x.subject] ?? x.subject}` : ""}</b><QA answers={x.answers} prompts={pr} /></Card>)}
        <H>고쳐 쓴 기록 (이전 글)</H>
        {r.revisions.length ? r.revisions.slice(0, 10).map((x: Any) => <Card key={x.id} className="mb-1 text-sm text-slate-600">{x.revised_at.slice(0, 16).replace("T", " ")}<QA answers={x.previous} prompts={pr} /></Card>) : <Card>고친 기록이 없어요</Card>}
        <H>마음 기록</H>
        <Card>{r.mood.length ? r.mood.map((m: Any, i: number) => <p key={i}>{m.date} {m.moment === "before_study" ? "공부 전" : "하루 끝"} · {m.mood ? ["😢", "🙁", "😐", "🙂", "😄"][m.mood - 1] : ""} {m.energy ? `공부 마음 ${m.energy}/5` : ""} {m.note && `· ${m.note}`}</p>) : "기록 없음"}</Card>
      </>)}
    </>
  );
}

// 질문 코드 → 질문 글, 숫자 답 → 고른 말로 바꿔서 보여 준다
function QA({ answers, prompts }: { answers: Any; prompts: Any[] }) {
  if (!answers || typeof answers !== "object") return <p className="text-slate-700">{answers == null ? "" : String(answers)}</p>;
  const rows = Object.entries(answers).filter(([, v]) => v !== null && v !== undefined && v !== "");
  if (!rows.length) return null;
  return (
    <ul className="mt-1 space-y-0.5 text-slate-700">{rows.map(([k, v]) => {
      const p = prompts.find((x) => x.code === k);
      const val = typeof v === "number" && p?.options?.labels?.[v - 1] ? `${p.options.labels[v - 1]} (${v}/${p.options.max ?? p.options.labels.length})` : typeof v === "object" ? Object.values(v as Any).join(", ") : String(v);
      return <li key={k}>· {p?.text ?? k} <b className="text-slate-900">{val}</b></li>;
    })}</ul>
  );
}
