"use client";
// 부모 화면: 정보 38회차(주 2회 화 수학·논리 / 목 Python) 진행·회차별 기록·생각 쓰기·코드 원문(테스트 다시 돌리기)·초안 승인·복습 지정
// 사회 화면(parent/social.tsx)과 같은 모양
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, inputCls, Loading, Pill, Progress, Segmented } from "../ui";
import { Rich } from "../grammar/blocks";
import { InfoSection } from "../info/blocks";
import { PyEditor } from "../info/python";
import { QTable, RTYPE } from "@/components/qtable";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const ST: Record<string, [string, "slate" | "indigo" | "amber" | "green" | "sky"]> = {
  not_started: ["시작 전", "slate"], learning: ["학습 중", "sky"], quiz: ["문제 풀이 중", "indigo"], essay: ["실습 중", "amber"], done: ["학습 완료", "green"],
};
const LEVEL: Record<string, string> = { basic: "기본", apply: "적용", think: "생각" };
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const kst = (ts: string | null) => (ts ? new Date(new Date(ts).getTime() + 9 * 3600e3).toISOString().slice(0, 10) : null);

export function InfoAdmin({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [view, setView] = useState("progress");
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(async () => setO(await api("info.overview")), [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return <Loading />;
  const all: Any[] = o.lessons;
  const ls: Any[] = all.filter((l) => !l.supp_week); // 정규 회차(토요일 보충은 아래 주별 정답률에)
  const weeks: Any[] = o.weeks ?? [];
  const done = ls.filter((l) => l.status === "done").length;
  const cur = ls.find((l) => l.status !== "done" && l.review_status === "approved");
  const answered = ls.flatMap((l) => l.quiz).filter((q: Any) => q.correct_first !== null);
  const rate = answered.length ? Math.round((answered.filter((q: Any) => q.correct_first).length / answered.length) * 100) : null;
  const drafts = ls.filter((l) => l.review_status === "draft" && l.quiz_count > 0);
  const sel = all.find((l) => l.id === open);
  return (
    <>
      <h2 className="mb-1 text-xl font-extrabold tracking-tight text-slate-900">정보 38회차</h2>
      <p className="text-sm text-slate-500">화(수학·논리)·목(Python), 40분. 개념 → 같이 풀어 보기 → 확인 문제 → 생각 쓰기·코드 실습. 못 끝내면 다음 회차로 넘어가지 않아요.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">진행</p><p className="text-3xl font-extrabold text-indigo-700">{done}<span className="text-lg text-slate-400"> / 38</span></p><Progress value={done} max={38} /></Card>
        <Card className="order-last col-span-2 min-w-0 p-3 sm:order-none sm:col-span-1 sm:p-4"><p className="text-sm text-slate-500">지금 회차</p><p className="line-clamp-2 font-bold sm:text-lg">{cur ? `#${cur.n} ${cur.title}` : "준비된 회차 없음"}</p>{cur && <Pill tone={ST[cur.status]?.[1] ?? "slate"}>{ST[cur.status]?.[0]}</Pill>}</Card>
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">첫 시도 정답률</p><p className="text-3xl font-extrabold text-emerald-600">{rate ?? "-"}{rate != null && <span className="text-lg">%</span>}</p><p className="text-xs text-slate-400">확인 {answered.length}문제 기준</p></Card>
      </div>
      <Card className="mt-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2"><p className="flex-1 font-bold">📅 주별 정답률 · 토요일 보충</p>
          <Btn kind="soft" size="sm" onClick={async () => { await api("info.supp_set", { on: !o.supp_on }); say(o.supp_on ? "토요일 보충을 껐어요" : "토요일 보충을 켰어요"); load(); }}>{o.supp_on ? "보충 끄기" : "보충 켜기"}</Btn></div>
        <p className="mt-1 text-sm text-slate-500">{o.supp_on ? `그 주 확인 문제 첫 시도 정답률이 ${o.pass}% 미만이면 토요일 0시에 학습 자료 다시 보기 + 새 문제로 보충을 자동으로 넣어요.` : "지금은 토요일 보충이 꺼져 있어요."}</p>
        <div className="mt-2 grid gap-1.5">{weeks.map((w) => (
          <div key={w.week_start} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-slate-50 px-3 py-2">
            <span className="w-24 shrink-0 text-sm text-slate-500">{md(w.week_start)} 주</span>
            <span className={`text-lg font-extrabold ${w.rate < o.pass ? "text-rose-600" : "text-emerald-600"}`}>{w.rate}%</span>
            <span className="text-sm text-slate-500">{w.correct}/{w.total} · {w.lessons.map((n: number) => `#${n}`).join(" ")}</span>
            <span className="ml-auto">{w.supp ? <button onClick={() => setOpen(w.supp.id)}><Pill tone={w.supp.status === "done" ? "green" : "amber"}>보충 {w.supp.status === "done" ? `끝 ${w.supp.quiz_correct}/${w.supp.quiz_total}` : ST[w.supp.status]?.[0] ?? "토요일"}</Pill></button> : w.rate < o.pass ? <Pill tone="amber">토요일 보충 예정</Pill> : <Pill tone="green">통과</Pill>}</span>
          </div>
        ))}{!weeks.length && <p className="text-sm text-slate-400">아직 확인 문제를 다 푼 주가 없어요.</p>}</div>
      </Card>
      {drafts.length > 0 && <Card className="mt-3 bg-amber-50 ring-amber-200">✋ 승인 기다리는 회차 {drafts.length}개: {drafts.map((l) => <button key={l.id} className="mr-2 font-semibold text-amber-800 underline" onClick={() => setOpen(l.id)}>#{l.n}</button>)} · 승인해야 시윤이 화면에 나와요.</Card>}
      <div className="mt-4"><Segmented items={[["progress", "회차별"], ["weak", "자주 틀리는 개념"], ["writing", "실습 기록"]]} active={view} onChange={setView} /></div>

      {view === "progress" && <div className="mt-3 grid gap-2">{ls.map((l) => (
        <button key={l.id} onClick={() => setOpen(l.id)} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-indigo-50">
          <span className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1"><span className="w-9 shrink-0 font-bold text-slate-400">#{l.n}</span><span className="truncate font-semibold">{l.kind === "python" ? "🐍" : "🧠"} {l.week}주 · {l.title}</span></span>
          <span className="flex flex-wrap items-center gap-1.5 pl-11 sm:pl-0">
            {l.quiz_count === 0 ? <Pill tone="slate">준비 전</Pill> : l.review_status !== "approved" && <Pill tone="amber">{l.review_status === "draft" ? "초안" : "제외"}</Pill>}
            {l.needs_review && <Pill tone="rose">복습 필요</Pill>}
            {l.quiz_total ? <span className="text-sm font-semibold text-slate-600">{l.quiz_correct}/{l.quiz_total}</span> : null}
            {(l.quiz_count > 0 || l.status !== "not_started") && <Pill tone={ST[l.status]?.[1] ?? "slate"}>{ST[l.status]?.[0]}</Pill>}
            {l.date && <span className="text-sm text-slate-400">{md(l.date)}</span>}
          </span>
        </button>
      ))}{!ls.length && <Card className="text-slate-500">아직 넣은 회차가 없어요.</Card>}</div>}

      {view === "weak" && <div className="mt-3">
        {!o.weak_concepts.length ? <Card className="text-slate-500">아직 첫 시도에 틀린 개념이 없어요.</Card> : o.weak_concepts.map((c: Any) => (
          <Card key={c.name} className="mb-2 flex items-center gap-3 p-4"><span className="flex-1 text-lg font-semibold">{c.name}</span><span className="text-sm text-slate-500">회차 {c.lessons.map((n: number) => `#${n}`).join(" ")}</span><Pill tone="rose">{c.n}번 틀림</Pill></Card>
        ))}
        <H>복습이 필요한 회차</H>
        {ls.filter((l) => l.needs_review).map((l) => <Card key={l.id} className="mb-2 flex items-center gap-2 p-4"><span className="flex-1 font-semibold">#{l.n} {l.title} · {l.quiz_correct}/{l.quiz_total}</span><Btn kind="soft" size="sm" onClick={() => setOpen(l.id)}>보기</Btn></Card>)}
        {!ls.some((l) => l.needs_review) && <Card className="text-slate-500">첫 시도 정답률 70% 아래인 회차가 없어요.</Card>}
      </div>}

      {view === "writing" && <div className="mt-3">{ls.filter((l) => l.writing.some((w: Any) => w.answer)).map((l) => (
        <Card key={l.id} className="mb-2 p-4">
          <p className="mb-2 font-bold">#{l.n} {l.title} <span className="text-sm font-normal text-slate-400">{md(kst(l.completed_at))}</span></p>
          {l.writing.map((w: Any) => <WritingRow key={w.id} w={w} />)}
        </Card>
      ))}{!ls.some((l) => l.writing.some((w: Any) => w.answer)) && <Card className="text-slate-500">아직 낸 실습이 없어요.</Card>}</div>}

      {sel && <LessonDetail l={sel} api={api} say={say} onClose={() => setOpen(null)} reload={load} />}
    </>
  );
}

function fmtTry(q: Any, a: Any): string {
  const ch: string[] = q.choices ?? [];
  if (typeof a === "number") return ch[a] ?? `${a + 1}번`;
  if (Array.isArray(a)) return a.map((x) => (typeof x === "number" ? ch[x] ?? x : x)).join(", ");
  if (a && typeof a === "object") return Object.entries(a).map(([k, v]) => `${k}→${v}`).join(" / ");
  return String(a ?? "");
}

function WritingRow({ w }: Any) {
  const [run, setRun] = useState(false);
  return (
    <div className="mb-2 min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-sm text-slate-500"><Rich text={w.task} /></p>
      {w.code && w.answer ? <div className="mt-1">{run ? <PyEditor value={w.answer} readOnly tests={w.tests ?? []} height={8} /> : <><pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-sm text-emerald-100">{w.answer}</pre><Btn kind="soft" size="sm" className="mt-1" onClick={() => setRun(true)}>🧪 이 코드로 테스트 {(w.tests ?? []).length}개 돌려 보기</Btn></>}</div>
        : <p className="mt-1 whitespace-pre-wrap text-lg">✍️ {w.answer ?? <span className="text-slate-400">아직 안 씀</span>}</p>}
      {w.answer && <p className="mt-1 text-sm">{w.pending ? <Pill tone="amber">채점 전</Pill> : w.correct ? <Pill tone="green">맞음</Pill> : <Pill tone="rose">다시</Pill>}{w.ai && <span className="ml-2 text-slate-600">AI 의견: {w.ai.reason}</span>}</p>}
      {(w.feedback ?? []).map((f: string, i: number) => <p key={i} className="mt-1 text-sm text-indigo-700">💬 {f}</p>)}
    </div>
  );
}

function LessonDetail({ l, api, say, onClose, reload }: Any) {
  const [full, setFull] = useState<Any>(null);
  const [date, setDate] = useState(() => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
  const [tab, setTab] = useState(l.status === "not_started" ? "content" : "record");
  useEffect(() => { api("info.lesson_get", { id: l.id }).then(setFull); }, [api, l.id]);
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-auto my-4 max-w-3xl rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start gap-2"><div className="min-w-0 flex-1"><p className="text-sm text-slate-500">{l.supp_week ? `토요일 보충 · ${md(l.supp_week)} 주 (새 문제는 자동으로 만들어 바로 내요)` : `${l.week}주차 · ${l.kind === "python" ? "Python" : "수학·논리"}${l.part_title ? ` · ${l.part_title}` : ""}`}</p><h2 className="text-2xl font-extrabold">{l.supp_week ? "보충" : `#${l.n}`} {l.title}</h2>{l.source_ref && <p className="text-xs text-slate-400">원본: {l.source_ref}</p>}</div><Btn kind="sub" size="sm" onClick={onClose}>닫기</Btn></div>
        <Segmented items={[["record", "학습 기록"], ["content", "내용 미리보기"]]} active={tab} onChange={setTab} />
        {tab === "record" && <div className="mt-3">
          <p className="mb-2"><Pill tone={ST[l.status]?.[1] ?? "slate"}>{ST[l.status]?.[0]}</Pill> {l.date && <span className="ml-1 text-slate-600">배정 {md(l.date)}</span>} {l.started_at && <span className="ml-1 text-slate-600">· 시작 {md(kst(l.started_at))}</span>} {l.completed_at && <span className="ml-1 text-slate-600">· 완료 {md(kst(l.completed_at))}</span>}</p>
          {l.quiz_total != null && <p className="mb-2 text-lg font-semibold">확인 문제 첫 시도 {l.quiz_correct}/{l.quiz_total}</p>}
          {l.quiz.map((q: Any, i: number) => (
            <div key={q.id} className="mb-1.5 flex items-start gap-2 rounded-xl bg-slate-50 p-2">
              <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${q.correct_first === null ? "bg-slate-300" : q.correct_first ? "bg-emerald-500" : "bg-rose-400"}`}>{i + 1}</span>
              <div className="min-w-0 flex-1 text-sm"><p className="text-slate-700"><Rich text={q.prompt} /></p>
                <p className="text-slate-500">{q.level ? `${LEVEL[q.level] ?? q.level} · ` : ""}{q.concept ?? ""}{q.tries.length ? ` · 낸 답: ${q.tries.map((t: Any) => `${fmtTry(q, t.answer)}${t.correct ? "⭕" : "❌"}`).join(" → ")}` : ""}{q.wrong_status ? ` · 오답 ${q.wrong_status === "resolved" ? "해결" : "진행 중"}` : ""}</p></div>
            </div>
          ))}
          {l.writing.length > 0 && <><H>생각 쓰기·코드 (원문)</H>{l.writing.map((w: Any) => <WritingRow key={w.id} w={w} />)}<p className="text-sm text-slate-500">맞음/다시 채점은 채점 탭에서 해요. 기록할 때 혼자 했는지, 한 번 더 시도해서 했는지, 도움을 받았는지 한마디에 적어 두면 보고서에 쓰여요.</p></>}
          {l.reviews.length > 0 && <p className="mt-2 text-sm text-slate-600">복습 {l.reviews.length}번: {l.reviews.map((r: Any) => r.quiz_total ? `${r.quiz_correct}/${r.quiz_total}` : "진행 중").join(", ")}</p>}
          {l.status === "done" && !l.supp_week && <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-indigo-50 p-3 sm:flex-row sm:items-center"><span className="flex-1 text-sm">이 회차를 다시 하도록 지정해요(첫 기록은 그대로 남아요).</span><input type="date" className={inputCls + " sm:max-w-44"} value={date} onChange={(e) => setDate(e.target.value)} /><Btn size="sm" onClick={async () => { await api("info.assign_review", { lesson_id: l.id, date }); say("복습 칸을 넣었어요"); }}>복습 지정</Btn></div>}
        </div>}
        {tab === "content" && <div className="mt-3">
          {!full ? <Loading /> : <>
            <div className="mb-3 flex flex-wrap gap-2">{l.review_status !== "approved" && <Btn size="sm" onClick={async () => { await api("info.approve", { id: l.id }); say("승인했어요"); reload(); onClose(); }}>이 회차 승인</Btn>}{l.review_status === "approved" && <Btn kind="sub" size="sm" onClick={async () => { await api("info.approve", { id: l.id, status: "draft" }); say("초안으로 돌렸어요"); reload(); onClose(); }}>초안으로 돌리기</Btn>}<span className="self-center text-sm text-slate-500">문제 {l.quiz_count} · 실습 {l.writing_count}</span></div>
            {(full.lesson.sections ?? []).map((s: Any, i: number) => <Card key={i} className="mb-3"><InfoSection s={s} /></Card>)}
            <H>문제 · 정답 · 해설</H>
            {full.questions.map((q: Any, i: number) => (
              <Card key={q.id} className="mb-2 p-4 text-base">
                <p className="font-semibold">{q.qtype === "essay" ? `${q.data?.code ? "코드" : "생각 쓰기"} ${q.seq - 100}.` : `${i + 1}. [${LEVEL[q.data?.level] ?? "-"}${q.data?.rtype ? ` · ${RTYPE[q.data.rtype] ?? q.data.rtype}` : ""}]`} <Rich text={q.prompt} /></p>
                {q.data?.text && <p className="whitespace-pre-wrap text-slate-600">{q.data.text}</p>}
                <QTable rows={q.data?.table} size="text-sm" />
                {(q.choices ?? []).length > 0 && <p className="text-slate-600">{q.choices.map((c: string, k: number) => `${k + 1}) ${c}`).join("   ")}</p>}
                {q.data?.tiles && <p className="text-slate-600">조각: {q.data.tiles.join(" / ")}</p>}
                {!q.data?.code && <p className="mt-1 text-emerald-700">정답: {JSON.stringify(q.question_keys?.answer?.correct !== undefined ? (q.choices ?? [])[q.question_keys.answer.correct] : q.question_keys?.answer?.accept ?? q.question_keys?.answer)}</p>}
                {q.data?.code && <><pre className="mt-1 overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-sm text-emerald-100">{q.question_keys?.answer?.example ?? q.data?.starter ?? ""}</pre>{(q.data?.tests ?? []).length > 0 && <p className="text-xs text-slate-500">테스트: {q.data.tests.map((t: Any) => `[${String(t.input).replace(/\n/g, " ")}] → ${String(t.output).replace(/\n/g, " ")}`).join(" · ")}</p>}</>}
                {q.question_keys?.explanation && <p className="whitespace-pre-wrap text-slate-600">{q.qtype === "essay" ? "채점 기준" : "해설"}: {q.question_keys.explanation}</p>}
                {q.data?.concept && <p className="text-xs text-slate-400">관련 개념: {q.data.concept}</p>}
              </Card>
            ))}
          </>}
        </div>}
      </div>
    </div>
  );
}
