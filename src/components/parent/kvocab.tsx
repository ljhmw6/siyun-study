"use client";
// 부모 화면: 국어×영어 어휘(화·금, 회당 8단어) 진행·회차 기록·자주 틀리는 단어·파트별 단어 상태
import { useCallback, useEffect, useState } from "react";
import { Toon } from "../kvocab/session";
import { Btn, Card, Loading, Pill, Progress, Segmented, overlayCls, sheetCls } from "../ui";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const WS: Record<string, [string, "slate" | "sky" | "amber" | "green" | "rose"]> = {
  new: ["처음", "slate"], learning: ["다시 익히는 중", "rose"], review: ["복습 중", "sky"], mastered: ["익힘", "green"],
};
const STEP: Record<string, string> = { warmup: "워밍업", cards1: "카드 1~4", check1: "미니 체크", cards2: "카드 5~8", check2: "짝 맞추기", final: "마무리 퀴즈", done: "완료" };
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const kst = (ts: string | null) => (ts ? new Date(new Date(ts).getTime() + 9 * 3600e3).toISOString().slice(0, 10) : null);
const TYPE: Record<string, string> = { ko_en: "국어→영어", en_ko: "영어→뜻", blank: "예문 빈칸", meaning: "뜻 고르기", match: "짝 맞추기" };

export function KVocabAdmin({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [view, setView] = useState("sessions");
  const [part, setPart] = useState<number | null>(null);
  const load = useCallback(async () => setO(await api("kvocab.overview")), [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return <Loading />;
  const c = o.counts;
  const total = c.new + c.learning + c.review + c.mastered;
  return (
    <>
      <p className="text-slate-500">화·금, 한 번에 8단어(어휘집 파트 1개). 워밍업 복습 → 카드 4개씩 두 묶음(묶음마다 미니 체크) → 마무리 퀴즈 8문제. 못 끝내면 다음 파트로 넘어가지 않아요.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-sm text-slate-500">진행</p><p className="text-3xl font-extrabold text-amber-600">{o.done_parts}<span className="text-lg text-slate-400"> / 100 파트</span></p><Progress value={o.done_parts} max={100} /><p className="mt-1 text-xs text-slate-400">단어를 넣은 파트 {o.loaded_parts}개 (1~{o.max_part})</p></Card>
        <Card className="p-4"><p className="text-sm text-slate-500">다음 파트</p><p className="text-2xl font-bold">{o.current_part ? `파트 ${o.current_part}` : "넣은 단어 다 함"}</p>{o.current_part && <button className="text-sm font-semibold text-amber-700 underline" onClick={() => setPart(o.current_part)}>단어 미리 보기</button>}</Card>
        <Card className="p-4"><p className="text-sm text-slate-500">단어 상태 ({total}개)</p>
          <div className="mt-1 flex flex-wrap gap-1.5">{Object.entries(WS).map(([k, [label, tone]]) => <Pill key={k} tone={tone}>{label} {c[k] ?? 0}</Pill>)}</div>
          <p className="mt-1 text-xs text-slate-400">지금 복습할 단어 {o.due}개 → 다음 회차 워밍업에 나와요</p></Card>
      </div>
      <div className="mt-4"><Segmented items={[["sessions", "회차 기록"], ["weak", "자주 틀리는 단어"], ["parts", "파트별 단어"]]} active={view} onChange={setView} /></div>

      {view === "sessions" && <div className="mt-3 grid gap-2">{[...o.sessions].reverse().map((s: Any) => (
        <button key={s.id} onClick={() => setPart(s.part_number)} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-amber-50">
          <span className="flex-1 font-semibold">파트 {s.part_number}</span>
          {s.warmup_total ? <span className="text-sm text-slate-600">워밍업 {s.warmup_correct ?? "-"}/{s.warmup_total}</span> : null}
          {s.final_total ? <span className="text-sm font-semibold text-slate-700">마무리 {s.final_correct}/{s.final_total}</span> : null}
          <Pill tone={s.status === "done" ? "green" : "sky"}>{s.status === "done" ? "완료" : STEP[s.step] ?? s.step}</Pill>
          <span className="text-sm text-slate-400">{md(s.date ?? kst(s.started_at))}</span>
        </button>
      ))}{!o.sessions.length && <Card className="text-slate-500">아직 시작한 회차가 없어요. 첫 회차는 12/15(화)예요.</Card>}</div>}

      {view === "weak" && <div className="mt-3 grid gap-2">{o.weak.map((w: Any) => (
        <Card key={w.word_id} className="flex flex-wrap items-center gap-2 p-4">
          <span className="min-w-0 flex-1"><b className="text-lg">{w.korean_word}</b>{w.english_word && <span className="ml-2 text-sky-700" lang="en">{w.english_word}</span>}<span className="block text-sm text-slate-500">{w.meaning_ko}</span></span>
          <span className="text-sm text-slate-400">파트 {w.part_number}</span>
          <Pill tone={WS[w.status]?.[1] ?? "slate"}>{WS[w.status]?.[0]}</Pill>
          <Pill tone="rose">{w.wrong_count}번 틀림</Pill>
        </Card>
      ))}{!o.weak.length && <Card className="text-slate-500">아직 틀린 단어가 없어요.</Card>}</div>}

      {view === "parts" && <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">{Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
        const s = o.sessions.find((x: Any) => x.part_number === n && x.status === "done");
        const has = n <= o.max_part;
        return <button key={n} disabled={!has} onClick={() => setPart(n)} className={`h-12 rounded-xl text-base font-bold ${s ? "bg-emerald-500 text-white" : n === o.current_part ? "bg-amber-400 text-white" : has ? "bg-white ring-1 ring-slate-200" : "bg-slate-100 text-slate-300"}`}>{n}</button>;
      })}</div>}

      {part !== null && <PartDetail part={part} api={api} say={say} onClose={() => { setPart(null); load(); }} />}
    </>
  );
}

function PartDetail({ part, api, say, onClose }: Any) {
  const [d, setD] = useState<Any>(null);
  const load = useCallback(async () => setD(await api("kvocab.part", { part_number: part })), [api, part]);
  useEffect(() => { load(); }, [load]);
  const s = d?.sessions?.[d.sessions.length - 1];
  const wordOf = (id: string) => d?.words.find((w: Any) => w.id === id);
  return (
    <div className={overlayCls} onClick={onClose}>
      <div className={sheetCls + " max-w-3xl"} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-2"><h2 className="flex-1 text-2xl font-extrabold">파트 {part}</h2><Btn kind="sub" size="sm" onClick={onClose}>닫기 ✕</Btn></div>
        {!d ? <Loading /> : <>
          <div className="mb-3"><Toon part={part} /></div>
          <div className="grid gap-2">{d.words.map((w: Any) => (
            <div key={w.id} className={`rounded-2xl p-3 ring-1 ${w.active ? "bg-white ring-slate-200" : "bg-slate-50 opacity-60 ring-slate-100"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-6 font-bold text-slate-400">{w.seq}</span>
                <b className="text-lg">{w.korean_word}</b>{w.english_word && <span className="text-sky-700" lang="en">{w.english_word}</span>}
                <span className="flex-1" />
                {w.progress && <Pill tone={WS[w.progress.status]?.[1] ?? "slate"}>{WS[w.progress.status]?.[0]}</Pill>}
                {w.progress?.wrong_count > 0 && <Pill tone="rose">{w.progress.wrong_count}번 틀림</Pill>}
                {w.progress?.next_review_at && <span className="text-xs text-slate-400">{new Date(w.progress.next_review_at) <= new Date() ? "다음 회차에 복습" : `다음 복습 ${md(kst(w.progress.next_review_at))}`}</span>}
                <Btn kind="ghost" size="sm" onClick={async () => { await api("kvocab.word_active", { id: w.id, active: !w.active }); say(w.active ? "이 단어를 뺐어요(아직 안 연 회차부터)" : "다시 넣었어요"); load(); }}>{w.active ? "빼기" : "다시 넣기"}</Btn>
              </div>
              <p className="pl-8 text-slate-700">{w.meaning_ko}</p>
              <p className="pl-8 text-sm text-slate-500">예문: {w.example_sentence}</p>
            </div>
          ))}</div>
          {s && <div className="mt-4">
            <p className="mb-2 font-bold">이 파트 풀이 기록 <span className="text-sm font-normal text-slate-400">{md(kst(s.started_at))} · {s.status === "done" ? "완료" : STEP[s.step]}</span></p>
            {(["warmup", "check1", "check2", "final"] as const).map((k) => (s[k] ?? []).length > 0 && (
              <div key={k} className="mb-2 rounded-xl bg-slate-50 p-3">
                <p className="mb-1 text-sm font-bold text-slate-500">{{ warmup: "워밍업 복습", check1: "미니 체크(뜻)", check2: "미니 체크(짝)", final: "마무리 퀴즈" }[k]}</p>
                {s[k].map((q: Any) => <QRow key={q.id} q={q} w={wordOf(q.word_id)} />)}
              </div>
            ))}
          </div>}
        </>}
      </div>
    </div>
  );
}

function QRow({ q, w }: Any) {
  const done = q.picked !== undefined && q.picked !== null;
  if (q.type === "match") return <p className="text-sm">{TYPE.match}: {done ? (q.correct ? "⭕ 다 맞힘" : `❌ ${q.left.filter((_: Any, k: number) => !q.right_each?.[k]).map((l: Any) => l.text).join(", ")} 틀림`) : "아직"}</p>;
  return (
    <p className="text-sm">
      {done ? (q.correct ? "⭕" : "❌") : "·"} <span className="text-slate-400">[{TYPE[q.type] ?? q.type}]</span> {w ? <b>{w.korean_word}</b> : q.prompt}
      {done && !q.correct && <span className="text-rose-600"> · 고른 답: {q.options[q.picked]}</span>}
    </p>
  );
}
