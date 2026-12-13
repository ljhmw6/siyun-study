"use client";
// 시윤랩 발명 연구소 Phase 3: AI 발명 코치(늦은 답변) + 포트폴리오의 '완성한 발명'.
// 흐름: 시윤이가 '코치한테 봐 달라고 하기' → 요청이 쌓임 → 지향 "AI 요청 처리해줘" → Claude가 답 초안 → 부모 승인 → 시윤이에게 보임.
// AI 답은 언제나 'AI 코치'로 표시해 시윤이 기록과 구분한다. 부모는 승인·반려만(답을 대신 고쳐 쓰지 않음).
import { useCallback, useState } from "react";
import { Panel } from "./bits";
import { Btn, inputCls } from "@/components/ui";
import { FIELD_LABEL } from "@/lib/invention";
import { md, useLoad, type Any, type Api, type Say } from "./invent";

const TARGET_LABEL: Record<string, string> = { problem: "문제 노트", idea: "아이디어", research: "기존 제품 조사", design: "설계", experiment: "실험", project: "프로젝트" };
const ASK_HINT: Record<string, string> = {
  problem: "문제가 충분히 구체적인지, 더 관찰할 게 있는지 물어봐",
  idea: "이 아이디어가 정말 문제를 해결하는지, 원리가 맞는지 물어봐",
  research: "비슷한 제품이 더 있는지, 내 조사가 맞는지 찾아봐 달라고 해 봐",
  design: "설계에 빠진 부품이나 위험한 점이 없는지 물어봐",
  experiment: "실험 결과를 어떻게 봐야 하는지, 다음에 뭘 확인할지 물어봐",
  project: "지금 막힌 점을 물어봐",
};

// AI 답 카드(아이·부모 공용)
function Reply({ r, onSeen, draft }: { r: Any; onSeen?: () => void; draft?: boolean }) {
  return (
    <div className="rounded-xl bg-violet-50 p-3 ring-1 ring-violet-200">
      <div className="flex flex-wrap items-center gap-2 text-sm"><span className="rounded bg-violet-600 px-1.5 font-semibold text-white">🤖 AI 코치</span><span className="text-violet-700">{draft ? `승인 전 초안 · ${md(r.drafted_at ?? r.created_at)}` : `부모님이 확인한 답 · ${md(r.decided_at ?? r.created_at)}`}</span></div>
      {r.question && <p className="mt-1 text-sm text-slate-500">내 질문: {r.question}</p>}
      <p className="mt-1.5 whitespace-pre-wrap text-slate-800">{r.answer}</p>
      {r.facts?.length > 0 && <ul className="mt-2 grid gap-1 text-sm">{r.facts.map((f: Any, n: number) => <li key={n} className="flex gap-1.5"><span className={`h-fit shrink-0 rounded px-1.5 text-xs font-semibold ${f.sure === "fact" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{f.sure === "fact" ? "확인된 사실" : "AI 추측"}</span><span>{f.text}{f.source && <> <a href={f.source} target="_blank" rel="noreferrer" className="break-all text-indigo-600 underline">출처</a></>}</span></li>)}</ul>}
      {r.questions?.length > 0 && <div className="mt-2"><p className="text-sm font-semibold text-violet-900">생각해 볼 질문</p><ul className="mt-0.5 grid gap-0.5">{r.questions.map((q: string, n: number) => <li key={n}>· {q}</li>)}</ul></div>}
      {r.next_checks?.length > 0 && <div className="mt-2"><p className="text-sm font-semibold text-violet-900">다음 실험에서 확인해 볼 것</p><ul className="mt-0.5 grid gap-0.5">{r.next_checks.map((q: string, n: number) => <li key={n}>· {q}</li>)}</ul></div>}
      {onSeen && !r.seen_at && <div className="mt-2"><Btn size="sm" kind="sub" onClick={onSeen}>알겠어</Btn></div>}
    </div>
  );
}

// 기록마다 붙는 코치 칸: 아이는 요청 + 답 보기, 부모는 답 보기·승인 상태
export function CoachThread({ api, say, ro, kind, id }: { api: Api; say: Say; ro?: boolean; kind: string; id: string }) {
  const fn = useCallback(() => api("inv.coach.list", { target_id: id, target_kind: kind }), [api, id, kind]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  const [ask, setAsk] = useState<string | null>(null);
  if (!rows) return null;
  const waiting = rows.some((r) => ["waiting", "drafted"].includes(r.status));
  const shown = rows.filter((r) => ro ? true : r.status === "approved");
  if (ro && !rows.length) return null;
  return (
    <div className="mt-3 grid gap-2">
      {shown.map((r) => r.status === "approved" ? <Reply key={r.id} r={r} onSeen={ro ? undefined : () => api("inv.coach.seen", { id: r.id }).then(load).catch((e) => say(e.message))} />
        : <p key={r.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">🤖 {md(r.created_at)} 코치 요청 · {r.status === "waiting" ? "AI 답 초안 기다리는 중" : r.status === "drafted" ? "AI 답 초안 도착 → 승인 필요" : `반려(${r.parent_note ?? ""})`}</p>)}
      {!ro && waiting && <p className="rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-800">🤖 코치한테 물어봤어. 답이 오면 여기 보여.</p>}
      {!ro && !waiting && (ask === null
        ? <button onClick={() => setAsk("")} className="min-h-10 justify-self-start rounded-xl bg-violet-100 px-3 text-sm font-semibold text-violet-800">🙋 코치한테 봐 달라고 하기</button>
        : <div className="grid gap-2 rounded-xl bg-violet-50 p-3">
            <p className="text-sm text-violet-900">코치는 대신 써 주지 않고 질문으로 도와줘. {ASK_HINT[kind]}</p>
            <textarea className={inputCls} rows={2} placeholder="궁금한 점 (안 써도 돼)" value={ask} onChange={(e) => setAsk(e.target.value)} />
            <div className="flex gap-2"><Btn size="sm" onClick={() => api("inv.coach.ask", { target_kind: kind, target_id: id, question: ask }).then(() => { say("코치한테 보냈어. 답은 부모님이 확인한 뒤에 와"); setAsk(null); load(); }).catch((e) => say(e.message))}>보내기</Btn><Btn size="sm" kind="ghost" onClick={() => setAsk(null)}>취소</Btn></div>
          </div>)}
    </div>
  );
}

// 대시보드(아이): 새로 온 코치 답장
export function CoachInbox({ api, say, go }: { api: Api; say: Say; go: (s: string, id?: string | null) => void }) {
  const fn = useCallback(() => api("inv.coach.list"), [api]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  const fresh = (rows ?? []).filter((r) => r.status === "approved" && !r.seen_at);
  const waiting = (rows ?? []).filter((r) => r.status === "waiting").length;
  if (!fresh.length && !waiting) return null;
  return (
    <Panel className="!p-4">
      <b className="text-slate-800">💬 코치 답장 {fresh.length > 0 && <span className="ml-1 rounded-full bg-violet-600 px-2 text-sm text-white">{fresh.length}</span>}</b>
      {waiting > 0 && <p className="mt-1 text-sm text-slate-500">기다리는 질문 {waiting}개</p>}
      <div className="mt-2 grid gap-2">{fresh.slice(0, 3).map((r) => <div key={r.id}><p className="mb-1 text-sm text-slate-500">{TARGET_LABEL[r.target_kind]}{r.project_title ? ` · ${r.project_title}` : ""}</p><Reply r={r} onSeen={() => api("inv.coach.seen", { id: r.id }).then(load).catch((e) => say(e.message))} /></div>)}</div>
      {fresh.length > 3 && <button onClick={() => go("record")} className="mt-2 text-sm font-semibold text-indigo-600">더 보기</button>}
    </Panel>
  );
}

// 부모: 코치 요청 관리(초안 승인·반려)
export function ParentCoach({ api, say }: { api: Api; say: Say }) {
  const fn = useCallback(() => api("inv.coach.list"), [api]);
  const [rows, load] = useLoad<Any[]>(fn, say);
  const [note, setNote] = useState<Record<string, string>>({});
  if (!rows) return null;
  const drafted = rows.filter((r) => r.status === "drafted"), waiting = rows.filter((r) => r.status === "waiting");
  if (!drafted.length && !waiting.length) return null;
  const decide = (id: string, decision: string) => api("inv.coach.decide", { id, decision, note: note[id] }).then(() => { say(decision === "approve" ? "승인했어요. 시윤이 화면에 보여요" : "반려했어요"); load(); }).catch((e) => say(e.message));
  return (
    <Panel className="mt-4 ring-2 ring-violet-200">
      <b className="text-violet-900">AI 코치 요청 · 승인 기다림 {drafted.length}개 · 초안 대기 {waiting.length}개</b>
      {waiting.length > 0 && <p className="mt-1 text-sm text-slate-600">초안 대기 요청은 Claude에게 “AI 요청 처리해줘”라고 하면 답 초안이 만들어져요.</p>}
      <div className="mt-2 grid gap-3">{drafted.map((r) => (
        <div key={r.id} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">{TARGET_LABEL[r.target_kind]}{r.project_title ? ` · ${r.project_title}` : ""} · {md(r.created_at)} 요청{r.question ? ` · “${r.question}”` : ""}</p>
          <div className="mt-1"><Reply r={r} draft /></div>
          <input className={`${inputCls} mt-2`} placeholder="반려 이유(시윤이에게는 안 보여요)" value={note[r.id] ?? ""} onChange={(e) => setNote({ ...note, [r.id]: e.target.value })} />
          <div className="mt-2 flex flex-wrap gap-2"><Btn size="sm" onClick={() => decide(r.id, "approve")}>승인해서 보여 주기</Btn><Btn size="sm" kind="sub" onClick={() => decide(r.id, "reject")}>반려</Btn></div>
        </div>))}</div>
      {waiting.length > 0 && <ul className="mt-2 grid gap-1 text-sm text-slate-600">{waiting.map((r) => <li key={r.id}>· {md(r.created_at)} {TARGET_LABEL[r.target_kind]}{r.project_title ? ` · ${r.project_title}` : ""}{r.question ? ` · “${r.question}”` : ""}</li>)}</ul>}
    </Panel>
  );
}

// 포트폴리오 화면 아래 '완성한 발명'(탐구 프로젝트 숫자와 섞지 않음)
export function InvPortfolio({ api, say, open, parent }: { api: Api; say: Say; open: (id: string) => void; parent?: boolean }) {
  const fn = useCallback(() => api("inv.portfolio"), [api]);
  const [rows] = useLoad<Any[]>(fn, say);
  if (!rows) return null;
  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-end gap-2"><h2 className="flex-1 text-xl font-extrabold">💡 완성한 발명</h2>{rows.length > 0 && <span className="rounded-xl bg-white px-3 py-1.5 text-sm ring-1 ring-slate-200">발명 <b>{rows.length}개</b></span>}</div>
      {!rows.length ? <Panel><p className="text-slate-600">{parent ? "아직 완료한 발명 프로젝트가 없어요. 발명 연구소에서 '완료'까지 가면 여기에 모여요." : "아직 완성한 발명이 없어. 발명 연구소에서 끝까지 가면 여기에 모여."}</p></Panel> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map((p) => (
          <button key={p.id} onClick={() => open(p.id)} className="overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-amber-200 transition hover:shadow-md">
            {p.cover ? <img src={p.cover} alt="" className="h-36 w-full object-cover" /> : <div className="flex h-36 items-center justify-center bg-amber-50 text-5xl">💡</div>}
            <div className="p-4">
              <p className="text-xs font-semibold text-slate-500">{FIELD_LABEL[p.field]} · {p.completed_at ? md(p.completed_at) : ""} 완성</p>
              <b className="mt-0.5 block text-lg">{p.title}</b>
              {p.final_title && <p className="mt-1 text-sm text-amber-800">★ {p.final_title}</p>}
              {p.problem && <p className="mt-1 line-clamp-2 text-sm text-slate-700">{p.problem}</p>}
              <p className="mt-2 text-xs text-slate-500">아이디어 {p.ideas} · 조사 {p.research} · 설계 {p.designs}번 · 실험 {p.trials}회 · 개선 {p.improvements}번</p>
            </div>
          </button>))}</div>
      )}
    </section>
  );
}
