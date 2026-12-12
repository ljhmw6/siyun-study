"use client";
// 아이 화면: 사회 하루 학습(60회차 중 1회차). 만화 → 개념(핵심 질문·삽화) → 어휘 → 확인 8문제 → 서술형 2문제
// 영어 문법 화면(grammar/lesson.tsx)과 같은 흐름. 따로 '완료 화면'은 없다. 서술형을 내면 '다 했어'로 이어진다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Loading, inputCls } from "@/components/ui";
import { QInput } from "@/components/qinput";
import { useDraft } from "@/lib/draft";
import { Rich } from "@/components/grammar/blocks";
import { QTable } from "@/components/qtable";
import { SocialSection } from "@/components/social/blocks";

type Any = any;
const STEPS = [["cartoon", "만화"], ["concept", "개념"], ["vocab", "어휘"], ["quiz", "문제"], ["essay", "서술형"]] as const;
const CONCEPT_KEYS = ["question", "core", "data"];
const VOCAB_KEYS = ["vocab", "summary"];

export function SocialLesson({ itemId, lessonId, api, say, onState, confirm }: { itemId?: string; lessonId?: string; api: Any; say: (m: string) => void; onState?: (s: { done: boolean }) => void; confirm?: (fn: () => Promise<void>) => void }) {
  const [g, setG] = useState<Any>(null);
  const [step, setStep] = useState<string>("cartoon");
  const [sub, setSub] = useState(0);
  const load = useCallback(async () => {
    const r = itemId ? await api("social.open", { item_id: itemId }) : await api("social.review", { lesson_id: lessonId });
    setG(r);
    if (r?.progress) { setStep(r.progress.step ?? "cartoon"); onState?.({ done: r.progress.status === "done" }); }
  }, [api, itemId, lessonId, onState]);
  useEffect(() => { load(); }, [load]);
  if (!g) return <Loading />;
  if (g.empty) return <Card className="text-center text-lg text-slate-600">📚 다음 사회 회차를 준비하고 있어. 조금만 기다려 줘!</Card>;
  if (g.wait) return <Card className="text-center text-lg text-slate-600">🌟 오늘은 이미 한 회차를 끝냈어. 다음 회차는 다음 사회 시간에 하자!</Card>;
  const { lesson, progress } = g;
  const review = progress.is_review;
  const steps = STEPS.filter(([k]) => !(review && k === "essay"));
  const sections: Any[] = lesson.sections ?? [];
  const conceptSecs = sections.filter((s) => CONCEPT_KEYS.includes(s.key));
  const vocabSecs = sections.filter((s) => VOCAB_KEYS.includes(s.key));
  const reached = (k: string) => {
    const order: string[] = steps.map(([x]) => x);
    const cur = order.indexOf(progress.status === "done" ? "essay" : progress.step);
    return order.indexOf(k) <= Math.max(cur, order.indexOf(step));
  };
  const go = async (k: string, quizIndex?: number) => {
    setStep(k); setSub(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    await api("social.step", { progress_id: progress.id, step: k, ...(quizIndex !== undefined ? { quiz_index: quizIndex } : {}) }).catch(() => {});
    if (k !== step) setG((x: Any) => ({ ...x, progress: { ...x.progress, step: k } }));
  };

  return (
    <div>
      <Card className="mb-3 bg-gradient-to-br from-amber-50 to-white">
        <p className="text-sm font-bold text-amber-700">{lesson.part_no}주차 · {lesson.part_title}{review ? " · 복습" : ""}</p>
        <h3 className="text-2xl font-extrabold"><span className="text-amber-600">{lesson.lesson_number}회차</span> {lesson.title}</h3>
        {(lesson.objectives ?? []).length > 0 && <ul className="mt-2 grid gap-1">{lesson.objectives.map((o: string, i: number) => <li key={i} className="text-lg text-slate-700">🎯 {o}</li>)}</ul>}
      </Card>
      <nav className="mb-4 grid grid-cols-5 gap-1.5">{steps.map(([k, label], i) => {
        const on = step === k, ok = reached(k);
        return <button key={k} disabled={!ok} onClick={() => go(k)} className={`flex min-h-14 flex-col items-center justify-center rounded-2xl text-base font-bold transition ${on ? "bg-amber-500 text-white shadow" : ok ? "bg-white text-amber-700 ring-1 ring-amber-200" : "bg-slate-100 text-slate-400"}`}><span className="text-xs opacity-80">{i + 1}</span>{label}</button>;
      })}</nav>

      {step === "cartoon" && <Cartoon lesson={lesson} onNext={() => go("concept")} />}
      {step === "concept" && <Paged secs={conceptSecs} sub={sub} setSub={setSub} empty="개념 설명을 준비하고 있어." onPrev={() => go("cartoon")} onNext={() => go("vocab")} nextLabel="사회 어휘 보기" />}
      {step === "vocab" && <Paged secs={vocabSecs} sub={sub} setSub={setSub} empty="어휘를 준비하고 있어." onPrev={() => go("concept")} onNext={() => go("quiz", progress.quiz_index ?? 0)} nextLabel="확인 문제 풀기" />}
      {step === "quiz" && <Quiz g={g} setG={setG} api={api} say={say} onWriting={() => go("essay")} onBack={() => go("concept")} review={review} />}
      {step === "essay" && !review && <Essay g={g} api={api} say={say} reload={load} confirm={confirm} />}
    </div>
  );
}

function Cartoon({ lesson, onNext }: Any) {
  const pics: Any[] = lesson.cartoon ?? [];
  const [i, setI] = useState(0);
  const [bad, setBad] = useState<Record<number, boolean>>({});
  return (
    <div>
      {pics.length === 0 ? <Card className="mb-3 text-center text-lg text-slate-500">🎨 이 회차 만화는 아직 준비 중이야. 바로 개념부터 보자!</Card> : (
        <Card className="mb-3">
          {bad[i] ? <p className="py-10 text-center text-lg text-slate-500">그림을 불러오지 못했어. 다음으로 넘어가도 돼.</p>
            : <a href={pics[i].src} target="_blank" rel="noreferrer"><img src={pics[i].src} alt={`만화 ${i + 1}`} onError={() => setBad({ ...bad, [i]: true })} className="mx-auto max-h-[75vh] w-auto max-w-full rounded-2xl object-contain" /></a>}
          {!bad[i] && <p className="mt-1 text-center text-sm text-slate-400">그림을 누르면 크게 볼 수 있어</p>}
          {pics[i].caption && <p className="mt-2 text-center text-lg text-slate-600">{pics[i].caption}</p>}
          {pics.length > 1 && <div className="mt-3 flex items-center justify-center gap-3">
            <Btn kind="sub" disabled={i === 0} onClick={() => setI(i - 1)}>◀ 앞</Btn>
            <span className="font-semibold text-slate-500">{i + 1} / {pics.length}</span>
            <Btn kind="sub" disabled={i === pics.length - 1} onClick={() => setI(i + 1)}>뒤 ▶</Btn>
          </div>}
        </Card>
      )}
      {lesson.cartoon_note && <Card className="mb-3 bg-amber-50 ring-amber-200"><p className="mb-1 font-bold text-amber-800">💬 만화 속 핵심</p><p className="whitespace-pre-wrap text-lg leading-relaxed"><Rich text={lesson.cartoon_note} /></p></Card>}
      <Btn size="lg" className="w-full" disabled={pics.length > 1 && i < pics.length - 1} onClick={onNext}>{pics.length > 1 && i < pics.length - 1 ? "만화를 끝까지 봐 줘" : "개념 배우러 가기 →"}</Btn>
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
      <div className="mb-2 flex gap-1">{secs.map((_: Any, i: number) => <span key={i} className={`h-2 flex-1 rounded-full ${i <= sub ? "bg-amber-500" : "bg-slate-200"}`} />)}</div>
      <Card className="mb-3"><SocialSection s={s} /></Card>
      <div className="flex gap-2">
        <Btn kind="sub" size="lg" onClick={() => (sub === 0 ? onPrev() : (setSub(sub - 1), window.scrollTo({ top: 0 })))}>← 앞으로</Btn>
        <Btn size="lg" className="flex-1" onClick={() => (last ? onNext() : (setSub(sub + 1), window.scrollTo({ top: 0, behavior: "smooth" })))}>{last ? `${nextLabel} →` : "다음 →"}</Btn>
      </div>
    </div>
  );
}

const LEVEL: Record<string, string> = { basic: "기본", apply: "적용", think: "생각" };

function Quiz({ g, setG, api, say, onWriting, onBack, review }: Any) {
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
      const r = await api("social.answer", { progress_id: progress.id, question_id: q.id, answer: v });
      setG((x: Any) => ({ ...x, state: { ...x.state, [q.id]: r.state }, progress: { ...x.progress, status: r.finished && !review ? "essay" : x.progress.status } }));
      setV(null);
      const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" ");
      if (r.finished) say(review ? "복습 문제 끝! 잘했어" : `8문제 끝!${c ? ` 코인 ${c}` : ""} 이제 서술형 2문제만 남았어`);
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
  };
  const move = async (n: number) => { setI(n); setV(null); window.scrollTo({ top: 0, behavior: "smooth" }); await api("social.step", { progress_id: progress.id, step: "quiz", quiz_index: n }).catch(() => {}); };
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
        {st.done && i === quiz.length - 1 && allDone && (review ? <p className="flex-1 self-center text-center text-lg font-semibold text-emerald-700">복습 끝! 🎉</p> : <Btn size="lg" className="flex-1" onClick={onWriting}>서술형 쓰러 가기 →</Btn>)}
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

// 서술형 2문제: 주장 → 근거 → 설명 순서로 쓰기. 내면 부모님이 확인한다
function Essay({ g, api, say, reload, confirm }: Any) {
  const { writing, writingResults, progress } = g;
  const [ans, setAns, clearAns] = useDraft<Record<string, string>>(`society:${progress.id}`, {}); // 쓰던 서술형은 멈춰도 남는다
  const [busy, setBusy] = useState(false);
  const submitted = writingResults.length > 0;
  if (!["essay", "done"].includes(progress.status)) return <Card className="text-center text-lg text-slate-500">확인 문제 8개를 먼저 다 풀자!</Card>;
  if (!writing.length) return <Card className="text-center text-slate-500">서술형 문제를 준비하고 있어.</Card>;
  return (
    <div>
      <Card className="mb-3 bg-amber-50 ring-amber-200 text-lg">✍️ 정답 문장을 외워 쓰는 게 아니야. <b>내 생각(주장)</b>을 먼저 쓰고, 오늘 배운 <b>개념이나 자료(근거)</b>를 들어서, <b>왜 그런지(설명)</b> 이어 써 봐.</Card>
      <div className="mb-3 grid items-start gap-3">{writing.map((q: Any, idx: number) => {
        const r = writingResults.find((x: Any) => x.question_id === q.id);
        const v = submitted ? r?.answer ?? "" : ans[q.id] ?? "";
        return (
          <Card key={q.id}>
            <p className="mb-1 text-sm font-bold text-amber-700">서술형 {idx + 1}</p>
            <p className="mb-2 whitespace-pre-wrap text-xl font-semibold leading-relaxed"><Rich text={q.prompt} /></p>
            {q.data?.text && <p className="mb-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-lg leading-relaxed"><Rich text={q.data.text} /></p>}
            <QTable rows={q.data?.table} />
            {q.data?.hint && <p className="mb-2 text-base text-slate-500">💡 {q.data.hint}</p>}
            <textarea disabled={submitted} rows={5} className={inputCls + " text-lg leading-relaxed"} value={v} onChange={(e) => setAns({ ...ans, [q.id]: e.target.value })} placeholder="내 생각은 … 왜냐하면 … 그래서 …" />
            {!submitted && <p className="mt-1 text-right text-sm text-slate-400">{v.trim().length}자{v.trim().length > 0 && v.trim().length < 40 ? " · 조금 더 자세히 써 볼까?" : ""}</p>}
            {r && <p className="mt-2 text-lg">{r.pending ? "⏳ 부모님이 확인하는 중" : r.correct ? "⭕ 잘 썼어" : "❌ 다시 살펴보자 (오답 탭)"}</p>}
            {(r?.feedback ?? []).map((f: string, k: number) => <p key={k} className="mt-1 rounded-xl bg-indigo-50 p-2 text-base">💬 {f}</p>)}
          </Card>
        );
      })}</div>
      {!submitted && <Btn size="lg" className="w-full" disabled={busy || writing.some((q: Any) => !(ans[q.id] ?? "").trim())} onClick={() => { const go = async () => {
        setBusy(true);
        try { const r = await api("social.submit_essay", { progress_id: progress.id, answers: writing.map((q: Any) => ({ question_id: q.id, answer: ans[q.id] })) }); clearAns(); const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" "); say(`서술형을 냈어. 부모님이 확인해 줄 거야${c ? ` · 코인 ${c}` : ""}`); await reload(); }
        catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
      }; if (confirm) confirm(go); else go(); }}>서술형 내기</Btn>}
    </div>
  );
}
