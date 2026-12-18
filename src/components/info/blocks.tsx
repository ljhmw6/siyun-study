"use client";
// 정보 설명 블록: 사회·문법 블록에 정보용 블록을 더한다.
//  story: 이야기로 시작 {title?, body}
//  code: 파이썬 코드 {code, run?: 직접 돌려 볼 수 있게, stdin?: 미리 넣어 둘 입력, note?}
//  think: 먼저 생각해 보고 눌러서 확인 {q, a}
//  steps: 같이 풀어 보기(한 단계씩 열기) {title?, q, steps:[...], answer?}
import { useState, type ReactNode } from "react";
import { Rich } from "@/components/grammar/blocks";
import { SocialBlock } from "@/components/social/blocks";
import { PyEditor } from "@/components/info/python";

type Any = any;

function CodeBlock({ b }: { b: Any }) {
  const [code, setCode] = useState<string>(b.code ?? "");
  if (b.run) return (
    <div>
      {b.title && <p className="mb-1 text-lg font-bold">{b.title}</p>}
      <PyEditor value={code} onChange={setCode} stdinDefault={b.stdin ?? ""} height={Math.min(12, Math.max(3, code.split("\n").length + 1))} />
      {b.note && <p className="mt-1 text-base text-slate-600">👉 <Rich text={b.note} /></p>}
    </div>
  );
  return (
    <div>
      {b.title && <p className="mb-1 text-lg font-bold">{b.title}</p>}
      <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-lg leading-relaxed text-emerald-100" lang="en">{b.code}</pre>
      {b.out && <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-100 p-3 font-mono text-base text-slate-700"><span className="mr-2 text-sm font-sans font-bold text-slate-400">실행 결과</span>{"\n"}{b.out}</pre>}
      {b.note && <p className="mt-1 text-base text-slate-600">👉 <Rich text={b.note} /></p>}
    </div>
  );
}

function Think({ b }: { b: Any }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-violet-50 p-4 ring-1 ring-violet-200">
      <p className="text-sm font-bold text-violet-700">🤔 잠깐, 먼저 생각해 봐</p>
      <p className="mt-1 whitespace-pre-wrap text-xl font-semibold leading-relaxed"><Rich text={b.q} /></p>
      {open ? <p className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 text-lg leading-relaxed"><Rich text={b.a} /></p>
        : <button type="button" onClick={() => setOpen(true)} className="mt-2 min-h-12 rounded-xl bg-white px-4 text-lg font-bold text-violet-700 ring-1 ring-violet-300">생각했으면 눌러 봐</button>}
    </div>
  );
}

function Steps({ b }: { b: Any }) {
  const steps: string[] = b.steps ?? [];
  const [n, setN] = useState(0);
  const done = n >= steps.length;
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-sky-200">
      <p className="text-sm font-bold text-sky-700">🧩 {b.title ?? "같이 풀어 보기"}</p>
      <p className="mt-1 whitespace-pre-wrap text-xl font-semibold leading-relaxed"><Rich text={b.q} /></p>
      {b.code && <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-lg text-emerald-100" lang="en">{b.code}</pre>}
      <ol className="mt-3 grid gap-2">{steps.slice(0, n).map((s, i) => <li key={i} className="flex gap-2 rounded-xl bg-sky-50 p-3 text-lg leading-relaxed"><span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-sm font-bold text-white">{i + 1}</span><span className="whitespace-pre-wrap"><Rich text={s} /></span></li>)}</ol>
      {done ? b.answer && <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-lg font-bold text-emerald-800 ring-1 ring-emerald-200">✅ <Rich text={b.answer} /></p>
        : <button type="button" onClick={() => setN(n + 1)} className="mt-2 min-h-12 w-full rounded-xl bg-sky-600 px-4 text-lg font-bold text-white">{n === 0 ? "첫 단계 보기" : "다음 단계 보기"} ({n}/{steps.length})</button>}
    </div>
  );
}

export function InfoBlock({ b }: { b: Any }): ReactNode {
  switch (b?.t) {
    case "story":
      return <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-white p-4 ring-1 ring-sky-200">{b.title && <p className="mb-1 text-lg font-bold text-sky-800">📖 {b.title}</p>}<p className="whitespace-pre-wrap text-lg leading-relaxed"><Rich text={b.body} /></p></div>;
    case "code":
      return <CodeBlock b={b} />;
    case "think":
      return <Think b={b} />;
    case "steps":
      return <Steps b={b} />;
    default:
      return <SocialBlock b={b} />;
  }
}

export function InfoSection({ s }: { s: Any }) {
  return (
    <div>
      <h3 className="mb-3 text-2xl font-extrabold text-slate-900">{s.title}</h3>
      <div className="grid grid-cols-1 gap-3">{(s.blocks ?? []).map((b: Any, i: number) => <InfoBlock key={i} b={b} />)}</div>
    </div>
  );
}
