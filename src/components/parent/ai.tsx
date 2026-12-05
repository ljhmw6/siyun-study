"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, inputCls, Pill } from "../ui";
import { Crud } from "../crud";
import { AiBox } from "./grading";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const NAME: Record<string, string> = { photo_assist: "사진 채점 보조", essay_assist: "서술형 채점 보조", similar_gen: "유사 문제", weekly_report: "주간 보고서" };

export function AiPanel({ api, say }: P) {
  const [reqs, setReqs] = useState<Any[]>([]);
  const [outs, setOuts] = useState<Any[]>([]);
  const monday = () => { const d = new Date(Date.now() + 9 * 3600e3); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const [week, setWeek] = useState(monday());
  const load = useCallback(async () => { setReqs(await api("ai.requests", {})); setOuts(await api("ai.outputs", {})); }, [api]);
  useEffect(() => { load(); }, [load]);
  const pending = reqs.filter((r) => r.status === "pending");
  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-slate-900">AI 도움</h1>
      <Card className="mt-2 text-slate-700">AI는 4가지(사진 채점 보조, 서술형 채점 보조, 유사 문제, 주간 보고서)에만 써요. 버튼을 누르면 요청이 쌓이고, Claude Code에서 "AI 요청 처리해줘"라고 하면 처리해서 결과가 여기에 나타나요. 결과는 확인하기 전에는 반영되지 않아요.</Card>
      <H>주간 보고서 요청</H>
      <div className="flex gap-2"><input type="date" className={inputCls + " max-w-xs"} value={week} onChange={(e) => setWeek(e.target.value)} /><Btn onClick={async () => { await api("ai.request", { feature: "weekly_report", target: { week_start: week } }); say("요청을 올렸어요"); load(); }}>이 주 보고서 요청</Btn></div>
      <H>대기 중인 요청 ({pending.length})</H>
      {pending.map((r) => <Card key={r.id} className="mb-1 flex items-center gap-2"><span className="flex-1">{NAME[r.feature]} <span className="text-sm text-slate-500">{r.created_at.slice(0, 16).replace("T", " ")}</span></span><Btn kind="ghost" onClick={async () => { await api("ai.cancel", { id: r.id }); load(); }}>취소</Btn></Card>)}
      <H>결과</H>
      {outs.map((o) => <div key={o.id}><p className="mt-2 text-sm font-semibold text-slate-600">{NAME[o.feature]} · {o.created_at.slice(0, 10)}</p><AiBox o={o} api={api} say={say} reload={load} /></div>)}
      {!outs.length && <Card>아직 결과가 없어요.</Card>}
      <H>기능 설정</H>
      <Crud api={api} table="ai_features" title="AI 기능" keyField="code" order="code" cols={[{ k: "code", label: "코드" }, { k: "label", label: "이름" }, { k: "model", label: "처리 모델" }, { k: "enabled", label: "사용", type: "bool" }]} />
      <Pill>처리 모델 표시는 기록용이에요</Pill>
    </>
  );
}
