"use client";
// 시윤랩 아이 화면 공통 조각
import { useState, type ReactNode } from "react";
import { STAGES, STATUS_LABEL, STATUS_TONE, type Coach } from "@/lib/lab";

// ---------- 공통 ----------
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</section>;
}
export function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <div className="mb-3 mt-6 flex items-center gap-2"><h2 className="flex-1 text-lg font-bold tracking-tight text-slate-800">{children}</h2>{right}</div>;
}
export function StatusChip({ s }: { s: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${STATUS_TONE[s] ?? "bg-slate-100"}`}>{STATUS_LABEL[s] ?? s}</span>;
}
export function Soon({ title, step }: { title: string; step: string }) {
  return <Panel className="mt-2"><h1 className="mb-2 text-2xl font-extrabold">{title}</h1><p className="text-slate-600">{step}</p></Panel>;
}
export function Scale({ value, onChange, labels }: { value: number | null; onChange: (v: number) => void; labels: [string, string] }) {
  return (
    <div>
      <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => onChange(n)} className={`min-h-11 flex-1 rounded-xl text-lg font-bold ${value === n ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{n}</button>)}</div>
      <div className="mt-1 flex justify-between text-xs text-slate-500"><span>{labels[0]}</span><span>{labels[1]}</span></div>
    </div>
  );
}
// 규칙 코치: 질문을 한 번에 하나씩 보여 준다
export function CoachBox({ items, onFocus }: { items: Coach[]; onFocus?: (field?: string) => void }) {
  const [i, setI] = useState(0);
  if (!items.length) return <div className="rounded-2xl bg-teal-50 p-4 text-teal-900 ring-1 ring-teal-200"><b>질문 코치</b><p className="mt-1">지금은 더 물어볼 게 없어. 준비됐으면 내 봐.</p></div>;
  const at = i % items.length;
  const c = items[at];
  return (
    <div className="rounded-2xl bg-slate-900 p-4 text-white">
      <div className="flex items-center gap-2 text-sm text-teal-300"><b>질문 코치</b><span className="text-slate-400">{at + 1} / {items.length}</span></div>
      <p className="mt-1.5 text-lg font-semibold leading-snug">{c.q}</p>
      {c.why && <p className="mt-1 text-sm text-slate-300">{c.why}</p>}
      <div className="mt-3 flex gap-2">
        {c.field && onFocus && <button onClick={() => onFocus(c.field)} className="min-h-10 rounded-xl bg-teal-400 px-3 font-semibold text-slate-900">그 칸으로 가기</button>}
        {items.length > 1 && <button onClick={() => setI(at + 1)} className="min-h-10 rounded-xl bg-white/10 px-3 font-semibold">다른 질문</button>}
      </div>
    </div>
  );
}
export function StageBar({ status }: { status: string }) {
  const map: Record<string, number> = { proposal: 1, approval: 2, on_hold: 2, rejected: 2, planning: 3, execution: 4, checkpoint: 5, finalization: 6, reflection: 7, done: 8, stopped: -1 };
  const at = map[status] ?? 0;
  return (
    <ol className="flex gap-1 overflow-x-auto pb-1">
      {STAGES.map(([k, l], n) => (
        <li key={k} className={`flex min-w-16 flex-1 flex-col items-center rounded-lg px-1 py-1.5 text-center text-xs font-semibold ${n < at ? "bg-teal-100 text-teal-800" : n === at ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"}`}>{l}</li>
      ))}
    </ol>
  );
}

