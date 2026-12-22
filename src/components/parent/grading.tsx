"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, inputCls, Pill, Loading } from "../ui";
import { POLISH_REASONS, SUBJECT_LABEL } from "@/lib/api";
import { PolishMgr } from "./wrong";
import { ReportV2, ReportV3 } from "./report";
import { answerText } from "./content";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

export function Grading({ api, say }: P) {
  const [q, setQ] = useState<Any>(null);
  const [pend, setPend] = useState<Any[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    api("grading.queue").then(setQ).catch((e) => say(e.message));
    api("ai.requests", { status: "pending" }).then((r) => setPend(Array.isArray(r) ? r : [])).catch(() => setPend([]));
  }, [api, say]);
  useEffect(() => { load(); }, [load]);
  if (!q) return <Loading />;
  // 일괄 의견 요청 대상: 아직 AI 의견(반려 제외)도, 대기 중 요청도 없는 제출물
  const waiting = (a: Any) => pend.some((r) => (r.feature === "photo_assist" || r.feature === "essay_assist") && r.target?.attempt_id === a.id);
  const hasAi = (a: Any) => (a.ai ?? []).some((o: Any) => o.status !== "rejected");
  const todo = q.attempts.filter((a: Any) => !waiting(a) && !hasAi(a));
  const waitingN = q.attempts.filter(waiting).length;
  async function requestAll() {
    setBusy(true);
    let n = 0;
    try {
      for (const a of todo) { await aiRequest(api, a); n++; }
      say(`${n}건 의견 요청을 올렸어요. Claude Code가 처리하면 각 제출물에 나타나요`);
    } catch (e) { say(`${n}건 올리고 멈췄어요: ${(e as Error).message}`); }
    setBusy(false);
    load();
  }
  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-slate-900">채점</h1>
      {/* 12/19: 보완해서 낸 답도 채점 탭에서 바로 확인(오답 탭에만 있어 놓치던 것) */}
      <div className="mt-3"><PolishMgr api={api} say={say} onlySubmitted /></div>
      {q.attempts.length > 0 && (
        <Card className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            <Btn kind="sub" className="w-full sm:w-auto" disabled={busy || !todo.length} onClick={requestAll}>🤖 {busy ? "요청 올리는 중…" : todo.length ? `AI 의견 일괄 요청 (${todo.length}건)` : "AI 의견 일괄 요청"}</Btn>
            <span className="text-sm text-slate-500">{todo.length ? `아직 의견이 없는 제출물 ${todo.length}건을 한 번에 맡겨요.` : "모든 제출물에 의견이 있거나 요청돼 있어요."}{waitingN > 0 && ` 처리 기다리는 중 ${waitingN}건.`}</span>
          </div>
        </Card>
      )}
      {!q.attempts.length && <Card className="mt-3">채점할 제출물이 없어요.</Card>}
      {q.attempts.map((a: Any) => <Attempt key={a.id} a={a} photos={q.photos.filter((p: Any) => p.attempt_id === a.id)} api={api} say={say} reload={load} />)}
    </>
  );
}

// 수학 채점 때 고르는 틀린 원인(error_causes 값, 학습·오답 통계의 원인 분포에 부모 판단으로 쌓임)
const MATH_WRONG_CAUSE: [string, string][] = [["calculation", "계산 실수"], ["missed_condition", "조건 놓침·잘못 읽음"], ["concept", "개념·방법 몰라서"], ["strategy", "풀이 방법 못 찾음"]];

function Attempt({ a, photos, api, say, reload }: P & { a: Any; photos: Any[]; reload: () => void }) {
  const isPaperFirst = a.mode === "paper" && a.kind === "first";
  const [wrong, setWrong] = useState<{ page: string; number: string; note: string }[]>([]);
  const [sum, setSum] = useState({ total: "", correct: "", memo: "" });
  const [picked, setPicked] = useState<string[]>([]);
  const [more, setMore] = useState<Record<string, string[]>>({});
  // 수학 틀린 문제의 원인(부모 판단, 선택): 계산 실수·조건 놓침이 얼마나 되는지 통계로 본다(12/13)
  const [cause, setCause] = useState<Record<string, string>>({});
  const isMath = a.assignment?.subject === "math";
  // 문제마다 시윤이에게 보낼 말(AI 한마디로 미리 채움). 틀린 문제는 오답 카드, 맞은 문제는 '맞은 문제에 온 한마디'로 보냄
  const [qfb, setQfb] = useState<Record<string, string>>({});
  const aiPending = (a.ai ?? []).filter((o: Any) => o.status === "pending");
  const aiFor = (qid: string) => aiItemFor(a.ai ?? [], qid);
  const kindLabel = { first: "처음 풀이", retry: "재풀이", remedial: "보충 문제", review: "누적 복습" }[a.kind as string];
  return (
    <Card className="mt-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><b className="basis-full text-lg leading-snug sm:basis-auto">{a.assignment?.title ?? "재도전"}</b>{a.assignment && <Pill>{SUBJECT_LABEL[a.assignment.subject]}</Pill>}<Pill tone="indigo">{kindLabel}</Pill><Pill>{a.mode === "paper" ? "사진" : "온라인"}</Pill></div>
      <p className="text-sm text-slate-500">{a.submitted_at?.slice(0, 16).replace("T", " ")}{a.assignment?.pages && ` · ${a.assignment.pages}`}</p>
      {photos.some((p) => !p.question_id) && <div className="mt-2 flex flex-wrap gap-2">{photos.filter((p) => !p.question_id).map((p, i) => p.url && <a key={i} href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="풀이 사진" className="h-48 rounded-lg ring-1 ring-slate-300" /></a>)}</div>}
      {aiPending.map((o: Any) => <AiBox key={o.id} o={o} api={api} say={say} reload={reload} compact />)}
      {isPaperFirst && a.assignment?.questions?.some((qq: Any) => aiFor(qq.id)?.suggest_correct === false) && (
        <div className="mt-2"><Btn size="sm" kind="sub" onClick={() => { const ids = a.assignment.questions.filter((qq: Any) => aiFor(qq.id)?.suggest_correct === false).map((qq: Any) => qq.id); setPicked(ids); const m = { ...more }; ids.forEach((id: string) => delete m[id]); setMore(m); say(`AI가 틀림으로 본 ${ids.length}문제를 표시했어요. 확인하고 고쳐요`); }}>🤖 AI 제안대로 틀림 표시</Btn></div>
      )}
      {isPaperFirst ? (
        <div className="mt-3">
          {a.assignment?.questions?.length > 0 && <>
            <p className="mb-1 font-semibold">틀린 문제를 눌러요 (나머지는 맞음으로 기록돼요)</p>
            {a.assignment.questions.some((qq: Any) => (qq.prompt && qq.qtype !== "paper") || qq.image_url) ? (
              <div className="mb-3 grid gap-2 lg:grid-cols-2">{a.assignment.questions.map((qq: Any, i: number) => {
                const on = picked.includes(qq.id);
                const k = Array.isArray(qq.question_keys) ? qq.question_keys[0] : qq.question_keys;
                const ch = (qq.choices?.options ?? qq.choices) as Any[] | null;
                const qp = photos.filter((p) => p.question_id === qq.id);
                return (
                  <div key={qq.id} className={`rounded-xl p-3 text-left ring-1 ${on ? "bg-rose-50 ring-2 ring-rose-500" : "bg-white ring-slate-300"} ${qp.length ? "lg:col-span-2" : ""}`}>
                    <div className={qp.length ? "grid gap-3 lg:grid-cols-2" : ""}>
                      <div>
                        <p className="font-semibold"><span className={`mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm text-white ${on ? "bg-rose-500" : "bg-slate-500"}`}>{i + 1}</span>{qq.image_url ? "" : qq.prompt}</p>
                        {qq.image_url && <img src={qq.image_url} alt="문제" className="mt-1 w-full rounded-lg ring-1 ring-slate-200" />}
                        {ch?.length ? <p className="mt-1 text-sm text-slate-600">{ch.map((c, j) => `${"①②③④⑤⑥⑦⑧"[j] ?? j + 1} ${c}`).join("  ")}</p> : null}
                        <p className="mt-1 font-semibold text-emerald-700">정답: {answerText(k?.answer, ch)}</p>
                        {k?.answer?.image && <details className="mt-1"><summary className="cursor-pointer text-sm font-semibold text-emerald-700">정답·풀이 그림 보기</summary><img src={k.answer.image} alt="정답 풀이" className="mt-1 w-full rounded-lg ring-1 ring-emerald-200" /></details>}
                        {k?.rubric && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-amber-50 p-2 text-sm text-amber-900">체크 포인트 (참고){"\n"}{k.rubric}</p>}
                        {k?.explanation && <p className="text-sm text-slate-600">풀이: {k.explanation}</p>}
                      </div>
                      {qp.length > 0 && <div className="flex flex-wrap content-start gap-2">{qp.map((p, j) => p.url && <a key={j} href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="풀이 사진" className="max-h-72 rounded-lg ring-1 ring-slate-300" /></a>)}</div>}
                    </div>
                    <AiInline it={aiFor(qq.id)} hideFeedback />
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => { setPicked(on ? picked.filter((x) => x !== qq.id) : [...picked, qq.id]); if (!on) { const m = { ...more }; delete m[qq.id]; setMore(m); } }} className={`flex-1 rounded-lg py-2 text-base font-bold ring-1 ${on ? "bg-rose-500 text-white ring-rose-500" : "bg-slate-50 text-slate-600 ring-slate-300"}`}>{on ? "❌ 틀림 (다시 누르면 취소)" : "틀렸으면 눌러요"}</button>
                      {!on && <button onClick={() => { const m = { ...more }; if (m[qq.id]) delete m[qq.id]; else m[qq.id] = []; setMore(m); }} className={`flex-1 rounded-lg py-2 text-base font-bold ring-1 ${more[qq.id] ? "bg-sky-500 text-white ring-sky-500" : "bg-slate-50 text-slate-600 ring-slate-300"}`}>{more[qq.id] ? "⭕ 맞았지만 보완 (취소)" : "맞았지만 보완"}</button>}
                    </div>
                    {on && isMath && <div className="mt-2"><p className="text-sm font-semibold text-slate-600">왜 틀렸나요? <span className="font-normal text-slate-500">(선택, 통계에 쓰여요)</span></p>
                      <div className="mt-1 flex flex-wrap gap-1.5">{MATH_WRONG_CAUSE.map(([k, l]) => <button key={k} onClick={() => setCause({ ...cause, [qq.id]: cause[qq.id] === k ? "" : k })} className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${cause[qq.id] === k ? "bg-rose-500 text-white ring-rose-500" : "bg-white text-slate-600 ring-slate-300"}`}>{l}</button>)}</div></div>}
                    {more[qq.id] && <ReasonChips v={more[qq.id]} set={(v) => setMore({ ...more, [qq.id]: v })} />}
                    {<div className="mt-2"><p className="text-sm font-semibold text-slate-600">시윤이에게 보낼 말 <span className="font-normal text-slate-500">({on ? "오답 카드에" : more[qq.id] ? "보완 카드에" : "맞은 문제에 온 한마디로"} 보여요, 비우면 안 보내요)</span></p>
                      <textarea rows={3} className={inputCls + " mt-1"} value={qfb[qq.id] ?? (aiFor(qq.id)?.feedback ?? "")} onChange={(e) => setQfb({ ...qfb, [qq.id]: e.target.value })} placeholder="시윤이에게 한마디(선택)" />
                      {qfb[qq.id] === undefined && aiFor(qq.id)?.feedback && <p className="text-xs text-indigo-600">🤖 AI 제안으로 미리 채웠어요. 고치거나 지워도 돼요.</p>}</div>}
                  </div>
                );
              })}</div>
            ) : (
            <div className="mb-3 flex flex-wrap gap-2">{a.assignment.questions.map((qq: Any) => { const on = picked.includes(qq.id); return <button key={qq.id} onClick={() => setPicked(on ? picked.filter((x) => x !== qq.id) : [...picked, qq.id])} className={`rounded-lg px-3 py-2 text-base ring-1 ${on ? "bg-rose-500 text-white ring-rose-500" : "bg-white ring-slate-300"}`}>p.{qq.page} {qq.number}</button>; })}</div>
            )}
          </>}
          <p className="mb-1 font-semibold">{a.assignment?.questions?.length ? "목록에 없는 문제를 틀렸으면 적어요" : "틀린 문제만 적어요 (맞은 건 안 적어도 돼요)"}</p>
          {wrong.map((w, i) => <div key={i} className="mb-2 flex gap-2"><input className={inputCls + " w-24"} placeholder="쪽" value={w.page} onChange={(e) => setWrong(wrong.map((x, j) => j === i ? { ...x, page: e.target.value } : x))} /><input className={inputCls + " w-28"} placeholder="번호" value={w.number} onChange={(e) => setWrong(wrong.map((x, j) => j === i ? { ...x, number: e.target.value } : x))} /><input className={inputCls} placeholder="메모(나만 봐요)" value={w.note} onChange={(e) => setWrong(wrong.map((x, j) => j === i ? { ...x, note: e.target.value } : x))} /><Btn kind="ghost" onClick={() => setWrong(wrong.filter((_, j) => j !== i))}>×</Btn></div>)}
          <Btn kind="sub" onClick={() => setWrong([...wrong, { page: "", number: "", note: "" }])}>＋ 틀린 문제 추가</Btn>
          <div className="mt-3 flex gap-2"><input className={inputCls + " w-28"} placeholder="총 문제 수" value={sum.total} onChange={(e) => setSum({ ...sum, total: e.target.value })} /><input className={inputCls + " w-28"} placeholder="맞은 수" value={sum.correct} onChange={(e) => setSum({ ...sum, correct: e.target.value })} /><input className={inputCls} placeholder="총평 메모" value={sum.memo} onChange={(e) => setSum({ ...sum, memo: e.target.value })} /></div>
          <div className="mt-3"><Btn disabled={Object.values(more).some((v) => !v.length)} onClick={async () => { const r = await api("grading.paper", { attempt_id: a.id, subject: a.assignment?.subject, wrong: [...picked.map((id) => ({ question_id: id })), ...wrong.filter((w) => w.number).map((w) => ({ page: w.page ? Number(w.page) : undefined, number: w.number, note: w.note || undefined }))], more: Object.entries(more).map(([question_id, reasons]) => ({ question_id, reasons })), summary: sum,
              ok_feedback: (a.assignment?.questions ?? []).filter((qq: Any) => !picked.includes(qq.id)).map((qq: Any) => ({ question_id: qq.id, body: (qfb[qq.id] ?? aiFor(qq.id)?.feedback ?? "").trim() })).filter((x: Any) => x.body) });
            // 표시한 틀린 문제(picked)가 앞에서부터 같은 순서로 오답이 됨 → 그 오답에 보낼 말 붙이기
            let sent = 0;
            for (let i = 0; i < picked.length && i < (r.wrong_items?.length ?? 0); i++) {
              const t = (qfb[picked[i]] ?? aiFor(picked[i])?.feedback ?? "").trim();
              if (t) { await api("wrong.feedback", { wrong_id: r.wrong_items[i], body: t }).catch(() => {}); sent++; }
              if (cause[picked[i]]) await api("wrong.cause", { wrong_id: r.wrong_items[i], cause: cause[picked[i]] }).catch(() => {});
            }
            sent += r.ok_feedback ?? 0;
            say(`채점 완료, 오답 ${r.wrong_items.length}개를 시윤이에게 보여요${sent ? ` (한마디 ${sent}개 함께)` : ""}`); reload(); }}>채점 완료</Btn></div>
        </div>
      ) : (
        <div className="mt-3 grid gap-3">{a.answers.filter((x: Any) => x.final_correct === null).map((x: Any) => <Answer key={x.id} x={x} a={a} api={api} say={say} reload={reload} />)}</div>
      )}
      <div className="mt-3 flex gap-2 border-t pt-3"><span className="self-center text-slate-500">AI 도움:</span><Btn kind="ghost" onClick={async () => { await aiRequest(api, a); say("요청을 올렸어요. Claude Code가 처리하면 아래에 나타나요"); reload(); }}>{a.mode === "paper" ? "사진 판독 요청" : "서술형 의견 요청"}</Btn></div>
    </Card>
  );
}

export function Answer({ x, a, api, say, reload }: P & { x: Any; a: Any; reload: () => void }) {
  const [fbEdit, setFb] = useState<string | null>(null), [note, setNote] = useState("");
  const [more, setMore] = useState<string[] | null>(null);
  // AI 제안의 '시윤이에게 해 줄 말'을 한마디 칸에 미리 채워 둔다(부모가 고치거나 그대로 보냄)
  const aiFb = aiFeedbackFor(a.ai ?? [], x);
  const fb = fbEdit ?? aiFb;
  const k = x.question?.question_keys;
  const key = Array.isArray(k) ? k[0] : k;
  async function g(correct: boolean, reasons?: string[]) { await api("grading.answer", { attempt_answer_id: x.id, correct, more_reasons: reasons, feedback: fb || undefined, note: note || undefined }); say(reasons ? "맞았지만 보완으로 기록, 시윤이가 보완해서 다시 내요" : correct ? (fb ? "맞음으로 기록, 한마디는 시윤이의 오답 탭에 보여요" : "맞음으로 기록") : "틀림으로 기록, 시윤이에게 오답이 보여요"); reload(); }
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="font-semibold">{x.question?.prompt ?? `${x.question?.page ?? ""}쪽 ${x.question?.number ?? ""}번`}</p>
      {x.question?.image_url && <img src={x.question.image_url} alt="문제" className="mt-1 w-full max-w-xl rounded-lg ring-1 ring-slate-200" />}
      <p className="mt-1">시윤이 답: <b className="whitespace-pre-wrap">{x.answer == null ? "(위 사진)" : typeof x.answer === "object" ? Object.values(x.answer).join(", ") : String(x.answer)}</b></p>
      {x.question?.choices && <p className="mt-1 text-sm text-slate-600">{((x.question.choices.options ?? x.question.choices) as Any[]).map((c, j) => `${"①②③④⑤⑥⑦⑧"[j] ?? j + 1} ${c}`).join("  ")}</p>}
      {key && <p className="mt-1 font-semibold text-emerald-700">정답: {answerText(key.answer, (x.question?.choices?.options ?? x.question?.choices) as Any[] | null)} </p>}
      {key?.answer?.image && <details className="mt-1"><summary className="cursor-pointer text-sm font-semibold text-emerald-700">정답·풀이 그림 보기</summary><img src={key.answer.image} alt="정답 풀이" className="mt-1 w-full max-w-xl rounded-lg ring-1 ring-emerald-200" /></details>}
      {key?.rubric && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-amber-50 p-2 text-sm text-amber-900">체크 포인트 (참고){"\n"}{key.rubric}</p>}
      {key?.explanation && <p className="text-sm text-slate-600">풀이: {key.explanation}</p>}
      <AiInline it={aiItemFor(a.ai ?? [], x.question_id, x.id)} />
      <p className="mt-2 text-sm font-semibold text-slate-600">시윤이에게 보낼 말 <span className="font-normal text-slate-500">(비우면 안 보내요)</span></p>
      <textarea rows={3} className={inputCls + " mt-1"} placeholder="잘한 점이나 더 생각해 볼 점을 써 주세요" value={fb} onChange={(e) => setFb(e.target.value)} />
      {aiFb && fb === aiFb && <p className="mt-0.5 text-xs text-indigo-600">🤖 AI 제안으로 미리 채웠어요. 고치거나 지워도 돼요.</p>}
      <input className={inputCls + " mt-2"} placeholder="나만 보는 채점 메모(선택)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-2 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"><Btn size="sm" className="whitespace-nowrap" onClick={() => g(true)}>⭕ 맞음</Btn><Btn size="sm" kind="sub" className="whitespace-nowrap !px-1 !text-[0.85rem] sm:!px-3 sm:!text-base" onClick={() => setMore(more ? null : [])}>맞았지만 보완</Btn><Btn size="sm" kind="warn" className="whitespace-nowrap" onClick={() => g(false)}>❌ 틀림</Btn></div>
      {more && <div className="mt-2 rounded-lg bg-sky-50 p-2"><ReasonChips v={more} set={setMore} /><Btn className="mt-2" disabled={!more.length} onClick={() => g(true, more)}>보완으로 기록</Btn></div>}
    </div>
  );
}

// 제출물 하나의 AI 의견 요청(사진이면 판독, 온라인이면 서술형 의견)
function aiRequest(api: P["api"], a: Any) {
  return api("ai.request", { feature: a.mode === "paper" ? "photo_assist" : "essay_assist", target: a.mode === "paper" ? { attempt_id: a.id } : essayTarget(a) });
}

// 서술형 의견 요청: 채점 안 된 답 전부(없으면 전부)를 한 번에 맡긴다
function essayTarget(a: Any) {
  const open = a.answers.filter((x: Any) => x.final_correct === null);
  const ids = (open.length ? open : a.answers).map((x: Any) => x.id);
  return { attempt_id: a.id, attempt_answer_id: ids[0], attempt_answer_ids: ids };
}

// 문제 하나에 대한 AI 의견(반려된 것 제외)
function aiItemFor(outs: Any[], qid: string, answerId?: string): Any | null {
  for (const o of outs) {
    if (o.status === "rejected") continue;
    const items: Any[] = (o.edited_output ?? o.output)?.items ?? [];
    const hit = items.find((it) => (answerId && it.attempt_answer_id === answerId) || it.question_id === qid);
    if (hit) return hit;
  }
  return null;
}

// 문제 카드 안에 바로 보이는 AI 판독
function AiInline({ it, hideFeedback }: { it: Any | null; hideFeedback?: boolean }) {
  if (!it) return null;
  const tone = it.suggest_correct === true ? "border-emerald-200 bg-emerald-50" : it.suggest_correct === false ? "border-rose-200 bg-rose-50" : "border-indigo-200 bg-indigo-50";
  return (
    <div className={`mt-2 rounded-lg border p-2 text-sm ${tone}`}>
      <p className="font-semibold">🤖 AI {it.suggest_correct === true ? "⭕ 맞음 제안" : it.suggest_correct === false ? "❌ 틀림 제안" : "판단 안 함"}{it.confidence && it.confidence !== "-" && <span className="ml-1 font-normal text-slate-500">(확신 {it.confidence})</span>}</p>
      {it.answer !== undefined && <p className="text-slate-600">읽은 풀이: {String(it.answer)}</p>}
      {it.reason && <p className="mt-0.5">{it.reason}</p>}
      {it.feedback && !hideFeedback && <p className="mt-1 rounded bg-white/70 p-1.5 text-teal-900">시윤이에게: {it.feedback}</p>}
    </div>
  );
}

function aiFeedbackFor(outs: Any[], x: Any): string {
  for (const o of outs) {
    if (o.status === "rejected") continue;
    const out = o.edited_output ?? o.output;
    const items: Any[] = Array.isArray(out?.items) ? out.items : [];
    const hit = items.find((it) => it.feedback && (it.attempt_answer_id === x.id || it.question_id === x.question_id))
      ?? (o.target?.attempt_answer_id === x.id ? items.find((it) => it.feedback) : null);
    if (hit) return String(hit.feedback);
  }
  return "";
}

export function AiBox({ o, api, say, reload, compact }: P & { o: Any; reload: () => void; compact?: boolean }) {
  const full = o.edited_output ?? o.output;
  // compact: 문제별 의견은 각 문제 카드에 보이니 여기선 요약만
  const out = compact && full && typeof full === "object" ? { ...full, items: undefined } : full;
  return (
    <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
      <p className="font-semibold">🤖 AI 제안 <Pill tone={o.status === "approved" ? "green" : o.status === "rejected" ? "rose" : "amber"}>{{ pending: "확인 전", approved: "확인함", rejected: "반려" }[o.status as string]}</Pill></p>
      <p className="mb-1 text-sm text-slate-500">AI의 해석이에요. 최종 판단은 부모님이 해요.{compact && Array.isArray(full?.items) && full.items.length > 0 ? " 문제별 의견은 각 문제 아래에 있어요." : ""}</p>
      {out?.v === 3 ? <><ReportV3 out={out} api={api} /><AiView out={{ thinking: out.thinking, coach: out.coach }} /></> : out?.v === 2 ? <><ReportV2 out={out} api={api} /><AiView out={{ thinking: out.thinking, coach: out.coach }} /></> : <AiView out={out} />}
      {o.status === "pending" && <div className="mt-2 flex gap-2"><Btn kind="sub" onClick={async () => { await api("ai.decide", { id: o.id, status: "approved" }); say("확인했어요"); reload(); }}>확인함</Btn><Btn kind="ghost" onClick={async () => { await api("ai.decide", { id: o.id, status: "rejected" }); reload(); }}>반려</Btn></div>}
    </div>
  );
}

// AI 결과를 읽기 쉽게: 요약 → 문제별 의견 → 보고서 항목
function AiView({ out }: { out: Any }) {
  if (!out || typeof out === "string") return <p className="whitespace-pre-wrap">{out}</p>;
  const list = (title: string, xs?: string[]) => xs?.length ? <div className="mt-2"><b>{title}</b><ul className="ml-5 list-disc">{xs.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : null;
  return (
    <div className="space-y-1 text-[15px] leading-relaxed">
      {out.summary && <p>{out.summary}</p>}
      {Array.isArray(out.items) && out.items.length > 0 && (
        <div className="mt-2 grid gap-2">{out.items.map((it: Any, i: number) => (
          <div key={i} className="rounded-lg bg-white p-2 ring-1 ring-indigo-100">
            <p className="font-semibold">{it.label ?? (it.number ? `${it.number}번` : `문항 ${i + 1}`)} {it.suggest_correct === true ? <Pill tone="green">맞음 제안</Pill> : it.suggest_correct === false ? <Pill tone="rose">틀림 제안</Pill> : <Pill>판단 안 함</Pill>}{it.confidence && it.confidence !== "-" && <span className="ml-1 text-sm text-slate-500">확신 {it.confidence}</span>}</p>
            {it.answer !== undefined && <p className="text-sm text-slate-600">시윤이 답: {String(it.answer)}</p>}
            {it.reason && <p className="text-sm">{it.reason}</p>}
            {it.analysis && <p className="text-sm text-slate-600">정답 {it.analysis.answer_correct === true ? "O" : it.analysis.answer_correct === false ? "X" : "-"} · 사고 과정 {it.analysis.reasoning ?? "-"}{it.analysis.error_type ? ` · ${it.analysis.error_type}` : ""}{it.analysis.verdict ? ` · ${it.analysis.verdict}` : ""}</p>}
            {it.feedback && <p className="mt-1 rounded bg-teal-50 p-1.5 text-sm text-teal-900">시윤이에게 해 줄 말: {it.feedback}</p>}
          </div>
        ))}</div>
      )}
      {typeof out.feedback === "string" && out.feedback && <p className="mt-1 rounded bg-teal-50 p-1.5 text-sm text-teal-900">시윤이에게 해 줄 말: {out.feedback}</p>}
      {typeof out.fix === "string" && out.fix && <p className="text-sm"><b>고칠 점</b> {out.fix}</p>}
      {out.tip && <p className="text-sm text-slate-600">💡 {out.tip}</p>}
      {out.learning_change && <p className="mt-2"><b>학습 능력 변화</b> {out.learning_change}</p>}
      {out.behavior_change && <p className="mt-1"><b>실행 행동 변화</b> {out.behavior_change}</p>}
      {list("스스로 시작한 과제", out.self_started)}
      {list("시작했지만 끝내지 못한 과제", out.unfinished)}
      {list("부모 개입이 필요했던 과제", out.needed_help)}
      {list("반복된 오답 유형", out.wrong_patterns)}
      {list("지난주보다 나아진 행동", out.improved)}
      {out.focus_next && <p className="mt-2 rounded bg-amber-50 p-2"><b>다음 주 집중할 행동</b> {out.focus_next}</p>}
      {Array.isArray(out.trend) && out.trend.length > 0 && <div className="mt-2 overflow-x-auto"><b>주별 추세</b>
        <table className="mt-1 w-full text-sm"><thead><tr className="text-left text-slate-500"><th className="pr-2">주</th><th className="pr-2">스스로 시작</th><th className="pr-2">개입 없이 끝냄</th><th className="pr-2">정답률</th><th>메모</th></tr></thead>
          <tbody>{out.trend.map((t: Any, i: number) => <tr key={i} className="border-t border-slate-100"><td className="pr-2">{t.week}</td><td className="pr-2">{t.self_start ?? "-"}</td><td className="pr-2">{t.independent ?? "-"}</td><td className="pr-2">{t.accuracy ?? "-"}</td><td>{t.note ?? ""}</td></tr>)}</tbody></table></div>}
      {out.thinking?.essay && <div className="mt-2 rounded bg-white p-2 ring-1 ring-indigo-100"><b>서술형을 쓰는 방식</b>
        {([["approach", "접근 순서"], ["structure", "구조"], ["evidence_use", "근거 활용"], ["terms", "개념 용어"], ["coverage", "묻는 것에 맞춤"], ["own_words", "자기 말로 쓰기"], ["revision", "다시 쓰기"]] as [string, string][]).map(([f, l]) => out.thinking.essay[f] && <p key={f} className="text-sm"><b>{l}</b> {String(out.thinking.essay[f])}</p>)}
        {list("계속 낮은 항목", out.thinking.essay.weak_items)}
        {out.thinking.essay.note && <p className="text-sm">{out.thinking.essay.note}</p>}</div>}
      {out.thinking && Object.entries(out.thinking as Record<string, Any>).filter(([k]) => k !== "essay").map(([k, t]) => t && <div key={k} className="mt-2 rounded bg-white p-2 ring-1 ring-indigo-100"><b>{SUBJECT_LABEL[k] ?? k} 풀이 분석</b>
        <p className="text-sm">정답률 {t.accuracy ?? "-"} · 사고 과정 타당 {t.reasoning_ok ?? "-"}</p>
        {list("맞았지만 사고가 부족했던 문제", t.lucky_correct)}
        {list("틀렸지만 사고는 맞았던 문제", t.sound_wrong)}
        {list("오류 유형", t.error_types)}
        {t.strategy && <p className="text-sm"><b>풀이 전략</b> {t.strategy}</p>}
        {t.independence && <p className="text-sm"><b>독립 해결</b> {t.independence}</p>}
        {t.retry && <p className="text-sm"><b>재도전</b> {t.retry}</p>}
        {t.note && <p className="text-sm">{t.note}</p>}</div>)}
      {list("다음 달 집중할 것", out.next_month)}
      {out.coach && <div className="mt-2 rounded bg-white p-2 ring-1 ring-indigo-100"><b>확인하면 시윤이 화면에 반영돼요</b>
        {Object.entries(out.coach.first_steps ?? {}).map(([k, v]) => <p key={k} className="text-sm">· {SUBJECT_LABEL[k] ?? k} 첫 행동 → {String(v)}</p>)}
        {(out.coach.questions ?? []).map((q: string, i: number) => <p key={i} className="text-sm">· 주간 돌아보기 질문: {q}</p>)}
        {out.coach.focus && <p className="text-sm">· 이번 주 집중할 행동: {out.coach.focus}</p>}</div>}
      {list("좋았던 점", out.highlights)}
      {list("살펴볼 점", out.concerns)}
      {list("마음 신호", out.mood_signals)}
      {out.progress_check && <p className="mt-2"><b>진도 점검</b> {out.progress_check}</p>}
      {list("제안", out.suggestions)}
    </div>
  );
}

// 맞았지만 보완 이유(하나 이상)
function ReasonChips({ v, set }: { v: string[]; set: (v: string[]) => void }) {
  return (
    <div className="mt-2"><p className="mb-1 text-sm text-slate-600">무엇이 부족한가요? (정답으로 세고, 시윤이는 이 부분을 채워서 다시 내요. 처음 정답 코인은 반만)</p>
      <div className="flex flex-wrap gap-1.5">{POLISH_REASONS.map(([k, l]) => <button key={k} onClick={() => set(v.includes(k) ? v.filter((x) => x !== k) : [...v, k])} className={`min-h-9 rounded-full px-3 text-sm font-semibold ${v.includes(k) ? "bg-sky-600 text-white" : "bg-white ring-1 ring-slate-300"}`}>{l}</button>)}</div>
    </div>
  );
}
