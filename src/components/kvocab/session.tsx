"use client";
// 아이 화면: 국어×영어 어휘 한 회차(8단어).
// 워밍업 복습(있을 때) → 카드 1~4 → 미니 체크 → 카드 5~8 → 짝 맞추기 → 마무리 퀴즈 8문제
// 따로 완료 화면은 없다. 마무리 퀴즈를 다 풀면 기존 공부 화면의 '다 했어' 버튼이 나온다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Loading } from "@/components/ui";
import { SayWord } from "@/components/qinput";

type Any = any;
type Stage = "warmup" | "check1" | "check2" | "final";
const answered = (q: Any) => q.picked !== undefined && q.picked !== null;

export function KVocabSession({ itemId, api, say, onState }: { itemId: string; api: Any; say: (m: string) => void; onState?: (s: { done: boolean }) => void }) {
  const [g, setG] = useState<Any>(null);
  const [step, setStep] = useState("cards1");
  const [seenToon, setSeenToon] = useState(false);
  const [toonOk, setToonOk] = useState<boolean | null>(null);
  const load = useCallback(async () => {
    const r = await api("kvocab.open", { item_id: itemId });
    setG(r);
    if (r?.session) { const im = new Image(); im.onload = () => setToonOk(true); im.onerror = () => setToonOk(false); im.src = toonSrc(r.session.part_number); }
    if (r?.session) { setStep(r.session.step === "done" ? "final" : r.session.step); onState?.({ done: r.session.status === "done" }); }
  }, [api, itemId, onState]);
  useEffect(() => { load(); }, [load]);
  if (!g) return <Loading />;
  if (g.empty) return <Card className="text-center text-lg text-slate-600">📚 다음 단어를 준비하고 있어. 조금만 기다려 줘!</Card>;
  if (g.wait) return <Card className="text-center text-lg text-slate-600">🌟 오늘은 이미 단어 8개를 끝냈어. 다음 국어 시간에 또 하자!</Card>;
  const { session, words } = g;
  const hasWarmup = g.warmup.length > 0;
  const steps: [string, string][] = [...(hasWarmup ? [["warmup", "복습"] as [string, string]] : []), ["cards1", "단어 1~4"], ["check1", "체크"], ["cards2", "단어 5~8"], ["check2", "짝 맞추기"], ["final", "마무리"]];
  const order = steps.map(([k]) => k);
  const curIdx = order.indexOf(session.status === "done" ? "final" : session.step);
  const go = async (k: string) => {
    try {
      await api("kvocab.step", { session_id: session.id, step: k });
      setStep(k);
      setG((x: Any) => ({ ...x, session: { ...x.session, step: order.indexOf(k) > order.indexOf(x.session.step) ? k : x.session.step } }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); }
  };
  const wordOf = (id: string) => words.find((w: Any) => w.id === id) ?? g.warmup_words.find((w: Any) => w.id === id);
  const setQ = (stage: Stage, q: Any) => setG((x: Any) => ({ ...x, [stage]: x[stage].map((y: Any) => (y.id === q.id ? q : y)) }));
  const done = session.status === "done";

  return (
    <div>
      <Card className="mb-3 bg-gradient-to-br from-amber-50 to-white">
        <p className="text-sm font-bold text-amber-700">국어 × 영어 어휘</p>
        <h3 className="text-2xl font-extrabold">파트 {session.part_number} · 오늘의 단어 {words.length}개</h3>
        {done && <p className="mt-1 text-lg font-semibold text-emerald-700">🎉 끝! 마무리 퀴즈 {session.final_total}문제 중 {session.final_correct}개 맞았어</p>}
      </Card>
      <nav className={`mb-4 grid gap-1.5 ${steps.length === 6 ? "grid-cols-6" : "grid-cols-5"}`}>{steps.map(([k, label], i) => {
        const on = step === k, ok = done || i <= curIdx;
        return <button key={k} disabled={!ok} onClick={() => { setStep(k); window.scrollTo({ top: 0 }); }} className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 text-sm font-bold leading-tight transition sm:text-base ${on ? "bg-amber-500 text-white shadow" : ok ? "bg-white text-amber-700 ring-1 ring-amber-200" : "bg-slate-100 text-slate-400"}`}><span className="text-xs opacity-80">{i + 1}</span>{label}</button>;
      })}</nav>

      {step === "warmup" && <>
        <Card className="mb-3 bg-sky-50 text-lg ring-sky-200">🔁 지난번에 배운 단어부터 잠깐 떠올려 보자. 3분이면 끝나!</Card>
        <ChoiceRun qs={g.warmup} stage="warmup" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel="오늘의 단어 보러 가기" onDone={() => go("cards1")} />
      </>}
      {step === "cards1" && (!seenToon && toonOk !== false
        ? <>
          <Card className="mb-3 bg-amber-50 text-lg ring-amber-200">🖼️ 오늘 배울 단어 8개를 만화로 먼저 만나 보자. 그림을 누르면 크게 볼 수 있어.</Card>
          <Toon part={session.part_number} />
          <Btn size="lg" className="mt-3 w-full" disabled={toonOk !== true} onClick={() => setSeenToon(true)}>만화 다 봤어, 카드로 하나씩 익히기 →</Btn>
        </>
        : <Cards words={words.slice(0, 4)} start={1} onDone={() => go("check1")} doneLabel="미니 체크 하러 가기" />)}
      {step === "check1" && <>
        <Card className="mb-3 bg-sky-50 text-lg ring-sky-200">✅ 방금 본 단어 4개, 뜻을 골라 봐</Card>
        <ChoiceRun qs={g.check1} stage="check1" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel="다음 단어 4개 보기" onDone={() => go("cards2")} />
      </>}
      {step === "cards2" && toonOk && <ToonAgain part={session.part_number} />}
      {step === "cards2" && <Cards words={words.slice(4, 8)} start={5} onDone={() => go("check2")} doneLabel="짝 맞추기 하러 가기" />}
      {step === "check2" && (g.check2[0]?.type === "match"
        ? <Match q={g.check2[0]} sid={session.id} api={api} say={say} setQ={(q: Any) => setQ("check2", q)} onDone={() => go("final")} />
        : <ChoiceRun qs={g.check2} stage="check2" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel="마무리 퀴즈 풀기" onDone={() => go("final")} />)}
      {step === "final" && <>
        <Card className="mb-3 bg-violet-50 text-lg ring-violet-200">🏁 오늘 단어 8개 마무리 퀴즈! 틀린 단어는 다음 시간 복습에 먼저 나와.</Card>
        <ChoiceRun qs={g.final} stage="final" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ}
          onFinished={(r: Any) => { const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" "); say(`마무리 퀴즈 끝!${c ? ` 코인 ${c}` : ""}`); load(); }} />
      </>}
    </div>
  );
}

// 파트 만화(public/kvocab/NNN.webp, 파트마다 1장, 8칸 = 8단어). 파일이 없는 파트는 만화 없이 카드부터.
export const toonSrc = (part: number) => `/kvocab/${String(part).padStart(3, "0")}.webp`;
export function Toon({ part }: { part: number }) {
  const [big, setBig] = useState(false);
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={toonSrc(part)} alt={`파트 ${part} 만화`} onError={() => setBad(true)} onClick={() => setBig(true)}
      className="block w-full cursor-zoom-in rounded-3xl bg-white shadow-sm ring-1 ring-slate-100" />
    {big && <div className="fixed inset-0 z-50 overflow-auto bg-black/85 p-2" onClick={() => setBig(false)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={toonSrc(part)} alt="" className="mx-auto w-[160%] max-w-none sm:w-full sm:max-w-5xl" />
      <p className="sticky bottom-2 mt-2 text-center text-base font-bold text-white">어디든 누르면 닫혀</p>
    </div>}
  </>;
}
function ToonAgain({ part }: { part: number }) {
  const [open, setOpen] = useState(false);
  return <div className="mb-3">
    <Btn kind="sub" size="sm" onClick={() => setOpen(!open)}>{open ? "만화 접기 ▲" : "🖼️ 만화 다시 보기 ▼"}</Btn>
    {open && <div className="mt-2"><Toon part={part} /></div>}
  </div>;
}

// 단어 카드: 누를 때마다 국어 단어 → 뜻·예문 → 영어 단어 순으로 열린다
function Cards({ words, start, onDone, doneLabel }: Any) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number[]>(() => words.map(() => 0));
  const w = words[i];
  const lv = open[i];
  const seenAll = open.every((x: number) => x >= 2);
  const tap = () => setOpen(open.map((x: number, k: number) => (k === i ? Math.min(2, x + 1) : x)));
  if (!w) return <Card className="text-center text-slate-500">단어를 준비하고 있어.</Card>;
  return (
    <div>
      <div className="mb-2 flex gap-1">{words.map((_: Any, k: number) => <span key={k} className={`h-2 flex-1 rounded-full ${open[k] >= 2 ? "bg-amber-500" : k === i ? "bg-amber-300" : "bg-slate-200"}`} />)}</div>
      <button onClick={tap} className="mb-3 block w-full rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-100 transition active:scale-[0.99]">
        <p className="text-sm font-bold text-slate-400">단어 {start + i}</p>
        <p className="my-3 text-center text-4xl font-extrabold tracking-tight">{w.korean_word}</p>
        {lv >= 1 && <div className="mt-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <p className="text-xl font-semibold leading-relaxed">📖 {w.meaning_ko}</p>
          <p className="mt-2 text-lg leading-relaxed text-slate-700">✏️ <Mark text={w.example_sentence} mark={w.example_blank} /></p>
        </div>}
        {lv >= 2 && <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-200">
          {w.english_word ? <><span className="text-2xl">🔤</span><span onClick={(e) => e.stopPropagation()}><SayWord word={w.english_word} /></span></> : <p className="text-lg text-slate-500">이 단어는 영어 짝이 없어</p>}
        </div>}
        {lv < 2 && <p className="mt-4 text-center text-base font-semibold text-amber-600">👆 눌러서 {lv === 0 ? "뜻과 예문" : "영어 단어"} 보기</p>}
      </button>
      <div className="flex gap-2">
        <Btn kind="sub" size="lg" disabled={i === 0} onClick={() => setI(i - 1)}>← 앞</Btn>
        {i < words.length - 1
          ? <Btn size="lg" className="flex-1" disabled={lv < 2} onClick={() => setI(i + 1)}>{lv < 2 ? "카드를 끝까지 열어 봐" : "다음 단어 →"}</Btn>
          : <Btn size="lg" className="flex-1" disabled={!seenAll} onClick={onDone}>{seenAll ? `${doneLabel} →` : "카드를 끝까지 열어 봐"}</Btn>}
      </div>
    </div>
  );
}

function Mark({ text, mark }: { text: string; mark?: string | null }) {
  if (!mark || !text.includes(mark)) return <>{text}</>;
  const parts = text.split(mark);
  return <>{parts.map((p, k) => <span key={k}>{p}{k < parts.length - 1 && <b className="text-amber-700 underline decoration-amber-300 decoration-4 underline-offset-4">{mark}</b>}</span>)}</>;
}

// 4지선다 문제를 한 문제씩. 답하면 바로 ⭕/❌와 단어 카드
function ChoiceRun({ qs, stage, sid, api, say, wordOf, setQ, onDone, doneLabel, onFinished }: Any) {
  const firstOpen = qs.findIndex((q: Any) => !answered(q));
  const [i, setI] = useState(firstOpen === -1 ? Math.max(0, qs.length - 1) : firstOpen);
  const [v, setV] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  if (!qs.length) return onDone ? <Btn size="lg" className="w-full" onClick={onDone}>{doneLabel} →</Btn> : null;
  const q = qs[i];
  const allDone = qs.every(answered);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api("kvocab.answer", { session_id: sid, stage, qid: q.id, picked: v });
      setQ(stage, r.q); setV(null);
      if (r.finished) onFinished?.(r);
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
  };
  const w = wordOf(q.word_id);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">{qs.map((x: Any, k: number) => {
        const tone = answered(x) ? (x.correct ? "bg-emerald-500 text-white" : "bg-rose-400 text-white") : k === i ? "bg-amber-500 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200";
        const can = answered(x) || k === (firstOpen === -1 ? k : firstOpen);
        return <button key={x.id} disabled={!can} onClick={() => { setI(k); setV(null); }} className={`h-11 w-11 rounded-full text-lg font-bold ${tone} ${k === i ? "ring-4 ring-amber-200" : ""} disabled:opacity-40`}>{k + 1}</button>;
      })}</div>
      <Card className="mb-3">
        <p className="mb-1 text-sm font-bold text-slate-400">{i + 1} / {qs.length} · {q.ask}</p>
        <p className={`mb-4 font-bold leading-relaxed ${q.type === "blank" ? "text-xl" : "text-3xl"}`} lang={q.type === "en_ko" ? "en" : undefined}>{q.prompt}{q.type === "en_ko" && <Speak word={q.prompt} />}</p>
        <div className="grid gap-2 sm:grid-cols-2">{q.options.map((o: string, k: number) => {
          const done = answered(q);
          const tone = done
            ? k === q.answer ? "bg-emerald-50 ring-2 ring-emerald-400" : k === q.picked ? "bg-rose-50 ring-2 ring-rose-300" : "bg-slate-50 opacity-60"
            : v === k ? "bg-amber-100 ring-2 ring-amber-400" : "bg-slate-50 ring-1 ring-slate-200 hover:bg-amber-50";
          return <button key={k} data-opt={k} disabled={done || busy} onClick={() => setV(k)} className={`min-h-14 rounded-2xl px-4 py-2 text-left text-lg font-semibold transition ${tone}`} lang={q.type === "ko_en" ? "en" : undefined}>{done && k === q.answer ? "⭕ " : done && k === q.picked ? "❌ " : ""}{o}</button>;
        })}</div>
        {answered(q) && <div className={`mt-3 rounded-2xl p-4 ring-1 ${q.correct ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-200"}`}>
          <p className="text-xl font-bold">{q.correct ? "⭕ 맞았어!" : "❌ 아쉬워! 초록색이 정답이야"}</p>
          {w && <WordLine w={w} />}
          {!q.correct && (stage === "final" || stage === "warmup") && <p className="mt-1 text-base text-slate-500">이 단어는 다음 시간 복습에 먼저 나와.</p>}
        </div>}
      </Card>
      <div className="flex gap-2">
        {!answered(q) && <Btn size="lg" className="flex-1" disabled={v === null || busy} onClick={submit}>답 내기</Btn>}
        {answered(q) && i < qs.length - 1 && <Btn size="lg" className="flex-1" onClick={() => { setI(firstOpen === -1 ? i + 1 : firstOpen); setV(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>다음 문제 →</Btn>}
        {answered(q) && i === qs.length - 1 && allDone && onDone && <Btn size="lg" className="flex-1" onClick={onDone}>{doneLabel} →</Btn>}
        {answered(q) && i === qs.length - 1 && !allDone && <Btn size="lg" className="flex-1" onClick={() => setI(firstOpen)}>안 푼 문제로 →</Btn>}
      </div>
    </div>
  );
}

// 작은 발음 버튼(문제·결과 안의 영어 단어 옆)
function Speak({ word }: { word: string }) {
  const say = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-US"; u.rate = 0.85;
    const v = synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en-us")) ?? synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en"));
    if (v) u.voice = v;
    synth.speak(u);
  };
  return <button type="button" onClick={say} aria-label={`${word} 발음 듣기`} className="ml-1 inline-flex h-10 min-w-10 items-center justify-center rounded-xl bg-teal-100 px-2 align-middle text-lg text-teal-800 active:scale-95">🔊</button>;
}

function WordLine({ w }: Any) {
  return (
    <div className="mt-2 text-lg leading-relaxed">
      <p><b>{w.korean_word}</b>{w.english_word && <> · <b className="text-sky-800" lang="en">{w.english_word}</b><Speak word={w.english_word} /></>}</p>
      <p className="text-slate-700">{w.meaning_ko}</p>
    </div>
  );
}

// 짝 맞추기: 왼쪽 국어 단어를 누르고 오른쪽 영어 단어를 누르면 짝이 된다
const PAIR_TONE = ["bg-amber-200", "bg-sky-200", "bg-violet-200", "bg-lime-200"];
function Match({ q, sid, api, say, setQ, onDone }: Any) {
  const done = answered(q);
  const [pairs, setPairs] = useState<(number | null)[]>(() => done ? q.picked : q.left.map(() => null));
  const [sel, setSel] = useState<number | null>(null);
  const pickRight = (r: number) => {
    if (done || sel === null) return;
    setPairs(pairs.map((x, k) => (k === sel ? r : x === r ? null : x)));
    setSel(null);
  };
  const full = pairs.every((x) => x !== null);
  const submit = async () => {
    try { const r = await api("kvocab.answer", { session_id: sid, stage: "check2", qid: q.id, picked: pairs }); setQ(r.q); }
    catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); }
  };
  return (
    <div>
      <Card className="mb-3 bg-sky-50 text-lg ring-sky-200">🧩 {q.ask}. 왼쪽을 누르고 오른쪽 짝을 눌러.</Card>
      <Card className="mb-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">{q.left.map((l: Any, k: number) => {
            const ok = done ? q.right_each?.[k] : null;
            const tone = done ? (ok ? "bg-emerald-50 ring-2 ring-emerald-400" : "bg-rose-50 ring-2 ring-rose-300") : sel === k ? "ring-4 ring-amber-400 bg-white" : pairs[k] !== null ? `${PAIR_TONE[k % 4]} ring-1 ring-slate-200` : "bg-slate-50 ring-1 ring-slate-200";
            return <button key={k} disabled={done} onClick={() => setSel(k)} className={`min-h-16 rounded-2xl px-3 text-xl font-bold ${tone}`}>{done ? (ok ? "⭕ " : "❌ ") : ""}{l.text}</button>;
          })}</div>
          <div className="grid gap-2">{q.right.map((r: string, k: number) => {
            const owner = pairs.findIndex((x) => x === k);
            const tone = owner >= 0 ? `${PAIR_TONE[owner % 4]} ring-1 ring-slate-200` : "bg-slate-50 ring-1 ring-slate-200";
            return <button key={k} disabled={done} onClick={() => pickRight(k)} className={`min-h-16 rounded-2xl px-3 text-lg font-semibold ${tone}`} lang="en">{r}</button>;
          })}</div>
        </div>
        {done && <div className={`mt-3 rounded-2xl p-4 ring-1 ${q.correct ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-200"}`}>
          <p className="text-xl font-bold">{q.correct ? "⭕ 다 맞혔어! 소리도 들어 봐" : "❌ 틀린 짝이 있어. 정답은 이거야"}</p>
          {q.left.map((l: Any, k: number) => <p key={k} className="text-lg">{q.right_each?.[k] ? "⭕" : "❌"} {l.text} = <b lang="en">{q.right[q.answer[k]]}</b>{/[A-Za-z]/.test(q.right[q.answer[k]]) && <Speak word={q.right[q.answer[k]]} />}</p>)}
        </div>}
      </Card>
      {!done ? <Btn size="lg" className="w-full" disabled={!full} onClick={submit}>{full ? "확인하기" : "짝을 다 맞춰 봐"}</Btn>
        : <Btn size="lg" className="w-full" onClick={onDone}>마무리 퀴즈 풀기 →</Btn>}
    </div>
  );
}
