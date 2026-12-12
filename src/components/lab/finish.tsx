"use client";
// 시윤랩 7단계: 결과물 올리기 → 회고(9문항 + 예상과 실제 비교) → 포트폴리오(인쇄·PDF)
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Btn, Field, inputCls } from "@/components/ui";
import { shrinkPhoto } from "@/lib/api";
import { CRITERIA, fmtDay, localToday, REFLECT_QS, RESULT_KINDS } from "@/lib/lab";
import { Panel, Scale, Title } from "./bits";
import { daysSince, toneOf } from "./views";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;
type Say = (m: string | null) => void;

const KIND = Object.fromEntries(RESULT_KINDS.map(([k, l, i]) => [k, { label: l, icon: i }]));
const CRIT = Object.fromEntries(CRITERIA);
const CRIT_TONE: Record<string, string> = { yes: "bg-emerald-100 text-emerald-800", partly: "bg-amber-100 text-amber-800", no: "bg-slate-200 text-slate-700" };
const submitted = (d: Any) => d.proposals.find((x: Any) => x.submitted_at) ?? d.proposals[0] ?? {};
const doneCriteria = (d: Any) => d.plans[0]?.done_criteria || submitted(d).done_criteria || null;
const actDays = (d: Any) => new Set(d.activities.map((a: Any) => String(a.activity_date).slice(0, 10))).size;
const actMinutes = (d: Any) => d.activities.reduce((s: number, a: Any) => s + (a.minutes ?? 0), 0);
const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ""}` : `${m}분`);

// ---------- 결과물 카드 ----------
function ResultCard({ r }: { r: Any }) {
  const k = KIND[r.kind] ?? KIND.other;
  const imgs = (r.files ?? []).filter((f: Any) => f.url && String(f.mime ?? "").startsWith("image/"));
  return (
    <div className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-2xl">{k.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><b className="text-lg">{r.title}</b><span className="rounded bg-violet-100 px-1.5 text-xs font-semibold text-violet-800">{k.label}</span>{r.criteria_met && <span className={`rounded px-1.5 text-xs font-semibold ${CRIT_TONE[r.criteria_met]}`}>완성 기준: {CRIT[r.criteria_met]}</span>}</div>
          {r.description && <p className="mt-1 whitespace-pre-wrap text-slate-700">{r.description}</p>}
          {r.conclusion && <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-slate-800"><span className="text-sm font-semibold text-slate-500">결론 </span>{r.conclusion}</p>}
          {r.link && <a href={r.link} target="_blank" rel="noreferrer" className="mt-1 block truncate text-sm font-semibold text-teal-700 underline">{r.link}</a>}
        </div>
      </div>
      {imgs.length > 0 && <div className="mt-3 grid grid-cols-3 gap-2">{imgs.map((f: Any) => <a key={f.id} href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={f.caption ?? ""} className="aspect-square w-full rounded-xl object-cover" /></a>)}</div>}
    </div>
  );
}

// ---------- 결과물 단계(아이) ----------
export function FinalizeStage({ api, d, reload, say }: { api: Api; d: Any; reload: () => void; say: Say }) {
  const [adding, setAdding] = useState(d.results.length === 0);
  const [editing, setEditing] = useState<string | null>(null);
  const [photoFor, setPhotoFor] = useState<string | null>(null);
  const crit = doneCriteria(d);
  const go = async (op: string, msg: string) => { try { await api(op, { id: d.project.id }); say(msg); reload(); } catch (e) { say((e as Error).message); } };
  return (
    <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
      <div>
        <Title right={!adding && <Btn size="sm" onClick={() => setAdding(true)}>+ 결과물 올리기</Btn>}>내 결과물 <span className="text-slate-400">{d.results.length}</span></Title>
        {adding && <ResultForm api={api} d={d} say={say} close={() => setAdding(false)} done={(id) => { setAdding(false); setPhotoFor(id); reload(); }} />}
        {d.results.length === 0 && !adding && <Panel><p className="text-slate-600">아직 올린 결과물이 없어.</p></Panel>}
        <div className="grid gap-3">{d.results.map((r: Any) => (
          <div key={r.id}>
            {editing === r.id ? <ResultForm api={api} d={d} say={say} init={r} close={() => setEditing(null)} done={() => { setEditing(null); reload(); }} /> : <ResultCard r={r} />}
            {editing !== r.id && <button onClick={() => setEditing(r.id)} className="mr-4 mt-1 text-sm font-semibold text-slate-600">✏️ 고치기</button>}
            {photoFor === r.id ? (
              <label className="mt-2 flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-violet-400 bg-violet-50 font-semibold text-violet-800">
                결과물 사진 고르기
                <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { try { for (const x of [...(e.target.files ?? [])]) await api("file.add", { owner_kind: "result", owner_id: r.id, data_url: await shrinkPhoto(x) }); say("사진을 붙였어"); } catch (er) { say((er as Error).message); } setPhotoFor(null); reload(); }} />
              </label>
            ) : <button onClick={() => setPhotoFor(r.id)} className="mt-1 text-sm font-semibold text-violet-700">+ 사진 붙이기</button>}
          </div>
        ))}</div>
      </div>
      <aside className="space-y-3 lg:sticky lg:top-20">
        <Panel>
          <p className="text-sm font-semibold text-slate-500">처음 정한 완성 기준</p>
          <p className="mt-1 whitespace-pre-wrap text-slate-800">{crit ?? "적어 둔 기준이 없어"}</p>
        </Panel>
        <Panel>
          <p className="font-bold">다 만들었으면</p>
          <p className="mb-3 text-sm text-slate-500">회고로 넘어가면 결과물은 더 올리거나 고칠 수 없어.</p>
          <Btn className="w-full" disabled={!d.results.length} onClick={() => go("project.toReflect", "회고로 넘어왔어. 돌아보기 시작!")}>회고로 넘어가기 →</Btn>
          <button onClick={() => go("project.resume", "다시 실행 단계로 돌아갔어")} className="mt-3 w-full text-sm text-slate-500 underline">아직 더 해 볼 게 있어 (실행으로 돌아가기)</button>
        </Panel>
      </aside>
    </div>
  );
}

function ResultForm({ api, d, say, close, done, init }: { api: Api; d: Any; say: Say; close: () => void; done: (id: string) => void; init?: Any }) {
  const [f, setF] = useState<Any>(init ? { kind: init.kind, title: init.title, description: init.description, conclusion: init.conclusion, link: init.link, criteria_met: init.criteria_met } : { kind: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  return (
    <Panel className="mb-4 ring-2 ring-violet-400">
      <h3 className="mb-3 text-xl font-extrabold">{init ? "결과물 고치기" : "결과물 올리기"}</h3>
      <Field label="어떤 결과물이야? *">
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">{RESULT_KINDS.map(([k, l, i]) => (
          <button key={k} onClick={() => set("kind", k)} className={`flex min-h-14 flex-col items-center justify-center rounded-xl text-sm font-semibold ${f.kind === k ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-700"}`}><span className="text-xl">{i}</span>{l}</button>
        ))}</div>
      </Field>
      <Field label="이름 *"><input className={inputCls} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} placeholder="예: 소금물 농도 실험 보고서" /></Field>
      <Field label="무엇인지 설명 *"><textarea rows={3} className={inputCls} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="누가 봐도 알 수 있게 한두 줄로" /></Field>
      <Field label="결론 (알아낸 것)"><textarea rows={2} className={inputCls} value={f.conclusion ?? ""} onChange={(e) => set("conclusion", e.target.value)} placeholder="예: 물이 따뜻할수록 소금이 더 많이 녹았다" /></Field>
      <Field label="링크 (영상·코드·앱이면)"><input className={inputCls} value={f.link ?? ""} onChange={(e) => set("link", e.target.value)} placeholder="https://..." /></Field>
      <Field label={`완성 기준을 채웠어?${doneCriteria(d) ? ` (기준: ${doneCriteria(d)})` : ""}`}>
        <div className="flex gap-1.5">{CRITERIA.map(([k, l]) => <button key={k} onClick={() => set("criteria_met", k)} className={`min-h-11 flex-1 rounded-xl font-semibold ${f.criteria_met === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{l}</button>)}</div>
      </Field>
      <p className="mb-3 text-sm text-slate-500">{init ? "실험에서 실제로 나온 결과랑 결론이 맞는지 한 번 더 봐 줘." : "회고로 넘어가기 전까지는 고칠 수 있어. 사진은 저장한 뒤에 붙일 수 있어."}</p>
      <div className="flex gap-2">
        <Btn disabled={busy || !f.kind || !String(f.title ?? "").trim() || !String(f.description ?? "").trim()} onClick={async () => {
          setBusy(true);
          try {
            if (init) { await api("result.update", { id: init.id, fields: f }); say("결과물을 고쳤어!"); done(init.id); }
            else { const r = await api("result.add", { project_id: d.project.id, fields: f }); say("결과물을 올렸어!"); done(r.id); }
          } catch (e) { say((e as Error).message); } finally { setBusy(false); }
        }}>{init ? "저장" : "올리기"}</Btn>
        <Btn kind="sub" onClick={close}>닫기</Btn>
      </div>
    </Panel>
  );
}

// ---------- 예상과 실제 비교 ----------
function Pair({ label, before, after, max, unit = "", note }: { label: string; before: number | null; after: number | null; max: number; unit?: string; note?: ReactNode }) {
  const bar = (v: number | null, tone: string) => <div className="h-3 flex-1 rounded bg-slate-100"><div className={`h-3 rounded ${tone}`} style={{ width: v == null ? 0 : `${Math.min(100, (v / max) * 100)}%` }} /></div>;
  return (
    <div className="break-inside-avoid">
      <div className="text-sm font-semibold text-slate-600">{label}</div>
      <div className="mt-1 flex items-center gap-2 text-sm"><span className="w-10 shrink-0 text-slate-500">예상</span>{bar(before, "bg-sky-400")}<b className="w-14 text-right">{before ?? "-"}{before != null ? unit : ""}</b></div>
      <div className="mt-1 flex items-center gap-2 text-sm"><span className="w-10 shrink-0 text-slate-500">실제</span>{bar(after, "bg-fuchsia-500")}<b className="w-14 text-right">{after ?? "-"}{after != null ? unit : ""}</b></div>
      {note && <div className="mt-1 text-xs text-slate-500">{note}</div>}
    </div>
  );
}
export function Compare({ d, r }: { d: Any; r: Any }) {
  const pr = submitted(d);
  const first = d.activities.length ? String(d.activities[d.activities.length - 1].activity_date).slice(0, 10) : null;
  const days = r?.post_days ?? (first ? Math.max(1, daysSince(first, localToday()) + 1) : null);
  return (
    <div className="space-y-4">
      <Pair label="걸린 기간" before={pr.est_days ?? null} after={days} max={Math.max(pr.est_days ?? 0, days ?? 0, 1)} unit="일" note="실제 = 첫 기록부터 지금까지" />
      <Pair label="어려움 (1 쉬움 ~ 5 어려움)" before={pr.pre_difficulty ?? null} after={r?.post_difficulty ?? null} max={5} />
      <Pair label="해낼 수 있을까 → 얼마나 완성했나 (1~5)" before={pr.pre_likelihood ?? null} after={r?.self_completeness ?? null} max={5} />
      <div className="text-sm"><span className="font-semibold text-slate-600">완성 기준 </span>{r?.criteria_met ? <span className={`rounded px-1.5 font-semibold ${CRIT_TONE[r.criteria_met]}`}>{CRIT[r.criteria_met]}</span> : "-"}<p className="text-xs text-slate-500">{doneCriteria(d) ?? ""}</p></div>
    </div>
  );
}

// ---------- 회고 단계(아이) ----------
export function ReflectStage({ api, d, reload, say }: { api: Api; d: Any; reload: () => void; say: Say }) {
  const [f, setF] = useState<Any>(() => ({ q1_wondered: submitted(d).key_question ?? "", ...(d.reflection ?? {}) }));
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  const save = async () => { await api("reflection.save", { project_id: d.project.id, fields: f }); };
  const run = async (finish: boolean) => {
    setBusy(true);
    try { await save(); if (finish) { await api("project.complete", { id: d.project.id }); say("끝까지 해냈어! 포트폴리오에 담겼어. 부모님이 확인하면 게임·애니 1시간 이용권이 나와 🎟️"); } else say("저장했어"); reload(); } catch (e) { say((e as Error).message); } finally { setBusy(false); }
  };
  const ready = REFLECT_QS.every(([k, , , req]) => !req || String(f[k] ?? "").trim()) && String(f.next_behavior ?? "").trim() && f.post_difficulty && f.self_completeness && f.criteria_met;
  return (
    <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
      <div>
        <Title>돌아보기 9가지</Title>
        <Panel>
          {REFLECT_QS.map(([k, l, h, req], i) => (
            <Field key={k} label={`${i + 1}. ${l}${req ? " *" : ""}`}><textarea rows={2} className={inputCls} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={h} /></Field>
          ))}
        </Panel>
        <Title>다음엔 이렇게</Title>
        <Panel>
          <Field label="예상과 실제가 왜 달랐을까?"><textarea rows={2} className={inputCls} value={f.gap_note ?? ""} onChange={(e) => set("gap_note", e.target.value)} placeholder="예: 재료 구하는 데 시간이 더 걸렸어" /></Field>
          <Field label="다음 프로젝트에서 바꿀 행동 하나 *"><input className={inputCls} value={f.next_behavior ?? ""} onChange={(e) => set("next_behavior", e.target.value)} placeholder="확인할 수 있게: 예) 시작하는 날 재료부터 다 모으기" /></Field>
        </Panel>
      </div>
      <aside className="space-y-3 lg:sticky lg:top-20">
        <Panel>
          <p className="mb-3 font-bold">끝나고 스스로 평가 *</p>
          <Field label="실제로 얼마나 어려웠어?"><Scale value={f.post_difficulty ?? null} onChange={(v) => set("post_difficulty", v)} labels={["쉬웠어", "아주 어려웠어"]} /></Field>
          <Field label="얼마나 완성했어?"><Scale value={f.self_completeness ?? null} onChange={(v) => set("self_completeness", v)} labels={["조금", "완벽하게"]} /></Field>
          <Field label="완성 기준은?"><div className="flex gap-1.5">{CRITERIA.map(([k, l]) => <button key={k} onClick={() => set("criteria_met", k)} className={`min-h-11 flex-1 rounded-xl text-sm font-semibold ${f.criteria_met === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{l}</button>)}</div></Field>
        </Panel>
        <Panel>
          <p className="mb-3 font-bold">처음 예상 vs 실제</p>
          <Compare d={d} r={{ ...(d.reflection ?? {}), ...f }} />
        </Panel>
        <div className="flex gap-2">
          <Btn kind="sub" disabled={busy} onClick={() => run(false)}>저장</Btn>
          <Btn className="flex-1" disabled={busy || !ready} onClick={() => run(true)}>프로젝트 끝내기</Btn>
        </div>
        {!ready && <p className="text-sm text-slate-500">* 표시한 칸을 다 채우면 끝낼 수 있어.</p>}
      </aside>
    </div>
  );
}

// ---------- 포트폴리오: 한 프로젝트의 전체 이야기(인쇄용) ----------
export function Story({ d, parent }: { d: Any; parent?: boolean }) {
  const p = d.project, pr = submitted(d), r = d.reflection, plan = d.plans[0];
  const ms = plan?.milestones ?? [];
  return (
    <article className="mt-4 space-y-4 print:mt-0 print:space-y-3">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <p className="flex-1 text-sm text-slate-500">{parent ? "인쇄 창에서 'PDF로 저장'을 고르면 PDF 파일로 받을 수 있어요." : "인쇄 창에서 'PDF로 저장'을 고르면 파일로 남길 수 있어."}</p>
        <Btn size="sm" kind="sub" onClick={() => window.print()}>인쇄 · PDF</Btn>
      </div>
      <header className={`rounded-2xl border-l-8 bg-white p-5 shadow-sm ring-1 ring-slate-200 ${toneOf(p.id).edge}`}>
        <p className="text-sm font-semibold text-slate-500">{p.category ?? "시윤랩 프로젝트"} · {p.started_at ? fmtDay(p.started_at) : "-"} ~ {p.completed_at ? fmtDay(p.completed_at) : "-"}</p>
        <h1 className="mt-1 text-3xl font-black">{p.title}</h1>
        {pr.key_question && <p className="mt-2 text-lg text-slate-700"><span className="font-bold text-teal-700">핵심 질문 </span>{pr.key_question}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[["활동한 날", `${actDays(d)}일`], ["쓴 시간", hm(actMinutes(d))], ["활동 기록", `${d.activities.length}개`], ["단계 목표", ms.length ? `${ms.filter((m: Any) => d.done_milestones.includes(m.id)).length}/${ms.length}` : "-"]].map(([l, v]) => (
            <div key={l} className="rounded-xl bg-slate-50 px-3 py-2"><div className="text-xs text-slate-500">{l}</div><div className="text-xl font-black whitespace-nowrap">{v}</div></div>
          ))}
        </div>
      </header>

      {r?.q2_found && <section className="rounded-2xl bg-teal-50 p-5 ring-1 ring-teal-200"><p className="text-sm font-bold text-teal-800">그래서 알아낸 것</p><p className="mt-1 text-xl font-bold text-slate-900">{r.q2_found}</p></section>}

      <section>
        <h2 className="mb-2 text-lg font-bold">결과물</h2>
        <div className="grid gap-3 md:grid-cols-2 print:grid-cols-2">{d.results.map((x: Any) => <ResultCard key={x.id} r={x} />)}</div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2">
        <section className="break-inside-avoid rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 text-lg font-bold">걸어온 길</h2>
          <ol className="space-y-2">
            <li className="text-sm"><b>제안</b> <span className="text-slate-600">{pr.why ?? ""}</span></li>
            {ms.map((m: Any) => <li key={m.id} className="flex gap-2 text-sm"><span className={d.done_milestones.includes(m.id) ? "text-emerald-600" : "text-slate-300"}>{d.done_milestones.includes(m.id) ? "✔" : "○"}</span><span>{m.goal}</span></li>)}
            {d.plans.length > 1 && <li className="text-sm text-slate-600">계획을 {d.plans.length - 1}번 바꿨어{d.plans[0].change_reason ? `: ${d.plans[0].change_reason}` : ""}</li>}
            {d.checkpoints.length > 0 && <li className="text-sm text-slate-600">중간 점검 {d.checkpoints.length}번</li>}
          </ol>
        </section>
        <section className="break-inside-avoid rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 text-lg font-bold">처음 예상 vs 실제</h2>
          <Compare d={d} r={r} />
        </section>
      </div>

      {d.activities.length > 0 && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 text-lg font-bold">실험·활동 기록 <span className="font-normal text-slate-400">{d.activities.length}</span></h2>
          <ol className="space-y-4">{[...d.activities].reverse().map((a: Any) => <ActivityLog key={a.id} a={a} goal={d.plans.flatMap((x: Any) => x.milestones ?? []).find((m: Any) => m.id === a.milestone_id)?.goal} />)}</ol>
        </section>
      )}

      {r && (
        <section className="break-inside-avoid rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 text-lg font-bold">돌아보기</h2>
          <dl className="grid gap-x-6 gap-y-3 md:grid-cols-2 print:grid-cols-2">
            {REFLECT_QS.filter(([k]) => k !== "q2_found" && r[k]).map(([k, l]) => <div key={k} className="break-inside-avoid"><dt className="text-sm font-semibold text-slate-500">{l}</dt><dd className="whitespace-pre-wrap text-slate-800">{r[k]}</dd></div>)}
            {r.gap_note && <div><dt className="text-sm font-semibold text-slate-500">예상과 달랐던 이유</dt><dd className="text-slate-800">{r.gap_note}</dd></div>}
          </dl>
          {r.next_behavior && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-amber-900"><b>다음엔 이렇게: </b>{r.next_behavior}</p>}
        </section>
      )}
    </article>
  );
}

// 포트폴리오·인쇄용 활동 기록 한 칸: 한 것, 측정값 표, 관찰·배운 것, 사진
const ACT_FIELDS: [string, string][] = [["observed", "관찰한 것"], ["learned", "알게 된 것"], ["surprise", "놀라웠던 것"], ["changed_condition", "바꾼 조건"], ["difficulty", "어려웠던 점"], ["next_action", "다음에 할 것"]];
function ActivityLog({ a, goal }: { a: Any; goal?: string }) {
  const data = (Array.isArray(a.data) ? a.data : []).filter((x: Any) => x && (x.label || x.value));
  const imgs = (a.files ?? []).filter((f: Any) => f.url && String(f.mime ?? "").startsWith("image/"));
  return (
    <li className="break-inside-avoid border-l-4 border-teal-200 pl-4">
      <p className="text-sm font-semibold text-slate-500">{fmtDay(a.activity_date)}{a.minutes ? ` · ${a.minutes}분` : ""}{goal ? ` · ${goal}` : ""}</p>
      {a.today_goal && <p className="text-sm text-slate-600">오늘 목표: {a.today_goal}</p>}
      <p className="mt-0.5 whitespace-pre-wrap font-semibold text-slate-900">{a.did}</p>
      {data.length > 0 && (
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>{data.map((x: Any, i: number) => <tr key={i} className="border-t border-slate-200"><th className="w-2/5 bg-slate-50 px-2 py-1 text-left font-semibold text-slate-600">{x.label}</th><td className="px-2 py-1 text-slate-900">{x.value}</td></tr>)}</tbody>
        </table>
      )}
      {ACT_FIELDS.filter(([k]) => a[k]).map(([k, l]) => <p key={k} className="mt-1 text-sm"><span className="font-semibold text-slate-500">{l} </span><span className="whitespace-pre-wrap text-slate-800">{a[k]}</span></p>)}
      {imgs.length > 0 && <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">{imgs.map((f: Any) => <img key={f.id} src={f.url} alt={f.caption ?? ""} className="aspect-square w-full rounded-lg object-cover" />)}</div>}
    </li>
  );
}

// ---------- 포트폴리오 목록 ----------
export function PortfolioList({ api, open, say, parent }: { api: Api; open: (id: string) => void; say: Say; parent?: boolean }) {
  const [rows, setRows] = useState<Any[] | null>(null);
  const load = useCallback(() => api("portfolio").then(setRows).catch((e) => say(e.message)), [api, say]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p className="p-8 text-center text-slate-400">불러오는 중…</p>;
  const total = rows.reduce((s, r) => s + r.minutes, 0);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <h1 className="flex-1 text-2xl font-extrabold">포트폴리오</h1>
        {rows.length > 0 && <div className="flex gap-2">{[["끝낸 프로젝트", `${rows.length}개`], ["쓴 시간", hm(total)], ["결과물", `${rows.reduce((s, r) => s + (r.results?.length ?? 0), 0)}개`]].map(([l, v]) => <div key={l} className="rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200"><div className="text-xs text-slate-500">{l}</div><b className="whitespace-nowrap">{v}</b></div>)}</div>}
      </div>
      {rows.length === 0 ? (
        <Panel><p className="text-slate-600">{parent ? "아직 끝낸 프로젝트가 없어요. 결과물과 회고까지 마치면 여기에 모여요." : "아직 끝낸 프로젝트가 없어. 결과물을 올리고 회고까지 마치면 여기에 모여."}</p></Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map((r) => (
          <button key={r.id} onClick={() => open(r.id)} className="overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
            {r.url ? <img src={r.url} alt="" className="h-36 w-full object-cover" /> : <div className={`flex h-36 items-center justify-center text-5xl ${toneOf(r.id).tag}`}>{KIND[r.results?.[0]?.kind]?.icon ?? "✨"}</div>}
            <div className="p-4">
              <p className="text-xs font-semibold text-slate-500">{r.category ?? ""} · {r.completed_at ? fmtDay(r.completed_at) : ""} 완성</p>
              <b className="mt-0.5 block text-lg">{r.title}</b>
              {r.found && <p className="mt-1 line-clamp-2 text-sm text-slate-700">{r.found}</p>}
              <div className="mt-2 flex flex-wrap gap-1">{(r.results ?? []).map((x: Any, i: number) => <span key={i} className="rounded bg-violet-50 px-1.5 text-xs font-semibold text-violet-800">{KIND[x.kind]?.icon} {x.title}</span>)}</div>
              <p className="mt-2 text-xs text-slate-500">{r.days}일 · {hm(r.minutes)} · 기록 {r.activities}개{r.self_completeness ? ` · 완성도 ${r.self_completeness}/5` : ""}</p>
            </div>
          </button>
        ))}</div>
      )}
    </div>
  );
}
