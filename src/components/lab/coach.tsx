"use client";
// 시윤랩 AI 코치(늦은 답변). 아이가 질문 + 내 생각을 남기면 규칙 코치가 바로 한 마디 하고,
// AI 답은 나중에 오며 부모님이 확인한 뒤에만 보인다.
// 화면은 대화창 대신 "질문 카드" 하나씩: 새 질문이 맨 위, 지난 질문은 접혀 있다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Field, inputCls } from "@/components/ui";
import { fmtDay, STATUS_LABEL } from "@/lib/lab";
import { Panel } from "./bits";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;

export const COACH_LABEL: Record<string, string> = { question: "질문 코치", planning: "계획 코치", execution: "실행 코치", reflection: "회고 코치" };
const STARTERS: [string, string][] = [
  ["아이디어가 막힐 때", "이걸 알아보려면 무엇부터 질문해야 할까?"],
  ["실행하다 막힐 때", "이 문제가 생긴 이유를 어떻게 확인할 수 있을까?"],
  ["결과를 정리할 때", "내 예상과 실제 결과가 어떻게 다른지 비교하려면 뭘 봐야 해?"],
];

// ---------- 대화 → 질문 카드 ----------
export type Card = { id: string; topic: string; coach: string; q: string; thought: string | null; at: string; rules: Any[]; answers: Any[]; state: "answered" | "checking" | "talk" | "waiting" };
export function toCards(threads: Any[]): Card[] {
  const cards: Card[] = [];
  for (const t of threads ?? []) {
    const ms = [...t.messages].sort((a: Any, b: Any) => String(a.created_at).localeCompare(String(b.created_at)));
    const byId: Record<string, Card> = {};
    let last: Card | null = null;
    for (const m of ms) {
      if (m.role === "child") {
        const [q, thought] = String(m.body).split("\n\n내 생각: ");
        last = { id: m.id, topic: t.project_title ?? t.idea_title ?? "궁금한 것", coach: t.coach, q, thought: thought ?? null, at: m.created_at, rules: [], answers: [], state: "waiting" };
        byId[m.id] = last; cards.push(last);
        continue;
      }
      let c = (m.reply_to && byId[m.reply_to]) || last;
      // 예전 반려 메시지(reply_to 없음): 질문과 같은 때 생긴 규칙 말이 아니면, 반려된 답이 있는 질문에 붙인다
      if (!m.reply_to && m.role === "rule" && c && c.at !== m.created_at) {
        const rej = ms.find((x: Any) => x.role === "ai" && x.status === "rejected" && x.reply_to && byId[x.reply_to] && !byId[x.reply_to].rules.some((r) => r.created_at !== byId[x.reply_to].at));
        if (rej) c = byId[rej.reply_to];
      }
      if (!c) continue;
      (m.role === "ai" ? c.answers : c.rules).push(m);
    }
  }
  for (const c of cards) {
    const shown = c.answers.some((a) => a.status === "visible");
    const pending = c.answers.some((a) => a.status !== "visible" && a.status !== "rejected");
    const rejected = c.answers.some((a) => a.status === "rejected");
    c.state = shown ? "answered" : pending ? "checking" : rejected ? "talk" : "waiting";
  }
  return cards.sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
const STATE: Record<Card["state"], [string, string]> = {
  answered: ["답 왔어", "bg-violet-100 text-violet-800"],
  checking: ["부모님 확인 중", "bg-amber-100 text-amber-800"],
  talk: ["부모님이 이야기해 줄 거야", "bg-slate-200 text-slate-700"],
  waiting: ["답 기다리는 중", "bg-slate-100 text-slate-600"],
};
const PARENT_STATE: Record<Card["state"], string> = { answered: "답 승인함", checking: "확인 필요", talk: "반려함", waiting: "초안 기다림" };

function QuestionCard({ c, open, onToggle, parent, fresh }: { c: Card; open: boolean; onToggle: () => void; parent?: boolean; fresh?: boolean }) {
  const [label, tone] = STATE[c.state];
  const answers = c.answers.filter((a) => a.status === "visible");
  return (
    <div className={`rounded-2xl bg-white ring-1 ${fresh ? "ring-2 ring-teal-400" : "ring-slate-200"}`}>
      <button onClick={onToggle} className="block w-full px-4 pt-3 text-left">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-md px-2 py-0.5 font-bold ${tone}`}>{parent ? PARENT_STATE[c.state] : label}</span>
          <span className="text-slate-500">{c.topic} · {COACH_LABEL[c.coach]}</span>
          <span className="ml-auto text-slate-400">{fmtDay(c.at)} {open ? "▲" : "▼"}</span>
        </div>
        <p className={`mt-1.5 font-semibold text-slate-900 ${open ? "" : "line-clamp-2"}`}>Q. {c.q}</p>
      </button>
      <div className="px-4 pb-3">
        {open && c.thought && <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-sm text-slate-600">{parent ? "아이 생각" : "내 생각"}: {c.thought}</p>}
        {open && c.rules.map((r) => <div key={r.id} className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-teal-950 ring-1 ring-teal-200"><p className="text-xs font-bold text-teal-700">질문 코치</p><p className="whitespace-pre-wrap">{r.body}</p></div>)}
        {answers.map((a) => <div key={a.id} className="mt-2 rounded-xl bg-violet-50 px-3 py-2 ring-1 ring-violet-200"><p className="text-xs font-bold text-violet-700">AI 코치{parent ? " · 승인됨" : ""}</p><p className="whitespace-pre-wrap">{a.body}</p></div>)}
        {open && parent && c.answers.filter((a) => a.status === "rejected").map((a) => <p key={a.id} className="mt-2 text-sm text-slate-400">반려한 답: {a.body}</p>)}
        {!open && c.state !== "answered" && <p className="mt-1 text-sm text-slate-400">눌러서 코치 한 마디 보기</p>}
      </div>
    </div>
  );
}

function CardList({ cards, parent, fresh }: { cards: Card[]; parent?: boolean; fresh?: string | null }) {
  const [filter, setFilter] = useState<"all" | "answered" | "wait">("all");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [limit, setLimit] = useState(6);
  const n = { all: cards.length, answered: cards.filter((c) => c.state === "answered").length, wait: cards.filter((c) => c.state !== "answered").length };
  const shown = cards.filter((c) => filter === "all" || (filter === "answered" ? c.state === "answered" : c.state !== "answered"));
  return (
    <>
      <div className="mb-2 flex gap-1.5">
        {([["all", "전체"], ["answered", parent ? "승인함" : "답 온 것"], ["wait", parent ? "진행 중" : "기다리는 것"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setFilter(k); setLimit(6); }} className={`min-h-10 rounded-xl px-3 text-sm font-semibold ${filter === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{l} {n[k]}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="rounded-2xl bg-white p-5 text-slate-500 ring-1 ring-slate-200">{parent ? "해당하는 질문이 없어요." : "여기는 아직 비어 있어."}</p> : (
        <div className="grid gap-2">
          {shown.slice(0, limit).map((c) => <QuestionCard key={c.id} c={c} parent={parent} fresh={c.id === fresh} open={open[c.id] ?? c.id === fresh} onToggle={() => setOpen({ ...open, [c.id]: !(open[c.id] ?? c.id === fresh) })} />)}
          {shown.length > limit && <button onClick={() => setLimit(limit + 6)} className="min-h-11 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">지난 질문 더 보기 ({shown.length - limit}개 더)</button>}
        </div>
      )}
    </>
  );
}

export function CoachTab({ api, say }: { api: Api; say: Say }) {
  const [threads, setThreads] = useState<Any[] | null>(null);
  const [projects, setProjects] = useState<Any[]>([]);
  const [pid, setPid] = useState("");
  const [q, setQ] = useState("");
  const [thought, setThought] = useState("");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);
  const [view, setView] = useState<"ask" | "list" | null>(null); // 세로 화면에서만 쓰는 탭
  const load = useCallback(() => { api("coach.list").then(setThreads).catch((e) => say(e.message)); }, [api, say]);
  useEffect(() => { load(); api("project.list").then((r: Any[]) => setProjects(r.filter((p) => !["rejected"].includes(p.status)))).catch(() => {}); }, [load, api]);
  const cards = toCards(threads ?? []);
  const waiting = cards.filter((c) => c.state === "waiting" || c.state === "checking").length;
  const just = fresh ? cards.find((c) => c.id === fresh) : null;
  const v = view ?? (cards.length ? "list" : "ask");
  const answered = cards.filter((c) => c.state === "answered").length;
  return (
    <>
      <h1 className="text-2xl font-extrabold">AI 코치</h1>
      <p className="text-slate-500">코치는 답을 대신 써 주지 않아. 네 생각을 먼저 말하면, 다음에 생각해 볼 질문을 줘.</p>
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 lg:hidden">
        <button onClick={() => setView("ask")} className={`min-h-12 rounded-xl font-bold ${v === "ask" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>+ 새로 물어보기</button>
        <button onClick={() => setView("list")} className={`min-h-12 rounded-xl font-bold ${v === "list" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>내 질문 {cards.length}{answered > 0 && <span className="ml-1 rounded-md bg-violet-100 px-1.5 text-sm text-violet-800">답 {answered}</span>}</button>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className={`${v === "ask" ? "" : "hidden"} lg:sticky lg:top-20 lg:block`}>
          <Panel>
            <Field label="어떤 프로젝트 이야기야?">
              <select className={inputCls} value={pid} onChange={(e) => setPid(e.target.value)}>
                <option value="">프로젝트 없이 (아이디어·궁금한 것)</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title} ({STATUS_LABEL[p.status]})</option>)}
              </select>
            </Field>
            <Field label="물어보고 싶은 것 *"><textarea rows={2} className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="한 번에 하나만" /></Field>
            <Field label="내 생각은? (먼저 적어 보면 더 좋은 질문이 와)"><textarea rows={2} className={inputCls} value={thought} onChange={(e) => setThought(e.target.value)} placeholder="내가 짐작하는 답, 해 본 것, 막힌 곳" /></Field>
            {!q && <div className="mb-3 flex flex-wrap gap-1.5">{STARTERS.map(([w, s]) => <button key={w} onClick={() => setQ(s)} className="rounded-xl bg-slate-100 px-3 py-2 text-left text-sm text-slate-700"><b className="block text-xs text-slate-500">{w}</b>{s}</button>)}</div>}
            <Btn disabled={busy || !q.trim()} onClick={async () => { setBusy(true); try { const r = await api("coach.ask", { project_id: pid || null, question: q, my_thought: thought }); setQ(""); setThought(""); setFresh(r.id); setView("list"); load(); } catch (e) { say((e as Error).message); } finally { setBusy(false); } }}>질문 남기기</Btn>
            <p className="mt-2 text-sm text-slate-500">AI 답은 바로 오지 않아. 부모님이 확인한 뒤에 보여. {waiting > 0 && `지금 기다리는 질문 ${waiting}개 (최대 5개)`}</p>
            {just && (
              <div className="mt-3 hidden rounded-2xl lg:block bg-teal-50 p-3 ring-1 ring-teal-200">
                <p className="text-sm font-bold text-teal-800">질문을 남겼어! 코치 한 마디</p>
                {just.rules.map((r) => <p key={r.id} className="mt-1 whitespace-pre-wrap text-teal-950">{r.body}</p>)}
                <button onClick={() => setFresh(null)} className="mt-2 text-sm font-semibold text-teal-700">닫기</button>
              </div>
            )}
          </Panel>
        </div>
        <div className={`${v === "list" ? "" : "hidden"} lg:block`}>
          <h2 className="mb-2 hidden text-lg font-bold text-slate-800 lg:block">내 질문</h2>
          {just && <p className="mb-2 rounded-xl bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800 ring-1 ring-teal-200 lg:hidden">질문을 남겼어! 맨 위 카드에서 코치 한 마디를 봐.</p>}
          {!threads ? <p className="p-8 text-center text-slate-400">불러오는 중…</p> : cards.length === 0 ? <Panel><p className="text-slate-600">아직 남긴 질문이 없어.</p></Panel> : <CardList cards={cards} fresh={fresh} />}
        </div>
      </div>
    </>
  );
}

// ---------- 부모: 답 초안 확인 ----------
export function CoachReview({ api, say }: { api: Api; say: Say }) {
  const [d, setD] = useState<Any>(null);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const load = useCallback(() => { api("coach.queue").then(setD).catch((e) => say(e.message)); }, [api, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <p className="p-6 text-slate-400">불러오는 중…</p>;
  const decide = async (id: string, action: string, body?: string) => {
    try { await api("coach.decide", { message_id: id, action, body, note: action === "reject" ? edit[`n-${id}`] : undefined }); say(action === "approve" ? "아이에게 보였어요" : "반려했어요"); load(); } catch (e) { say((e as Error).message); }
  };
  const cards = toCards(d.threads);
  const todo = cards.filter((c) => c.state === "checking").reverse(); // 오래된 것부터 확인
  const rest = cards.filter((c) => c.state !== "checking");
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">답 기다리는 질문</p><p className="text-3xl font-extrabold">{d.waiting}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">확인 기다리는 답</p><p className="text-3xl font-extrabold">{d.pending}</p></div>
      </div>
      {d.waiting > d.pending && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200">답 초안이 필요한 질문이 있어요. Claude 스레드에서 &ldquo;AI 요청 처리해줘&rdquo;라고 하시면 초안을 만들어 둡니다.</p>}
      <p className="mt-3 text-sm text-slate-500">AI 답은 승인해야 아이에게 보여요. 고쳐서 승인할 수 있고, 반려하면 아이에게는 &ldquo;부모님이 직접 이야기해 주실 거야&rdquo;처럼 남길 말이 보여요.</p>
      {todo.length > 0 && <h3 className="mb-2 mt-5 font-bold">확인할 답 {todo.length}개</h3>}
      <div className="grid gap-3">
        {todo.map((c) => (
          <div key={c.id} className="rounded-2xl bg-white p-4 ring-2 ring-violet-300">
            <p className="text-xs text-slate-500">{c.topic} · {COACH_LABEL[c.coach]} · {fmtDay(c.at)}</p>
            <p className="mt-1 font-semibold">Q. {c.q}</p>
            {c.thought && <p className="mt-1 rounded-lg bg-slate-50 px-3 py-1.5 text-sm text-slate-600">아이 생각: {c.thought}</p>}
            {c.rules.map((r) => <p key={r.id} className="mt-1 text-sm text-teal-800">질문 코치: {r.body}</p>)}
            {c.answers.filter((m) => m.status === "pending_approval").map((m) => (
              <div key={m.id} className="mt-2">
                <p className="text-xs font-bold text-violet-700">AI 답 초안</p>
                <textarea rows={4} className={`${inputCls} mt-1 text-base`} value={edit[m.id] ?? m.body} onChange={(e) => setEdit({ ...edit, [m.id]: e.target.value })} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Btn size="sm" onClick={() => decide(m.id, "approve", edit[m.id])}>{edit[m.id] != null && edit[m.id] !== m.body ? "고친 대로 승인" : "승인"}</Btn>
                  <input className={`${inputCls} flex-1 py-2 text-base`} placeholder="반려할 때 아이에게 남길 말 (선택)" value={edit[`n-${m.id}`] ?? ""} onChange={(e) => setEdit({ ...edit, [`n-${m.id}`]: e.target.value })} />
                  <Btn size="sm" kind="warn" onClick={() => decide(m.id, "reject")}>반려</Btn>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <h3 className="mb-2 mt-6 font-bold">지난 질문</h3>
      {rest.length === 0 ? <p className="rounded-2xl bg-white p-5 text-slate-500">아직 없어요.</p> : <CardList cards={rest} parent />}
    </>
  );
}
