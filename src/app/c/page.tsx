"use client";
import { Rich } from "@/components/grammar/blocks";
import { SciLesson, SciLessonBody, SciLessonFold } from "@/components/science/lesson";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { enablePush, pushState, refreshPush, type PushState } from "@/lib/push";
import { call, CAUSE_PICK, CHILD_CAUSE, coinText, LESSON_Q, loadKey, NEXT_ACTIONS, POLISH_REASONS, shrinkPhoto, STATUS_LABEL, SUBJECT_ICON, SUBJECT_LABEL, SUBJECT_TONE, WHY_DIFF } from "@/lib/api";
import { QInput, QView, SayWord } from "@/components/qinput";
import { useDraft } from "@/lib/draft";
import { GrammarLesson, GrammarLessonFold } from "@/components/grammar/lesson";
import { KVocabReview, KVocabSession, partName } from "@/components/kvocab/session";
import { SocialLesson } from "@/components/social/lesson";
import { InfoLesson } from "@/components/info/lesson";
import { NewsTab } from "@/components/news/child";
import { MapTab } from "@/components/map/child";
import { PrepList } from "@/components/prep";
import { BottomNav, Btn, Card, Empty, Field, H, inputCls, Loading, overlayCls, Pill, Progress, Segmented, sheetCls, Toast, useAsync, type Tab } from "@/components/ui";

type Any = any;
// 지금 열려 있는 일정(행동 기록: 제출 전 검토·멈춤·도움 요청에 쓰임)
type ItemC = { id: string; plan: { id: string; action: string } | null; say: (m: string) => void };
const ItemCtx = createContext<ItemC | null>(null);

// 제출 전 스스로 검토: 한 것만 체크하고 내면 기록이 남는다
const CHECKS = ["문제 조건에 표시하고 다시 읽었어", "답의 단위와 형식을 확인했어", "한 문제 이상 다시 풀어 봤어"];
// 자기 화면에서 끝나는 과목(영어 문법·사회·국어 어휘)용 확인 항목
const LESSON_CHECKS: Record<string, string[]> = {
  grammar: ["대문자로 시작하고 마침표를 찍었어", "오늘 배운 문법을 넣었어", "쓴 문장을 소리 내어 다시 읽어 봤어"],
  society: ["문제가 묻는 것에 맞게 답했어", "까닭이나 예를 넣어 썼어", "쓴 답을 처음부터 다시 읽어 봤어"],
  info: ["문제가 묻는 것을 다시 읽었어", "다른 입력값(경계값)으로도 돌려 봤어", "왜 그렇게 했는지 말로 설명할 수 있어"],
  kvocab: ["헷갈린 단어는 카드를 다시 봤어", "예문을 소리 내어 읽어 봤어", "틀린 단어 뜻을 다시 확인했어"],
};
// 수학: 문제마다 내기 전에 꼭 하는 확인 2가지(12/13 지향 결정, KMA에서 조건·검산 실수가 많았음)
const MATH_QCHECK: [key: string, label: string, hint: string][] = [
  ["cond", "📖 조건 다시 읽었어", "구할 것과 조건을 문제에서 다시 찾아 봤어"],
  ["verify", "🔁 검산했어", "거꾸로 계산하거나 답을 조건에 넣어 맞는지 봤어"],
];
// 문제마다 확인을 다 했으니 마지막 확인 창에는 겹치지 않는 것만
const MATH_FINAL_CHECKS = ["답에 단위를 붙이고 노트에 답을 분명히 썼어", "제일 자신 없는 문제를 한 번 더 풀어 봤어"];
function useSelfCheck(api: Any, list: string[] = CHECKS, title = "🔍 내기 전에 확인", own?: ItemC | null, extra?: () => Record<string, unknown>) {
  const ctx = useContext(ItemCtx) ?? own ?? null;
  const plan = ctx?.plan ?? null;
  const [pending, setPending] = useState<null | (() => Promise<void>)>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const [fixed, setFixed] = useState<string>("");
  const [followed, setFollowed] = useState<boolean | null>(null);
  const ask = (fn: () => Promise<void>) => { setChecks([]); setFixed(""); setFollowed(null); setPending(() => fn); };
  const ui = pending ? (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="mb-3 text-slate-500">한 것만 눌러. 안 했으면 안 눌러도 돼.</p>
        <div className="grid gap-2">{list.map((c) => <button key={c} onClick={() => setChecks(checks.includes(c) ? checks.filter((x) => x !== c) : [...checks, c])} className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 text-left text-lg ring-1 ${checks.includes(c) ? "bg-emerald-50 ring-emerald-300" : "bg-white ring-slate-200"}`}><span className={`flex h-8 w-8 items-center justify-center rounded-full ${checks.includes(c) ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{checks.includes(c) ? "✓" : ""}</span>{c}</button>)}</div>
        <p className="mb-2 mt-4 font-semibold">확인하다가 고친 답이 있어?</p>
        <div className="flex gap-2">{["없어", "1개", "2개 이상"].map((v) => <button key={v} onClick={() => setFixed(v)} className={`min-h-12 flex-1 rounded-2xl font-semibold ${fixed === v ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{v}</button>)}</div>
        {plan && <><p className="mb-2 mt-4 font-semibold">지난번에 정한 것: <span className="text-indigo-700">{plan.action}</span>, 이번에 했어?</p>
        <div className="flex gap-2">{([[true, "했어"], [false, "못 했어"]] as [boolean, string][]).map(([v, l]) => <button key={l} onClick={() => setFollowed(v)} className={`min-h-12 flex-1 rounded-2xl font-semibold ${followed === v ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{l}</button>)}</div></>}
        <div className="mt-4 flex gap-2">
          <Btn size="lg" className="flex-1" disabled={!fixed || (!!plan && followed === null)} onClick={async () => { const fn = pending; setPending(null); if (ctx) { const r = await api("item.event", { id: ctx.id, kind: "self_check", data: { checks, fixed, ...(extra ? extra() : {}), ...(plan ? { plan_id: plan.id, followed } : {}) } }).catch(() => null); const c = coinText(r?.coins); if (c) ctx.say(c); } await fn(); }}>제출하기</Btn>
          <Btn kind="sub" size="lg" onClick={() => setPending(null)}>더 볼래</Btn>
        </div>
      </div>
    </div>
  ) : null;
  return { ui, ask };
}

export default function Child() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [tab, setTab] = useState("today");
  const [today, setToday] = useState<Any>(null);
  const [open, setOpen] = useState<Any>(null); // {type:'assignment'|'arith'|'checkin', ...}
  const { busy, msg, setMsg, run } = useAsync();

  useEffect(() => { setKey(loadKey("c")); }, []);
  useEffect(() => { if (key) refreshPush(key).catch(() => {}); }, [key]);
  const api = useCallback((op: string, args: Any = {}, opts: Any = {}): Promise<Any> => call<Any>(key!, op, args, opts), [key]);
  // 회차형 과목(영어 문법·사회·국어 어휘) 돌아보기는 작은 insight 함수에서 받아 합친다(예상은 확인·마무리 퀴즈 기준)
  const reload = useCallback(async () => { if (key) { const [t, lr] = await Promise.all([run(() => api("today")), api("insight.review").catch(() => null)]); if (t) setToday(lr ? { ...t, review: [...(t.review ?? []).filter((r: Any) => !(r.subject in LESSON_Q)), ...lr].slice(0, 3) } : t); } }, [key, api]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [reload]);
  const closeMap = useCallback(() => setTab("today"), []);

  if (key === undefined) return null;
  if (!key) return <main className="p-8 text-center text-lg">시윤이 전용 주소로 들어와 줘.</main>;

  const tabs: Tab[] = [["today", "오늘", "🏠"], ["wrong", "오답", "🔁"], ["news", "신문", "📰"], ["reflect", "돌아보기", "💭"], ["mine", "내 기록", "📈"], ["map", "모험", "🗺️"], ["rewards", "보상", "🎁"], ["lab", "시윤랩", "🔬"]];
  return (
    <div className="min-h-screen pb-32 lg:pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-5 lg:ml-24 lg:mr-0 lg:max-w-none lg:px-8">
        {tab === "today" && (open ? <Open open={open} api={api} onClose={() => { setOpen(null); reload(); }} say={setMsg} /> : <Today k={key} t={today} api={api} reload={reload} setOpen={setOpen} setTab={setTab} say={setMsg} />)}
        {tab === "news" && <NewsTab api={api} say={setMsg} />}
        {tab === "map" && <MapTab api={api} say={setMsg} onClose={closeMap} />}
        {tab === "wrong" && <Wrong api={api} say={setMsg} reload={reload} />}
        {tab === "mine" && <Mine api={api} />}
        {tab === "reflect" && <Reflect api={api} say={setMsg} />}
        {tab === "rewards" && <Rewards api={api} say={setMsg} />}
      </div>
      <BottomNav tabs={tabs} active={tab} onChange={(k) => { if (k === "lab") { window.location.href = "/lab"; return; } setTab(k); setOpen(null); }} />
      <Toast msg={msg} onDone={() => setMsg(null)} />
      {busy && <div className="fixed right-4 top-4 z-30 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-indigo-700 shadow-md ring-1 ring-indigo-100"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />잠깐만</div>}
    </div>
  );
}

// ---------- 오늘 ----------
// 생활 루틴은 예정 시간으로 오전/오후·저녁을 나눈다(시간이 없으면 "언제든")
const ROUTINE_GROUPS = [
  { key: "am", label: "오전 루틴", icon: "☀️", box: "bg-amber-50/80 ring-1 ring-amber-100", text: "text-amber-800" },
  { key: "pm", label: "오후·저녁 루틴", icon: "🌙", box: "bg-indigo-50/70 ring-1 ring-indigo-100", text: "text-indigo-800" },
  { key: "any", label: "언제든", icon: "⭐", box: "bg-slate-100/70", text: "text-slate-700" },
];
function routineGroup(time: string | null) { if (!time) return "any"; return Number(time.slice(0, 2)) < 12 ? "am" : "pm"; }
// 인사말: 아침·낮·저녁마다 여러 문장 중 날짜로 하나를 골라 매일 바뀌게 한다(같은 날엔 그대로)
const HELLO = {
  morning: ["좋은 아침!", "오늘도 반가워!", "상쾌하게 시작해 보자", "오늘은 뭘 알게 될까?", "천천히 하나씩 해 보자", "어제보다 한 걸음만 더!", "잘 잤어? 오늘도 파이팅"],
  day: ["오늘도 힘내!", "지금까지 잘하고 있어", "조금만 더 하면 끝이야", "모르는 건 표시해 두면 돼", "집중하는 모습 멋지다", "쉬엄쉬엄, 그래도 끝까지!", "하나씩 해내는 중이야"],
  evening: ["오늘 하루 수고했어", "오늘도 여기까지 왔어", "남은 것만 마무리하자", "오늘 배운 거 하나 떠올려 볼까?", "푹 쉬고 내일 또 만나", "오늘 끝낸 것 하나 떠올려 볼까?", "내일 할 첫 행동을 생각해 두자"],
};
function greeting(date: string, hour: number) {
  const list = hour < 12 ? HELLO.morning : hour < 18 ? HELLO.day : HELLO.evening;
  const n = Math.floor(new Date(date + "T00:00:00Z").getTime() / 86400000);
  return list[n % list.length];
}

function Today({ k, t, api, reload, setOpen, setTab, say }: Any) {
  if (!t) return <Loading />;
  const hasMood = t.mood.some((m: Any) => m.moment === "before_study");
  const dayStr = new Date(t.date + "T00:00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
  async function toggle(op: string, field: string, id: string, done: boolean) { await api(op, { [field]: id, done }); reload(); }
  const study = t.items.filter((i: Any) => i.kind !== "english" && !(i.kind === "wrong_review" && i.status === "skipped"));
  const pickable = study.filter((i: Any) => i.status === "planned" && PICK_KINDS.includes(i.kind)).length;
  const ordered = t.picked ? [...study.filter((i: Any) => i.id === t.picked), ...study.filter((i: Any) => i.id !== t.picked)] : study;
  const total = study.length + t.routines.length + t.english.length;
  const doneN = study.filter((i: Any) => i.status === "done").length + t.routines.filter((r: Any) => r.done).length + t.english.filter((e: Any) => e.done).length;
  const hour = new Date().getHours();
  const hello = greeting(t.date, hour);
  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-4 text-white shadow-lg shadow-indigo-200 lg:px-6">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-sm text-indigo-100">{dayStr}</p><h1 className="mt-0.5 text-2xl font-extrabold">시윤아, {hello} 👋</h1></div>
          <div className="shrink-0 rounded-2xl bg-white/15 px-4 py-1.5 text-center backdrop-blur"><p className="text-xs text-indigo-100">쓸 수 있는 코인</p><p className="text-2xl font-extrabold">🪙 {t.xp.balance}</p></div>
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-6">
        <GoalBar xp={t.xp} light />
        {total > 0 && <div><div className="mb-1.5 flex justify-between text-sm text-indigo-100"><span>오늘 할 일</span><span className="font-bold text-white">{doneN} / {total}</span></div><div className="h-3 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${Math.round((doneN / total) * 100)}%` }} /></div>{doneN === total && <p className="mt-1 font-bold">오늘 할 일 {total}개를 다 끝냈어</p>}</div>}
        </div>
      </div>
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:items-start lg:gap-x-8">
      <section className="lg:col-start-1 lg:row-span-4 lg:row-start-1">
      {!hasMood && <MoodCard api={api} reload={reload} />}
      <H>생활 루틴</H>
      <PushCard k={k} say={say} />
      {ROUTINE_GROUPS.map((g) => { const rs = t.routines.filter((r: Any) => routineGroup(r.scheduled_time) === g.key); if (!rs.length) return null; const left = rs.filter((r: Any) => !r.done).length; return (
      <div key={g.key} className={`mb-4 rounded-3xl p-3 ${g.box}`}>
      <div className="mb-2 flex items-center gap-2 px-1"><span className="text-2xl">{g.icon}</span><b className={`text-lg ${g.text}`}>{g.label}</b><span className="text-sm text-slate-500">{left ? `${left}개 남았어` : "다 했다 🎉"}</span></div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
        {rs.map((r: Any) => (
          <button key={r.id} onClick={() => toggle("routine.toggle", "routine_id", r.id, !r.done)} className={`flex min-h-20 items-center gap-3 rounded-3xl p-4 text-left text-lg shadow-sm ring-1 transition ${r.done ? "bg-emerald-50 ring-emerald-200" : "bg-white ring-slate-100 active:scale-[0.98]"}`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl font-bold ${r.done ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{r.done ? "✓" : ""}</span>
            <span className="flex-1"><b>{r.name}</b>{r.scheduled_time && <span className="ml-2 text-slate-500">{r.scheduled_time.slice(0, 5)}</span>}{r.done_criteria && <span className="block text-base text-slate-500">{r.done_criteria}</span>}</span>
            {r.confirmed && <Pill tone="green">확인됨</Pill>}
          </button>
        ))}
      </div>
      </div>); })}
      </section>
      <section className="lg:col-start-2 lg:row-start-1">
      <H>오늘 공부</H>
      <div className="grid gap-3">
        {t.carried > 0 && <p className="rounded-2xl bg-amber-50 px-4 py-3 text-base font-semibold text-amber-800 ring-1 ring-amber-100">{t.weekday === 0 ? `오늘은 일요일! 이번 주에 밀린 거 ${t.carried}개 끝내는 날이야 💪` : `전에 못 한 거 ${t.carried}개가 같이 있어. 먼저 끝내 보자!`}</p>}
        <PrepList api={api} />
        {(t.flag_replies ?? []).map((f: Any) => <div key={f.id} className="rounded-2xl bg-violet-50 px-4 py-3 text-base ring-1 ring-violet-100"><p className="font-semibold text-violet-800">📮 네가 이상하다고 한 문제, 부모님 답장이 왔어</p>{f.prompt && <p className="mt-1 text-sm text-slate-600">{SUBJECT_LABEL[f.subject] ?? ""} · {f.prompt}</p>}<p className="mt-2 whitespace-pre-wrap">{f.reply}</p><Btn size="sm" kind="sub" className="mt-2" onClick={async () => { await api("flag.seen", { id: f.id }); reload(); }}>알겠어</Btn></div>)}
        {(t.review ?? []).map((r: Any) => <ReviewCard key={r.id} r={r} api={api} reload={reload} say={say} />)}
        {t.polish > 0 && <button onClick={() => setTab("wrong")} className="rounded-2xl bg-sky-50 px-4 py-3 text-left text-base font-semibold text-sky-800 ring-1 ring-sky-100">✍️ 맞았지만 조금 더 채우면 좋은 답이 {t.polish}개 있어. 오답 탭에서 보완하자</button>}
        {(t.first_up ?? []).map((f: Any) => <button key={f.item_id} onClick={() => setTab("wrong")} className="rounded-2xl bg-rose-50 px-4 py-3 text-left text-base font-semibold text-rose-800 ring-1 ring-rose-100">🧹 &lsquo;{f.title}&rsquo;는 새 단원이야. 들어가기 전에 {SUBJECT_LABEL[f.subject] ?? ""} {[f.wrong ? `오답 ${f.wrong}개` : "", f.polish ? `보완 ${f.polish}개` : ""].filter(Boolean).join(", ")}부터 끝내자</button>)}
        {pickable >= 2 && !t.picked && <p className="px-1 text-sm text-slate-500">👉 남은 것 중에 다음에 뭘 할지 네가 골라도 돼. 순서만 바뀌고 빠지는 건 없어.</p>}
        {ordered.map((i: Any) => <Item key={i.id} i={i} api={api} reload={reload} setOpen={setOpen} setTab={setTab} say={say} picked={t.picked === i.id} canPick={pickable >= 2 && t.picked !== i.id && i.status === "planned" && PICK_KINDS.includes(i.kind)} />)}
        {!study.length && <Empty icon="📅">오늘 공부 일정이 아직 없어. 부모님께 만들어 달라고 하자.</Empty>}
      </div>
      </section>
      <section className="lg:col-start-2 lg:row-start-2">
      {t.english.length > 0 && (<>
        <H>영어 <span className="text-base font-medium text-slate-400">했으면 눌러</span></H>
        <div className="grid gap-3 sm:grid-cols-2">
          {t.english.map((e: Any) => (
            <button key={e.id} onClick={() => toggle("english.toggle", "activity_id", e.id, !e.done)} className={`flex min-h-16 items-center gap-3 rounded-3xl p-4 text-lg shadow-sm ring-1 transition ${e.done ? "bg-emerald-50 ring-emerald-200" : "bg-white ring-slate-100 active:scale-[0.98]"}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${e.done ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{e.done ? "✓" : ""}</span><span className="text-xl">🔤</span><b>{e.name}</b>
            </button>
          ))}
        </div>
      </>)}
      </section>
      <section className="lg:col-start-2 lg:row-start-3">
      {(t.weekday === 6 || t.weekday === 0) && <StudyTimes api={api} say={say} />}
      <MoodEnd t={t} api={api} reload={reload} say={say} />
      </section>
      </div>
    </>
  );
}

function PushCard({ k, say }: Any) {
  const [st, setSt] = useState<PushState | null>(null);
  useEffect(() => { pushState().then(setSt).catch(() => setSt("unsupported")); }, []);
  if (!st || st === "on" || st === "unsupported") return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-indigo-100">
      <span className="text-3xl">🔔</span>
      <div className="min-w-0 flex-1"><b className="text-lg">루틴 알림 켜기</b><p className="text-sm text-slate-500">{st === "denied" ? "알림이 막혀 있어. 크롬 설정 → 사이트 설정 → 알림에서 허용해 줘." : "루틴 시간이 되면 패드에 알림이 울려."}</p></div>
      {st === "off" && <Btn onClick={async () => { try { say(await enablePush(k)); setSt("on"); } catch (e) { say((e as Error).message); setSt(await pushState()); } }}>켜기</Btn>}
    </div>
  );
}

function MoodCard({ api, reload }: Any) {
  const [mood, setMood] = useState(0), [energy, setEnergy] = useState(0), [note, setNote] = useState("");
  const faces = ["😢", "🙁", "😐", "🙂", "😄"];
  return (
    <Card className="mt-4">
      <p className="mb-3 text-lg font-bold">지금 기분은 어때?</p>
      <div className="flex gap-2">{faces.map((f, i) => <button key={i} onClick={() => setMood(i + 1)} className={`h-16 flex-1 rounded-2xl text-4xl transition ${mood === i + 1 ? "scale-105 bg-indigo-100 ring-2 ring-indigo-500" : "bg-slate-50 hover:bg-slate-100"}`}>{f}</button>)}</div>
      <p className="mb-2 mt-4 text-lg font-bold">오늘 공부할 마음은 어때?</p>
      <div className="flex gap-2">{["하기 싫어", "조금 싫어", "그냥 그래", "해 볼 만해", "하고 싶어"].map((f, i) => <button key={i} onClick={() => setEnergy(i + 1)} className={`min-h-12 flex-1 rounded-2xl px-1 text-sm font-semibold sm:text-base ${energy === i + 1 ? "bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500" : "bg-slate-50 text-slate-600"}`}>{f}</button>)}</div>
      <p className="mb-2 mt-4 text-lg font-bold">요즘 마음에 걸리는 일 있어?</p>
      <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="있으면 짧게 적어 줘 (없으면 비워도 돼)" />
      <div className="mt-3 flex gap-2"><Btn disabled={!mood && !energy} onClick={async () => { await api("mood.save", { moment: "before_study", mood: mood || null, energy: energy || null, note: note.trim() || null }); reload(); }}>저장</Btn></div>
    </Card>
  );
}
function MoodEnd({ t, api, reload, say }: Any) {
  const done = t.mood.some((m: Any) => m.moment === "day_end");
  const [note, setNote] = useState("");
  if (done) return null;
  return (
    <Card className="mt-6">
      <p className="mb-2 text-lg font-semibold">오늘 하루 마무리: 한마디 남길래?</p>
      <textarea className={inputCls} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="오늘 어땠는지 편하게" />
      <div className="mt-2"><Btn kind="sub" onClick={async () => { await api("mood.save", { moment: "day_end", note: note || null }); say("저장했어"); reload(); }}>하루 마무리</Btn></div>
    </Card>
  );
}

const PICK_KINDS = ["study", "arith", "wrong_review"];
const WD = ["일", "월", "화", "수", "목", "금", "토"];
// 주말: 다음 주 요일별 공부 시작 시각을 내가 정한다
function StudyTimes({ api, say }: Any) {
  const [d, setD] = useState<Any>(null);
  const [v, setV] = useState<Record<string, string>>({});
  const [edit, setEdit] = useState(false);
  useEffect(() => { api("times.get").then((r: Any) => { setD(r); setV(r.next ?? {}); }).catch(() => {}); }, [api]);
  if (!d || !d.can_edit) return null;
  const has = Object.keys(d.next ?? {}).length > 0;
  const order = [1, 2, 3, 4, 5, 6, 0];
  if (has && !edit) return <Card className="mt-6 flex flex-wrap items-center gap-3"><span className="text-2xl">⏰</span><span className="flex-1"><b>다음 주 공부 시작 시각을 정했어</b><span className="block text-sm text-slate-500">{order.filter((w) => d.next[w]).map((w) => `${WD[w]} ${d.next[w]}`).join(" · ")}</span></span><Btn kind="ghost" onClick={() => setEdit(true)}>바꾸기</Btn></Card>;
  return (
    <Card className="mt-6">
      <p className="text-lg font-bold">⏰ 다음 주에 공부를 몇 시에 시작할래?</p>
      <p className="mb-3 text-sm text-slate-500">요일마다 네가 정해. 정한 시각에 스스로 시작하면 코인이 있어. 비워 두면 그날은 정하지 않은 거야.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{order.map((w) => <label key={w} className="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2"><b className="w-6">{WD[w]}</b><input type="time" step={600} min="06:00" max="21:00" className="min-w-0 flex-1 bg-transparent text-lg" value={v[w] ?? ""} onChange={(e) => setV({ ...v, [w]: e.target.value })} /></label>)}</div>
      <div className="mt-3 flex gap-2"><Btn onClick={async () => { try { const times: Record<string, string> = {}; for (const w of order) times[w] = v[w] ?? ""; await api("times.save", { times }); const r = await api("times.get"); setD(r); setEdit(false); say("다음 주 시작 시각을 정했어"); } catch (e) { say((e as Error).message); } }}>정하기</Btn>{has && <Btn kind="ghost" onClick={() => setEdit(false)}>그대로 둘래</Btn>}</div>
    </Card>
  );
}

// 일요일 '발명 노트': 시윤랩 발명 연구소에서 그 주 문제 노트를 쓰면 DB가 자동으로 끝낸다
const isInvNote = (i: Any) => i.kind === "checkin" && i.title === "발명 노트";
function Item({ i, api, reload, setOpen, setTab, say, picked, canPick }: Any) {
  const done = i.status === "done";
  async function start() {
    if (i.status === "planned") { const r = await api("item.start", { id: i.id }); const c = coinText(r?.coins); if (c) say(c); }
    if (i.kind === "arith") return setOpen({ type: "arith", item: i });
    if (i.kind === "wrong_review") return setTab("wrong");
    if (i.kind === "reflection") return setTab("reflect");
    if (isInvNote(i)) { window.location.href = "/lab?go=invent-problem"; return; } // 시윤랩 발명 연구소 문제 노트로(쓰면 자동으로 끝남)
    if (i.kind === "study") return setOpen({ type: i.status === "planned" ? "before" : "work", item: i }); // 이어서 할 때는 시작 전 체크를 다시 묻지 않음
    reload();
  }
  const tone = SUBJECT_TONE[i.subject] ?? { bar: "bg-slate-400", bg: "bg-slate-50", text: "text-slate-600" };
  return (
    <Card className={`relative overflow-hidden p-4 pl-6 ${done ? "bg-emerald-50/70" : ""}`}>
      <span className={`absolute inset-y-0 left-0 w-1.5 ${done ? "bg-emerald-400" : tone.bar}`} />
      <div className="flex flex-wrap items-center gap-4">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${tone.bg}`}>{isInvNote(i) ? "💡" : SUBJECT_ICON[i.subject ?? i.kind] ?? "📌"}</span>
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-bold ${done ? "text-slate-500" : ""}`}>{i.title}</p>
          {i.detail && <p className="text-slate-600">{i.detail}</p>}
          <div className="mt-1 flex flex-wrap gap-1.5">{i.subject && <Pill tone="none" className={`${tone.bg} ${tone.text}`}>{SUBJECT_LABEL[i.subject]}</Pill>}{i.minutes && <Pill>⏱ 약 {i.minutes}분</Pill>}{i.carried && <Pill tone="rose">밀린 거 · {Number(i.date.slice(5, 7))}/{Number(i.date.slice(8))}</Pill>}{i.status === "in_progress" && <Pill tone="amber">{i.paused ? "잠깐 멈춤" : "하는 중"}</Pill>}{i.help_waiting && <Pill tone="rose">🙋 도움 기다리는 중</Pill>}{!done && i.start_time && <Pill tone="none" className="bg-indigo-50 text-indigo-700">⏰ {i.start_time.slice(0, 5)} 시작</Pill>}{picked && !done && <Pill tone="none" className="bg-violet-100 text-violet-700">👉 내가 고른 다음 거</Pill>}</div>
          {!done && i.first_step && <p className="mt-1.5 text-sm text-slate-500">👣 첫 행동: {i.first_step}</p>}
          {!done && i.last_plan && <p className="mt-0.5 text-sm text-indigo-600">🎯 지난번에 정한 것: {i.last_plan.action}</p>}
        </div>
        {canPick && <Btn kind="ghost" onClick={async () => { const r = await api("item.pick_next", { id: i.id }); const c = coinText(r?.coins); say(c ? `다음엔 이거! · ${c}` : "다음엔 이거!"); reload(); }}>다음에 이거</Btn>}
        {done ? <span className="rounded-full bg-emerald-500 px-4 py-2 text-lg font-bold text-white">끝! ✓</span> : <Btn size="lg" onClick={start}>{i.status === "in_progress" ? "이어서 ▶" : "시작 ▶"}</Btn>}
        {!done && isInvNote(i) && <span className="text-sm text-slate-500">노트를 쓰면 저절로 끝나</span>}
        {!done && i.kind !== "study" && i.kind !== "arith" && i.kind !== "wrong_review" && i.kind !== "reflection" && !isInvNote(i) && <Btn kind="sub" onClick={async () => { const r = await api("item.complete", { id: i.id }); const c = coinText(r?.coins); if (c) say(c); reload(); }}>했어</Btn>}
      </div>
    </Card>
  );
}

// ---------- 열린 화면들 ----------
function Open({ open, api, onClose, say }: Any) {
  const [stage, setStage] = useState<string>(open.type === "arith" ? "arith" : open.type === "work" ? "work" : "before");
  const item = open.item;
  if (stage === "before") return <Checkin phase="before" item={item} api={api} onDone={() => setStage("work")} />;
  if (stage === "work") return <Work item={item} api={api} onFinish={() => setStage("after")} onClose={onClose} say={say} />;
  const complete = async () => { const r = await api("item.complete", { id: item.id }); return coinText(r?.coins); };
  if (stage === "after") return <Checkin phase="after" item={item} api={api} onDone={async () => { const c = await complete(); say(c ? `끝까지 했어 · ${c}` : "끝까지 했어"); onClose(); }} />;
  if (stage === "arith") return <Arith item={item} api={api} onClose={async (finished: boolean) => { if (finished) { const c = await complete(); if (c) say(c); } onClose(); }} />;
  return null;
}

function Checkin({ phase, item, api, onDone }: Any) {
  const [prompts, setPrompts] = useState<Any[] | null>(null);
  const [ans, setAns] = useState<Record<string, Any>>({});
  // 회차형 과목(문법·사회·국어 어휘)은 열기 전에는 과제가 없어서 문제 수를 정해 둔다(확인·마무리 퀴즈 기준, 영작·서술형 제외)
  const lessonQ = LESSON_Q[item.subject];
  const qn: number | null = lessonQ ?? item.q_count ?? null;
  useEffect(() => {
    api("prompts", { phase }).then((all: Any[]) => {
      // 질문은 짧게 고정(시작 전: 맞힐 개수·걸릴 시간·어려울 곳 / 끝낸 뒤: 이해 정도·오래 걸린 곳). 문제 수를 모르면 개수 예측은 뺀다
      setPrompts(all.filter((p) => p.kind !== "predict" || qn));
    });
  }, [phase, api, qn]);
  if (!prompts) return null;
  const title = phase === "before" ? "시작하기 전에" : "끝내고 나서";
  return (
    <div>
      <p className="text-sm font-semibold text-indigo-600">{item.title}</p>
      <h2 className="mb-1 text-3xl font-extrabold">{phase === "before" ? "🚀 " : "🏁 "}{title}</h2>
      <p className="mb-4 text-slate-500">{phase === "before" ? "예상해 보고 시작하자. 끝나고 실제랑 비교해 볼 거야." : "골라서 답하면 오늘 공부가 끝나."}</p>
      {phase === "before" && item.first_step && <Card className="mb-3 bg-indigo-50 ring-indigo-100"><p className="text-lg">👣 <b>첫 행동</b>: {item.first_step}</p></Card>}
      {phase === "before" && item.last_plan && <Card className="mb-3 bg-amber-50 ring-amber-100"><p className="text-lg">🎯 <b>지난번에 정한 것</b>: {item.last_plan.action}</p><p className="text-sm text-slate-500">이번에 해 보고, 내기 전에 했는지 체크하자.</p></Card>}
      {prompts.map((p) => (
        <Card key={p.code} className="mb-3">
          <p className="mb-2 text-lg font-semibold">{p.text}</p>
          {p.kind === "scale" && <div className="flex gap-2">{Array.from({ length: p.options.max }, (_, i) => i + 1).map((v) => <button key={v} onClick={() => setAns({ ...ans, [p.code]: v })} className={`min-h-14 flex-1 rounded-2xl px-1 text-base font-semibold transition ${ans[p.code] === v ? "bg-indigo-600 text-white shadow" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{p.options.labels?.[v - 1] ?? v}</button>)}</div>}
          {p.kind === "choice" && <div className="flex flex-wrap gap-2">{p.options.choices.map((c: string) => <button key={c} onClick={() => setAns({ ...ans, [p.code]: c })} className={`min-h-12 rounded-2xl px-4 font-semibold ${ans[p.code] === c ? "bg-indigo-600 text-white shadow" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{c}</button>)}</div>}
          {p.kind === "predict" && <div className="flex flex-wrap gap-2">{Array.from({ length: (qn ?? 0) + 1 }, (_, v) => v).reverse().map((v) => <button key={v} onClick={() => setAns({ ...ans, [p.code]: v })} className={`min-h-12 min-w-12 rounded-2xl px-3 text-lg font-semibold ${ans[p.code] === v ? "bg-indigo-600 text-white shadow" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{v}</button>)}<span className="self-center text-slate-500">/ {qn}문제{lessonQ ? (item.subject === "kvocab" ? " (마무리 퀴즈)" : " (확인 문제)") : ""}</span></div>}
          {p.kind === "text" && <input className={inputCls} value={ans[p.code] ?? ""} onChange={(e) => setAns({ ...ans, [p.code]: e.target.value })} placeholder="짧게 써 봐" />}
        </Card>
      ))}
      <div className="flex gap-2">
        <Btn disabled={prompts.some((p) => p.kind !== "text" && ans[p.code] === undefined)} onClick={async () => { if (Object.keys(ans).length) await api("checkin.save", { phase, schedule_item_id: item.id, subject: item.subject, unit_id: item.unit_id, answers: ans }); onDone(); }}>{phase === "before" ? "공부 시작" : "저장하고 끝내기"}</Btn>
      </div>
    </div>
  );
}

// 공부 시계: 이 화면이 열려 있고 시윤이가 실제로 하고 있을 때만 시간이 흐르게 한다(지향 12/12)
// - 열면 이 과목 시계 켜기(하는 중인 다른 과목은 서버가 자동 멈춤) · 닫거나 다른 탭으로 가면 자동 멈춤
// - 화면이 꺼지거나 다른 앱으로 가면 자동 멈춤, 돌아오면 다시 켜기
// - 오래 손을 안 대면(수학 15분·그 외 5분) "아직 하는 중이야?"라고 묻고, 2분 동안 대답이 없으면 마지막으로 만진 때부터 멈춘 걸로 친다
const IDLE_MIN: Record<string, number> = { math: 15 };
function useStudyClock(api: Any, item: Any, onRest: () => void) {
  const [ask, setAsk] = useState<null | "ask" | "paused">(null);
  const last = useRef(0);
  const askedAt = useRef(0);
  const askRef = useRef<typeof ask>(null);
  const set = useCallback((v: typeof ask) => { askRef.current = v; setAsk(v); }, []);
  const track = useCallback((on: boolean, extra: Any = {}) => api("insight.track", { id: item.id, on, ...extra }, { keepalive: !on }).catch(() => {}), [api, item.id]);
  useEffect(() => {
    last.current = Date.now();
    track(true);
    const touch = () => { last.current = Date.now(); };
    const evs = ["pointerdown", "keydown", "input", "scroll", "touchstart", "wheel"];
    evs.forEach((e) => document.addEventListener(e, touch, { capture: true, passive: true }));
    const onVis = () => {
      if (document.visibilityState === "hidden") track(false, { why: "hidden" });
      else { last.current = Date.now(); if (askRef.current !== "paused") track(true); }
    };
    document.addEventListener("visibilitychange", onVis);
    const idleMs = (IDLE_MIN[item.subject] ?? 5) * 60000;
    const tick = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      const now = Date.now();
      if (!askRef.current && now - last.current > idleMs) { askedAt.current = now; set("ask"); }
      else if (askRef.current === "ask" && now - askedAt.current > 2 * 60000) { track(false, { why: "idle", since: new Date(last.current).toISOString() }); set("paused"); }
    }, 20000);
    return () => { clearInterval(tick); evs.forEach((e) => document.removeEventListener(e, touch, { capture: true })); document.removeEventListener("visibilitychange", onVis); track(false, { why: "leave" }); };
  }, [track, item.subject, set]);
  const goOn = () => { if (askRef.current === "paused") track(true); last.current = Date.now(); set(null); };
  const ui = ask && (
    <div className={overlayCls}><div className={sheetCls + " max-w-md text-center"}>
      <p className="text-5xl">{ask === "ask" ? "👀" : "⏸"}</p>
      <p className="mt-2 text-2xl font-extrabold">{ask === "ask" ? "아직 하는 중이야?" : "시간을 잠깐 멈춰 뒀어"}</p>
      <p className="mt-1 text-lg text-slate-600">{ask === "ask" ? "한동안 화면을 안 만져서 물어봐. 노트에 푸는 중이면 '하는 중'을 눌러 줘" : "오래 손을 안 대서 공부 시간이 안 흐르게 해 뒀어. 다시 할 때 눌러 줘"}</p>
      <div className="mt-4 flex justify-center gap-2"><Btn size="lg" onClick={goOn}>{ask === "ask" ? "응, 하는 중이야" : "다시 할래 ▶"}</Btn>{ask === "ask" && <Btn kind="sub" size="lg" onClick={() => { set(null); onRest(); }}>잠깐 쉴래</Btn>}</div>
    </div></div>
  );
  return ui;
}

function Work({ item, api, onFinish, onClose, say }: Any) {
  const [a, setA] = useState<Any>(null);
  useEffect(() => { if (item.assignment_id && item.subject !== "grammar" && item.subject !== "kvocab" && item.subject !== "society" && item.subject !== "info") api("assignment.get", { id: item.assignment_id }).then(setA); }, [item, api]);
  // 과제가 있으면 제출한 뒤에만 '다 했어요'를 보여 준다
  // 영어 문법은 자기 화면이 진행 상태를 알려 준다(영작까지 내면 '다 했어')
  const grammar = item.subject === "grammar";
  const kvocab = item.subject === "kvocab";
  const society = item.subject === "society";
  const info = item.subject === "info";
  const own = grammar || kvocab || society || info; // 자기 화면이 진행 상태를 알려 주는 과목
  // 자기 화면 과목도 '스스로 확인·지난번에 정한 행동 실천' 체크를 거친다(문법·사회: 영작·서술형 내기 전, 국어 어휘: 끝내기 전)
  const sc = useSelfCheck(api, LESSON_CHECKS[item.subject] ?? CHECKS, kvocab ? "🔍 끝내기 전에 확인" : "🔍 내기 전에 확인", own ? { id: item.id, plan: item.last_plan ?? null, say } : null);
  const [gDone, setGDone] = useState(false);
  const onGState = useCallback((s: { done: boolean }) => setGDone(s.done), []);
  const submitted = own ? gDone : !item.assignment_id || (a?.attempts ?? []).some((t: Any) => t.status === "submitted" || t.status === "graded");
  // 수학(사진 제출)은 제출하면 바로 오늘 공부 완료(따로 '다 했어요' 없음)
  const mathMode = isPhotoWork(a?.assignment, a?.questions ?? []);
  const finishMath = async () => { const r = await api("item.complete", { id: item.id }); const c = coinText(r?.coins); if (c) say(c); onClose(); };
  const [helpOpen, setHelpOpen] = useState(false);
  const [helped, setHelped] = useState<boolean>(!!item.help_waiting);
  // 다른 앱으로 5분 넘게 나갔다 오면 '자리 비움'으로 기록(점수에 쓰지 않고 관찰용)
  const hiddenAt = useRef<number | null>(null);
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt.current = Date.now();
      else if (hiddenAt.current) { const m = Math.round((Date.now() - hiddenAt.current) / 60000); hiddenAt.current = null; if (m >= 5) api("item.event", { id: item.id, kind: "away", data: { minutes: m } }).catch(() => {}); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [api, item.id]);
  const later = async () => { await api("item.event", { id: item.id, kind: "pause" }).catch(() => {}); onClose(); };
  const clock = useStudyClock(api, item, later);
  const askHelp = async (where: string) => { setHelpOpen(false); await api("item.event", { id: item.id, kind: "help", data: { where } }).catch(() => {}); setHelped(true); say("부모님께 알렸어. 기다리는 동안 할 수 있는 문제부터 해 보자"); };
  return (
    <ItemCtx.Provider value={{ id: item.id, plan: item.last_plan ?? null, say }}>
    <div>
      <div className="mb-4 flex items-center gap-3"><span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${(SUBJECT_TONE[item.subject] ?? { bg: "bg-slate-50" }).bg}`}>{SUBJECT_ICON[item.subject ?? item.kind] ?? "📌"}</span><div><h2 className="text-2xl font-extrabold">{item.title}</h2>{item.detail && <p className="text-lg text-slate-600">{item.detail}</p>}</div></div>
      {sc.ui}
      {clock}
      {grammar && <GrammarLesson itemId={item.id} api={api} say={say} onState={onGState} confirm={sc.ask} />}
      {kvocab && <KVocabSession itemId={item.id} api={api} say={say} onState={onGState} />}
      {society && <SocialLesson itemId={item.id} api={api} say={say} onState={onGState} confirm={sc.ask} />}
      {info && <InfoLesson itemId={item.id} api={api} say={say} onState={onGState} confirm={sc.ask} />}
      {!own && item.assignment_id && !a && <Loading />}
      {!own && a && <Assignment a={a} api={api} say={say} onMathDone={finishMath} reloadA={() => api("assignment.get", { id: item.assignment_id }).then(setA)} />}
      {!own && !item.assignment_id && <Card>공부할 교재와 범위는 위에 적혀 있어. 다 했으면 아래 버튼을 눌러.</Card>}
      <div className="sticky bottom-20 mt-6 lg:bottom-4 flex items-center gap-2 rounded-3xl bg-white/90 p-2 shadow-lg ring-1 ring-slate-100 backdrop-blur">{mathMode ? <p className="flex-1 px-3 text-base text-slate-500">{submitted ? "제출 완료! 부모님이 채점할 거야" : "모든 문제 사진을 올리고 제출하면 끝!"}</p> : submitted ? <Btn size="lg" className="flex-1" onClick={kvocab ? () => sc.ask(async () => onFinish()) : onFinish}>다 했어 ✓</Btn> : <p className="flex-1 px-3 text-base text-slate-500">{grammar ? "영작까지 내면 '다 했어' 버튼이 나와" : kvocab ? "문장 만들기까지 내면 '다 했어' 버튼이 나와" : society ? "서술형까지 내면 '다 했어' 버튼이 나와" : info ? "실습까지 내면 '다 했어' 버튼이 나와" : a ? "제출하면 '다 했어' 버튼이 나와" : ""}</p>}<Btn kind="sub" size="lg" onClick={() => setHelpOpen(true)}>{helped ? "🙋 다시 부르기" : "🙋 도움"}</Btn><Btn kind="sub" size="lg" onClick={later}>잠깐 멈춤</Btn></div>
      {helpOpen && <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:items-center" onClick={() => setHelpOpen(false)}>
        <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <h2 className="mb-1 text-2xl font-extrabold">🙋 어디서 막혔어?</h2>
          <p className="mb-3 text-slate-500">고르면 부모님께 알려 줄게. 막혔을 때 바로 도움을 요청하는 것도 혼자 해내는 방법이야.</p>
          <div className="grid gap-2">{["문제가 무슨 말인지 모르겠어", "어떻게 풀지 모르겠어", "사진 올리기나 앱이 이상해", "다른 거"].map((w) => <button key={w} onClick={() => askHelp(w)} className="min-h-14 rounded-2xl bg-slate-50 px-4 text-left text-lg font-semibold ring-1 ring-slate-200 hover:bg-indigo-50">{w}</button>)}</div>
          <Btn kind="sub" className="mt-3 w-full" onClick={() => setHelpOpen(false)}>괜찮아, 혼자 해 볼게</Btn>
        </div>
      </div>}
    </div>
    </ItemCtx.Provider>
  );
}

// 책에서 풀 문제 목록: "p.88 2·3 / p.89 6·7" → 쪽별 번호 칩
function PaperList({ material, pages }: Any) {
  const groups = String(pages).split("/").map((g) => g.trim()).filter(Boolean).map((g) => { const m = /^p\.(\S+)\s+(.+)$/.exec(g); return m ? { page: m[1], nums: m[2].split("·").map((x) => x.trim()) } : { page: "", nums: [g] }; });
  const total = groups.reduce((n, g) => n + g.nums.length, 0);
  return (
    <Card className="mb-3 bg-amber-50/60 ring-amber-200">
      <p className="text-lg font-bold">📖 책을 펴고 풀자{material ? ` · ${material.title}` : ""}</p>
      <p className="mb-3 text-slate-600">아래 {total}문제만 골라 풀면 돼. 공책이나 책에 풀고 사진을 찍어서 내자.</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{groups.map((g, i) => (
        <div key={i} className="rounded-2xl bg-white p-3 ring-1 ring-amber-100">
          <p className="mb-2 text-xl font-extrabold text-amber-700">{g.page ? `${g.page}쪽` : "문제"}</p>
          <div className="flex flex-wrap gap-2">{g.nums.map((n) => <span key={n} className="min-w-12 rounded-xl bg-amber-100 px-3 py-2 text-center text-lg font-bold text-amber-900">{/^\d+$/.test(n) ? `${n}번` : n}</span>)}</div>
        </div>
      ))}</div>
    </Card>
  );
}

// 사진 올리기: 카메라로 바로 찍기 또는 앨범에서 고르기
function PhotoPicker({ photos, setPhotos }: Any) {
  const [busy, setBusy] = useState(false);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try { const out: string[] = []; for (const f of [...files]) out.push(await shrinkPhoto(f)); setPhotos((p: string[]) => [...p, ...out]); } finally { setBusy(false); }
  }
  const btn = "flex min-h-16 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl text-lg font-bold";
  return (
    <div>
      <div className="flex gap-2">
        <label className={`${btn} bg-indigo-600 text-white shadow`}>📷 바로 찍기<input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
        <label className={`${btn} bg-slate-100 text-slate-700`}>🖼️ 앨범에서<input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
      </div>
      {busy && <p className="mt-2 text-slate-500">사진 준비 중…</p>}
      {photos.length > 0 && <p className="mt-3 font-semibold">{photos.length}장 · 더 찍어도 돼</p>}
      <div className="mt-2 flex flex-wrap gap-2">{photos.map((p: string, i: number) => <div key={i} className="relative"><img src={p} alt="" className="h-28 rounded-xl" /><button className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-black/70 text-white" onClick={() => setPhotos(photos.filter((_: string, j: number) => j !== i))}>×</button></div>)}</div>
    </div>
  );
}

function Assignment({ a: a0, api, say, reloadA, onMathDone }: Any) {
  const { assignment: as, questions, contents, results, material } = a0;
  const sc = useSelfCheck(api);
  const submitted = a0.attempts.length > 0;
  const [ans, setAns, clearAns] = useDraft<Record<string, Any>>(`asg:${as.id}`, {}); // 쓰던 답은 멈추거나 나가도 남는다
  const [photos, setPhotos] = useState<string[]>([]);
  const { busy, run } = useAsync();
  // 수학은 문제를 화면에서 보고, 노트에 식과 풀이를 써서 사진으로만 낸다(답 입력 없음)
  const photoMode = isPhotoWork(as, questions);
  const sci = as.subject === "science";
  // 과학 개념 확인은 문제 먼저 → 제출 뒤 카드, 서술형은 카드를 먼저 보여 준다(12/8 지향 결정).
  // 12/12~ 매일 개념 확인 5 + 서술형 2가 따로 나오므로 '서술형만 든 과제'를 카드 먼저로 본다(서버가 개념 확인을 낸 뒤에만 카드를 줌)
  const sciCardFirst = sci && questions.length > 0 && questions.every((q: Any) => q.data?.role === "essay");
  // 서술형 카드는 sched 함수에서 받는다(api 재배포 전에도 같은 규칙: 같은 단원 개념 확인을 낸 뒤 열림)
  const [sciCards, setSciCards] = useState<Any>(null);
  useEffect(() => {
    if (!sciCardFirst || submitted || (a0.concepts ?? []).length) return;
    api("sched.cards", { assignment_id: as.id }).then(setSciCards).catch(() => setSciCards({ concepts: [], check_done: false }));
  }, [sciCardFirst, submitted, as.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const aCards = sciCards?.concepts?.length && !(a0.concepts ?? []).length ? { ...a0, concepts: sciCards.concepts } : a0;
  // 과학 학습 자료(12/14~): 개념 확인 칸은 학습을 먼저 읽고 문제로, 서술형 칸은 학습을 접어서 위에 둔다
  const [sl, setSl] = useState<Any>(undefined);
  const [readNow, setReadNow] = useState(false);
  useEffect(() => {
    if (!sci) return;
    api("sched.lesson", { assignment_id: as.id }).then(setSl).catch(() => setSl({ lesson: null }));
  }, [sci, as.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lesson = sl?.lesson ?? null;
  // 학습 자료가 있는 날은 학습으로 개념을 먼저 익히므로 개념 카드를 쓰지 않는다(12/12 지향, 사회 60회차와 같게)
  const a = lesson ? { ...aCards, concepts: [] } : aCards;
  const sciWaitCheck = !lesson && sciCardFirst && !submitted && !(a.concepts ?? []).length && sciCards?.check_done === false;
  const pendingPhotos = submitted && !results.length;
  if (sci && sl === undefined) return <Card className="text-center text-slate-500">불러오는 중…</Card>;
  if (lesson && sl.role === "check" && !submitted && !sl.read && !readNow) {
    const nQ = questions.filter((q: Any) => q.data?.role !== "opener").length;
    return <SciLesson l={lesson} nQ={nQ} onDone={async (seconds) => { await api("sched.lesson_read", { assignment_id: as.id, lesson_id: lesson.id, seconds }).catch(() => {}); setReadNow(true); window.scrollTo({ top: 0 }); }} />;
  }
  const lessonFold = lesson ? <SciLessonFold l={lesson} open={sl.role === "essay" && !sl.read && !submitted} /> : null;
  if (photoMode && questions.length > 0) return <>{lessonFold}{sciWaitCheck && <Card className="mb-3 bg-sky-50 text-lg">💡 오늘 개념 확인 문제를 먼저 내면 개념 카드가 열려. 그다음 서술형을 풀면 더 쉬워!</Card>}{(sciCardFirst || (sci && submitted)) && (a.concepts ?? []).length > 0 && <details className="mb-3" open={!submitted}><summary className="cursor-pointer text-lg font-semibold text-indigo-700">📘 개념 카드 {submitted ? "다시 보기" : "먼저 읽기"}</summary><div className="mt-2"><ConceptCards cards={a.concepts} /></div></details>}<MathSolve a={a} api={api} say={say} reloadA={reloadA} onDone={onMathDone} /></>;
  return (
    <div>
      {sc.ui}
      {lessonFold}
      {photoMode && !submitted && questions.length > 0 && <Card className="mb-3 bg-indigo-50 text-lg">✏️ 노트에 문제 번호를 쓰고, <b>식과 풀이 과정</b>을 모두 적어. 다 풀면 맨 아래에서 사진을 찍어서 내자.</Card>}
      {as.mode === "paper" && as.pages ? <PaperList material={material} pages={as.pages} /> : material && <p className="mb-2 text-slate-600">교재: {material.title} {as.pages && `· ${as.pages}`}</p>}
      {as.instructions && <Card className="mb-3 whitespace-pre-wrap">{as.instructions}</Card>}
      {a.opener && <Card className="mb-3 bg-violet-50 ring-violet-200"><p className="font-semibold text-violet-800">💭 첫날 질문: {a.opener.prompt}</p><p className="mt-1 whitespace-pre-wrap text-lg">내 생각: {String(a.opener.answer)}</p><p className="mt-1 text-slate-600">오늘 문제를 풀고 나서 지금은 어떻게 생각하는지 떠올려 봐.</p></Card>}
      {sciCardFirst && !submitted && (a.concepts ?? []).length > 0 && <ConceptCards cards={a.concepts} lead="개념 확인 때 본 카드야. 다시 떠올리고 서술형을 풀자." />}
      {sciWaitCheck && <Card className="mb-3 bg-sky-50 text-lg">💡 오늘 개념 확인 문제를 먼저 내면 개념 카드가 열려. 그다음 서술형을 풀면 더 쉬워!</Card>}
      {sci && !sciCardFirst && !submitted && <Card className="mb-3 bg-sky-50 text-lg">{lesson ? "💪 방금 읽은 학습을 떠올리며 풀어 보자. 헷갈리면 위 '오늘 학습 다시 보기'를 열어 봐." : "💪 먼저 아는 만큼 풀어 보자. 다 내면 개념 카드가 열려."}</Card>}
      {submitted && (a.concepts ?? []).length > 0 && (!sci || !sciCardFirst) && <ConceptCards cards={a.concepts} lead="다 풀었으니 이제 개념 카드를 읽어 봐. 틀린 문제는 읽고 나서 오답 탭에서 다시 풀자." />}
      {submitted && sciCardFirst && (a.concepts ?? []).length > 0 && <details className="mb-3"><summary className="cursor-pointer text-lg font-semibold text-indigo-700">📘 개념 카드 다시 보기</summary><div className="mt-2"><ConceptCards cards={a.concepts} /></div></details>}
      {submitted && sci && <Card className="mb-3 bg-sky-50 text-lg">📘 {results.some((x: Any) => x.pending) || !results.length ? "부모님이 채점하면 " : ""}틀린 문제는 {lesson ? "오늘 학습과 개념 카드" : "개념 카드와 KJSO 학습지"}에서 그 부분을 찾아 읽고 오답 탭에서 다시 풀자.</Card>}
      {contents.map((c: Any) => <Card key={c.id} className="mb-3"><h3 className="mb-1 text-lg font-bold">{c.title}</h3><div className="whitespace-pre-wrap text-lg leading-relaxed">{c.body}</div>{c.source_ref && <p className="mt-1 text-sm text-slate-500">{c.source_ref}</p>}</Card>)}
      {as.mode === "online" && <div className="mb-3 grid items-start gap-3 lg:grid-cols-2">{questions.map((q: Any, idx0: number) => {
        const r = results.find((x: Any) => x.question_id === q.id);
        // '질문 먼저'는 문제 수에 세지 않는다(번호 없이 💭)
        const isOpener = q.data?.role === "opener";
        const idx = idx0 - questions.slice(0, idx0).filter((x: Any) => x.data?.role === "opener").length;
        return (
          <Card key={q.id}>
            <KpsoTag q={q} />
            {q.data?.role === "opener" && <p className="mb-1 font-bold text-violet-700">💭 질문 먼저 · 정답은 없어, 지금 내 생각을 써 봐</p>}
            <p className="mb-3 whitespace-pre-wrap text-lg font-semibold leading-relaxed"><span className={`mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-base text-white ${isOpener ? "bg-violet-500" : "bg-indigo-600"}`}>{isOpener ? "💭" : idx + 1}</span>{q.image_url ? "" : <Rich text={q.prompt} />}</p>
            {q.image_url && <QImage url={q.image_url} />}
            {q.subject === "writing" && q.data?.word && <div className="mb-2"><SayWord word={q.data.word} /></div>}
            {q.data?.text && <p className={`mb-2 whitespace-pre-wrap rounded-lg p-3 ${q.subject === "writing" ? "bg-teal-50 text-xl leading-relaxed ring-1 ring-teal-200" : "bg-slate-50"}`}>{q.data.text}</p>}
            {q.data?.table && <table className="mb-2 w-full border text-center"><tbody>{q.data.table.map((row: string[], ri: number) => <tr key={ri} className={ri === 0 ? "bg-slate-50 font-semibold" : ""}>{row.map((c, ci) => <td key={ci} className="border p-1">{c}</td>)}</tr>)}</tbody></table>}
            {photoMode ? <QView q={q} /> : <QInput q={q} v={ans[q.id]} set={(v: Any) => setAns({ ...ans, [q.id]: v })} locked={submitted} />}
            {submitted && r && q.data?.role !== "opener" && <p className="mt-2 text-lg">{r.pending ? "⏳ 부모님이 확인하는 중" : r.correct ? "⭕ 맞았어" : "❌ 다시 살펴보자 (오답 탭)"}</p>}
            <button className="mt-1 text-sm text-slate-400 underline" onClick={async () => { await api("question.flag", { question_id: q.id }); say("부모님께 알렸어"); }}>문제가 이상해</button>
          </Card>
        );
      })}</div>}
      {as.mode === "online" && !questions.length && <Card className="mb-3 text-center text-slate-500">문제를 준비하고 있어. 조금만 기다려 줘!</Card>}
      {!photoMode && as.mode === "online" && !submitted && questions.length > 0 && <Btn disabled={busy} onClick={() => sc.ask(() => run(async () => { const r = await api("assignment.submit_online", { assignment_id: as.id, answers: questions.map((q: Any) => ({ question_id: q.id, answer: ans[q.id] ?? null })) }); clearAns(); const n = (r.results ?? []).filter((x: Any) => x.correct !== null || x.pending).length || r.total; const p = (r.results ?? []).filter((x: Any) => x.pending).length; say(p ? `${n}문제 중 ${r.correct}개 맞았어. ${p}문제는 부모님이 확인해 줄 거야` : `${n}문제 중 ${r.correct}개 맞았어`); reloadA(); }).then(() => {}))}>제출하기</Btn>}
      {(as.mode === "paper" || (photoMode && questions.length > 0)) && (
        <Card>
          <p className="mb-2 text-lg font-semibold">{!submitted ? (photoMode ? "식과 풀이를 쓴 노트를 사진으로 찍자" : "종이에 푼 풀이를 사진으로 찍자") : pendingPhotos ? "사진을 냈어. 부모님이 채점할 거야." : "채점이 끝났어."}</p>
          {(!submitted || pendingPhotos) && <>
            {pendingPhotos && <p className="mb-2 text-slate-600">빠뜨린 쪽이 있으면 더 찍어서 보낼 수 있어.</p>}
            <PhotoPicker photos={photos} setPhotos={setPhotos} />
            <div className="mt-3"><Btn disabled={!photos.length || busy} onClick={() => { const go = () => run(async () => { await api("assignment.submit_paper", { assignment_id: as.id, photos }); setPhotos([]); say("사진을 냈어"); reloadA(); }).then(() => {}); if (pendingPhotos) go(); else sc.ask(go); }}>{pendingPhotos ? "사진 더 보내기" : "풀이 사진 제출"}</Btn></div>
          </>}
        </Card>
      )}
    </div>
  );
}

// 수학: 한 번에 한 문제씩 보고, 문제마다 풀이 사진을 바로 올린다. 모든 문제에 사진이 있으면 제출
function MathSolve({ a, api, say, reloadA, onDone }: Any) {
  const { questions, results } = a;
  const att = a.attempts[a.attempts.length - 1];
  const submitted = !!att && att.status !== "in_progress";
  const graded = att?.status === "graded";
  const [idx, setIdx] = useState(0);
  const [photos, setPhotos] = useState<Any[]>(a.photos ?? []);
  const [busy, setBusy] = useState(false);
  const isMath = a.assignment.subject === "math";
  // 문제별 확인(조건·검산): 제출 전까지 이 기기에 저장해 두고, 제출할 때 검토 기록에 함께 남긴다
  const ckKey = `mathcheck:${a.assignment.id}`;
  const [qc, setQc] = useState<Record<string, string[]>>(() => { try { return typeof window === "undefined" ? {} : JSON.parse(localStorage.getItem(ckKey) ?? "{}"); } catch { return {}; } });
  const toggleCk = (qid: string, k: string) => { const cur = qc[qid] ?? []; const next = { ...qc, [qid]: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k] }; setQc(next); try { localStorage.setItem(ckKey, JSON.stringify(next)); } catch {} };
  const ckDone = (id: string) => !isMath || MATH_QCHECK.every(([k]) => (qc[id] ?? []).includes(k));
  const sc = useSelfCheck(api, isMath ? MATH_FINAL_CHECKS : CHECKS, undefined, undefined, isMath ? () => ({ per_q: qc, qcheck_all: questions.every((x: Any) => ckDone(x.id)) }) : undefined);
  const q = questions[Math.min(idx, questions.length - 1)];
  const mine = photos.filter((p: Any) => p.question_id === q.id);
  const done = (id: string) => photos.some((p: Any) => p.question_id === id);
  const missing = questions.map((x: Any, i: number) => (done(x.id) ? null : i + 1)).filter(Boolean);
  const unchecked = questions.map((x: Any, i: number) => (ckDone(x.id) ? null : i + 1)).filter(Boolean);
  const r = results.find((x: Any) => x.question_id === q.id);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const list: string[] = [];
      for (const f of [...files].slice(0, 4)) list.push(await shrinkPhoto(f));
      const out = await api("assignment.photo_add", { assignment_id: a.assignment.id, question_id: q.id, photos: list });
      setPhotos(out.photos);
      say(`${idx + 1}번 사진을 올렸어`);
    } catch (e: Any) { say(e?.message ?? "사진을 못 올렸어"); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true);
    try { const out = await api("assignment.photo_remove", { photo_id: id }); setPhotos(out.photos); } catch (e: Any) { say(e?.message ?? "못 지웠어"); } finally { setBusy(false); }
  }
  async function submit() {
    setBusy(true);
    try { await api("assignment.photos_submit", { assignment_id: a.assignment.id }); try { localStorage.removeItem(ckKey); } catch {} say("제출했어! 부모님이 채점할 거야"); if (onDone) await onDone(); else reloadA(); } catch (e: Any) { say(e?.message ?? "제출하지 못했어"); } finally { setBusy(false); }
  }
  const btn = "flex min-h-16 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl text-lg font-bold";
  const go = (n: number) => { setIdx(Math.max(0, Math.min(questions.length - 1, n))); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div>
      {sc.ui}
      {!submitted && (a.assignment.subject === "science"
        ? <Card className="mb-3 bg-indigo-50 text-lg">✏️ 연습장에 <b>문제 번호</b>를 쓰고 <b>내 답과 왜 그렇게 생각했는지</b>를 한 번에 이어서 써. 그림·표·그래프가 필요하면 연습장에 그려. 한 문제를 쓰면 사진으로 찍어 올려.</Card>
        : <Card className="mb-3 bg-indigo-50 text-lg">✏️ 노트에 <b>문제 번호</b>를 쓰고 <b>식과 풀이 과정</b>을 적어. 답을 쓰기 전에 <b>조건 다시 읽기</b>와 <b>검산</b>을 하고, 풀이를 사진으로 찍어 올려.</Card>)}
      {submitted && !graded && <Card className="mb-3 bg-amber-50 text-lg">⏳ 제출했어. 부모님이 채점할 거야. 빠뜨린 사진은 더 올릴 수 있어.</Card>}
      {graded && <Card className="mb-3 bg-emerald-50 text-lg">채점이 끝났어. 틀린 문제는 오답 탭에서 다시 풀자.</Card>}
      <div className="mb-3 flex flex-wrap gap-2">{questions.map((x: Any, i: number) => {
        const rr = results.find((y: Any) => y.question_id === x.id);
        const ready = done(x.id) && (submitted || ckDone(x.id));
        const mark = rr && !rr.pending ? (rr.correct ? "⭕" : "❌") : ready ? "✓" : done(x.id) ? "…" : "";
        return <button key={x.id} onClick={() => go(i)} className={`h-12 min-w-12 rounded-2xl px-2 text-lg font-bold ring-2 ${i === idx ? "bg-indigo-600 text-white ring-indigo-600" : ready ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-white text-slate-600 ring-slate-200"}`}>{i + 1}{mark && <span className="ml-0.5 text-sm">{mark}</span>}</button>;
      })}</div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <KpsoTag q={q} />
          {/* 수학 대표 학습(12/21~): 교재 개념 설명을 먼저 보고 대표문제를 푼다 */}
          {q.data?.concept_image && <div className="mb-4 rounded-2xl bg-sky-50 p-3 ring-1 ring-sky-100"><p className="mb-2 text-lg font-bold text-sky-800">📘 먼저 개념 보기</p><QImage url={q.data.concept_image} />{q.data?.concept_note && <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed text-slate-700">{q.data.concept_note}</p>}</div>}
          <p className="mb-3 whitespace-pre-wrap text-lg font-semibold leading-relaxed"><span className="mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-lg text-white">{idx + 1}</span>{q.image_url ? <span className="text-slate-500">/ {questions.length}문제</span> : <Rich text={q.prompt} />}</p>
          {q.image_url && <QImage url={q.image_url} />}
          {q.data?.essay && a.assignment.subject === "math" && <p className="mb-2 rounded-lg bg-amber-50 p-3 text-lg">✍️ 서술형이야. 풀이 끝에 <b>어떤 조건 때문에 이 식이 나왔는지</b> 한 줄 덧붙여 써.</p>}
          {q.data?.text && <p className="mb-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3">{q.data.text}</p>}
          {q.data?.table && <table className="mb-2 w-full border text-center text-lg"><tbody>{q.data.table.map((row: string[], ri: number) => <tr key={ri} className={ri === 0 ? "bg-slate-50 font-semibold" : ""}>{row.map((c, ci) => <td key={ci} className="border p-1.5">{c}</td>)}</tr>)}</tbody></table>}
          <QView q={q} />
          {r && <p className="mt-3 text-lg">{r.pending ? "⏳ 부모님이 확인하는 중" : r.correct ? "⭕ 맞았어" : "❌ 다시 살펴보자 (오답 탭)"}</p>}
          <button className="mt-2 text-sm text-slate-400 underline" onClick={async () => { await api("question.flag", { question_id: q.id }); say("부모님께 알렸어"); }}>문제가 이상해</button>
        </Card>
        <div className="grid gap-3 lg:sticky lg:top-4">
          <Card>
            <p className="mb-2 text-lg font-semibold">{idx + 1}번 풀이 사진 {mine.length > 0 && <span className="text-emerald-600">✓ {mine.length}장</span>}</p>
            {!graded && <div className="flex gap-2">
              <label className={`${btn} bg-indigo-600 text-white shadow ${busy ? "opacity-50" : ""}`}>📷 바로 찍기<input type="file" accept="image/*" capture="environment" className="hidden" disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
              <label className={`${btn} bg-slate-100 text-slate-700 ${busy ? "opacity-50" : ""}`}>🖼️ 앨범에서<input type="file" accept="image/*" multiple className="hidden" disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
            </div>}
            {busy && <p className="mt-2 text-slate-500">사진 올리는 중…</p>}
            <div className="mt-3 flex flex-wrap gap-2">{mine.map((p: Any) => <div key={p.id} className="relative">{p.url && <a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="" className="h-28 rounded-xl" /></a>}{!graded && <button className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-black/70 text-white" disabled={busy} onClick={() => remove(p.id)}>×</button>}</div>)}</div>
          </Card>
          {isMath && !submitted && <Card className={ckDone(q.id) ? "bg-emerald-50 ring-emerald-200" : "bg-amber-50 ring-amber-200"}>
            <p className="mb-2 text-lg font-semibold">{idx + 1}번, 답 쓰기 전에 확인했어?</p>
            <div className="grid gap-2">{MATH_QCHECK.map(([k, l, h]) => { const on = (qc[q.id] ?? []).includes(k); return (
              <button key={k} onClick={() => toggleCk(q.id, k)} className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 text-left ring-1 ${on ? "bg-emerald-100 ring-emerald-400" : "bg-white ring-slate-200"}`}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${on ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{on ? "✓" : ""}</span>
                <span><b className="text-lg">{l}</b><br /><span className="text-sm text-slate-500">{h}</span></span>
              </button>); })}</div>
          </Card>}
          <div className="flex gap-2">
            <Btn kind="sub" size="lg" className="flex-1" disabled={idx === 0} onClick={() => go(idx - 1)}>◀ 이전</Btn>
            <Btn size="lg" className="flex-1" disabled={idx === questions.length - 1} onClick={() => go(idx + 1)}>다음 ▶</Btn>
          </div>
          {!submitted && <Card>
            {missing.length > 0 && <p className="mb-2 text-slate-600">사진이 없는 문제: {missing.join(", ")}번</p>}
            {unchecked.length > 0 && <p className="mb-2 text-amber-700">조건·검산 확인을 안 누른 문제: {unchecked.join(", ")}번</p>}
            {!missing.length && !unchecked.length && <p className="mb-2 font-semibold text-emerald-700">{isMath ? "모든 문제에 사진도 올리고 확인도 했어!" : "모든 문제에 사진을 올렸어!"}</p>}
            <Btn size="lg" className="w-full" disabled={busy || missing.length > 0 || unchecked.length > 0} onClick={() => sc.ask(submit)}>다 풀었어, 제출하기</Btn>
          </Card>}
        </div>
      </div>
    </div>
  );
}

// 연습장 사진으로 내는 과제: 수학 전부, 과학은 문제마다 answer_mode가 photo인 묶음(12/8 지향 결정)
function isPhotoWork(as: Any, questions: Any[]) {
  if (as?.mode !== "online" || !questions?.length) return false;
  return as.subject === "math" || questions.every((q: Any) => q.data?.answer_mode === "photo");
}

// KPSO 문제 표시: 개념 확인 / 서술형 유형·사고 유형 칩 (힌트는 없음)
function KpsoTag({ q }: Any) {
  const k = q?.data?.kpso;
  if (!k || q.data?.role === "opener") return null;
  return <div className="mb-2 flex flex-wrap gap-1.5">{q.data?.role === "check" ? <Pill tone="slate">개념 확인</Pill> : <>{k.type && <Pill tone="indigo">유형 {k.type}</Pill>}{k.think && <Pill tone="green">{k.think}</Pill>}</>}</div>;
}

// 수학처럼 노트에 푸는 문제: 보기만 보여 주고 고르지는 않는다
// ---------- 기초연산 ----------
function Arith({ item, api, onClose }: Any) {
  const [s, setS] = useState<Any>(null);
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [fb, setFb] = useState<string | null>(null);
  const [t0] = useState(Date.now());
  const [res, setRes] = useState<Any>(null);
  const clock = useStudyClock(api, item, () => onClose(false));
  useEffect(() => { api("arith.start").then((x: Any) => { setS(x); const done = new Set(x.answers.filter((a: Any) => a.correct).map((a: Any) => a.i)); let k = 0; while (done.has(k)) k++; setI(k); }); }, [api]);
  if (!s) return <Loading />;
  if (res) return <Card className="mx-auto max-w-md py-10 text-center"><p className="text-6xl">🎉</p><h2 className="mt-3 text-3xl font-extrabold">연습 끝!</h2><p className="my-3 text-xl text-slate-600">{res.total}문제 중 <b className="text-indigo-600">{res.correct}개</b> 맞혔고,<br />한 번에 맞힌 건 <b className="text-indigo-600">{res.first_try_correct}개</b>야.</p><Btn size="lg" onClick={() => onClose(true)}>오늘 화면으로</Btn></Card>;
  async function submit() {
    const r = await api("arith.answer", { session_id: s.id, index: i, answer: val });
    if (r.correct) {
      setFb("⭕"); setVal("");
      setTimeout(async () => {
        setFb(null);
        if (i + 1 >= s.total) setRes(await api("arith.finish", { session_id: s.id, seconds: Math.round((Date.now() - t0) / 1000) }));
        else setI(i + 1);
      }, 500);
    } else setFb("다시 한 번 계산해 봐");
  }
  // 태블릿에서 키보드가 화면을 가리지 않게 숫자판을 직접 보여 준다(키보드 입력도 됨)
  const press = (k: string) => {
    if (k === "⌫") return setVal((v) => v.slice(0, -1));
    if (k === "±") return setVal((v) => (v.startsWith("-") ? v.slice(1) : "-" + v));
    setVal((v) => (v.replace("-", "").length >= 8 ? v : v + k));
  };
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "⌫"];
  return (
    <div className="mx-auto max-w-md text-center lg:max-w-5xl">
      {clock}
      <div className="mb-2 flex items-center justify-between"><Btn kind="ghost" size="sm" onClick={() => onClose(false)}>← 나중에 이어서</Btn><Pill tone="indigo">{i + 1} / {s.total}</Pill></div>
      <Progress value={i} max={s.total} />
      <div className="lg:mt-4 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-6">
      <Card className="mt-4 flex flex-col justify-center py-8 lg:mt-0">
        <p className="text-5xl font-extrabold tracking-wide text-slate-900">{s.problems[i]} =</p>
        <input inputMode="none" className="mx-auto mt-5 block h-16 w-56 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 text-center text-4xl font-bold text-indigo-700 outline-none focus:border-indigo-500" value={val} onChange={(e) => setVal(e.target.value.replace(/[^0-9-]/g, ""))} onKeyDown={(e) => e.key === "Enter" && val && submit()} placeholder="?" />
        <p className={`mt-3 h-8 text-2xl font-bold ${fb === "⭕" ? "text-emerald-600" : "text-rose-500"}`}>{fb}</p>
      </Card>
      <div>
      <div className="mt-4 grid grid-cols-3 gap-2 lg:mt-0">
        {keys.map((k) => <button key={k} onClick={() => press(k)} className={`h-16 rounded-2xl text-3xl font-bold shadow-sm lg:h-20 ring-1 ring-slate-200 active:scale-95 ${k === "±" || k === "⌫" ? "bg-slate-100 text-slate-600" : "bg-white text-slate-800"}`}>{k === "±" ? "＋/－" : k}</button>)}
      </div>
      <Btn size="lg" className="mt-3 w-full" disabled={!val || val === "-"} onClick={submit}>확인</Btn>
      </div>
      </div>
    </div>
  );
}

// ---------- 오답 ----------
function Wrong({ api, say, reload }: Any) {
  const [list, setList] = useState<Any[] | null>(null);
  // 채점 기다리는 제출이 있는 오답(누적 복습은 내도 상태가 그대로라 따로 받아서 '확인하는 중'으로 옮긴다)
  const [cap, setCap] = useState<{ max: number; used: string[]; on?: boolean }>({ max: 5, used: [] });
  // 오답마다 지금까지 낸 답(처음·다시 낸 답, 12/19 지향: 바로 전에 어떻게 냈는지 보이게)
  const [tries, setTries] = useState<Any[] | null>(null);
  const [wt, setWt] = useState("retry");
  const [picked, setPicked] = useState(false);
  const [counts, setCounts] = useState<{ polish?: number; praise?: number }>({});
  const setPolishN = useCallback((n: number) => setCounts((c) => ({ ...c, polish: n })), []);
  const setPraiseN = useCallback((n: number) => setCounts((c) => ({ ...c, praise: n })), []);
  const load = useCallback(() => Promise.all([api("wrong.list"), api("wrongq.pending").catch(() => []), api("wrongq.today").catch(() => null), api("wrongq.tries").catch(() => null)]).then(([ws, pend, today, tr]: Any[]) => {
    if (today) setCap(today);
    setTries(tr);
    setList(ws.map((w: Any) => ({ ...w, review_pending: w.review_pending || (w.status === "reviewing" && pend.includes(w.id)) })));
  }), [api]);
  useEffect(() => { load(); }, [load]);
  // 12/18: 태블릿에서 오래 켜 둔 화면은 이미 낸 문제가 그대로 남아 '제출'이 안 되는 것처럼 보였다 → 화면으로 돌아오면 목록을 새로 받는다
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [load]);
  if (!list) return <Loading />;
  const todoAll0 = list.filter((w) => !w.review_pending && (["wrong_confirmed", "retry_waiting", "remedial_needed", "reviewing"].includes(w.status) || w.reviewDue));
  // 12/13 지향: 누적 복습(맞힌 뒤 다시 보는 문제)은 하루 cap.max(기본 5)개까지. 처음 틀려서 맞을 때까지 푸는 오답은 제한 없음.
  // 오늘 이미 시작한 복습은 계속 보여 주고, 남은 자리만큼 복습 날짜가 빠른 것부터 고른다.
  const isReview = (w: Any) => w.status === "reviewing" || w.reviewDue;
  // 12/14 지향: 누적 복습(맞힌 뒤 다시 보는 문제)을 쉬는 중(cap.on false)이면 복습 카드는 빼고, 처음 틀린 문제만 낸다
  const todoAll = cap.on === false ? todoAll0.filter((w) => !isReview(w)) : todoAll0;
  const reviews = todoAll.filter(isReview).sort((a, b) => String(a.next_review_date ?? "").localeCompare(String(b.next_review_date ?? "")));
  let room = Math.max(0, cap.max - cap.used.length);
  const reviewToday = reviews.filter((w) => cap.used.includes(w.id) || (room > 0 && room-- > 0));
  const later = reviews.length - reviewToday.length;
  const todo = [...todoAll.filter((w) => !isReview(w)), ...reviewToday];
  const waiting = list.filter((w) => w.status === "retry_submitted" || w.review_pending);
  // 다시 풀 문제가 없으면 처음 한 번은 채우기·피드백 탭 중 할 게 있는 쪽을 먼저 보여 준다
  if (!picked && !todo.length && wt === "retry" && (counts.polish || counts.praise)) { setPicked(true); setWt(counts.polish ? "polish" : "praise"); }
  return (
    <>
      <h1 className="text-3xl font-extrabold">🔁 틀린 문제 다시 보기</h1>
      <p className="mb-4 mt-1 text-slate-500">틀려도 괜찮아. 왜 틀렸는지 알고 고치면 실력이 쑥 커져.</p>
      {/* 12/19 지향: 다시 풀 문제 · 맞았지만 더 채우기 · 맞은 문제 피드백을 탭으로 나눠 따로 본다 */}
      <Segmented items={[["retry", `🔁 다시 풀 문제 ${todo.length}`], ["polish", `✍️ 조금 더 채우기 ${counts.polish ?? ""}`.trim()], ["praise", `💬 피드백 확인 ${counts.praise ?? ""}`.trim()]]} active={wt} onChange={(k) => { setWt(k); setPicked(true); }} />
      <div className={wt === "polish" ? "" : "hidden"}><Polish api={api} say={say} onCount={setPolishN} /></div>
      <div className={wt === "praise" ? "" : "hidden"}><Praise api={api} onCount={setPraiseN} /></div>
      {wt === "retry" && <>
        {!todo.length && !waiting.length && !later && <Empty icon="🎉">지금 다시 풀 문제가 없어.</Empty>}
        <OneByOne items={todo} label="다시 풀 문제" render={(w: Any) => <WrongCard key={w.id} w={w} tries={tries ? tries.filter((t: Any) => t.wrong_id === w.id) : null} api={api} say={say} reload={() => { load(); reload(); }} />} />
        {later > 0 && <Card className="mb-3 bg-slate-50 text-slate-600">📅 복습은 하루 {cap.max}개까지만 하자. 남은 복습 {later}개는 내일부터 이어서 나와.</Card>}
        {waiting.length > 0 && <><H>부모님이 확인하는 중</H>{waiting.map((w) => <Card key={w.id} className="mb-2"><Rich text={w.question?.prompt ?? "문제"} /> <Pill tone="amber">확인 중</Pill></Card>)}</>}
      </>}
    </>
  );
}

// 12/19 지향: 오답이 두 개씩 나란히 나오면 정신없다 → 한 화면에 한 문제씩, 앞/다음으로 넘긴다.
// 다 풀어서 목록이 줄면 같은 자리(다음 문제)를 보여 준다.
function OneByOne({ items, render, label }: { items: Any[]; render: (x: Any) => ReactNode; label: string }) {
  const [i0, setI] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  if (!items.length) return null;
  const i = Math.min(i0, items.length - 1);
  const go = (n: number) => { setI(n); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const nav = items.length > 1 && (
    <div className="mb-3 flex items-center gap-2">
      <Btn kind="sub" disabled={i === 0} onClick={() => go(i - 1)}>◀ 앞</Btn>
      <p className="flex-1 text-center text-lg font-bold text-slate-600">{label} {i + 1} / {items.length}</p>
      <Btn kind="sub" disabled={i === items.length - 1} onClick={() => go(i + 1)}>다음 ▶</Btn>
    </div>
  );
  return <div ref={top} className="mx-auto max-w-3xl scroll-mt-4">{nav}{render(items[i])}</div>;
}

// 개념 카드: 사회와 과학 첫날은 문제를 낸 뒤에, 과학 둘째 날(서술형)은 처음부터 서버가 보내 준다
// ■ 줄마다 색이 다른 작은 카드로 나누고, "말: 뜻" 줄은 앞말을 굵게, → 는 눈에 띄게 보여 준다
const CARD_TONES = [
  { box: "bg-sky-50 ring-sky-200", head: "bg-sky-500", dot: "text-sky-500" },
  { box: "bg-amber-50 ring-amber-200", head: "bg-amber-500", dot: "text-amber-500" },
  { box: "bg-emerald-50 ring-emerald-200", head: "bg-emerald-500", dot: "text-emerald-500" },
  { box: "bg-violet-50 ring-violet-200", head: "bg-violet-500", dot: "text-violet-500" },
  { box: "bg-rose-50 ring-rose-200", head: "bg-rose-500", dot: "text-rose-500" },
];
function CardLine({ text, dot }: { text: string; dot: string }) {
  const t = text.replace(/^[·•\-]\s*/, "");
  const m = /^([^:：]{1,14})[:：]\s*(.+)$/.exec(t);
  const withArrow = (x: string) => x.split(/(→)/).map((p, i) => p === "→" ? <b key={i} className="mx-1 text-indigo-600">→</b> : <span key={i}>{p}</span>);
  return <li className="flex gap-2 leading-relaxed"><span className={`mt-0.5 text-xl leading-none ${dot}`}>●</span><span className="flex-1">{m ? <><b className="text-slate-900">{m[1]}</b><span className="text-slate-400"> : </span>{withArrow(m[2])}</> : withArrow(t)}</span></li>;
}
function ConceptCards({ cards, lead }: { cards: Any[]; lead?: string }) {
  return (
    <div className="mb-3">
      {lead && <p className="mb-2 text-lg font-semibold text-indigo-700">{lead}</p>}
      {cards.map((c: Any) => {
        const lines = String(c.body ?? "").split("\n");
        const sheet = lines.find((l) => l.startsWith("📄"));
        const parts: { h: string; lines: string[] }[] = [];
        for (const l of lines) {
          if (l.startsWith("📄") || !l.trim()) continue;
          if (l.trim().startsWith("■")) parts.push({ h: l.trim().replace(/^■\s*/, ""), lines: [] });
          else { if (!parts.length) parts.push({ h: "", lines: [] }); parts[parts.length - 1].lines.push(l.trim()); }
        }
        return (
          <div key={c.id} className="mb-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-indigo-100">
            <div className="mb-3 flex flex-wrap items-center gap-2"><h3 className="flex-1 text-2xl font-extrabold text-indigo-900">📘 {c.title}</h3>{sheet && <span className="rounded-full bg-indigo-100 px-3 py-1 text-base font-semibold text-indigo-700">{sheet}</span>}</div>
            <div className="grid gap-3 lg:grid-cols-2">
              {parts.map((p, k) => {
                const tone = CARD_TONES[k % CARD_TONES.length];
                return (
                  <section key={k} className={`rounded-2xl p-3 ring-1 ${tone.box}`}>
                    {p.h && <p className="mb-2 flex items-center gap-2 text-lg font-extrabold text-slate-800"><span className={`grid h-7 w-7 place-items-center rounded-full text-base text-white ${tone.head}`}>{k + 1}</span>{p.h}</p>}
                    <ul className="space-y-1.5 text-lg text-slate-700">{p.lines.map((l, i) => <CardLine key={i} text={l} dot={tone.dot} />)}</ul>
                  </section>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 답 대신 스스로 찾아보게 하는 안내
function LookUp({ g }: Any) {
  const topic = g?.concept ?? g?.unit;
  return (
    <div className="rounded-xl bg-sky-50 p-3 text-lg">
      {topic ? <p>🔎 <b>{topic}</b> 개념을 찾아보자.</p> : <p>🔎 이 문제에 쓰인 개념이 무엇인지 먼저 생각해 보자.</p>}
      <ol className="mt-2 list-decimal space-y-1 pl-6 text-slate-700">
        <li>문제를 소리 내어 천천히 다시 읽고, 주어진 조건에 밑줄을 쳐.</li>
        <li>책에서 이 개념의 설명과 비슷한 예제를 스스로 찾아 읽어.</li>
        <li>예제와 내 풀이에서 어디가 다른지 찾아보고 다시 풀어.</li>
      </ol>
    </div>
  );
}

// 아이가 낸 답을 읽을 수 있는 글로(보기 번호 → ① 보기 글, 짝 맞추기 → 낱말 → 고른 것)
function childAns(q: Any, a: Any, mode?: string): string {
  if (a == null || a === "") return mode === "paper" ? "" : "(빈칸)";
  const ch: string[] = q?.choices?.options ?? q?.choices ?? [];
  const pick = (i: number) => q?.data?.form === "ox" ? (i === 0 ? "O" : "X") : `${"①②③④⑤⑥⑦⑧"[i] ?? i + 1} ${ch[i] ?? ""}`.trim();
  if (typeof a === "number") return pick(a);
  if (Array.isArray(a)) return a.every((x) => typeof x === "number") ? a.map(pick).join(", ") : a.map((x) => String(x ?? "")).join(" / ");
  if (typeof a === "object") return Object.entries(a).map(([k, v]) => `${k} → ${v}`).join(" · ");
  return String(a);
}
const TRY_KIND: Record<string, string> = { first: "처음 낸 답", retry: "다시 낸 답", remedial: "보충 문제에 낸 답", review: "복습 때 낸 답" };
const whenText = (at: string) => new Date(at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });

// 수학 오답(12/19 지향): 대표 문제는 그 개념 그림, 마스터 문제는 관련 대표 개념 그림(data.concepts)을 접어서 다시 본다
function MathConceptFold({ q }: Any) {
  const cs: { label?: string; src: string }[] = Array.isArray(q?.data?.concepts) && q.data.concepts.length ? q.data.concepts : q?.data?.concept_image ? [{ src: q.data.concept_image }] : [];
  if (!cs.length) return null;
  return (
    <details className="mt-3 rounded-2xl bg-sky-50 ring-1 ring-sky-200">
      <summary className="flex min-h-14 cursor-pointer items-center px-4 text-lg font-bold text-sky-800">📘 개념 다시 보기{cs.length > 1 ? ` (${cs.length}개)` : ""}</summary>
      <div className="min-w-0 space-y-3 overflow-hidden rounded-b-2xl bg-white p-4">
        {cs.map((c, i) => <div key={i}>{c.label && <p className="mb-1 text-lg font-bold text-sky-900">{c.label}</p>}<QImage url={c.src} /></div>)}
        <p className="text-base text-slate-600">개념을 읽고, 내 풀이에서 어디가 달랐는지 찾아본 다음 다시 풀어 봐.</p>
      </div>
    </details>
  );
}

// 바로 전에 낸 답을 크게, 그 전 답들은 접어서
function PastTries({ tries, w }: Any) {
  const qOf = (t: Any) => t.question_id === w.question?.id ? w.question : t.question_id === w.retry_question?.id ? w.retry_question : null;
  const one = (t: Any, big: boolean) => {
    const txt = childAns(qOf(t), t.answer, t.mode);
    const mark = t.pending ? <Pill tone="amber">확인 중</Pill> : t.correct ? <Pill tone="green">⭕ 맞음</Pill> : t.correct === false ? <Pill tone="rose">❌ 틀림</Pill> : null;
    return (
      <div className={big ? "" : "border-t border-slate-200 pt-2"}>
        <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500"><span>{TRY_KIND[t.kind] ?? "낸 답"} · {whenText(t.at)}</span>{mark}</p>
        {txt && <p className={`mt-1 whitespace-pre-wrap break-words ${big ? "text-xl font-semibold" : "text-lg"}`} lang={/^[\x00-\x7F]+$/.test(txt) ? "en" : undefined}>{txt}</p>}
        {(t.photos ?? []).length > 0 && <div className="mt-2 flex flex-wrap gap-2">{t.photos.map((u: string, i: number) => <a key={i} href={u} target="_blank" rel="noreferrer"><img src={u} alt="내 풀이" className={`${big ? "max-h-72" : "max-h-40"} w-auto max-w-full rounded-xl bg-white object-contain ring-1 ring-slate-200`} /></a>)}</div>}
      </div>
    );
  };
  if (!tries.length) return null;
  const last = tries[tries.length - 1], before = tries.slice(0, -1).reverse();
  return (
    <div className="mt-3 rounded-2xl bg-rose-50/60 p-3 ring-1 ring-rose-100">
      <p className="mb-1 font-bold text-rose-800">🕘 바로 전에 이렇게 냈어</p>
      {one(last, true)}
      {before.length > 0 && <details className="mt-2"><summary className="cursor-pointer text-base font-semibold text-slate-600">그 전에 낸 답 {before.length}개 보기</summary><div className="mt-2 space-y-2">{before.map((t: Any, i: number) => <div key={i}>{one(t, false)}</div>)}</div></details>}
      <p className="mt-2 text-base text-slate-600">어디가 달랐는지 먼저 찾아보고 다시 풀어 봐.</p>
    </div>
  );
}

function WrongCard({ w, tries, api, say, reload }: Any) {
  const [cause, setCause] = useState<string>(w.my_cause?.cause ?? "");
  const [memo, setMemo] = useState("");
  const [sol, setSol] = useState<Any>(null);
  const q = w.retry_question ?? w.question;
  const [ans, setAns, clearAns] = useDraft<Any>(`wrong:${w.id}:${q?.id ?? ""}`, null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const photoQ = q?.qtype === "paper" || (q?.subject ?? w.subject) === "math" || q?.data?.answer_mode === "photo";
  // 과학 오답: 개념 카드 대신 그 단원·날의 학습 자료(있으면)를 다시 보게 한다
  const sciW = w.subject === "science" && !!w.question?.id;
  const [wl, setWl] = useState<Any>(sciW ? undefined : null);
  useEffect(() => {
    if (!sciW) return;
    api("sched.lesson", { question_id: w.question.id }).then(setWl).catch(() => setWl(null));
  }, [sciW, w.question?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // 영어 오답(문법·영작): 그 문제가 나온 문법 주제 학습(만화·개념·예문)을 다시 보게 한다(12/19 지향)
  const engW = ["grammar", "writing"].includes(w.subject) && !!w.question?.id;
  const [gl, setGl] = useState<Any>(null);
  useEffect(() => {
    if (!engW) return;
    api("relook.grammar_for", { question_id: w.question.id }).then(setGl).catch(() => setGl(null));
  }, [engW, w.question?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  async function retry(extra: Any = {}) {
    setBusy(true);
    let r: Any;
    try { r = await api("wrong.retry", { wrong_id: w.id, answer: ans, photos: photos.length ? photos : undefined, ...extra }); }
    catch (e) {
      // 실패하면 아무 말 없이 멈추지 말고 이유를 알려 주고 목록을 새로 받는다(이미 낸 문제면 '부모님이 확인하는 중'으로 옮겨 감)
      const m = (e as Error).message;
      say(m === "지금은 다시 풀 수 없어" ? "이 문제는 이미 냈어. 부모님이 확인하는 중이야" : m || "제출이 안 됐어. 잠깐 뒤에 다시 눌러 봐");
      reload();
      return;
    } finally { setBusy(false); }
    if (!r) return;
    if (r.pending) say("제출했어. 부모님이 확인할 거야");
    else if (r.correct) say("맞았어! 스스로 고쳤네 👏");
    else say("아직이야. 이제 '어디를 찾아볼까?'에서 풀이를 볼 수 있어");
    setSol(null); setPhotos([]); setAns(null); clearAns();
    reload();
  }
  return (
    <Card className="mb-3 min-w-0">
      <div className="mb-1 flex items-center justify-between"><Pill tone={w.status === "remedial_needed" ? "rose" : "indigo"}>{w.reviewDue ? "복습할 시간" : STATUS_LABEL[w.status]}</Pill><span className="text-slate-500">{SUBJECT_LABEL[w.subject]}</span></div>
      {q?.image_url ? <QImage url={q.image_url} /> : <p className="text-lg font-semibold"><Rich text={q?.prompt ?? "교재 문제"} /></p>}
      {q?.qtype === "paper" && !q?.image_url && <p className="text-slate-600">교재 {q.page ? `${q.page}쪽 ` : ""}{q.number}번 문제를 종이에 다시 풀자</p>}
      {q?.data?.word && q?.data?.meaning && <div className="mt-2 rounded-lg bg-teal-50 p-3 text-lg ring-1 ring-teal-200"><SayWord word={q.data.word} /><p className="mt-1">뜻: {q.data.pos ? `(${q.data.pos}) ` : ""}{q.data.meaning}</p>{q.data.use && <p className="text-slate-600" lang="en">이렇게 써: {q.data.use}</p>}</div>}
      {tries ? <PastTries tries={tries} w={w} /> : w.first_answer != null && <p className="mt-1 text-slate-600">내가 쓴 답: {childAns(w.question, w.first_answer)}</p>}
      {w.feedback.map((f: Any, i: number) => <p key={i} className="mt-2 rounded-lg bg-amber-50 p-2">💬 {f.body}</p>)}
      {/* 12/19 지향: '왜 틀렸다고 생각해?'는 처음 틀렸을 때 한 번만 고른다(모든 과목 같음). 고른 뒤엔 고른 이유만 보여 준다 */}
      {w.my_cause ? <p className="mt-3 text-base text-slate-600">🤔 내가 고른 이유: <b>{CHILD_CAUSE[w.my_cause.cause] ?? w.my_cause.cause}</b>{w.my_cause.memo ? ` · ${w.my_cause.memo}` : ""}</p> : <div className="mt-3">
        <p className="mb-1 font-semibold">왜 틀렸다고 생각해?</p>
        <div className="flex flex-wrap gap-2">{CAUSE_PICK.map((k) => [k, CHILD_CAUSE[k]]).map(([k, l]) => <button key={k} onClick={() => setCause(k)} className={`min-h-11 rounded-full px-3 ${cause === k ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{l}</button>)}</div>
        {cause && <div className="mt-2 flex gap-2"><input className={inputCls} placeholder="한마디 (안 써도 돼)" value={memo} onChange={(e) => setMemo(e.target.value)} /><Btn kind="sub" onClick={async () => { const r = await api("wrong.cause", { wrong_id: w.id, cause, memo: memo || null }); say(coinText(r?.coins) ?? "기록했어"); reload(); }}>저장</Btn></div>}
      </div>}
      {gl && <div className="mt-3"><GrammarLessonFold l={gl} title="그날 배운 내용 다시 보기" /></div>}
      <MathConceptFold q={w.question} />
      {wl?.lesson ? <div className="mt-3"><SciLessonFold l={wl.lesson} /></div>
        : wl !== undefined && !wl?.lesson && (w.concepts ?? []).length > 0 && <details className="mt-3"><summary className="cursor-pointer text-lg font-semibold text-indigo-700">📘 개념 카드 다시 보기</summary><div className="mt-2"><ConceptCards cards={w.concepts} /></div></details>}
      <div className="mt-3">{!sol ? <Btn kind="sub" onClick={async () => setSol(await api("wrong.solution", { wrong_id: w.id }))}>📖 어디를 찾아볼까?</Btn> : <>
        <LookUp g={sol.lookup} />
        {sol.explain ? <div className="mt-2 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200"><p className="font-bold text-emerald-800">💡 다시 풀어도 어려웠으니 풀이를 같이 보자</p>{sol.explain.answer && <p className="mt-1 text-lg">정답: <b>{sol.explain.answer}</b></p>}{sol.explain.explanation && <p className="mt-1 whitespace-pre-wrap">{sol.explain.explanation}</p>}<p className="mt-2 text-slate-600">읽고 나서 어디서 달라졌는지 찾아보고, 노트에 다시 풀어 봐.</p></div>
          : <p className="mt-2 text-sm text-slate-500">개념을 찾아보고 먼저 혼자 다시 풀어 봐. 그래도 틀리면 그때 풀이를 보여 줄게.</p>}
      </>}</div>
      <div className="mt-3 rounded-xl bg-slate-50 p-3">
        <p className="mb-2 font-semibold">{w.status === "remedial_needed" ? "보충 문제에 도전" : "다시 풀어 보자"}</p>
        {photoQ ? (<>
          {q?.qtype !== "paper" && <><QView q={q} /><p className="my-2 text-slate-600">{(q?.subject ?? w.subject) === "science" ? "연습장에 답·근거·이유를 다시 쓰고 사진으로 찍자." : "노트에 식과 풀이를 다시 쓰고 사진으로 찍자."}</p></>}
          <PhotoPicker photos={photos} setPhotos={setPhotos} />
        </>) : <QInput q={q} v={ans} set={setAns} />}
        <div className="mt-2"><Btn disabled={busy || (photoQ ? !photos.length : ans === null || ans === "")} onClick={() => retry()}>제출</Btn></div>
      </div>
    </Card>
  );
}

// ---------- 돌아보기 ----------
function Reflect({ api, say }: Any) {
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [prompts, setPrompts] = useState<Any[]>([]);
  const [cur, setCur] = useState<Any>(null);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [past, setPast] = useState<Any[]>([]);
  const load = useCallback(async () => {
    const [p, c] = await Promise.all([api("prompts", { phase: period }), api("reflection.get", { period })]);
    setPrompts(p); setCur(c); setAns(c.reflection?.answers ?? {});
    const out: Any[] = [];
    for (let k = 1; k <= 6; k++) {
      const d = new Date(c.period_start + "T00:00:00"); if (period === "weekly") d.setDate(d.getDate() - 7 * k); else d.setMonth(d.getMonth() - k);
      const ps = d.toISOString().slice(0, 10);
      const r = await api("reflection.get", { period, period_start: ps });
      if (r.reflection) out.push(r.reflection);
    }
    setPast(out);
  }, [api, period]);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <h1 className="mb-3 text-3xl font-extrabold">💭 돌아보기</h1>
      <div className="mb-4 inline-flex gap-1 rounded-2xl bg-slate-200/60 p-1">{(["weekly", "monthly"] as const).map((k) => <button key={k} onClick={() => setPeriod(k)} className={`min-h-11 rounded-xl px-5 font-semibold ${period === k ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>{k === "weekly" ? "이번 주" : "이번 달"}</button>)}</div>
      {period === "weekly" && <Card className="mb-3 bg-indigo-50 ring-indigo-100 text-lg leading-relaxed">잘할 거라고 생각하는 것과 실제로 해내는 건 달라. 계획한 걸 하고, 결과를 확인하고, 모자란 걸 고치는 게 실력이야.</Card>}
      {cur && <p className="mb-2 text-slate-600">{cur.reflection ? "써 둔 걸 고칠 수 있어. 고치기 전 글도 남아 있어." : "생각나는 것만 짧게 써도 돼."}</p>}
      {prompts.map((p) => <Field key={p.code} label={p.text}><textarea rows={2} className={inputCls} value={ans[p.code] ?? ""} onChange={(e) => setAns({ ...ans, [p.code]: e.target.value })} /></Field>)}
      {period === "weekly" && (cur?.coach?.questions ?? []).map((q: string, i: number) => <Field key={"coach" + i} label={`💡 ${q}`}><textarea rows={2} className={inputCls} value={ans[`coach_${i + 1}`] ?? ""} onChange={(e) => setAns({ ...ans, [`coach_${i + 1}`]: e.target.value })} /></Field>)}
      <Btn disabled={!Object.values(ans).some((v) => v?.trim())} onClick={async () => { await api("reflection.save", { period, period_start: cur.period_start, answers: ans }); say("저장했어"); load(); }}>저장</Btn>
      {past.length > 0 && <><H>지난 기록</H>{past.map((r) => <Card key={r.id} className="mb-2"><p className="font-semibold">{r.period_start}</p>{Object.entries(r.answers).map(([k, v]) => v ? <p key={k} className="text-slate-700">· {prompts.find((p) => p.code === k)?.text ?? ""} → {String(v)}</p> : null)}</Card>)}</>}
    </>
  );
}

// ---------- 보상 ----------
function SuggestBox({ api, say, reload, list }: Any) {
  const [f, setF] = useState({ name: "", wish_cost: "", reason: "" });
  const tone = (st: string) => (st === "approved" ? "green" : st === "rejected" ? "slate" : "amber");
  const label: Record<string, string> = { pending: "부모님이 보는 중", approved: "보상에 추가됐어 🎉", rejected: "이번엔 어려워" };
  return (
    <>
      <Card className="mb-3">
        <p className="mb-3 text-slate-600">받고 싶은 보상이 있으면 제안해 봐. 부모님이 보고 코인을 정해서 보상에 넣어 줄 거야.</p>
        <div className="grid gap-2 lg:grid-cols-[2fr_1fr]">
          <input className={inputCls} placeholder="어떤 보상? (예: 주말에 보드게임 1시간)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input className={inputCls} inputMode="numeric" placeholder="코인 얼마쯤?" value={f.wish_cost} onChange={(e) => setF({ ...f, wish_cost: e.target.value.replace(/[^0-9]/g, "") })} />
        </div>
        <input className={inputCls + " mt-2"} placeholder="왜 받고 싶어?" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} />
        <div className="mt-3"><Btn disabled={!f.name.trim()} onClick={async () => { try { await api("reward.suggest", { name: f.name, wish_cost: f.wish_cost || null, reason: f.reason || null }); setF({ name: "", wish_cost: "", reason: "" }); say("부모님께 제안했어"); reload(); } catch (e) { say((e as Error).message); } }}>제안하기</Btn></div>
      </Card>
      {list.length > 0 && <div className="grid gap-2 lg:grid-cols-2">{list.map((g: Any) => (
        <Card key={g.id} className="p-4"><div className="flex flex-wrap items-center gap-2"><b className="flex-1">{g.name}</b><Pill tone={tone(g.status)}>{label[g.status]}</Pill></div>
          <p className="text-sm text-slate-500">{g.wish_cost != null ? `바란 코인 ${g.wish_cost}` : ""}{g.reason ? ` · ${g.reason}` : ""}</p>
          {g.parent_note && <p className="mt-1 rounded-xl bg-amber-50 p-2 text-sm">💬 {g.parent_note}</p>}
        </Card>))}</div>}
    </>
  );
}
function Rewards({ api, say }: Any) {
  const [d, setD] = useState<Any>(null);
  const [x, setX] = useState<Any>(null);
  const [cp, setCp] = useState<Any[]>([]);
  const [pen, setPen] = useState<Any[]>([]);
  const load = useCallback(async () => { setD(await api("rewards")); setX(await api("xp")); setCp(await api("coupon.list").catch(() => [])); setPen((await api("coin.penalties").catch(() => null))?.items ?? []); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!d || !x) return <Loading />;
  const label = (c: string) => x.rules.find((r: Any) => r.code === c)?.label ?? c;
  return (
    <>
      <div className="rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-center text-white shadow-lg shadow-amber-200"><p className="text-amber-50">쓸 수 있는 코인</p><p className="mt-1 text-6xl font-extrabold">🪙 {d.xp.balance}</p><p className="mt-2 text-amber-50">{d.xp.balance < 0 ? "마이너스야. 코인을 모아서 0부터 다시 채우자!" : "보상을 받으면 줄어. 아래 누적 코인은 안 줄어."}</p></div>
      <Card className="mt-3"><GoalBar xp={d.xp} /></Card>
      {cp.length > 0 && <Coupons list={cp} api={api} say={say} reload={load} />}
      <H>받을 수 있는 보상</H>
      <div className="grid lg:grid-cols-2 lg:gap-x-4">{d.rewards.map((r: Any) => <Card key={r.id} className="mb-3 flex items-center gap-4 p-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">🎁</span><div className="flex-1"><b className="text-lg">{r.name}</b><div className="mt-1 flex items-center gap-2"><div className="w-32"><Progress value={Math.max(0, Math.min(d.xp.balance, r.cost))} max={r.cost} /></div><span className="text-sm text-slate-500">{r.cost} 코인</span></div></div><Btn disabled={d.xp.balance < r.cost} onClick={async () => { await api("reward.claim", { reward_id: r.id }); say("부모님께 알렸어"); load(); }}>받기</Btn></Card>)}</div>
      <H>보상 제안하기</H>
      <SuggestBox api={api} say={say} reload={load} list={d.suggestions ?? []} />
      <H>받은 코인</H>
      <CoinLog x={x} label={label} />
      {pen.length > 0 && <PenaltyLog list={pen} />}
      {d.claims.length > 0 && <><H>신청 기록</H><ClaimLog claims={d.claims} rewards={d.rewards} /></>}
    </>
  );
}

// 이용권: 코인과 상관없이 받는 상(시윤랩 프로젝트를 끝내고 부모님이 승인하면 나옴). 코인이 줄지 않는다
function Coupons({ list, api, say, reload }: { list: Any[]; api: Any; say: (m: string) => void; reload: () => void }) {
  const [more, setMore] = useState(false);
  const live = list.filter((c) => c.status !== "used");
  const used = list.filter((c) => c.status === "used");
  const day = (iso: string) => { const k = new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 10); return `${md(k)} (${wdOf(k)})`; };
  return (
    <>
      <H>내 이용권 <span className="text-base font-medium text-slate-400">코인 안 줄어</span></H>
      {live.length === 0 && <Card className="mb-3 p-4 text-slate-500">지금 쓸 수 있는 이용권은 없어. 시윤랩 프로젝트를 끝내면 또 받을 수 있어!</Card>}
      <div className="grid lg:grid-cols-2 lg:gap-x-4">{live.map((c) => (
        <Card key={c.id} className="mb-3 flex items-center gap-4 border-2 border-dashed border-violet-300 bg-violet-50/60 p-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl">🎟️</span>
          <div className="min-w-0 flex-1">
            <b className="text-lg">{c.name}</b>
            {c.ref_title && <p className="text-sm text-violet-700">🧪 「{c.ref_title}」 끝낸 상 · {day(c.issued_at)}</p>}
            {c.note && <p className="mt-1 text-sm text-slate-600">💬 {c.note}</p>}
          </div>
          {c.status === "issued"
            ? <Btn onClick={async () => { try { await api("coupon.use", { id: c.id }); say("부모님께 쓴다고 알렸어"); reload(); } catch (e) { say((e as Error).message); } }}>쓸래</Btn>
            : <span className="shrink-0 rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800">⏳ 부모님이 보는 중</span>}
        </Card>))}</div>
      {used.length > 0 && <div className="mb-2"><button onClick={() => setMore(!more)} className="text-sm font-semibold text-slate-500">{more ? "접기" : `다 쓴 이용권 ${used.length}개 보기`}</button>
        {more && <ul className="mt-2 grid gap-1 text-sm text-slate-500">{used.map((c) => <li key={c.id}>✅ {c.name}{c.ref_title ? ` · 「${c.ref_title}」` : ""} · {day(c.used_at ?? c.issued_at)} 씀</li>)}</ul>}</div>}
    </>
  );
}

// 받은 코인: 하나씩 나열하지 않고 오늘 합계 + 7일 막대 + 종류별 묶음, 지난 날은 "더 보기" 뒤에
type CoinDay = { date: string; total: number; items: { code: string; n: number; xp: number }[] };
const md = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;
const wdOf = (iso: string) => WD[new Date(iso + "T12:00:00+09:00").getUTCDay()];
const shiftDay = (iso: string, n: number) => { const t = new Date(iso + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
// 부모님이 뺀 코인(parent_penalty)은 "받은 코인"에서 빼고 따로 "빠진 코인"에 보여 준다
const PENALTY = "parent_penalty";
function coinDays(x: Any): CoinDay[] {
  if (Array.isArray(x.days)) return (x.days as CoinDay[]).map((d) => { const items = d.items.filter((i) => i.code !== PENALTY); return { ...d, items, total: items.reduce((s, i) => s + i.xp, 0) }; }).filter((d) => d.items.length > 0);
  // 예전 서버(최근 30개만 줌)일 때는 화면에서 묶는다
  const m = new Map<string, Map<string, { n: number; xp: number }>>();
  for (const e of (x.recent ?? []).filter((e: Any) => e.code !== PENALTY)) { const d = m.get(e.date) ?? new Map(); const c = d.get(e.code) ?? { n: 0, xp: 0 }; c.n += 1; c.xp += e.xp; d.set(e.code, c); m.set(e.date, d); }
  return [...m.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([date, d]) => { const items = [...d.entries()].map(([code, c]) => ({ code, ...c })).sort((a, b) => b.xp - a.xp); return { date, total: items.reduce((s, i) => s + i.xp, 0), items }; });
}
function CoinLog({ x, label }: { x: Any; label: (c: string) => string }) {
  const [more, setMore] = useState(false);
  const [now] = useState(() => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10));
  const days = coinDays(x);
  const today: string = x.today ?? now;
  const byDate = new Map(days.map((d) => [d.date, d]));
  const td = byDate.get(today);
  const yd = byDate.get(shiftDay(today, -1));
  const week = Array.from({ length: 7 }, (_, i) => { const date = shiftDay(today, i - 6); return { date, total: byDate.get(date)?.total ?? 0 }; });
  const weekMax = Math.max(1, ...week.map((w) => w.total));
  const weekSum = week.reduce((s, w) => s + w.total, 0);
  const items = td?.items ?? [];
  const top = items.slice(0, 4);
  const rest = items.slice(4);
  const itemMax = Math.max(1, ...items.map((i) => i.xp));
  const older = days.filter((d) => d.date < today);
  const olderMax = Math.max(1, ...older.map((d) => d.total));
  return (
    <Card className="p-4 lg:p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
        <div>
          <div className="flex items-end justify-between gap-3">
            <div><p className="text-sm text-slate-500">오늘 받은 코인</p><p className="text-4xl font-extrabold text-amber-600">+{td?.total ?? 0}</p></div>
            <p className="pb-1 text-right text-sm text-slate-500">어제 +{yd?.total ?? 0}<br />7일 동안 +{weekSum}</p>
          </div>
          <div className="mt-4 flex h-28 items-end gap-1.5" aria-label="최근 7일 받은 코인">
            {week.map((w) => { const isT = w.date === today; return (
              <div key={w.date} className="flex h-full flex-1 flex-col items-center justify-end">
                <span className={`text-xs font-semibold ${isT ? "text-amber-600" : "text-slate-500"}`}>{w.total || ""}</span>
                <div className={`mt-0.5 w-full max-w-9 rounded-t-lg ${isT ? "bg-amber-500" : "bg-amber-200"}`} style={{ height: `${w.total ? Math.max(6, Math.round((w.total / weekMax) * 72)) : 2}px` }} />
                <span className={`mt-1 text-xs ${isT ? "font-bold text-slate-900" : "text-slate-400"}`}>{isT ? "오늘" : wdOf(w.date)}</span>
              </div>); })}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-600">오늘 어디서 받았어?</p>
          {items.length === 0 ? <p className="text-slate-500">아직 없어. 하나 끝내면 여기 쌓여!</p> : (
            <div className="space-y-2">
              {top.map((i) => <CoinRow key={i.code} name={label(i.code)} n={i.n} xp={i.xp} max={itemMax} />)}
              {rest.length > 0 && <CoinRow name={`그 밖에 ${rest.length}가지`} n={rest.reduce((s, i) => s + i.n, 0)} xp={rest.reduce((s, i) => s + i.xp, 0)} max={itemMax} dim />}
            </div>
          )}
        </div>
      </div>
      {older.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <button type="button" onClick={() => setMore(!more)} className="min-h-11 w-full rounded-2xl bg-slate-50 font-semibold text-slate-600 active:scale-[0.99]">{more ? "접기 ▲" : `지난 날 더 보기 (${older.length}일) ▼`}</button>
          {more && <div className="mt-3 space-y-3">{older.map((d) => (
            <div key={d.date}>
              <div className="flex items-center gap-3"><span className="w-16 shrink-0 text-sm font-semibold text-slate-700">{md(d.date)} ({wdOf(d.date)})</span><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-300" style={{ width: `${Math.round((d.total / olderMax) * 100)}%` }} /></div><b className="w-12 shrink-0 text-right text-amber-600">+{d.total}</b></div>
              <p className="ml-[4.75rem] mt-0.5 truncate text-sm text-slate-500">{d.items.slice(0, 3).map((i) => `${label(i.code)}${i.n > 1 ? ` ${i.n}번` : ""}`).join(" · ")}{d.items.length > 3 ? ` 외 ${d.items.length - 3}` : ""}</p>
            </div>))}</div>}
        </div>
      )}
    </Card>
  );
}
// 빠진 코인: 부모님이 이유를 적고 뺀 코인(쓸 수 있는 코인·누적 코인 둘 다 줄어)
function PenaltyLog({ list }: { list: Any[] }) {
  const [more, setMore] = useState(false);
  const shown = more ? list : list.slice(0, 3);
  return (
    <>
      <H>빠진 코인 <span className="text-base font-medium text-slate-400">누적 코인도 같이 줄어</span></H>
      <Card className="p-4">
        <ul className="space-y-2">{shown.map((p) => (
          <li key={p.id} className="flex items-baseline gap-3">
            <span className="w-16 shrink-0 text-sm text-slate-500">{md(p.date)} ({wdOf(p.date)})</span>
            <b className="w-12 shrink-0 text-rose-600">−{p.amount}</b>
            <span className="min-w-0 flex-1 break-words text-slate-700">{p.reason}</span>
          </li>))}</ul>
        {list.length > 3 && <button type="button" onClick={() => setMore(!more)} className="mt-2 text-sm font-semibold text-slate-500">{more ? "접기" : `${list.length - 3}개 더 보기`}</button>}
      </Card>
    </>
  );
}
function CoinRow({ name, n, xp, max, dim }: { name: string; n: number; xp: number; max: number; dim?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm"><span className={`truncate ${dim ? "text-slate-500" : "text-slate-700"}`}>{name}{n > 1 ? <span className="text-slate-400"> · {n}번</span> : null}</span><b className="shrink-0 text-amber-600">+{xp}</b></div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${dim ? "bg-slate-300" : "bg-amber-400"}`} style={{ width: `${Math.max(4, Math.round((xp / max) * 100))}%` }} /></div>
    </div>
  );
}

// 신청 기록: 보상별로 몇 번 받았는지 묶고, 기다리는 건 위에, 하나씩 보는 건 최근 몇 개만(나머지는 더 보기)
const CLAIM_ST: Record<string, { t: string; tone: "green" | "rose" | "amber"; icon: string }> = {
  pending: { t: "기다리는 중", tone: "amber", icon: "⏳" }, approved: { t: "받았어", tone: "green", icon: "✅" }, rejected: { t: "다음에", tone: "rose", icon: "↩️" },
};
function ClaimLog({ claims, rewards }: { claims: Any[]; rewards: Any[] }) {
  const [more, setMore] = useState(false);
  const name = (c: Any) => rewards.find((r: Any) => r.id === c.reward_id)?.name ?? "지난 보상";
  const pending = claims.filter((c) => c.status === "pending");
  const got = claims.filter((c) => c.status === "approved");
  const byName = new Map<string, { n: number; cost: number }>();
  for (const c of got) { const k = name(c); const g = byName.get(k) ?? { n: 0, cost: 0 }; g.n += 1; g.cost += c.cost; byName.set(k, g); }
  const groups = [...byName.entries()].sort((a, b) => b[1].n - a[1].n);
  const maxN = Math.max(1, ...groups.map(([, g]) => g.n));
  const spent = got.reduce((s, c) => s + c.cost, 0);
  const SHOW = 4;
  const list = more ? claims : claims.slice(0, SHOW);
  const when = (iso: string) => { const k = new Date(new Date(iso).getTime() + 9 * 3600000).toISOString(); return `${md(k.slice(0, 10))} (${wdOf(k.slice(0, 10))}) ${k.slice(11, 16)}`; };
  return (
    <Card className="p-4 lg:p-5">
      {pending.length > 0 && <div className="mb-4 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200"><p className="font-semibold text-amber-800">⏳ 부모님이 보는 중 {pending.length}개</p><p className="mt-1 text-sm text-amber-700">{pending.map(name).join(" · ")}</p></div>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
          <div><p className="text-sm text-slate-500">지금까지 받은 보상</p><p className="text-4xl font-extrabold text-emerald-600">{got.length}<span className="ml-1 text-lg font-bold text-slate-500">번</span></p></div>
          <p className="text-sm text-slate-500">코인 {spent.toLocaleString()}개를 썼어</p>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-600">뭘 받았어?</p>
          {groups.length === 0 ? <p className="text-slate-500">아직 받은 보상이 없어.</p> : <div className="space-y-2">{groups.map(([k, g]) => (
            <div key={k}>
              <div className="flex items-baseline justify-between gap-2 text-sm"><span className="truncate text-slate-700">🎁 {k}</span><b className="shrink-0 text-emerald-700">{g.n}번 <span className="font-normal text-slate-400">· {g.cost}코인</span></b></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(6, Math.round((g.n / maxN) * 100))}%` }} /></div>
            </div>))}</div>}
        </div>
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="mb-2 text-sm font-semibold text-slate-600">최근 신청</p>
        <div className="divide-y divide-slate-100">{list.map((c) => { const st = CLAIM_ST[c.status] ?? CLAIM_ST.pending; return (
          <div key={c.id} className="flex items-center gap-3 py-2"><span className="text-lg">{st.icon}</span><span className="min-w-0 flex-1 truncate">{name(c)}</span><span className="hidden text-sm text-slate-400 sm:inline">{when(c.created_at)}</span><Pill tone={st.tone}>{st.t}</Pill></div>); })}</div>
        {claims.length > SHOW && <button type="button" onClick={() => setMore(!more)} className="mt-2 min-h-11 w-full rounded-2xl bg-slate-50 font-semibold text-slate-600 active:scale-[0.99]">{more ? "접기 ▲" : `더 보기 (${claims.length - SHOW}개) ▼`}</button>}
      </div>
    </Card>
  );
}

// 누적 코인 목표: 보상에 써도 줄지 않는 "지금까지 모은 코인"
function GoalBar({ xp, light }: Any) {
  const g = xp?.goal;
  if (!g?.target) return null;
  const pct = Math.min(100, Math.round((xp.earned / g.target) * 100));
  const until = g.until ? `${Number(g.until.slice(5, 7))}월 ${Number(g.until.slice(8, 10))}일` : "";
  const left = g.until ? Math.max(0, Math.ceil((new Date(g.until + "T23:59:59+09:00").getTime() - Date.now()) / 86400000)) : null;
  return (
    <div>
      <div className={`mb-1.5 flex flex-wrap justify-between gap-1 text-sm ${light ? "text-indigo-100" : "text-slate-600"}`}>
        <span>🏆 {until}까지 누적 {g.target.toLocaleString()} 코인{g.label ? ` · ${g.label}` : ""}</span>
        <span className={`font-bold ${light ? "text-white" : "text-slate-900"}`}>{xp.earned.toLocaleString()} / {g.target.toLocaleString()}{left !== null ? ` · ${left}일 남음` : ""}</span>
      </div>
      <div className={`h-3 overflow-hidden rounded-full ${light ? "bg-white/25" : "bg-slate-100"}`}><div className={`h-full rounded-full transition-all ${light ? "bg-amber-300" : "bg-amber-500"}`} style={{ width: `${pct}%` }} /></div>
      {xp.earned >= g.target && <p className={`mt-2 font-bold ${light ? "" : "text-amber-600"}`}>🎉 목표를 이뤘어!</p>}
    </div>
  );
}

// 교재에서 잘라 온 문제 그림. 누르면 크게 볼 수 있다
function QImage({ url }: Any) {
  return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="문제" className="w-full rounded-xl bg-white ring-1 ring-slate-200" /></a>;
}

// 채점이 끝난 공부: 예상과 실제를 나란히 보고, 달랐던 이유와 다음에 바꿀 행동 하나를 고른다
function ReviewCard({ r, api, reload, say }: Any) {
  const [why, setWhy] = useState("");
  const [act, setAct] = useState("");
  const [own, setOwn] = useState("");
  const pair = (label: string, est: number | null, real: number | null, unit: string, max: number) => (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-100">
      <p className="mb-2 font-semibold">{label}</p>
      {[["예상", est, "bg-slate-300"], ["실제", real, "bg-indigo-500"]].map(([l, v, c]) => (
        <div key={l as string} className="mb-1 flex items-center gap-2"><span className="w-10 text-sm text-slate-500">{l as string}</span><div className="h-4 flex-1 rounded-full bg-slate-100"><div className={`h-4 rounded-full ${c}`} style={{ width: `${v == null ? 0 : Math.min(100, Math.round(((v as number) / Math.max(1, max)) * 100))}%` }} /></div><b className="w-16 text-right">{v == null ? "-" : `${v}${unit}`}</b></div>
      ))}
    </div>
  );
  const next = act === "직접 쓰기" ? own.trim() : act;
  return (
    <Card className="bg-violet-50/60 ring-violet-100">
      <p className="text-sm font-semibold text-violet-700">채점 결과 돌아보기 · {SUBJECT_LABEL[r.subject] ?? ""}</p>
      <p className="mb-2 text-lg font-bold">{r.title}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {pair("맞힌 개수", r.est_correct, r.correct, "개", r.total)}
        {pair("걸린 시간", r.est_minutes, r.minutes, "분", Math.max(r.est_minutes ?? 0, r.minutes ?? 0, 10))}
      </div>
      <p className="mt-2 text-slate-600">{r.est_correct != null ? `예상 ${r.est_correct}개 → 실제 ${r.correct}개` : `${r.total}문제 중 ${r.correct}개`}{r.est_minutes != null && r.minutes != null ? ` · 예상 ${r.est_minutes}분 → 실제 ${r.minutes}분` : ""}</p>
      <p className="mb-1 mt-3 font-semibold">예상과 달랐던 이유는?</p>
      <div className="flex flex-wrap gap-2">{WHY_DIFF.map((w) => <button key={w} onClick={() => setWhy(w)} className={`min-h-11 rounded-full px-3 ${why === w ? "bg-indigo-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>{w}</button>)}</div>
      <p className="mb-1 mt-3 font-semibold">다음에 바꿀 행동 하나</p>
      <div className="flex flex-wrap gap-2">{[...NEXT_ACTIONS, "직접 쓰기"].map((w) => <button key={w} onClick={() => setAct(w)} className={`min-h-11 rounded-full px-3 ${act === w ? "bg-indigo-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>{w}</button>)}</div>
      {act === "직접 쓰기" && <input className={inputCls + " mt-2"} value={own} onChange={(e) => setOwn(e.target.value)} placeholder="다음엔 이렇게 해 볼래" />}
      <div className="mt-3"><Btn disabled={!why || !next} onClick={async () => { await api(r.subject in LESSON_Q ? "insight.plan_save" : "plan.save", { id: r.id, why_diff: why, next_action: next }); say("정했어. 다음 같은 과목 할 때 다시 보여 줄게"); reload(); }}>정했어</Btn></div>
    </Card>
  );
}

// 맞은 답에 온 한마디: 서술형 등에서 맞았을 때 부모님·AI가 남긴 의견
function Praise({ api, onCount }: Any) {
  const [list, setList] = useState<Any[] | null>(null);
  // 12/19 지향: 부모 오답 탭에서 보낸 한마디도(해결로 표시해 오답 카드가 사라진 것) 여기서 보이게
  useEffect(() => {
    Promise.all([api("praise.list").catch(() => []), api("wrongq.feedback").catch(() => [])])
      .then(([a, b]: Any[]) => setList([...(b ?? []).map((x: Any) => ({ ...x, wrong: true })), ...(a ?? [])]));
  }, [api]);
  useEffect(() => { if (list) onCount?.(list.length); }, [list, onCount]);
  const seen = async (p: Any) => { setList((l) => (l ?? []).filter((x) => x.id !== p.id)); await api(p.wrong ? "wrongq.feedback_seen" : "praise.seen", { id: p.id }).catch(() => {}); };
  if (!list) return <Loading />;
  if (!list.length) return <Empty icon="💬">새로 온 한마디가 없어.</Empty>;
  return (
    <>
      <OneByOne items={list} label="한마디" render={(p: Any) => (
        <Card key={p.id} className="mb-3">
          <p className="mb-1 text-slate-500">{p.wrong ? "✅ 틀렸던 문제, 해결했어" : "⭕ 맞았어"}</p>
          {p.question?.image_url ? <QImage url={p.question.image_url} /> : <p className="text-lg font-semibold"><Rich text={p.question?.prompt ?? "문제"} /></p>}
          <p className="mt-2 whitespace-pre-wrap rounded-lg bg-amber-50 p-2">💬 <Rich text={p.body} /></p>
          <Btn size="sm" kind="sub" className="mt-2" onClick={() => seen(p)}>확인했어</Btn>
        </Card>
      )} />
    </>
  );
}

// 맞았지만 보완: 이유를 더 써서 다시 내기
function Polish({ api, say, onCount }: Any) {
  const [list, setList] = useState<Any[] | null>(null);
  const [txt, setTxt, clearTxt] = useDraft<Record<string, string>>("polish", {});
  // 12/19 지향: 보완하기에도 내가 처음 쓴 답(사진)과 지난번 보완 글이 보이게
  const [mine, setMine] = useState<Any[]>([]);
  const load = useCallback(() => Promise.all([api("polish.list"), api("wrongq.polish_answers").catch(() => [])]).then(([l, m]: Any[]) => { setList(l); setMine(m ?? []); }), [api]);
  useEffect(() => { load(); }, [load]);
  // 12/19: 숫자·탭 자동 열기는 시윤이가 쓸 것(open)만 센다. 낸 것(부모님이 보는 중)은 아래에 따로
  const mineOpen = (list ?? []).filter((p) => p.status === "open"), waitP = (list ?? []).filter((p) => p.status !== "open");
  useEffect(() => { if (list) onCount?.(list.filter((p) => p.status === "open").length); }, [list, onCount]);
  if (!list) return <Loading />;
  if (!mineOpen.length) return <>
    <Empty icon="✍️">더 채울 답이 없어.</Empty>
    {waitP.length > 0 && <><H>부모님이 보는 중</H>{waitP.map((p) => <Card key={p.id} className="mb-2"><Rich text={p.question?.prompt ?? "문제"} /> <Pill tone="amber">확인 중</Pill></Card>)}</>}
  </>;
  return (
    <>
      {waitP.length > 0 && <p className="mb-2 text-slate-500">부모님이 보는 중인 답 {waitP.length}개는 기다리면 돼.</p>}
      <OneByOne items={mineOpen} label="채울 답" render={(p: Any) => (
        <Card key={p.id} className="mb-3">
          <div className="mb-1 flex items-center justify-between"><Pill tone={p.status === "open" ? "indigo" : "amber"}>{p.status === "open" ? "보완하기" : "부모님이 보는 중"}</Pill><span className="text-slate-500">{SUBJECT_LABEL[p.subject] ?? ""}</span></div>
          {p.question?.image_url ? <QImage url={p.question.image_url} /> : <p className="text-lg font-semibold"><Rich text={p.question?.prompt ?? "문제"} /></p>}
          {(() => { const m = mine.find((x: Any) => x.id === p.id); if (!m) return null; const txt = childAns(p.question, m.answer, m.mode); return (
            <div className="mt-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
              <p className="mb-1 font-bold text-slate-700">📝 내가 쓴 답</p>
              {txt && <p className="whitespace-pre-wrap break-words text-lg">{txt}</p>}
              {(m.photos ?? []).length > 0 && <div className="mt-2 flex flex-wrap gap-2">{m.photos.map((u: string, i: number) => <a key={i} href={u} target="_blank" rel="noreferrer"><img src={u} alt="내 풀이" className="max-h-72 w-auto max-w-full rounded-xl bg-white object-contain ring-1 ring-slate-200" /></a>)}</div>}
              {m.child_text && <p className="mt-2 whitespace-pre-wrap break-words border-t border-slate-200 pt-2 text-lg"><span className="text-sm text-slate-500">지난번에 보완한 글</span><br />{m.child_text}</p>}
            </div>); })()}
          <p className="mt-2 rounded-xl bg-emerald-50 p-2">⭕ 답은 맞았어. 이것만 더 채우자:</p>
          <ul className="ml-5 mt-1 list-disc text-lg">{(p.reasons ?? []).map((r: string) => <li key={r}>{POLISH_REASONS.find((x) => x[0] === r)?.[2] ?? r}</li>)}</ul>
          {(p.feedback ?? []).map((f: string, i: number) => <p key={i} className="mt-2 rounded-lg bg-amber-50 p-2">💬 {f}</p>)}
          {p.status === "open" && <><textarea rows={3} className={inputCls + " mt-2"} value={txt[p.id] ?? ""} onChange={(e) => setTxt({ ...txt, [p.id]: e.target.value })} placeholder="여기에 써 줘" />
          <div className="mt-2"><Btn disabled={(txt[p.id] ?? "").trim().length < 2} onClick={async () => { const r = await api("polish.submit", { id: p.id, text: txt[p.id] }); const rest = { ...txt }; delete rest[p.id]; if (Object.keys(rest).length) setTxt(rest); else { setTxt({}); clearTxt(); } say(coinText(r?.coins) ?? "냈어"); load(); }}>보완해서 내기</Btn></div></>}
        </Card>
      )} />
    </>
  );
}

// 내 기록: 지난주의 나와만 비교. 점수·등급 없음
// 끝낸 사회 회차 다시 보기(복습은 첫 기록과 따로 남음)
function SocialReviewList({ api }: Any) {
  const [list, setList] = useState<Any[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api("social.done_list").then(setList).catch(() => setList([])); }, [api]);
  if (!list?.length) return null;
  return (
    <>
      <H>🌏 사회 다시 보기</H>
      <div className="flex flex-wrap gap-2">{list.map((l: Any) => <button key={l.id} onClick={() => setOpen(l.id)} className="min-h-12 rounded-2xl bg-white px-4 text-left text-lg font-semibold ring-1 ring-slate-200 hover:bg-amber-50">{l.lesson_number}회 {l.title}</button>)}</div>
      {open && <div className={overlayCls}><div className={sheetCls + " max-w-3xl"}><div className="mb-2 flex justify-end"><Btn kind="sub" size="sm" onClick={() => setOpen(null)}>닫기 ✕</Btn></div><SocialLesson lessonId={open} api={api} say={() => {}} /></div></div>}
    </>
  );
}

// 내 기록 > 다시 보기(12/19 지향: 정보·어휘도, 과목별 탭 하나로 정리). 지금 하는 과목만, 최근 것부터.
// 수학 = 한 문제라도 낸 단원의 대표 개념 그림, 과학 = 학습 자료 읽기, 영어 문법·정보 = 복습 회차(첫 기록과 따로, 오답·코인 없음), 어휘 = 만화·단어 카드 읽기
const REVIEW_TABS: [string, string][] = [["math", "🔢 수학"], ["science", "🔬 과학"], ["grammar", "🔤 영어 문법"], ["kvocab", "📚 어휘"], ["info", "💻 정보"]];
function ReviewHub({ api }: Any) {
  const [lists, setLists] = useState<Record<string, Any[]> | null>(null);
  const [tab, setTab] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState<{ kind: string; id?: string; part?: number; sci?: Any; math?: Any } | null>(null);
  useEffect(() => {
    const get = (op: string) => api(op).then((r: Any) => (Array.isArray(r) ? r : [])).catch(() => []);
    Promise.all([get("relook.math"), get("relook.science"), get("grammar.done_list"), get("kvocab.done_list"), get("info.done_list")]).then(([math, science, grammar, kv, info]) => {
      // 어휘: 12/21 새 어휘(파트 101~)만. 예전 수능 어휘집(1~100)은 숨김
      const l: Record<string, Any[]> = { math: math.slice().reverse(), science: science.slice().reverse(), grammar: grammar.slice().reverse(), kvocab: kv.filter((x: Any) => x.part_number > 100).reverse(), info: info.slice().reverse() };
      setLists(l);
      setTab(REVIEW_TABS.find(([k]) => l[k].length)?.[0] ?? "science");
    });
  }, [api]);
  if (!lists || !tab) return null;
  const showMath = async (id: string) => { const r = await api("relook.math_unit", { id }).catch(() => null); if (r) setOpen({ kind: "math", math: r }); };
  const showSci = async (id: string) => { const r = await api("relook.science_lesson", { id }).catch(() => null); if (r) setOpen({ kind: "science", sci: r }); };
  const label = (k: string, x: Any) => k === "math" ? <>{x.title}<span className="ml-1 text-sm font-normal text-slate-500">개념 {x.n}개</span></> : k === "science" ? <>{x.title}{x.day ? <span className="ml-1 text-sm font-normal text-slate-500">{x.day}일째</span> : null}</>
    : k === "grammar" ? <>#{x.lesson_number} {x.title}</> : k === "kvocab" ? <>{partName(x.part_number)}</> : <>{x.lesson_number}회 {x.title}</>;
  const tap = (k: string, x: Any) => k === "math" ? showMath(x.id) : k === "science" ? showSci(x.id) : k === "kvocab" ? setOpen({ kind: k, part: x.part_number }) : setOpen({ kind: k, id: x.id });
  const hover: Record<string, string> = { math: "hover:bg-indigo-50", science: "hover:bg-emerald-50", grammar: "hover:bg-indigo-50", kvocab: "hover:bg-amber-50", info: "hover:bg-sky-50" };
  const SHOW = 8;
  const cur = lists[tab] ?? [];
  const shown = more ? cur : cur.slice(0, SHOW);
  return (
    <>
      <H>📚 다시 보기</H>
      <Card className="p-4">
        <Segmented items={REVIEW_TABS.map(([k, l]) => [k, lists[k].length ? `${l} ${lists[k].length}` : l])} active={tab} onChange={(k) => { setTab(k); setMore(false); }} />
        {!cur.length ? <p className="py-3 text-center text-slate-500">아직 끝낸 회차가 없어. 끝내면 여기서 다시 볼 수 있어.</p> : <>
          <p className="mb-2 text-sm text-slate-500">{tab === "math" ? "단원의 대표 개념을 다시 볼 수 있어." : tab === "science" ? "읽었던 학습 자료를 다시 볼 수 있어." : tab === "kvocab" ? "만화랑 단어 카드를 다시 볼 수 있어." : "다시 풀어 봐도 처음 기록은 그대로야."} 최근 것부터 있어.</p>
          <div className="flex flex-wrap gap-2">{shown.map((x: Any) => <button key={x.id} onClick={() => tap(tab, x)} className={`min-h-12 rounded-2xl bg-white px-4 text-left text-lg font-semibold ring-1 ring-slate-200 ${hover[tab]}`}>{label(tab, x)}</button>)}</div>
          {cur.length > SHOW && <button type="button" onClick={() => setMore(!more)} className="mt-3 min-h-11 w-full rounded-2xl bg-slate-50 font-semibold text-slate-600 active:scale-[0.99]">{more ? "접기 ▲" : `더 보기 (${cur.length - SHOW}개) ▼`}</button>}
        </>}
      </Card>
      {open && <div className={overlayCls}><div className={sheetCls + " max-w-3xl"}><div className="mb-2 flex justify-end"><Btn kind="sub" size="sm" onClick={() => setOpen(null)}>닫기 ✕</Btn></div>
        {open.kind === "math" && <><h2 className="mb-3 text-2xl font-extrabold text-indigo-800">🔢 {open.math.title} 대표 개념</h2>
          <div className="grid gap-4">{(open.math.concepts ?? []).map((c: Any) => <figure key={c.src} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200"><figcaption className="mb-2 text-lg font-bold text-indigo-700">{c.label}</figcaption><img src={c.src} alt={c.label} className="w-full rounded-xl" /></figure>)}</div></>}
        {open.kind === "science" && <><h2 className="mb-3 text-2xl font-extrabold text-emerald-800">📖 {open.sci.title}</h2><SciLessonBody l={open.sci} /></>}
        {open.kind === "grammar" && <GrammarLesson lessonId={open.id} api={api} say={() => {}} />}
        {open.kind === "info" && <InfoLesson lessonId={open.id} api={api} say={() => {}} />}
        {open.kind === "kvocab" && <KVocabReview part={open.part!} api={api} />}
      </div></div>}
    </>
  );
}

// 끝난 과목(사회·예전 어휘·영작·영어 체크)은 최근 돌아보기·예상 vs 실제에서 뺀다(12/19 지향)
const ENDED_SUBJECTS = ["social", "society", "vocab", "writing", "english"];

function Mine({ api }: Any) {
  const [m, setM] = useState<Any>(null);
  const [more, setMore] = useState(false);
  // 정한 행동 실천(그 주에 확인한 것만)·최근 돌아보기(끝난 과목 빼고)는 relook.mine 값으로 바꾼다. 못 받으면 mystats 값에서 끝난 과목만 뺀다
  useEffect(() => {
    Promise.all([api("mystats"), api("relook.mine").catch(() => null)]).then(([r, x]: Any[]) => {
      if (!x) return setM({ ...r, recent: (r.recent ?? []).filter((p: Any) => !ENDED_SUBJECTS.includes(p.subject)) });
      setM({ ...r, this_week: { ...r.this_week, followed: x.followed.this_week }, last_week: { ...r.last_week, followed: x.followed.last_week }, recent: x.recent.filter((p: Any) => !ENDED_SUBJECTS.includes(p.subject)) });
    });
  }, [api]);
  if (!m) return <Loading />;
  const tw = m.this_week, lw = m.last_week;
  const tiles: { icon: string; label: string; a: number; b: number; sub?: string }[] = [
    { icon: "🚀", label: "스스로 시작", a: tw.self, b: lw.self, sub: tw.started ? `시작한 ${tw.started}개 중` : undefined },
    { icon: "✅", label: "끝낸 공부", a: tw.done, b: lw.done, sub: tw.planned ? `해야 할 ${tw.planned}개 중` : undefined },
    { icon: "🎯", label: "정한 행동 실천", a: tw.followed, b: lw.followed },
    { icon: "💭", label: "채점 뒤 돌아보기", a: tw.plans, b: lw.plans },
  ];
  const rec = m.recent.filter((p: Any) => p.est_correct != null && p.actual_correct != null);
  const gaps = rec.map((p: Any) => p.est_correct - p.actual_correct);
  const avg = gaps.length ? Math.round((gaps.reduce((a: number, b: number) => a + Math.abs(b), 0) / gaps.length) * 10) / 10 : null;
  const over = gaps.filter((g: number) => g > 0).length, under = gaps.filter((g: number) => g < 0).length, same = gaps.filter((g: number) => g === 0).length;
  const verdict = avg == null ? null : avg <= 1 ? "거의 딱 맞혀! 나를 잘 알고 있어 👏" : over > under ? "예상을 조금 크게 하는 편이야" : under > over ? "생각보다 실제로 더 잘하는 편이야" : "맞힐 때도 있고 다를 때도 있어";
  const maxG = Math.max(1, ...gaps.map((g: number) => Math.abs(g)));
  const SHOW = 3;
  const list = more ? m.recent : m.recent.slice(0, SHOW);
  const ymd = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 10);
  return (
    <>
      <h1 className="text-3xl font-extrabold">📈 내 기록</h1>
      <p className="mb-4 mt-1 text-slate-500">다른 사람이 아니라 지난주의 나랑만 비교해.</p>
      {m.focus && <Card className="mb-3 bg-amber-50 text-lg ring-amber-100">🎯 이번 주에 집중할 행동: <b>{m.focus}</b></Card>}
      <H>이번 주 vs 지난주</H>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map((t) => {
        const diff = t.a - t.b; const mx = Math.max(1, t.a, t.b);
        return (
          <Card key={t.label} className="p-4">
            <p className="text-sm font-semibold text-slate-500">{t.icon} {t.label}</p>
            <div className="mt-1 flex items-end justify-between gap-2"><p className="text-4xl font-extrabold text-indigo-700">{t.a}</p><span className={`mb-1 rounded-full px-2 py-0.5 text-sm font-bold ${diff > 0 ? "bg-emerald-50 text-emerald-700" : diff < 0 ? "bg-slate-100 text-slate-500" : "bg-slate-50 text-slate-400"}`}>{diff > 0 ? `▲ ${diff}` : diff < 0 ? `▼ ${-diff}` : "같아"}</span></div>
            {t.sub && <p className="text-xs text-slate-400">{t.sub}</p>}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center gap-2"><span className="w-10 shrink-0 text-xs text-slate-400">지난주</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-300" style={{ width: `${Math.round((t.b / mx) * 100)}%` }} /></div><span className="w-5 text-right text-xs text-slate-400">{t.b}</span></div>
              <div className="flex items-center gap-2"><span className="w-10 shrink-0 text-xs font-semibold text-indigo-600">이번 주</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.round((t.a / mx) * 100)}%` }} /></div><span className="w-5 text-right text-xs font-semibold text-indigo-600">{t.a}</span></div>
            </div>
          </Card>);
      })}</div>
      <ReviewHub api={api} />
      {/* 12/21 개편: 사회는 끝나서 다시 보기도 숨김(SocialReviewList 코드는 남김) */}
      <H>예상 vs 실제</H>
      {!m.recent.length ? <Empty icon="🔮">시작 전에 예상하고, 채점 뒤 돌아보기를 하면 여기에 쌓여.</Empty> : (
        <Card className="p-4 lg:p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
            <div>
              <p className="text-sm text-slate-500">예상이랑 실제가 평균</p>
              <p className="text-4xl font-extrabold text-indigo-700">{avg ?? "-"}<span className="ml-1 text-lg font-bold text-slate-500">개 차이</span></p>
              {verdict && <p className="mt-1 font-semibold text-slate-700">{verdict}</p>}
              {gaps.length > 0 && <div className="mt-3 flex flex-wrap gap-2 text-sm"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">딱 맞힘 {same}</span><span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">예상이 컸음 {over}</span><span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">실제가 더 잘함 {under}</span></div>}
            </div>
            <div>
              <div className="flex items-stretch gap-1.5" style={{ height: 120 }}>{rec.slice().reverse().map((p: Any, i: number) => {
                const g = p.est_correct - p.actual_correct; const h = Math.round((Math.abs(g) / maxG) * 48);
                return (
                  <div key={i} className="flex flex-1 flex-col items-center" title={`예상 ${p.est_correct} / 실제 ${p.actual_correct}`}>
                    <div className="flex w-full flex-1 flex-col items-center justify-end">{g > 0 && <div className="w-full max-w-6 rounded-t-md bg-amber-400" style={{ height: h }} />}</div>
                    <div className={`h-1.5 w-full max-w-6 rounded-full ${g === 0 ? "bg-emerald-500" : "bg-slate-300"}`} />
                    <div className="flex w-full flex-1 flex-col items-center justify-start">{g < 0 && <div className="w-full max-w-6 rounded-b-md bg-sky-400" style={{ height: h }} />}</div>
                    <span className="mt-0.5 text-[10px] text-slate-400">{md(ymd(p.created_at))}</span>
                  </div>);
              })}</div>
              <p className="mt-2 text-xs text-slate-500">가운데 줄이 딱 맞힌 거야. 위(노랑)는 예상이 더 컸고, 아래(파랑)는 실제가 더 잘한 거야. 막대가 짧을수록 나를 잘 아는 거야.</p>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-2 text-sm font-semibold text-slate-600">최근 돌아보기</p>
            <div className="divide-y divide-slate-100">{list.map((p: Any, i: number) => {
              const g = p.est_correct != null && p.actual_correct != null ? p.est_correct - p.actual_correct : null;
              return (
                <div key={i} className="flex items-center gap-3 py-2">
                  <span className="text-xl">{SUBJECT_ICON[p.subject] ?? "📘"}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{SUBJECT_LABEL[p.subject] ?? "공부"} <span className="font-normal text-slate-400">· {md(ymd(p.created_at))}</span></p>{p.next_action && <p className="truncate text-sm text-slate-500">다음엔: {p.next_action}</p>}</div>
                  <div className="shrink-0 text-right text-sm"><p>예상 {p.est_correct ?? "-"} → <b>실제 {p.actual_correct ?? "-"}</b></p>{p.est_minutes != null && p.actual_minutes != null && p.actual_minutes <= p.est_minutes * 3 && <p className="text-slate-400">{p.est_minutes}분 → {p.actual_minutes}분</p>}</div>
                  {g != null && <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${g === 0 ? "bg-emerald-500" : g > 0 ? "bg-amber-400" : "bg-sky-400"}`} />}
                </div>);
            })}</div>
            {m.recent.length > SHOW && <button type="button" onClick={() => setMore(!more)} className="mt-2 min-h-11 w-full rounded-2xl bg-slate-50 font-semibold text-slate-600 active:scale-[0.99]">{more ? "접기 ▲" : `더 보기 (${m.recent.length - SHOW}개) ▼`}</button>}
          </div>
        </Card>
      )}
    </>
  );
}
