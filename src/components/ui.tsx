"use client";
import { useEffect, useState, type ReactNode } from "react";

export function Btn({ children, onClick, kind = "main", disabled, className = "" }: { children: ReactNode; onClick?: () => void; kind?: "main" | "sub" | "warn" | "ghost"; disabled?: boolean; className?: string }) {
  const k = { main: "bg-indigo-600 text-white", sub: "bg-slate-200 text-slate-800", warn: "bg-rose-600 text-white", ghost: "bg-transparent text-indigo-700 underline" }[kind];
  return <button disabled={disabled} onClick={onClick} className={`min-h-12 rounded-xl px-5 py-2 text-lg font-semibold disabled:opacity-40 ${k} ${className}`}>{children}</button>;
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 ${className}`}>{children}</div>;
}
export function H({ children }: { children: ReactNode }) { return <h2 className="mb-2 mt-4 text-xl font-bold text-slate-800">{children}</h2>; }
export function Tabs({ tabs, active, onChange }: { tabs: [string, string][]; active: string; onChange: (k: string) => void }) {
  return (
    <nav className="sticky top-0 z-10 flex gap-1 overflow-x-auto bg-slate-100 p-2">
      {tabs.map(([k, label]) => (
        <button key={k} onClick={() => onChange(k)} className={`min-h-12 shrink-0 rounded-xl px-4 text-lg font-semibold ${active === k ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}>{label}</button>
      ))}
    </nav>
  );
}
export function Toast({ msg, onDone }: { msg: string | null; onDone: () => void }) {
  useEffect(() => { if (msg) { const t = setTimeout(onDone, 3500); return () => clearTimeout(t); } }, [msg, onDone]);
  if (!msg) return null;
  return <div className="fixed inset-x-4 bottom-6 z-50 rounded-xl bg-slate-900 p-4 text-center text-lg text-white shadow-lg">{msg}</div>;
}
export function useAsync() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  async function run<T>(fn: () => Promise<T>, ok?: string): Promise<T | undefined> {
    setBusy(true);
    try { const r = await fn(); if (ok) setMsg(ok); return r; }
    catch (e) { setMsg((e as Error).message); }
    finally { setBusy(false); }
  }
  return { busy, msg, setMsg, run };
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="mb-3 block"><span className="mb-1 block text-base font-semibold text-slate-600">{label}</span>{children}</label>;
}
export const inputCls = "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg";
export function Pill({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "rose" | "indigo" }) {
  const t = { slate: "bg-slate-100 text-slate-700", green: "bg-emerald-100 text-emerald-800", amber: "bg-amber-100 text-amber-800", rose: "bg-rose-100 text-rose-800", indigo: "bg-indigo-100 text-indigo-800" }[tone];
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${t}`}>{children}</span>;
}
