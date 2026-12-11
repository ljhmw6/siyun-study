"use client";
// 아이 화면 문제 입력·보기(공부·오답·영어 문법에서 같이 씀)
import { useState } from "react";
import { inputCls } from "@/components/ui";

type Any = any;

export function QView({ q }: Any) {
  const choices: string[] = q?.choices?.options ?? q?.choices ?? [];
  if (!choices.length) return null;
  return <div className="grid gap-2">{choices.map((c: string, i: number) => <div key={i} className="rounded-2xl bg-slate-50 px-4 py-3 text-lg ring-1 ring-slate-200"><b className="mr-2">{"①②③④⑤⑥⑦⑧"[i] ?? i + 1}</b>{c}</div>)}</div>;
}

export function QInput({ q, v, set, locked }: Any) {
  const choices: string[] = q.choices?.options ?? q.choices ?? [];
  if (q.qtype === "mc" || q.qtype === "choice") {
    const multi = q.data?.multi;
    return <div className="grid gap-2">{choices.map((c: string, i: number) => {
      const on = multi ? (v ?? []).includes(i) : v === i;
      return <button key={i} disabled={locked} onClick={() => set(multi ? (on ? v.filter((x: number) => x !== i) : [...(v ?? []), i]) : i)} className={`min-h-14 rounded-2xl px-4 text-left text-lg transition ${on ? "bg-indigo-600 text-white shadow" : "bg-slate-50 ring-1 ring-slate-200 hover:bg-slate-100"}`}><b className="mr-2">{"①②③④⑤⑥⑦⑧"[i] ?? i + 1}</b>{c}</button>;
    })}</div>;
  }
  if (q.qtype === "classify") {
    const cats: string[] = q.data?.categories ?? [];
    // 낱말마다 갈래 버튼을 한 번 누르면 고르기(패드에서 목록 열기 없이). 다시 누르면 취소
    return <div className="grid gap-2">{choices.map((c: string) => <div key={c} className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-200"><span className="min-w-[8rem] flex-1 px-1 text-lg">{c}</span><div className="flex flex-wrap gap-1.5">{cats.map((k) => {
      const on = v?.[c] === k;
      return <button key={k} type="button" disabled={locked} onClick={() => { const nv = { ...(v ?? {}) }; if (on) delete nv[c]; else nv[c] = k; set(nv); }} className={`min-h-12 min-w-[4.5rem] rounded-xl px-3 text-lg font-semibold transition active:scale-95 ${on ? "bg-indigo-600 text-white shadow" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}>{k}</button>;
    })}</div></div>)}</div>;
  }
  if (q.qtype === "steps") {
    const n = q.data?.steps ?? 2;
    return <div className="grid gap-2">{Array.from({ length: n }, (_, i) => <input key={i} disabled={locked} className={inputCls} placeholder={`${i + 1}단계`} value={v?.[i] ?? ""} onChange={(e) => { const nv = [...(v ?? [])]; nv[i] = e.target.value; set(nv); }} />)}</div>;
  }
  // 문장 배열(영어 문법): 낱말 조각을 눌러 순서대로 붙인다. 답은 문장 글자로 낸다
  if (Array.isArray(q.data?.tiles) && q.data.tiles.length) return <TileInput tiles={q.data.tiles} v={v} set={set} locked={locked} />;
  if (q.subject === "writing") return <textarea disabled={locked} rows={3} lang="en" spellCheck={false} autoCorrect="off" autoCapitalize="sentences" className={inputCls + " text-xl"} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="Write your sentence here." />;
  if (q.qtype === "essay" && q.data?.frame) return <FrameInput v={v} set={set} locked={locked} />;
  if (q.qtype === "essay" || q.qtype === "data" || q.qtype === "sentence") return <textarea disabled={locked} rows={q.qtype === "sentence" ? 2 : 5} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="내 생각을 써 봐" />;
  return <input disabled={locked} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="답" />;
}

// 과학 서술형 쓰기 틀: 주장(답) → 근거(관찰·자료) → 이유(과학 개념). 한 글로 합쳐서 낸다
const FRAME = [["주장", "내 답은?"], ["근거", "그렇게 생각한 관찰이나 자료는? (표·그림의 숫자나 사실)"], ["이유", "그 근거가 왜 답을 뒷받침해? (과학 개념으로)"]] as const;
function FrameInput({ v, set, locked }: Any) {
  const parts: string[] = FRAME.map(([k]) => { const m = new RegExp(`(?:^|\n)${k}: ([\\s\\S]*?)(?=\n(?:주장|근거|이유): |$)`).exec(String(v ?? "")); return m ? m[1] : ""; });
  const upd = (i: number, t: string) => { const p = [...parts]; p[i] = t; set(p.every((x) => !x.trim()) ? "" : FRAME.map(([k], j) => `${k}: ${p[j]}`).join("\n")); };
  return <div className="grid gap-2">{FRAME.map(([k, hint], i) => <label key={k} className="block"><span className="mb-1 block font-bold text-indigo-700">{i + 1}. {k}</span><textarea disabled={locked} rows={2} className={inputCls} value={parts[i]} placeholder={hint} onChange={(e) => upd(i, e.target.value)} /></label>)}</div>;
}

// 낱말 조각 배열: 누른 순서대로 문장이 된다. 붙인 조각을 누르면 다시 뺀다
function TileInput({ tiles, v, set, locked }: Any) {
  const [order0, setOrder] = useState<number[]>([]);
  const order = v ? order0 : []; // 답이 비면(다음 문제) 조각도 처음으로
  const put = (o: number[]) => { setOrder(o); set(o.length ? o.map((i) => tiles[i]).join(" ") : ""); };
  return (
    <div>
      <div className="mb-2 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl bg-indigo-50/60 p-3 ring-1 ring-indigo-100" lang="en">
        {order.length ? order.map((i, k) => <button key={k} type="button" disabled={locked} onClick={() => put(order.filter((_, j) => j !== k))} className="min-h-12 rounded-xl bg-indigo-600 px-3 text-xl font-semibold text-white shadow active:scale-95">{tiles[i]}</button>) : <span className="text-slate-400">아래 조각을 순서대로 눌러 봐</span>}
      </div>
      <div className="flex flex-wrap gap-2" lang="en">{tiles.map((t: string, i: number) => order.includes(i) ? null : <button key={i} type="button" disabled={locked} onClick={() => put([...order, i])} className="min-h-12 rounded-xl bg-white px-3 text-xl font-semibold text-slate-800 ring-1 ring-slate-300 active:scale-95">{t}</button>)}</div>
    </div>
  );
}

// 영어 단어 발음 듣기: 패드에 들어 있는 음성(크롬 TTS)을 쓴다. 보통 속도 / 천천히
export function SayWord({ word }: Any) {
  const [ok] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  if (!ok) return null;
  const say = (rate: number) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-US"; u.rate = rate;
    const v = synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en-us")) ?? synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en"));
    if (v) u.voice = v;
    synth.speak(u);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <b className="text-2xl text-teal-700" lang="en">{word}</b>
      <button type="button" onClick={() => say(0.9)} className="min-h-12 rounded-2xl bg-teal-100 px-4 font-semibold text-teal-800 active:scale-95">🔊 발음 듣기</button>
      <button type="button" onClick={() => say(0.55)} className="min-h-12 rounded-2xl bg-slate-100 px-4 font-semibold text-slate-700 active:scale-95">🐢 천천히</button>
    </div>
  );
}
