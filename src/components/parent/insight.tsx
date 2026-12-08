"use client";
import { MiniChart } from "../charts";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Pill, Segmented, Loading } from "../ui";
import { CAUSE_LABEL, STATUS_LABEL, SUBJECT_LABEL } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const DOM: Record<string, string> = { initiation: "시작하기", planning: "계획·순서", focus: "집중 유지", persistence: "과제 지속", completion: "마무리", self_check: "자기 점검", error_fix: "오류 수정", independence: "독립 수행" };

export function Insight({ api }: P) {
  const [sub, setSub] = useState("exec");
  const [s, setS] = useState<Any>(null), [c, setC] = useState<Any>(null), [r, setR] = useState<Any>(null), [ef, setEf] = useState<Any[]>([]), [pr, setPr] = useState<Any[]>([]);
  const [x, setX] = useState<Any>(null), [kp, setKp] = useState<Any>(null);
  const load = useCallback(async () => { setX(await api("exec.stats")); setS(await api("stats")); setC(await api("compare")); setR(await api("reflect.view")); setEf(await api("ef.list")); setPr(await api("crud.list", { table: "reflection_prompts" })); setKp(await api("kpso.stats").catch(() => null)); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!s) return <Loading />;
  const bar = (v: number | null) => <div className="h-3 w-20 shrink-0 rounded bg-slate-200 sm:w-40"><div className="h-3 rounded bg-indigo-500" style={{ width: `${v ?? 0}%` }} /></div>;
  return (
    <>
      <Segmented items={[["exec", "실행 행동·학습 수행"], ["stats", "학습·오답 통계"], ["ef", "실행기능"], ["meta", "성찰·자기평가 비교"]] as [string, string][]} active={sub} onChange={setSub} />
      <p className="mb-2 text-sm text-slate-500">{s.from} ~ {s.to} · 시윤이의 능력을 점수로 매기는 용도가 아니라 지켜보는 용도예요.</p>
      {sub === "exec" && x && <Exec x={x} />}
      {sub === "stats" && (<>
        <H>하루하루 흐름 <span className="text-base font-medium text-slate-400">막대나 점을 누르면 그날 값이 보여요</span></H>
        <div className="grid gap-3 md:grid-cols-2">
          <MiniChart title="일정 완료율" kind="bar" points={(s.daily ?? []).map((x: Any) => ({ label: x.date.slice(5).replace("-", "/"), value: x.completion, tip: x.planned ? `${x.done}/${x.planned}` : undefined }))} />
          <MiniChart title="처음 정답률" kind="line" points={(s.daily ?? []).map((x: Any) => ({ label: x.date.slice(5).replace("-", "/"), value: x.accuracy, tip: x.answered ? `${x.answered}문제` : undefined }))} note="채점이 끝난 첫 풀이만 세요" />
          <MiniChart title="루틴 완료율" kind="bar" points={(s.daily ?? []).map((x: Any) => ({ label: x.date.slice(5).replace("-", "/"), value: x.routine }))} />
          <MiniChart title="하루 코인" kind="bar" unit="" max={100} points={(s.daily ?? []).map((x: Any) => ({ label: x.date.slice(5).replace("-", "/"), value: x.xp || null }))} />
        </div>
        <H>과목별</H>
        <Card className="overflow-x-auto"><table className="w-full min-w-[22rem] text-left"><thead><tr className="whitespace-nowrap text-sm text-slate-500"><th className="pr-3">과목</th><th className="pr-3">일정 완료</th><th className="pr-3">푼 문제</th><th>처음 정답률</th></tr></thead><tbody>{s.perSubject.map((p: Any) => <tr key={p.subject} className="border-t"><td className="whitespace-nowrap py-2 pr-3 font-semibold">{p.name}</td><td className="whitespace-nowrap pr-3">{p.done}/{p.planned} {p.completion != null && <span className="text-sm text-slate-500">({p.completion}%)</span>}</td><td>{p.answered}</td><td className="flex items-center gap-2 py-2">{p.accuracy != null ? <>{bar(p.accuracy)}{p.accuracy}%</> : "-"}</td></tr>)}</tbody></table><p className="mt-2 text-sm text-slate-500">영어는 성취도 통계에서 빼고 아래에 했는지만 보여요.</p></Card>
        {kp?.total > 0 && <>
          <H>과학 (KPSO 대비) <span className="text-base font-medium text-slate-400">처음 푼 답 {kp.total}개 기준</span></H>
          <div className="mb-3 grid gap-3 md:grid-cols-3">{([["영역별", kp.area], ["문제 유형별", kp.type], ["사고 유형별 (서술형)", kp.think]] as [string, Any[]][]).map(([t, rows]) => (
            <Card key={t}><p className="mb-2 font-bold">{t}</p>{rows.length ? rows.map((r: Any) => <div key={r.key} className="flex items-center gap-2 py-1"><span className="w-24 shrink-0 text-sm">{r.key}</span>{bar(r.rate)}<span className="text-sm text-slate-600">{r.rate}% ({r.ok}/{r.n})</span></div>) : <p className="text-sm text-slate-500">아직 없어요</p>}</Card>
          ))}</div>
        </>}
        <H>생활·영어</H>
        <Card>루틴 완료율 {s.routine.rate ?? "-"}% ({s.routine.done}/{s.routine.total}) · 영어 실행 {s.english.done}/{s.english.total}회 · 모은 코인 {s.xp}</Card>
        <H>기초연산</H>
        <div className="mb-3 grid gap-3 md:grid-cols-2">
          <MiniChart title="한 번에 맞힌 비율" kind="line" points={s.arith.filter((a: Any) => a.completed).map((a: Any) => ({ label: a.date.slice(5).replace("-", "/"), value: a.accuracy, tip: `${a.first_try_correct}/${a.total}` }))} />
          <MiniChart title="걸린 시간" kind="bar" unit="분" max={15} points={s.arith.filter((a: Any) => a.completed && a.seconds).map((a: Any) => ({ label: a.date.slice(5).replace("-", "/"), value: Math.round(a.seconds / 6) / 10 }))} />
        </div>
        <Card>{s.arith.length ? s.arith.map((a: Any, i: number) => <p key={i}>{a.date} · {a.levelName} · {a.first_try_correct}/{a.total} 한 번에 정답{a.seconds ? ` · ${Math.round(a.seconds / 60)}분` : ""}</p>) : "아직 기록이 없어요"}</Card>
        <H>오답</H>
        <Card><div className="flex flex-wrap gap-2">{Object.entries(s.wrongStatus).map(([k, v]) => <Pill key={k}>{STATUS_LABEL[k]} {String(v)}</Pill>)}</div>
          {Object.entries(s.causeDist).map(([by, d]: Any) => <p key={by} className="mt-2"><b>{{ child: "시윤이 생각", parent: "부모 판단", ai: "AI 제안" }[by as string]}:</b> {Object.entries(d).map(([k, v]) => `${CAUSE_LABEL[k]} ${v}`).join(", ")}</p>)}</Card>
      </>)}
      {sub === "ef" && (<>
        <H>영역별 평균 수행 수준 (1이 가장 스스로 한 것, 6은 미완료)</H>
        <Card>{Object.entries(s.ef).length ? Object.entries(s.ef).map(([k, v]: Any) => <p key={k}>{DOM[k]}: {v.avg?.toFixed(1)} ({v.n}회 관찰)</p>) : "관찰 기록이 아직 없어요. 오늘 탭 아래에서 기록해요."}</Card>
        <H>최근 기록</H>
        {ef.slice(-30).reverse().map((e) => <Card key={e.id} className="mb-1 text-base">{e.date} · {DOM[e.domain]} · 수준 {e.level ?? "-"} {e.delay_min != null && `· 지연 ${e.delay_min}분`} {e.prompts != null && `· 재촉 ${e.prompts}번`} {e.intervention && `· 개입 ${e.intervention}`} {e.memo && <span className="text-slate-500">· {e.memo}</span>}</Card>)}
      </>)}
      {sub === "meta" && c && r && <Meta c={c} r={r} pr={pr} />}
    </>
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
      <Card className="overflow-x-auto">
        {rows.length ? <table className="w-full min-w-[640px] text-left text-base"><thead><tr className="text-sm text-slate-500"><th className="py-1">과목</th><th>시작 전 아는 정도</th><th>예상 난이도</th><th>끝난 뒤 자신감</th><th>예상과 비교</th><th>실제 처음 정답률</th><th></th></tr></thead>
          <tbody>{rows.map((x) => <tr key={x.sub} className="border-t"><td className="py-2 font-semibold">{SUBJECT_LABEL[x.sub] ?? x.sub}</td><td>{cell(x.know, "/5")}</td><td>{cell(x.diff, "/5")}</td><td>{cell(x.conf, "/5")}</td><td className="text-sm">쉬움 {x.vs.easy} · 비슷 {x.vs.same} · 어려움 {x.vs.hard}</td><td>{cell(x.accAvg, "%")}</td><td>{x.flag}</td></tr>)}</tbody></table> : "아직 기록이 없어요"}
        <p className="mt-2 text-sm text-slate-500">숫자는 평균이에요. 끝난 뒤 자신감과 실제 정답률을 비교해서, 자기가 얼마나 정확하게 아는지(메타인지)를 봐요.</p>
      </Card>
      <H>주별 추이</H>
      <div className="mb-3 grid gap-3 md:grid-cols-2">
        <MiniChart title="끝난 뒤 자신감" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.conf }))} empty="자신감 답이 쌓이면 보여요" />
        <MiniChart title="실제 처음 정답률" kind="line" points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.acc }))} />
        <MiniChart title="기분" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.mood }))} />
        <MiniChart title="공부할 마음" kind="line" unit="" max={5} points={wrows.slice().reverse().map((x) => ({ label: x.w.slice(5).replace("-", "/"), value: x.energy }))} />
      </div>
      <Card className="overflow-x-auto">
        {wrows.length ? <table className="w-full min-w-[520px] text-left text-base"><thead><tr className="text-sm text-slate-500"><th className="py-1">주(월요일)</th><th>기분</th><th>공부할 마음</th><th>점검 횟수</th><th>끝난 뒤 자신감</th><th>처음 정답률</th></tr></thead>
          <tbody>{wrows.map((x) => <tr key={x.w} className="border-t"><td className="py-2 font-semibold">{x.w.slice(5)}</td><td>{x.mood != null ? `${["😢", "🙁", "😐", "🙂", "😄"][Math.round(x.mood) - 1]} ${x.mood}` : "-"}</td><td>{cell(x.energy, "/5")}</td><td>{x.n}</td><td>{cell(x.conf, "/5")}</td><td>{cell(x.acc, "%")}</td></tr>)}</tbody></table> : "아직 기록이 없어요"}
      </Card>
      <H>오답 원인: 시윤이 vs 부모 {c.causeAgreement != null && <Pill>일치 {c.causeAgreement}%</Pill>}</H>
      <Card>{c.causePairs.length ? (() => { const cnt: Record<string, number> = {}; for (const p of c.causePairs) { const k = p.match ? `같음: ${CAUSE_LABEL[p.child]}` : `시윤 ${CAUSE_LABEL[p.child]} ↔ 부모 ${CAUSE_LABEL[p.parent]}`; cnt[k] = (cnt[k] ?? 0) + 1; } return <div className="flex flex-wrap gap-2">{Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => <Pill key={k} tone={k.startsWith("같음") ? "green" : "amber"}>{k} · {v}건</Pill>)}</div>; })() : "둘 다 기록한 오답이 아직 없어요"}</Card>
      <H>시윤이가 글로 쓴 것 ({more ? "전체" : "최근 7일"})</H>
      {shown.length ? shown.map((d) => (
        <details key={d} className="mb-2 rounded-2xl bg-white p-3 ring-1 ring-slate-100" open={d === shown[0]}>
          <summary className="cursor-pointer font-semibold">{d} <span className="text-sm font-normal text-slate-500">{notes.filter((n) => n.date === d).length}개</span></summary>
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
  const ws: Any[] = x.weeks;
  const label = (w: Any) => (w.current ? "이번 주" : w.week.slice(5).replace("-", "/"));
  const cell = (m: { v: number | null; n: number } | undefined, unit = "%", sign = false) => {
    if (!m || m.n < 5 || m.v == null) return <span className="text-sm text-slate-400">관찰 데이터 부족{m ? `(${m.n}번)` : ""}</span>;
    return <><b>{sign && m.v > 0 ? "+" : ""}{m.v}{unit}</b> <span className="text-xs text-slate-400">n={m.n}</span></>;
  };
  const Table = ({ rows }: { rows: [string, (w: Any) => Any, string?][] }) => (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-base">
        <thead><tr className="text-sm text-slate-500"><th className="py-1">지표</th>{ws.map((w) => <th key={w.week} className={w.current ? "text-indigo-700" : ""}>{label(w)}</th>)}</tr></thead>
        <tbody>{rows.map(([name, f, hint]) => <tr key={name} className="border-t align-top"><td className="py-2 pr-2 font-semibold">{name}{hint && <p className="text-xs font-normal text-slate-400">{hint}</p>}</td>{ws.map((w) => <td key={w.week} className="py-2">{f(w)}</td>)}</tr>)}</tbody>
      </table>
    </Card>
  );
  const cd = (w: Any, by: string) => { const d = w.learn.causes?.[by] ?? {}; const e = Object.entries(d).sort((a: Any, b: Any) => b[1] - a[1]); return e.length ? <span className="text-sm">{e.slice(0, 3).map(([k, v]) => `${CAUSE_LABEL[k] ?? k} ${v}`).join(", ")}</span> : <span className="text-sm text-slate-400">-</span>; };
  return (
    <>
      {x.tips.length > 0 && <Card className="mb-3 bg-emerald-50 ring-emerald-100"><b>도움을 줄여 볼 때예요 (제안일 뿐, 바뀌는 건 없어요)</b>{x.tips.map((t: string, i: number) => <p key={i} className="mt-1">· {t}</p>)}</Card>}
      <div className="mb-3 grid gap-3 md:grid-cols-2">
        <MiniChart title="자발적 착수 비율" kind="line" points={ws.map((w) => ({ label: label(w), value: w.exec.self_start.n >= 5 ? w.exec.self_start.v : null, tip: `n=${w.exec.self_start.n}` }))} empty="시작 기록이 쌓이면 보여요" />
        <MiniChart title="독립 수행 비율" kind="line" points={ws.map((w) => ({ label: label(w), value: w.exec.independent.n >= 5 ? w.exec.independent.v : null, tip: `n=${w.exec.independent.n}` }))} empty="완료 기록이 쌓이면 보여요" />
      </div>
      <H>실행 행동</H>
      <Table rows={[
        ["자발적 착수 비율", (w) => cell(w.exec.self_start), "재촉 없이 계획 시각 15분 안에 시작 ÷ 시작한 과제"],
        ["평균 착수 지연", (w) => cell(w.exec.delay, "분", true), "시작 시각 − 계획 시각의 중간값"],
        ["과제 완료율", (w) => <>{cell(w.exec.completion)}{w.exec.completion.late_done > 0 && <p className="text-xs text-slate-500">밀린 뒤 끝냄 {w.exec.completion.late_done}</p>}</>],
        ["독립 수행 비율", (w) => cell(w.exec.independent), "부모 개입 버튼이 없는 과제 ÷ 완료 과제"],
        ["부모 개입 횟수", (w) => <span className="text-sm">시작 재촉 {w.exec.interventions.prompt_start} · 도움 {w.exec.interventions.parent_help} · 대신 함 {w.exec.interventions.parent_did}</span>],
        ["반복 과제 지속률", (w) => cell(w.exec.daily), "기초연산·어휘·영작을 다 한 날 ÷ 있었던 날"],
        ["루틴 스스로 한 비율", (w) => cell(w.exec.routine_self), "말하기 전에 했음 ÷ 확인한 루틴"],
      ]} />
      <H>단계별 혼자 해낸 비율</H>
      <Table rows={[
        ["1. 할 일 확인", () => <span className="text-sm text-slate-400">앱이 보여 줌</span>],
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
