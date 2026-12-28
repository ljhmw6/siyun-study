"use client";
// 부모 화면: 일정·진도 > 수학 맨 위. 승인 전(초안) 수학 문제를 단원별로 보고 승인한다.
// 문제 그림·정답·정답지 풀이 그림·대표 개념 그림·보충 설명(concept_note)을 그대로 보여 준다.
// 목록은 작은 mathrev 함수(전부 받음), 승인은 기존 questions.review(ids, status).
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Pill } from "../ui";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void; units: Any[]; onChange?: () => void };

const ROLE: Record<string, string> = { rep: "대표 개념", master: "MATH MASTER" };

export function MathReview({ api, say, units, onChange }: P) {
  const [list, setList] = useState<Any[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => setList(await api("mathrev.list", { review_status: "draft", subject: "math" })), [api]);
  useEffect(() => { load(); }, [load]);
  if (!list || !list.length) return null;

  const uById = new Map<string, Any>(units.map((u) => [u.id, u]));
  const groups = new Map<string, Any[]>();
  for (const q of list) { const k = q.unit_id ?? "none"; if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(q); }
  const order = [...groups.keys()].sort((a, b) => String(uById.get(a)?.code ?? "~").localeCompare(String(uById.get(b)?.code ?? "~")));

  const approve = async (ids: string[], msg: string) => {
    setBusy(true);
    try { await api("questions.review", { ids, status: "approved" }); say(msg); await load(); onChange?.(); } finally { setBusy(false); }
  };

  return (
    <Card className="mb-4 bg-amber-50 ring-amber-200">
      <p className="font-semibold text-amber-900">✋ 승인 기다리는 수학 문제 {list.length}개</p>
      <p className="mt-1 text-sm text-amber-800">단원을 눌러 문제 그림·정답·풀이 그림을 확인하고 승인해 주세요. 승인한 문제만 일정에 들어가요.</p>
      <div className="mt-3 grid gap-2">
        {order.map((uid) => {
          const qs = groups.get(uid)!.slice().sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
          const u = uById.get(uid);
          const reps = qs.filter((q) => q.data?.mrole === "rep").length;
          const isOpen = open === uid;
          return (
            <div key={uid} className="rounded-2xl bg-white p-3 ring-1 ring-amber-200">
              <button className="flex w-full flex-wrap items-center gap-2 text-left" onClick={() => setOpen(isOpen ? null : uid)}>
                <span className="font-bold">{u ? `${u.code} ${u.title}` : "단원 없음"}</span>
                <Pill tone="amber">{qs.length}문제</Pill>
                {reps > 0 && <span className="text-sm text-slate-500">마스터 {qs.length - reps} · 대표 {reps}</span>}
                <span className="ml-auto text-sm text-indigo-600">{isOpen ? "접기 ▲" : "보기 ▼"}</span>
              </button>
              {isOpen && (
                <div className="mt-3 grid gap-3">
                  {qs.map((q) => <MathQ key={q.id} q={q} busy={busy} onApprove={() => approve([q.id], "승인했어요")} />)}
                  <Btn disabled={busy} onClick={() => { if (confirm(`${u?.code ?? ""} 문제 ${qs.length}개를 모두 승인할까요?`)) approve(qs.map((q) => q.id), `${qs.length}문제를 승인했어요`); }}>이 단원 {qs.length}문제 모두 승인</Btn>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function MathQ({ q, busy, onApprove }: { q: Any; busy: boolean; onApprove: () => void }) {
  const [sol, setSol] = useState(false);
  const [con, setCon] = useState(false);
  const k = Array.isArray(q.question_keys) ? q.question_keys[0] : q.question_keys;
  const d = q.data ?? {};
  const accept: string[] = k?.answer?.accept ?? [];
  return (
    <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Pill tone={d.mrole === "rep" ? "indigo" : "sky"}>{ROLE[d.mrole] ?? "문제"}</Pill>
        <span className="font-semibold">{q.page}쪽 {q.number}{/^\d+$/.test(String(q.number ?? "")) ? "번" : ""}</span>
        {d.day && <span className="text-slate-500">{d.day}일째</span>}
        {d.essay && <Pill tone="amber">서술형</Pill>}
      </div>
      {d.image && <img src={d.image} alt="" className="mt-2 w-full rounded-lg bg-white" loading="lazy" />}
      <p className="mt-2 font-semibold text-emerald-700">정답: {accept.join(" / ") || "(없음)"}</p>
      {d.concept_note && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-indigo-50 p-2 text-sm text-indigo-900">💡 보충 설명{"\n"}{d.concept_note}</p>}
      {Array.isArray(d.concepts) && d.mrole !== "rep" && d.concepts.length > 0 && <p className="mt-1 text-sm text-slate-500">틀리면 다시 볼 개념: {d.concepts.map((c: Any) => c.label).join(", ")}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {k?.answer?.image && <Btn size="sm" kind="sub" onClick={() => setSol(!sol)}>{sol ? "풀이 그림 닫기" : "정답·풀이 그림"}</Btn>}
        {(d.concept_image || (d.concepts?.length ?? 0) > 0) && <Btn size="sm" kind="sub" onClick={() => setCon(!con)}>{con ? "개념 그림 닫기" : "개념 그림"}</Btn>}
        <Btn size="sm" disabled={busy} onClick={onApprove}>승인</Btn>
      </div>
      {sol && k?.answer?.image && <img src={k.answer.image} alt="" className="mt-2 w-full rounded-lg bg-white" loading="lazy" />}
      {con && (d.concept_image ? [d.concept_image] : (d.concepts ?? []).map((c: Any) => c.src)).map((src: string) => <img key={src} src={src} alt="" className="mt-2 w-full rounded-lg bg-white" loading="lazy" />)}
    </div>
  );
}
