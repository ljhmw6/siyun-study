"use client";
import { answerText } from "./content";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, inputCls, Pill } from "../ui";
import { CAUSE_LABEL, POLISH_REASONS, SUBJECT_LABEL, wrongAnswers } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

// 오답 관리: 앞으로 쓰는 것만(진행 중 오답 확인·시윤이에게 한마디·해결 처리, 맞았지만 보완 확인).
// 원인 직접 고르기·재도전 지정·유사 문제(AI)·상태 이력·예전 과목 필터는 12/18 지향 요청으로 숨김.
const STAGE: Record<string, string> = { grading: "채점 대기", wrong_confirmed: "오답", retry_waiting: "다시 푸는 중", retry_submitted: "다시 낸 답 채점 대기", remedial_needed: "보충 필요", resolved: "해결", reviewing: "해결", retained: "해결" };
const isDone = (s: string) => s === "resolved" || s === "reviewing" || s === "retained";
// 12/21 개편으로 숨긴 과목(예전 사회·사회·예전 어휘·영작)의 오답·보완은 보여 주지 않는다
const OLD = new Set(["social", "society", "vocab", "writing"]);

export function WrongMgr({ api, say }: P) {
  const [list, setList] = useState<Any[] | null>(null);
  const [aiFb, setAiFb] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [subject, setSubject] = useState("");
  const load = useCallback(async () => {
    const ws: Any[] = ((await api("wrong.list", {})) as Any[]).filter((w) => !OLD.has(w.subject));
    // 시윤이가 낸 답은 작은 함수에서 따로 가져와 붙인다(못 가져와도 목록은 보여 준다)
    const qids = [...new Set(ws.flatMap((w) => [w.question_id, w.retry_question_id].filter(Boolean)))] as string[];
    const ans = await wrongAnswers(qids).catch(() => [] as Any[]);
    setList(ws.map((w) => ({ ...w, answers: ans.filter((a) => a.question_id === w.question_id || a.question_id === w.retry_question_id) })));
    // 사진·서술형 채점 보조의 문제별 한마디 → 피드백 칸 미리 채우기
    const [photo, essay]: Any[][] = await Promise.all(["photo_assist", "essay_assist"].map((feature) => api("ai.outputs", { feature }).catch(() => [])));
    const byQ: Record<string, string> = {}, m: Record<string, string> = {};
    for (const o of [...photo, ...essay]) {
      if (o.status === "rejected") continue;
      for (const it of (o.edited_output ?? o.output)?.items ?? []) if (it?.question_id && it.feedback && it.suggest_correct !== true && !byQ[it.question_id]) byQ[it.question_id] = String(it.feedback);
    }
    for (const w of ws) if (byQ[w.question_id]) m[w.id] = byQ[w.question_id];
    setAiFb(m);
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const open = (list ?? []).filter((w) => !isDone(w.status)), closed = (list ?? []).filter((w) => isDone(w.status));
  const base = done ? closed : open;
  const subs = [...new Set(base.map((w) => w.subject))];
  const shown = base.filter((w) => !subject || w.subject === subject);
  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-slate-900">오답 관리</h1>
      <div className="my-3 flex flex-wrap gap-2">
        {([[false, `진행 중 ${open.length}`], [true, `해결됨 ${closed.length}`]] as const).map(([v, l]) => <button key={String(v)} onClick={() => { setDone(v); setSubject(""); }} className={`min-h-10 rounded-full px-4 font-semibold ${done === v ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}>{l}</button>)}
        {subs.length > 1 && <select className={inputCls + " max-w-36"} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">모든 과목</option>{subs.map((k) => <option key={k} value={k}>{SUBJECT_LABEL[k] ?? k}</option>)}</select>}
      </div>
      {!done && <PolishMgr api={api} say={say} />}
      {shown.map((w) => <One key={w.id} w={w} aiFb={aiFb[w.id] ?? ""} api={api} say={say} reload={load} />)}
      {list && !shown.length && <Card>{done ? "해결된 오답이 없어요." : "지금 남은 오답이 없어요."}</Card>}
    </>
  );
}

function One({ w, aiFb, api, say, reload }: P & { w: Any; aiFb: string; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [fbEdit, setFb] = useState<string | null>(null);
  const fb = fbEdit ?? aiFb;
  const child = w.causes.filter((c: Any) => c.by === "child").pop();
  const q = w.questions;
  const key = (Array.isArray(q?.question_keys) ? q.question_keys[0] : q?.question_keys)?.answer;
  const choices = q?.choices?.options ?? q?.choices ?? null;
  const mine = (w.answers ?? []).filter((a: Any) => a.question_id === w.question_id);
  const first = mine.find((a: Any) => a.kind === "first") ?? mine[0];
  const done = isDone(w.status);
  return (
    <Card className="mb-2">
      <button className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left" onClick={() => setOpen(!open)}>
        <Pill tone={w.status === "remedial_needed" ? "rose" : done ? "green" : "indigo"}>{STAGE[w.status] ?? w.status}</Pill><Pill>{SUBJECT_LABEL[w.subject] ?? w.subject}</Pill>
        <span className="order-last line-clamp-2 basis-full sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0 sm:truncate">{q?.prompt ?? `${q?.page ?? ""}쪽 ${q?.number ?? ""}번`}</span>
        {child && <span className="ml-auto text-sm text-slate-500 sm:ml-0">시윤: {CAUSE_LABEL[child.cause]}</span>}
      </button>
      {first && <p className={`mt-2 text-sm ${open ? "" : "line-clamp-3"}`}><span className="text-slate-500">시윤이 답</span> <b className="text-rose-600">{childAnswerText(first.answer, key, choices, first.mode)}</b>{key && <><span className="mx-1.5 text-slate-300">→</span><span className="text-slate-500">정답</span> <b className="text-emerald-700">{answerText(key, choices)}</b></>}</p>}
      {open && (
        <div className="mt-3 border-t pt-3">
          <p className="font-semibold">{q?.prompt}</p>
          {Array.isArray(choices) && choices.length > 0 && <ol className="mt-1 text-sm text-slate-600">{choices.map((c: Any, i: number) => <li key={i}>{"①②③④⑤⑥⑦⑧"[i] ?? i + 1} {String(c)}</li>)}</ol>}
          {(w.answers ?? []).length > 1 && <div className="mt-2 rounded-xl bg-slate-50 p-2 text-sm"><p className="mb-1 font-semibold text-slate-600">시윤이가 낸 답</p>{w.answers.map((a: Any, i: number) => <p key={i}><span className="text-slate-500">{a.at ? new Date(a.at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : ""} · {a.question_id === w.question_id ? KIND[a.kind] ?? a.kind : "유사 문제"}</span> <b className={a.correct ? "text-emerald-700" : a.correct === false ? "text-rose-600" : "text-slate-700"}>{a.question_id === w.question_id ? childAnswerText(a.answer, key, choices, a.mode) : childAnswerText(a.answer, null, null, a.mode)}</b> {a.correct ? "⭕" : a.correct === false ? "❌" : "(채점 전)"}</p>)}</div>}
          {child?.memo && <p className="mt-2 text-sm text-slate-600">시윤 메모: {child.memo}</p>}
          {w.status === "retry_submitted" && <p className="mt-2 text-sm text-indigo-700">다시 낸 답은 채점 탭에서 확인해요.</p>}
          <div className="mt-3 flex gap-2"><input className={inputCls} placeholder="시윤이에게 한마디" value={fb} onChange={(e) => setFb(e.target.value)} /><Btn kind="sub" disabled={!fb} onClick={async () => { await api("wrong.feedback", { wrong_id: w.id, body: fb }); setFb(""); say("보냈어요"); reload(); }}>보내기</Btn></div>
          {aiFb && fb === aiFb && <p className="mt-0.5 text-xs text-indigo-600">🤖 AI 제안으로 미리 채웠어요. 고치거나 지워도 돼요.</p>}
          {!done && <div className="mt-3"><Btn kind="sub" onClick={async () => { await api("wrong.set_status", { wrong_id: w.id, status: "resolved" }); say("해결로 표시했어요"); reload(); }}>해결로 표시</Btn></div>}
        </div>
      )}
    </Card>
  );
}

// 맞았지만 보완: 시윤이가 보완해서 낸 것 확인
function PolishMgr({ api, say }: P) {
  const [list, setList] = useState<Any[]>([]);
  const [fb, setFb] = useState<Record<string, string>>({});
  const load = useCallback(() => api("polish.list", {}).then((l: Any[]) => setList(l.filter((p) => !OLD.has(p.subject)))), [api]);
  useEffect(() => { load(); }, [load]);
  if (!list.length) return null;
  const sub = list.filter((p) => p.status === "submitted"), open = list.filter((p) => p.status === "open");
  return (
    <div className="mb-4">
      <h2 className="mb-2 text-lg font-bold">맞았지만 보완 {sub.length > 0 && <span className="text-sm font-medium text-slate-500">확인할 것 {sub.length}</span>}</h2>
      {sub.map((p) => (
        <Card key={p.id} className="mb-2">
          <p className="font-semibold">{SUBJECT_LABEL[p.subject] ?? ""} · {p.question?.image_url ? "" : p.question?.prompt}</p>
          {p.question?.image_url && <img src={p.question.image_url} alt="문제" className="mt-1 w-full max-w-xl rounded-lg ring-1 ring-slate-200" />}
          <p className="mt-1 text-sm text-slate-500">보완할 점: {(p.reasons ?? []).map((r: string) => POLISH_REASONS.find((x) => x[0] === r)?.[1] ?? r).join(", ")}</p>
          <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-2">{p.child_text}</p>
          <input className={inputCls + " mt-2"} placeholder="시윤이에게 한마디(선택)" value={fb[p.id] ?? ""} onChange={(e) => setFb({ ...fb, [p.id]: e.target.value })} />
          <div className="mt-2 flex gap-2"><Btn onClick={async () => { await api("polish.done", { id: p.id, feedback: fb[p.id] || undefined }); say("보완 확인했어요"); load(); }}>충분해요</Btn><Btn kind="sub" onClick={async () => { await api("polish.done", { id: p.id, again: true, feedback: fb[p.id] || undefined }); say("다시 보완하도록 돌려보냈어요"); load(); }}>한 번 더</Btn></div>
        </Card>
      ))}
      {open.length > 0 && <p className="text-sm text-slate-500">시윤이가 채우는 중: {open.map((p) => `${SUBJECT_LABEL[p.subject] ?? ""} ${p.question?.number ? p.question.number + "번" : ""}`).join(", ")}</p>}
    </div>
  );
}

const KIND: Record<string, string> = { first: "처음 풀이", retry: "재도전", remedial: "보충", review: "복습" };
// 시윤이가 낸 답을 사람이 읽는 글로: 고르기는 번호+보기, 분류는 틀린 것만, 단계는 / 로 잇기
function childAnswerText(a: Any, key: Any, choices: Any[] | null, mode?: string): string {
  if (a == null || a === "") return mode === "paper" ? "(풀이 사진)" : "(답 없음)";
  const circ = (i: number) => "①②③④⑤⑥⑦⑧"[i] ?? String(i + 1);
  const pick = (i: Any) => `${circ(Number(i))} ${choices?.[Number(i)] ?? ""}`.trim();
  if (key?.correct !== undefined || (choices && (typeof a === "number" || (Array.isArray(a) && a.every((x) => typeof x === "number"))))) return (Array.isArray(a) ? a : [a]).map(pick).join(", ");
  if (key?.map && typeof a === "object" && !Array.isArray(a)) {
    const m = key.map as Record<string, string>;
    const bad = Object.keys(m).filter((k) => a[k] !== m[k]);
    return bad.length ? bad.map((k) => `${k} → ${a[k] ?? "(안 고름)"} (정답 ${m[k]})`).join(" · ") : Object.entries(a).map(([k, v]) => `${k} → ${v}`).join(" · ");
  }
  if (Array.isArray(a)) return a.map((x) => String(x ?? "")).join(" / ");
  if (typeof a === "object") return Object.entries(a).map(([k, v]) => `${k} → ${v}`).join(" · ");
  return String(a);
}
