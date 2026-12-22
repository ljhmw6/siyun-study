"use client";
// 성장 기록 → 🎯 영과고 준비(12/22 지향): 시험·검사·수상·자격 기록, 공부방 데이터, 영과고 관점 정리, 월별 정리.
// 시험·검사 결과는 여기에만 둔다(아카이브에는 넣지 않음). 자료는 diary 함수(diary.growth, 부모 키만).
// 월별 정리(growth_docs 'month:YYYY-MM:ygh' / 'month:YYYY-MM:archive')는 매월 1일 예약 작업이 지난달 사진·글·공부방 데이터로 채운다.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Btn, Card, Empty, Field, Loading, Pill, Segmented, inputCls, overlayCls, sheetCls } from "../ui";
import { SUBJECT_LABEL, shrinkPhoto } from "@/lib/api";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
type File_ = { path: string; url: string | null };
type Rec = { id: string; kind: string; date: string; when_label: string | null; title: string; org: string | null; result: string | null; note: string | null; files: File_[] };

const KIND: Record<string, [string, string]> = { test: ["📝", "시험·검사"], award: ["🏅", "수상"], cert: ["🎖️", "자격·급수"], activity: ["🔭", "활동"] };
const dot = (d: string) => d.replaceAll("-", ".");
const pct = (ok: number, n: number) => (n ? Math.round((ok / n) * 100) : 0);

export function useGrowthData(api: P["api"], say: P["say"]) {
  const [d, setD] = useState<Any>(null);
  const load = useCallback(() => api("diary.growth").then(setD).catch((e: Error) => { say(e.message); setD({ records: [], docs: {}, study: null, error: e.message }); }), [api, say]);
  useEffect(() => { load(); }, [load]);
  return [d, load] as const;
}

function List({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return <ul className="ml-5 list-disc space-y-1.5 text-base text-slate-800">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}
function Sec({ title, children }: { title: string; children: ReactNode }) {
  return <Card className="mb-3"><h3 className="mb-2 text-lg font-bold text-slate-900">{title}</h3>{children}</Card>;
}

// ---------- 지금 위치: 정리 글 + 공부방 데이터 ----------
function Now({ d }: { d: Any }) {
  const o = d.docs?.ygh_overview;
  return (
    <>
      {o ? (
        <>
          <Card className="mb-3 bg-indigo-50 ring-indigo-100">
            <p className="mb-1 text-sm font-semibold text-indigo-700">{o.as_of ? `${dot(o.as_of)} 정리` : ""}</p>
            <p className="text-base leading-relaxed text-slate-800">{o.summary}</p>
          </Card>
          <div className="grid gap-3 md:grid-cols-2">
            <Sec title="💪 강점"><List items={o.strengths} /></Sec>
            <Sec title="🔧 채워 갈 부분"><List items={o.gaps} /></Sec>
          </div>
        </>
      ) : <Empty icon="🎯">아직 정리 글이 없어요.</Empty>}
      <Tracks s={d.study} />
      <Study s={d.study} />
      {o?.roadmap?.length > 0 && <Roadmap rows={o.roadmap} />}
      {o?.caution && <p className="mb-3 text-sm text-slate-500">{o.caution}</p>}
    </>
  );
}

// ---------- 단계별 준비 흐름(12/22 지향: 더 자세히) — 시기마다 과목별 목표와 할 일, 지금 시기를 표시 ----------
const SUBJ_ICON: Record<string, string> = { 수학: "📐", 과학: "🔬", 정보: "💻", 국어: "📖", 영어: "🔤" };
// 12/22 지향 "너무 나열형": 위 시기 띠에서 하나를 골라 한 칸씩 본다(처음엔 지금 시기)
const chipLabel = (r: Any) => {
  const g = String(r.grade ?? "").split(" ")[0];
  if (String(r.when).includes("겨울")) return ["겨울", "방학"];
  return [g, String(r.when).includes("상반기") ? "상반기" : String(r.when).includes("하반기") ? "하반기" : String(r.when).replace(/년.*/, "")];
};
function Roadmap({ rows }: { rows: Any[] }) {
  const [ym] = useState(() => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 7));
  const nowIdx = Math.max(0, rows.findIndex((r) => r.from && r.to && r.from <= ym && ym <= r.to));
  const [sel, setSel] = useState(nowIdx);
  const r = rows[Math.min(sel, rows.length - 1)];
  const isNow = sel === nowIdx;
  if (!r?.subjects) return <Sec title="🗺️ 단계별 준비 흐름"><ul className="space-y-2">{rows.map((x, i) => <li key={i}><b className="text-indigo-700">{x.when}</b> {x.what}</li>)}</ul></Sec>;
  const keys = [...Object.keys(SUBJ_ICON).filter((k) => r.subjects[k]), ...Object.keys(r.subjects).filter((k) => !SUBJ_ICON[k])];
  return (
    <Sec title="🗺️ 단계별 준비 흐름">
      <p className="mb-3 text-sm text-slate-500">시기를 눌러 보세요. 지향님 계획표(초4~초6)에 영재교육원·탐구 보고서·점검할 것을 더했어요.</p>
      <div className="-mx-1 overflow-x-auto px-1 pb-2 pt-1.5">
        <div className="flex min-w-max items-start">
          {rows.map((x, i) => { const [l1, l2] = chipLabel(x); const past = i < nowIdx; return (
            <button key={i} type="button" onClick={() => setSel(i)} className="relative flex w-[60px] shrink-0 flex-col items-center text-center">
              {i > 0 && <span className={`absolute right-1/2 top-[13px] z-0 h-1 w-full ${i <= nowIdx ? "bg-indigo-400" : "bg-slate-200"}`} />}
              <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${i === sel ? "bg-indigo-600 text-white ring-4 ring-indigo-200" : past ? "bg-indigo-300 text-white" : i === nowIdx ? "bg-white text-indigo-700 ring-2 ring-indigo-500" : "bg-white text-slate-400 ring-2 ring-slate-300"}`}>{past ? "✓" : i === rows.length - 1 ? "🏁" : i + 1}</span>
              <span className={`mt-1 text-[11px] font-semibold leading-tight ${i === sel ? "text-indigo-700" : "text-slate-600"}`}>{l1}</span>
              <span className="text-[10px] leading-tight text-slate-400">{l2}</span>
              {i === nowIdx && <span className="mt-0.5 rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">지금</span>}
            </button>
          ); })}
        </div>
      </div>
      <div className={`mt-2 rounded-2xl p-3 ${isNow ? "bg-indigo-50 ring-2 ring-indigo-300" : "bg-slate-50"}`}>
        <div className="flex items-center gap-2">
          <button type="button" disabled={sel === 0} onClick={() => setSel(sel - 1)} className="rounded-full px-2 text-lg text-slate-500 disabled:opacity-30" aria-label="이전 시기">‹</button>
          <div className="min-w-0 flex-1 text-center"><p className="text-base font-bold text-slate-900">{r.when} <span className="text-sm font-semibold text-indigo-700">· {r.grade}</span></p></div>
          <button type="button" disabled={sel === rows.length - 1} onClick={() => setSel(sel + 1)} className="rounded-full px-2 text-lg text-slate-500 disabled:opacity-30" aria-label="다음 시기">›</button>
        </div>
        <p className="mt-1 rounded-xl bg-white px-3 py-2 text-center text-base font-bold text-indigo-800">🎯 {r.focus}</p>
        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {keys.map((k) => (
            <div key={k} className="flex items-start gap-2 rounded-xl bg-white px-2.5 py-2">
              <span className="text-xl leading-none">{SUBJ_ICON[k] ?? "•"}</span>
              <div className="min-w-0"><p className="text-xs font-bold text-slate-500">{k}</p><p className="text-sm leading-snug text-slate-800">{r.subjects[k]}</p></div>
            </div>
          ))}
        </div>
        {(r.check || r.events?.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {r.check && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">✅ {r.check}</span>}
            {(r.events ?? []).map((e: string, j: number) => <span key={j} className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">📌 {e}</span>)}
          </div>
        )}
      </div>
    </Sec>
  );
}

// ---------- 과목별 진도 인포그래픽(12/22 지향): 영과고 준비에 필요한 과목·진도와 지금 위치 ----------
// 단계는 일반적인 준비 흐름 예시(학교·해마다 다름). 지금 위치는 공부방 일정(오늘까지 나온 마지막 단원)으로 매번 계산한다.
type Track = { key: string; icon: string; name: string; need: [string, "rose" | "amber" | "sky"]; why: string; stages: string[]; goal: number; at: (s: Any) => { i: number; now: string; bar?: [number, number, string] } };
const unit = (s: Any, sub: string) => (s?.current ?? []).find((c: Any) => c.subject === sub);
const TRACKS: Track[] = [
  // 단계는 지향 계획표(12/22, 초4~초6)를 따른다
  { key: "math", icon: "📐", name: "수학", need: ["가장 중요", "rose"], why: "영재학교 2단계 수학 문제해결력, 과학고 내신·면접의 중심. 개념 선행 + 심화(A급)는 1년쯤 뒤따라가요",
    stages: ["초등 심화", "중1", "중2", "중3", "공통수학", "정수·조합·기하"], goal: 5,
    at: (s) => { const u = unit(s, "math"); return { i: 0, now: u ? `공부방 ${u.title} (최상위S) · 개념 중1-1은 1월 시작` : "최상위S 초등 심화" }; } },
  { key: "science", icon: "🔬", name: "과학", need: ["가장 중요", "rose"], why: "영재학교 2단계 과학 문제해결력·탐구 캠프, 과학고 탐구 경험",
    stages: ["초등 개념", "pre-KJSO", "중학 과학 1~3", "고등 물리·화학Ⅰ", "KJSO 도전"], goal: 4,
    at: (s) => { const u = unit(s, "science"); const n = Number(/KJSO-(\d+)/.exec(u?.code ?? "")?.[1] ?? 0); return { i: 1, now: u ? `pre-KJSO 학습지 ${n}번 · ${u.title}` : "pre-KJSO 학습지", bar: n ? [n, 32, "학습지"] : undefined }; } },
  { key: "info", icon: "💻", name: "정보·코딩", need: ["강점이 돼요", "amber"], why: "논리·알고리즘 사고, 탐구 도구(데이터·시뮬레이션), 정보올림피아드",
    stages: ["이산수학 이론", "코드업 100제", "백준·기출", "정올 실전"], goal: 3,
    at: (s) => { const n = s?.sessions?.info ?? 0; return { i: 0, now: `초등 이산수학 25주 계획 중 ${n}회 (화·목)`, bar: [n, 50, "회차"] }; } },
  { key: "korean", icon: "📖", name: "국어(읽기·쓰기)", need: ["서술·면접", "amber"], why: "자기소개서, 영재성 검사 서술형, 면접에서 '왜'를 근거로 설명하는 힘",
    stages: ["어휘·비문학 독해", "중학 비문학·문법", "중등 문학·문법 정리", "논증 쓰기·말하기"], goal: 3,
    at: (s) => ({ i: 0, now: `공부방 어휘 ${s?.sessions?.kvocab ?? 0}회 (화·목), 추론은 과학 서술형으로 보완` }) },
  { key: "english", icon: "🔤", name: "영어", need: ["내신·자료 읽기", "sky"], why: "중학교 내신, 영어로 된 과학 자료 읽기·쓰기",
    stages: ["문법 85주제", "원서·중등 문법", "독해·에세이"], goal: 2,
    at: (s) => { const n = Number(/EG-(\d+)/.exec(unit(s, "grammar")?.code ?? "")?.[1] ?? 0); return { i: 0, now: n ? `공부방 문법 ${n}번째 주제 (월·수·금)` : "문법 시작", bar: [n, 85, "주제"] }; } },
];
function Tracks({ s }: { s: Any }) {
  return (
    <Sec title="🧭 과목별 진도 지도">
      <p className="mb-3 text-sm text-slate-500">영과고 준비에 필요한 과목과 보통 거쳐 가는 단계예요. 🟣 지금 위치, 🏁 초6까지 목표. 지향님 계획표(초4~초6)를 바탕으로 했어요.</p>
      <div className="grid gap-4">
        {TRACKS.map((t) => { const a = t.at(s); return (
          <div key={t.key} className="min-w-0 rounded-2xl bg-slate-50 p-3">
            <div className="flex flex-wrap items-center gap-2"><span className="text-lg font-bold text-slate-900">{t.icon} {t.name}</span><Pill tone={t.need[1]}>{t.need[0]}</Pill></div>
            <p className="mt-0.5 text-sm text-slate-500">{t.why}</p>
            <div className="mt-3 flex items-start">
              {t.stages.map((st, i) => (
                <div key={st} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
                  {i > 0 && <div className={`absolute right-1/2 top-[13px] z-0 h-1 w-full ${i <= a.i ? "bg-indigo-500" : "bg-slate-200"}`} />}
                  <div className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i < a.i ? "bg-indigo-500 text-white" : i === a.i ? "bg-white text-indigo-700 ring-4 ring-indigo-500" : "bg-slate-200 text-slate-500"}`}>{i < a.i ? "✓" : i === t.goal ? "🏁" : i + 1}</div>
                  <span className={`mt-1.5 break-keep px-0.5 text-[11px] leading-tight ${i === a.i ? "font-bold text-indigo-700" : "text-slate-600"}`}>{st}</span>
                  {i === a.i && <span className="mt-0.5 rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white">지금</span>}
                </div>
              ))}
            </div>
            <p className="mt-2 text-sm text-slate-800">📍 {a.now}</p>
            {a.bar && a.bar[1] > 0 && <div className="mt-1 flex items-center gap-2 text-xs text-slate-500"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.min(100, Math.round((a.bar[0] / a.bar[1]) * 100))}%` }} /></div><span>{a.bar[0]}/{a.bar[1]} {a.bar[2]}</span></div>}
          </div>
        ); })}
      </div>
    </Sec>
  );
}

// 공부방 데이터(지금까지 쌓인 것, 매번 새로 계산). 끝난 과목(사회·예전 어휘·영작·영어 실행체크)은 숨긴다(12/22 지향)
const ENDED = ["social", "society", "vocab", "writing", "english"];
function Study({ s }: { s: Any }) {
  if (!s) return null;
  const errTotal = (s.errors ?? []).reduce((a: number, e: Any) => a + e.n, 0);
  return (
    <Sec title={`📚 공부방 데이터 (${s.since ? dot(s.since) : ""}부터 ${s.days ?? 0}일)`}>
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Box label="끝낸 공부" v={`${s.done ?? 0}개`} />
        <Box label="말하기 전에 스스로 시작" v={`${pct(s.self ?? 0, s.done ?? 0)}%`} />
        <Box label="기초연산" v={s.arith?.total ? `${pct(s.arith.correct, s.arith.total)}% (${s.arith.total}문제)` : "-"} />
        <Box label="시윤랩 탐구" v={`${(s.lab ?? []).length}개`} />
      </div>
      <p className="mb-1 text-sm font-semibold text-slate-600">처음 풀었을 때 정답률 (과목별)</p>
      <div className="mb-3 grid gap-1.5">
        {[...(s.subjects ?? []).filter((x: Any) => x.n >= 5 && !ENDED.includes(x.subject) && x.subject !== "kvocab"), ...(s.kvocab?.n ? [{ subject: "kvocab", n: s.kvocab.n, ok: s.kvocab.ok }] : [])].map((x: Any) => (
          <div key={x.subject} className="flex items-center gap-2 text-sm">
            <span className="w-20 shrink-0 text-slate-700">{SUBJECT_LABEL[x.subject] ?? x.subject}</span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct(x.ok, x.n)}%` }} /></div>
            <span className="w-24 shrink-0 text-right text-slate-600">{pct(x.ok, x.n)}% ({x.ok}/{x.n})</span>
          </div>
        ))}
      </div>
      {!s.kvocab?.n && <p className="mb-3 text-sm text-slate-500">📖 어휘(새 자료)는 12/22(화) 첫 회차부터 쌓여요. 예전 사회·어휘·영작은 끝난 과목이라 뺐어요.</p>}
      {errTotal > 0 && <><p className="mb-1 text-sm font-semibold text-slate-600">풀이 분석에서 나온 오답 원인</p>
        <div className="mb-3 flex flex-wrap gap-1.5">{s.errors.map((e: Any) => <Pill key={e.t} tone={e === s.errors[0] ? "rose" : "slate"}>{e.t} {e.n}</Pill>)}</div></>}
      {(s.lab ?? []).length > 0 && <><p className="mb-1 text-sm font-semibold text-slate-600">시윤랩·발명 탐구</p>
        <ul className="space-y-1 text-base text-slate-800">{s.lab.map((l: Any, i: number) => <li key={i}>· {l.title} <span className="text-sm text-slate-500">({dot(l.date)} 시작 · {l.status === "done" ? "완료" : "진행 중"})</span></li>)}</ul></>}
    </Sec>
  );
}
function Box({ label, v }: { label: string; v: string }) {
  return <div className="rounded-xl bg-slate-50 px-3 py-2"><p className="text-xs text-slate-500">{label}</p><p className="text-lg font-bold text-slate-900">{v}</p></div>;
}

// ---------- 기록 목록 ----------
function Records({ d, kinds, api, say, reload }: P & { d: Any; kinds: string[]; reload: () => void }) {
  const [edit, setEdit] = useState<Partial<Rec> | null>(null);
  const [big, setBig] = useState<string | null>(null);
  const list: Rec[] = (d.records ?? []).filter((r: Rec) => kinds.includes(r.kind));
  return (
    <>
      <div className="mb-3 flex justify-end"><Btn size="sm" onClick={() => setEdit({ kind: kinds[0], date: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), files: [] })}>＋ 기록 더하기</Btn></div>
      {!list.length && <Empty icon="🗂️">아직 기록이 없어요.</Empty>}
      <div className="grid gap-3">
        {list.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="indigo">{KIND[r.kind]?.[0]} {KIND[r.kind]?.[1]}</Pill>
              <span className="text-sm text-slate-500">{r.when_label ?? dot(r.date)}</span>
              <Btn size="sm" kind="ghost" className="ml-auto" onClick={() => setEdit(r)}>고치기</Btn>
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{r.title}</h3>
            {r.org && <p className="text-sm text-slate-500">{r.org}</p>}
            {r.result && <p className="mt-2 text-base font-semibold text-slate-800">{r.result}</p>}
            {r.note && <p className="mt-1 whitespace-pre-wrap text-base text-slate-700">{r.note}</p>}
            {r.files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.files.map((f) => f.url && <button key={f.path} onClick={() => setBig(f.url)}><img src={f.url} alt="결과지·상장 사진" loading="lazy" className="h-24 w-24 rounded-lg bg-slate-100 object-cover ring-1 ring-slate-200" /></button>)}
              </div>
            )}
          </Card>
        ))}
      </div>
      {edit && <RecordForm r={edit} api={api} say={say} close={(saved) => { setEdit(null); if (saved) reload(); }} />}
      {big && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3" onClick={() => setBig(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={big} alt="크게 보기" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </>
  );
}

function RecordForm({ r, api, say, close }: P & { r: Partial<Rec>; close: (saved: boolean) => void }) {
  const [f, setF] = useState({ kind: r.kind ?? "test", date: r.date ?? "", when_label: r.when_label ?? "", title: r.title ?? "", org: r.org ?? "", result: r.result ?? "", note: r.note ?? "" });
  const [add, setAdd] = useState<string[]>([]);
  const [drop, setDrop] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  const keep = (r.files ?? []).filter((x) => !drop.includes(x.path));
  return (
    <div className={overlayCls}><div className={sheetCls + " max-w-xl"}>
      <h3 className="mb-3 text-lg font-bold">{r.id ? "기록 고치기" : "기록 더하기"}</h3>
      <Field label="종류"><select className={inputCls} value={f.kind} onChange={(e) => set("kind", e.target.value)}>{Object.entries(KIND).map(([k, [i, l]]) => <option key={k} value={k}>{i} {l}</option>)}</select></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="날짜 (정렬용)"><input type="date" className={inputCls} value={f.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="날짜를 글로 (선택)"><input className={inputCls} value={f.when_label} onChange={(e) => set("when_label", e.target.value)} placeholder="예: 2026년 하반기" /></Field>
      </div>
      <Field label="제목"><input className={inputCls} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="예: KPSO 초등 과학 올림피아드" /></Field>
      <Field label="기관·대회"><input className={inputCls} value={f.org} onChange={(e) => set("org", e.target.value)} /></Field>
      <Field label="결과"><textarea rows={2} className={inputCls} value={f.result} onChange={(e) => set("result", e.target.value)} placeholder="예: 84점 · 은상 · 백분위 58.3" /></Field>
      <Field label="메모"><textarea rows={3} className={inputCls} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="틀린 문항, 영역별 점수, 느낀 점 등" /></Field>
      <p className="mb-1 text-sm font-semibold text-slate-600">결과지·상장 사진</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {keep.map((x) => <div key={x.path} className="relative">{x.url && <img src={x.url} alt="" className="h-20 w-20 rounded-lg object-cover" />}<button className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-rose-500 text-sm text-white" onClick={() => setDrop([...drop, x.path])}>×</button></div>)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {add.map((x, i) => <div key={i} className="relative"><img src={x} alt="" className="h-20 w-20 rounded-lg object-cover" /><button className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-rose-500 text-sm text-white" onClick={() => setAdd(add.filter((_, j) => j !== i))}>×</button></div>)}
        <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-2xl text-slate-400">＋<input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { const out: string[] = []; for (const x of [...(e.target.files ?? [])]) { try { out.push(await shrinkPhoto(x, 2000, 0.85)); } catch { say("사진을 읽지 못했어요"); } } setAdd((o) => [...o, ...out]); e.target.value = ""; }} /></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn disabled={busy || !f.title.trim() || !f.date} onClick={async () => { setBusy(true); try { await api("diary.record.save", { id: r.id, ...f, add_files: add, remove_files: drop }); say("기록을 저장했어요"); close(true); } catch (e) { say((e as Error).message); setBusy(false); } }}>{busy ? "저장하는 중…" : "저장"}</Btn>
        <Btn kind="sub" onClick={() => close(false)}>닫기</Btn>
        {r.id && <Btn kind="ghost" className="ml-auto text-rose-600" disabled={busy} onClick={async () => { if (!window.confirm("이 기록과 사진을 지울까요?")) return; setBusy(true); try { await api("diary.record.delete", { id: r.id }); say("지웠어요"); close(true); } catch (e) { say((e as Error).message); setBusy(false); } }}>지우기</Btn>}
      </div>
    </div></div>
  );
}

// ---------- 월별 정리 ----------
const MONTH_SECS: Record<string, [string, string][]> = {
  ygh: [["highlights", "이달의 성장"], ["study", "공부방 데이터로 본 이달"], ["signals", "눈여겨볼 신호"], ["next", "다음 달에 해 볼 것"]],
  archive: [["curiosity", "궁금해하고 탐구한 것"], ["effort", "애쓰고 끝까지 해낸 것"], ["learning", "배움의 순간"], ["next", "다음 달에 이어 가면 좋을 것"]],
};
export function MonthDocs({ d, lens }: { d: Any; lens: "ygh" | "archive" }) {
  const months = Object.entries(d?.docs ?? {}).filter(([k]) => k.startsWith("month:") && k.endsWith(`:${lens}`)).sort((a, b) => b[0].localeCompare(a[0]));
  if (!d) return <Loading />;
  return (
    <>
      <p className="mb-3 text-base text-slate-600">{lens === "ygh" ? "매월 1일에 지난달 사진·글 기록과 공부방 데이터를 영과고 준비 관점으로 정리해 여기에 더해요." : "매월 1일에 지난달 사진·글 기록을 탐구심과 노력 중심으로 정리해 여기에 더해요. 시험·검사 점수는 넣지 않아요."}</p>
      {!months.length && <Empty icon="🗓️">첫 정리는 2027년 1월 1일에 12월 기록으로 만들어져요.</Empty>}
      {months.map(([k, m]: [string, Any]) => (
        <Card key={k} className="mb-3">
          <h3 className="text-lg font-bold text-slate-900">{+k.slice(6, 10)}년 {+k.slice(11, 13)}월</h3>
          {m.summary && <p className="mt-1 text-base leading-relaxed text-slate-800">{m.summary}</p>}
          {MONTH_SECS[lens].map(([key, label]) => Array.isArray(m[key]) && m[key].length > 0 && (
            <div key={key} className="mt-3"><p className="mb-1 text-sm font-semibold text-slate-600">{label}</p>
              <List items={m[key].map((x: Any) => typeof x === "string" ? x : `${x.date ? dot(x.date) + " " : ""}${x.text ?? ""}`)} /></div>
          ))}
        </Card>
      ))}
    </>
  );
}

export function Ygh({ api, say, d, reload }: P & { d: Any; reload: () => void }) {
  const [sub, setSub] = useState("now");
  if (!d) return <Loading />;
  return (
    <>
      <Segmented items={[["now", "지금 위치"], ["test", "시험·검사"], ["award", "수상·자격"], ["month", "월별 정리"]]} active={sub} onChange={setSub} />
      {sub === "now" && <Now d={d} />}
      {sub === "test" && <Records d={d} kinds={["test"]} api={api} say={say} reload={reload} />}
      {sub === "award" && <Records d={d} kinds={["award", "cert", "activity"]} api={api} say={say} reload={reload} />}
      {sub === "month" && <MonthDocs d={d} lens="ygh" />}
    </>
  );
}
