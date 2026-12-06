"use client";
// 시윤랩 AI 코치(늦은 답변). 아이가 질문 + 내 생각을 남기면 규칙 코치가 바로 한 마디 하고,
// AI 답은 나중에 오며 부모님이 확인한 뒤에만 보인다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Field, inputCls } from "@/components/ui";
import { fmtDay, STATUS_LABEL } from "@/lib/lab";
import { Panel, Title } from "./bits";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;

export const COACH_LABEL: Record<string, string> = { question: "질문 코치", planning: "계획 코치", execution: "실행 코치", reflection: "회고 코치" };
const STARTERS: [string, string][] = [
  ["아이디어가 막힐 때", "이걸 알아보려면 무엇부터 질문해야 할까?"],
  ["실행하다 막힐 때", "이 문제가 생긴 이유를 어떻게 확인할 수 있을까?"],
  ["결과를 정리할 때", "내 예상과 실제 결과가 어떻게 다른지 비교하려면 뭘 봐야 해?"],
];

export function Bubble({ m, parent }: { m: Any; parent?: boolean }) {
  const [q, thought] = m.role === "child" ? String(m.body).split("\n\n내 생각: ") : [m.body, null];
  if (m.role === "child") return (
    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-white">
      <p className="whitespace-pre-wrap">{q}</p>
      {thought && <p className="mt-1.5 rounded-lg bg-white/10 px-2 py-1 text-sm text-slate-200">{parent ? "아이 생각" : "내 생각"}: {thought}</p>}
      <p className="mt-1 text-right text-xs text-slate-400">{fmtDay(m.created_at)}{m.status === "waiting" ? " · 답 기다리는 중" : ""}</p>
    </div>
  );
  if (m.role === "rule") return <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-teal-50 px-4 py-3 text-teal-950 ring-1 ring-teal-200"><p className="text-xs font-bold text-teal-700">질문 코치</p><p className="whitespace-pre-wrap">{m.body}</p></div>;
  if (m.status === "visible") return <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-slate-200"><p className="text-xs font-bold text-violet-700">AI 코치{parent ? " · 승인됨" : ""}</p><p className="whitespace-pre-wrap">{m.body}</p></div>;
  if (!parent) return m.status === "rejected" ? null : <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-slate-500">AI 코치 답이 도착했어. 부모님이 확인하고 있어.</div>;
  return null; // 부모 화면의 승인 대기 답은 따로 그린다
}

export function CoachTab({ api, say }: { api: Api; say: Say }) {
  const [threads, setThreads] = useState<Any[] | null>(null);
  const [projects, setProjects] = useState<Any[]>([]);
  const [pid, setPid] = useState("");
  const [q, setQ] = useState("");
  const [thought, setThought] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api("coach.list").then(setThreads).catch((e) => say(e.message)); }, [api, say]);
  useEffect(() => { load(); api("project.list").then((r: Any[]) => setProjects(r.filter((p) => !["rejected"].includes(p.status)))).catch(() => {}); }, [load, api]);
  const waiting = (threads ?? []).flatMap((t) => t.messages).filter((m: Any) => m.role === "child" && m.status === "waiting").length;
  return (
    <>
      <h1 className="text-2xl font-extrabold">AI 코치</h1>
      <p className="text-slate-500">코치는 답을 대신 써 주지 않아. 네 생각을 먼저 말하면, 다음에 생각해 볼 질문을 줘.</p>
      <Panel className="mt-4">
        <Field label="어떤 프로젝트 이야기야?">
          <select className={inputCls} value={pid} onChange={(e) => setPid(e.target.value)}>
            <option value="">프로젝트 없이 (아이디어·궁금한 것)</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title} ({STATUS_LABEL[p.status]})</option>)}
          </select>
        </Field>
        <Field label="물어보고 싶은 것 *"><textarea rows={2} className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="한 번에 하나만" /></Field>
        <Field label="내 생각은? (먼저 적어 보면 더 좋은 질문이 와)"><textarea rows={2} className={inputCls} value={thought} onChange={(e) => setThought(e.target.value)} placeholder="내가 짐작하는 답, 해 본 것, 막힌 곳" /></Field>
        <div className="mb-3 flex flex-wrap gap-1.5">{STARTERS.map(([w, s]) => <button key={w} onClick={() => setQ(s)} className="rounded-xl bg-slate-100 px-3 py-2 text-left text-sm text-slate-700"><b className="block text-xs text-slate-500">{w}</b>{s}</button>)}</div>
        <Btn disabled={busy || !q.trim()} onClick={async () => { setBusy(true); try { await api("coach.ask", { project_id: pid || null, question: q, my_thought: thought }); setQ(""); setThought(""); say("질문을 남겼어"); load(); } catch (e) { say((e as Error).message); } finally { setBusy(false); } }}>질문 남기기</Btn>
        <p className="mt-2 text-sm text-slate-500">AI 답은 바로 오지 않아. 부모님이 확인한 뒤에 여기에 보여. {waiting > 0 && `지금 기다리는 질문 ${waiting}개 (최대 5개)`}</p>
      </Panel>
      {!threads ? <p className="p-8 text-center text-slate-400">불러오는 중…</p> : threads.length === 0 ? <Panel className="mt-4"><p className="text-slate-600">아직 남긴 질문이 없어.</p></Panel> : threads.map((t) => (
        <div key={t.id}>
          <Title right={<span className="text-sm text-slate-500">{COACH_LABEL[t.coach]}</span>}>{t.project_title ?? t.idea_title ?? "궁금한 것"}</Title>
          <div className="grid gap-2">{t.messages.map((m: Any) => <Bubble key={m.id} m={m} />)}</div>
        </div>
      ))}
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
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">답 기다리는 질문</p><p className="text-3xl font-extrabold">{d.waiting}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">확인 기다리는 답</p><p className="text-3xl font-extrabold">{d.pending}</p></div>
      </div>
      {d.waiting > d.pending && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200">답 초안이 필요한 질문이 있어요. Claude 스레드에서 &ldquo;AI 요청 처리해줘&rdquo;라고 하시면 초안을 만들어 둡니다.</p>}
      <p className="mt-3 text-sm text-slate-500">AI 답은 승인해야 아이에게 보여요. 고쳐서 승인할 수 있고, 반려하면 아이에게는 &ldquo;부모님이 직접 이야기해 주실 거야&rdquo;처럼 남길 말이 보여요.</p>
      {d.threads.length === 0 && <p className="mt-4 rounded-2xl bg-white p-6 text-slate-500">아직 질문이 없어요.</p>}
      {d.threads.map((t: Any) => (
        <div key={t.id} className="mt-5">
          <h3 className="mb-2 font-bold">{t.project_title ?? t.idea_title ?? "프로젝트 없이"} <span className="font-normal text-slate-400">· {COACH_LABEL[t.coach]}</span></h3>
          <div className="grid gap-2 rounded-2xl bg-slate-50 p-3">
            {t.messages.map((m: Any) => m.role === "ai" && m.status === "pending_approval" ? (
              <div key={m.id} className="rounded-2xl bg-white p-4 ring-2 ring-violet-300">
                <p className="text-xs font-bold text-violet-700">AI 답 초안 · 확인 필요</p>
                <textarea rows={4} className={`${inputCls} mt-1 text-base`} value={edit[m.id] ?? m.body} onChange={(e) => setEdit({ ...edit, [m.id]: e.target.value })} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Btn size="sm" onClick={() => decide(m.id, "approve", edit[m.id])}>{edit[m.id] != null && edit[m.id] !== m.body ? "고친 대로 승인" : "승인"}</Btn>
                  <input className={`${inputCls} flex-1 py-2 text-base`} placeholder="반려할 때 아이에게 남길 말 (선택)" value={edit[`n-${m.id}`] ?? ""} onChange={(e) => setEdit({ ...edit, [`n-${m.id}`]: e.target.value })} />
                  <Btn size="sm" kind="warn" onClick={() => decide(m.id, "reject")}>반려</Btn>
                </div>
              </div>
            ) : m.role === "ai" && m.status === "rejected" ? <p key={m.id} className="text-sm text-slate-400">반려한 답: {m.body}</p> : <Bubble key={m.id} m={m} parent />)}
          </div>
        </div>
      ))}
    </>
  );
}
