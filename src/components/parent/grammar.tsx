"use client";
// 부모 화면: 영어 문법 85주제 진행 현황·주제별 기록·영작 원문·자주 틀리는 개념·초안 승인·복습 지정
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Btn, Card, H, inputCls, Loading, Pill, Progress, Segmented } from "../ui";
import { Section, Rich } from "../grammar/blocks";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const ST: Record<string, [string, "slate" | "indigo" | "amber" | "green" | "sky"]> = {
  not_started: ["시작 전", "slate"], learning: ["학습 중", "sky"], quiz: ["문제 풀이 중", "indigo"], writing: ["영작 중", "amber"], done: ["학습 완료", "green"],
};
const LEVEL: Record<string, string> = { basic: "기본", apply: "적용", think: "생각" };
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const kst = (ts: string | null) => (ts ? new Date(new Date(ts).getTime() + 9 * 3600e3).toISOString().slice(0, 10) : null);

// 진도 예측 카드(GrammarPlan)와 아래 기록(GrammarAdmin)이 같은 현황을 따로 부르면 서버가 같은 일을 두 번 한다(12/28 느림)
// → 몇 초 안의 같은 요청은 하나로 합친다. 승인 뒤 다시 읽을 때는 fresh로 새로 받는다.
let ovCache: { at: number; p: Promise<Any> } | null = null;
function overview(api: P["api"], fresh = false) {
  if (!fresh && ovCache && Date.now() - ovCache.at < 10_000) return ovCache.p;
  const p = api("grammar.overview");
  ovCache = { at: Date.now(), p };
  p.catch(() => { if (ovCache?.p === p) ovCache = null; });
  return p;
}

// 일정·진도 > 진도 계획의 영어 문법 자리에 들어간다(12/11부터 대메뉴 없음). top = 진도 예측 카드
export function GrammarAdmin({ api, say, top }: P & { top?: ReactNode }) {
  const [o, setO] = useState<Any>(null);
  const [view, setView] = useState("progress");
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const load = useCallback(async (fresh = false) => setO(await overview(api, fresh)), [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return <Loading />;
  const ls: Any[] = o.lessons;
  const done = ls.filter((l) => l.status === "done").length;
  const cur = ls.find((l) => l.status !== "done" && l.review_status === "approved");
  const answered = ls.flatMap((l) => l.quiz).filter((q: Any) => q.correct_first !== null);
  const rate = answered.length ? Math.round((answered.filter((q: Any) => q.correct_first).length / answered.length) * 100) : null;
  const drafts = ls.filter((l) => l.review_status === "draft" && l.quiz_count > 0);
  const sel = ls.find((l) => l.id === open);
  // 85주제를 다 펼치면 휴대폰에서 너무 길다: 한 주제·초안 + 다음 5개까지만 먼저 보여 준다
  const curIdx = ls.findIndex((l) => l.status !== "done");
  const cut = curIdx < 0 ? ls.length : curIdx + 6;
  const shown = all ? ls : ls.filter((l, i) => i < cut || (l.review_status === "draft" && l.quiz_count > 0) || l.needs_review);
  return (
    <>
      {top}
      <p className="mt-2 text-sm text-slate-500">만화 → 개념 → 예문 → 확인 9문제 → 영작 2문장. 하루 한 주제, 못 끝내면 다음 주제로 넘어가지 않아요.</p>
      <div className={`mt-3 grid grid-cols-2 gap-2 sm:gap-3 ${top ? "" : "sm:grid-cols-3"}`}>
        {!top && <Card className="col-span-2 p-4 sm:col-span-1"><p className="text-sm text-slate-500">진행</p><p className="text-3xl font-extrabold text-indigo-700">{done}<span className="text-lg text-slate-400"> / 85</span></p><Progress value={done} max={85} /></Card>}
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">지금 주제</p><p className="line-clamp-2 font-bold sm:text-lg">{cur ? `#${cur.n} ${cur.title}` : "준비된 주제 없음"}</p>{cur && <Pill tone={ST[cur.status]?.[1] ?? "slate"}>{ST[cur.status]?.[0]}</Pill>}</Card>
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">첫 시도 정답률</p><p className="text-3xl font-extrabold text-emerald-600">{rate ?? "-"}{rate != null && <span className="text-lg">%</span>}</p><p className="text-xs text-slate-400">확인 {answered.length}문제 기준</p></Card>
      </div>
      {drafts.length > 0 && <Card className="mt-3 bg-amber-50 ring-amber-200">✋ 승인 기다리는 주제 {drafts.length}개: {drafts.map((l) => <button key={l.id} className="mr-2 font-semibold text-amber-800 underline" onClick={() => setOpen(l.id)}>#{l.n}</button>)} · 승인해야 시윤이 화면에 나와요.</Card>}
      <div className="mt-4"><Segmented items={[["progress", "주제별"], ["weak", "자주 틀리는 개념"], ["writing", "영작 기록"]]} active={view} onChange={setView} /></div>

      {view === "progress" && <div className="mt-3 grid gap-2">{shown.map((l) => (
        <button key={l.id} onClick={() => setOpen(l.id)} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-indigo-50">
          <span className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1"><span className="w-9 shrink-0 font-bold text-slate-400">#{l.n}</span><span className="truncate font-semibold">{l.title}</span></span>
          <span className="flex flex-wrap items-center gap-1.5 pl-11 sm:pl-0">
            {l.quiz_count === 0 ? <Pill tone="slate">준비 전</Pill> : l.review_status !== "approved" && <Pill tone="amber">{l.review_status === "draft" ? "초안" : "제외"}</Pill>}
            {l.needs_review && <Pill tone="rose">복습 필요</Pill>}
            {l.quiz_total ? <span className="text-sm font-semibold text-slate-600">{l.quiz_correct}/{l.quiz_total}</span> : null}
            {(l.quiz_count > 0 || l.status !== "not_started") && <Pill tone={ST[l.status]?.[1] ?? "slate"}>{ST[l.status]?.[0]}</Pill>}
            {l.date && <span className="text-sm text-slate-400">{md(l.date)}</span>}
          </span>
        </button>
      ))}{!ls.length && <Card className="text-slate-500">아직 넣은 주제가 없어요.</Card>}
        {shown.length < ls.length && <button className="min-h-11 rounded-2xl bg-slate-100 font-semibold text-indigo-700" onClick={() => setAll(true)}>나머지 {ls.length - shown.length}개 주제도 보기</button>}
        {all && <button className="min-h-11 rounded-2xl bg-slate-100 font-semibold text-slate-600" onClick={() => setAll(false)}>접기</button>}</div>}

      {view === "weak" && <div className="mt-3">
        {!o.weak_concepts.length ? <Card className="text-slate-500">아직 첫 시도에 틀린 개념이 없어요.</Card> : o.weak_concepts.map((c: Any) => (
          <Card key={c.name} className="mb-2 flex items-center gap-3 p-4"><span className="flex-1 text-lg font-semibold">{c.name}</span><span className="text-sm text-slate-500">주제 {c.lessons.map((n: number) => `#${n}`).join(" ")}</span><Pill tone="rose">{c.n}번 틀림</Pill></Card>
        ))}
        <H>복습이 필요한 주제</H>
        {ls.filter((l) => l.needs_review).map((l) => <Card key={l.id} className="mb-2 flex items-center gap-2 p-4"><span className="flex-1 font-semibold">#{l.n} {l.title} · {l.quiz_correct}/{l.quiz_total}</span><Btn kind="soft" size="sm" onClick={() => setOpen(l.id)}>보기</Btn></Card>)}
        {!ls.some((l) => l.needs_review) && <Card className="text-slate-500">첫 시도 정답률 70% 아래인 주제가 없어요.</Card>}
      </div>}

      {view === "writing" && <div className="mt-3">{ls.filter((l) => l.writing.some((w: Any) => w.answer)).map((l) => (
        <Card key={l.id} className="mb-2 p-4">
          <p className="mb-2 font-bold">#{l.n} {l.title} <span className="text-sm font-normal text-slate-400">{md(kst(l.completed_at))}</span></p>
          {l.writing.map((w: Any) => <WritingRow key={w.id} w={w} />)}
        </Card>
      ))}{!ls.some((l) => l.writing.some((w: Any) => w.answer)) && <Card className="text-slate-500">아직 낸 영작이 없어요.</Card>}</div>}

      {sel && <LessonDetail l={sel} api={api} say={say} onClose={() => setOpen(null)} reload={() => load(true)} />}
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
  return (
    <div className="mb-2 rounded-xl bg-slate-50 p-3">
      <p className="text-sm text-slate-500">단어 <b className="text-teal-700">{w.word}</b> · {w.task}</p>
      <p className="mt-1 text-lg" lang="en">✍️ {w.answer ?? <span className="text-slate-400">아직 안 씀</span>}</p>
      {w.answer && <p className="mt-1 text-sm">{w.pending ? <Pill tone="amber">채점 전</Pill> : w.correct ? <Pill tone="green">맞음</Pill> : <Pill tone="rose">다시</Pill>}{w.ai && <span className="ml-2 text-slate-600">AI 의견: {w.ai.reason}</span>}</p>}
      {(w.feedback ?? []).map((f: string, i: number) => <p key={i} className="mt-1 text-sm text-indigo-700">💬 {f}</p>)}
    </div>
  );
}

function LessonDetail({ l, api, say, onClose, reload }: Any) {
  const [full, setFull] = useState<Any>(null);
  const [date, setDate] = useState(() => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
  const [tab, setTab] = useState(l.status === "not_started" ? "content" : "record");
  useEffect(() => { api("grammar.lesson_get", { id: l.id }).then(setFull); }, [api, l.id]);
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-auto my-4 max-w-3xl rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start gap-2"><div className="min-w-0 flex-1"><p className="text-sm text-slate-500">{l.part}부 · {l.part_title}</p><h2 className="text-2xl font-extrabold">#{l.n} {l.title}</h2>{l.source_ref && <p className="text-xs text-slate-400">원본: {l.source_ref}</p>}</div><Btn kind="sub" size="sm" onClick={onClose}>닫기</Btn></div>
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
          {l.writing.length > 0 && <><H>영작 (원문)</H>{l.writing.map((w: Any) => <WritingRow key={w.id} w={w} />)}<p className="text-sm text-slate-500">영작 채점·AI 의견 요청은 기존처럼 채점 탭에서 해요.</p></>}
          {l.reviews.length > 0 && <p className="mt-2 text-sm text-slate-600">복습 {l.reviews.length}번: {l.reviews.map((r: Any) => r.quiz_total ? `${r.quiz_correct}/${r.quiz_total}` : "진행 중").join(", ")}</p>}
          {l.status === "done" && <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-indigo-50 p-3 sm:flex-row sm:items-center"><span className="flex-1 text-sm">이 주제를 다시 하도록 지정해요(첫 기록은 그대로 남아요).</span><input type="date" className={inputCls + " sm:max-w-44"} value={date} onChange={(e) => setDate(e.target.value)} /><Btn size="sm" onClick={async () => { await api("grammar.assign_review", { lesson_id: l.id, date }); say("복습 칸을 넣었어요"); }}>복습 지정</Btn></div>}
        </div>}
        {tab === "content" && <div className="mt-3">
          {!full ? <Loading /> : <>
            <div className="mb-3 flex flex-wrap gap-2">{l.review_status !== "approved" && <Btn size="sm" onClick={async () => { await api("grammar.approve", { id: l.id }); say("승인했어요"); reload(); onClose(); }}>이 주제 승인</Btn>}{l.review_status === "approved" && <Btn kind="sub" size="sm" onClick={async () => { await api("grammar.approve", { id: l.id, status: "draft" }); say("초안으로 돌렸어요"); reload(); onClose(); }}>초안으로 돌리기</Btn>}<span className="self-center text-sm text-slate-500">만화 {l.cartoons}장 · 문제 {l.quiz_count} · 영작 {l.writing_count}</span></div>
            {(full.lesson.cartoon ?? []).map((c: Any, i: number) => <img key={i} src={c.src} alt="" className="mb-2 max-h-80 rounded-xl ring-1 ring-slate-200" />)}
            {full.lesson.cartoon_note && <Card className="mb-3 bg-amber-50 text-base"><Rich text={full.lesson.cartoon_note} /></Card>}
            {(full.lesson.sections ?? []).map((s: Any, i: number) => <Card key={i} className="mb-3"><Section s={s} /></Card>)}
            <H>문제 · 정답 · 해설</H>
            {full.questions.map((q: Any, i: number) => (
              <Card key={q.id} className="mb-2 p-4 text-base">
                <p className="font-semibold">{q.subject === "writing" ? `영작 (${q.data?.word})` : `${i + 1}. [${LEVEL[q.data?.level] ?? "-"}]`} <Rich text={q.prompt} /></p>
                {q.data?.text && <p className="text-slate-600" lang="en">{q.data.text}</p>}
                {(q.choices ?? []).length > 0 && <p className="text-slate-600">{q.choices.map((c: string, k: number) => `${k + 1}) ${c}`).join("   ")}</p>}
                {q.data?.tiles && <p className="text-slate-600">조각: {q.data.tiles.join(" / ")}</p>}
                <p className="mt-1 text-emerald-700">정답: {JSON.stringify(q.question_keys?.answer?.correct !== undefined ? (q.choices ?? [])[q.question_keys.answer.correct] : q.question_keys?.answer?.accept ?? q.question_keys?.answer)}</p>
                {q.question_keys?.explanation && <p className="text-slate-600">해설: {q.question_keys.explanation}</p>}
                {q.data?.concept && <p className="text-xs text-slate-400">관련 개념: {q.data.concept}</p>}
              </Card>
            ))}
          </>}
        </div>}
      </div>
    </div>
  );
}

// ---------- 일정·진도 탭: 영어 문법 진도 카드 (하루 1주제, 앞 주제를 끝내야 다음 주제) ----------
const addDay = (d: string, n: number) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 86400e3).toISOString().slice(0, 10);
function studyDates(days: number[], from: string, count: number, until?: string) {
  const out: string[] = [];
  for (let d = from; out.length < count && (!until || d <= until); d = addDay(d, 1)) if (days.includes(new Date(d + "T00:00:00Z").getUTCDay())) out.push(d);
  return out;
}
export function GrammarPlan({ api, plan, set, today }: { api: P["api"]; plan: Any; set: Any; today: string }) {
  const [o, setO] = useState<Any>(null);
  useEffect(() => { overview(api).then(setO).catch(() => setO({ lessons: [] })); }, [api]);
  if (!o) return <Card className="mb-4"><Loading /></Card>;
  const L: Any[] = o.lessons ?? [];
  const total = L.length || 85;
  const days: number[] = set?.days ?? [];
  const dayName = days.map((x) => "일월화수목금토"[x]).join("·");
  const done = L.filter((l) => l.status === "done").length;
  const doing = L.find((l) => l.status !== "done" && l.status !== "not_started");
  const passed = studyDates(days, plan.start_date, 999, addDay(today, -1)).length; // 어제까지 지난 공부 날
  const live = today >= plan.start_date;
  const gap = done - passed;
  // 앞으로 공부하는 날(오늘 포함)에 남은 주제를 차례로 하나씩 놓아 본다
  const rest = L.filter((l) => l.status !== "done");
  const ahead = studyDates(days, live ? today : plan.start_date, rest.length);
  const finish = ahead[ahead.length - 1];
  // 준비: 승인된 주제(문제 포함)가 몇 번째 공부 날까지 이어지나
  let ready = 0;
  for (const l of rest) { if (l.review_status === "approved" && l.quiz_count > 0) ready++; else break; }
  const coverUntil = ready > 0 ? ahead[ready - 1] : undefined;
  const firstGap = ahead[ready];
  const draft = rest.filter((l) => l.review_status !== "approved" && l.quiz_count > 0).length;
  const short = !!firstGap && firstGap <= addDay(today, 14);
  const next = rest.slice(0, 6);
  return (
    <Card className="mb-4">
      <h3 className="truncate text-xl font-bold">{plan.label.replace(/\s*\(.*\)\s*$/, "")}</h3>
      <p className="text-sm text-slate-500">{md(plan.start_date)}부터 · {dayName || "요일 미정"} · 하루 1주제 · 앞 주제를 끝내야 다음 주제</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Pill tone={live ? "indigo" : "sky"}>{live ? "진행 중" : `D-${Math.round((new Date(plan.start_date).getTime() - new Date(today).getTime()) / 86400e3)}`}</Pill>
        {live && passed > 0 && <Pill tone={gap >= 0 ? "green" : gap >= -1 ? "amber" : "rose"}>{gap >= 0 ? (gap === 0 ? "예정대로" : `${gap}주제 앞섬`) : `${-gap}주제 늦음`}</Pill>}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="min-w-0 rounded-2xl bg-slate-50 p-2.5 sm:p-3"><p className="text-xs text-slate-500 sm:text-sm">끝낸 주제</p><p className="text-xl font-extrabold sm:text-2xl">{done}/{total}</p><p className="text-xs text-slate-400">{doing ? `지금 #${doing.n}` : "영작까지 내야 끝"}</p></div>
        <div className="min-w-0 rounded-2xl bg-slate-50 p-2.5 sm:p-3"><p className="text-xs text-slate-500 sm:text-sm">오늘까지 예정</p><p className="text-xl font-extrabold sm:text-2xl">{live ? passed : 0}</p><p className="text-xs text-slate-400">{live ? "지난 공부 날" : "–"}</p></div>
        <div className="min-w-0 rounded-2xl bg-slate-50 p-2.5 sm:p-3"><p className="text-xs text-slate-500 sm:text-sm">이대로면 끝</p><p className="text-xl font-extrabold sm:text-2xl">{finish ? md(finish) : "–"}</p><p className="text-xs leading-tight text-slate-400">{finish && finish.slice(0, 4) !== today.slice(0, 4) ? `${finish.slice(0, 4)}년 · ` : ""}남은 {rest.length}</p></div>
      </div>
      <div className="mt-4"><Progress value={done} max={total} /></div>
      {firstGap && <p className={`mt-3 rounded-xl p-3 text-sm ${short ? "bg-amber-50 text-amber-800" : "bg-slate-50 text-slate-500"}`}>{short ? "⚠️ " : "📦 "}{coverUntil ? `승인된 주제는 ${md(coverUntil)}까지 분량이라` : "아직 승인된 주제가 없어서"} {md(firstGap)}부터 할 주제가 없어요.{draft ? ` 초안 ${draft}개는 아래 '승인 기다리는 주제'에서 승인하면 바로 이어져요.` : " 2주씩 앞서 만들 예정이에요. (Claude에게 \"영어 문법 다음 주제 만들어줘\")"}</p>}
      <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-indigo-700">다음 주제 {next.length}개 보기</summary>
        <ol className="mt-2 divide-y divide-slate-100">{next.map((l, k) => <li key={l.id} className="flex items-center gap-3 py-2"><span className="w-10 shrink-0 text-sm font-semibold text-slate-400">{ahead[k] ? md(ahead[k]) : ""}</span><span className="min-w-0 flex-1 font-semibold">{l.n}. {l.title}</span>{l.quiz_count === 0 ? <Pill tone="slate">준비 전</Pill> : l.review_status !== "approved" ? <Pill tone="amber">초안</Pill> : <Pill tone={ST[l.status]?.[1] ?? "slate"}>{ST[l.status]?.[0] ?? l.status}</Pill>}</li>)}</ol>
        <p className="mt-2 text-xs text-slate-500">날짜는 시윤이가 공부하는 날마다 한 주제씩 끝낸다고 쳤을 때예요. 못 끝내면 다음 날로 밀려요.</p>
      </details>
    </Card>
  );
}
