"use client";
// 부모 화면: 어휘(12/21~ 화·목, 회당 8단어·사자성어 4개, 영어 없음) 진행·회차 기록·사고 유형별·자주 틀리는 단어·파트별 단어 상태
// 12/13 새 방식: 카드 뒷면(비슷한 말·반대말·같이 쓰는 말) · 핵심 3단어 파고들기(C·F·E) · 마무리 8(A3·B2·D1·E1·F1) · 문장 만들기 2(채점 탭)
import { useCallback, useEffect, useState } from "react";
import { Toon, partName } from "../kvocab/session";
import { Btn, Card, Loading, Pill, Progress, Segmented, overlayCls, sheetCls } from "../ui";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const WS: Record<string, [string, "slate" | "sky" | "amber" | "green" | "rose"]> = {
  new: ["처음", "slate"], learning: ["다시 익히는 중", "rose"], review: ["복습 중", "sky"], mastered: ["익힘", "green"],
};
const STEP: Record<string, string> = { warmup: "워밍업", cards1: "카드 1~4", check1: "미니 체크", cards2: "카드 5~8", check2: "짝 맞추기", deep: "파고들기", final: "마무리 퀴즈", write: "문장 만들기", done: "완료" };
const RT: Record<string, string> = { A: "기본 개념(뜻)", B: "정보 연결(비슷한 말·반대말)", C: "원인·결과(글 속 단서)", D: "자료 해석(글 속 뜻)", E: "상황 적용", F: "근거 판단(헷갈리는 말 구별)" };
const WHY: Record<string, string> = { concept: "뜻을 잘못 앎", link: "비슷한 말과 헷갈림", data: "앞뒤 단서를 놓침", expression: "어울리는 말·말투", guess: "근거 없이 고름", conclusion: "결과·이유를 잘못 고름", condition: "조건을 놓침" };
const pctOf = (ok: number, n: number) => (n ? Math.round((ok / n) * 100) : null);
const md = (iso: string | null) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
const kst = (ts: string | null) => (ts ? new Date(new Date(ts).getTime() + 9 * 3600e3).toISOString().slice(0, 10) : null);
const TYPE: Record<string, string> = { ko_en: "국어→영어", en_ko: "영어→뜻", blank: "예문 빈칸", meaning: "뜻 고르기", match: "짝 맞추기", deep: "파고들기", item: "정해 둔 문항" };

export function KVocabAdmin({ api, say }: P) {
  const [o, setO] = useState<Any>(null);
  const [view, setView] = useState("sessions");
  const [part, setPart] = useState<number | null>(null);
  const load = useCallback(async () => setO(await api("kvocab.overview")), [api]);
  useEffect(() => { load(); }, [load]);
  if (!o) return <Loading />;
  const c = o.counts;
  const total = c.new + c.learning + c.review + c.mastered;
  return (
    <>
      <p className="text-sm text-slate-500">화·목 20분, 한 번에 8단어(사자성어는 4개, 영어 없음). 워밍업 복습 → 만화 → 카드 4개씩 두 묶음(뜻·한자·원래 예문 → 비슷한 말·반대말·같이 쓰는 말, 묶음마다 미니 체크) → 핵심 3단어 파고들기(글 속 단서·헷갈리는 말 구별·어울리는 상황, 틀리면 카드 보고 한 번 더) → 마무리 퀴즈 8 → 문장 만들기 2(접속어로 두 생각 잇기, 채점 탭으로 와요). 못 끝내면 다음 회로 넘어가지 않아요.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">진행</p><p className="text-3xl font-extrabold text-amber-600">{o.done_parts}<span className="text-lg text-slate-400"> / {o.loaded_parts}회</span></p><Progress value={o.done_parts} max={o.loaded_parts || 1} /><p className="mt-1 text-xs text-slate-400">단어를 넣은 회차 {o.loaded_parts}개 ({partName(o.min_part ?? 1)}~{partName(o.max_part)})</p></Card>
        <Card className="min-w-0 p-3 sm:p-4"><p className="text-sm text-slate-500">다음 파트</p><p className="text-xl font-bold sm:text-2xl">{o.current_part ? partName(o.current_part) : "넣은 단어 다 함"}</p>{o.current_part && <button className="text-sm font-semibold text-amber-700 underline" onClick={() => setPart(o.current_part)}>단어 미리 보기</button>}</Card>
        <Card className="col-span-2 p-3 sm:col-span-1 sm:p-4"><p className="text-sm text-slate-500">단어 상태 ({total}개)</p>
          <div className="mt-1 flex flex-wrap gap-1.5">{Object.entries(WS).map(([k, [label, tone]]) => <Pill key={k} tone={tone}>{label} {c[k] ?? 0}</Pill>)}</div>
          <p className="mt-1 text-xs text-slate-400">지금 복습할 단어 {o.due}개 → 다음 회차 워밍업에 나와요</p></Card>
      </div>
      <div className="mt-4"><Segmented items={[["sessions", "회차 기록"], ["types", "사고 유형별"], ["weak", "자주 틀리는 단어"], ["parts", "회차별 단어"]]} active={view} onChange={setView} /></div>

      {view === "sessions" && <div className="mt-3 grid gap-2">{[...o.sessions].reverse().map((s: Any) => (
        <button key={s.id} onClick={() => setPart(s.part_number)} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white px-4 py-2 text-left ring-1 ring-slate-200 hover:bg-amber-50">
          <span className="flex-1 font-semibold">{partName(s.part_number)}</span>
          {s.warmup_total ? <span className="text-sm text-slate-600">워밍업 {s.warmup_correct ?? "-"}/{s.warmup_total}</span> : null}
          {s.deep_total ? <span className="text-sm text-slate-600">파고들기 {s.deep_correct ?? "-"}/{s.deep_total}</span> : null}
          {s.final_total ? <span className="text-sm font-semibold text-slate-700">마무리 {s.final_correct}/{s.final_total}</span> : null}
          {s.write ? <Pill tone={s.write.graded < s.write.n ? "amber" : "green"}>문장 {s.write.graded < s.write.n ? "채점 기다림" : `${s.write.ok}/${s.write.n}`}</Pill> : null}
          <Pill tone={s.status === "done" ? "green" : "sky"}>{s.status === "done" ? "완료" : STEP[s.step] ?? s.step}</Pill>
          <span className="text-sm text-slate-400">{md(s.date ?? kst(s.started_at))}</span>
        </button>
      ))}{!o.sessions.length && <Card className="text-slate-500">아직 시작한 회차가 없어요. 첫 회차는 12/15(화)예요.</Card>}</div>}

      {view === "types" && <TypeView t={o.types} />}

      {view === "weak" && <div className="mt-3 grid gap-2">{o.weak.map((w: Any) => (
        <Card key={w.word_id} className="flex flex-wrap items-center gap-2 p-4">
          <span className="min-w-0 flex-1"><b className="text-lg">{w.korean_word}</b>{w.english_word && <span className="ml-2 text-sky-700" lang="en">{w.english_word}</span>}<span className="block text-sm text-slate-500">{w.meaning_ko}</span></span>
          <span className="text-sm text-slate-400">{partName(w.part_number)}</span>
          <Pill tone={WS[w.status]?.[1] ?? "slate"}>{WS[w.status]?.[0]}</Pill>
          <Pill tone="rose">{w.wrong_count}번 틀림</Pill>
        </Card>
      ))}{!o.weak.length && <Card className="text-slate-500">아직 틀린 단어가 없어요.</Card>}</div>}

      {view === "parts" && <div className="mt-3 space-y-4">{([[1, "1단계 (비문학 한자어·개념어)"], [2, "2단계"], [3, "사자성어"]] as [number, string][]).map(([lv, label]) => {
        const ps = ((o.parts ?? DEFAULT_PARTS) as number[]).filter((n) => Math.floor(n / 100) === lv);
        if (!ps.length) return null;
        return <div key={lv}><p className="mb-2 text-sm font-bold text-slate-600">{label} · {ps.length}회</p><div className="grid grid-cols-5 gap-2 sm:grid-cols-10">{ps.map((n) => {
          const s = o.sessions.find((x: Any) => x.part_number === n && x.status === "done");
          return <button key={n} onClick={() => setPart(n)} className={`h-12 rounded-xl text-base font-bold ${s ? "bg-emerald-500 text-white" : n === o.current_part ? "bg-amber-400 text-white" : "bg-white ring-1 ring-slate-200"}`}>{n % 100}</button>;
        })}</div></div>;
      })}</div>}

      {part !== null && <PartDetail part={part} api={api} say={say} onClose={() => { setPart(null); load(); }} />}
    </>
  );
}

// 서버가 parts를 아직 안 줄 때(kvocab 함수 재배포 전) 쓰는 기본 회차: 1단계 20·2단계 12·사자성어 24
const DEFAULT_PARTS = [...Array.from({ length: 20 }, (_, i) => 101 + i), ...Array.from({ length: 12 }, (_, i) => 201 + i), ...Array.from({ length: 24 }, (_, i) => 301 + i)];

function TypeView({ t }: Any) {
  const rows = Object.entries(t ?? {}) as [string, Any][];
  const any = rows.some(([, g]) => g.n > 0);
  return <Card className="mt-3 p-4">
    <p className="mb-2 text-sm text-slate-500">처음 고른 답 기준(파고들기는 첫 시도). 사회·과학과 같은 A~F 유형이라 관찰·통계 탭 “사고 유형별”에도 함께 나와요.</p>
    {!any && <p className="text-slate-500">아직 푼 문제가 없어요.</p>}
    {any && <div className="grid gap-2">{rows.map(([k, g]) => {
      const r = pctOf(g.ok, g.n);
      const top = Object.entries(g.why as Record<string, number>).sort((a, b) => b[1] - a[1]).slice(0, 2);
      return <div key={k} className="rounded-xl bg-slate-50 p-3">
        <div className="flex flex-wrap items-center gap-2"><b className="w-6">{k}</b><span className="flex-1 text-slate-700">{RT[k]}</span><span className="text-sm text-slate-500">{g.n}문제</span><b className={r === null ? "text-slate-400" : r < 60 ? "text-rose-600" : "text-emerald-700"}>{r === null ? "-" : `${r}%`}</b></div>
        {g.n > 0 && <Progress value={g.ok} max={g.n} />}
        {top.length > 0 && <p className="mt-1 text-sm text-slate-500">틀린 까닭: {top.map(([w, n]) => `${WHY[w] ?? w} ${n}`).join(" · ")}</p>}
      </div>;
    })}</div>}
  </Card>;
}

function PartDetail({ part, api, say, onClose }: Any) {
  const [d, setD] = useState<Any>(null);
  const [tab, setTab] = useState("words");
  const load = useCallback(async () => setD(await api("kvocab.part", { part_number: part })), [api, part]);
  useEffect(() => { load(); }, [load]);
  const s = d?.sessions?.[d.sessions.length - 1];
  const wordOf = (id: string) => d?.words.find((w: Any) => w.id === id);
  const hasExtra = d?.words.some((w: Any) => w.extra);
  return (
    <div className={overlayCls} onClick={onClose}>
      <div className={sheetCls + " max-w-3xl"} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-2"><h2 className="flex-1 text-2xl font-extrabold">{partName(part)}</h2><Btn kind="sub" size="sm" onClick={onClose}>닫기 ✕</Btn></div>
        {!d ? <Loading /> : <>
          <div className="mb-3"><Segmented items={[["words", "단어 카드"], ...(hasExtra ? [["items", "문제 미리 보기"]] : []), ...(s ? [["record", "풀이 기록"]] : [])] as [string, string][]} active={tab} onChange={setTab} /></div>
          {tab === "words" && <>
            <div className="mb-3"><Toon part={part} /></div>
            <div className="grid gap-2">{d.words.map((w: Any) => (
              <div key={w.id} className={`rounded-2xl p-3 ring-1 ${w.active ? "bg-white ring-slate-200" : "bg-slate-50 opacity-60 ring-slate-100"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-6 font-bold text-slate-400">{w.seq}</span>
                  <b className="text-lg">{w.korean_word}</b>{w.english_word && <span className="text-sky-700" lang="en">{w.english_word}</span>}
                  {w.extra?.core && <Pill tone="amber">⭐ 핵심</Pill>}
                  <span className="flex-1" />
                  {w.progress && <Pill tone={WS[w.progress.status]?.[1] ?? "slate"}>{WS[w.progress.status]?.[0]}</Pill>}
                  {w.progress?.wrong_count > 0 && <Pill tone="rose">{w.progress.wrong_count}번 틀림</Pill>}
                  {w.progress?.next_review_at && <span className="text-xs text-slate-400">{new Date(w.progress.next_review_at) <= new Date() ? "다음 회차에 복습" : `다음 복습 ${md(kst(w.progress.next_review_at))}`}</span>}
                  <Btn kind="ghost" size="sm" onClick={async () => { await api("kvocab.word_active", { id: w.id, active: !w.active }); say(w.active ? "이 단어를 뺐어요(아직 안 연 회차부터)" : "다시 넣었어요"); load(); }}>{w.active ? "빼기" : "다시 넣기"}</Btn>
                </div>
                {w.extra?.dict && <p className="pl-8 text-slate-800">사전식 뜻: {w.extra.dict}</p>}
                <p className="pl-8 text-slate-700">{w.extra?.dict ? "쉬운 뜻: " : ""}{w.meaning_ko}</p>
                <p className="pl-8 text-sm text-slate-500">예문: {w.example_sentence}</p>
                {w.extra && <div className="mt-1 pl-8 text-sm text-slate-600">
                  {w.extra.colloc?.length > 0 && <p>같이 쓰는 말: {w.extra.colloc.join(" · ")}</p>}
                  {w.extra.syn?.length > 0 && <p>비슷한 말: {w.extra.syn.map((r: Any) => `${r.w}${r.diff ? `(${r.diff})` : ""}`).join(" / ")}</p>}
                  {w.extra.ant?.length > 0 && <p>반대말: {w.extra.ant.map((r: Any) => `${r.w}${r.diff ? `(${r.diff})` : ""}`).join(" / ")}</p>}
                  {w.extra.pair?.length > 0 && <p>헷갈리기 쉬운 말: {w.extra.pair.map((r: Any) => `${r.w}${r.diff ? `(${r.diff})` : ""}`).join(" / ")}</p>}
                </div>}
              </div>
            ))}</div>
          </>}

          {tab === "items" && <div className="grid gap-2">
            <p className="text-sm text-slate-500">보기 맨 앞(초록)이 정답이에요. 아이 화면에서는 보기가 섞여 나와요. 틀린 보기 옆은 그 보기를 고르면 짐작되는 원인이에요.</p>
            {d.words.filter((w: Any) => w.extra?.deep).map((w: Any) => <div key={w.id} className="rounded-2xl bg-teal-50 p-3 ring-1 ring-teal-100">
              <p className="mb-1 font-bold">⭐ {w.korean_word} · 파고들기</p>
              {w.extra.deep.map((it: Any, k: number) => <ItemPreview key={k} it={it} />)}
            </div>)}
            <div className="rounded-2xl bg-violet-50 p-3 ring-1 ring-violet-100">
              <p className="mb-1 font-bold">마무리 퀴즈 정해 둔 문항 (나머지 3단어는 뜻·영어 문제가 자동으로 나와요)</p>
              {d.words.filter((w: Any) => w.extra?.final).map((w: Any) => <div key={w.id}><p className="mt-2 text-sm font-bold text-slate-500">{w.korean_word}</p><ItemPreview it={w.extra.final} /></div>)}
            </div>
            {d.sentences.length > 0 && <div className="rounded-2xl bg-fuchsia-50 p-3 ring-1 ring-fuchsia-100">
              <p className="mb-1 font-bold">문장 만들기</p>
              {d.sentences.map((q: Any) => <div key={q.id} className="mb-2"><p className="text-slate-800">[{q.word}] {q.prompt}</p>{q.example && <p className="text-sm text-slate-500">예시 답: {q.example}</p>}</div>)}
            </div>}
          </div>}

          {tab === "record" && s && <div>
            <p className="mb-2 font-bold">풀이 기록 <span className="text-sm font-normal text-slate-400">{md(kst(s.started_at))} · {s.status === "done" ? "완료" : STEP[s.step]}</span></p>
            {(["warmup", "check1", "check2", "deep", "final"] as const).map((k) => (s[k] ?? []).length > 0 && (
              <div key={k} className="mb-2 rounded-xl bg-slate-50 p-3">
                <p className="mb-1 text-sm font-bold text-slate-500">{{ warmup: "워밍업 복습", check1: "미니 체크(뜻)", check2: "짝 맞추기", deep: "핵심 단어 파고들기 (첫 시도 기준)", final: "마무리 퀴즈" }[k]}</p>
                {s[k].map((q: Any) => <QRow key={q.id} q={q} w={wordOf(q.word_id)} />)}
              </div>
            ))}
            {(s.write ?? []).length > 0 && <div className="mb-2 rounded-xl bg-fuchsia-50 p-3">
              <p className="mb-1 text-sm font-bold text-slate-500">문장 만들기</p>
              {s.write.map((a: Any) => { const q = d.sentences.find((x: Any) => x.id === a.question_id); return <div key={a.id} className="mb-2">
                <p className="text-sm text-slate-500">[{q?.word}] {q?.prompt}</p>
                <p className="text-lg">📝 {a.answer}</p>
                <p className="text-sm">{a.final_correct === null ? <span className="text-amber-700">채점 기다림 → 채점 탭에서 채점해 주세요(AI 의견 요청도 거기서)</span> : a.final_correct ? <span className="text-emerald-700">⭕ 맞음{a.needs_more ? " (보완)" : ""}</span> : <span className="text-rose-600">❌ 다시 쓰기</span>}</p>
                {a.ai && <p className="text-sm text-slate-500">AI: {a.ai.suggest_correct ? "맞음 제안" : "다시 쓰기 제안"} · {a.ai.reason}</p>}
                {a.feedback.map((f: string, i: number) => <p key={i} className="text-sm text-slate-700">💬 {f}</p>)}
              </div>; })}
            </div>}
            {s.write?.length === 0 && s.step === "write" && <p className="text-sm text-slate-500">문장 만들기 단계예요(아직 안 냄).</p>}
          </div>}
        </>}
      </div>
    </div>
  );
}

function ItemPreview({ it }: Any) {
  return <div className="mt-2 rounded-xl bg-white p-3 text-sm ring-1 ring-slate-100">
    <p className="font-semibold text-slate-500">{it.rtype} {RT[it.rtype] ?? ""}</p>
    {it.text && <p className="text-slate-600">📄 {it.text}</p>}
    <p className="font-semibold text-slate-800">{it.ask}</p>
    {it.options.map((o: string, k: number) => <p key={k} className={k === 0 ? "text-emerald-700" : "text-slate-600"}>{k === 0 ? "⭕" : "·"} {o}{k > 0 && it.why?.[k] ? <span className="text-slate-400"> ({WHY[it.why[k]] ?? it.why[k]})</span> : null}</p>)}
    {it.explain && <p className="text-slate-500">풀이: {it.explain}</p>}
  </div>;
}

function QRow({ q, w }: Any) {
  const done = q.picked !== undefined && q.picked !== null;
  if (q.type === "match") return <p className="text-sm">{q.by === "syn" ? "비슷한 말 짝" : TYPE.match}: {done ? (q.correct ? "⭕ 다 맞힘" : `❌ ${q.left.filter((_: Any, k: number) => !q.right_each?.[k]).map((l: Any) => l.text).join(", ")} 틀림`) : "아직"}</p>;
  const first = q.type === "deep" ? q.first_pick ?? q.picked : q.picked;
  const why = done && !q.correct && Array.isArray(q.why) ? q.why[first] : null;
  return (
    <p className="text-sm">
      {done ? (q.correct ? "⭕" : "❌") : "·"} <span className="text-slate-400">[{q.rtype ?? ""} {q.type === "deep" || q.type === "item" ? (RT[q.rtype] ?? "") : TYPE[q.type] ?? q.type}]</span> {w ? <b>{w.korean_word}</b> : q.prompt}
      {(q.type === "deep" || q.type === "item") && <span className="text-slate-500"> {q.ask}</span>}
      {done && !q.correct && <span className="text-rose-600"> · 처음 고른 답: {q.options[first]}{why ? ` (${WHY[why] ?? why})` : ""}</span>}
      {q.type === "deep" && done && !q.correct && <span className="text-slate-500"> → 두 번째 {q.picked === q.answer ? "맞힘" : "또 틀림(정답·풀이 봄)"}</span>}
    </p>
  );
}
