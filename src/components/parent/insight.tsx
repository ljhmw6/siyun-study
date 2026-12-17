"use client";
import { MiniChart } from "../charts";
import { Reasoning } from "./reasoning";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Pill, Segmented, Loading } from "../ui";
import { CAUSE_LABEL, LESSON_Q, STATUS_LABEL, SUBJECT_LABEL } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const DOM: Record<string, string> = { initiation: "시작하기", planning: "계획·순서", focus: "집중 유지", persistence: "과제 지속", completion: "마무리", self_check: "자기 점검", error_fix: "오류 수정", independence: "독립 수행" };

const START = "2026-12-07"; // 공부 시작일(이전 주·날은 빈 칸이라 안 보여 줌)
const md = (d: string) => d.slice(5).replace("-", "/");

// 짧은 가로 막대(남은 폭을 채움)
function Bar({ v, tone = "bg-indigo-500" }: { v: number | null; tone?: string }) {
  return <div className="h-2.5 min-w-0 flex-1 rounded-full bg-slate-100"><div className={`h-2.5 rounded-full ${tone}`} style={{ width: `${Math.max(0, Math.min(100, v ?? 0))}%` }} /></div>;
}
// 숫자 하나를 크게 보여 주는 칸
function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-100"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold text-slate-900">{value}</p>{sub && <p className="text-xs text-slate-400">{sub}</p>}</div>;
}
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);

// 서버(api)가 회차형 과목을 아직 모를 때만 화면에서 합친다(다시 배포되면 lessons_included가 와서 건너뜀)
function mergeLessons(x: Any, s: Any, c: Any, l: Any) {
  if (s && !s.lessons_included) s.perSubject = (s.perSubject ?? []).map((p: Any) => (p.subject === "kvocab" && !p.answered && l.kvocab?.stat?.answered ? { ...p, answered: l.kvocab.stat.answered, ok: l.kvocab.stat.ok, accuracy: l.kvocab.stat.accuracy } : p));
  const pred: Any[] = (l.pred ?? []).filter((r: Any) => r.est_correct != null);
  if (x && !x.lessons_included) for (const w of x.weeks ?? []) {
    const end = addD(w.week, 6), gaps = pred.filter((r) => r.date >= w.week && r.date <= end).map((r) => r.est_correct - r.correct);
    if (!gaps.length) continue;
    const g = w.learn.pred_gap ?? { v: null, n: 0 }, n = (g.n ?? 0) + gaps.length;
    w.learn.pred_gap = { v: Math.round((((g.v ?? 0) * (g.n ?? 0) + gaps.reduce((a, b) => a + b, 0)) / n) * 10) / 10, n };
  }
  if (c && !c.lessons_included) for (const row of c.selfVsActual ?? []) {
    if (row.actual_accuracy != null || !(row.subject in LESSON_Q)) continue;
    const m = (l.pred ?? []).find((r: Any) => r.date === row.date && r.subject === row.subject);
    if (m) row.actual_accuracy = m.accuracy;
  }
}
const addD = (d: string, n: number) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };

export function Insight({ api, say }: P) {
  const [sub, setSub] = useState("exec");
  const [s, setS] = useState<Any>(null), [c, setC] = useState<Any>(null), [r, setR] = useState<Any>(null), [ef, setEf] = useState<Any[]>([]), [pr, setPr] = useState<Any[]>([]);
  const [x, setX] = useState<Any>(null), [kp, setKp] = useState<Any>(null), [l, setL] = useState<Any>(null), [tm, setTm] = useState<Any>(null);
  const load = useCallback(async () => {
    const [xx, ss, cc, rr, ee, pp, kk] = await Promise.all([api("exec.stats"), api("stats"), api("compare"), api("reflect.view"), api("ef.list"), api("crud.list", { table: "reflection_prompts" }), api("kpso.stats").catch(() => null)]);
    // 회차형 과목(영어 문법·사회·국어 어휘) 자료: 작은 insight 함수. api가 예전 버전이면(lessons_included 없음) 여기서 채운다
    const ll = await api("insight.lessons", { from: xx?.weeks?.[0]?.week }).catch(() => null);
    if (ll) mergeLessons(xx, ss, cc, ll);
    api("insight.times", { from: START }).then(setTm).catch(() => setTm(null));
    setX(xx); setS(ss); setC(cc); setR(rr); setEf(ee); setPr(pp); setKp(kk); setL(ll);
  }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!s) return <Loading />;
  const from = s.from < START ? START : s.from;
  const daily: Any[] = (s.daily ?? []).filter((d: Any) => d.date >= START);
  const planned = daily.reduce((t, d) => t + d.planned, 0), done = daily.reduce((t, d) => t + d.done, 0);
  // 기초연산 답은 arith_sessions에 있다. 서버(api)가 아직 예전 버전이면 0으로 오므로 화면에서 채운다
  const arDone: Any[] = (s.arith ?? []).filter((a: Any) => a.completed);
  const arN = arDone.reduce((t, a) => t + (a.total ?? 0), 0), arOk = arDone.reduce((t, a) => t + (a.first_try_correct ?? 0), 0);
  const subs: Any[] = (s.perSubject ?? []).map((p: Any) => (p.subject === "arith" && !p.answered && arN ? { ...p, answered: arN, ok: arOk, accuracy: pct(arOk, arN) } : p));
  const ansN = subs.reduce((t, p) => t + (p.answered ?? 0), 0), ansOk = subs.reduce((t, p) => t + (p.ok ?? (p.accuracy != null ? Math.round((p.accuracy * p.answered) / 100) : 0)), 0);
  return (
    <>
      <Segmented items={[["exec", "실행 행동·학습 수행"], ["stats", "학습·오답 통계"], ["ef", "실행기능"], ["meta", "성찰·자기평가 비교"]] as [string, string][]} active={sub} onChange={setSub} />
      <p className="mb-2 text-sm text-slate-500">{md(from)} ~ {md(s.to)} · 점수를 매기려는 게 아니라 지켜보는 용도예요.</p>
      {sub === "exec" && x && <Exec x={x} />}
      {sub === "stats" && (<>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="일정 완료율" value={planned ? `${pct(done, planned)}%` : "-"} sub={`${done}/${planned}개`} />
          <Tile label="처음 정답률" value={ansN ? `${pct(ansOk, ansN)}%` : "-"} sub={`${ansN}문제 (기초연산 포함)`} />
          <Tile label="루틴 완료율" value={s.routine.rate != null ? `${s.routine.rate}%` : "-"} sub={`${s.routine.done}/${s.routine.total}개`} />
          <Tile label="모은 코인" value={Number(s.xp ?? 0).toLocaleString()} sub={`오프라인 활동 ${s.english.done}/${s.english.total}회`} />
        </div>
        {tm && <SubjectTimes tm={tm} />}
        <H>하루하루 흐름</H>
        <p className="-mt-2 mb-2 text-sm text-slate-400">막대나 점을 누르면 그날 값이 보여요</p>
        <div className="grid gap-3 md:grid-cols-2">
          <MiniChart title="일정 완료율" kind="bar" points={daily.map((x: Any) => ({ label: md(x.date), value: x.completion, tip: x.planned ? `${x.done}/${x.planned}` : undefined }))} />
          <MiniChart title="처음 정답률" kind="line" points={daily.map((x: Any) => ({ label: md(x.date), value: x.accuracy, tip: x.answered ? `${x.answered}문제` : undefined }))} note="채점이 끝난 첫 풀이만 세요 (기초연산은 아래 따로)" />
          <MiniChart title="루틴 완료율" kind="bar" points={daily.map((x: Any) => ({ label: md(x.date), value: x.routine }))} />
          <MiniChart title="하루 코인" kind="bar" unit="" max={100} points={daily.map((x: Any) => ({ label: md(x.date), value: x.xp || null }))} />
        </div>
        <H>과목별</H>
        <Card className="!p-4">
          {subs.map((p: Any) => (
            <div key={p.subject} className="border-t border-slate-100 py-2.5 first:border-0 first:pt-0">
              <div className="flex items-baseline justify-between gap-2"><b className="text-slate-800">{p.name}</b><span className="text-sm text-slate-500">일정 {p.done}/{p.planned}{p.completion != null && ` (${p.completion}%)`}</span></div>
              <div className="mt-1.5 flex items-center gap-2"><Bar v={p.accuracy} /><span className="w-28 shrink-0 text-right text-sm text-slate-600">{p.accuracy != null ? <><b className="text-slate-900">{p.accuracy}%</b> · {p.answered}문제</> : <span className="text-slate-400">푼 문제 없음</span>}</span></div>
            </div>
          ))}
          <p className="mt-2 text-xs text-slate-500">막대는 처음 푼 답 정답률(기초연산은 한 번에 맞힌 비율)이에요. 영어는 했는지만 봐요.</p>
        </Card>
        {kp?.total > 0 && <>
          <H>과학</H>
          <p className="-mt-2 mb-2 text-sm text-slate-400">처음 푼 답 {kp.total}개 기준</p>
          <Card className="!p-4">
            {([["영역별", kp.area], ["문제 유형별", kp.type], ["사고 유형별 (서술형)", kp.think]] as [string, Any[]][]).map(([t, rows]) => (
              <div key={t} className="border-t border-slate-100 py-2.5 first:border-0 first:pt-0">
                <p className="mb-1 text-sm font-semibold text-slate-500">{t}</p>
                {rows.length ? rows.map((r: Any) => <div key={r.key} className="flex items-center gap-2 py-1"><span className="w-20 shrink-0 truncate text-sm text-slate-800">{r.key}</span><Bar v={r.rate} tone="bg-sky-500" /><span className="w-24 shrink-0 text-right text-sm text-slate-600"><b className="text-slate-900">{r.rate}%</b> · {r.ok}/{r.n}</span></div>) : <p className="text-sm text-slate-400">채점된 답이 아직 없어요</p>}
              </div>
            ))}
          </Card>
        </>}
        <Reasoning api={api} say={say} />
        {l && <Lessons l={l} />}
        <H>기초연산</H>
        <div className="mb-3 grid gap-3 md:grid-cols-2">
          <MiniChart title="한 번에 맞힌 비율" kind="line" points={s.arith.filter((a: Any) => a.completed).map((a: Any) => ({ label: md(a.date), value: a.accuracy, tip: `${a.first_try_correct}/${a.total}` }))} />
          <MiniChart title="걸린 시간" kind="bar" unit="분" max={15} points={s.arith.filter((a: Any) => a.completed && a.seconds).map((a: Any) => ({ label: md(a.date), value: Math.round(a.seconds / 6) / 10 }))} />
        </div>
        <ArithList rows={s.arith} />
        <H>오답</H>
        <Card className="!p-4">
          {Object.keys(s.wrongStatus).length ? <div className="flex flex-wrap gap-2">{Object.entries(s.wrongStatus).map(([k, v]) => <Pill key={k} tone="indigo">{STATUS_LABEL[k] ?? k} {String(v)}</Pill>)}</div> : <p className="text-slate-500">오답이 아직 없어요</p>}
          {Object.entries(s.causeDist).map(([by, d]: Any) => (
            <div key={by} className="mt-3 border-t border-slate-100 pt-2.5">
              <p className="mb-1 text-sm font-semibold text-slate-500">{({ child: "시윤이 생각", parent: "부모 판단", ai: "AI 제안" } as Record<string, string>)[by] ?? by} 원인</p>
              <div className="flex flex-wrap gap-1.5">{Object.entries(d).sort((a: Any, b: Any) => b[1] - a[1]).map(([k, v]) => <Pill key={k}>{CAUSE_LABEL[k] ?? k} {String(v)}</Pill>)}</div>
            </div>
          ))}
        </Card>
      </>)}
      {sub === "ef" && (<>
        <H>영역별 평균 수행 수준</H>
        <p className="-mt-2 mb-2 text-sm text-slate-400">1이 가장 스스로 한 것, 6은 미완료예요</p>
        <Card className="!p-4">{Object.entries(s.ef).length ? Object.entries(s.ef).map(([k, v]: Any) => (
          <div key={k} className="flex items-center gap-2 py-1"><span className="w-20 shrink-0 text-sm text-slate-800">{DOM[k] ?? k}</span><Bar v={v.avg != null ? ((6 - v.avg) / 5) * 100 : null} tone="bg-emerald-500" /><span className="w-24 shrink-0 text-right text-sm text-slate-600"><b className="text-slate-900">{v.avg?.toFixed(1) ?? "-"}</b> · {v.n}회</span></div>
        )) : <p className="text-slate-500">관찰 기록이 아직 없어요. 오늘 탭 아래에서 기록해요.</p>}</Card>
        {ef.length > 0 && <>
          <H>최근 기록</H>
          <Card className="!p-4">{ef.slice(-30).reverse().map((e) => (
            <div key={e.id} className="border-t border-slate-100 py-2 first:border-0 first:pt-0">
              <div className="flex items-baseline justify-between gap-2"><b className="text-slate-800">{DOM[e.domain] ?? e.domain}</b><span className="text-sm text-slate-500">{md(e.date)} · 수준 {e.level ?? "-"}</span></div>
              <p className="text-sm text-slate-600">{[e.delay_min != null && `지연 ${e.delay_min}분`, e.prompts != null && `재촉 ${e.prompts}번`, e.intervention && `개입 ${e.intervention}`, e.memo].filter(Boolean).join(" · ")}</p>
            </div>
          ))}</Card>
        </>}
      </>)}
      {sub === "meta" && c && r && <Meta c={c} r={r} pr={pr} />}
    </>
  );
}

// 기초연산 날마다: 최근 5번, 더 보기
function ArithList({ rows }: { rows: Any[] }) {
  const [more, setMore] = useState(false);
  const all = rows.slice().reverse(), shown = more ? all : all.slice(0, 5);
  if (!all.length) return <Card>아직 기록이 없어요</Card>;
  return (
    <Card className="!p-4">
      {shown.map((a: Any, i: number) => (
        <div key={i} className="border-t border-slate-100 py-2 first:border-0 first:pt-0">
          <div className="flex items-center gap-2"><b className="w-12 shrink-0 text-slate-800">{md(a.date)}</b><Bar v={a.accuracy} /><span className="w-28 shrink-0 text-right text-sm text-slate-600">{a.completed ? <><b className="text-slate-900">{a.first_try_correct}/{a.total}</b>{a.seconds ? ` · ${Math.round(a.seconds / 60)}분` : ""}</> : <span className="text-amber-700">하다 멈춤</span>}</span></div>
          <p className="ml-14 text-xs text-slate-400">{a.levelName}</p>
        </div>
      ))}
      {all.length > 5 && <Btn kind="ghost" onClick={() => setMore(!more)}>{more ? "최근 5번만" : `전체 ${all.length}번 보기`}</Btn>}
    </Card>
  );
}

// 질문 코드 → 질문 글, 숫자 답 → 고른 말로 바꿔서 보여 준다
function QA({ answers, prompts }: { answers: Any; prompts: Any[] }) {
  if (!answers || typeof answers !== "object") return <p className="text-slate-700">{answers == null ? "" : String(answers)}</p>;
  const rows = Object.entries(answers).filter(([, v]) => v !== null && v !== undefined && v !== "");
  if (!rows.length) return null;
  return (
    <ul className="mt-1 space-y-0.5 text-slate-700">{rows.map(([k, v]) => {
      const p = prompts.find((x) => x.code === k);
      const val = typeof v === "number" && p?.options?.labels?.[v - 1] ? `${p.options.labels[v - 1]} (${v}/${p.options.max ?? p.options.labels.length})` : typeof v === "object" ? Object.values(v as Any).join(", ") : String(v);
      return <li key={k}>· {p?.text ?? k} <b className="text-slate-900">{val}</b></li>;
    })}</ul>
  );
}

// ---------- 성찰·자기평가: 매일 쌓이므로 요약 → 주별 추이 → 글로 쓴 답(최근 7일, 더 보기) ----------
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
const mondayOf = (d: string) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
const num = (v: Any) => (typeof v === "number" ? v : null);

function Meta({ c, r, pr }: { c: Any; r: Any; pr: Any[] }) {
  const [more, setMore] = useState(false);
  const checks: Any[] = r.checkins ?? [];
  const day = (x: Any) => String(x.created_at).slice(0, 10);
  // 과목별 요약
  const subjects = [...new Set(checks.map((x) => x.subject).filter(Boolean))] as string[];
  const rows = subjects.map((sub) => {
    const cs = checks.filter((x) => x.subject === sub);
    const before = cs.filter((x) => x.phase === "before"), after = cs.filter((x) => x.phase === "after");
    const diff = avg(before.map((x) => num(x.answers?.b_diff)).filter((v): v is number => v != null));
    const know = avg(before.map((x) => num(x.answers?.b_know)).filter((v): v is number => v != null));
    const conf = avg(after.map((x) => num(x.answers?.a_conf)).filter((v): v is number => v != null));
    const vs = { easy: 0, same: 0, hard: 0 };
    for (const x of after) { const v = x.answers?.a_vs; if (typeof v !== "string") continue; if (v.startsWith("더 쉬웠")) vs.easy++; else if (v.startsWith("비슷했")) vs.same++; else if (v.startsWith("더 어려웠")) vs.hard++; }
    const acc = c.selfVsActual.filter((x: Any) => x.subject === sub && x.actual_accuracy != null).map((x: Any) => x.actual_accuracy);
    const accAvg = avg(acc);
    let flag: Any = null;
    if (conf != null && accAvg != null && conf >= 4 && accAvg < 60) flag = <Pill tone="rose">자신감 &gt; 실제</Pill>;
    else if (conf != null && accAvg != null && conf <= 2 && accAvg >= 80) flag = <Pill tone="amber">실제보다 낮게 봄</Pill>;
    else if (conf != null && accAvg != null) flag = <Pill tone="green">대체로 맞게 봄</Pill>;
    return { sub, n: before.length + after.length, diff, know, conf, vs, accAvg, flag };
  });
  // 주별 추이
  const weeks = [...new Set([...checks.map((x) => mondayOf(day(x))), ...(r.mood ?? []).map((m: Any) => mondayOf(m.date))])].sort().reverse();
  const wrows = weeks.map((w) => {
    const ms = (r.mood ?? []).filter((m: Any) => mondayOf(m.date) === w);
    const acc = c.selfVsActual.filter((x: Any) => mondayOf(x.date) === w && x.actual_accuracy != null).map((x: Any) => x.actual_accuracy);
    const confs = checks.filter((x) => x.phase === "after" && mondayOf(day(x)) === w).map((x) => num(x.answers?.a_conf)).filter((v): v is number => v != null);
    return { w, mood: avg(ms.map((m: Any) => m.mood).filter(Boolean)), energy: avg(ms.map((m: Any) => m.energy).filter(Boolean)), n: checks.filter((x) => mondayOf(day(x)) === w).length, conf: avg(confs), acc: avg(acc) };
  });
  // 글로 쓴 답만, 날짜별
  const textCodes = new Set(pr.filter((p) => p.kind === "text").map((p) => p.code));
  const notes: { date: string; sub: string; q: string; a: string }[] = [];
  for (const x of checks) for (const [k, v] of Object.entries(x.answers ?? {})) if (textCodes.has(k) && typeof v === "string" && v.trim().length >= 2) notes.push({ date: day(x), sub: SUBJECT_LABEL[x.subject] ?? "", q: pr.find((p) => p.code === k)?.text ?? k, a: v.trim() });
  for (const m of r.mood ?? []) if (m.note && String(m.note).trim().length >= 2) notes.push({ date: m.date, sub: m.moment === "before_study" ? "마음" : "하루 끝", q: m.moment === "before_study" ? "요즘 마음에 걸리는 일" : "하루 마무리 한마디", a: m.note });
  notes.sort((a, b) => b.date.localeCompare(a.date));
  const dates = [...new Set(notes.map((n) => n.date))];
  const shown = more ? dates : dates.slice(0, 7);
  const cell = (v: number | null, suf = "") => (v == null ? <span className="text-slate-400">-</span> : `${v}${suf}`);
  return (
    <>
      <H>과목별 요약 (최근 4주)</H>
      <Card className="!p-4">
        {rows.length ? rows.map((x) => (
          <div key={x.sub} className="border-t border-slate-100 py-2.5 first:border-0 first:pt-0">
            <div className="flex items-center justify-between gap-2"><b className="text-slate-800">{SUBJECT_LABEL[x.sub] ?? x.sub}</b>{x.flag}</div>
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-sm text-slate-600">
              <span>아는 정도 <b className="text-slate-900">{cell(x.know, "/5")}</b></span>
              <span>예상 난이도 <b className="text-slate-900">{cell(x.diff, "/5")}</b></span>
              <span>끝난 뒤 자신감 <b className="text-slate-900">{cell(x.conf, "/5")}</b></span>
              <span>실제 정답률 <b className="text-slate-900">{cell(x.accAvg, "%")}</b></span>
            </div>
            {x.vs.easy + x.vs.same + x.vs.hard > 0 && <p className="mt-0.5 text-xs text-slate-500">예상과 비교: 쉬움 {x.vs.easy} · 비슷 {x.vs.same} · 어려움 {x.vs.hard}</p>}
          </div>
        )) : <p className="text-slate-500">아직 기록이 없어요</p>}
        <p className="mt-2 text-xs text-slate-500">숫자는 평균이에요. 끝난 뒤 자신감과 실제 정답률을 비교해서 자기가 얼마나 정확하게 아는지(메타인지)를 봐요.</p>
      </Card>
      <H>주별 추이</H>
      <div className="mb-3 grid gap-3 md:grid-cols-2">
        <MiniChart title="끝난 뒤 자신감" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.conf }))} empty="자신감 답이 쌓이면 보여요" />
        <MiniChart title="실제 처음 정답률" kind="line" points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.acc }))} />
        <MiniChart title="기분" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.mood }))} />
        <MiniChart title="공부할 마음" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.energy }))} />
      </div>
      <Card className="!p-4">
        {wrows.length ? wrows.map((x) => (
          <div key={x.w} className="border-t border-slate-100 py-2.5 first:border-0 first:pt-0">
            <div className="flex items-baseline justify-between gap-2"><b className="text-slate-800">{md(x.w)} 주</b><span className="text-sm text-slate-500">점검 {x.n}번</span></div>
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-sm text-slate-600">
              <span>기분 <b className="text-slate-900">{x.mood != null ? `${["😢", "🙁", "😐", "🙂", "😄"][Math.round(x.mood) - 1]} ${x.mood}` : "-"}</b></span>
              <span>공부할 마음 <b className="text-slate-900">{cell(x.energy, "/5")}</b></span>
              <span>끝난 뒤 자신감 <b className="text-slate-900">{cell(x.conf, "/5")}</b></span>
              <span>처음 정답률 <b className="text-slate-900">{cell(x.acc, "%")}</b></span>
            </div>
          </div>
        )) : <p className="text-slate-500">아직 기록이 없어요</p>}
      </Card>
      <H>오답 원인: 시윤이 vs 부모 {c.causeAgreement != null && <Pill>일치 {c.causeAgreement}%</Pill>}</H>
      <Card>{c.causePairs.length ? (() => { const cnt: Record<string, number> = {}; for (const p of c.causePairs) { const k = p.match ? `같음: ${CAUSE_LABEL[p.child]}` : `시윤 ${CAUSE_LABEL[p.child]} ↔ 부모 ${CAUSE_LABEL[p.parent]}`; cnt[k] = (cnt[k] ?? 0) + 1; } return <div className="flex flex-wrap gap-2">{Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => <Pill key={k} tone={k.startsWith("같음") ? "green" : "amber"}>{k} · {v}건</Pill>)}</div>; })() : "둘 다 기록한 오답이 아직 없어요"}</Card>
      <H>시윤이가 글로 쓴 것 ({more ? "전체" : "최근 7일"})</H>
      {shown.length ? shown.map((d) => (
        <details key={d} className="mb-2 rounded-2xl bg-white p-3 ring-1 ring-slate-100" open={d === shown[0]}>
          <summary className="cursor-pointer font-semibold">{md(d)} <span className="text-sm font-normal text-slate-500">{notes.filter((n) => n.date === d).length}개</span></summary>
          <ul className="mt-2 space-y-1">{notes.filter((n) => n.date === d).map((n, i) => <li key={i}><span className="text-sm text-slate-500">{n.sub} · {n.q}</span><br />{n.a}</li>)}</ul>
        </details>
      )) : <Card>아직 글로 쓴 답이 없어요 (한 글자 답은 빼고 보여요)</Card>}
      {dates.length > 7 && <Btn kind="ghost" onClick={() => setMore(!more)}>{more ? "최근 7일만" : `전체 ${dates.length}일 보기`}</Btn>}
      <H>주간·월간 돌아보기</H>
      {(r.reflections ?? []).length ? r.reflections.slice().reverse().map((x: Any, i: number) => (
        <details key={x.id} className="mb-2 rounded-2xl bg-white p-3 ring-1 ring-slate-100" open={i === 0}>
          <summary className="cursor-pointer font-semibold">{x.period === "weekly" ? "주간" : "월간"} {x.period_start}</summary>
          <QA answers={x.answers} prompts={pr} />
        </details>
      )) : <Card>아직 돌아보기가 없어요</Card>}
      {(r.revisions ?? []).length > 0 && <details className="mt-4 text-slate-600"><summary className="cursor-pointer">고쳐 쓴 기록 {r.revisions.length}개</summary>{r.revisions.slice(0, 10).map((x: Any) => <Card key={x.id} className="mb-1 mt-1 text-sm">{x.revised_at.slice(0, 16).replace("T", " ")}<QA answers={x.previous} prompts={pr} /></Card>)}</details>}
    </>
  );
}

// ---------- 실행 행동 / 학습 수행: 이번 주·지난주·4주 추이. 기록이 5번 미만이면 숫자 대신 '관찰 데이터 부족' ----------
function Exec({ x }: { x: Any }) {
  // 공부 시작(12/7) 전 주는 기록이 없으니 빼고, 최근 주가 왼쪽에 오게
  const ws: Any[] = x.weeks.filter((w: Any) => w.week >= START);
  const label = (w: Any) => (w.current ? "이번 주" : `${md(w.week)} 주`);
  const cell = (m: { v: number | null; n: number } | undefined, unit = "%", sign = false) => {
    if (!m || m.n < 5 || m.v == null) return <span className="text-xs text-slate-400">부족 · {m?.n ?? 0}번</span>;
    return <><b className="text-slate-900">{sign && m.v > 0 ? "+" : ""}{m.v}{unit}</b> <span className="text-xs text-slate-400">{m.n}번</span></>;
  };
  const cols = ["grid-cols-1", "grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-4"][ws.length] ?? "grid-cols-4";
  const Table = ({ rows }: { rows: [string, (w: Any) => Any, string?][] }) => (
    <Card className="!p-4">
      {rows.map(([name, f, hint]) => (
        <div key={name} className="border-t border-slate-100 py-2.5 first:border-0 first:pt-0">
          <b className="text-slate-800">{name}</b>{hint && <p className="text-xs text-slate-400">{hint}</p>}
          <div className={`mt-1 grid ${cols} gap-2`}>{ws.slice().reverse().map((w) => (
            <div key={w.week} className={`rounded-xl px-2.5 py-1.5 text-sm ${w.current ? "bg-indigo-50" : "bg-slate-50"}`}><p className={`text-xs ${w.current ? "font-semibold text-indigo-700" : "text-slate-500"}`}>{label(w)}</p><div className="text-slate-600">{f(w)}</div></div>
          ))}</div>
        </div>
      ))}
    </Card>
  );
  const cd = (w: Any, by: string) => { const d = w.learn.causes?.[by] ?? {}; const e = Object.entries(d).sort((a: Any, b: Any) => b[1] - a[1]); return e.length ? <span>{e.slice(0, 3).map(([k, v]) => `${CAUSE_LABEL[k] ?? k} ${v}`).join(", ")}</span> : <span className="text-slate-400">-</span>; };
  return (
    <>
      {x.tips.length > 0 && <Card className="mb-3 bg-emerald-50 ring-emerald-100"><b>도움을 줄여 볼 때예요 (제안일 뿐, 바뀌는 건 없어요)</b>{x.tips.map((t: string, i: number) => <p key={i} className="mt-1">· {t}</p>)}</Card>}
      <div className="mb-3 grid gap-3 md:grid-cols-2">
        <MiniChart title="자발적 착수 비율" kind="line" points={ws.map((w) => ({ label: label(w), value: w.exec.self_start.n >= 5 ? w.exec.self_start.v : null, tip: `${w.exec.self_start.n}번` }))} empty="시작 기록이 쌓이면 보여요" />
        <MiniChart title="독립 수행 비율" kind="line" points={ws.map((w) => ({ label: label(w), value: w.exec.independent.n >= 5 ? w.exec.independent.v : null, tip: `${w.exec.independent.n}번` }))} empty="완료 기록이 쌓이면 보여요" />
      </div>
      <H>실행 행동</H>
      <Table rows={[
        ["자발적 착수 비율", (w) => cell(w.exec.self_start), "재촉 없이 계획 시각 15분 안에 시작 ÷ 시작한 과제"],
        ["평균 착수 지연", (w) => cell(w.exec.delay, "분", true), "시작 시각 − 계획 시각의 중간값"],
        ["과제 완료율", (w) => <>{cell(w.exec.completion)}{w.exec.completion.late_done > 0 && <p className="text-xs text-slate-500">밀린 뒤 끝냄 {w.exec.completion.late_done}</p>}</>],
        ["독립 수행 비율", (w) => cell(w.exec.independent), "부모 개입 버튼이 없는 과제 ÷ 완료 과제"],
        ["부모 개입 횟수", (w) => <span>시작 재촉 {w.exec.interventions.prompt_start} · 도움 {w.exec.interventions.parent_help} · 대신 함 {w.exec.interventions.parent_did}</span>],
        ["반복 과제 지속률", (w) => cell(w.exec.daily), "기초연산·어휘·영작을 다 한 날 ÷ 있었던 날"],
        ["루틴 스스로 한 비율", (w) => cell(w.exec.routine_self), "말하기 전에 했음 ÷ 확인한 루틴"],
      ]} />
      <H>단계별 혼자 해낸 비율</H>
      <Table rows={[
        ["1. 할 일 확인", () => <span className="text-xs text-slate-400">앱이 보여 줌</span>],
        ["2. 직접 착수", (w) => cell(w.stages.s2), "재촉 없이 15분 안에 시작 ÷ 전체 과제"],
        ["3. 진행 중 점검", (w) => cell(w.stages.s3), "멈춘 뒤 재촉 없이 다시 이어간 비율"],
        ["4. 결과 점검", (w) => <>{cell(w.stages.s4)}<p className="text-xs text-slate-500">원인 일치 {w.stages.s4.pairs >= 5 ? `${w.stages.s4.agree}%` : `부족(${w.stages.s4.pairs})`}</p></>, "제출 전 확인을 한 과제 ÷ 제출 과제"],
        ["5. 다음 일 선택", (w) => <>{cell(w.stages.s5 ?? { v: null, n: 0 })}<p className="text-xs text-slate-500">정한 시각 지킴 {w.stages.s5?.kept_n >= 3 ? `${w.stages.s5.kept}%` : `부족(${w.stages.s5?.kept_n ?? 0})`}</p></>, "공부가 2개 이상인 날 중 다음 할 일을 스스로 고른 날"],
      ]} />
      <H>학습 수행</H>
      <Table rows={[
        ["처음 정답률", (w) => cell(w.learn.accuracy), "처음 답 기준"],
        ["완성 답안 비율", (w) => cell(w.learn.complete), "맞음 중 '보완'이 없는 비율"],
        ["오답 재도전율", (w) => cell(w.learn.retry), "다시 푼 오답 ÷ 생긴 오답"],
        ["재도전 후 정답률", (w) => cell(w.learn.retry_ok)],
        ["예상 − 실제 (개수)", (w) => cell(w.learn.pred_gap, "개", true), "+면 실제보다 크게 예상"],
        ["예상 − 실제 (시간)", (w) => cell(w.learn.time_gap, "분", true), "−면 예상보다 오래 걸림"],
        ["오답 원인 (시윤이)", (w) => cd(w, "child")],
        ["오답 원인 (부모)", (w) => cd(w, "parent")],
      ]} />
      <p className="mt-2 text-sm text-slate-500">5번 미만인 칸은 판단하지 않아요. 변화는 2주 이상 추세로만 봐 주세요.</p>
    </>
  );
}

// 회차형 과목: 회차마다 퀴즈 점수(첫 시도)·그 자리 다시 풀기, 시작 전 예상과 비교, 국어 단어 상태
function Lessons({ l }: { l: Any }) {
  const rows: Any[] = [...(l.grammar ?? []).map((r: Any) => ({ ...r, subject: "grammar" })), ...(l.society ?? []).map((r: Any) => ({ ...r, subject: "society" }))].filter((r) => !r.review).sort((a, b) => b.date.localeCompare(a.date));
  const kv: Any[] = [...(l.kvocab?.sessions ?? [])].reverse();
  const pred: Any[] = l.pred ?? [];
  const est = (subject: string, date: string) => pred.find((p) => p.subject === subject && p.date === date)?.est_correct;
  const ws = l.kvocab?.word_status ?? {}, wTot = Object.values(ws).reduce((t: number, v: Any) => t + v, 0) as number;
  if (!rows.length && !kv.length && !wTot) return null;
  return (<>
    <H>영어 문법 · 사회 · 국어 어휘</H>
    <p className="-mt-2 mb-2 text-sm text-slate-400">회차마다 처음 푼 점수, 시작 전에 예상한 개수, 그 자리에서 다시 푼 문제</p>
    <Card className="!p-4">
      {rows.map((r, i) => { const e = est(r.subject, r.date); return (
        <div key={i} className="border-t border-slate-100 py-2 first:border-0 first:pt-0">
          <div className="flex items-baseline justify-between gap-2"><b className="min-w-0 truncate text-slate-800">{SUBJECT_LABEL[r.subject]} {r.lesson}. {r.title}</b><span className="shrink-0 text-sm text-slate-500">{md(r.date)}</span></div>
          <p className="text-sm text-slate-600"><b className="text-slate-900">{r.quiz_correct}/{r.quiz_total}</b>{e != null && ` · 예상 ${e}`}{r.retried_in_place > 0 && ` · 다시 풀기 ${r.retried_in_place}개 중 ${r.retry_ok}개 맞힘`}{r.shown_answer > 0 && ` · 해설 본 문제 ${r.shown_answer}`}{r.minutes != null ? ` · ${r.minutes}분` : r.outlier ? " · 시간 측정 이상" : ""}</p>
        </div>); })}
      {kv.map((k, i) => { const e = est("kvocab", k.date); return (
        <div key={`k${i}`} className="border-t border-slate-100 py-2 first:border-0 first:pt-0">
          <div className="flex items-baseline justify-between gap-2"><b className="text-slate-800">국어 어휘 파트 {k.part}</b><span className="text-sm text-slate-500">{md(k.date)}</span></div>
          <p className="text-sm text-slate-600">마무리 <b className="text-slate-900">{k.final}</b>{e != null && ` · 예상 ${e}`}{k.warmup && ` · 복습 ${k.warmup}`}{k.minutes != null ? ` · ${k.minutes}분` : k.outlier ? " · 시간 측정 이상" : ""}</p>
        </div>); })}
      {wTot > 0 && <div className="mt-2 border-t border-slate-100 pt-2.5">
        <p className="mb-1 text-sm font-semibold text-slate-500">국어 단어 {wTot}개</p>
        <div className="flex flex-wrap gap-1.5">{([["mastered", "익힘"], ["review", "복습 중"], ["learning", "다시 볼 단어"], ["new", "처음 봄"]] as [string, string][]).map(([k, t]) => <Pill key={k}>{t} {ws[k] ?? 0}</Pill>)}</div>
        {(l.kvocab?.often_wrong ?? []).length > 0 && <p className="mt-2 text-sm text-slate-600">자주 틀린 단어: {l.kvocab.often_wrong.map((w: Any) => `${w.word}(${w.wrong})`).join(", ")}</p>}
      </div>}
    </Card>
  </>);
}

// 과목별 걸린 시간(12/18 지향): 멈춤·자동 멈춤 뺀 실제 시간, 계획의 3배 넘으면 '측정 이상'으로 뺌
const TIME_ORDER = ["math", "science", "grammar", "kvocab", "info", "arith", "wrong_review"];
function SubjectTimes({ tm }: { tm: Any }) {
  const [wk, setWk] = useState("all");
  const items: Any[] = (tm.items ?? []).filter((i: Any) => i.kind !== "reflection" && i.kind !== "english");
  const keyOf = (i: Any) => (i.kind === "wrong_review" ? "wrong_review" : i.subject ?? i.kind);
  const weekOf = (d: string) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
  const weeks = [...new Set(items.map((i) => weekOf(i.date)))].sort().reverse();
  const sel = wk === "all" ? items : items.filter((i) => weekOf(i.date) === wk);
  const g: Record<string, { n: number; sum: number; plan: number; pn: number; bad: number; days: Set<string> }> = {};
  for (const i of sel) {
    const k = keyOf(i); const r = (g[k] ??= { n: 0, sum: 0, plan: 0, pn: 0, bad: 0, days: new Set() });
    if (i.minutes == null || i.outlier) { if (i.outlier) r.bad++; continue; }
    r.n++; r.sum += i.minutes; r.days.add(i.date);
    if (i.plan) { r.plan += i.plan; r.pn++; }
  }
  const rows = Object.entries(g).filter(([, r]) => r.n || r.bad).sort((a, b) => ((TIME_ORDER.indexOf(a[0]) + 1 || 99) - (TIME_ORDER.indexOf(b[0]) + 1 || 99)));
  const label = (k: string) => (k === "wrong_review" ? "오답 다시 풀기" : SUBJECT_LABEL[k] ?? k);
  const max = Math.max(1, ...rows.map(([, r]) => Math.max(r.sum / (r.n || 1), r.pn ? r.plan / r.pn : 0)));
  const total = rows.reduce((t, [, r]) => t + r.sum, 0);
  return <>
    <H>과목별 걸린 시간</H>
    <p className="-mt-2 mb-2 text-sm text-slate-400">멈춘 시간은 빼고, 계획의 3배가 넘으면 측정 이상으로 빼요. 막대 = 한 번 평균, 회색 선 = 계획</p>
    <div className="mb-2 flex gap-2 overflow-x-auto pb-1">{[["all", "전체"], ...weeks.map((w) => [w, `${md(w)} 주`])].map(([v, l]) => <button key={v} onClick={() => setWk(v)} className={`min-h-9 shrink-0 rounded-full px-3.5 text-sm font-semibold ring-1 ${wk === v ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-600 ring-slate-200"}`}>{l}</button>)}</div>
    <Card className="space-y-3 p-4">
      {rows.map(([k, r]) => {
        const avg = r.n ? Math.round(r.sum / r.n) : null, plan = r.pn ? Math.round(r.plan / r.pn) : null;
        return <div key={k}>
          <div className="flex flex-wrap items-baseline gap-x-2"><b className="text-slate-800">{label(k)}</b><span className="text-sm text-slate-600">한 번 평균 <b className="text-slate-900">{avg ?? "-"}분</b>{plan != null && ` · 계획 ${plan}분`}</span><span className="text-xs text-slate-400">합계 {r.sum}분 · {r.n}번{r.bad ? ` · 측정 이상 ${r.bad}번 뺌` : ""}</span></div>
          <div className="relative mt-1 h-2.5 rounded-full bg-slate-100"><div className={`h-2.5 rounded-full ${plan != null && avg != null && avg > plan * 1.3 ? "bg-amber-500" : "bg-indigo-500"}`} style={{ width: `${((avg ?? 0) / max) * 100}%` }} />{plan != null && <div className="absolute top-[-3px] h-4 w-0.5 bg-slate-400" style={{ left: `${(plan / max) * 100}%` }} />}</div>
        </div>;
      })}
      {!rows.length && <p className="text-slate-500">아직 잰 시간이 없어요.</p>}
      {rows.length > 0 && <p className="border-t border-slate-100 pt-2 text-sm text-slate-500">모두 합쳐 {Math.floor(total / 60)}시간 {total % 60}분</p>}
    </Card>
  </>;
}
