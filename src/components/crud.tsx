"use client";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { Btn, Card, Empty, Field, inputCls, overlayCls, Pill, sheetCls } from "./ui";

type Any = any;
// options: 값 목록 또는 [값, 보여 줄 이름] 목록
export type Opt = string | [string, string];
export type Col = {
  k: string; label: string;
  type?: "text" | "number" | "bool" | "time" | "date" | "days" | "json" | "textarea" | "select" | "ref";
  options?: Opt[];
  ref?: { table: string; label: (r: Any) => string; eq?: Any; order?: string; key?: string };
  show?: boolean;        // false면 목록에서 숨김(수정 창에는 나옴)
  hint?: string;         // 수정 창 도움말
  readOnlyExisting?: boolean; // 이미 있는 줄은 고칠 수 없음(코드 등)
  half?: boolean;        // 수정 창에서 반 칸
};
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const optVal = (o: Opt) => (Array.isArray(o) ? o[0] : o);
const optLabel = (o: Opt) => (Array.isArray(o) ? o[1] : o);

type Props = {
  api: (op: string, a?: Any) => Promise<Any>; table: string; cols: Col[]; title: string;
  order?: string; asc?: boolean; defaults?: Any; keyField?: string; eq?: Any;
  rowFilter?: (r: Any) => boolean;      // 보여 줄 줄만 고르기(화면에서만)
  desc?: ReactNode;                     // 제목 아래 설명
  titleKey?: string;                    // 줄 제목으로 쓸 칸(없으면 첫 칸)
  sub?: (r: Any) => ReactNode;          // 줄 아래 작은 글
  icon?: (r: Any) => ReactNode;         // 줄 왼쪽 아이콘·배지
  meta?: (r: Any, label: (k: string) => string) => ReactNode; // 오른쪽 정보(없으면 보이는 칸을 자동으로)
  group?: (r: Any) => string;           // 묶어서 보여 줄 기준
  filterKey?: string;                   // 위쪽 칩으로 거를 칸(select 칸)
  toggleKey?: string;                   // 줄에서 바로 켜고 끌 칸(보통 active)
  canDelete?: boolean;
  addLabel?: string;
  sort?: (a: Any, b: Any) => number;   // 화면에서 다시 정렬
  initialFilter?: string;
};

export function Crud({ api, table, cols, title, order = "created_at", asc, defaults = {}, keyField = "id", eq, desc, titleKey, sub, icon, meta, group, filterKey, toggleKey, canDelete = true, addLabel = "＋ 추가", sort, initialFilter = "", rowFilter }: Props) {
  const [rows, setRows] = useState<Any[]>([]);
  const [edit, setEdit] = useState<Any | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>(initialFilter);
  const [q, setQ] = useState("");
  const [refs, setRefs] = useState<Record<string, Any[]>>({});
  const eqKey = JSON.stringify(eq ?? {});
  const load = useCallback(async () => { try { setRows(await api("crud.list", { table, order, asc, eq: JSON.parse(eqKey) })); } catch (e) { setErr((e as Error).message); } }, [api, table, order, asc, eqKey]);
  useEffect(() => { load(); }, [load]);
  // 다른 표를 가리키는 칸(단원·교재 등)은 이름으로 보여 주고 고르게 한다
  useEffect(() => {
    for (const c of cols) if (c.type === "ref" && c.ref && !refs[c.k]) {
      api("crud.list", { table: c.ref.table, eq: c.ref.eq, order: c.ref.order ?? "created_at" }).then((r: Any[]) => setRefs((x) => ({ ...x, [c.k]: r }))).catch(() => {});
    }
  }, [api, cols, refs]);
  const tk = titleKey ?? cols[0]?.k;
  const colOf = (k: string) => cols.find((c) => c.k === k);
  const show = (k: string, v: Any) => fmt(v, colOf(k), refs[k]);
  const label = (k: string) => colOf(k)?.label ?? k;

  const fcol = filterKey ? colOf(filterKey) : null;
  const fopts = fcol ? [...new Set(rows.filter((r) => !rowFilter || rowFilter(r)).map((r) => r[filterKey!]).filter((v) => v != null))] : [];
  const list = useMemo(() => { const l = rows.filter((r) => (!rowFilter || rowFilter(r)) && (!filter || r[filterKey!] === filter) && (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))); return sort ? [...l].sort(sort) : l; }, [rows, filter, filterKey, q, sort, rowFilter]);
  const groups = useMemo(() => {
    if (!group) return [["", list]] as [string, Any[]][];
    const m = new Map<string, Any[]>();
    for (const r of list) { const g = group(r); m.set(g, [...(m.get(g) ?? []), r]); }
    return [...m.entries()];
  }, [list, group]);

  function open(r: Any | null) {
    setIsNew(!r);
    const base = r ?? { ...defaults, ...(filter && filterKey ? { [filterKey]: filter } : {}) };
    setEdit({ ...base, ...Object.fromEntries(cols.filter((c) => c.type === "json").map((c) => [c.k, base[c.k] == null ? "" : JSON.stringify(base[c.k], null, 1)])) });
    setErr(null);
  }
  async function save() {
    try {
      const row: Any = { ...edit };
      for (const c of cols) if (c.type === "json" && typeof row[c.k] === "string") row[c.k] = row[c.k] ? JSON.parse(row[c.k]) : null;
      for (const c of cols) if ((c.type === "number") && row[c.k] === "") row[c.k] = null;
      for (const c of cols) if ((c.type === "ref" || c.type === "time" || c.type === "date") && row[c.k] === "") row[c.k] = null;
      await api("crud.save", { table, row }); setEdit(null); setErr(null); load();
    } catch (e) { setErr((e as Error).message); }
  }
  async function quickToggle(r: Any) {
    const row = { ...r, [toggleKey!]: !r[toggleKey!] };
    setRows((x) => x.map((y) => (y[keyField] === r[keyField] ? row : y)));
    try { await api("crud.save", { table, row }); } catch (e) { setErr((e as Error).message); load(); }
  }

  const autoMeta = (r: Any) => cols.filter((c) => c.show !== false && c.k !== tk && c.k !== toggleKey && c.k !== filterKey).slice(0, 4).map((c) => {
    const v = r[c.k];
    if (v == null || v === "") return null;
    return <span key={c.k} className="whitespace-nowrap text-sm text-slate-500"><span className="text-slate-400">{c.label}</span> <b className="font-semibold text-slate-700">{show(c.k, v)}</b></span>;
  });

  return (
    <div className="mb-8">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div><h3 className="text-xl font-bold">{title} <span className="text-base font-medium text-slate-400">{rows.length}</span></h3>{desc && <p className="mt-0.5 text-sm text-slate-500">{desc}</p>}</div>
        <Btn kind="soft" onClick={() => open(null)}>{addLabel}</Btn>
      </div>
      {(fopts.length > 1 || rows.length > 15) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {fopts.length > 1 && <>{[["", "전체"] as [string, string], ...fopts.map((v) => [v, show(filterKey!, v)] as [string, string])].map(([v, l]) => <button key={v} onClick={() => setFilter(v)} className={`min-h-9 rounded-full px-3.5 text-sm font-semibold ring-1 ${filter === v ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-600 ring-slate-200"}`}>{l}</button>)}</>}
          {rows.length > 15 && <input className={inputCls + " ml-auto max-w-56 !min-h-9 !py-1.5 text-sm"} placeholder="찾기" value={q} onChange={(e) => setQ(e.target.value)} />}
        </div>
      )}
      {err && !edit && <p className="mb-2 rounded-xl bg-rose-50 p-2 text-rose-700">{err}</p>}
      {!list.length && <Empty icon="🗂️">{rows.length ? "조건에 맞는 항목이 없어요." : "아직 없어요."}</Empty>}
      {groups.map(([g, rs]) => (
        <div key={g} className="mb-3">
          {g && <p className="mb-1.5 mt-3 px-1 text-sm font-bold text-slate-500">{g} <span className="font-medium text-slate-400">{rs.length}</span></p>}
          <Card className="divide-y divide-slate-100 !p-0">
            {rs.map((r) => {
              const off = toggleKey && !r[toggleKey];
              return (
                <div key={r[keyField]} className={`flex items-center gap-3 px-4 py-3 ${off ? "opacity-50" : ""}`}>
                  {icon && <div className="shrink-0">{icon(r)}</div>}
                  <button className="min-w-0 flex-1 text-left" onClick={() => open(r)}>
                    <p className="truncate text-base font-semibold text-slate-800">{show(tk, r[tk]) || "(이름 없음)"}</p>
                    {sub && <div className="mt-0.5 truncate text-sm text-slate-500">{sub(r)}</div>}
                  </button>
                  <div className="hidden flex-wrap items-center justify-end gap-x-3 gap-y-1 md:flex">{meta ? meta(r, label) : autoMeta(r)}</div>
                  {toggleKey && <Switch on={!!r[toggleKey]} onClick={() => quickToggle(r)} />}
                  <button onClick={() => open(r)} className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50">수정</button>
                </div>
              );
            })}
          </Card>
        </div>
      ))}
      {edit && (
        <div className={overlayCls} onClick={(e) => { if (e.target === e.currentTarget) setEdit(null); }}>
          <div className={sheetCls + " max-w-xl"}>
            <h3 className="mb-4 text-xl font-bold">{isNew ? `${title} 추가` : `${title} 수정`}</h3>
            <div className="grid grid-cols-2 gap-x-3">
              {cols.map((c) => {
                const ro = c.readOnlyExisting && !isNew;
                const full = !c.half || c.type === "days" || c.type === "textarea" || c.type === "json";
                return (
                  <div key={c.k} className={full ? "col-span-2" : "col-span-2 sm:col-span-1"}>
                    <Field label={c.label}>
                      {c.type === "bool" ? <Switch on={!!edit[c.k]} onClick={() => setEdit({ ...edit, [c.k]: !edit[c.k] })} />
                        : c.type === "days" ? <div className="flex flex-wrap gap-1">{DAYS.map((d, i) => { const on = (edit[c.k] ?? []).includes(i); return <button key={i} type="button" onClick={() => setEdit({ ...edit, [c.k]: on ? edit[c.k].filter((x: number) => x !== i) : [...(edit[c.k] ?? []), i].sort() })} className={`h-11 w-11 rounded-full font-semibold ${on ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}>{d}</button>; })}</div>
                          : c.type === "select" ? <select disabled={ro} className={inputCls} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value || null })}><option value="">선택 안 함</option>{c.options!.map((o) => <option key={optVal(o)} value={optVal(o)}>{optLabel(o)}</option>)}</select>
                            : c.type === "ref" ? <select disabled={ro} className={inputCls} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value || null })}><option value="">선택 안 함</option>{(refs[c.k] ?? []).map((o) => <option key={o[c.ref!.key ?? "id"]} value={o[c.ref!.key ?? "id"]}>{c.ref!.label(o)}</option>)}</select>
                              : c.type === "textarea" || c.type === "json" ? <textarea rows={c.type === "json" ? 5 : 4} className={inputCls + (c.type === "json" ? " font-mono text-sm" : "")} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value })} />
                                : <input disabled={ro} className={inputCls + (ro ? " bg-slate-50 text-slate-500" : "")} type={c.type === "number" ? "number" : c.type === "time" ? "time" : c.type === "date" ? "date" : "text"} value={edit[c.k] ?? ""} onChange={(e) => setEdit({ ...edit, [c.k]: e.target.value })} />}
                      {c.hint && <p className="mt-1 text-xs text-slate-400">{c.hint}</p>}
                    </Field>
                  </div>
                );
              })}
            </div>
            {err && <p className="mb-2 rounded-xl bg-rose-50 p-2 text-rose-700">{err}</p>}
            <div className="mt-2 flex items-center gap-2">
              <Btn onClick={save}>저장</Btn><Btn kind="sub" onClick={() => { setEdit(null); setErr(null); }}>닫기</Btn>
              {!isNew && canDelete && <button className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50" onClick={async () => { if (!confirm("정말 지울까요? 되돌릴 수 없어요." + (toggleKey ? " 잠시 안 쓰려면 지우지 말고 꺼 두세요." : ""))) return; try { await api("crud.delete", { table, id: edit[keyField] }); setEdit(null); load(); } catch (e) { setErr((e as Error).message); } }}>삭제</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-indigo-600" : "bg-slate-300"}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function DaysChips({ days }: { days: number[] | null }) {
  const set = new Set(days ?? []);
  if (set.size === 7) return <Pill tone="slate">매일</Pill>;
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return <Pill tone="slate">평일</Pill>;
  return <span className="inline-flex gap-0.5">{DAYS.map((d, i) => <span key={i} className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${set.has(i) ? "bg-indigo-100 text-indigo-700" : "text-slate-300"}`}>{d}</span>)}</span>;
}

function fmt(v: Any, c: Col | undefined, refRows?: Any[]): string {
  if (v == null || v === "") return "";
  if (!c) return String(v);
  if (c.type === "bool") return v ? "예" : "아니오";
  if (c.type === "days") { const s = new Set(v as number[]); return s.size === 7 ? "매일" : (v as number[]).map((d) => DAYS[d]).join(""); }
  if (c.type === "time") return String(v).slice(0, 5);
  if (c.type === "select") { const o = c.options?.find((x) => optVal(x) === v); return o ? optLabel(o) : String(v); }
  if (c.type === "ref") { const r = refRows?.find((x) => x[c.ref!.key ?? "id"] === v); return r ? c.ref!.label(r) : "…"; }
  if (c.type === "json") return JSON.stringify(v).slice(0, 40);
  return String(v).slice(0, 60);
}
