"use client";
// 아이 화면: 국어×영어 어휘 한 회차(8단어). 12/13 지향 승인 새 방식(12/15~)
// 워밍업 복습(있을 때) → 카드 1~4 → 미니 체크 → 카드 5~8 → 짝 맞추기 → 핵심 단어 파고들기 → 마무리 퀴즈 8문제 → 문장 만들기 2개
// 카드: 누를 때마다 단어 → 뜻·원래 예문 → 비슷한 말·반대말·같이 쓰는 말 → 영어
// 따로 완료 화면은 없다. 문장을 내면 기존 공부 화면의 '다 했어' 버튼이 나온다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Loading } from "@/components/ui";
import { SayWord } from "@/components/qinput";

type Any = any;
type Stage = "warmup" | "check1" | "check2" | "deep" | "final";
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
    if (r?.session) { setStep(r.session.step === "done" ? ((r.write ?? []).length ? "write" : "final") : r.session.step); onState?.({ done: r.session.status === "done" }); }
  }, [api, itemId, onState]);
  useEffect(() => { load(); }, [load]);
  if (!g) return <Loading />;
  if (g.empty) return <Card className="text-center text-lg text-slate-600">📚 다음 단어를 준비하고 있어. 조금만 기다려 줘!</Card>;
  if (g.wait) return <Card className="text-center text-lg text-slate-600">🌟 오늘 단어 공부는 이미 끝냈어. 다음 국어 시간에 또 하자!</Card>;
  const { session, words } = g;
  const hasWarmup = g.warmup.length > 0;
  const hasDeep = (g.deep ?? []).length > 0;
  const hasWrite = (g.write ?? []).length > 0;
  const two = words.length > 4; // 사자성어 회차(301~)는 4개뿐 → '단어 5~8'·'짝 맞추기' 단계가 없다
  const afterCheck1 = two ? "cards2" : hasDeep ? "deep" : "final";
  const steps: [string, string][] = [
    ...(hasWarmup ? [["warmup", "복습"] as [string, string]] : []), ["cards1", "단어 1~4"], ["check1", "체크"], ...(two ? [["cards2", "단어 5~8"], ["check2", "짝 맞추기"]] as [string, string][] : []),
    ...(hasDeep ? [["deep", "파고들기"] as [string, string]] : []), ["final", "마무리"], ...(hasWrite ? [["write", "문장"] as [string, string]] : []),
  ];
  const order = steps.map(([k]) => k);
  const curIdx = session.status === "done" ? order.length - 1 : order.indexOf(session.step);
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
  const coreWords = words.filter((w: Any) => w.extra?.core);

  return (
    <div>
      <Card className="mb-3 bg-gradient-to-br from-amber-50 to-white">
        <p className="text-sm font-bold text-amber-700">국어 어휘</p>
        <h3 className="text-2xl font-extrabold">{partName(session.part_number)} · 오늘의 단어 {words.length}개</h3>
        {coreWords.length > 0 && <p className="mt-1 text-base text-slate-600">⭐ 핵심 단어: <b>{coreWords.map((w: Any) => w.korean_word).join(", ")}</b></p>}
        {done && <p className="mt-1 text-lg font-semibold text-emerald-700">🎉 끝! 마무리 퀴즈 {session.final_total}문제 중 {session.final_correct}개 맞았어</p>}
      </Card>
      <nav className="mb-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>{steps.map(([k, label], i) => {
        const on = step === k, ok = done || i <= curIdx;
        return <button key={k} disabled={!ok} onClick={() => { setStep(k); window.scrollTo({ top: 0 }); }} className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-0.5 text-xs font-bold leading-tight transition sm:text-base ${on ? "bg-amber-500 text-white shadow" : ok ? "bg-white text-amber-700 ring-1 ring-amber-200" : "bg-slate-100 text-slate-400"}`}><span className="text-xs opacity-80">{i + 1}</span>{label}</button>;
      })}</nav>

      {step === "warmup" && <>
        <Card className="mb-3 bg-sky-50 text-lg ring-sky-200">🔁 지난번에 헷갈린 말부터 다시 보자. 3분이면 끝나!</Card>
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
        <ChoiceRun qs={g.check1} stage="check1" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel={two ? "다음 단어 4개 보기" : hasDeep ? "핵심 단어 파고들기" : "마무리 퀴즈 풀기"} onDone={() => go(afterCheck1)} />
      </>}
      {step === "cards2" && toonOk && <ToonAgain part={session.part_number} />}
      {step === "cards2" && <Cards words={words.slice(4, 8)} start={5} onDone={() => go("check2")} doneLabel="짝 맞추기 하러 가기" />}
      {step === "check2" && (g.check2[0]?.type === "match"
        ? <Match q={g.check2[0]} sid={session.id} api={api} say={say} setQ={(q: Any) => setQ("check2", q)} nextLabel={hasDeep ? "핵심 단어 파고들기" : "마무리 퀴즈 풀기"} onDone={() => go(hasDeep ? "deep" : "final")} />
        : <ChoiceRun qs={g.check2} stage="check2" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel={hasDeep ? "핵심 단어 파고들기" : "마무리 퀴즈 풀기"} onDone={() => go(hasDeep ? "deep" : "final")} />)}
      {step === "deep" && <>
        <Card className="mb-3 bg-teal-50 text-lg ring-teal-200">🔍 핵심 단어 {coreWords.length}개를 깊게 파고들자! 글 속에서 뜻 찾기, 헷갈리는 말 구별하기, 어울리는 상황 고르기. 틀려도 카드를 보고 한 번 더 할 수 있어.</Card>
        <ChoiceRun qs={g.deep} stage="deep" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ} doneLabel="마무리 퀴즈 풀기" onDone={() => go("final")} />
      </>}
      {step === "final" && <>
        <Card className="mb-3 bg-violet-50 text-lg ring-violet-200">🏁 오늘 단어 8개 마무리 퀴즈! 틀린 단어는 다음 시간 복습에 먼저 나와.</Card>
        <ChoiceRun qs={g.final} stage="final" sid={session.id} api={api} say={say} wordOf={wordOf} setQ={setQ}
          doneLabel={hasWrite ? "문장 만들기" : undefined} onDone={hasWrite && session.step !== "final" ? () => go("write") : undefined}
          onFinished={async (r: Any) => { const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" "); say(`마무리 퀴즈 끝!${c ? ` 코인 ${c}` : ""}`); await load(); if (r.write) { setStep("write"); window.scrollTo({ top: 0, behavior: "smooth" }); } }} />
      </>}
      {step === "write" && <WriteRun g={g} sid={session.id} api={api} say={say} wordOf={wordOf} reload={load} />}
    </div>
  );
}

// 파트 만화(public/kvocab/NNN.webp, 파트마다 1장, 8칸 = 8단어). 파일이 없는 파트는 만화 없이 카드부터.
// 화면에 보일 파트 이름(서버 partTitle과 같은 규칙)
export const partName = (p: number) => (p > 300 ? `사자성어 ${p % 100}회` : p > 100 ? `${Math.floor(p / 100)}단계 ${p % 100}회` : `파트 ${p}`);
export const toonSrc = (part: number) => `/kvocab/${String(part).padStart(3, "0")}.webp`;
export function Toon({ part }: { part: number }) {
  const [big, setBig] = useState(false);
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={toonSrc(part)} alt={`${partName(part)} 만화`} onError={() => setBad(true)} onClick={() => setBig(true)}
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

// 단어 카드: 누를 때마다 단어 → 뜻·원래 예문 → (콘텐츠가 있으면) 비슷한 말·반대말·같이 쓰는 말 → 영어
function Cards({ words, start, onDone, doneLabel }: Any) {
  const [i, setI] = useState(0);
  // 열리는 단계: 뜻·예문 → (콘텐츠가 있으면) 비슷한 말·반대말 → (영어 짝이 있으면) 영어. 12/21 새 어휘는 영어 없음
  const rel = (w: Any) => !!w?.extra && ["colloc", "syn", "ant", "pair"].some((k) => w.extra[k]?.length);
  const max = (w: Any) => 1 + (rel(w) ? 1 : 0) + (w?.english_word ? 1 : 0);
  const [open, setOpen] = useState<number[]>(() => words.map(() => 0));
  const w = words[i];
  const lv = open[i];
  const seenAll = open.every((x: number, k: number) => x >= max(words[k]));
  const tap = () => setOpen(open.map((x: number, k: number) => (k === i ? Math.min(max(w), x + 1) : x)));
  if (!w) return <Card className="text-center text-slate-500">단어를 준비하고 있어.</Card>;
  const full = lv >= max(w);
  const next = lv === 0 ? "뜻과 예문" : rel(w) && lv === 1 ? "비슷한 말·반대말" : "영어 단어";
  return (
    <div>
      <div className="mb-2 flex gap-1">{words.map((x: Any, k: number) => <span key={k} className={`h-2 flex-1 rounded-full ${open[k] >= max(x) ? "bg-amber-500" : k === i ? "bg-amber-300" : "bg-slate-200"}`} />)}</div>
      <button onClick={tap} className="mb-3 block w-full rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-100 transition active:scale-[0.99]">
        <p className="text-sm font-bold text-slate-400">단어 {start + i}{w.extra?.core && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">⭐ 핵심 단어</span>}</p>
        <p className="my-3 text-center text-4xl font-extrabold tracking-tight">{w.korean_word}{lv >= 1 && w.extra?.hanja && <span className="ml-2 text-2xl font-semibold text-slate-400">{w.extra.hanja}</span>}</p>
        {lv >= 1 && <MeaningBox w={w} />}
        {rel(w) && lv >= 2 && <RelBox x={w.extra} />}
        {w.english_word && lv >= max(w) && <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-200">
          <span className="text-2xl">🔤</span><span onClick={(e) => e.stopPropagation()}><SayWord word={w.english_word} /></span>
        </div>}
        {!full && <p className="mt-4 text-center text-base font-semibold text-amber-600">👆 눌러서 {next} 보기</p>}
      </button>
      <div className="flex gap-2">
        <Btn kind="sub" size="lg" disabled={i === 0} onClick={() => setI(i - 1)}>← 앞</Btn>
        {i < words.length - 1
          ? <Btn size="lg" className="flex-1" disabled={!full} onClick={() => setI(i + 1)}>{!full ? "카드를 끝까지 열어 봐" : "다음 단어 →"}</Btn>
          : <Btn size="lg" className="flex-1" disabled={!seenAll} onClick={onDone}>{seenAll ? `${doneLabel} →` : "카드를 끝까지 열어 봐"}</Btn>}
      </div>
    </div>
  );
}

// 뜻: 사전식 뜻(있으면) + 쉬운 뜻 + 원래 예문
function MeaningBox({ w }: Any) {
  const dict = w.extra?.dict;
  return <div className="mt-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
    {dict && <p className="text-xl font-semibold leading-relaxed">📖 {dict}</p>}
    <p className={dict ? "mt-1 text-lg text-slate-600" : "text-xl font-semibold leading-relaxed"}>{dict ? "쉽게 말하면: " : "📖 "}{w.meaning_ko}</p>
    <p className="mt-2 text-lg leading-relaxed text-slate-700">✏️ <Mark text={w.example_sentence} mark={w.example_blank} /></p>
  </div>;
}

// 비슷한 말·반대말·견줘 볼 말·자주 같이 쓰는 말
function RelBox({ x }: Any) {
  const row = (icon: string, label: string, list: Any[], tone: string) => list?.length ? <div className={`rounded-xl p-3 ${tone}`}>
    <p className="text-sm font-bold text-slate-500">{icon} {label}</p>
    {list.map((r: Any) => <p key={r.w} className="text-lg leading-relaxed"><b>{r.w}</b>{r.diff ? <span className="text-slate-600"> · {r.diff}</span> : null}</p>)}
  </div> : null;
  return <div className="mt-3 grid gap-2">
    {x.colloc?.length > 0 && <div className="rounded-xl bg-lime-50 p-3"><p className="text-sm font-bold text-slate-500">🔗 자주 같이 쓰는 말</p><p className="flex flex-wrap gap-1.5 pt-1">{x.colloc.map((c: string) => <span key={c} className="rounded-full bg-white px-3 py-1 text-lg font-semibold ring-1 ring-lime-200">{c}</span>)}</p></div>}
    {row("🟰", "비슷한 말", x.syn, "bg-emerald-50")}
    {row("↔️", "반대말", x.ant, "bg-rose-50")}
    {row("⚖️", "헷갈리기 쉬운 말", x.pair, "bg-violet-50")}
  </div>;
}

// 틀렸을 때 다시 보는 작은 카드(뜻 + 비슷한 말·반대말)
function MiniCard({ w }: Any) {
  if (!w) return null;
  return <div className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-amber-200">
    <p className="text-sm font-bold text-amber-700">📇 {w.korean_word} 카드 다시 보기</p>
    <MeaningBox w={w} />
    {w.extra && <RelBox x={w.extra} />}
  </div>;
}

function Mark({ text, mark }: { text: string; mark?: string | null }) {
  if (!mark || !text.includes(mark)) return <>{text}</>;
  const parts = text.split(mark);
  return <>{parts.map((p, k) => <span key={k}>{p}{k < parts.length - 1 && <b className="text-amber-700 underline decoration-amber-300 decoration-4 underline-offset-4">{mark}</b>}</span>)}</>;
}

const KIND: Record<string, string> = { A: "뜻", B: "비슷한 말·반대말", C: "글 속 단서", D: "글 속 뜻", E: "어울리는 상황", F: "헷갈리는 말 구별" };

// 4지선다 문제를 한 문제씩. 답하면 바로 ⭕/❌와 단어 카드.
// 파고들기(deep)는 틀리면 카드를 보고 한 번 더, 두 번째도 틀리면 정답과 풀이
function ChoiceRun({ qs, stage, sid, api, say, wordOf, setQ, onDone, doneLabel, onFinished }: Any) {
  const firstOpen = qs.findIndex((q: Any) => !answered(q));
  const [i, setI] = useState(firstOpen === -1 ? Math.max(0, qs.length - 1) : firstOpen);
  const [v, setV] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  if (!qs.length) return onDone ? <Btn size="lg" className="w-full" onClick={onDone}>{doneLabel} →</Btn> : null;
  const q = qs[i];
  const allDone = qs.every(answered);
  const retrying = !answered(q) && (q.tries ?? []).length > 0;
  const wrongBefore = retrying ? q.tries[0].picked : null;
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api("kvocab.answer", { session_id: sid, stage, qid: q.id, picked: v });
      setQ(stage, r.q); setV(null);
      if (r.retry) say("앗, 아쉬워! 카드를 보고 한 번 더 골라 봐");
      if (r.finished) await onFinished?.(r);
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
  };
  const w = wordOf(q.word_id);
  const item = q.type === "item" || q.type === "deep";
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">{qs.map((x: Any, k: number) => {
        const tone = answered(x) ? (x.correct ? "bg-emerald-500 text-white" : "bg-rose-400 text-white") : k === i ? "bg-amber-500 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200";
        const can = answered(x) || k === (firstOpen === -1 ? k : firstOpen);
        return <button key={x.id} disabled={!can} onClick={() => { setI(k); setV(null); }} className={`h-11 w-11 rounded-full text-lg font-bold ${tone} ${k === i ? "ring-4 ring-amber-200" : ""} disabled:opacity-40`}>{k + 1}</button>;
      })}</div>
      <Card className="mb-3">
        <p className="mb-1 text-sm font-bold text-slate-400">{i + 1} / {qs.length}{item ? <> · {w?.korean_word ?? q.prompt} · {KIND[q.rtype] ?? ""}</> : <> · {q.ask}</>}</p>
        {item ? <>
          {q.text && <div className="mb-3 rounded-2xl bg-slate-50 p-4 text-lg leading-relaxed ring-1 ring-slate-200">📄 {q.text}</div>}
          <p className="mb-4 text-xl font-bold leading-relaxed">{q.ask}</p>
        </> : <p className={`mb-4 font-bold leading-relaxed ${q.type === "blank" || q.type === "word" ? "text-xl" : q.type === "ox" ? "text-2xl" : "text-3xl"}`} lang={q.type === "en_ko" ? "en" : undefined}>{q.prompt}{q.type === "en_ko" && <Speak word={q.prompt} />}</p>}
        {retrying && <div className="mb-3 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">
          <p className="text-lg font-bold text-amber-800">🤔 다시 생각해 보자! 아래 카드를 보고 한 번 더 골라 봐.</p>
          <MiniCard w={w} />
        </div>}
        <div className={`grid gap-2 ${item ? "" : "sm:grid-cols-2"}`}>{q.options.map((o: string, k: number) => {
          const done = answered(q);
          const tone = done
            ? k === q.answer ? "bg-emerald-50 ring-2 ring-emerald-400" : k === q.picked || k === q.first_pick ? "bg-rose-50 ring-2 ring-rose-300" : "bg-slate-50 opacity-60"
            : k === wrongBefore ? "bg-rose-50 opacity-50 ring-1 ring-rose-200" : v === k ? "bg-amber-100 ring-2 ring-amber-400" : "bg-slate-50 ring-1 ring-slate-200 hover:bg-amber-50";
          return <button key={k} data-opt={k} disabled={done || busy || k === wrongBefore} onClick={() => setV(k)} className={`min-h-14 rounded-2xl px-4 py-2 text-left text-lg font-semibold leading-snug transition ${tone}`} lang={q.type === "ko_en" ? "en" : undefined}>{done && k === q.answer ? "⭕ " : done && (k === q.picked || k === q.first_pick) ? "❌ " : k === wrongBefore ? "✖ " : ""}{o}</button>;
        })}</div>
        {answered(q) && <div className={`mt-3 rounded-2xl p-4 ring-1 ${q.correct ? "bg-emerald-50 ring-emerald-200" : q.picked === q.answer ? "bg-amber-50 ring-amber-200" : "bg-rose-50 ring-rose-200"}`}>
          <p className="text-xl font-bold">{q.correct ? "⭕ 맞았어!" : stage === "deep" && q.picked === q.answer ? "⭕ 두 번째에 찾았어! 초록색이 정답이야" : "❌ 아쉬워! 초록색이 정답이야"}</p>
          {q.explain && <p className="mt-1 text-lg leading-relaxed text-slate-700">💡 {q.explain}</p>}
          {w && !item && <WordLine w={w} />}
          {!q.correct && (stage === "final" || stage === "warmup") && <p className="mt-1 text-base text-slate-500">이 단어는 다음 시간 복습에 먼저 나와.</p>}
        </div>}
      </Card>
      <div className="flex gap-2">
        {!answered(q) && <Btn size="lg" className="flex-1" disabled={v === null || busy} onClick={submit}>{retrying ? "한 번 더 답 내기" : "답 내기"}</Btn>}
        {answered(q) && i < qs.length - 1 && <Btn size="lg" className="flex-1" onClick={() => { setI(firstOpen === -1 ? i + 1 : firstOpen); setV(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>다음 문제 →</Btn>}
        {answered(q) && i === qs.length - 1 && allDone && onDone && <Btn size="lg" className="flex-1" onClick={onDone}>{doneLabel} →</Btn>}
        {answered(q) && i === qs.length - 1 && !allDone && <Btn size="lg" className="flex-1" onClick={() => setI(firstOpen)}>안 푼 문제로 →</Btn>}
      </div>
    </div>
  );
}

// 문장 만들기: 핵심 단어 2개로 한 문장씩. 내면 부모님이 읽고 한마디 남겨 줘
function WriteRun({ g, sid, api, say, wordOf, reload }: Any) {
  const qs: Any[] = g.write ?? [];
  const results: Any[] = g.write_results ?? [];
  const [text, setText] = useState<Record<string, string>>(() => Object.fromEntries(qs.map((q) => [q.id, ""])));
  const [busy, setBusy] = useState(false);
  const sent = results.length > 0;
  const wordByName = (name: string) => g.words.find((w: Any) => w.korean_word === name) ?? null;
  const ready = qs.every((q) => (text[q.id] ?? "").trim().length >= 4);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api("kvocab.submit_write", { session_id: sid, answers: qs.map((q) => ({ question_id: q.id, answer: text[q.id] })) });
      const c = (r.coins ?? []).map((k: Any) => `+${k.xp}`).join(" ");
      say(`문장 냈어! 부모님이 읽어 볼 거야${c ? ` · 코인 ${c}` : ""}`);
      await reload();
    } catch (e) { say(e instanceof Error ? e.message : "다시 해 줘"); } finally { setBusy(false); }
  };
  void wordOf;
  return <div>
    <Card className="mb-3 bg-fuchsia-50 text-lg ring-fuchsia-200">✍️ 마지막! 핵심 단어로 내 문장을 만들어 보자. 상황을 읽고, 단어를 넣어서 한 문장으로 써 봐.</Card>
    {qs.map((q, k) => {
      const r = results.find((x) => x.question_id === q.id);
      const w = q.word ? wordByName(q.word) : null;
      return <Card key={q.id} className="mb-3">
        <p className="text-sm font-bold text-slate-400">문장 {k + 1} · ⭐ {q.word}</p>
        <p className="mb-2 text-xl font-bold leading-relaxed">{q.prompt}</p>
        {w?.extra?.colloc?.length > 0 && !sent && <p className="mb-2 text-base text-slate-600">🔗 이렇게 같이 써: {w.extra.colloc.join(" · ")}</p>}
        {sent ? <div className="rounded-2xl bg-slate-50 p-4 text-lg ring-1 ring-slate-200">
          <p>📝 {r?.answer}</p>
          <p className={`mt-2 font-semibold ${r?.pending ? "text-slate-500" : r?.correct ? "text-emerald-700" : "text-rose-600"}`}>{r?.pending ? "⏳ 부모님이 읽어 보는 중이야" : r?.correct ? (r.more ? "⭕ 좋아! 조금 더 다듬어 보자" : "⭕ 잘 썼어!") : "🔁 다시 써 보자(오답 탭에 있어)"}</p>
          {(r?.feedback ?? []).map((f: string, i: number) => <p key={i} className="mt-1 text-slate-700">💬 {f}</p>)}
        </div>
          : <textarea value={text[q.id] ?? ""} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} rows={3} maxLength={400} placeholder={`'${q.word}'를 넣어서 써 봐`} className="w-full rounded-2xl bg-white p-4 text-xl leading-relaxed ring-2 ring-fuchsia-200 focus:outline-none focus:ring-fuchsia-400" />}
      </Card>;
    })}
    {!sent && <Btn size="lg" className="w-full" disabled={!ready || busy} onClick={submit}>{ready ? "문장 내기 ✓" : "두 문장을 다 써 봐"}</Btn>}
  </div>;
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

// 짝 맞추기: 왼쪽 국어 단어를 누르고 오른쪽 짝(비슷한 말, 또는 영어 단어)을 누르면 짝이 된다
const PAIR_TONE = ["bg-amber-200", "bg-sky-200", "bg-violet-200", "bg-lime-200"];
function Match({ q, sid, api, say, setQ, onDone, nextLabel }: Any) {
  const done = answered(q);
  const en = q.by !== "syn";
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
            return <button key={k} disabled={done} onClick={() => pickRight(k)} className={`min-h-16 rounded-2xl px-3 text-lg font-semibold ${tone}`} lang={en ? "en" : undefined}>{r}</button>;
          })}</div>
        </div>
        {done && <div className={`mt-3 rounded-2xl p-4 ring-1 ${q.correct ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-200"}`}>
          <p className="text-xl font-bold">{q.correct ? (en ? "⭕ 다 맞혔어! 소리도 들어 봐" : "⭕ 다 맞혔어!") : "❌ 틀린 짝이 있어. 정답은 이거야"}</p>
          {q.left.map((l: Any, k: number) => <p key={k} className="text-lg">{q.right_each?.[k] ? "⭕" : "❌"} {l.text} {en ? "=" : "≈"} <b lang={en ? "en" : undefined}>{q.right[q.answer[k]]}</b>{en && /[A-Za-z]/.test(q.right[q.answer[k]]) && <Speak word={q.right[q.answer[k]]} />}</p>)}
        </div>}
      </Card>
      {!done ? <Btn size="lg" className="w-full" disabled={!full} onClick={submit}>{full ? "확인하기" : "짝을 다 맞춰 봐"}</Btn>
        : <Btn size="lg" className="w-full" onClick={onDone}>{nextLabel ?? "마무리 퀴즈 풀기"} →</Btn>}
    </div>
  );
}

// 내 기록 > 다시 보기: 끝낸 회차의 만화와 단어 카드를 한꺼번에 펼쳐 본다(읽기만, 기록·코인 안 바뀜)
export function KVocabReview({ part, api }: { part: number; api: Any }) {
  const [words, setWords] = useState<Any[] | null>(null);
  useEffect(() => { api("kvocab.cards", { part_number: part }).then(setWords).catch(() => setWords([])); }, [api, part]);
  return (
    <div>
      <h2 className="mb-3 text-2xl font-extrabold text-amber-800">📚 어휘 {partName(part)}</h2>
      <div className="mb-4"><Toon part={part} /></div>
      {words === null ? <Loading /> : !words.length ? <Card className="text-center text-slate-500">단어 카드를 찾지 못했어.</Card> : (
        <div className="grid gap-3">{words.map((w: Any, k: number) => (
          <div key={w.id ?? k} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <p className="text-sm font-bold text-slate-400">단어 {k + 1}{w.extra?.core && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">⭐ 핵심 단어</span>}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{w.korean_word}{w.extra?.hanja && <span className="ml-2 text-xl font-semibold text-slate-400">{w.extra.hanja}</span>}</p>
            <MeaningBox w={w} />
            {w.extra && <RelBox x={w.extra} />}
            {w.english_word && <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-200"><span className="text-2xl">🔤</span><SayWord word={w.english_word} /></div>}
          </div>))}</div>
      )}
    </div>
  );
}
