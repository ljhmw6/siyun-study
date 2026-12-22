"use client";
// 종합 관찰 보고서(v2) 보기: 결론마다 사실/패턴/가설/유보 표시와 근거 보기(원본 기록)
import { useState } from "react";
import { Btn } from "../ui";
import { SUBJECT_LABEL, ITEM_STATUS } from "@/lib/api";

type Any = any;
type Api = (op: string, a?: Any) => Promise<Any>;
const LV: Record<string, string> = { 사실: "bg-slate-200 text-slate-800", 패턴: "bg-indigo-100 text-indigo-800", 가설: "bg-amber-100 text-amber-800", 유보: "bg-slate-100 text-slate-500" };
const EV: Record<string, string> = { pause: "멈춤", resume: "다시 시작", away: "자리 비움", help: "도움 요청", self_check: "스스로 확인", prompt_start: "시작하라고 말함", parent_help: "부모 도움", parent_did: "부모가 대신", pick_next: "다음 할 일 고름" };
const arr = (x: Any): Any[] => (Array.isArray(x) ? x : x ? [x] : []);

function Evidence({ refs, api }: { refs: Any[]; api: Api }) {
  const [data, setData] = useState<Any[] | null>(null);
  const [busy, setBusy] = useState(false);
  if (!data) return <button disabled={busy} className="ml-1 text-sm font-semibold text-indigo-700 underline" onClick={async () => { setBusy(true); try { setData(await api("ai.evidence", { refs })); } finally { setBusy(false); } }}>{busy ? "여는 중…" : `근거 보기(${refs.length})`}</button>;
  return (
    <div className="mt-1 space-y-2 rounded-lg bg-slate-50 p-2 text-sm ring-1 ring-slate-200">
      {data.map((x, i) => (
        <div key={i}>
          <p className="font-semibold text-slate-700">{x.ref?.label ?? x.ref?.date ?? x.ref?.t}</p>
          {x.error && <p className="text-rose-600">불러오지 못했어요: {x.error}</p>}
          {x.day && <div>
            {x.day.note ? <p>{x.day.note.behavior ? `${x.day.note.behavior} ` : ""}{arr(x.day.note.tags).join(" · ")}{x.day.note.good ? ` / 잘한 점: ${x.day.note.good}` : ""}{x.day.note.hard ? ` / 어려웠던 점: ${x.day.note.hard}` : ""}{x.day.note.note ? ` / ${x.day.note.note}` : ""}</p> : <p className="text-slate-500">부모 행동 기록 없음</p>}
            <ul className="ml-4 list-disc">{arr(x.day.items).map((it: Any) => <li key={it.id}>{it.title} · {ITEM_STATUS[it.status] ?? it.status}{it.self_started ? " · 스스로 시작" : ""}{it.events?.length ? ` · ${it.events.map((e: string) => EV[e] ?? e).join(", ")}` : ""}</li>)}</ul>
          </div>}
          {x.item && <p>{x.item.date} {x.item.title} · {ITEM_STATUS[x.item.status] ?? x.item.status}{x.item.start_time ? ` · 계획 ${String(x.item.start_time).slice(0, 5)}` : ""}{x.item.started_at ? ` · 시작 ${new Date(x.item.started_at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}` : ""}{x.item.completed_at ? ` · 끝 ${new Date(x.item.completed_at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}` : ""}{arr(x.item.events).length ? ` · ${arr(x.item.events).map((e: Any) => EV[e.kind] ?? e.kind).join(", ")}` : ""}</p>}
          {x.answer && <div>
            <p>{SUBJECT_LABEL[x.answer.question?.subject] ?? ""} {x.answer.question?.page ? `p.${x.answer.question.page} ` : ""}{x.answer.question?.number ? `${x.answer.question.number}번` : ""} · {x.answer.kind === "first" ? "첫 풀이" : "다시 풀기"} · {x.answer.final_correct === true ? "맞음" : x.answer.final_correct === false ? "틀림" : "채점 전"}</p>
            {x.answer.question?.prompt && <p className="text-slate-600">{x.answer.question.prompt}</p>}
            <div className="mt-1 flex flex-wrap gap-2">
              {x.answer.question?.image && <img src={x.answer.question.image} alt="문제" className="max-h-40 rounded ring-1 ring-slate-200" />}
              {arr(x.answer.photos).map((u: string, k: number) => <a key={k} href={u} target="_blank" rel="noreferrer"><img src={u} alt="풀이" className="max-h-40 rounded ring-1 ring-slate-200" /></a>)}
            </div>
            {arr(x.answer.analyses).map((a: Any, k: number) => <p key={k} className="text-slate-600">분석: 정답 {a.answer_correct ? "O" : "X"} · 사고 과정 {a.reasoning ?? "-"}{a.a?.error_type ? ` · ${a.a.error_type}` : ""}{a.a?.verdict ? ` · ${a.a.verdict}` : ""}</p>)}
          </div>}
          {x.wrong && <div>
            <p>{SUBJECT_LABEL[x.wrong.subject] ?? ""} 오답 · 지금 {x.wrong.status}</p>
            <ul className="ml-4 list-disc">{arr(x.wrong.analyses).map((a: Any, k: number) => <li key={k}>{a.solved_on} {a.attempt_kind === "first" ? "첫 풀이" : "다시 풀기"}: {a.answer_correct ? "맞음" : "틀림"} · 사고 {a.reasoning ?? "-"}{a.a?.correction ? ` · 고친 점: ${a.a.correction}` : ""}</li>)}</ul>
          </div>}
        </div>
      ))}
      <button className="text-sm text-slate-500 underline" onClick={() => setData(null)}>닫기</button>
    </div>
  );
}

function F({ f, api }: { f: Any; api: Api }) {
  if (typeof f === "string") return <li>{f}</li>;
  const refs = arr(f?.refs);
  return (
    <li className="mb-1">
      {f?.level && <span className={`mr-1 rounded px-1.5 py-0.5 text-xs font-bold ${LV[f.level] ?? LV["유보"]}`}>{f.level === "유보" ? "판단 유보" : f.level}</span>}
      {f?.text}
      {f?.basis && <span className="ml-1 text-xs text-slate-500">({f.basis})</span>}
      {refs.length > 0 && <Evidence refs={refs} api={api} />}
    </li>
  );
}

function L({ title, xs, api }: { title: string; xs: Any; api: Api }) {
  const list = arr(xs);
  if (!list.length) return null;
  return <div className="mt-2"><b>{title}</b><ul className="ml-5 list-disc">{list.map((f, i) => <F key={i} f={f} api={api} />)}</ul></div>;
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-3 rounded-lg bg-white p-3 ring-1 ring-indigo-100"><h3 className="mb-1 text-base font-extrabold text-slate-900">{title}</h3>{children}</section>;
}

const AREA: [string, string][] = [["cognition", "인지 및 학습 능력"], ["performance", "실제 학습 수행"], ["exec", "실행 행동 및 자기관리"], ["meta", "메타인지"], ["emotion", "정서 및 환경적 요인"]];

export function ReportV2({ out, api }: { out: Any; api: Api }) {
  const p = out.period ?? {};
  const monthly = !!out.profile || !!out.areas;
  return (
    <div className="text-[15px] leading-relaxed">
      <p className="text-sm text-slate-500">분석 기간 {p.from ?? "-"} ~ {p.to ?? "-"}{p.days != null ? ` · 일정 ${p.days}일` : ""}{p.note_days != null ? ` · 부모 기록 ${p.note_days}일` : ""}{p.answers != null ? ` · 채점 ${p.answers}문제` : ""}{p.analyses != null ? ` · 풀이 분석 ${p.analyses}건` : ""}{p.compare ? ` · ${p.compare}` : ""}{p.note ? ` · ${p.note}` : ""}</p>
      <p className="mt-1 flex flex-wrap gap-1 text-xs">{Object.entries(LV).map(([k, c]) => <span key={k} className={`rounded px-1.5 py-0.5 font-bold ${c}`}>{k === "유보" ? "판단 유보" : k}</span>)}<span className="text-slate-500">사실 = 기록으로 확인 · 패턴 = 여러 날 반복 · 가설 = 더 지켜볼 것</span></p>
      {!monthly && <>
        {out.summary && <Sec title="1. 이번 주 종합 요약"><p className="whitespace-pre-wrap">{out.summary}</p></Sec>}
        {out.learning && <Sec title="2. 인지 및 학습 수행">
          {arr(out.learning.subjects).map((s: Any, i: number) => <div key={i} className="mb-1"><b>{SUBJECT_LABEL[s.subject] ?? s.subject}</b> {s.text}{arr(s.refs).length > 0 && <Evidence refs={s.refs} api={api} />}</div>)}
          <L title="이해와 수행의 차이" xs={out.learning.understanding_vs_performance} api={api} />
          <L title="문제 해결 과정의 강점" xs={out.learning.strengths} api={api} />
          <L title="반복된 오류" xs={out.learning.repeated_errors} api={api} />
          <L title="독립 해결·재도전" xs={out.learning.independence_retry} api={api} />
        </Sec>}
        {out.exec && <Sec title="3. 실행 행동">
          {out.exec.types && <p className="text-sm">끝낸 과제: <b>A</b> 스스로 시작해 끝까지 {out.exec.types.A ?? 0} · <b>B</b> 늦게 시작했지만 혼자 {out.exec.types.B ?? 0} · <b>C</b> 말해서 시작 {out.exec.types.C ?? 0} · <b>D</b> 부모 도움 {out.exec.types.D ?? 0}</p>}
          <L title="자발적인 시작" xs={out.exec.self_start} api={api} />
          <L title="시작 지연" xs={out.exec.delay} api={api} />
          <L title="집중 및 지속" xs={out.exec.persistence} api={api} />
          <L title="과제 마무리" xs={out.exec.finishing} api={api} />
          <L title="부모 개입" xs={out.exec.intervention} api={api} />
          <L title="스스로 수행한 정도" xs={out.exec.independence} api={api} />
        </Sec>}
        {out.emotion && <Sec title="4. 정서 및 컨디션">
          <L title="부모가 기록한 주요 상태" xs={out.emotion.states} api={api} />
          <L title="컨디션과 수행의 관계" xs={out.emotion.condition_vs_performance} api={api} />
          <L title="특정 상황에서 반복되는 행동" xs={out.emotion.repeated_situations} api={api} />
          <L title="긍정적인 반응을 보인 환경" xs={out.emotion.positive_env} api={api} />
          <L title="어려움을 보인 환경" xs={out.emotion.hard_env} api={api} />
        </Sec>}
        {out.observations && <Sec title="5. 이번 주의 주요 관찰">
          <L title="객관적으로 확인된 사실" xs={out.observations.facts} api={api} />
          <L title="반복적으로 나타나는 패턴" xs={out.observations.patterns} api={api} />
          <L title="추가 관찰이 필요한 가설" xs={out.observations.hypotheses} api={api} />
        </Sec>}
        {(arr(out.strengths).length > 0 || arr(out.improvements).length > 0) && <Sec title="6. 강점 및 개선점"><L title="강점" xs={out.strengths} api={api} /><L title="개선점" xs={out.improvements} api={api} /></Sec>}
        {arr(out.next_watch).length > 0 && <Sec title="7. 다음 주 관찰 목표"><ul className="ml-5 list-disc">{arr(out.next_watch).map((w: Any, i: number) => <li key={i}>{typeof w === "string" ? w : <><b>{w.what}</b>{w.why ? ` · 왜: ${w.why}` : ""}{w.how ? ` · 어떻게: ${w.how}` : ""}</>}</li>)}</ul></Sec>}
      </>}
      {monthly && <>
        {out.profile && <Sec title="1. 월간 종합 프로파일"><p className="whitespace-pre-wrap">{out.profile}</p></Sec>}
        {out.areas && <Sec title="2. 영역별 프로파일">{AREA.map(([k, t]) => out.areas[k] && <div key={k} className="mt-2"><p className="font-bold text-indigo-900">{t}</p><L title="강점" xs={out.areas[k].strengths} api={api} /><L title="어려움" xs={out.areas[k].difficulties} api={api} /><L title="변화" xs={out.areas[k].changes} api={api} /></div>)}</Sec>}
        {arr(out.gap).length > 0 && <Sec title="3. 능력과 수행의 차이"><L title="" xs={out.gap} api={api} /></Sec>}
        {out.thinking_style && <Sec title="4. 사고 및 문제 해결 특성">
          <L title="선호하는 문제 해결 방식" xs={out.thinking_style.preferred} api={api} />
          <L title="강점을 보이는 유형" xs={out.thinking_style.strong_types} api={api} />
          <L title="어려움을 보이는 유형" xs={out.thinking_style.weak_types} api={api} />
          <L title="추론과 논리 전개" xs={out.thinking_style.reasoning} api={api} />
          <L title="새로운 상황에 적용" xs={out.thinking_style.transfer} api={api} />
          <L title="자기수정" xs={out.thinking_style.self_correction} api={api} />
        </Sec>}
        {arr(out.exec_traits).length > 0 && <Sec title="5. 실행 및 자기관리 특성"><L title="" xs={out.exec_traits} api={api} /></Sec>}
        {arr(out.emotion_traits).length > 0 && <Sec title="6. 정서 및 환경적 특성"><L title="" xs={out.emotion_traits} api={api} /></Sec>}
        {out.vs_last_month && <Sec title="7. 전월 대비 변화">
          <L title="개선된 영역" xs={out.vs_last_month.improved} api={api} />
          <L title="유지되는 강점" xs={out.vs_last_month.kept} api={api} />
          <L title="변화가 없는 영역" xs={out.vs_last_month.unchanged} api={api} />
          <L title="악화된 영역" xs={out.vs_last_month.worse} api={api} />
          <L title="아직 판단하기 어려운 영역" xs={out.vs_last_month.undecided} api={api} />
          {out.vs_last_month.note && <p className="mt-1 text-sm text-slate-600">{out.vs_last_month.note}</p>}
        </Sec>}
        {out.next_month && <Sec title="8. 다음 달 관찰 및 교육 방향">
          <L title="유지할 학습 환경" xs={out.next_month.environment} api={api} />
          <L title="개선이 필요한 실행 행동" xs={out.next_month.exec} api={api} />
          <L title="추가로 확인할 학습 특성" xs={out.next_month.verify} api={api} />
          <L title="관찰할 문제 유형" xs={out.next_month.problem_types} api={api} />
          <L title="부모 개입 조정" xs={out.next_month.parent_adjust} api={api} />
        </Sec>}
      </>}
    </div>
  );
}

// ── v3 (12/12 지향 분석 원칙): 신뢰도 3단계 + 영역 A~G + 결론마다 6요소(문제·강점, 근거, 원인, 추가 확인, 다음 적용, 관찰 기준)
const LV3: Record<string, [string, string]> = {
  사실: ["확인된 사실", "bg-slate-200 text-slate-800"],
  해석: ["가능성 높은 해석", "bg-indigo-100 text-indigo-800"],
  관찰필요: ["추가 관찰 필요", "bg-amber-100 text-amber-800"],
};
const AREA3: Record<string, string> = { A: "능력과 수행", B: "사고 과정", C: "실행기능", D: "학습 방식", E: "오답·개선", F: "메타인지", G: "종합 변화" };
const SRC: Record<string, string> = { 기록: "기록", 자기평가: "시윤이 자기평가", 부모관찰: "부모 관찰" };
const PARTS: [string, string][] = [["cause", "가능한 원인"], ["check", "추가로 확인할 것"], ["apply", "다음에 적용할 방법"], ["measure", "좋아졌는지 볼 기준"]];

function C3({ f, api }: { f: Any; api: Api }) {
  if (typeof f === "string") return <li className="mb-2">{f}</li>;
  const refs = arr(f?.refs);
  const lv = LV3[f?.level] ?? LV3["관찰필요"];
  const parts = PARTS.filter(([k]) => f?.[k]);
  return (
    <li className="mb-3 list-none">
      <div className="flex flex-wrap items-center gap-1 text-xs">
        {f?.level && <span className={`rounded px-1.5 py-0.5 font-bold ${lv[1]}`}>{lv[0]}</span>}
        {f?.area && AREA3[f.area] && <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800 ring-1 ring-emerald-200">{f.area} {AREA3[f.area]}</span>}
        {f?.src && f.src !== "기록" && <span className="rounded bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">{SRC[f.src] ?? f.src}</span>}
      </div>
      <p className="mt-0.5">{f?.text}</p>
      {(f?.basis || refs.length > 0) && <p className="text-sm text-slate-600"><span className="font-semibold">근거</span> {f?.basis ?? ""}{refs.length > 0 && <Evidence refs={refs} api={api} />}</p>}
      {parts.length > 0 && <dl className="mt-1 space-y-0.5 rounded-lg bg-slate-50 p-2 text-sm">
        {parts.map(([k, t]) => <div key={k} className="sm:flex sm:gap-2"><dt className="shrink-0 font-semibold text-slate-700 sm:w-32">{t}</dt><dd className="text-slate-800">{String(f[k])}</dd></div>)}
      </dl>}
    </li>
  );
}

function L3({ title, xs, api }: { title?: string; xs: Any; api: Api }) {
  const list = arr(xs);
  if (!list.length) return null;
  return <div className="mt-2">{title && <p className="mb-1 font-bold text-indigo-900">{title}</p>}<ul>{list.map((f, i) => <C3 key={i} f={f} api={api} />)}</ul></div>;
}
const has = (...xs: Any[]) => xs.some((x) => arr(x).length > 0);

export function ReportV3({ out, api }: { out: Any; api: Api }) {
  const p = out.period ?? {};
  const monthly = out.overall != null || out.subjects != null || out.solving != null;
  return (
    <div className="text-[15px] leading-relaxed">
      <p className="text-sm text-slate-500">분석 기간 {p.from ?? "-"} ~ {p.to ?? "-"}{p.days != null ? ` · 공부한 날 ${p.days}일` : ""}{p.note_days != null ? ` · 부모 기록 ${p.note_days}일` : ""}{p.note ? ` · ${p.note}` : ""}</p>
      <p className="mt-1 flex flex-wrap items-center gap-1 text-xs">{Object.values(LV3).map(([t, c]) => <span key={t} className={`rounded px-1.5 py-0.5 font-bold ${c}`}>{t}</span>)}<span className="text-slate-500">근거 보기를 누르면 원본 기록이 열려요</span></p>
      {!monthly && <>
        {(out.summary || has(out.key)) && <Sec title="1. 이번 주 종합 해석">{out.summary && <p className="whitespace-pre-wrap">{out.summary}</p>}<L3 xs={out.key} api={api} /></Sec>}
        {has(out.patterns) && <Sec title="2. 주요 관찰 패턴"><L3 xs={out.patterns} api={api} /></Sec>}
        {has(out.strengths) && <Sec title="3. 강점 및 긍정적인 변화"><L3 xs={out.strengths} api={api} /></Sec>}
        {has(out.difficulties) && <Sec title="4. 어려움 및 원인 분석"><L3 xs={out.difficulties} api={api} /></Sec>}
        {has(out.errors) && <Sec title="5. 오답 및 사고 과정 분석"><L3 xs={out.errors} api={api} /></Sec>}
        {out.exec && (has(out.exec.items) || out.exec.types) && <Sec title="6. 실행기능 분석">
          {out.exec.types && <p className="text-sm text-slate-600">끝낸 과제: A 스스로 시작해 끝까지 {out.exec.types.A ?? 0} · B 늦게 시작했지만 혼자 {out.exec.types.B ?? 0} · C 말해서 시작 {out.exec.types.C ?? 0} · D 부모 도움 {out.exec.types.D ?? 0}</p>}
          <L3 xs={out.exec.items} api={api} />
        </Sec>}
        {out.next && has(out.next.keep, out.next.change, out.next.check) && <Sec title="7. 다음 주 제안">
          <L3 title="유지할 방법" xs={out.next.keep} api={api} />
          <L3 title="바꿀 방법" xs={out.next.change} api={api} />
          <L3 title="추가로 확인할 것" xs={out.next.check} api={api} />
        </Sec>}
      </>}
      {monthly && <>
        {out.overall && <Sec title="1. 월간 종합 평가"><p className="whitespace-pre-wrap">{out.overall}</p></Sec>}
        {arr(out.subjects).length > 0 && <Sec title="2. 과목별 학습 특성">{arr(out.subjects).map((s: Any, i: number) => <div key={i} className="mt-2 border-t border-slate-100 pt-2 first:border-0 first:pt-0">
          <p className="font-extrabold text-slate-900">{SUBJECT_LABEL[s.subject] ?? s.subject}</p>
          <L3 title="강점" xs={s.strengths} api={api} /><L3 title="취약점" xs={s.weak} api={api} /><L3 title="개념 적용" xs={s.apply} api={api} />
        </div>)}</Sec>}
        {has(out.solving) && <Sec title="3. 사고력 및 문제 해결"><L3 xs={out.solving} api={api} /></Sec>}
        {has(out.exec) && <Sec title="4. 실행기능 변화"><L3 xs={out.exec} api={api} /></Sec>}
        {has(out.error_fix) && <Sec title="5. 오답 개선 능력"><L3 xs={out.error_fix} api={api} /></Sec>}
        {has(out.meta) && <Sec title="6. 메타인지 변화"><L3 xs={out.meta} api={api} /></Sec>}
        {out.vs_last && <Sec title="7. 이전 달과의 비교">
          <L3 title="개선된 영역" xs={out.vs_last.improved} api={api} />
          <L3 title="유지되는 영역" xs={out.vs_last.kept} api={api} />
          <L3 title="정체된 영역" xs={out.vs_last.stalled} api={api} />
          <L3 title="악화된 영역" xs={out.vs_last.worse} api={api} />
          {out.vs_last.note && <p className="mt-1 text-sm text-slate-600">{out.vs_last.note}</p>}
        </Sec>}
        {out.methods && has(out.methods.effective, out.methods.adjust) && <Sec title="8. 학습 방식의 효과"><L3 title="효과가 확인된 방법" xs={out.methods.effective} api={api} /><L3 title="조정이 필요한 방법" xs={out.methods.adjust} api={api} /></Sec>}
        {out.next && has(out.next.priorities, out.next.strategies, out.next.watch) && <Sec title="9. 다음 달 학습 방향">
          <L3 title="우선순위" xs={out.next.priorities} api={api} />
          <L3 title="구체적인 개선 전략" xs={out.next.strategies} api={api} />
          <L3 title="관찰 항목" xs={out.next.watch} api={api} />
        </Sec>}
      </>}
    </div>
  );
}
