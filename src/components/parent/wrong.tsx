"use client";
import { answerText } from "./content";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, inputCls, Pill } from "../ui";
import { CAUSE_LABEL, POLISH_REASONS, STATUS_LABEL, SUBJECT_LABEL, wrongAnswers } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

export function WrongMgr({ api, say }: P) {
  const [list, setList] = useState<Any[] | null>(null);
  const [aiFb, setAiFb] = useState<Record<string, string>>({});
  const [f, setF] = useState({ status: "", subject: "" });
  const load = useCallback(async () => {
    const ws: Any[] = await api("wrong.list", { status: f.status || undefined, subject: f.subject || undefined });
    // 시윤이가 낸 답은 작은 함수에서 따로 가져와 붙인다(못 가져와도 목록은 보여 준다)
    const qids = [...new Set(ws.flatMap((w) => [w.question_id, w.retry_question_id].filter(Boolean)))] as string[];
    const ans = await wrongAnswers(qids).catch(() => [] as Any[]);
    setList(ws.map((w) => ({ ...w, answers: ans.filter((a) => a.question_id === w.question_id || a.question_id === w.retry_question_id) })));
    // 유사 문제 AI 제안에 담긴 '시윤이에게 해 줄 말' → 피드백 칸 미리 채우기용
    // + 사진·서술형 채점 보조의 문제별 한마디(같은 문제의 오답에 연결)
    const [sim, photo, essay]: Any[][] = await Promise.all(["similar_gen", "photo_assist", "essay_assist"].map((feature) => api("ai.outputs", { feature }).catch(() => [])));
    const m: Record<string, string> = {}, byQ: Record<string, string> = {};
    for (const o of sim) { const t = (o.edited_output ?? o.output)?.feedback; const id = o.target?.wrong_id; if (o.status !== "rejected" && id && t && !m[id]) m[id] = String(t); }
    for (const o of [...photo, ...essay]) {
      if (o.status === "rejected") continue;
      for (const it of (o.edited_output ?? o.output)?.items ?? []) if (it?.question_id && it.feedback && it.suggest_correct !== true && !byQ[it.question_id]) byQ[it.question_id] = String(it.feedback);
    }
    for (const w of ws) if (!m[w.id] && byQ[w.question_id]) m[w.id] = byQ[w.question_id];
    setAiFb(m);
  }, [api, f]);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-slate-900">오답 관리</h1>
      <div className="my-3 flex gap-2">
        <select className={inputCls + " max-w-48"} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">모든 상태</option>{Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select className={inputCls + " max-w-40"} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}><option value="">모든 과목</option>{["math", "science", "social", "society", "vocab", "writing", "grammar"].map((k) => <option key={k} value={k}>{SUBJECT_LABEL[k]}</option>)}</select>
      </div>
      <PolishMgr api={api} say={say} />
      {list?.map((w) => <One key={w.id} w={w} aiFb={aiFb[w.id] ?? ""} api={api} say={say} reload={load} />)}
      {list && !list.length && <Card>해당하는 오답이 없어요.</Card>}
    </>
  );
}

function One({ w, aiFb, api, say, reload }: P & { w: Any; aiFb: string; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [fbEdit, setFb] = useState<string | null>(null);
  const fb = fbEdit ?? aiFb;
  const cause = (by: string) => w.causes.filter((c: Any) => c.by === by).pop();
  const q = w.questions;
  const sims = useSims(api, open, w.question_id);
  const key = (Array.isArray(q?.question_keys) ? q.question_keys[0] : q?.question_keys)?.answer;
  const choices = q?.choices?.options ?? q?.choices ?? null;
  const mine = (w.answers ?? []).filter((a: Any) => a.question_id === w.question_id);
  const first = mine.find((a: Any) => a.kind === "first") ?? mine[0];
  return (
    <Card className="mb-2">
      <button className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left" onClick={() => setOpen(!open)}>
        <Pill tone={w.status === "remedial_needed" ? "rose" : w.status === "retained" ? "green" : "indigo"}>{STATUS_LABEL[w.status]}</Pill><Pill>{SUBJECT_LABEL[w.subject]}</Pill>
        <span className="order-last line-clamp-2 basis-full sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0 sm:truncate">{q?.prompt ?? `${q?.page ?? ""}쪽 ${q?.number ?? ""}번`}</span>
        <span className="ml-auto text-sm text-slate-500 sm:ml-0">시윤 {cause("child") ? CAUSE_LABEL[cause("child").cause] : "-"} / 부모 {cause("parent") ? CAUSE_LABEL[cause("parent").cause] : "-"}{cause("ai") ? ` / AI ${CAUSE_LABEL[cause("ai").cause]}` : ""}</span>
      </button>
      {first && <p className="mt-2 text-sm"><span className="text-slate-500">시윤이 답</span> <b className="text-rose-600">{childAnswerText(first.answer, key, choices, first.mode)}</b>{key && <><span className="mx-1.5 text-slate-300">→</span><span className="text-slate-500">정답</span> <b className="text-emerald-700">{answerText(key, choices)}</b></>}</p>}
      {open && (
        <div className="mt-3 border-t pt-3">
          <p className="font-semibold">{q?.prompt}</p>
          {Array.isArray(choices) && choices.length > 0 && <ol className="mt-1 text-sm text-slate-600">{choices.map((c: Any, i: number) => <li key={i}>{"①②③④⑤⑥⑦⑧"[i] ?? i + 1} {String(c)}</li>)}</ol>}
          {q?.question_keys && <p className="mt-1 text-sm text-emerald-700">정답: {answerText(key, choices)}</p>}
          {(w.answers ?? []).length > 0 && <div className="mt-2 rounded-xl bg-slate-50 p-2 text-sm"><p className="mb-1 font-semibold text-slate-600">시윤이가 낸 답</p>{w.answers.map((a: Any, i: number) => <p key={i}><span className="text-slate-500">{a.at ? new Date(a.at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : ""} · {a.question_id === w.question_id ? KIND[a.kind] ?? a.kind : "유사 문제"}</span> <b className={a.correct ? "text-emerald-700" : a.correct === false ? "text-rose-600" : "text-slate-700"}>{a.question_id === w.question_id ? childAnswerText(a.answer, key, choices, a.mode) : childAnswerText(a.answer, null, null, a.mode)}</b> {a.correct ? "⭕" : a.correct === false ? "❌" : "(채점 전)"}</p>)}</div>}
          <p className="mt-2 font-semibold">내 판단 (시윤이의 선택은 바꾸지 않아요)</p>
          <div className="flex flex-wrap gap-1">{Object.entries(CAUSE_LABEL).map(([k, l]) => <button key={k} onClick={async () => { await api("wrong.cause", { wrong_id: w.id, cause: k }); say("기록했어요"); reload(); }} className={`min-h-10 rounded-full px-3 ${cause("parent")?.cause === k ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{l}</button>)}</div>
          {cause("child")?.memo && <p className="mt-1 text-slate-600">시윤 메모: {cause("child").memo}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn kind="sub" onClick={async () => { await api("wrong.assign_retry", { wrong_id: w.id }); say("원래 문제로 재도전 지정"); reload(); }}>원래 문제로 재도전</Btn>
            <Btn kind="sub" onClick={async () => { await api("wrong.set_status", { wrong_id: w.id, status: "resolved" }); say("해결 확인, 3일 뒤 복습 예정"); reload(); }}>해결 확인</Btn>
            <Btn kind="ghost" onClick={async () => { await api("ai.request", { feature: "similar_gen", target: { wrong_id: w.id, n: 2 } }); say("유사 문제 요청을 올렸어요"); }}>유사 문제 요청(AI)</Btn>
          </div>
          {sims.length > 0 && <div className="mt-2"><p className="font-semibold">승인된 유사 문제로 재도전</p>{sims.map((s: Any) => <div key={s.id} className="mb-1 flex items-center gap-2"><span className="flex-1 truncate">{s.prompt}</span><Btn kind="sub" onClick={async () => { await api("wrong.assign_retry", { wrong_id: w.id, question_id: s.id }); say("유사 문제로 재도전 지정"); reload(); }}>지정</Btn></div>)}</div>}
          <div className="mt-3 flex gap-2"><input className={inputCls} placeholder="시윤이에게 보여줄 피드백" value={fb} onChange={(e) => setFb(e.target.value)} /><Btn kind="sub" disabled={!fb} onClick={async () => { await api("wrong.feedback", { wrong_id: w.id, body: fb }); setFb(""); say("저장했어요"); reload(); }}>보내기</Btn></div>
          {aiFb && fb === aiFb && <p className="mt-0.5 text-xs text-indigo-600">🤖 AI 제안으로 미리 채웠어요. 고치거나 지워도 돼요.</p>}
          <p className="mt-3 font-semibold">상태 변경 이력</p>
          {w.log.map((l: Any) => <p key={l.id} className="text-sm text-slate-600">{l.at.slice(0, 16).replace("T", " ")} · {l.actor === "child" ? "시윤" : l.actor === "parent" ? "부모" : "시스템"} · {l.from_status ? STATUS_LABEL[l.from_status] + " → " : ""}{STATUS_LABEL[l.to_status]} {l.note && `(${l.note})`}</p>)}
          {w.remediations.map((r: Any) => <p key={r.id} className="mt-1 text-sm">보충: {r.status === "done" ? "완료" : "진행"} {r.note}</p>)}
        </div>
      )}
    </Card>
  );
}

function useSims(api: P["api"], open: boolean, qid: string) {
  const [s, setS] = useState<Any[]>([]);
  useEffect(() => { if (open) api("crud.list", { table: "questions", eq: { similar_of: qid, review_status: "approved" } }).then(setS).catch(() => {}); }, [open, qid, api]);
  return s;
}

// 맞았지만 보완: 시윤이가 보완해서 낸 것 확인
function PolishMgr({ api, say }: P) {
  const [list, setList] = useState<Any[]>([]);
  const [fb, setFb] = useState<Record<string, string>>({});
  const load = useCallback(() => api("polish.list", {}).then(setList), [api]);
  useEffect(() => { load(); }, [load]);
  if (!list.length) return null;
  const sub = list.filter((p) => p.status === "submitted"), open = list.filter((p) => p.status === "open");
  return (
    <div className="mb-4">
      <h2 className="mb-2 text-lg font-bold">맞았지만 보완 <span className="text-sm font-medium text-slate-500">보완해서 낸 것 {sub.length} · 시윤이가 채우는 중 {open.length}</span></h2>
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
