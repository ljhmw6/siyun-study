"use client";
// 아이 화면: 정보 한 회차(주 2회, 화 수학·논리 / 목 Python). 개념 → 같이 풀어 보기 → 확인 문제 → 생각 쓰기·코드 실습
// 사회 화면(social/lesson.tsx)과 같은 흐름. 코드 문제는 앱 안 파이썬 실행기로 돌려 보고 테스트한 뒤 낸다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Loading, inputCls } from "@/components/ui";
import { QInput } from "@/components/qinput";
import { useDraft } from "@/lib/draft";
import { Rich } from "@/components/grammar/blocks";
import { QTable } from "@/components/qtable";
import { InfoSection } from "@/components/info/blocks";
import { PyEditor } from "@/components/info/python";

type Any = any;
const STEPS = [["concept", "개념"], ["example", "같이 풀기"], ["quiz", "문제"], ["essay", "실습"]] as const;

export function InfoLesson({ itemId, lessonId, api, say, onState, confirm }: { itemId?: string; lessonId?: string; api: Any; say: (m: string) => void; onState?: (s: { done: boolean }) => void; confirm?: (fn: () => Promise<void>) => void }) {
  const [g, setG] = useState<Any>(null);
  const [step, setStep] = useState<string>("concept");
  const [sub, setSub] = useState(0);
  const load = useCallback(async () => {
    const r = itemId ? await api("info.open", { item_id: itemId }) : await api("info.review", { lesson_id: lessonId });
    setG(r);
    if (r?.progress) { setStep(r.progress.step ?? "concept"); onState?.({ done: r.progress.status === "done" }); }
  }, [api, itemId, lessonId, onState]);
  useEffect(() => { load(); }, [load]);
  if (!g) return <Loading />;
  if (g.empty) return <Card className="text-center text-lg text-slate-600">💻 다음 정보 회차를 준비하고 있어. 조금만 기다려 줘!</Card>;
  if (g.wait) return <Card className="text-center text-lg text-slate-600">🌟 오늘은 이미 한 회차를 끝냈어. 다음 회차는 다음 정보 시간에 하자!</Card>;
  const { lesson, progress } = g;
  const review = progress.is_review;
  const supp = !!lesson.supp_week; // 토요일 보충: 학습 자료 다시 보기 + 새 문제(실습 없음)
  const noEssay = review || !(g.writing ?? []).length;
  const steps = STEPS.filter(([k]) => !(noEssay && k === "essay")).map(([k, label]) => [k, supp && k === "concept" ? "다시 공부" : label] as const);
  const sections: Any[] = lesson.sections ?? [];
  const conceptSecs = sections.filter((s) => s.key !== "example");
  const exampleSecs = sections.filter((s) => s.key === "example");
  const reached = (k: string) => {
    const order: string[] = steps.map(([x]) => x);
    // 뒤로 돌아가도 이미 간 단계는 계속 열려 있게(상태 기준: 문제 풀이 중이면 문제까지, 실습·끝이면 전부)
    const floor = ({ quiz: 2, essay: 3, done: 3 } as Record<string, number>)[progress.status] ?? 0;
    const cur = Math.max(order.indexOf(progress.step), Math.min(floor, order.length - 1));
    return order.indexOf(k) <= Math.max(cur, order.indexOf(step));
  };
  const go = async (k: string, quizIndex?: number) => {
    setStep(k); setSub(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    await api("info.step", { progress_id: progress.id, step: k, ...(quizIndex !== undefined ? { quiz_index: quizIndex } : {}) }).catch(() => {});
    if (k !== step) setG((x: Any) => ({ ...x, progress: { ...x.progress, step: k } }));
  };

  return (
    <div>
      <Card className="mb-3 bg-gradient-to-br from-sky-50 to-white">
        {supp ? <p className="text-sm font-bold text-amber-700">📚 토요일 보충 · 학습 자료 다시 공부</p>
          : <p className="text-sm font-bold text-sky-700">{lesson.week_no}주차 · {lesson.kind === "python" ? "🐍 Python" : "🧠 수학·논리"}{lesson.part_title ? ` · ${lesson.part_title}` : ""}{review ? " · 복습" : ""}</p>}
        <h3 className="text-2xl font-extrabold">{supp ? <span className="text-amber-600">보충</span> : <span className="text-sky-600">{lesson.lesson_number}회차</span>} {lesson.title}</h3>
        {(lesson.objectives ?? []).length > 0 && <ul className="mt-2 grid gap-1">{lesson.objectives.map((o: string, i: number) => <li key={i} className="text-lg text-slate-700">🎯 {o}</li>)}</ul>}
      </Card>
      <nav className={`mb-4 grid gap-1.5 ${steps.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>{steps.map(([k, label], i) => {
        const on = step === k, ok = reached(k);
        return <button key={k} disabled={!ok} onClick={() => go(k)} className={`flex min-h-14 flex-col items-center justify-center rounded-2xl text-base font-bold transition ${on ? "bg-sky-600 text-white shadow" : ok ? "bg-white text-sky-700 ring-1 ring-sky-200" : "bg-slate-100 text-slate-400"}`}><span className="text-xs opacity-80">{i + 1}</span>{label}</button>;
      })}</nav>

      {step === "concept" && <Paged secs={conceptSecs} sub={sub} setSub={setSub} empty="개념 설명을 준비하고 있어." onNext={() => go("example")} nextLabel="같이 풀어 보기" />}
      {step === "example" && <Paged secs={exampleSecs} sub={sub} setSub={setSub} empty="예시를 준비하고 있어." onPrev={() => go("concept")} onNext={() => go("quiz", progress.quiz_index ?? 0)} nextLabel="확인 문제 풀기" />}
      {step === "quiz" && <Quiz g={g} setG={setG} api={api} say={say} onWriting={() => go("essay")} onBack={() => go("concept")} review={review} noEssay={noEssay} reload={load} />}
      {step === "essay" && !review && <Essay g={g} api={api} say={say} reload={load} confirm={confirm} />}
    </div>
  );
}

// 긴 설명은 한 화면에 한 묶음씩
function Paged({ secs, sub, setSub, empty, onPrev, onNext, nextLabel }: Any) {
  if (!secs.length) return <><Card className="mb-3 text-center text-slate-500">{empty}</Card><div className="flex gap-2"><Btn kind="sub" onClick={onPrev}>← 앞으로</Btn><Btn className="flex-1" onClick={onNext}>{nextLabel} →</Btn></div></>;
  const s = secs[Math.min(sub, secs.length - 1)];
  const last = sub >= secs.length - 1;
  return (
    <div>
      <div className="mb-2 flex gap-1">{secs.map((_: Any, i: number) => <span key={i} className={`h-2 flex-1 rounded-full ${i <= sub ? "bg-sky-500" : "bg-slate-200"}`} />)}</div>
      <Card key={sub} className="mb-3"><InfoSection s={s} /></Card>
      <div className="flex gap-2">
        <Btn kind="sub" size="lg" disabled={sub === 0 && !onPrev} onClick={() => (sub === 0 ? onPrev?.() : (setSub(sub - 1), window.scrollTo({ top: 0 })))}>← 앞으로</Btn>
        <Btn size="lg" className="flex-1" onClick={() => (last ? onNext() : (setSub(sub + 1), window.scrollTo({ top: 0, behavior: "smooth" })))}>{last ? `${nextLabel} →` : "다음 →"}</Btn>
      </div>
    </div>
  );
}

const LEVEL: Record<string, string> = { basic: "기본", apply: "적용", think: "생각" };

function Quiz({ g, setG, api, say, onWriting, onBack, review, noEssay, reload }: Any) {
  const { quiz, state, progress } = g;
  const firstOpen = quiz.findIndex((q: Any) => !state[q.id]?.done);
  const [i, setI] = useState<number>(() => Math.min(progress.quiz_index ?? 0, Math.max(0, firstOpen === -1 ? quiz.length - 1 : firstOpen)));
  const [v, setV] = useState<Any>(null);
  const [busy, setBusy] = useState(false);
  if (!quiz.length) return <Card className="text-center text-slate-500">문제를 준비하고 있어.</Card>;
  const q = quiz[i];
  const st = state[q.id] ?? { done: false, tries: [] };
  const allDone = quiz.every((x: Any) => state[x.id]?.done);
  const triedWrong = !st.done && st.tries.length > 0;
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api("info.answer", { progress_id: progress.id, question_id: q.id, answer: v });
      setG((x: Any) => ({ ...x, state: { ...x.state, [q.id]: r.state }, progress: { ...x.progress, status: r.finished && !review ? "essay" : x.progress.status } }));
      setV(null);
      const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" ");
      if (r.finished) say(review ? "복습 문제 끝! 잘했어" : noEssay ? `보충 문제 끝! 수고했어${c ? ` · 코인 ${c}` : ""}` : `확인 문제 끝!${c ? ` 코인 ${c}` : ""} 이제 실습만 남았어`);
      if (r.finished && noEssay && !review) await reload(); // 실습 없는 보충은 여기서 끝 → '다 했어' 버튼
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
  };
  const move = async (n: number) => { setI(n); setV(null); window.scrollTo({ top: 0, behavior: "smooth" }); await api("info.step", { progress_id: progress.id, step: "quiz", quiz_index: n }).catch(() => {}); };
  const empty = v === null || v === undefined || (typeof v === "string" && !v.trim());
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">{quiz.map((x: Any, k: number) => {
        const s = state[x.id];
        const tone = s?.done ? (s.correct_first ? "bg-emerald-500 text-white" : "bg-rose-400 text-white") : k === i ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200";
        const can = s?.done || k === i || k <= (firstOpen === -1 ? quiz.length : firstOpen);
        return <button key={x.id} disabled={!can} onClick={() => move(k)} className={`h-11 w-11 rounded-full text-lg font-bold ${tone} ${k === i ? "ring-4 ring-indigo-200" : ""} disabled:opacity-40`}>{k + 1}</button>;
      })}</div>
      <Card className="mb-3">
        <p className="mb-1 text-sm font-bold text-slate-400">{i + 1} / {quiz.length}{q.data?.level ? ` · ${LEVEL[q.data.level] ?? q.data.level}` : ""}</p>
        <p className="mb-3 whitespace-pre-wrap text-xl font-semibold leading-relaxed"><Rich text={q.prompt} /></p>
        {q.data?.text && <p className="mb-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xl">{q.data.text}</p>}
        <QTable rows={q.data?.table} size="text-xl" />
        {!st.done && <QInput q={q} v={v} set={setV} locked={busy} />}
        {triedWrong && <div className="mt-3 rounded-2xl bg-amber-50 p-3 text-lg ring-1 ring-amber-200">🤔 아쉬워! 내 답: <b>{fmtAns(q, st.tries[st.tries.length - 1].answer)}</b>{st.concept && <><br />👉 <b>{st.concept}</b> 부분을 다시 떠올리고 한 번 더 해 봐.</>}<div className="mt-2"><Btn kind="soft" size="sm" onClick={onBack}>📘 설명 다시 보기</Btn></div></div>}
        {st.done && <Result q={q} st={st} />}
        <button className="mt-2 text-sm text-slate-400 underline" onClick={async () => { await api("question.flag", { question_id: q.id }); say("부모님께 알렸어"); }}>문제가 이상해</button>
      </Card>
      <div className="flex gap-2">
        {!st.done && <Btn size="lg" className="flex-1" disabled={empty || busy} onClick={submit}>{triedWrong ? "다시 내기" : "답 내기"}</Btn>}
        {st.done && i < quiz.length - 1 && <Btn size="lg" className="flex-1" onClick={() => move(i + 1)}>다음 문제 →</Btn>}
        {st.done && i === quiz.length - 1 && allDone && (noEssay ? <p className="flex-1 self-center text-center text-lg font-semibold text-emerald-700">{review ? "복습 끝! 🎉" : "보충 끝! 🎉"}</p> : <Btn size="lg" className="flex-1" onClick={onWriting}>실습하러 가기 →</Btn>)}
        {st.done && i === quiz.length - 1 && !allDone && <Btn size="lg" className="flex-1" onClick={() => move(firstOpen)}>안 푼 문제로 →</Btn>}
      </div>
    </div>
  );
}

function fmtAns(q: Any, a: Any) {
  const ch: string[] = q.choices?.options ?? q.choices ?? [];
  if (typeof a === "number" && ch[a] !== undefined) return ch[a];
  return String(a ?? "");
}

function Result({ q, st }: Any) {
  const last = st.tries[st.tries.length - 1];
  const ok = last?.correct;
  return (
    <div className={`mt-3 rounded-2xl p-4 ring-1 ${ok ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-200"}`}>
      <p className="text-xl font-bold">{ok ? (st.tries.length > 1 ? "⭕ 다시 생각해서 맞혔어!" : "⭕ 맞았어!") : "❌ 이번엔 틀렸어"}</p>
      <p className="mt-1 text-lg">내 답: <b>{fmtAns(q, last?.answer)}</b></p>
      {!ok && st.answer_text && <p className="text-lg">정답: <b className="text-emerald-700">{st.answer_text}</b></p>}
      {st.explanation && <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">💡 <Rich text={st.explanation} /></p>}
      {!ok && <p className="mt-2 text-base text-slate-500">이 문제는 오답 탭에도 들어가. 나중에 다시 풀어 보자.</p>}
    </div>
  );
}

// 실습: 생각 쓰기(글) 또는 코드 실습(앱 안 파이썬 실행기). 내면 부모님이 확인한다
function Essay({ g, api, say, reload, confirm }: Any) {
  const { writing, writingResults, progress } = g;
  const [ans, setAns, clearAns] = useDraft<Record<string, string>>(`info:${progress.id}`, {}); // 쓰던 답·코드는 멈춰도 남는다
  const [busy, setBusy] = useState(false);
  const submitted = writingResults.length > 0;
  if (!["essay", "done"].includes(progress.status)) return <Card className="text-center text-lg text-slate-500">확인 문제를 먼저 다 풀자!</Card>;
  if (!writing.length) return <Card className="text-center text-slate-500">실습 문제를 준비하고 있어.</Card>;
  const hasCode = writing.some((q: Any) => q.data?.code);
  const val = (q: Any) => ans[q.id] ?? (q.data?.code ? q.data?.starter ?? "" : "");
  return (
    <div>
      <Card className="mb-3 bg-sky-50 ring-sky-200 text-lg">{hasCode
        ? <>💻 코드를 직접 쳐 보고 <b>▶ 실행</b>으로 돌려 봐. <b>🧪 테스트</b>가 모두 통과하면 내면 돼. 빨간 글이 나와도 괜찮아, 무엇이 틀렸는지 알려 주는 거야.</>
        : <>✍️ 답만 쓰지 말고 <b>왜 그렇게 생각했는지</b> 한두 문장으로 같이 써 봐.</>}</Card>
      <div className="mb-3 grid items-start gap-3">{writing.map((q: Any, idx: number) => {
        const r = writingResults.find((x: Any) => x.question_id === q.id);
        const v = submitted ? r?.answer ?? "" : val(q);
        const code = !!q.data?.code;
        return (
          <Card key={q.id} className="min-w-0">
            <p className="mb-1 text-sm font-bold text-sky-700">{code ? "코드 실습" : "생각 쓰기"} {idx + 1}</p>
            <p className="mb-2 whitespace-pre-wrap text-xl font-semibold leading-relaxed"><Rich text={q.prompt} /></p>
            {q.data?.text && <p className="mb-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-lg leading-relaxed"><Rich text={q.data.text} /></p>}
            <QTable rows={q.data?.table} />
            {code ? <PyEditor value={v} readOnly={submitted} onChange={(x) => setAns({ ...ans, [q.id]: x })} tests={q.data?.tests ?? []} height={10} />
              : <textarea disabled={submitted} rows={5} className={inputCls + " text-lg leading-relaxed"} value={v} onChange={(e) => setAns({ ...ans, [q.id]: e.target.value })} placeholder="내 생각은 … 왜냐하면 …" />}
            {r && <p className="mt-2 text-lg">{r.pending ? "⏳ 부모님이 확인하는 중" : r.correct ? "⭕ 잘했어" : "❌ 다시 살펴보자 (오답 탭)"}</p>}
            {(r?.feedback ?? []).map((f: string, k: number) => <p key={k} className="mt-1 rounded-xl bg-indigo-50 p-2 text-base">💬 {f}</p>)}
          </Card>
        );
      })}</div>
      {!submitted && <Btn size="lg" className="w-full" disabled={busy || writing.some((q: Any) => !val(q).trim() || (q.data?.code && val(q).trim() === (q.data?.starter ?? "").trim()))} onClick={() => { const go = async () => {
        setBusy(true);
        try { const r = await api("info.submit_essay", { progress_id: progress.id, answers: writing.map((q: Any) => ({ question_id: q.id, answer: val(q) })) }); clearAns(); const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" "); say(`냈어! 부모님이 확인해 줄 거야${c ? ` · 코인 ${c}` : ""}`); await reload(); }
        catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
      }; if (confirm) confirm(go); else go(); }}>{hasCode ? "코드 내기" : "다 썼어, 내기"}</Btn>}
    </div>
  );
}
