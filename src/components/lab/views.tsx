"use client";
// 시윤랩 화면 조각(아이·부모 같이 씀): 활동 타임라인, 2주 막대, 기록 요약, 프로젝트 카드, 진행 보드
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ACTIVITY_MORE, localToday, STATUS_LABEL } from "@/lib/lab";
import { StatusChip } from "./bits";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;

// ---------- 프로젝트별 색(아이디로 고정) ----------
const TONES = [
  { dot: "bg-teal-500", tag: "bg-teal-50 text-teal-800 ring-teal-200", edge: "border-l-teal-400" },
  { dot: "bg-sky-500", tag: "bg-sky-50 text-sky-800 ring-sky-200", edge: "border-l-sky-400" },
  { dot: "bg-violet-500", tag: "bg-violet-50 text-violet-800 ring-violet-200", edge: "border-l-violet-400" },
  { dot: "bg-amber-500", tag: "bg-amber-50 text-amber-800 ring-amber-200", edge: "border-l-amber-400" },
  { dot: "bg-rose-500", tag: "bg-rose-50 text-rose-800 ring-rose-200", edge: "border-l-rose-400" },
  { dot: "bg-lime-500", tag: "bg-lime-50 text-lime-800 ring-lime-200", edge: "border-l-lime-500" },
];
export const toneOf = (id: string) => TONES[[...String(id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length];

// ---------- 날짜(문자열 YYYY-MM-DD로만 계산) ----------
const WD = ["일", "월", "화", "수", "목", "금", "토"];
export const ymdOf = (v: string) => String(v).slice(0, 10);
export function addDays(ymd: string, n: number) {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
const wdOf = (ymd: string) => { const [y, m, d] = ymd.split("-").map(Number); return WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; };
export function dayLabel(ymd: string, today: string) {
  if (ymd === today) return "오늘";
  if (ymd === addDays(today, -1)) return "어제";
  const [, m, d] = ymd.split("-").map(Number);
  return `${m}/${d} (${wdOf(ymd)})`;
}
export function daysSince(ymd: string, today: string) {
  const [a, b] = [ymd, today].map((s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); });
  return Math.round((b - a) / 86400_000);
}
export function agoLabel(ymd: string | null, today: string) {
  if (!ymd) return "아직 없음";
  const n = daysSince(ymd, today);
  return n <= 0 ? "오늘" : n === 1 ? "어제" : `${n}일 전`;
}

// ---------- 최근 2주 막대 ----------
export function WeekStrip({ acts, days = 14, title = "최근 2주" }: { acts: Any[]; days?: number; title?: string }) {
  const today = localToday();
  const cols = useMemo(() => {
    const by: Record<string, { min: number; n: number }> = {};
    for (const a of acts) { const k = ymdOf(a.activity_date); by[k] ??= { min: 0, n: 0 }; by[k].min += a.minutes ?? 0; by[k].n += 1; }
    return Array.from({ length: days }, (_, i) => { const k = addDays(today, i - days + 1); return { k, ...(by[k] ?? { min: 0, n: 0 }) }; });
  }, [acts, days, today]);
  const max = Math.max(30, ...cols.map((c) => c.min));
  const recDays = cols.filter((c) => c.n > 0).length;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-baseline gap-2"><b className="text-slate-800">{title}</b><span className="text-sm text-slate-500">{days}일 중 {recDays}일 기록</span></div>
      <div className="grid items-end gap-1" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
        {cols.map((c) => (
          <div key={c.k} className="flex flex-col items-center gap-1" title={`${dayLabel(c.k, today)} ${c.min}분 · 기록 ${c.n}개`}>
            <div className="flex h-16 w-full items-end justify-center rounded-md bg-slate-50">
              {c.n > 0 && <div className={`w-full rounded-md ${c.k === today ? "bg-teal-500" : "bg-teal-300"}`} style={{ height: `${Math.max(12, (c.min / max) * 100)}%` }} />}
            </div>
            <span className={`text-[11px] leading-none ${c.k === today ? "font-bold text-teal-700" : "text-slate-400"}`}>{Number(c.k.slice(8))}</span>
            <span className={`text-[10px] leading-none ${["토", "일"].includes(wdOf(c.k)) ? "text-rose-400" : "text-slate-300"}`}>{wdOf(c.k)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 기록 요약 숫자 ----------
export function LogStats({ acts, parent }: { acts: Any[]; parent?: boolean }) {
  const today = localToday();
  const week = acts.filter((a) => ymdOf(a.activity_date) > addDays(today, -7));
  const mins = week.reduce((s, a) => s + (a.minutes ?? 0), 0);
  const daysN = new Set(week.map((a) => ymdOf(a.activity_date))).size;
  const known = acts.filter((a) => a.self_started != null);
  const self = known.filter((a) => a.self_started).length;
  const photos = acts.reduce((s, a) => s + (a.files?.length ?? 0), 0);
  const tiles: [string, string, string][] = [
    [parent ? "이번 주 탐구 시간" : "이번 주 탐구 시간", mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60 ? `${mins % 60}분` : ""}` : `${mins}분`, "최근 7일"],
    ["기록한 날", `${daysN}일`, "최근 7일 중"],
    [parent ? "스스로 시작" : "내가 먼저 시작", known.length ? `${self}/${known.length}` : "-", parent ? "시작 방식 적은 기록 중" : "시작 방식 적은 기록 중"],
    ["사진·자료", `${photos}개`, `기록 ${acts.length}개에 붙임`],
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {tiles.map(([l, v, s]) => (
        <div key={l} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">{l}</p>
          <p className="mt-0.5 whitespace-nowrap text-xl font-extrabold tracking-tight text-slate-900">{v}</p>
          <p className="text-xs text-slate-400">{s}</p>
        </div>
      ))}
    </div>
  );
}

// ---------- 프로젝트 고르기 칩 ----------
export function ProjectFilter({ acts, value, onChange }: { acts: Any[]; value: string; onChange: (v: string) => void }) {
  const ps = useMemo(() => { const m = new Map<string, { title: string; n: number }>(); for (const a of acts) { const x = m.get(a.project_id) ?? { title: a.project_title, n: 0 }; x.n++; m.set(a.project_id, x); } return [...m.entries()]; }, [acts]);
  if (ps.length < 2) return null;
  return (
    <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
      <button onClick={() => onChange("")} className={`min-h-10 shrink-0 rounded-xl px-3 text-sm font-semibold ${!value ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>전체 {acts.length}</button>
      {ps.map(([id, x]) => (
        <button key={id} onClick={() => onChange(id)} className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${value === id ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${toneOf(id).dot}`} />{x.title} {x.n}
        </button>
      ))}
    </div>
  );
}

// ---------- 활동 하나: 접으면 제목·한 줄·사진 썸네일, 펴면 전부 ----------
export function ActivityItem({ a, showProject, defaultOpen, actions, extra, onRemoveFile, removable, parent }: {
  a: Any; showProject?: boolean; defaultOpen?: boolean; actions?: ReactNode; extra?: ReactNode; onRemoveFile?: (id: string) => void; removable?: (f: Any) => boolean; parent?: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  const tone = toneOf(a.project_id ?? "");
  const more = ACTIVITY_MORE.filter(([k]) => a[k]);
  const preview = more[0];
  const imgs = (a.files ?? []).filter((f: Any) => f.storage_path && f.mime?.startsWith("image/"));
  const others = (a.files ?? []).filter((f: Any) => !(f.storage_path && f.mime?.startsWith("image/")));
  const hasMore = more.length > 0 || a.today_goal || a.next_action || a.data?.length || a.files?.length || extra || actions;
  return (
    <div className={`rounded-2xl border border-l-4 border-slate-200 bg-white shadow-sm ${tone.edge}`}>
      <button onClick={() => setOpen(!open)} className="block w-full px-4 pb-2 pt-3 text-left">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {showProject && <span className={`rounded-md px-2 py-0.5 font-bold ring-1 ${tone.tag}`}>{a.project_title}</span>}
          {a.milestone_goal && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">단계 · {a.milestone_goal}</span>}
          {a.milestone_done && <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">✓ 단계 끝</span>}
          <span className="ml-auto flex items-center gap-2 text-slate-500">
            {a.minutes != null && <span className="font-semibold text-slate-700">{a.minutes}분</span>}
            {a.self_started === true && <span className="text-teal-700">{parent ? "스스로 시작" : "내가 먼저"}</span>}
            {a.self_started === false && <span>{parent ? "알려줘서 시작" : "알려줘서"}</span>}
            {hasMore && <span className="text-slate-400">{open ? "▲" : "▼"}</span>}
          </span>
        </div>
        <p className="mt-1.5 text-lg font-semibold leading-snug text-slate-900">{a.did}</p>
        {!open && preview && <p className="mt-0.5 line-clamp-1 text-slate-600"><span className="text-slate-400">{preview[1]} </span>{a[preview[0]]}</p>}
      </button>
      {!open && (imgs.length > 0 || a.data?.length > 0) && (
        <div className="flex items-center gap-2 px-4 pb-3">
          {imgs.slice(0, 4).map((f: Any) => <img key={f.id} src={f.url} alt="" className="h-14 w-14 rounded-lg object-cover" />)}
          {imgs.length > 4 && <span className="text-sm text-slate-500">+{imgs.length - 4}</span>}
          {a.data?.length > 0 && <span className="rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-600 ring-1 ring-slate-200">숫자 {a.data.length}개</span>}
        </div>
      )}
      {open && (
        <div className="grid gap-2 px-4 pb-4">
          {a.today_goal && <p className="text-slate-600"><span className="text-slate-400">오늘 목표 </span>{a.today_goal}</p>}
          {more.map(([k, l]) => <p key={k} className="text-slate-800"><span className="text-slate-400">{l} </span>{a[k]}</p>)}
          {a.next_action && <p className="rounded-lg bg-teal-50 px-3 py-1.5 text-teal-900"><span className="text-teal-600">다음 </span>{a.next_action}</p>}
          {a.data?.length > 0 && <div className="flex flex-wrap gap-1.5">{a.data.map((r: Any, i: number) => <span key={i} className="rounded-lg bg-slate-50 px-2.5 py-1 text-sm ring-1 ring-slate-200"><span className="text-slate-500">{r.label}</span> <b>{r.value}</b></span>)}</div>}
          {(imgs.length > 0 || others.length > 0) && (
            <div className="flex flex-wrap gap-2">
              {imgs.map((f: Any) => (
                <div key={f.id} className="relative">
                  <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={f.caption ?? ""} className="h-28 w-28 rounded-xl object-cover" /></a>
                  {onRemoveFile && (!removable || removable(f)) && <button onClick={() => onRemoveFile(f.id)} className="absolute -right-1 -top-1 h-7 w-7 rounded-full bg-slate-900 text-xs text-white">✕</button>}
                </div>
              ))}
              {others.map((f: Any) => <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex h-10 items-center rounded-xl bg-slate-100 px-3 text-sm font-semibold text-teal-700">{f.link ? "링크 열기" : "파일 열기"}</a>)}
            </div>
          )}
          {extra}
          {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
        </div>
      )}
    </div>
  );
}

// ---------- 날짜별 타임라인 ----------
export function Timeline({ acts, render, empty, rail = true }: { acts: Any[]; render: (a: Any) => ReactNode; empty?: ReactNode; rail?: boolean }) {
  const today = localToday();
  const days = useMemo(() => { const g: Record<string, Any[]> = {}; for (const a of acts) (g[ymdOf(a.activity_date)] ??= []).push(a); return Object.entries(g).sort((x, y) => y[0].localeCompare(x[0])); }, [acts]);
  const [limit, setLimit] = useState(7);
  if (!acts.length) return <>{empty}</>;
  return (
    <div className="grid gap-5">
      {days.slice(0, limit).map(([d, items]) => {
        const m = items.reduce((s, a) => s + (a.minutes ?? 0), 0);
        return (
          <section key={d} className={`grid gap-2 ${rail ? "md:grid-cols-[88px_minmax(0,1fr)] md:gap-3" : ""}`}>
            <div className={`flex items-baseline gap-2 ${rail ? "md:block md:pt-2" : ""}`}>
              <p className={`font-extrabold ${d === today ? "text-teal-700" : "text-slate-800"}`}>{dayLabel(d, today)}</p>
              <p className="text-sm text-slate-400">{items.length}개{m ? ` · ${m}분` : ""}</p>
            </div>
            <div className="grid gap-2">{items.map((a) => <div key={a.id}>{render(a)}</div>)}</div>
          </section>
        );
      })}
      {days.length > limit && <button onClick={() => setLimit(limit + 7)} className="min-h-11 rounded-xl bg-white text-sm font-semibold text-slate-600 ring-1 ring-slate-200">이전 기록 더 보기 ({days.length - limit}일 더)</button>}
    </div>
  );
}

// ---------- 프로젝트 카드: 단계 진행, 단계 목표 진행, 기록 요약, 다음 할 일 ----------
const ORDER: Record<string, number> = { proposal: 0, approval: 1, on_hold: 1, rejected: 1, planning: 2, execution: 3, checkpoint: 3, finalization: 4, reflection: 5, done: 6, stopped: -1 };
const STEPS = ["제안", "승인", "계획", "실행", "완성", "회고", "끝"];
export function projectStats(d: Any | null) {
  if (!d) return null;
  const plan = d.plans?.[0];
  const ms = plan?.milestones ?? [];
  const done = ms.filter((m: Any) => d.done_milestones?.includes(m.id)).length;
  const cur = ms.find((m: Any) => !d.done_milestones?.includes(m.id));
  const acts = d.activities ?? [];
  const last = acts.length ? acts.map((a: Any) => ymdOf(a.activity_date)).sort().at(-1) : null;
  return { total: ms.length, done, cur: cur?.goal ?? null, n: acts.length, mins: acts.reduce((s: number, a: Any) => s + (a.minutes ?? 0), 0), last };
}
export function ProjectCard({ p, d, next, onClick }: { p: Any; d?: Any | null; next?: string | null; onClick: () => void }) {
  const today = localToday();
  const s = projectStats(d ?? null);
  const at = ORDER[p.status] ?? 0;
  const tone = toneOf(p.id);
  return (
    <button onClick={onClick} className={`flex flex-col rounded-2xl border border-l-4 border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-400 ${tone.edge}`}>
      <div className="flex items-start gap-2"><b className="flex-1 text-lg leading-snug text-slate-900">{p.title}</b><StatusChip s={p.status} /></div>
      {p.category && <p className="text-sm text-slate-500">{p.category}</p>}
      {p.status !== "stopped" && p.status !== "rejected" && (
        <div className="mt-3">
          <div className="flex gap-1">{STEPS.map((l, i) => <div key={l} className={`h-2 flex-1 rounded-full ${i < at ? "bg-teal-400" : i === at ? "bg-slate-900" : "bg-slate-200"}`} />)}</div>
          <div className="mt-1 flex text-[11px] text-slate-400">{STEPS.map((l, i) => <span key={l} className={`flex-1 text-center ${i === at ? "font-bold text-slate-800" : ""}`}>{l}</span>)}</div>
        </div>
      )}
      {s && s.total > 0 && (
        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-2 text-sm"><span className="shrink-0 font-semibold text-slate-700">단계 목표 {s.done}/{s.total}</span>{s.cur && <span className="min-w-0 truncate text-slate-500">지금: {s.cur}</span>}</div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-500" style={{ width: `${(s.done / s.total) * 100}%` }} /></div>
        </div>
      )}
      {s && (s.n > 0 || ["execution", "checkpoint", "finalization"].includes(p.status)) && (
        <p className="mt-2 text-sm text-slate-500">기록 {s.n}개 · {s.mins}분 · 마지막 기록 <b className={s.last && daysSince(s.last, today) >= 3 ? "text-amber-600" : "text-slate-700"}>{agoLabel(s.last, today)}</b></p>
      )}
      {next && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-slate-700">다음: {next}</p>}
    </button>
  );
}
// 여러 프로젝트의 자세한 정보를 한 번에(진행 중인 것만, 많아야 몇 개)
export function useProjectDetails(api: Api, op: string, ids: string[]) {
  const [map, setMap] = useState<Record<string, Any>>({});
  const key = ids.join();
  useEffect(() => {
    let alive = true;
    Promise.all(ids.map((id) => api(op, { id }).then((d: Any) => [id, d] as const).catch(() => [id, null] as const))).then((r) => { if (alive) setMap(Object.fromEntries(r)); });
    return () => { alive = false; };
  }, [api, op, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return map;
}

// ---------- 부모 현황: 단계별 보드 ----------
const BOARD: [string, string[]][] = [["제안·승인", ["proposal", "approval", "on_hold"]], ["계획", ["planning"]], ["실행", ["execution", "checkpoint"]], ["마무리", ["finalization", "reflection"]], ["완료", ["done"]]];
export function StageBoard({ projects, open }: { projects: Any[]; open: (id: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
      {BOARD.map(([l, ss]) => {
        const items = projects.filter((p) => ss.includes(p.status));
        return (
          <div key={l} className="rounded-2xl bg-slate-100 p-2">
            <p className="px-1 pb-1.5 text-sm font-bold text-slate-600">{l} <span className="text-slate-400">{items.length}</span></p>
            <div className="grid gap-1.5">
              {items.map((p) => (
                <button key={p.id} onClick={() => open(p.id)} className={`rounded-xl border-l-4 bg-white px-3 py-2 text-left shadow-sm ${toneOf(p.id).edge}`}>
                  <b className="block text-sm leading-snug">{p.title}</b>
                  <span className="text-xs text-slate-500">{STATUS_LABEL[p.status]}</span>
                </button>
              ))}
              {items.length === 0 && <p className="px-1 py-2 text-xs text-slate-400">없음</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- 프로젝트 상세 위쪽 요약: 핵심 질문 + 숫자 ----------
export function ProjectSummary({ d, parent }: { d: Any; parent?: boolean }) {
  const today = localToday();
  const s = projectStats(d)!;
  const pr = d.proposals?.find((x: Any) => x.submitted_at) ?? d.proposals?.[0];
  const started = d.project.started_at ? ymdOf(new Date(d.project.started_at).toISOString()) : null;
  const tiles: [string, ReactNode][] = [];
  if (s.total > 0) tiles.push(["단계 목표", <>{s.done}<span className="text-base text-slate-400">/{s.total}</span></>]);
  if (d.plans?.length) {
    tiles.push([parent ? "활동 기록" : "기록", `${s.n}개`]);
    tiles.push(["쓴 시간", s.mins >= 60 ? `${Math.floor(s.mins / 60)}시간${s.mins % 60 ? ` ${s.mins % 60}분` : ""}` : `${s.mins}분`]);
    tiles.push(["마지막 기록", <span key="l" className={s.last && daysSince(s.last, today) >= 3 ? "text-amber-600" : ""}>{agoLabel(s.last, today)}</span>]);
  }
  if (started) tiles.push(["시작한 지", `${daysSince(started, today) + 1}일째`]);
  return (
    <div className="mt-3 grid gap-3">
      {pr?.key_question && <p className="rounded-2xl bg-slate-900 px-4 py-3 text-white"><span className="text-sm font-semibold text-teal-300">{parent ? "핵심 질문" : "내 핵심 질문"}</span><br /><span className="text-lg font-semibold">{pr.key_question}</span></p>}
      {tiles.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map(([l, v]) => <div key={l} className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5"><p className="text-xs font-semibold text-slate-500">{l}</p><p className="whitespace-nowrap text-xl font-extrabold">{v}</p></div>)}
        </div>
      )}
      {s.cur && <p className="text-slate-600"><span className="font-semibold text-slate-800">{parent ? "지금 단계" : "지금 할 단계"}:</span> {s.cur}</p>}
    </div>
  );
}
