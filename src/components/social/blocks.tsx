// 사회 개념 설명 블록: 영어 문법 블록(text·card·rule·points·table·fold·motto)에 사회용 블록을 더한다.
//  img: 삽화 {src, caption?, alt?} · question: 오늘의 핵심 질문 {body} · vocab: 사회 어휘 카드 {items:[{word, meaning, tip?}]}
//  fact: 사실과 해석 구분 {fact, opinion?}
import { useState, type ReactNode } from "react";
import { Block, Rich } from "@/components/grammar/blocks";

type Any = any;

function Img({ b }: { b: Any }) {
  const [bad, setBad] = useState(false);
  if (bad) return <p className="rounded-2xl bg-slate-50 p-4 text-center text-slate-500">그림을 불러오지 못했어.</p>;
  return (
    <figure className="rounded-2xl bg-white p-2 ring-1 ring-slate-200">
      <a href={b.src} target="_blank" rel="noreferrer"><img src={b.src} alt={b.alt ?? b.caption ?? "삽화"} onError={() => setBad(true)} className="mx-auto max-h-[60vh] w-auto max-w-full rounded-xl object-contain" /></a>
      {b.caption && <figcaption className="mt-2 px-2 text-center text-base text-slate-600"><Rich text={b.caption} /></figcaption>}
    </figure>
  );
}

function Vocab({ items }: { items: Any[] }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((v, i) => (
        <button key={i} type="button" onClick={() => setOpen({ ...open, [i]: !open[i] })} className={`min-h-24 rounded-2xl p-4 text-left ring-1 transition active:scale-[0.99] ${open[i] ? "bg-amber-50 ring-amber-300" : "bg-white ring-slate-200"}`}>
          <p className="text-xl font-extrabold text-amber-800">{v.word}</p>
          {open[i] ? <>
            <p className="mt-1 text-lg leading-relaxed"><Rich text={v.meaning} /></p>
            {v.tip && <p className="mt-1 text-base text-slate-500">💡 <Rich text={v.tip} /></p>}
          </> : <p className="mt-1 text-base text-slate-400">뜻을 먼저 떠올려 보고 눌러 봐</p>}
        </button>
      ))}
    </div>
  );
}

export function SocialBlock({ b }: { b: Any }): ReactNode {
  switch (b?.t) {
    case "img":
      return <Img b={b} />;
    case "question":
      return <div className="rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 p-4 text-white shadow"><p className="text-sm font-bold opacity-90">❓ 오늘의 핵심 질문</p><p className="mt-1 whitespace-pre-wrap text-xl font-extrabold leading-relaxed">{b.body}</p></div>;
    case "vocab":
      return <Vocab items={b.items ?? []} />;
    case "fact":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl bg-sky-50 p-3 ring-1 ring-sky-200"><p className="text-sm font-bold text-sky-700">📊 자료로 알 수 있는 것</p><p className="text-lg leading-relaxed"><Rich text={b.fact} /></p></div>
          {b.opinion && <div className="rounded-2xl bg-rose-50 p-3 ring-1 ring-rose-200"><p className="text-sm font-bold text-rose-700">⚠️ 자료만으로는 단정할 수 없는 것</p><p className="text-lg leading-relaxed"><Rich text={b.opinion} /></p></div>}
        </div>
      );
    default:
      return <Block b={b} />;
  }
}

export function SocialSection({ s }: { s: Any }) {
  return (
    <div>
      <h3 className="mb-3 text-2xl font-extrabold text-slate-900">{s.title}</h3>
      <div className="grid grid-cols-1 gap-3">{(s.blocks ?? []).map((b: Any, i: number) => <SocialBlock key={i} b={b} />)}</div>
    </div>
  );
}
