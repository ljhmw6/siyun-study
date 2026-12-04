"use client";
import { useCallback, useEffect, useState } from "react";
import { call, CAUSE_LABEL, loadKey, shrinkPhoto, STATUS_LABEL, SUBJECT_LABEL } from "@/lib/api";
import { Btn, Card, Field, H, inputCls, Pill, Tabs, Toast, useAsync } from "@/components/ui";

type Any = any;

export default function Child() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [tab, setTab] = useState("today");
  const [today, setToday] = useState<Any>(null);
  const [open, setOpen] = useState<Any>(null); // {type:'assignment'|'arith'|'checkin', ...}
  const { busy, msg, setMsg, run } = useAsync();

  useEffect(() => { setKey(loadKey("c")); }, []);
  const api = useCallback((op: string, args: Any = {}): Promise<Any> => call<Any>(key!, op, args), [key]);
  const reload = useCallback(async () => { if (key) { const t = await run(() => api("today")); if (t) setToday(t); } }, [key, api]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [reload]);

  if (key === undefined) return null;
  if (!key) return <main className="p-8 text-center text-lg">시윤이 전용 주소로 들어와 주세요.</main>;

  const tabs: [string, string][] = [["today", "오늘"], ["wrong", "오답"], ["reflect", "돌아보기"], ["rewards", "보상"]];
  return (
    <div className="mx-auto max-w-3xl pb-24">
      <Tabs tabs={tabs} active={tab} onChange={(k) => { setTab(k); setOpen(null); }} />
      <div className="p-3">
        {tab === "today" && (open ? <Open open={open} api={api} onClose={() => { setOpen(null); reload(); }} say={setMsg} /> : <Today t={today} api={api} reload={reload} setOpen={setOpen} setTab={setTab} say={setMsg} />)}
        {tab === "wrong" && <Wrong api={api} say={setMsg} reload={reload} />}
        {tab === "reflect" && <Reflect api={api} say={setMsg} />}
        {tab === "rewards" && <Rewards api={api} say={setMsg} />}
      </div>
      <Toast msg={msg} onDone={() => setMsg(null)} />
      {busy && <div className="fixed right-3 top-3 rounded-full bg-indigo-600 px-3 py-1 text-sm text-white">잠깐만요…</div>}
    </div>
  );
}

// ---------- 오늘 ----------
function Today({ t, api, reload, setOpen, setTab, say }: Any) {
  if (!t) return <p className="p-6 text-center text-slate-500">불러오는 중…</p>;
  const hasMood = t.mood.some((m: Any) => m.moment === "before_study");
  const dayStr = new Date(t.date + "T00:00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
  async function toggle(op: string, field: string, id: string, done: boolean) { await api(op, { [field]: id, done }); reload(); }
  return (
    <>
      <div className="flex items-end justify-between"><h1 className="text-2xl font-bold">{dayStr}</h1><Pill tone="indigo">경험치 {t.xp.balance}</Pill></div>
      {!hasMood && <MoodCard api={api} reload={reload} />}
      <H>생활 루틴</H>
      <div className="grid gap-2">
        {t.routines.map((r: Any) => (
          <button key={r.id} onClick={() => toggle("routine.toggle", "routine_id", r.id, !r.done)} className={`flex min-h-16 items-center gap-3 rounded-2xl p-3 text-left text-lg ring-1 ${r.done ? "bg-emerald-50 ring-emerald-300" : "bg-white ring-slate-200"}`}>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-xl ${r.done ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{r.done ? "✓" : ""}</span>
            <span className="flex-1"><b>{r.name}</b>{r.scheduled_time && <span className="ml-2 text-slate-500">{r.scheduled_time.slice(0, 5)}</span>}{r.done_criteria && <span className="block text-base text-slate-500">{r.done_criteria}</span>}</span>
            {r.confirmed && <Pill tone="green">확인됨</Pill>}
          </button>
        ))}
      </div>
      <H>오늘 공부</H>
      <div className="grid gap-2">
        {t.items.filter((i: Any) => i.kind !== "english").map((i: Any) => <Item key={i.id} i={i} api={api} reload={reload} setOpen={setOpen} setTab={setTab} />)}
        {!t.items.length && <Card>오늘 일정이 아직 없어요. 부모님께 일정을 만들어 달라고 해요.</Card>}
      </div>
      {t.english.length > 0 && (<>
        <H>영어 (했는지만 체크해요)</H>
        <div className="grid gap-2">
          {t.english.map((e: Any) => (
            <button key={e.id} onClick={() => toggle("english.toggle", "activity_id", e.id, !e.done)} className={`flex min-h-14 items-center gap-3 rounded-2xl p-3 text-lg ring-1 ${e.done ? "bg-emerald-50 ring-emerald-300" : "bg-white ring-slate-200"}`}>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${e.done ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{e.done ? "✓" : ""}</span><b>{e.name}</b>
            </button>
          ))}
        </div>
      </>)}
      <MoodEnd t={t} api={api} reload={reload} say={say} />
    </>
  );
}

function MoodCard({ api, reload }: Any) {
  const [mood, setMood] = useState(0), [energy, setEnergy] = useState(0);
  const faces = ["😢", "🙁", "😐", "🙂", "😄"];
  return (
    <Card className="mt-3">
      <p className="mb-2 text-lg font-semibold">지금 기분은 어때요? (고르기 싫으면 넘어가도 돼요)</p>
      <div className="flex gap-2">{faces.map((f, i) => <button key={i} onClick={() => setMood(i + 1)} className={`h-14 flex-1 rounded-xl text-3xl ${mood === i + 1 ? "bg-indigo-100 ring-2 ring-indigo-500" : "bg-slate-100"}`}>{f}</button>)}</div>
      <p className="mb-2 mt-3 text-lg font-semibold">힘은 얼마나 남았어요?</p>
      <div className="flex gap-2">{["바닥", "조금", "보통", "넉넉", "가득"].map((f, i) => <button key={i} onClick={() => setEnergy(i + 1)} className={`h-12 flex-1 rounded-xl ${energy === i + 1 ? "bg-indigo-100 ring-2 ring-indigo-500" : "bg-slate-100"}`}>{f}</button>)}</div>
      <div className="mt-3 flex gap-2"><Btn disabled={!mood && !energy} onClick={async () => { await api("mood.save", { moment: "before_study", mood: mood || null, energy: energy || null }); reload(); }}>저장</Btn><Btn kind="ghost" onClick={async () => { await api("mood.save", { moment: "before_study" }); reload(); }}>오늘은 넘길래요</Btn></div>
    </Card>
  );
}
function MoodEnd({ t, api, reload, say }: Any) {
  const done = t.mood.some((m: Any) => m.moment === "day_end");
  const [note, setNote] = useState("");
  if (done) return null;
  return (
    <Card className="mt-6">
      <p className="mb-2 text-lg font-semibold">오늘 하루 마무리: 한마디 남길래요? (안 써도 돼요)</p>
      <textarea className={inputCls} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="오늘 어땠는지 편하게" />
      <div className="mt-2"><Btn kind="sub" onClick={async () => { await api("mood.save", { moment: "day_end", note: note || null }); say("저장했어요"); reload(); }}>하루 마무리</Btn></div>
    </Card>
  );
}

function Item({ i, api, reload, setOpen, setTab }: Any) {
  const done = i.status === "done";
  async function start() {
    if (i.status === "planned") await api("item.start", { id: i.id });
    if (i.kind === "arith") return setOpen({ type: "arith", item: i });
    if (i.kind === "wrong_review") return setTab("wrong");
    if (i.kind === "reflection") return setTab("reflect");
    if (i.kind === "study") return setOpen({ type: "before", item: i });
    reload();
  }
  return (
    <Card className={done ? "bg-emerald-50" : ""}>
      <div className="flex items-center gap-3">
        <div className="flex-1"><p className="text-lg font-bold">{i.title}{i.subject && <Pill>{SUBJECT_LABEL[i.subject]}</Pill>}</p>{i.detail && <p className="text-slate-600">{i.detail}</p>}{i.minutes && <p className="text-sm text-slate-500">약 {i.minutes}분</p>}</div>
        {done ? <Pill tone="green">끝!</Pill> : <Btn onClick={start}>{i.status === "in_progress" ? "이어서" : "시작"}</Btn>}
        {!done && i.kind !== "study" && i.kind !== "arith" && i.kind !== "wrong_review" && i.kind !== "reflection" && <Btn kind="sub" onClick={async () => { await api("item.complete", { id: i.id }); reload(); }}>했어요</Btn>}
      </div>
    </Card>
  );
}

// ---------- 열린 화면들 ----------
function Open({ open, api, onClose, say }: Any) {
  const [stage, setStage] = useState<string>(open.type === "arith" ? "arith" : "before");
  const item = open.item;
  if (stage === "before") return <Checkin phase="before" item={item} api={api} onDone={() => setStage("work")} />;
  if (stage === "work") return <Work item={item} api={api} onFinish={() => setStage("after")} onClose={onClose} say={say} />;
  if (stage === "after") return <Checkin phase="after" item={item} api={api} onDone={async () => { await api("item.complete", { id: item.id }); say("오늘 공부 끝! 멋져요"); onClose(); }} />;
  if (stage === "arith") return <Arith item={item} api={api} onClose={async (finished: boolean) => { if (finished) await api("item.complete", { id: item.id }); onClose(); }} />;
  return null;
}

function Checkin({ phase, item, api, onDone }: Any) {
  const [prompts, setPrompts] = useState<Any[] | null>(null);
  const [ans, setAns] = useState<Record<string, Any>>({});
  useEffect(() => {
    api("prompts", { phase }).then((all: Any[]) => {
      // 매번 전부 묻지 않고 상황에 맞게 1~3개만
      const n = phase === "before" ? 2 : 3;
      const pool = [...all].sort(() => Math.random() - 0.5).slice(0, n);
      if (phase === "after") { const must = all.find((p) => p.code === "a_vs"); if (must && !pool.includes(must)) pool[0] = must; }
      setPrompts(pool);
    });
  }, [phase, api]);
  if (!prompts) return null;
  const title = phase === "before" ? "시작하기 전에" : "끝내고 나서";
  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">{title}</h2>
      <p className="mb-3 text-slate-600">{item.title} · 짧게만 답해요. 건너뛰어도 괜찮아요.</p>
      {prompts.map((p) => (
        <Card key={p.code} className="mb-3">
          <p className="mb-2 text-lg font-semibold">{p.text}</p>
          {p.kind === "scale" && <div className="flex gap-2">{Array.from({ length: p.options.max }, (_, i) => i + 1).map((v) => <button key={v} onClick={() => setAns({ ...ans, [p.code]: v })} className={`min-h-14 flex-1 rounded-xl px-1 text-base ${ans[p.code] === v ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{p.options.labels?.[v - 1] ?? v}</button>)}</div>}
          {p.kind === "choice" && <div className="flex flex-wrap gap-2">{p.options.choices.map((c: string) => <button key={c} onClick={() => setAns({ ...ans, [p.code]: c })} className={`min-h-12 rounded-xl px-4 ${ans[p.code] === c ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{c}</button>)}</div>}
          {p.kind === "text" && <input className={inputCls} value={ans[p.code] ?? ""} onChange={(e) => setAns({ ...ans, [p.code]: e.target.value })} placeholder="짧게 써 봐요" />}
        </Card>
      ))}
      <div className="flex gap-2">
        <Btn onClick={async () => { if (Object.keys(ans).length) await api("checkin.save", { phase, schedule_item_id: item.id, subject: item.subject, unit_id: item.unit_id, answers: ans }); onDone(); }}>{phase === "before" ? "공부 시작" : "저장하고 끝내기"}</Btn>
        <Btn kind="ghost" onClick={onDone}>건너뛰기</Btn>
      </div>
    </div>
  );
}

function Work({ item, api, onFinish, onClose, say }: Any) {
  const [a, setA] = useState<Any>(null);
  useEffect(() => { if (item.assignment_id) api("assignment.get", { id: item.assignment_id }).then(setA); }, [item, api]);
  return (
    <div>
      <h2 className="text-2xl font-bold">{item.title}</h2>
      {item.detail && <p className="mb-3 text-lg text-slate-600">{item.detail}</p>}
      {item.assignment_id && !a && <p>불러오는 중…</p>}
      {a && <Assignment a={a} api={api} say={say} reloadA={() => api("assignment.get", { id: item.assignment_id }).then(setA)} />}
      {!item.assignment_id && <Card>공부할 교재와 범위는 위에 적혀 있어요. 다 했으면 아래 버튼을 눌러요.</Card>}
      <div className="mt-4 flex gap-2"><Btn onClick={onFinish}>다 했어요</Btn><Btn kind="sub" onClick={onClose}>나중에 이어서</Btn></div>
    </div>
  );
}

function Assignment({ a, api, say, reloadA }: Any) {
  const { assignment: as, questions, contents, results, material } = a;
  const submitted = a.attempts.length > 0;
  const [ans, setAns] = useState<Record<string, Any>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const { busy, run } = useAsync();
  return (
    <div>
      {material && <p className="mb-2 text-slate-600">교재: {material.title} {as.pages && `· ${as.pages}`}</p>}
      {as.instructions && <Card className="mb-3 whitespace-pre-wrap">{as.instructions}</Card>}
      {contents.map((c: Any) => <Card key={c.id} className="mb-3"><h3 className="mb-1 text-lg font-bold">{c.title}</h3><div className="whitespace-pre-wrap text-lg leading-relaxed">{c.body}</div>{c.source_ref && <p className="mt-1 text-sm text-slate-500">{c.source_ref}</p>}</Card>)}
      {as.mode === "online" && questions.map((q: Any, idx: number) => {
        const r = results.find((x: Any) => x.question_id === q.id);
        return (
          <Card key={q.id} className="mb-3">
            <p className="mb-2 text-lg font-semibold">{idx + 1}. {q.prompt}</p>
            {q.data?.text && <p className="mb-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3">{q.data.text}</p>}
            {q.data?.table && <table className="mb-2 w-full border text-center">{q.data.table.map((row: string[], ri: number) => <tr key={ri}>{row.map((c, ci) => <td key={ci} className="border p-1">{c}</td>)}</tr>)}</table>}
            <QInput q={q} v={ans[q.id]} set={(v: Any) => setAns({ ...ans, [q.id]: v })} locked={submitted} />
            {submitted && r && <p className="mt-2 text-lg">{r.pending ? "⏳ 부모님이 확인하는 중" : r.correct ? "⭕ 맞았어요" : "❌ 다시 살펴봐요 (오답 탭)"}</p>}
            <button className="mt-1 text-sm text-slate-400 underline" onClick={async () => { await api("question.flag", { question_id: q.id }); say("부모님께 알렸어요"); }}>문제가 이상해요</button>
          </Card>
        );
      })}
      {as.mode === "online" && !submitted && <Btn disabled={busy} onClick={() => run(async () => { const r = await api("assignment.submit_online", { assignment_id: as.id, answers: questions.map((q: Any) => ({ question_id: q.id, answer: ans[q.id] ?? null })) }); say(`${r.total}문제 중 ${r.correct}개 맞았어요`); reloadA(); })}>제출하기</Btn>}
      {as.mode === "paper" && (
        <Card>
          <p className="mb-2 text-lg font-semibold">{submitted ? "사진을 냈어요. 부모님이 채점해요." : "종이에 푼 풀이를 사진으로 찍어요"}</p>
          {!submitted && <>
            <input type="file" accept="image/*" capture="environment" multiple onChange={async (e) => { const fs = [...(e.target.files ?? [])]; const out = []; for (const f of fs) out.push(await shrinkPhoto(f)); setPhotos([...photos, ...out]); e.target.value = ""; }} />
            <div className="mt-2 flex flex-wrap gap-2">{photos.map((p, i) => <div key={i} className="relative"><img src={p} alt="" className="h-24 rounded-lg" /><button className="absolute right-0 top-0 rounded-full bg-black/60 px-2 text-white" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>×</button></div>)}</div>
            <div className="mt-3"><Btn disabled={!photos.length || busy} onClick={() => run(async () => { await api("assignment.submit_paper", { assignment_id: as.id, photos }); setPhotos([]); say("사진을 냈어요"); reloadA(); })}>사진 제출</Btn></div>
          </>}
        </Card>
      )}
    </div>
  );
}

function QInput({ q, v, set, locked }: Any) {
  const choices: string[] = q.choices?.options ?? q.choices ?? [];
  if (q.qtype === "mc" || q.qtype === "choice") {
    const multi = q.data?.multi;
    return <div className="grid gap-2">{choices.map((c: string, i: number) => {
      const on = multi ? (v ?? []).includes(i) : v === i;
      return <button key={i} disabled={locked} onClick={() => set(multi ? (on ? v.filter((x: number) => x !== i) : [...(v ?? []), i]) : i)} className={`min-h-12 rounded-xl px-4 text-left text-lg ${on ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{i + 1}. {c}</button>;
    })}</div>;
  }
  if (q.qtype === "classify") {
    const cats: string[] = q.data?.categories ?? [];
    return <div className="grid gap-2">{choices.map((c: string) => <div key={c} className="flex items-center gap-2"><span className="flex-1 text-lg">{c}</span><select disabled={locked} className={inputCls + " w-48"} value={v?.[c] ?? ""} onChange={(e) => set({ ...(v ?? {}), [c]: e.target.value })}><option value="">고르기</option>{cats.map((k) => <option key={k}>{k}</option>)}</select></div>)}</div>;
  }
  if (q.qtype === "steps") {
    const n = q.data?.steps ?? 2;
    return <div className="grid gap-2">{Array.from({ length: n }, (_, i) => <input key={i} disabled={locked} className={inputCls} placeholder={`${i + 1}단계`} value={v?.[i] ?? ""} onChange={(e) => { const nv = [...(v ?? [])]; nv[i] = e.target.value; set(nv); }} />)}</div>;
  }
  if (q.qtype === "essay" || q.qtype === "data" || q.qtype === "sentence") return <textarea disabled={locked} rows={q.qtype === "sentence" ? 2 : 5} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="내 생각을 써 봐요" />;
  return <input disabled={locked} className={inputCls} value={v ?? ""} onChange={(e) => set(e.target.value)} placeholder="답" />;
}

// ---------- 기초연산 ----------
function Arith({ api, onClose }: Any) {
  const [s, setS] = useState<Any>(null);
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [fb, setFb] = useState<string | null>(null);
  const [t0] = useState(Date.now());
  const [res, setRes] = useState<Any>(null);
  useEffect(() => { api("arith.start").then((x: Any) => { setS(x); const done = new Set(x.answers.filter((a: Any) => a.correct).map((a: Any) => a.i)); let k = 0; while (done.has(k)) k++; setI(k); }); }, [api]);
  if (!s) return <p>불러오는 중…</p>;
  if (res) return <Card><h2 className="text-2xl font-bold">연습 끝!</h2><p className="my-2 text-xl">{res.total}문제 중 {res.correct}개 맞혔고, 한 번에 맞힌 건 {res.first_try_correct}개예요.</p><Btn onClick={() => onClose(true)}>오늘 화면으로</Btn></Card>;
  async function submit() {
    const r = await api("arith.answer", { session_id: s.id, index: i, answer: val });
    if (r.correct) {
      setFb("⭕"); setVal("");
      setTimeout(async () => {
        setFb(null);
        if (i + 1 >= s.total) setRes(await api("arith.finish", { session_id: s.id, seconds: Math.round((Date.now() - t0) / 1000) }));
        else setI(i + 1);
      }, 500);
    } else setFb("다시 한 번 계산해 봐요");
  }
  return (
    <div className="text-center">
      <p className="text-slate-500">{i + 1} / {s.total}</p>
      <p className="my-6 text-5xl font-bold tracking-wide">{s.problems[i]} = ?</p>
      <input inputMode="text" autoFocus className={inputCls + " mx-auto max-w-xs text-center text-3xl"} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && val && submit()} />
      <div className="mt-3 flex justify-center gap-2"><Btn kind="sub" onClick={() => setVal((v) => (v.startsWith("-") ? v.slice(1) : "-" + v))}>＋/－ 바꾸기</Btn><Btn disabled={!val} onClick={submit}>확인</Btn></div>
      {fb && <p className="mt-4 text-2xl">{fb}</p>}
      <div className="mt-8"><Btn kind="ghost" onClick={() => onClose(false)}>나중에 이어서</Btn></div>
    </div>
  );
}

// ---------- 오답 ----------
function Wrong({ api, say, reload }: Any) {
  const [list, setList] = useState<Any[] | null>(null);
  const load = useCallback(() => api("wrong.list").then(setList), [api]);
  useEffect(() => { load(); }, [load]);
  if (!list) return <p className="p-6 text-center">불러오는 중…</p>;
  const todo = list.filter((w) => ["wrong_confirmed", "retry_waiting", "remedial_needed", "reviewing"].includes(w.status) || w.reviewDue);
  const waiting = list.filter((w) => w.status === "retry_submitted");
  return (
    <>
      <h1 className="text-2xl font-bold">틀린 문제 다시 보기</h1>
      <p className="mb-3 text-slate-600">틀린 건 괜찮아요. 왜 틀렸는지 알고 고치면 실력이 커져요.</p>
      {!todo.length && !waiting.length && <Card>지금 다시 볼 문제가 없어요. 🎉</Card>}
      {todo.map((w) => <WrongCard key={w.id} w={w} api={api} say={say} reload={() => { load(); reload(); }} />)}
      {waiting.length > 0 && <><H>부모님이 확인하는 중</H>{waiting.map((w) => <Card key={w.id} className="mb-2">{w.question?.prompt ?? "문제"} <Pill tone="amber">확인 중</Pill></Card>)}</>}
    </>
  );
}

function WrongCard({ w, api, say, reload }: Any) {
  const [cause, setCause] = useState<string>(w.my_cause?.cause ?? "");
  const [memo, setMemo] = useState("");
  const [sol, setSol] = useState<Any>(null);
  const [ans, setAns] = useState<Any>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const { busy, run } = useAsync();
  const q = w.retry_question ?? w.question;
  const canSol = ["remedial_needed", "resolved", "retained"].includes(w.status);
  async function retry(extra: Any = {}) {
    const r: Any = await run<Any>(() => api("wrong.retry", { wrong_id: w.id, answer: ans, photos: photos.length ? photos : undefined, ...extra }));
    if (!r) return;
    if (r.pending) say("제출했어요. 부모님이 확인해요");
    else if (r.correct) say(r.next === "retry_original" ? "맞았어요! 이제 처음 문제에 다시 도전해요" : "맞았어요! 스스로 고쳤어요 👏");
    else say("아직이에요. 해설과 보충 설명을 보고 다시 해 봐요");
    reload();
  }
  return (
    <Card className="mb-3">
      <div className="mb-1 flex items-center justify-between"><Pill tone={w.status === "remedial_needed" ? "rose" : "indigo"}>{w.reviewDue ? "복습할 시간" : STATUS_LABEL[w.status]}</Pill><span className="text-slate-500">{SUBJECT_LABEL[w.subject]}</span></div>
      <p className="text-lg font-semibold">{q?.prompt ?? "교재 문제"}</p>
      {q?.qtype === "paper" && <p className="text-slate-600">교재 {q.page ? `${q.page}쪽 ` : ""}{q.number}번 문제를 종이에 다시 풀어요</p>}
      {w.first_answer && <p className="mt-1 text-slate-600">내가 쓴 답: {typeof w.first_answer === "object" ? JSON.stringify(w.first_answer) : String(w.first_answer)}</p>}
      {w.feedback.map((f: Any, i: number) => <p key={i} className="mt-2 rounded-lg bg-amber-50 p-2">💬 {f.body}</p>)}
      <div className="mt-3">
        <p className="mb-1 font-semibold">왜 틀렸다고 생각해요?</p>
        <div className="flex flex-wrap gap-2">{Object.entries(CAUSE_LABEL).map(([k, l]) => <button key={k} onClick={() => setCause(k)} className={`min-h-11 rounded-full px-3 ${cause === k ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{l}</button>)}</div>
        {cause && cause !== w.my_cause?.cause && <div className="mt-2 flex gap-2"><input className={inputCls} placeholder="한마디 (안 써도 돼요)" value={memo} onChange={(e) => setMemo(e.target.value)} /><Btn kind="sub" onClick={async () => { await api("wrong.cause", { wrong_id: w.id, cause, memo: memo || null }); say("기록했어요"); reload(); }}>저장</Btn></div>}
      </div>
      {canSol && <div className="mt-3">{!sol ? <Btn kind="sub" onClick={async () => setSol(await api("wrong.solution", { wrong_id: w.id }))}>해설 보기</Btn> : (
        <div className="rounded-xl bg-sky-50 p-3"><p className="whitespace-pre-wrap">{sol.explanation ?? "해설이 아직 없어요"}</p>{sol.remediation?.content && <><h4 className="mt-2 font-bold">{sol.remediation.content.title}</h4><p className="whitespace-pre-wrap">{sol.remediation.content.body}</p></>}{sol.remediation?.note && <p className="mt-1 text-slate-600">{sol.remediation.note}</p>}</div>)}</div>}
      <div className="mt-3 rounded-xl bg-slate-50 p-3">
        <p className="mb-2 font-semibold">{w.status === "remedial_needed" ? "보충 문제에 도전" : "다시 풀어 봐요"}</p>
        {q?.qtype === "paper" ? (
          <><input type="file" accept="image/*" capture="environment" multiple onChange={async (e) => { const out = []; for (const f of [...(e.target.files ?? [])]) out.push(await shrinkPhoto(f)); setPhotos([...photos, ...out]); e.target.value = ""; }} /><div className="mt-2 flex gap-2">{photos.map((p, i) => <img key={i} src={p} alt="" className="h-20 rounded" />)}</div></>
        ) : <QInput q={q} v={ans} set={setAns} />}
        <div className="mt-2"><Btn disabled={busy || (q?.qtype === "paper" ? !photos.length : ans === null || ans === "")} onClick={() => retry()}>제출</Btn></div>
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
      <div className="mb-3 flex gap-2"><Btn kind={period === "weekly" ? "main" : "sub"} onClick={() => setPeriod("weekly")}>이번 주</Btn><Btn kind={period === "monthly" ? "main" : "sub"} onClick={() => setPeriod("monthly")}>이번 달</Btn></div>
      {cur && <p className="mb-2 text-slate-600">{cur.reflection ? "써 둔 걸 고칠 수 있어요. 고치기 전 글은 남아 있어요." : "생각나는 것만 짧게 써도 돼요."}</p>}
      {prompts.map((p) => <Field key={p.code} label={p.text}><textarea rows={2} className={inputCls} value={ans[p.code] ?? ""} onChange={(e) => setAns({ ...ans, [p.code]: e.target.value })} /></Field>)}
      <Btn disabled={!Object.values(ans).some((v) => v?.trim())} onClick={async () => { await api("reflection.save", { period, period_start: cur.period_start, answers: ans }); say("저장했어요"); load(); }}>저장</Btn>
      {past.length > 0 && <><H>지난 기록</H>{past.map((r) => <Card key={r.id} className="mb-2"><p className="font-semibold">{r.period_start}</p>{Object.entries(r.answers).map(([k, v]) => v ? <p key={k} className="text-slate-700">· {prompts.find((p) => p.code === k)?.text ?? ""} → {String(v)}</p> : null)}</Card>)}</>}
    </>
  );
}

// ---------- 보상 ----------
function Rewards({ api, say }: Any) {
  const [d, setD] = useState<Any>(null);
  const [x, setX] = useState<Any>(null);
  const load = useCallback(async () => { setD(await api("rewards")); setX(await api("xp")); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!d || !x) return null;
  const label = (c: string) => x.rules.find((r: Any) => r.code === c)?.label ?? c;
  return (
    <>
      <Card className="text-center"><p className="text-slate-600">내 경험치</p><p className="text-5xl font-bold text-indigo-700">{d.xp.balance}</p></Card>
      <H>받을 수 있는 보상</H>
      {d.rewards.map((r: Any) => <Card key={r.id} className="mb-2 flex items-center gap-3"><div className="flex-1"><b>{r.name}</b><p className="text-slate-500">{r.cost} 경험치</p></div><Btn disabled={d.xp.balance < r.cost} onClick={async () => { await api("reward.claim", { reward_id: r.id }); say("부모님께 알렸어요"); load(); }}>받기</Btn></Card>)}
      {d.claims.length > 0 && <><H>신청 기록</H>{d.claims.map((c: Any) => <p key={c.id}>{c.created_at.slice(0, 10)} · <Pill tone={c.status === "approved" ? "green" : c.status === "rejected" ? "rose" : "amber"}>{{ pending: "기다리는 중", approved: "받았어요", rejected: "다음에" }[c.status as string]}</Pill></p>)}</>}
      <H>최근 경험치</H>
      {x.recent.map((e: Any, i: number) => <p key={i} className="text-slate-700">{e.date} · {label(e.code)} +{e.xp}</p>)}
    </>
  );
}
