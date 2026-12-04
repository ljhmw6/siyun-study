"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Field, inputCls } from "./ui";

type Any = any;
export type Col = { k: string; label: string; type?: "text" | "number" | "bool" | "time" | "date" | "days" | "json" | "textarea" | "select"; options?: string[]; show?: boolean };
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function Crud({ api, table, cols, title, order = "created_at", defaults = {}, keyField = "id", eq }: { api: (op: string, a?: Any) => Promise<Any>; table: string; cols: Col[]; title: string; order?: string; defaults?: Any; keyField?: string; eq?: Any }) {
  const [rows, setRows] = useState<Any[]>([]);
  const [edit, setEdit] = useState<Any | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => { try { setRows(await api("crud.list", { table, order, eq })); } catch (e) { setErr((e as Error).message); } }, [api, table, order, eq]);
  useEffect(() => { load(); }, [load]);
  async function save() {
    try {
      const row: Any = { ...edit };
      for (const c of cols) if (c.type === "json" && typeof row[c.k] === "string") row[c.k] = row[c.k] ? JSON.parse(row[c.k]) : null;
      for (const c of cols) if ((c.type === "number") && row[c.k] === "") row[c.k] = null;
      await api("crud.save", { table, row }); setEdit(null); setErr(null); load();
    } catch (e) { setErr((e as Error).message); }
  }
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between"><h3 className="text-lg font-bold">{title}</h3><Btn kind="sub" onClick={() => setEdit({ ...defaults })}>＋ 추가</Btn></div>
      {err && <p className="mb-2 rounded bg-rose-50 p-2 text-rose-700">{err}</p>}
      <div className="grid gap-2">
        {rows.map((r) => (
          <Card key={r[keyField]} className="flex items-center gap-3">
            <div className="flex-1 text-base">{cols.filter((c) => c.show !== false).slice(0, 5).map((c) => <span key={c.k} className="mr-3"><span className="text-slate-400">{c.label} </span>{fmt(r[c.k], c)}</span>)}</div>
            <Btn kind="ghost" onClick={() => setEdit({ ...r, ...Object.fromEntries(cols.filter((c) => c.type === "json").map((c) => [c.k, r[c.k] == null ? "" : JSON.stringify(r[c.k], null, 1)])) })}>수정</Btn>
            <Btn kind="ghost" onClick={async () => { if (confirm("지울까요?")) { await api("crud.delete", { table, id: r[keyField] }); load(); } }}>삭제</Btn>
          </Card>
        ))}
        {!rows.length && <p className="text-slate-400">아직 없어요</p>}
      </div>
      {edit && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-black/40 p-4">
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-4">
            <h3 className="mb-3 text-lg font-bold">{title}</h3>
            {cols.map((c) => (
              <Field key={c.k} label={c.label}>
                {c.type === "bool" ? <input type="checkbox" className="h-6 w-6" checked={!!edit[c.k]} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.checked })} />
                  : c.type === "days" ? <div className="flex gap-1">{DAYS.map((d, i) => { const on = (edit[c.k] ?? []).includes(i); return <button key={i} type="button" onClick={() => setEdit({ ...edit, [c.k]: on ? edit[c.k].filter((x: number) => x !== i) : [...(edit[c.k] ?? []), i].sort() })} className={`h-11 w-11 rounded-full ${on ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{d}</button>; })}</div>
                    : c.type === "select" ? <select className={inputCls} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value || null })}><option value="">-</option>{c.options!.map((o) => <option key={o}>{o}</option>)}</select>
                      : c.type === "textarea" || c.type === "json" ? <textarea rows={c.type === "json" ? 5 : 4} className={inputCls + (c.type === "json" ? " font-mono text-sm" : "")} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value })} />
                        : <input className={inputCls} type={c.type === "number" ? "number" : c.type === "time" ? "time" : c.type === "date" ? "date" : "text"} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value })} />}
              </Field>
            ))}
            {err && <p className="mb-2 text-rose-700">{err}</p>}
            <div className="flex gap-2"><Btn onClick={save}>저장</Btn><Btn kind="sub" onClick={() => { setEdit(null); setErr(null); }}>닫기</Btn></div>
          </div>
        </div>
      )}
    </div>
  );
}
function fmt(v: Any, c: Col) {
  if (v == null) return "-";
  if (c.type === "bool") return v ? "예" : "아니오";
  if (c.type === "days") return (v as number[]).map((d) => DAYS[d]).join("");
  if (c.type === "json") return JSON.stringify(v).slice(0, 40);
  return String(v).slice(0, 40);
}
