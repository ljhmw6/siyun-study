"use client";
// 과학 KPSO 학습 자료(12/14~): 학습 먼저 → 개념 확인 8문제 → 서술형 2문제. 아이 화면과 부모 미리보기에서 같이 쓴다.
// 블록은 사회·문법 블록에 과학용을 더한다:
//  think {q, a}: 🤔 생각해 보기(누르면 답) · tip {body}: 💡 · warn {body}: ✏️ 실험·문제 풀 때 주의 · imgs {items:[{src,caption}]}: 그림 두세 개 나란히
//  conds {items:[{icon,title,body}]}: 조건 카드 묶음
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rich } from "@/components/grammar/blocks";
import { SocialBlock } from "@/components/social/blocks";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

function Pic({ src, caption, tall }: { src: string; caption?: string; tall?: boolean }) {
  const [bad, setBad] = useState(false);
  return (
    <figure className="flex flex-col rounded-2xl bg-white p-2 ring-1 ring-slate-200">
      {bad ? <p className="flex h-40 items-center justify-center text-slate-400">그림을 불러오지 못했어</p>
        : <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={caption ?? "그림"} onError={() => setBad(true)} className={`mx-auto w-full rounded-xl object-contain ${tall ? "max-h-80" : "h-56 sm:h-60"}`} /></a>}
      {caption && <figcaption className="mt-2 px-1 text-center text-base leading-snug text-slate-600"><Rich text={caption} /></figcaption>}
    </figure>
  );
}

function Think({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-violet-50 p-4 ring-1 ring-violet-200">
      <p className="text-lg font-bold text-violet-800">🤔 <Rich text={q} /></p>
      {open ? <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed text-slate-800"><Rich text={a} /></p>
        : <button type="button" onClick={() => setOpen(true)} className="mt-2 min-h-11 rounded-xl bg-white px-4 font-semibold text-violet-700 ring-1 ring-violet-300">먼저 생각해 보고 눌러 봐 👀</button>}
    </div>
  );
}

export function SciBlock({ b }: { b: Any }): ReactNode {
  switch (b?.t) {
    case "think":
      return <Think q={b.q} a={b.a} />;
    case "tip":
      return <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-relaxed ring-1 ring-amber-200">💡 <Rich text={b.body} /></div>;
    case "warn":
      return <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-relaxed ring-1 ring-sky-200">✏️ <Rich text={b.body} /></div>;
    case "img":
      return <Pic src={b.src} caption={b.caption} tall />;
    case "imgs":
      return <div className={`grid gap-2 ${(b.items ?? []).length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>{(b.items ?? []).map((x: Any, i: number) => <Pic key={i} src={x.src} caption={x.caption} />)}</div>;
    case "conds":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {(b.items ?? []).map((x: Any, i: number) => (
            <div key={i} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <span className="text-3xl">{x.icon}</span>
              <div><p className="text-lg font-bold">{x.title}</p><p className="text-base leading-relaxed text-slate-600"><Rich text={x.body} /></p></div>
            </div>
          ))}
        </div>
      );
    default:
      return <SocialBlock b={b} />;
  }
}

// 학습 본문(섹션 + 오늘 꼭 기억할 것)
export function SciLessonBody({ l }: { l: Any }) {
  return (
    <div className="grid gap-6">
      {(l.sections ?? []).map((s: Any, i: number) => (
        <section key={s.key ?? i}>
          <h3 className="mb-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900"><span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-lg text-white">{i + 1}</span>{s.title}</h3>
          {s.lead && <p className="mb-3 text-lg text-slate-600"><Rich text={s.lead} /></p>}
          <div className="grid grid-cols-1 gap-3">{(s.blocks ?? []).map((b: Any, j: number) => <SciBlock key={j} b={b} />)}</div>
        </section>
      ))}
      {(l.summary ?? []).length > 0 && (
        <div className="rounded-2xl border-l-8 border-emerald-500 bg-emerald-50 p-4">
          <p className="mb-2 text-lg font-extrabold text-emerald-800">📌 오늘 꼭 기억할 것</p>
          <ul className="grid gap-1.5">{l.summary.map((x: string, i: number) => <li key={i} className="flex gap-2 text-lg leading-relaxed"><span className="text-emerald-600">✔</span><span><Rich text={x} /></span></li>)}</ul>
        </div>
      )}
      {l.source_ref && <p className="text-sm text-slate-400">📄 {l.source_ref}</p>}
    </div>
  );
}

// 아이 화면: 학습 먼저. 다 읽으면 onDone(읽은 초)
export function SciLesson({ l, nQ, onDone }: { l: Any; nQ: number; onDone: (seconds: number) => Promise<void> | void }) {
  const t0 = useRef(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => { t0.current = Date.now(); window.scrollTo({ top: 0 }); }, []);
  return (
    <div>
      <div className="mb-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 p-4 text-white shadow">
        <p className="text-sm font-bold opacity-90">🔬 과학 · {l.day === 1 ? "첫날" : "둘째 날"}</p>
        <p className="text-2xl font-extrabold">{l.title}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-base font-semibold">
          <span className="rounded-full bg-white px-3 py-1 text-emerald-700">① 오늘 학습 (약 {l.minutes ?? 8}분)</span>
          <span className="rounded-full bg-white/25 px-3 py-1">② 개념 확인 {nQ}문제</span>
          <span className="rounded-full bg-white/25 px-3 py-1">③ 서술형</span>
        </div>
      </div>
      <SciLessonBody l={l} />
      <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await onDone(Math.round((Date.now() - t0.current) / 1000)); } finally { setBusy(false); } }}
        className="mt-6 flex min-h-16 w-full items-center justify-center rounded-2xl bg-emerald-600 text-xl font-extrabold text-white shadow active:scale-[0.99] disabled:opacity-60">
        다 읽었어 → 개념 확인 {nQ}문제 풀기
      </button>
    </div>
  );
}

// 문제 화면 위에 접어 두는 '오늘 학습 다시 보기'
export function SciLessonFold({ l, open }: { l: Any; open?: boolean }) {
  return (
    <details className="mb-3 rounded-2xl bg-emerald-50 ring-1 ring-emerald-200" open={open}>
      <summary className="flex min-h-14 cursor-pointer items-center px-4 text-lg font-bold text-emerald-800">📖 오늘 학습 {open ? "먼저 읽기" : "다시 보기"} · {l.title}</summary>
      <div className="min-w-0 overflow-hidden rounded-b-2xl bg-white p-4"><SciLessonBody l={l} /></div>
    </details>
  );
}
