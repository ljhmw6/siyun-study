"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, inputCls } from "../ui";
import { AiBox } from "./grading";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const NAME: Record<string, string> = { photo_assist: "사진 채점 보조", essay_assist: "서술형 채점 보조", similar_gen: "유사 문제", weekly_report: "주간 보고서", monthly_report: "월간 보고서", flag_reply: "이상한 문제 답장" };

export function AiPanel({ api, say }: P) {
  const [reqs, setReqs] = useState<Any[]>([]);
  const [outs, setOuts] = useState<Any[]>([]);
  const monday = () => { const d = new Date(Date.now() + 9 * 3600e3); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const [week, setWeek] = useState(monday());
  const [month, setMonth] = useState(() => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 7));
  const load = useCallback(async () => { setReqs(await api("ai.requests", {})); setOuts(await api("ai.outputs", {})); }, [api]);
  useEffect(() => { load(); }, [load]);
  const pending = reqs.filter((r) => r.status === "pending");
  const [showDone, setShowDone] = useState(false);
  const todo = outs.filter((o) => o.status === "pending"), done = outs.filter((o) => o.status !== "pending");
  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-slate-900">AI 도움</h1>
      <Card className="mt-2 text-slate-700">AI는 사진 채점 보조, 서술형 채점 보조, 유사 문제, 주간·월간 보고서에만 써요. 버튼을 누르면 요청이 쌓이고, Claude Code에서 "AI 요청 처리해줘"라고 하면 처리해서 결과가 여기에 나타나요. 결과는 확인하기 전에는 반영되지 않아요.</Card>
      <H>주간 보고서 요청</H>
      <div className="flex flex-col gap-2 sm:flex-row"><input type="date" className={inputCls + " sm:max-w-xs"} value={week} onChange={(e) => setWeek(e.target.value)} /><Btn onClick={async () => { await api("ai.request", { feature: "weekly_report", target: { week_start: week } }); say("요청을 올렸어요"); load(); }} className="whitespace-nowrap">이 주 보고서 요청</Btn></div>
      <H>월간 보고서 요청</H>
      <p className="mb-1 text-sm text-slate-500">그 달 4~5주를 묶어 추세를 봐요. 승인한 주간 보고서도 함께 참고해요. 달이 끝난 뒤 요청하는 게 좋아요.</p>
      <div className="flex flex-col gap-2 sm:flex-row"><input type="month" className={inputCls + " sm:max-w-xs"} value={month} onChange={(e) => setMonth(e.target.value)} /><Btn onClick={async () => { await api("ai.request", { feature: "monthly_report", target: { month } }); say("요청을 올렸어요"); load(); }} className="whitespace-nowrap">이 달 보고서 요청</Btn></div>
      <H>대기 중인 요청 ({pending.length})</H>
      {pending.map((r) => <Card key={r.id} className="mb-1 flex items-center gap-2"><span className="min-w-0 flex-1">{NAME[r.feature]} <span className="text-sm text-slate-500">{r.created_at.slice(0, 16).replace("T", " ")}</span></span><Btn kind="ghost" onClick={async () => { await api("ai.cancel", { id: r.id }); load(); }}>취소</Btn></Card>)}
      <H>확인할 결과 ({todo.length})</H>
      {todo.map((o) => <div key={o.id}><p className="mt-2 text-sm font-semibold text-slate-600">{NAME[o.feature]} · {o.created_at.slice(0, 10)}</p><AiBox o={o} api={api} say={say} reload={load} /></div>)}
      {!todo.length && <Card>확인할 결과가 없어요.</Card>}
      {done.length > 0 && <div className="mt-4"><Btn kind="ghost" onClick={() => setShowDone(!showDone)}>{showDone ? "확인한 결과 숨기기" : `확인한 결과 최근 ${Math.min(10, done.length)}개 보기`}</Btn></div>}
      {showDone && done.slice(0, 10).map((o) => <div key={o.id}><p className="mt-2 text-sm font-semibold text-slate-600">{NAME[o.feature]} · {o.created_at.slice(0, 10)}</p><AiBox o={o} api={api} say={say} reload={load} /></div>)}
    </>
  );
}
