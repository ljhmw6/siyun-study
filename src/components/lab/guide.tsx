"use client";
// 시윤랩 가이드: 아이가 언제든 펴 보는 안내서. go가 있으면 해당 메뉴로 바로 가는 버튼을 보여 준다(부모 화면에서는 읽기만).
import { useState, type ReactNode } from "react";
import { GUIDE_CHECK, GUIDE_COACH, GUIDE_EXAMPLES, GUIDE_FIELDS, GUIDE_FIRST, GUIDE_FLOW, GUIDE_INTRO, GUIDE_RECORD, GUIDE_RULES, GUIDE_SESSION, GUIDE_START, GUIDE_STUCK } from "@/lib/labGuide";

const SECTIONS: [string, string][] = [
  ["intro", "시윤랩은?"], ["flow", "진행 순서"], ["first", "첫 걸음"], ["session", "한 번 할 때"], ["stuck", "막힐 때"],
  ["coach", "코치 쓰는 법"], ["rules", "약속"], ["examples", "예시"], ["check", "완성 체크"],
];

function Sec({ id, n, title, sub, children }: { id: string; n: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={`g-${id}`} className="scroll-mt-28 pt-8">
      <p className="text-sm font-bold tracking-widest text-teal-600">{n}</p>
      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h2>
      {sub && <p className="mt-1 text-slate-500">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
const Note = ({ children }: { children: ReactNode }) => <p className="mt-4 rounded-2xl bg-slate-900 px-5 py-4 font-semibold text-white">{children}</p>;

export function LabGuide({ go }: { go?: (tab: string) => void }) {
  const [ex, setEx] = useState(GUIDE_EXAMPLES[0].key);
  const [checked, setChecked] = useState<number[]>([]);
  const e = GUIDE_EXAMPLES.find((x) => x.key === ex)!;
  return (
    <div className="pb-6">
      {/* 표지 */}
      <div className="overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
        <p className="text-sm font-bold tracking-widest text-teal-300">PROJECT GUIDE</p>
        <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">{GUIDE_INTRO.title}</h1>
        <p className="mt-3 text-lg text-slate-300">{GUIDE_INTRO.sub}</p>
      </div>
      {/* 목차 */}
      <nav className="sticky top-[64px] z-10 -mx-4 mt-3 flex gap-1.5 overflow-x-auto bg-slate-50/95 px-4 py-2 backdrop-blur">
        {SECTIONS.map(([k, l]) => <a key={k} href={`#g-${k}`} className="shrink-0 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">{l}</a>)}
      </nav>

      <Sec id="intro" n="01" title="시윤랩은 어떤 곳일까?" sub="정해진 문제를 푸는 곳이 아니라, 네가 궁금한 걸 직접 탐구하는 곳이야.">
        <div className="grid gap-3 sm:grid-cols-3">
          {GUIDE_INTRO.pillars.map(([t, d], i) => <div key={t} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><p className="text-3xl font-black text-teal-500">{i + 1}</p><b className="text-lg">{t}</b><p className="mt-1 text-slate-600">{d}</p></div>)}
        </div>
        <p className="mb-2 mt-5 font-bold text-slate-700">어떤 주제든 괜찮아</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {GUIDE_FIELDS.map(([t, d]) => <div key={t} className="rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200"><b>{t}</b><p className="text-sm text-slate-500">{d}</p></div>)}
        </div>
        <p className="mt-3 text-slate-600">예: &ldquo;몬스터가 진화하는 게임을 만들고 싶어.&rdquo; 같은 생각도 좋은 출발이야. 없는 분야는 직접 만들 수 있어.</p>
        <Note>{GUIDE_INTRO.note}</Note>
      </Sec>

      <Sec id="flow" n="02" title="프로젝트는 이렇게 진행돼" sub="처음부터 완벽할 필요 없어. 한 단계씩 가면 돼.">
        <ol className="grid gap-2">
          {GUIDE_FLOW.map((s, i) => (
            <li key={s.name} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 font-bold text-white">{i + 1}</span>
              <div className="flex-1"><b className="text-lg">{s.name}</b><p className="text-slate-700">{s.what}</p><p className="mt-1 text-sm text-slate-500">어디서: {s.where}</p></div>
              {go && s.tab && <button onClick={() => go(s.tab!)} className="self-center rounded-xl bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">가기</button>}
            </li>
          ))}
        </ol>
        <Note>시작하기 전에 &ldquo;무엇을 만들거나 알아내면 완성일까?&rdquo;를 먼저 정해 봐.</Note>
      </Sec>

      <Sec id="first" n="03" title="아이디어를 프로젝트로 바꾸기" sub="처음엔 이 세 가지만 생각해도 충분해.">
        <div className="grid gap-3 sm:grid-cols-3">
          {GUIDE_FIRST.questions.map(([q, ex2], i) => <div key={q} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><b className="text-lg">{"①②③"[i]} {q}</b><p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-slate-600">예: {ex2}</p></div>)}
        </div>
        <p className="mt-3 rounded-2xl bg-teal-50 px-4 py-3 text-teal-900 ring-1 ring-teal-200">{GUIDE_FIRST.tip}</p>
        <Note>{GUIDE_FIRST.limit}</Note>
        {go && <button onClick={() => go("ideas")} className="mt-3 min-h-12 w-full rounded-2xl bg-teal-400 font-bold text-slate-900">아이디어 보관함으로 가기</button>}
      </Sec>

      <Sec id="session" n="04" title="한 번 할 때 이렇게 해 봐" sub="매일 오래 할 필요 없어. 들어올 때마다 이 순서로.">
        <ol className="grid gap-2 sm:grid-cols-2">
          {GUIDE_SESSION.map(([t, d, ex2], i) => <li key={t} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><b className="text-lg">{i + 1}. {t}</b><p className="text-slate-700">{d}</p>{ex2 && <p className="mt-1 text-sm text-slate-500">{ex2}</p>}</li>)}
        </ol>
        <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <b>활동 기록에 남길 것</b>
          <ul className="mt-2 grid gap-1">{GUIDE_RECORD.map((r) => <li key={r} className="flex gap-2 text-slate-700"><span className="text-teal-500">•</span>{r}</li>)}</ul>
          <p className="mt-2 text-sm text-slate-500">길게 안 써도 돼. 한 줄, 사진, 숫자면 충분해.</p>
        </div>
        <Note>계획보다 중요한 건 실제로 해 보는 거야. 작은 행동 하나가 멋진 계획보다 나아.</Note>
      </Sec>

      <Sec id="stuck" n="05" title="잘 안 풀릴 때" sub="바로 포기하지 말고, 지금 상황부터 살펴보자.">
        <div className="grid gap-2 sm:grid-cols-2">
          {GUIDE_STUCK.map(([q, a]) => <div key={q} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><b className="text-lg">{q}</b><p className="mt-1 text-slate-700">{a}</p></div>)}
        </div>
        <Note>중요한 건 멈춘 이유를 알고, 다음 행동을 스스로 정하는 거야.</Note>
      </Sec>

      <Sec id="coach" n="06" title="코치는 네 생각을 돕는 파트너" sub="답을 맡기기보다, 네 생각을 먼저 말하고 물어봐.">
        <div className="rounded-2xl bg-slate-900 p-5 text-white"><b className="text-teal-300">질문 코치</b><p className="mt-1">{GUIDE_COACH.now}</p><p className="mt-2 text-sm text-slate-300">{GUIDE_COACH.later}</p></div>
        <p className="mb-2 mt-4 font-bold text-slate-700">이렇게 물어보면 좋아</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {GUIDE_COACH.examples.map(([w, q]) => <div key={w} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><p className="text-sm font-semibold text-slate-500">{w}</p><p className="mt-1 font-semibold">&ldquo;{q}&rdquo;</p></div>)}
        </div>
        <Note>{GUIDE_COACH.rule}</Note>
      </Sec>

      <Sec id="rules" n="07" title="시윤랩에서 기억할 약속" sub="너를 막으려는 게 아니라, 끝까지 완성하도록 돕는 약속이야.">
        <ol className="grid gap-2 sm:grid-cols-2">
          {GUIDE_RULES.map((r, i) => <li key={r} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-400 font-bold text-slate-900">{i + 1}</span><b>{r}</b></li>)}
        </ol>
        <Note>실패하지 않는 것보다, 실패에서 배워서 다음 행동을 바꾸는 게 중요해.</Note>
      </Sec>

      <Sec id="examples" n="08" title="프로젝트는 이렇게 진행할 수 있어" sub="정답이나 숙제가 아니야. 네 주제로 하면 어떤 일을 하게 되는지 보여 주는 예시야.">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {GUIDE_EXAMPLES.map((x) => <button key={x.key} onClick={() => setEx(x.key)} className={`min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${ex === x.key ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}>{x.tag}</button>)}
        </div>
        <div className="mt-3 rounded-3xl bg-white p-5 ring-1 ring-slate-200">
          <p className="text-sm font-semibold text-teal-700">{e.tag}</p>
          <h3 className="text-xl font-extrabold">{e.title}</h3>
          <p className="mt-1 text-slate-600">목표: {e.goal}</p>
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {e.steps.map((s, i) => (
              <div key={s.name} className="rounded-2xl bg-slate-50 p-4">
                <b className="text-lg">{i + 1}단계 · {s.name}</b>
                <p className="mt-2 text-sm font-semibold text-slate-500">내가 할 일</p>
                <ul className="mt-1 grid gap-0.5">{s.todo.map((t) => <li key={t} className="flex gap-1.5 text-slate-700"><span className="text-teal-500">•</span>{t}</li>)}</ul>
                <p className="mt-3 text-sm font-semibold text-slate-500">{s.recordLabel ?? "기록할 것"}</p>
                <ul className="mt-1 grid gap-0.5">{s.record.map((t) => <li key={t} className="flex gap-1.5 text-slate-700"><span className="text-slate-400">✓</span>{t}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-slate-700">결과물: <b>{e.result}</b></p>
          <p className="mt-2 rounded-xl bg-teal-50 px-4 py-3 text-teal-900">코치에게 물어보기: &ldquo;{e.ask}&rdquo;</p>
        </div>
        <Note>AI나 다른 사람이 대신 만들어 주는 게 아니라, 네가 직접 고르고 해 보는 과정이 프로젝트야.</Note>
      </Sec>

      <Sec id="check" n="09" title="완성 체크리스트" sub="'다 했다'고 하기 전에 스스로 확인해 봐. (여기 체크는 저장되지 않아)">
        <div className="grid gap-2">
          {GUIDE_CHECK.map((c, i) => (
            <label key={c} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-4 ring-1 ${checked.includes(i) ? "bg-teal-50 ring-teal-300" : "bg-white ring-slate-200"}`}>
              <input type="checkbox" className="h-5 w-5" checked={checked.includes(i)} onChange={() => setChecked(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i])} />
              <span className="font-semibold">{c}</span>
            </label>
          ))}
        </div>
        <Note>모든 걸 완벽하게 할 필요는 없어. 실제로 무엇을 했는지 솔직하게 남기는 게 중요해.</Note>
      </Sec>

      <section className="mt-10 rounded-3xl bg-gradient-to-br from-teal-400 to-sky-400 p-6 text-slate-900">
        <h2 className="text-2xl font-black">이제 네 차례야</h2>
        <p className="mt-1">예시를 그대로 따라 할 필요 없어. 첫 프로젝트는 작게 시작해도 좋아.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">{GUIDE_START.map(([t, q]) => <div key={t} className="rounded-2xl bg-white/80 p-4"><b>{t}</b><p className="mt-1 text-slate-700">{q}</p></div>)}</div>
        <p className="mt-4 font-bold">작은 결과를 끝까지 완성한 경험이 다음 프로젝트의 출발점이 돼.</p>
        {go && <button onClick={() => go("ideas")} className="mt-4 min-h-12 w-full rounded-2xl bg-slate-900 font-bold text-white">아이디어 적으러 가기</button>}
      </section>
    </div>
  );
}
