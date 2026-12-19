"use client";
// 부모 화면: 과학 학습 자료(KJSO 단원, 12/21~ 한 단원 사흘). 일정·진도 > 진도 계획의 과학 자리 위쪽에 들어간다.
// 사회 화면처럼 회차별 · 자주 틀리는 개념 · 서술형 기록(scirec.records) + 학습 미리보기 · 그날 문제(정답·채점 기준) · 승인
// 사고 유형별 정답률·틀린 까닭 합계는 관찰·통계 > 학습·오답 통계(사회·과학 사고 유형별)가 맡는다. 여기서는 문제 하나하나를 본다
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Loading, Pill, Segmented } from "../ui";
import { RTYPE } from "@/components/qtable";
import { Rich } from "../grammar/blocks";
import { SciLessonBody } from "../science/lesson";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const wd = (iso: string) => WD[new Date(iso + "T00:00:00Z").getUTCDay()];
const mins = (s: number | null | undefined) => (s == null ? "" : s < 60 ? `${s}초` : `${Math.round(s / 60)}분`);
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

// 처음 낸 답 · 정답을 글로
function fmtAns(q: Any, a: Any): string {
  const ch: string[] = q.choices ?? [];
  if (a == null) return "";
  if (typeof a === "number") return ch[a] ?? `${a + 1}번`;
  if (Array.isArray(a)) return a.map((x) => (typeof x === "number" ? ch[x] ?? x : x)).join(", ");
  if (typeof a === "object") return Object.entries(a).map(([k, v]) => `${k}→${v}`).join(" / ");
  return String(a);
}
function fmtKey(q: Any): string {
  const a = q.correct_answer ?? {};
  if (a.correct !== undefined) return (q.choices ?? [])[a.correct] ?? `${Number(a.correct) + 1}번`;
  if (a.map) return Object.entries(a.map).map(([k, v]) => `${k}→${v}`).join(" / ");
  if (a.accept) return [].concat(a.accept).join(" / ");
  return "";
}
// 틀린 답을 짧게: 분류 문제는 잘못 넣은 칸만, 그 밖에는 낸 답 → 정답
function wrongLine(q: Any): string {
  const m = q.correct_answer?.map;
  if (m && q.answer && typeof q.answer === "object" && !Array.isArray(q.answer)) {
    const bad = Object.entries(m).filter(([k, v]) => q.answer[k] !== v);
    if (bad.length) return bad.map(([k, v]) => `${k}: ${q.answer[k] ?? "빈칸"} (정답 ${v})`).join(" / ");
  }
  return `${fmtAns(q, q.answer)} (정답 ${fmtKey(q)})`;
}
const pct = (c: number | null, t: number | null) => (c != null && t ? Math.round((c / t) * 100) : null);
const LV: Record<string, number> = { "상": 3, "중": 2, "하": 1 };
const CRIT: [string, string][] = [["concept", "개념"], ["evidence", "근거"], ["logic", "논리"], ["conclusion", "결론"], ["expression", "표현"]];

function SessionPills({ s, l }: { s: Any | null; l: Any | null }) {
  const today = kstToday();
  const ess: Any[] = s?.essay ?? [];
  const sent = ess.filter((e) => e.submitted);
  const pend = sent.filter((e) => e.pending).length;
  const r = s ? pct(s.check_correct, s.check_total) : null;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {l && l.review_status !== "approved" && <Pill tone={l.review_status === "draft" ? "amber" : "slate"}>{l.review_status === "draft" ? "초안" : "제외"}</Pill>}
      {s?.needs_review && <Pill tone="rose">복습 필요</Pill>}
      {l && s && s.dates[0] <= today && (s.read_seconds != null ? <Pill tone="green">📖 {mins(s.read_seconds)}</Pill> : s.status !== "todo" && <Pill tone="slate">📖 안 읽음</Pill>)}
      {s?.check_total ? <Pill tone={r != null && r >= 70 ? "green" : "rose"}>개념 {s.check_correct}/{s.check_total}</Pill> : null}
      {sent.length > 0 && <Pill tone={pend ? "amber" : sent.some((e) => e.correct === false) ? "rose" : "green"}>{pend ? `서술형 채점 대기 ${pend}` : `서술형 ${sent.filter((e) => e.correct).length}/${sent.length}`}</Pill>}
      {s && s.status === "doing" && <Pill tone="sky">하는 중</Pill>}
      {(!s || (s.status === "todo" && !s.check_total)) && <span className="text-sm text-slate-400">개념 {s?.check_count ?? l?.questions.filter((q: Any) => q.data?.role === "check").length ?? 0} · 서술형 {s?.essay_count ?? l?.questions.filter((q: Any) => q.data?.role === "essay").length ?? 0}</span>}
    </span>
  );
}

export function ScienceAdmin({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [rec, setRec] = useState<Any>(null);
  const [view, setView] = useState("progress");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const loadRec = useCallback(() => api("scirec.records").then(setRec).catch(() => setRec({ sessions: [], weak: [], why_names: {}, failed: true })), [api]);
  const load = useCallback(async () => { setO(await api("sched.lessons")); loadRec(); }, [api, loadRec]);
  useEffect(() => { api("sched.lessons").then(setO); loadRec(); }, [api, loadRec]);
  if (!o) return <Loading />;
  const ls: Any[] = o.lessons;
  const ss: Any[] = rec?.sessions ?? [];
  const W: Record<string, string> = rec?.why_names ?? {};
  // 회차 = 단원·날. 일정에 들어간 회차(기록) + 아직 일정 전인 학습
  const rows: { key: string; s: Any | null; l: Any | null; date: string }[] = [
    ...ss.map((s) => ({ key: s.key, s, l: ls.find((l) => l.id === s.lesson_id) ?? null, date: s.dates[0] })),
    ...ls.filter((l) => !ss.some((s) => s.lesson_id === l.id)).map((l) => ({ key: l.id, s: null, l, date: l.runs[0]?.date ?? "9999" })),
  ].sort((x, y) => x.date.localeCompare(y.date));
  const today = kstToday();
  const doneN = ss.filter((s) => s.status === "done").length;
  const dueN = ss.filter((s) => s.dates[0] <= today).length;
  const tot = ss.reduce((n, s) => n + (s.check_total ?? 0), 0);
  const rate = tot ? Math.round((ss.reduce((n, s) => n + (s.check_correct ?? 0), 0) / tot) * 100) : null;
  const reads = ss.filter((s) => s.read_seconds != null).map((s) => s.read_seconds);
  const drafts = ls.filter((l) => l.review_status === "draft");
  const sel = rows.find((r) => r.key === open);
  const wrote = ss.filter((s) => s.essay.some((e: Any) => e.submitted));
  const approveAll = async () => {
    setBusy(true);
    try {
      let q = 0;
      for (const l of drafts) { const r = await api("sched.lesson_review", { id: l.id, status: "approved" }); q += r.questions_approved ?? 0; }
      say(`학습 ${drafts.length}개와 새 문제 ${q}개를 승인했어요`); await load();
    } finally { setBusy(false); }
  };
  return (
    <>
      <h2 className="mb-1 text-xl font-extrabold tracking-tight text-slate-900">과학 학습</h2>
      <p className="text-sm text-slate-500">월·수·금 약 30분, 한 단원 사흘: 첫날·둘째 날은 학습 읽기 → 개념 확인 8문제 → 서술형 2문제, 3일째는 집 실험 + 새 상황 서술형(일요일까지). 학습과 새 문제는 승인해야 시윤이 화면에 나와요.</p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        <Card className="p-3 sm:p-4"><p className="text-sm text-slate-500">끝낸 날</p><p className="text-2xl font-extrabold text-emerald-700 sm:text-3xl">{doneN}<span className="text-base text-slate-400"> / {dueN}</span></p><p className="text-xs text-slate-400">오늘까지 일정 기준</p></Card>
        <Card className="p-3 sm:p-4"><p className="text-sm text-slate-500">개념 첫 시도</p><p className="text-2xl font-extrabold text-indigo-700 sm:text-3xl">{rate ?? "-"}{rate != null && <span className="text-base">%</span>}</p><p className="text-xs text-slate-400">{tot}문제 기준</p></Card>
        <Card className="p-3 sm:p-4"><p className="text-sm text-slate-500">학습 읽기 평균</p><p className="text-2xl font-extrabold text-sky-700 sm:text-3xl">{reads.length ? mins(Math.round(reads.reduce((s, x) => s + x, 0) / reads.length)) : "-"}</p><p className="text-xs text-slate-400">{reads.length}번 기준</p></Card>
      </div>
      {drafts.length > 0 && <Card className="mt-3 flex flex-wrap items-center gap-2 bg-amber-50 ring-amber-200"><span className="flex-1">✋ 승인 기다리는 학습 {drafts.length}일치 (그날 새 개념 확인 문제도 함께 승인돼요). 하나씩 눌러 미리 볼 수 있어요.</span><Btn size="sm" disabled={busy} onClick={approveAll}>모두 승인</Btn></Card>}
      {rec?.failed && <Card className="mt-3 bg-rose-50 text-sm text-rose-700">기록을 불러오지 못했어요. 학습 목록만 보여요.</Card>}
      <div className="mt-4"><Segmented items={[["progress", "회차별"], ["weak", "자주 틀리는 개념"], ["writing", "서술형 기록"]]} active={view} onChange={setView} /></div>

      {view === "progress" && <div className="grid gap-2">{rows.map(({ key, s, l, date }) => (
        <button key={key} onClick={() => setOpen(key)} className="flex min-h-14 w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-emerald-50">
          <span className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1">
            <span className="w-[4.7rem] shrink-0 font-bold text-slate-500">{date === "9999" ? "일정 전" : `${md(date)}(${wd(date)})`}</span>
            <span className="truncate font-semibold">{s?.title ?? l?.title}</span>
          </span>
          <span className="flex flex-wrap items-center gap-1.5 pl-[5.2rem] sm:pl-0"><span className="text-sm text-slate-400">{s?.code ?? l?.code} · {(s?.day ?? l?.day) === 1 ? "첫날" : "둘째 날"}</span><SessionPills s={s} l={l} /></span>
        </button>
      ))}{!rows.length && <Card className="text-slate-500">아직 넣은 학습이 없어요.</Card>}</div>}

      {view === "weak" && <div>
        <p className="mb-2 text-sm text-slate-500">개념 확인 문제를 처음 풀 때 틀린 것을 단원별로 모았어요. 사고 유형(기본 개념·자료 해석 …)별 정답률은 관찰·통계 &gt; 학습·오답 통계에서 봐요.</p>
        {!rec ? <Loading /> : !rec.weak.length ? <Card className="text-slate-500">아직 첫 시도에 틀린 문제가 없어요.</Card> : rec.weak.map((w: Any) => (
          <Card key={w.unit_id} className="mb-3 p-4">
            <div className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-lg font-bold">{w.title}</span><Pill tone="rose">{w.wrong}개 틀림</Pill></div>
            <div className="mt-1.5 flex items-center gap-2"><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-rose-400" style={{ width: `${Math.round((w.wrong / Math.max(1, w.total)) * 100)}%` }} /></div><span className="shrink-0 text-sm text-slate-500">{w.total}문제 중 {w.wrong}</span></div>
            <div className="mt-2 grid gap-1.5">{w.items.map((q: Any) => (
              <div key={q.id} className="rounded-xl bg-slate-50 p-2.5 text-sm">
                <p className="text-slate-800"><span className="mr-1 text-slate-400">{md(q.date)}</span><Rich text={q.prompt} /></p>
                <p className="mt-0.5 text-rose-700">❌ {wrongLine(q)}</p>
                <p className="mt-0.5 flex flex-wrap gap-1">{q.rtype && <Pill tone="indigo">{RTYPE[q.rtype] ?? q.rtype}</Pill>}{q.why && <Pill tone="amber">{W[q.why] ?? q.why}</Pill>}{q.wrong_status && <Pill tone={q.wrong_status === "resolved" ? "green" : "slate"}>오답 {q.wrong_status === "resolved" ? "해결" : "진행 중"}</Pill>}</p>
                {q.explanation && <p className="mt-0.5 text-slate-500">💡 {q.explanation}</p>}
              </div>
            ))}</div>
          </Card>
        ))}
        <H>복습이 필요한 날</H>
        {ss.filter((s) => s.needs_review).map((s) => <Card key={s.key} className="mb-2 flex items-center gap-2 p-4"><span className="min-w-0 flex-1 font-semibold">{md(s.dates[0])} {s.title} · {s.check_correct}/{s.check_total}</span><Btn kind="soft" size="sm" onClick={() => setOpen(s.key)}>보기</Btn></Card>)}
        {!ss.some((s) => s.needs_review) && <Card className="text-slate-500">첫 시도 정답률 70% 아래인 날이 없어요.</Card>}
      </div>}

      {view === "writing" && <div>{!rec ? <Loading /> : wrote.slice().reverse().map((s) => (
        <Card key={s.key} className="mb-2 p-4">
          <p className="mb-2 font-bold">{s.title} <span className="text-sm font-normal text-slate-400">{s.dates.map((d: string) => md(d)).join("·")} · {s.code}</span></p>
          {s.essay.filter((e: Any) => e.submitted).map((e: Any) => <EssayRow key={e.id} e={e} />)}
        </Card>
      ))}{rec && !wrote.length && <Card className="text-slate-500">아직 낸 서술형이 없어요.</Card>}</div>}

      {sel && <Detail l={sel.l} s={sel.s} api={api} say={say} W={W} onClose={() => setOpen(null)} reload={load} />}
    </>
  );
}

function EssayRow({ e }: { e: Any }) {
  const r = e.reason;
  return (
    <div className="mb-2 rounded-xl bg-slate-50 p-3">
      <p className="text-sm text-slate-500">{e.rtype && <Pill tone="indigo" className="mr-1">{RTYPE[e.rtype] ?? e.rtype}</Pill>}<span className="whitespace-pre-wrap"><Rich text={e.task} /></span></p>
      {e.photo ? <p className="mt-1 text-lg">📷 연습장 사진으로 냄 <span className="text-sm text-slate-500">(사진은 채점 탭에서)</span></p> : <p className="mt-1 whitespace-pre-wrap text-base">✍️ {typeof e.answer === "string" ? e.answer : e.answer ? JSON.stringify(e.answer) : <span className="text-slate-400">아직 안 씀</span>}</p>}
      {e.submitted && <p className="mt-1 text-sm">{e.pending ? <Pill tone="amber">채점 전</Pill> : e.correct ? <Pill tone="green">맞음</Pill> : <Pill tone="rose">다시</Pill>}{e.ai?.reason && <span className="ml-2 text-slate-600">AI 의견: {e.ai.reason}</span>}</p>}
      {r && <div className="mt-1.5 flex flex-wrap gap-1">{CRIT.filter(([k]) => r[k]).map(([k, n]) => <Pill key={k} tone={LV[r[k]] === 3 ? "green" : LV[r[k]] === 1 ? "rose" : "slate"}>{n} {r[k]}</Pill>)}</div>}
      {(e.feedback ?? []).map((f: string, i: number) => <p key={i} className="mt-1 text-sm text-indigo-700">💬 {f}</p>)}
      {e.example && <details className="mt-1 text-sm text-slate-500"><summary className="cursor-pointer">예시 답 보기</summary><p className="whitespace-pre-wrap">{e.example}</p></details>}
    </div>
  );
}

function answerText(q: Any) {
  const a = q.key?.answer ?? {};
  if (a.correct !== undefined) return `${Number(a.correct) + 1}) ${(q.choices ?? [])[a.correct] ?? ""}`;
  if (a.map) return Object.entries(a.map).map(([k, v]) => `${k} → ${v}`).join(" · ");
  if (a.example) return a.example;
  if (a.accept) return [].concat(a.accept).join(" / ");
  return JSON.stringify(a);
}

function Detail({ l, s, api, say, W, onClose, reload }: Any) {
  const [tab, setTab] = useState(s && (s.check_total || s.essay.some((e: Any) => e.submitted)) ? "record" : l ? "content" : "record");
  const [busy, setBusy] = useState(false);
  const review = async (status: string) => {
    setBusy(true);
    try { const r = await api("sched.lesson_review", { id: l.id, status }); say(status === "approved" ? `승인했어요${r.questions_approved ? ` (새 문제 ${r.questions_approved}개 포함)` : ""}` : status === "draft" ? "초안으로 돌렸어요" : "제외했어요"); await reload(); onClose(); } finally { setBusy(false); }
  };
  const qs: Any[] = l?.questions ?? [];
  const checks = qs.filter((q) => q.data?.role === "check");
  const essays = qs.filter((q) => q.data?.role === "essay");
  const tabs: [string, string][] = [["record", "학습 기록"], ...(l ? [["content", "학습 미리보기"], ["qs", "문제 · 정답"]] as [string, string][] : [])];
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-auto my-4 max-w-3xl rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start gap-2">
          <div className="min-w-0 flex-1"><p className="text-sm text-slate-500">{l?.code ?? s?.code} {s?.unit_title ?? l?.unit_title} · {(l?.day ?? s?.day) === 1 ? "첫날" : "둘째 날"}{l ? ` · 학습 약 ${l.minutes}분` : " · 학습 자료 전(예전 방식)"}</p><h2 className="text-2xl font-extrabold">{l?.title ?? s?.title}</h2></div>
          <Btn kind="sub" size="sm" onClick={onClose}>닫기</Btn>
        </div>
        {l && <div className="mb-3 flex flex-wrap items-center gap-2">
          {l.review_status !== "approved" ? <Btn size="sm" disabled={busy} onClick={() => review("approved")}>학습 + 새 문제 승인</Btn> : <Btn kind="sub" size="sm" disabled={busy} onClick={() => review("draft")}>초안으로 돌리기</Btn>}
          <span className="text-sm text-slate-500">개념 확인 {checks.length} · 서술형 {essays.length}{qs.some((q) => q.review_status === "draft") ? ` · 승인 전 문제 ${qs.filter((q) => q.review_status === "draft").length}` : ""}</span>
        </div>}
        {tabs.length > 1 && <Segmented items={tabs} active={tab} onChange={setTab} />}
        {tab === "content" && l && <div className="mt-4"><SciLessonBody l={l} /></div>}
        {tab === "qs" && l && <div className="mt-3">
          <H>개념 확인 {checks.length}문제</H>
          {checks.map((q, i) => <QRow key={q.id} q={q} n={`${i + 1}.`} />)}
          <H>서술형 {essays.length}문제</H>
          {essays.map((q, i) => <QRow key={q.id} q={q} n={`서술형 ${i + 1}.`} />)}
          <p className="text-sm text-slate-500">틀린 개념 확인은 오답 탭으로 가요. 서술형은 채점 탭에서 맞음/틀림을 정해요.</p>
        </div>}
        {tab === "record" && <div className="mt-3">
          {!s ? <Card className="text-slate-500">아직 일정에 들어가지 않았어요.</Card> : <>
            <p className="mb-2 flex flex-wrap items-center gap-1.5 text-slate-600">
              <Pill tone={s.status === "done" ? "green" : s.status === "doing" ? "sky" : "slate"}>{s.status === "done" ? "끝냄" : s.status === "doing" ? "하는 중" : "아직"}</Pill>
              <span>{s.dates.map((d: string) => `${md(d)}(${wd(d)})`).join(" · ")}</span>
              {l && <span>· {s.read_seconds != null ? `📖 학습 읽음 ${mins(s.read_seconds)}` : "📖 학습 안 읽음"}</span>}
            </p>
            {s.check_total != null && <p className="mb-2 text-lg font-semibold">개념 확인 첫 시도 {s.check_correct}/{s.check_total}</p>}
            {s.check.map((q: Any, i: number) => (
              <div key={q.id} className="mb-1.5 flex items-start gap-2 rounded-xl bg-slate-50 p-2">
                <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${q.correct_first === null ? "bg-slate-300" : q.correct_first ? "bg-emerald-500" : "bg-rose-400"}`}>{i + 1}</span>
                <div className="min-w-0 flex-1 text-sm"><p className="text-slate-700"><Rich text={q.prompt} /></p>
                  <p className="text-slate-500">{q.rtype ? `${RTYPE[q.rtype] ?? q.rtype}` : ""}{q.answer != null ? `${q.rtype ? " · " : ""}${q.correct_first ? `⭕ ${fmtAns(q, q.answer)}` : `❌ ${wrongLine(q)}`}` : ""}{q.why ? ` · ${W[q.why] ?? q.why}` : ""}{q.wrong_status ? ` · 오답 ${q.wrong_status === "resolved" ? "해결" : "진행 중"}` : ""}</p></div>
              </div>
            ))}
            {s.essay.length > 0 && <><H>서술형 (원문)</H>{s.essay.map((e: Any) => <EssayRow key={e.id} e={e} />)}<p className="text-sm text-slate-500">서술형 채점·AI 의견 요청은 채점 탭에서 해요.</p></>}
          </>}
        </div>}
      </div>
    </div>
  );
}

function QRow({ q, n }: { q: Any; n: string }) {
  return (
    <Card className="mb-2 p-4 text-base">
      <p className="font-semibold">{n} {q.review_status === "draft" && <Pill tone="amber">새 문제 · 승인 전</Pill>} <span className="whitespace-pre-wrap"><Rich text={q.prompt} /></span></p>
      {q.qtype === "mc" && <p className="text-slate-600">{(q.choices ?? []).map((c: string, k: number) => `${k + 1}) ${c}`).join("   ")}</p>}
      <p className="mt-1 whitespace-pre-wrap text-emerald-700">{q.qtype === "essay" ? "예시 답" : "정답"}: {answerText(q)}</p>
      {q.key?.rubric && <p className="whitespace-pre-wrap text-slate-600">채점 기준:{"\n"}{q.key.rubric}</p>}
      {q.key?.explanation && q.qtype !== "essay" && <p className="text-slate-600">해설: {q.key.explanation}</p>}
      {q.data?.kpso?.code && <p className="text-xs text-slate-400">KPSO {q.data.kpso.code}{q.data.kpso.type ? ` · 유형 ${q.data.kpso.type}` : ""}{q.data.kpso.think ? ` · ${q.data.kpso.think}` : ""}{q.data.answer_mode === "photo" ? " · 연습장 사진" : q.qtype === "essay" ? " · 화면 입력" : ""}</p>}
    </Card>
  );
}
