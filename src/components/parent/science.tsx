"use client";
// 부모 화면: 과학 KPSO 학습 자료(12/14~). 일정·진도 > 진도 계획의 과학 자리 위쪽에 들어간다.
// 날짜별 학습 목록 · 읽은 시간 · 개념 확인 첫 시도 결과 · 서술형 채점 상태 · 학습 미리보기 · 그날 문제(정답·채점 기준) · 승인
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Loading, Pill, Segmented } from "../ui";
import { Rich } from "../grammar/blocks";
import { SciLessonBody } from "../science/lesson";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const wd = (iso: string) => WD[new Date(iso + "T00:00:00Z").getUTCDay()];
const mins = (s: number | null | undefined) => (s == null ? "" : s < 60 ? `${s}초` : `${Math.round(s / 60)}분`);
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function RunPills({ l }: { l: Any }) {
  const chk = l.runs.find((r: Any) => r.role === "check");
  const ess = l.runs.find((r: Any) => r.role === "essay");
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {l.review_status !== "approved" && <Pill tone={l.review_status === "draft" ? "amber" : "slate"}>{l.review_status === "draft" ? "초안" : "제외"}</Pill>}
      {chk?.read ? <Pill tone="green">📖 읽음 {mins(chk.read.seconds)}</Pill> : chk && chk.date <= kstToday() && <Pill tone="slate">📖 안 읽음</Pill>}
      {chk?.submitted && <Pill tone={chk.wrong ? "rose" : "green"}>개념 {chk.correct}/{chk.q_count}</Pill>}
      {!chk?.submitted && chk && <span className="text-sm text-slate-400">개념 {l.review_status === "approved" ? chk.q_count : l.questions.filter((q: Any) => q.data?.role === "check").length}문제</span>}
      {ess?.submitted && <Pill tone={ess.pending ? "amber" : ess.wrong ? "rose" : "green"}>{ess.pending ? "서술형 채점 대기" : `서술형 ${ess.correct}/${ess.q_count}`}</Pill>}
    </span>
  );
}

export function ScienceAdmin({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => setO(await api("sched.lessons")), [api]);
  useEffect(() => { api("sched.lessons").then(setO); }, [api]);
  if (!o) return <Loading />;
  const ls: Any[] = o.lessons;
  const runs = ls.flatMap((l) => l.runs);
  const chk = runs.filter((r) => r.role === "check" && r.submitted);
  const tot = chk.reduce((s, r) => s + r.correct + r.wrong, 0);
  const rate = tot ? Math.round((chk.reduce((s, r) => s + r.correct, 0) / tot) * 100) : null;
  const reads = runs.filter((r) => r.read?.seconds != null).map((r) => r.read.seconds);
  const drafts = ls.filter((l) => l.review_status === "draft");
  const sel = ls.find((l) => l.id === open);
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
      <h2 className="mb-1 text-xl font-extrabold tracking-tight text-slate-900">과학 KPSO 학습</h2>
      <p className="text-slate-500">월~토 매일 약 30분: 학습 읽기 → 개념 확인 8문제 → 서술형 2문제. 한 단원을 이틀(첫날·둘째 날)에 나눠요. 학습과 새 문제는 승인해야 시윤이 화면에 나와요.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-sm text-slate-500">준비된 학습</p><p className="text-3xl font-extrabold text-emerald-700">{ls.filter((l) => l.review_status === "approved").length}<span className="text-lg text-slate-400"> / {ls.length}일치</span></p></Card>
        <Card className="p-4"><p className="text-sm text-slate-500">개념 확인 첫 시도 정답률</p><p className="text-3xl font-extrabold text-indigo-700">{rate ?? "-"}{rate != null && <span className="text-lg">%</span>}</p><p className="text-xs text-slate-400">{tot}문제 기준</p></Card>
        <Card className="p-4"><p className="text-sm text-slate-500">학습 읽는 시간(평균)</p><p className="text-3xl font-extrabold text-sky-700">{reads.length ? mins(Math.round(reads.reduce((s, x) => s + x, 0) / reads.length)) : "-"}</p><p className="text-xs text-slate-400">{reads.length}번 기준 · 너무 짧으면 대충 넘긴 것일 수 있어요</p></Card>
      </div>
      {drafts.length > 0 && <Card className="mt-3 flex flex-wrap items-center gap-2 bg-amber-50 ring-amber-200"><span className="flex-1">✋ 승인 기다리는 학습 {drafts.length}일치 (그날 새 개념 확인 문제도 함께 승인돼요). 하나씩 눌러 미리 볼 수 있어요.</span><Btn size="sm" disabled={busy} onClick={approveAll}>모두 승인</Btn></Card>}
      <div className="mt-3 grid gap-2">{ls.map((l) => {
        const dates = [...new Set(l.runs.map((r: Any) => r.date))] as string[];
        return (
          <button key={l.id} onClick={() => setOpen(l.id)} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-emerald-50">
            <span className="w-16 shrink-0 font-bold text-slate-500">{dates.length ? dates.map((d) => `${md(d)}(${wd(d)})`).join(" ") : "일정 전"}</span>
            <span className="min-w-0 flex-1"><span className="font-semibold">{l.title}</span> <span className="text-sm text-slate-400">{l.code} · {l.day === 1 ? "첫날" : "둘째 날"}</span></span>
            <RunPills l={l} />
          </button>
        );
      })}{!ls.length && <Card className="text-slate-500">아직 넣은 학습이 없어요.</Card>}</div>
      {sel && <Detail l={sel} api={api} say={say} onClose={() => setOpen(null)} reload={load} />}
    </>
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

function Detail({ l, api, say, onClose, reload }: Any) {
  const [tab, setTab] = useState("content");
  const [busy, setBusy] = useState(false);
  const review = async (status: string) => {
    setBusy(true);
    try { const r = await api("sched.lesson_review", { id: l.id, status }); say(status === "approved" ? `승인했어요${r.questions_approved ? ` (새 문제 ${r.questions_approved}개 포함)` : ""}` : status === "draft" ? "초안으로 돌렸어요" : "제외했어요"); await reload(); onClose(); } finally { setBusy(false); }
  };
  const qs: Any[] = l.questions;
  const checks = qs.filter((q) => q.data?.role === "check");
  const essays = qs.filter((q) => q.data?.role === "essay");
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-auto my-4 max-w-3xl rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start gap-2">
          <div className="min-w-0 flex-1"><p className="text-sm text-slate-500">{l.code} {l.unit_title} · {l.day === 1 ? "첫날" : "둘째 날"} · 학습 약 {l.minutes}분</p><h2 className="text-2xl font-extrabold">{l.title}</h2></div>
          <Btn kind="sub" size="sm" onClick={onClose}>닫기</Btn>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {l.review_status !== "approved" ? <Btn size="sm" disabled={busy} onClick={() => review("approved")}>학습 + 새 문제 승인</Btn> : <Btn kind="sub" size="sm" disabled={busy} onClick={() => review("draft")}>초안으로 돌리기</Btn>}
          <span className="text-sm text-slate-500">개념 확인 {checks.length} · 서술형 {essays.length}{qs.some((q) => q.review_status === "draft") ? ` · 승인 전 문제 ${qs.filter((q) => q.review_status === "draft").length}` : ""}</span>
        </div>
        <Segmented items={[["content", "학습 미리보기"], ["qs", "문제 · 정답"], ["record", "기록"]]} active={tab} onChange={setTab} />
        {tab === "content" && <div className="mt-4"><SciLessonBody l={l} /></div>}
        {tab === "qs" && <div className="mt-3">
          <H>개념 확인 {checks.length}문제</H>
          {checks.map((q, i) => <QRow key={q.id} q={q} n={`${i + 1}.`} />)}
          <H>서술형 {essays.length}문제</H>
          {essays.map((q, i) => <QRow key={q.id} q={q} n={`서술형 ${i + 1}.`} />)}
          <p className="text-sm text-slate-500">틀린 개념 확인은 오답 탭으로 가요. 서술형은 채점 탭에서 맞음/틀림을 정해요.</p>
        </div>}
        {tab === "record" && <div className="mt-3 grid gap-2">
          {!l.runs.length && <Card className="text-slate-500">아직 일정에 들어가지 않았어요.</Card>}
          {l.runs.map((r: Any) => (
            <Card key={r.assignment_id} className="p-4">
              <p className="font-bold">{md(r.date)}({wd(r.date)}) · {r.role === "check" ? "학습 + 개념 확인" : "서술형"} <span className="text-sm font-normal text-slate-400">{r.minutes}분 칸 · {r.status === "done" ? "끝냄" : r.status === "in_progress" ? "하는 중" : "아직"}</span></p>
              <p className="text-slate-600">
                {r.role === "check" && (r.read ? `📖 학습 읽음 ${mins(r.read.seconds)} · ` : "📖 학습 안 읽음 · ")}
                {r.submitted ? `첫 시도 ⭕${r.correct} ❌${r.wrong}${r.pending ? ` · 채점 대기 ${r.pending}` : ""} (${r.q_count}문제)` : `아직 안 냄 (${r.q_count}문제)`}
              </p>
            </Card>
          ))}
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
