"use client";
// 시윤랩 부모 '성장 관찰': 관찰 지표(숫자 옆에 근거 기록) + 역량 10개 × 4단계 평가(근거 활동 필수)
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Btn, inputCls } from "@/components/ui";
import { COMPETENCIES, INTERVENTIONS, LEVELS, localToday, STATUS_LABEL, STATUS_TONE } from "@/lib/lab";
import { addDays, agoLabel, dayLabel, toneOf, ymdOf } from "./views";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;

const IV_LABEL = Object.fromEntries(INTERVENTIONS);
const LV = Object.fromEntries(LEVELS.map(([k, l, d, t], i) => [k, { label: l, desc: d, tone: t, step: i + 1 }]));
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
const n = (v: unknown) => Number(v ?? 0) || 0;

export function Growth({ api, say, open }: { api: Api; say: (m: string | null) => void; open: (id: string) => void }) {
  const [data, setData] = useState<Any | null>(null);
  const [pid, setPid] = useState("all");
  const [adding, setAdding] = useState<string | null>(null); // 역량 key 또는 ""
  const [pick, setPick] = useState<string | null>(null);
  const load = useCallback(() => api("growth").then(setData).catch((e) => say(e.message)), [api, say]);
  useEffect(() => { load(); }, [load]);

  const v = useMemo(() => {
    if (!data) return null;
    const f = <T extends Any>(xs: T[]) => (pid === "all" ? xs : xs.filter((x: Any) => x.project_id === pid));
    return { metrics: f(data.metrics), acts: f(data.activities), ivs: f(data.interventions), asm: f(data.assessments) };
  }, [data, pid]);

  if (!data || !v) return <div className="p-6 text-slate-500">불러오는 중…</div>;
  const projects: Any[] = data.metrics;
  const actById = Object.fromEntries(data.activities.map((a: Any) => [a.id, a]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-xl font-black text-slate-800">성장 관찰</h2>
        <select value={pid} onChange={(e) => setPid(e.target.value)} className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold">
          <option value="all">프로젝트 전체</option>
          {projects.map((p) => <option key={p.project_id} value={p.project_id}>{p.title}</option>)}
        </select>
        <Btn size="sm" onClick={() => setAdding("")}>+ 관찰 남기기</Btn>
      </div>

      {!data.activities.length && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4 text-slate-600">
          아직 활동 기록이 없어요. 시윤이가 실행 단계에서 기록을 남기기 시작하면 아래 지표가 채워지고, 역량 관찰도 그 기록을 근거로 남길 수 있어요.
        </div>
      )}

      <Indicators v={v} actById={actById} open={open} />

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-baseline gap-2">
          <b className="text-lg text-slate-800">역량 10가지</b>
          <span className="text-sm text-slate-500">가장 최근 관찰 기준. 눌러서 기록 보기</span>
          <span className="ml-auto flex flex-wrap gap-2 text-xs text-slate-500">{LEVELS.map(([k, l, , t]) => <span key={k} className="flex items-center gap-1"><i className={`h-2.5 w-2.5 rounded-sm ${t}`} />{l}</span>)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
          {COMPETENCIES.map(([k, label]) => {
            const list = v.asm.filter((a: Any) => a.competency === k);
            const last = list[0];
            const step = last ? LV[last.level].step : 0;
            return (
              <button key={k} onClick={() => setPick(pick === k ? null : k)} className={`rounded-xl border p-3 text-left transition ${pick === k ? "border-teal-400 bg-teal-50 ring-2 ring-teal-200" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                <div className="font-bold text-slate-800">{label}</div>
                <div className="mt-2 grid grid-cols-4 gap-0.5">{[1, 2, 3, 4].map((i) => <i key={i} className={`h-2 rounded-sm ${i <= step ? LV[last.level].tone : "bg-slate-100"}`} />)}</div>
                <div className="mt-1.5 text-sm text-slate-600">{last ? <><b>{LV[last.level].label}</b> · {list.length}번 관찰</> : "아직 관찰 없음"}</div>
                {last && <div className="text-xs text-slate-400">{agoLabel(ymdOf(last.created_at), localToday())}</div>}
              </button>
            );
          })}
        </div>
        {pick && <History k={pick} list={v.asm.filter((a: Any) => a.competency === pick)} actById={actById} open={open} add={() => setAdding(pick)} />}
      </section>

      <ProjectTable rows={v.metrics} open={open} />

      {adding !== null && (
        <AddAssessment api={api} say={say} projects={projects} acts={data.activities} initPid={pid === "all" ? (projects.find((p) => n(p.activities) > 0)?.project_id ?? "") : pid} initComp={adding}
          close={() => setAdding(null)} done={() => { setAdding(null); load(); say("관찰을 남겼어요."); }} />
      )}
    </div>
  );
}

// ---------- 지표 카드 ----------
function Card({ title, big, sub, children, evidence }: { title: string; big: ReactNode; sub?: ReactNode; children?: ReactNode; evidence?: { label: string; items: ReactNode[] } }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-500">{title}</div>
      <div className="mt-1 text-2xl font-black whitespace-nowrap text-slate-800">{big}</div>
      {sub && <div className="text-sm text-slate-600">{sub}</div>}
      {children && <div className="mt-3">{children}</div>}
      {evidence && (
        <div className="mt-auto pt-3">
          <button disabled={!evidence.items.length} onClick={() => setShow(!show)} className="text-sm font-semibold text-teal-700 disabled:text-slate-400">
            {evidence.items.length ? `${show ? "▾" : "▸"} ${evidence.label} ${evidence.items.length}개` : `${evidence.label} 없음`}
          </button>
          {show && <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">{evidence.items}</ul>}
        </div>
      )}
    </div>
  );
}

function ActLine({ a, open, right }: { a: Any; open: (id: string) => void; right?: ReactNode }) {
  const t = toneOf(a.project_id);
  return (
    <li>
      <button onClick={() => open(a.project_id)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50">
        <i className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${t.dot}`} />
        <span className="w-16 shrink-0 text-slate-500">{dayLabel(ymdOf(a.activity_date ?? a.created_at), localToday())}</span>
        <span className="min-w-0 flex-1 text-slate-700"><span className="line-clamp-2">{a.did ?? a.note ?? ""}</span><span className="text-xs text-slate-400">{a.project_title}</span></span>
        {right}
      </button>
    </li>
  );
}

function Indicators({ v, actById, open }: { v: Any; actById: Record<string, Any>; open: (id: string) => void }) {
  const today = localToday();
  const acts: Any[] = v.acts;
  const self = acts.filter((a) => a.self_started === true);
  const told = acts.filter((a) => a.self_started === false);
  const known = self.length + told.length;
  // 최근 6주 주별 먼저 시작 비율
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const end = addDays(today, -7 * (5 - i));
    const start = addDays(end, -6);
    const w = acts.filter((a) => { const d = ymdOf(a.activity_date); return d >= start && d <= end; });
    const s = w.filter((a) => a.self_started === true).length, k = w.filter((a) => a.self_started != null).length;
    return { label: i === 5 ? "이번 주" : `${5 - i}주 전`, s, k, p: pct(s, k) };
  });

  const ivs: Any[] = v.ivs;
  const byKind = INTERVENTIONS.map(([k, l]) => [l, ivs.filter((x) => x.kind === k).length] as const).filter(([, c]) => c > 0);
  const direct = ivs.filter((x) => x.kind === "direct_help").length;

  const m: Any[] = v.metrics;
  const started = m.filter((x) => x.started_at);
  const delays = started.map((x) => n(x.start_delay_days)).filter((d) => !Number.isNaN(d));
  const avgDelay = delays.length ? Math.round((delays.reduce((s, d) => s + d, 0) / delays.length) * 10) / 10 : null;
  const msTotal = m.reduce((s, x) => s + n(x.milestones_total), 0), msDone = m.reduce((s, x) => s + n(x.milestones_done), 0);
  const replans = m.reduce((s, x) => s + Math.max(0, n(x.plan_versions) - 1), 0);
  const checks = m.reduce((s, x) => s + n(x.checkpoints), 0);
  const msActs = acts.filter((a) => a.milestone_done);

  const days = new Set(acts.map((a) => ymdOf(a.activity_date)));
  const gap = Math.max(0, ...m.map((x) => n(x.longest_gap)));
  const lastDay = acts[0] ? ymdOf(acts[0].activity_date) : null;
  const minutes = acts.reduce((s, a) => s + n(a.minutes), 0);

  const reflected = m.filter((x) => x.post_difficulty != null || x.self_completeness != null);

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      <Card title="자발적 시작" big={known ? `${pct(self.length, known)}%` : "—"} sub={known ? `기록 ${known}개 중 ${self.length}개를 먼저 시작` : "시작 방식을 적은 기록이 아직 없어요"}
        evidence={{ label: "근거 기록", items: acts.filter((a) => a.self_started != null).map((a) => <ActLine key={a.id} a={a} open={open} right={<span className={`shrink-0 rounded px-1.5 text-xs font-semibold ${a.self_started ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{a.self_started ? "먼저" : "말해서"}</span>} />) }}>
        <div className="flex items-end gap-1.5">
          {weeks.map((w) => (
            <div key={w.label} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-14 w-full items-end rounded bg-slate-50"><div className="w-full rounded bg-emerald-400" style={{ height: `${w.p ?? 0}%` }} /></div>
              <span className="text-[11px] whitespace-nowrap text-slate-500">{w.label}</span>
              <span className="text-[11px] text-slate-400">{w.k ? `${w.s}/${w.k}` : "-"}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="부모 개입" big={`${ivs.length}번`} sub={acts.length ? `기록 1개당 ${(ivs.length / acts.length).toFixed(1)}번 · 직접 도움 ${direct}번` : `직접 도움 ${direct}번`}
        evidence={{ label: "개입 기록", items: ivs.map((x) => { const a = x.activity_id ? actById[x.activity_id] : null; return a ? <ActLine key={x.id} a={a} open={open} right={<span className="shrink-0 rounded bg-slate-100 px-1.5 text-xs font-semibold">{IV_LABEL[x.kind] ?? x.kind}</span>} /> : <ActLine key={x.id} a={{ ...x, project_title: m.find((p) => p.project_id === x.project_id)?.title }} open={open} right={<span className="shrink-0 rounded bg-slate-100 px-1.5 text-xs font-semibold">{IV_LABEL[x.kind] ?? x.kind}</span>} />; }) }}>
        {byKind.length ? (
          <div className="space-y-1">{byKind.map(([l, c]) => (
            <div key={l} className="flex items-center gap-2 text-sm"><span className="w-20 shrink-0 text-slate-600">{l}</span><div className="h-3 flex-1 rounded bg-slate-50"><div className="h-3 rounded bg-amber-400" style={{ width: `${(c / Math.max(...byKind.map(([, x]) => x))) * 100}%` }} /></div><b className="w-6 text-right">{c}</b></div>
          ))}</div>
        ) : <div className="text-sm text-slate-400">개입 기록이 없어요.</div>}
      </Card>

      <Card title="계획과 실행" big={msTotal ? `단계 목표 ${msDone}/${msTotal}` : "—"} sub={`시작 지연 평균 ${avgDelay == null ? "-" : `${avgDelay}일`} · 계획 수정 ${replans}번 · 중간 점검 ${checks}번`}
        evidence={{ label: "목표 달성 기록", items: msActs.map((a) => <ActLine key={a.id} a={a} open={open} right={<span className="shrink-0 rounded bg-sky-100 px-1.5 text-xs font-semibold text-sky-800">목표 완료</span>} />) }}>
        {msTotal > 0 && <div className="h-3 rounded bg-slate-100"><div className="h-3 rounded bg-sky-500" style={{ width: `${pct(msDone, msTotal)}%` }} /></div>}
        <div className="mt-1 text-xs text-slate-500">시작 지연 = 계획한 시작일과 첫 기록의 차이</div>
      </Card>

      <Card title="지속성" big={`${days.size}일 · ${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}시간 ` : ""}${minutes % 60}분`} sub={`가장 길게 쉰 간격 ${gap}일 · 마지막 기록 ${agoLabel(lastDay, today)}`}
        evidence={{ label: "활동 기록", items: acts.slice(0, 60).map((a) => <ActLine key={a.id} a={a} open={open} right={a.minutes ? <span className="shrink-0 text-xs text-slate-500">{a.minutes}분</span> : null} />) }} />

      <Card title="자기평가 변화" big={reflected.length ? `${reflected.length}개 프로젝트` : "—"} sub={reflected.length ? "시작 전 예상과 끝난 뒤 평가 비교" : "회고를 쓴 프로젝트가 생기면 보여요 (7단계)"}>
        {reflected.length > 0 && (
          <ul className="space-y-1 text-sm">{reflected.map((x) => (
            <li key={x.project_id}><button onClick={() => open(x.project_id)} className="w-full rounded px-1 text-left hover:bg-slate-50"><b>{x.title}</b> · 어려움 예상 {x.pre_difficulty ?? "-"} → 실제 {x.post_difficulty ?? "-"} · 완성도 {x.self_completeness ?? "-"}</button></li>
          ))}</ul>
        )}
      </Card>
    </div>
  );
}

// ---------- 역량별 기록 ----------
function History({ k, list, actById, open, add }: { k: string; list: Any[]; actById: Record<string, Any>; open: (id: string) => void; add: () => void }) {
  const [, label, observe] = COMPETENCIES.find(([c]) => c === k)!;
  return (
    <div className="mt-4 rounded-xl bg-slate-50 p-4">
      <div className="flex flex-wrap items-center gap-2"><b className="text-slate-800">{label}</b><span className="text-sm text-slate-500">{observe}</span><Btn size="sm" kind="soft" className="ml-auto" onClick={add}>+ 이 역량 관찰</Btn></div>
      {list.length ? (
        <>
          <div className="mt-3 flex items-end gap-1">{[...list].reverse().map((a) => <div key={a.id} title={`${ymdOf(a.created_at)} ${LV[a.level].label}`} className={`w-5 rounded-sm ${LV[a.level].tone}`} style={{ height: `${LV[a.level].step * 10}px` }} />)}<span className="ml-2 text-xs text-slate-500">← 처음 · 최근 →</span></div>
          <ul className="mt-3 space-y-2">{list.map((a) => (
            <li key={a.id} className="rounded-lg bg-white p-3 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-sm"><span className={`rounded px-1.5 font-bold text-white ${LV[a.level].tone}`}>{LV[a.level].label}</span><span className="text-slate-500">{ymdOf(a.created_at)}</span><button onClick={() => open(a.project_id)} className="font-semibold text-teal-700">{a.project_title}</button></div>
              {a.note && <p className="mt-1 text-slate-700">{a.note}</p>}
              <div className="mt-1 text-xs font-semibold text-slate-500">근거 기록 {a.evidence.length}개</div>
              <ul>{a.evidence.map((id: string) => actById[id] ? <ActLine key={id} a={actById[id]} open={open} /> : <li key={id} className="px-2 text-xs text-slate-400">(목록 밖 기록)</li>)}</ul>
            </li>
          ))}</ul>
        </>
      ) : <p className="mt-2 text-sm text-slate-500">아직 이 역량을 관찰한 기록이 없어요.</p>}
    </div>
  );
}

// ---------- 프로젝트별 표 ----------
function ProjectTable({ rows, open }: { rows: Any[]; open: (id: string) => void }) {
  if (!rows.length) return null;
  const cols: [string, (r: Any) => ReactNode][] = [
    ["기록", (r) => `${n(r.activities)}개`],
    ["한 날", (r) => `${n(r.active_days)}일`],
    ["시간", (r) => `${n(r.minutes)}분`],
    ["먼저 시작", (r) => { const k = n(r.self_started) + n(r.told_started); return k ? `${pct(n(r.self_started), k)}%` : "-"; }],
    ["개입", (r) => `${n(r.interventions)} (직접 ${n(r.direct_help)})`],
    ["시작 지연", (r) => (r.start_delay_days == null ? "-" : `${r.start_delay_days}일`)],
    ["계획 수정", (r) => Math.max(0, n(r.plan_versions) - 1)],
    ["단계 목표", (r) => (n(r.milestones_total) ? `${n(r.milestones_done)}/${n(r.milestones_total)}` : "-")],
    ["최장 쉼", (r) => (r.longest_gap == null ? "-" : `${r.longest_gap}일`)],
  ];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <b className="text-lg text-slate-800">프로젝트별 비교</b>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="border-b text-left text-slate-500"><th className="py-2 pr-2">프로젝트</th>{cols.map(([h]) => <th key={h} className="px-2 py-2 whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.project_id} onClick={() => open(r.project_id)} className="cursor-pointer border-b last:border-0 hover:bg-slate-50">
              <td className="py-2 pr-2"><div className="flex items-center gap-2"><i className={`h-2.5 w-2.5 shrink-0 rounded-full ${toneOf(r.project_id).dot}`} /><b className="truncate">{r.title}</b><span className={`rounded px-1.5 text-xs font-semibold whitespace-nowrap ${STATUS_TONE[r.status] ?? "bg-slate-100"}`}>{STATUS_LABEL[r.status] ?? r.status}</span></div></td>
              {cols.map(([h, f]) => <td key={h} className="px-2 py-2 whitespace-nowrap text-slate-700">{f(r)}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}

// ---------- 관찰 남기기 ----------
function AddAssessment({ api, say, projects, acts, initPid, initComp, close, done }: { api: Api; say: (m: string | null) => void; projects: Any[]; acts: Any[]; initPid: string; initComp: string; close: () => void; done: () => void }) {
  const [pid, setPid] = useState(initPid);
  const [comp, setComp] = useState(initComp);
  const [level, setLevel] = useState("");
  const [ev, setEv] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const mine = acts.filter((a) => a.project_id === pid);
  const toggle = (id: string) => setEv(ev.includes(id) ? ev.filter((x) => x !== id) : [...ev, id]);
  const ready = pid && comp && level && ev.length > 0;
  const save = async () => {
    try { await api("assessment.add", { project_id: pid, competency: comp, level, evidence: ev, note }); done(); } catch (e) { say((e as Error).message); }
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={close}>
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center"><b className="text-lg">역량 관찰 남기기</b><button onClick={close} className="ml-auto min-h-10 px-3 text-slate-500">닫기</button></div>
        <p className="text-sm text-slate-500">관찰은 수정·삭제가 안 돼요. 근거가 되는 활동 기록을 꼭 하나 이상 골라 주세요.</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <label className="block"><span className="text-sm font-semibold text-slate-600">프로젝트</span>
              <select value={pid} onChange={(e) => { setPid(e.target.value); setEv([]); }} className={inputCls}>
                <option value="">고르기</option>
                {projects.map((p) => <option key={p.project_id} value={p.project_id}>{p.title} (기록 {n(p.activities)}개)</option>)}
              </select>
            </label>
            <div><span className="text-sm font-semibold text-slate-600">역량</span>
              <div className="mt-1 flex flex-wrap gap-1.5">{COMPETENCIES.map(([k, l]) => <button key={k} onClick={() => setComp(k)} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${comp === k ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-700"}`}>{l}</button>)}</div>
              {comp && <p className="mt-1 text-sm text-slate-500">볼 점: {COMPETENCIES.find(([k]) => k === comp)![2]}</p>}
            </div>
            <div><span className="text-sm font-semibold text-slate-600">단계</span>
              <div className="mt-1 grid grid-cols-2 gap-1.5">{LEVELS.map(([k, l, d, t]) => (
                <button key={k} onClick={() => setLevel(k)} className={`rounded-xl p-2.5 text-left ring-1 ${level === k ? "bg-slate-800 text-white ring-slate-800" : "bg-white ring-slate-200"}`}>
                  <div className="flex items-center gap-1.5 font-bold"><i className={`h-2.5 w-2.5 rounded-sm ${t}`} />{l}</div><div className={`text-xs ${level === k ? "text-slate-200" : "text-slate-500"}`}>{d}</div>
                </button>
              ))}</div>
            </div>
            <label className="block"><span className="text-sm font-semibold text-slate-600">메모 (본 장면)</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={1000} className={inputCls} placeholder="예: 막혔을 때 먼저 다른 재료로 바꿔 보자고 스스로 말함" />
            </label>
          </div>
          <div>
            <span className="text-sm font-semibold text-slate-600">근거 활동 기록 ({ev.length}개 고름)</span>
            {!pid ? <p className="mt-2 text-sm text-slate-400">프로젝트를 먼저 골라 주세요.</p> : !mine.length ? <p className="mt-2 text-sm text-amber-700">이 프로젝트엔 아직 활동 기록이 없어서 관찰을 남길 수 없어요.</p> : (
              <ul className="mt-1 max-h-[50vh] space-y-1 overflow-y-auto">{mine.map((a) => (
                <li key={a.id}><label className={`flex cursor-pointer items-start gap-2 rounded-lg p-2 text-sm ring-1 ${ev.includes(a.id) ? "bg-teal-50 ring-teal-300" : "ring-slate-200"}`}>
                  <input type="checkbox" checked={ev.includes(a.id)} onChange={() => toggle(a.id)} className="mt-1 h-4 w-4" />
                  <span className="w-16 shrink-0 text-slate-500">{dayLabel(ymdOf(a.activity_date), localToday())}</span>
                  <span className="flex-1 text-slate-700">{a.did}</span>
                </label></li>
              ))}</ul>
            )}
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2"><Btn kind="sub" onClick={close}>취소</Btn><Btn disabled={!ready} onClick={save}>관찰 저장</Btn></div>
      </div>
    </div>
  );
}
