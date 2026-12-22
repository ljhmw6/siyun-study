"use client";
import { useEffect, useState, type ReactNode } from "react";

type Kind = "main" | "sub" | "warn" | "ghost" | "soft";
// onClick이 Promise를 돌려주면 끝날 때까지 버튼을 잠가서 연타로 두 번 실행되는 걸 막는다
export function Btn({ children, onClick, kind = "main", disabled, className = "", size = "md" }: { children: ReactNode; onClick?: () => unknown; kind?: Kind; disabled?: boolean; className?: string; size?: "sm" | "md" | "lg" }) {
  const [pending, setPending] = useState(false);
  const k = {
    main: "bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 active:bg-indigo-800",
    sub: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 active:bg-slate-100",
    soft: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:bg-indigo-200",
    warn: "bg-rose-600 text-white hover:bg-rose-700",
    ghost: "bg-transparent text-indigo-600 hover:bg-indigo-50",
  }[kind];
  const s = { sm: "min-h-10 px-3 text-base", md: "min-h-12 px-5 text-lg", lg: "min-h-14 px-7 text-xl" }[size];
  async function click() {
    if (!onClick || pending) return;
    const r = onClick();
    if (r && typeof (r as Promise<unknown>).then === "function") {
      setPending(true);
      try { await r; } catch { /* 호출한 쪽에서 처리 */ } finally { setPending(false); }
    }
  }
  return (
    <button disabled={disabled || pending} onClick={click} className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${s} ${k} ${className}`}>
      {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_8px_24px_-12px_rgba(15,23,42,0.12)] ring-1 ring-slate-100 ${className}`}>{children}</div>;
}
export function H({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-center gap-2">
      <span className="h-5 w-1.5 rounded-full bg-indigo-500" />
      <h2 className="flex-1 text-xl font-bold text-slate-800">{children}</h2>
      {right}
    </div>
  );
}
export function PageTitle({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3">
      <div className="flex-1"><h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>{sub && <p className="mt-0.5 text-slate-500">{sub}</p>}</div>
      {right}
    </div>
  );
}
export type Tab = [key: string, label: string, icon?: string];
// 부모 화면: 위쪽 머리글 안의 탭
export function TopBar({ title, badge, tabs, active, onChange }: { title: string; badge?: string; tabs: Tab[]; active: string; onChange: (k: string) => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto max-w-5xl px-4 pt-3">
        <div className="flex items-center gap-2"><span className="text-xl">📚</span><b className="text-lg text-slate-900">{title}</b>{badge && <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">{badge}</span>}</div>
        <nav className="-mx-1 mt-2 flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none]">
          {tabs.map(([k, label, icon]) => (
            <button key={k} onClick={(e) => { onChange(k); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }} className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-base font-semibold transition-colors ${active === k ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>{icon && <span>{icon}</span>}{label}</button>
          ))}
        </nav>
      </div>
    </header>
  );
}
// 아이 화면: 아래쪽 고정 탭 (태블릿에서 손이 닿기 쉬운 위치)
export function BottomNav({ tabs, active, onChange }: { tabs: Tab[]; active: string; onChange: (k: string) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-24 lg:border-r lg:border-t-0 lg:pb-0">
      <div className="mx-auto flex max-w-3xl lg:h-full lg:flex-col lg:justify-center lg:gap-1">
        {tabs.map(([k, label, icon]) => (
          <button key={k} onClick={() => onChange(k)} className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 font-semibold lg:mx-2 lg:flex-none lg:rounded-2xl lg:py-3 ${active === k ? "lg:bg-indigo-50" : ""} ${active === k ? "text-indigo-600" : "text-slate-400"}`}>
            <span className={`text-2xl transition-transform ${active === k ? "scale-110" : "opacity-70 grayscale"}`}>{icon}</span><span className="whitespace-nowrap text-[12px] tracking-tighter min-[400px]:text-[13px] sm:text-sm sm:tracking-normal">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
/** @deprecated TopBar / BottomNav 사용 */
export function Tabs({ tabs, active, onChange }: { tabs: Tab[]; active: string; onChange: (k: string) => void }) {
  return <TopBar title="" tabs={tabs} active={active} onChange={onChange} />;
}
export function Toast({ msg, onDone }: { msg: string | null; onDone: () => void }) {
  useEffect(() => { if (msg) { const t = setTimeout(onDone, 3500); return () => clearTimeout(t); } }, [msg, onDone]);
  if (!msg) return null;
  return <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8"><div className="rounded-2xl bg-slate-900/95 px-5 py-3 text-center text-lg text-white shadow-xl">{msg}</div></div>;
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
  return <label className="mb-3 block"><span className="mb-1.5 block text-base font-semibold text-slate-600">{label}</span>{children}</label>;
}
export const inputCls = "w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-lg outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100";
export function Pill({ children, tone = "slate", className = "" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "rose" | "indigo" | "sky" | "none"; className?: string }) {
  const t = { slate: "bg-slate-100 text-slate-600", green: "bg-emerald-100 text-emerald-700", amber: "bg-amber-100 text-amber-800", rose: "bg-rose-100 text-rose-700", indigo: "bg-indigo-100 text-indigo-700", sky: "bg-sky-100 text-sky-700", none: "" }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 align-middle text-sm font-semibold ${t} ${className}`}>{children}</span>;
}
export function Empty({ icon = "🌱", children }: { icon?: string; children: ReactNode }) {
  return <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 p-6 text-center text-slate-500"><div className="mb-1 text-3xl">{icon}</div>{children}</div>;
}
export function Loading() {
  return <div className="flex justify-center p-10"><span className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" /></div>;
}
export function Stat({ label, value, icon, onClick, tone = "indigo" }: { label: string; value: ReactNode; icon?: string; onClick?: () => void; tone?: "indigo" | "rose" | "amber" | "emerald" | "sky" }) {
  const t = { indigo: "bg-indigo-50 text-indigo-600", rose: "bg-rose-50 text-rose-600", amber: "bg-amber-50 text-amber-600", emerald: "bg-emerald-50 text-emerald-600", sky: "bg-sky-50 text-sky-600" }[tone];
  const body = (<><div className="flex items-center gap-2"><span className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${t}`}>{icon}</span><span className="text-slate-500">{label}</span></div><p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p></>);
  return <Card className="p-4">{onClick ? <button onClick={onClick} className="w-full text-left">{body}</button> : body}</Card>;
}
export function Progress({ value, max, tone = "indigo" }: { value: number; max: number; tone?: "indigo" | "emerald" }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${tone === "emerald" ? "bg-emerald-500" : "bg-indigo-500"}`} style={{ width: `${pct}%` }} /></div>;
}
// 모달(겹쳐 뜨는 창) 공통 모양
export const overlayCls = "fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm";
export const sheetCls = "mx-auto my-6 rounded-3xl bg-white p-6 shadow-2xl";
export function Segmented({ items, active, onChange }: { items: [string, string][]; active: string; onChange: (k: string) => void }) {
  return (
    // 휴대폰 폭에서는 여러 줄로 꺾이지 않고 옆으로 밀어서 보게 한다
    <div className="mb-4 flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-slate-200/60 p-1 [scrollbar-width:none] sm:inline-flex sm:flex-wrap sm:overflow-visible">
      {items.map(([k, l]) => <button key={k} onClick={(e) => { onChange(k); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); }} className={`min-h-10 shrink-0 whitespace-nowrap rounded-xl px-4 text-base font-semibold transition ${active === k ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>{l}</button>)}
    </div>
  );
}
export const DAY_KO = ["일", "월", "화", "수", "목", "금", "토"];
export function fmtDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_KO[d.getDay()]})`;
}
