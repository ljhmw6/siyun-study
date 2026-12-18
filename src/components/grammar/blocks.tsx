// 영어 문법 개념 설명 블록(콘텐츠 JSON → 화면). 아이 화면과 부모 미리보기에서 같이 쓴다.
import { useState, type ReactNode } from "react";

type Any = any;

// 문장 성분 색과 이름
export const ROLE: Record<string, { label: string; cls: string }> = {
  S: { label: "주어", cls: "bg-sky-100 text-sky-800 ring-sky-300" },
  V: { label: "동사", cls: "bg-rose-100 text-rose-800 ring-rose-300" },
  O: { label: "목적어", cls: "bg-amber-100 text-amber-800 ring-amber-300" },
  IO: { label: "~에게", cls: "bg-orange-100 text-orange-800 ring-orange-300" },
  C: { label: "보어", cls: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  M: { label: "꾸밈말", cls: "bg-violet-100 text-violet-800 ring-violet-300" },
  X: { label: "", cls: "bg-slate-100 text-slate-700 ring-slate-300" },
};

// **굵게** 표시만 지원
export function Rich({ text }: { text: string }) {
  // **굵게**, `코드`(정보 과목)
  const parts = String(text ?? "").split(/(\*\*[^*]+\*\*|`[^`\n]+`)/g);
  return <>{parts.map((p, i) => p.startsWith("**") && p.endsWith("**") ? <b key={i} className="text-indigo-700">{p.slice(2, -2)}</b> : p.length > 2 && p.startsWith("`") && p.endsWith("`") ? <code key={i} lang="en" className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.95em] text-rose-700">{p.slice(1, -1)}</code> : <span key={i}>{p}</span>)}</>;
}

function Parts({ parts, big }: { parts: Any[]; big?: boolean }) {
  return (
    <div className="flex flex-wrap items-end gap-1.5" lang="en">
      {parts.map((p: Any, i: number) => {
        const r = ROLE[p.r] ?? ROLE.X;
        return <span key={i} className="inline-flex flex-col items-center"><span className={`rounded-xl px-2.5 py-1 font-semibold ring-1 ${big ? "text-2xl" : "text-xl"} ${r.cls}`}>{p.w}</span>{(p.l ?? r.label) && <span className="mt-0.5 text-xs font-semibold text-slate-500">{p.l ?? r.label}</span>}</span>;
      })}
    </div>
  );
}

const TONE: Record<string, string> = {
  indigo: "bg-indigo-50 ring-indigo-200", amber: "bg-amber-50 ring-amber-200", emerald: "bg-emerald-50 ring-emerald-200",
  rose: "bg-rose-50 ring-rose-200", sky: "bg-sky-50 ring-sky-200", slate: "bg-white ring-slate-200",
};

export function Block({ b }: { b: Any }): ReactNode {
  switch (b?.t) {
    case "text":
      return <p className="whitespace-pre-wrap text-lg leading-relaxed text-slate-800"><Rich text={b.body} /></p>;
    case "card":
      return <div className={`rounded-2xl p-4 ring-1 ${TONE[b.tone ?? "slate"] ?? TONE.slate}`}>{b.title && <p className="mb-1 text-lg font-bold">{b.title}</p>}<p className="whitespace-pre-wrap text-lg leading-relaxed"><Rich text={b.body} /></p></div>;
    case "rule":
      return <div className="rounded-2xl border-l-8 border-indigo-500 bg-indigo-50 p-4"><p className="text-sm font-bold text-indigo-600">📌 꼭 기억해</p><p className="whitespace-pre-wrap text-xl font-bold leading-relaxed text-slate-900"><Rich text={b.body} /></p></div>;
    case "points":
      return <div>{b.title && <p className="mb-1 text-lg font-bold">{b.title}</p>}<ul className="grid gap-1.5">{(b.items ?? []).map((x: string, i: number) => <li key={i} className="flex gap-2 text-lg leading-relaxed"><span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">{i + 1}</span><span><Rich text={x} /></span></li>)}</ul></div>;
    case "table":
      return (
        <div>
          {b.title && <p className="mb-1 text-lg font-bold">{b.title}</p>}
          <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
            <table className="w-full text-center text-lg [word-break:keep-all]">
              {b.head && <thead><tr className="bg-indigo-600 text-white">{b.head.map((h: string, i: number) => <th key={i} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>}
              <tbody>{(b.rows ?? []).map((r: string[], ri: number) => <tr key={ri} className={ri % 2 ? "bg-slate-50" : "bg-white"}>{r.map((c, ci) => <td key={ci} className={`border-t border-slate-100 px-3 py-2 ${ci === 0 ? "font-semibold" : ""}`} lang={/^[\x00-\x7F]+$/.test(c) ? "en" : undefined}><Rich text={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
          {b.note && <p className="mt-1 text-slate-500"><Rich text={b.note} /></p>}
        </div>
      );
    case "pattern":
      return (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          {b.title && <p className="mb-2 text-lg font-bold">{b.title}</p>}
          <Parts parts={b.parts ?? []} big />
          {b.ko && <p className="mt-2 text-lg text-slate-600">{b.ko}</p>}
          {b.note && <p className="mt-1 text-slate-500"><Rich text={b.note} /></p>}
        </div>
      );
    case "example":
      return (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          {b.level && <p className="mb-1 text-sm font-bold text-slate-400">{b.level === "apply" ? "조금 더 어려운 예문" : "기본 예문"}</p>}
          {b.parts ? <Parts parts={b.parts} /> : <p className="text-2xl font-semibold" lang="en">{b.en}</p>}
          {b.ko && <p className="mt-1 text-lg text-slate-600">{b.ko}</p>}
          {b.why && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-base text-amber-900">💡 <Rich text={b.why} /></p>}
        </div>
      );
    case "compare":
      return (
        <div className="grid gap-2 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2">
          <div className="rounded-xl bg-rose-50 p-3"><p className="text-sm font-bold text-rose-600">❌ 틀린 문장</p><p className="text-xl line-through decoration-rose-400" lang="en">{b.wrong}</p></div>
          <div className="rounded-xl bg-emerald-50 p-3"><p className="text-sm font-bold text-emerald-700">⭕ 맞는 문장</p><p className="text-xl font-semibold" lang="en">{b.right}</p></div>
          {b.why && <p className="text-base text-slate-600 sm:col-span-2">👉 <Rich text={b.why} /></p>}
        </div>
      );
    case "fold":
      return <Fold title={b.title} blocks={b.blocks ?? []} />;
    case "motto":
      return <div className="rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 p-4 text-center text-xl font-extrabold text-white shadow"><Rich text={b.body} /></div>;
    default:
      return null;
  }
}

function Fold({ title, blocks }: { title: string; blocks: Any[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200">
      <button type="button" onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between px-4 text-left text-lg font-bold text-slate-700">{title}<span>{open ? "▲ 접기" : "▼ 펼쳐 보기"}</span></button>
      {open && <div className="grid grid-cols-1 gap-3 px-4 pb-4">{blocks.map((b, i) => <Block key={i} b={b} />)}</div>}
    </div>
  );
}

export function Section({ s }: { s: Any }) {
  return (
    <div>
      <h3 className="mb-3 text-2xl font-extrabold text-slate-900">{s.title}</h3>
      <div className="grid grid-cols-1 gap-3">{(s.blocks ?? []).map((b: Any, i: number) => <Block key={i} b={b} />)}</div>
    </div>
  );
}
