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
  // OX 판단(12/18 지향: 문제 형식 다양화). 보기 ["O","X"], 답은 보기 번호(0=O, 1=X)
  if ((q.qtype === "mc" || q.qtype === "choice") && q.data?.form === "ox") {
    return <div className="grid grid-cols-2 gap-3">{["O", "X"].map((c, i) => <button key={c} type="button" disabled={locked} onClick={() => set(i)} style={{ fontSize: "3rem", lineHeight: 1 }} className={`min-h-24 rounded-3xl font-black transition active:scale-95 ${v === i ? (i === 0 ? "bg-sky-600 text-white shadow" : "bg-rose-600 text-white shadow") : "bg-slate-50 ring-1 ring-slate-200 " + (i === 0 ? "text-sky-600" : "text-rose-600")}`}>{c}</button>)}</div>;
  }
  if (q.qtype === "mc" || q.qtype === "choice") {
    const multi = q.data?.multi;
    return <div className="grid gap-2">{choices.map((c: string, i: number) => {
      const on = multi ? (v ?? []).includes(i) : v === i;
      return <button key={i} disabled={locked} onClick={() => set(multi ? (on ? v.filter((x: number) => x !== i) : [...(v ?? []), i]) : i)} className={`min-h-14 rounded-2xl px-4 text-left text-lg transition ${on ? "bg-indigo-600 text-white shadow" : "bg-slate-50 ring-1 ring-slate-200 hover:bg-slate-100"}`}><b className="mr-2">{"①②③④⑤⑥⑦⑧"[i] ?? i + 1}</b>{c}</button>;
    })}</div>;
  }
  // 연결하기: 오른쪽 설명(categories)을 가·나·다… 목록으로 보여 주고, 왼쪽 낱말마다 기호 버튼을 고른다. 답은 설명 글 그대로(채점은 classify와 같음)
  if (q.qtype === "classify" && q.data?.form === "match") {
    const cats: string[] = q.data?.categories ?? [];
    const mark = (i: number) => "가나다라마바사아"[i] ?? String(i + 1);
    return <div className="grid gap-3">
      <div className="grid gap-1.5 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">{cats.map((k, i) => <div key={k} className="text-lg"><b className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-base text-white">{mark(i)}</b>{k}</div>)}</div>
      {choices.map((c: string) => <div key={c} className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-200"><span className="min-w-[8rem] flex-1 px-1 text-lg font-semibold">{c}</span><div className="flex flex-wrap gap-1.5">{cats.map((k, i) => {
        const on = v?.[c] === k;
        return <button key={k} type="button" disabled={locked} onClick={() => { const nv = { ...(v ?? {}) }; if (on) delete nv[c]; else nv[c] = k; set(nv); }} className={`min-h-12 min-w-12 rounded-xl px-3 text-xl font-bold transition active:scale-95 ${on ? "bg-indigo-600 text-white shadow" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}>{mark(i)}</button>;
      })}</div></div>)}
    </div>;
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
  if (Array.isArray(q.data?.tiles) && q.data.tiles.length) return q.data?.form === "order" ? <OrderInput tiles={q.data.tiles} v={v} set={set} locked={locked} /> : <TileInput tiles={q.data.tiles} v={v} set={set} locked={locked} />;
  if (q.subject === "writing") return <textarea disabled={locked} rows={3} lang="en" spellCheck={false} autoCorrect="off" autoCapitalize="sentences" className={inputCls + " text-xl"} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="Write your sentence here." />;
  // 과학 서술형(data.frame): 12/16부터 주장·근거·이유 칸을 나누지 않고 한 칸에 한 번에 쓴다(지향 12/15, 시윤이가 나눠 쓰기 힘들어함)
  if (q.qtype === "essay" && q.data?.frame) return <textarea disabled={locked} rows={6} className={inputCls + " text-lg leading-relaxed"} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="내 답은 … 왜냐하면 … 그래서 …" />;
  if (q.qtype === "essay" || q.qtype === "data" || q.qtype === "sentence") return <textarea disabled={locked} rows={q.qtype === "sentence" ? 2 : 5} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="내 생각을 써 봐" />;
  return <input disabled={locked} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="답" />;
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

// 순서 배열(과정·원리): 조각을 위에서부터 차례로 눌러 쌓는다. 답은 조각을 공백으로 이은 글(채점은 accept)
function OrderInput({ tiles, v, set, locked }: Any) {
  const [order0, setOrder] = useState<number[]>([]);
  const order = v ? order0 : [];
  const put = (o: number[]) => { setOrder(o); set(o.length ? o.map((i) => tiles[i]).join(" ") : ""); };
  return (
    <div className="grid gap-3">
      <div className="grid min-h-16 gap-1.5 rounded-2xl bg-indigo-50/60 p-3 ring-1 ring-indigo-100">
        {order.length ? order.map((i, k) => <button key={k} type="button" disabled={locked} onClick={() => put(order.filter((_, j) => j !== k))} className="flex min-h-12 items-center gap-2 rounded-xl bg-indigo-600 px-3 text-left text-lg font-semibold text-white shadow active:scale-95"><b className="rounded-lg bg-white/25 px-2">{k + 1}</b>{tiles[i]}</button>) : <span className="text-slate-400">먼저 일어나는 것부터 차례로 눌러 봐</span>}
      </div>
      <div className="grid gap-1.5">{tiles.map((t: string, i: number) => order.includes(i) ? null : <button key={i} type="button" disabled={locked} onClick={() => put([...order, i])} className="min-h-12 rounded-xl bg-white px-3 text-left text-lg text-slate-800 ring-1 ring-slate-300 active:scale-95">{t}</button>)}</div>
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
