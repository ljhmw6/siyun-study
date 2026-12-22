"use client";
// 부모 '성장 기록' 탭(12/22 지향): 인스타그램 기록과 수업 영상으로 정리한 연대표·관심 흐름·관찰 노트. 글 위주, 사진 없음.
// 12/22 지향: 위쪽을 '🎯 영과고 준비'(ygh.tsx: 시험·검사·수상·공부방 데이터)와 '📚 시윤 아카이브'(사진·글 기록, 월별 정리, 인스타그램 정리)로 나눔.
// 저장소가 공개라서 정리한 글은 코드에 넣지 않는다. map 함수가 비공개 저장소의 growth.json을 부모 키로만 내준다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Btn, Card, Empty, H, Loading, PageTitle, Pill, Segmented, inputCls } from "@/components/ui";
import { DiaryList } from "./diary";
import { MonthDocs, Ygh, useGrowthData } from "./ygh";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Rec = { n: number; d: string; k: string; c: string[]; t: string; v: number };
type Note = { body: string; checked: boolean };
type Ctx = { g: Any; notes: Record<string, Note>; save: (ref: string, n: Note) => Promise<void> };
const C = createContext<Ctx>(null!);

const dot = (d: string) => d.replaceAll("-", ".");
const ym = (m: string) => `${+m.slice(0, 4)}년 ${+m.slice(5, 7)}월`;
const AREA_TONE: Record<string, string> = { "지적 관심": "bg-indigo-500", "창작과 제작": "bg-amber-500", "디지털 활동": "bg-sky-500", "사고 과정": "bg-violet-500", "실행 과정": "bg-emerald-500", "표현과 소통": "bg-rose-400", "일상과 경험": "bg-slate-400" };

// 원래 글 한 줄
function Line({ r, tags }: { r: Rec; tags?: boolean }) {
  return (
    <li className="border-t border-slate-100 py-2 first:border-t-0">
      <p className="text-sm text-slate-500">{dot(r.d)}{r.v ? " · 영상" : ""}{tags && r.c.length > 0 && ` · ${r.c.join(", ")}`}</p>
      <p className="whitespace-pre-line break-words text-base leading-relaxed text-slate-800">{r.t || <span className="text-slate-400">글 없이 올린 기록</span>}</p>
    </li>
  );
}
function Lines({ nums, tags, step = 30 }: { nums: number[]; tags?: boolean; step?: number }) {
  const { g } = useContext(C);
  const [n, setN] = useState(step);
  return (<><ul>{nums.slice(0, n).map((i) => <Line key={i} r={g.rec[i]} tags={tags} />)}</ul>{nums.length > n && <Btn size="sm" kind="sub" className="mt-2" onClick={() => setN(n + step * 2)}>더 보기 ({nums.length - n}건 남음)</Btn>}</>);
}
function Fold({ label, children }: { label: string; children: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <div className="mt-3">
      <button onClick={() => setOn(!on)} aria-expanded={on} className="min-h-10 text-left text-base font-semibold text-indigo-700">{on ? "▾" : "▸"} {label}</button>
      {on && <div className="mt-1 rounded-2xl bg-slate-50 px-4 py-2">{children}</div>}
    </div>
  );
}
function Part({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mt-3"><p className="text-sm font-bold text-slate-500">{label}</p><p className="text-base leading-relaxed text-slate-800">{children}</p></div>;
}
// 부모 메모(+ 확인 표시)
function Memo({ id, check }: { id: string; check?: boolean }) {
  const { notes, save } = useContext(C);
  const cur = notes[id] ?? { body: "", checked: false };
  const [on, setOn] = useState(false);
  const [v, setV] = useState("");
  return (
    <div className="mt-3 border-t border-slate-100 pt-3 print:hidden">
      {!on && cur.body && <p className="mb-2 whitespace-pre-line rounded-2xl bg-amber-50 px-4 py-2 text-base text-slate-800"><b>내 메모</b> {cur.body}</p>}
      {on ? (<>
        <textarea aria-label="메모" rows={3} maxLength={3000} value={v} onChange={(e) => setV(e.target.value)} placeholder="직접 본 모습이나 시윤이에게 들은 말을 적어 두세요" className={inputCls} />
        <div className="mt-2 flex gap-2"><Btn size="sm" onClick={async () => { await save(id, { ...cur, body: v.trim() }); setOn(false); }}>저장</Btn><Btn size="sm" kind="sub" onClick={() => setOn(false)}>취소</Btn></div>
      </>) : (
        <div className="flex flex-wrap gap-2">
          <Btn size="sm" kind="soft" onClick={() => { setV(cur.body); setOn(true); }}>{cur.body ? "메모 고치기" : "메모 남기기"}</Btn>
          {check && <Btn size="sm" kind={cur.checked ? "main" : "sub"} onClick={() => save(id, { ...cur, checked: !cur.checked })}>{cur.checked ? "확인했어요 ✓" : "확인했으면 누르기"}</Btn>}
        </div>
      )}
    </div>
  );
}

// ---------- 이해하기 ----------
function Understand() {
  const { g } = useContext(C);
  return (
    <>
      <Card>
        <p className="text-base leading-relaxed text-slate-700">{dot(g.from)}부터 {dot(g.to)}까지 인스타그램에 올린 기록 {g.rec.length.toLocaleString()}건과 수업 영상 {g.lessons.length}개를 정리했어요. <b>확인되는 것</b>은 글이나 화면에 있는 사실이고, <b>제목</b>과 <b>이렇게 볼 수도 있어요</b>는 AI의 해석이에요. 시윤이의 능력이나 성격을 판정하는 자료가 아니에요.</p>
      </Card>
      <H>해마다 한 줄로 보면</H>
      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries<Any>(g.years).map(([y, v]) => {
          const top = g.interests.filter((i: Any) => i.k !== "연기·촬영" && i.by[y]).sort((a: Any, b: Any) => b.by[y] - a.by[y]).slice(0, 6);
          return (
            <Card key={y}>
              <p className="text-xl font-extrabold text-slate-900">{y}년 <span className="text-base font-semibold text-slate-500">{v.g}</span></p>
              <p className="mt-1 text-base leading-relaxed text-slate-800">{v.s}</p>
              <p className="mt-2 text-sm text-slate-500">기록 {v.n}건 (연기·촬영 {v.act}건, 활동을 알 수 없는 기록 {v.un}건)</p>
              <p className="mt-1 text-sm text-slate-600">많이 남은 분야: {top.map((i: Any) => `${i.k} ${i.by[y]}`).join(", ")}</p>
            </Card>
          );
        })}
      </div>
      <H>시윤이를 이해하는 실마리 {g.insights.length}가지</H>
      <div className="grid gap-3">
        {g.insights.map((i: Any, n: number) => (
          <Card key={i.id}>
            <h3 className="text-xl font-bold text-slate-900">{n + 1}. {i.t}</h3>
            <Part label="기록에서 확인되는 것">{i.f}</Part>
            <Part label="이렇게 볼 수도 있어요 (AI 해석)">{i.a}</Part>
            <Part label="해 볼 것, 물어볼 것">{i.q}</Part>
            <Fold label={`근거가 된 글 ${i.r.length}개`}><Lines nums={i.r} /></Fold>
            <Memo id={i.id} />
          </Card>
        ))}
      </div>
    </>
  );
}

// ---------- 연대표 ----------
function Timeline() {
  const { g } = useContext(C);
  const [y, setY] = useState("2026");
  const les = (id: string) => g.lessons.find((l: Any) => l.id === id);
  return (
    <>
      <Segmented items={Object.keys(g.years).map((k) => [k, `${k}년`])} active={y} onChange={setY} />
      <p className="mb-3 text-base text-slate-600">{g.years[y].g}. {g.years[y].s}</p>
      <div className="grid gap-3">
        {g.months.filter((m: Any) => m.m.startsWith(y)).map((m: Any) => {
          const all = g.rec.filter((r: Rec) => r.d.startsWith(m.m)).map((r: Rec) => r.n);
          return (
            <Card key={m.m}>
              <p className="text-base font-bold text-indigo-700">{ym(m.m)}</p>
              <h3 className="text-xl font-bold text-slate-900">{m.t}</h3>
              <p className="mt-1 text-base leading-relaxed text-slate-800">{m.s}</p>
              {m.top.length > 0 && <p className="mt-2 text-sm text-slate-500">기록 {m.n}건 · {m.top.map(([k, n]: [string, number]) => `${k} ${n}`).join(", ")}</p>}
              {m.l.length > 0 && <ul className="mt-2 list-disc pl-5 text-base text-slate-800">{m.l.map((id: string) => { const l = les(id); return <li key={id}>수업 {dot(l.d)}{l.ap ? " 무렵" : ""}: <b>{l.t}</b> ({l.min}분). {l.m}</li>; })}</ul>}
              {m.r.length > 0 && <Fold label={`눈여겨볼 글 ${m.r.length}개`}><Lines nums={m.r} /></Fold>}
              {all.length > 0 && <Fold label={`이 달의 기록 모두 보기 (${all.length}건)`}><Lines nums={all} tags /></Fold>}
              <Memo id={m.m} />
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ---------- 관심 흐름 ----------
function Interests() {
  const { g } = useContext(C);
  const [sort, setSort] = useState("months");
  const [area, setArea] = useState("all");
  const ys = Object.keys(g.years);
  const cols = useMemo(() => { const o: string[] = []; for (let y = 2023, m = 3; `${y}-${String(m).padStart(2, "0")}` <= g.to.slice(0, 7); m === 12 ? (y++, m = 1) : m++) o.push(`${y}-${String(m).padStart(2, "0")}`); return o; }, [g]);
  const list = [...g.interests].filter((i: Any) => area === "all" || i.area === area).sort((a: Any, b: Any) => sort === "n" ? b.n - a.n : sort === "last" ? (a.last < b.last ? 1 : -1) : b.months - a.months || b.n - a.n);
  const areas: string[] = [...new Set<string>(g.interests.map((i: Any) => i.area))];
  return (
    <>
      <Card>
        <p className="text-base leading-relaxed text-slate-700">기록 수는 <b>올린 양</b>이지 관심의 크기가 아니에요. 그래서 몇 달에 걸쳐 나왔는지, 스스로 시작했는지, 만들거나 남에게 설명하는 데까지 이어졌는지를 함께 적었어요. 기록이 적다고 관심이 없었다는 뜻은 아니에요. 한 기록이 여러 분야에 들어갈 수 있어요.</p>
      </Card>
      <div className="mt-4"><Segmented items={[["months", "오래 이어진 순"], ["last", "최근 기록 순"], ["n", "기록 많은 순"]]} active={sort} onChange={setSort} /></div>
      <Segmented items={[["all", "모든 분야"], ...areas.map((a) => [a, a] as [string, string])]} active={area} onChange={setArea} />
      <div className="grid gap-3">
        {list.map((i: Any) => {
          const max = Math.max(...Object.values<number>(i.bm));
          const sig = [i.sig.self && `스스로 시작한 기록 ${i.sig.self}건`, i.sig.keep && `계속 이어 간다고 적힌 기록 ${i.sig.keep}건`, i.sig.made && `만들기나 결과로 이어진 기록 ${i.sig.made}건`, i.sig.tell && `설명하거나 발표한 기록 ${i.sig.tell}건`].filter(Boolean);
          return (
            <Card key={i.k}>
              <div className="flex flex-wrap items-baseline gap-x-3"><h3 className="text-xl font-bold text-slate-900">{i.k}</h3><span className="text-sm text-slate-500">{i.area}</span></div>
              <p className="mt-1 text-base text-slate-700"><b>{i.months}개월</b>에 걸쳐 {i.n}건 · 처음 {dot(i.first)} · 마지막 {dot(i.last)}</p>
              <p className="text-sm text-slate-500">{ys.map((y) => `${y}년 ${i.by[y] ?? 0}건`).join(" · ")}</p>
              <div className="mt-2 flex items-end gap-px" role="img" aria-label={`${i.k} 달마다 기록 수. 가장 많은 달 ${max}건`}>
                {cols.map((m) => <span key={m} title={`${ym(m)} ${i.bm[m] ?? 0}건`} className={`h-6 min-w-0 flex-1 rounded-sm ${i.bm[m] ? AREA_TONE[i.area] ?? "bg-indigo-500" : "bg-slate-100"} ${m.endsWith("-01") ? "ml-1" : ""}`} style={i.bm[m] ? { opacity: 0.35 + 0.65 * (i.bm[m] / max) } : undefined} />)}
              </div>
              <p className="mt-0.5 flex justify-between text-xs text-slate-500"><span>{ym(cols[0])}</span><span>{ym(cols[cols.length - 1])}</span></p>
              <Part label="흐름">{i.s}</Part>
              {sig.length > 0 && <Part label="글에 드러난 단서 (글에 적힌 것만 세어서 실제보다 적을 수 있어요)">{sig.join(", ")}</Part>}
              <Part label="물어볼 것">{i.q}</Part>
              <Fold label={`${i.k} 기록 모두 보기 (${i.n}건)`}><Lines nums={g.rec.filter((r: Rec) => r.c.includes(i.k)).map((r: Rec) => r.n)} /></Fold>
              <Memo id={`분야-${i.k}`} />
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ---------- 이어진 활동 + 수업 ----------
const COURSE: Record<string, string> = { sci: "과학·컴퓨터", math: "수학·바둑", make: "만들기", world: "세상·상상", talk: "토론" };
function Projects() {
  const { g } = useContext(C);
  const total = g.lessons.reduce((a: number, l: Any) => a + l.min, 0);
  return (
    <>
      <p className="mb-3 text-base text-slate-600">여러 달에 걸쳐 이어진 활동을 묶었어요. 묶은 기준은 AI가 정했고, 한 활동이 다음 활동의 원인이었다는 뜻은 아니에요.</p>
      <div className="grid gap-3">
        {g.projects.map((p: Any) => (
          <Card key={p.id}>
            <h3 className="text-xl font-bold text-slate-900">{p.t}</h3>
            <p className="text-sm text-slate-500">{dot(p.a)} ~ {dot(p.b)} · 기록 {p.r.length}건</p>
            <Part label="확인되는 흐름">{p.f}</Part>
            <Part label="확인되는 결과">{p.o}</Part>
            <Fold label="날짜순으로 글 읽기"><Lines nums={p.r} /></Fold>
            <Memo id={p.id} />
          </Card>
        ))}
      </div>
      <H>친구들에게 한 수업과 토론 {g.lessons.length}개</H>
      <p className="mb-3 text-base text-slate-600">영상 길이를 모두 더하면 약 {Math.round(total / 60)}시간이에요. {Object.entries(COURSE).map(([k, l]) => `${l} ${g.lessons.filter((x: Any) => x.c === k).length}개`).join(", ")}. 내용은 영상의 일부 장면과 파일 이름으로 정리했고, 말한 내용을 처음부터 끝까지 들은 것은 아니에요.</p>
      <Card>
        <ol>{g.lessons.map((l: Any) => <li key={l.id} className="border-t border-slate-100 py-3 first:border-t-0 first:pt-0"><p className="text-sm text-slate-500">{dot(l.d)}{l.ap ? " 무렵" : ""} · {COURSE[l.c]} · {l.min}분</p><p className="text-lg font-bold text-slate-900">{l.t}</p><p className="text-base text-slate-800">{l.x}</p><p className="text-base text-slate-600">다룬 것: {l.m}</p></li>)}</ol>
      </Card>
    </>
  );
}

// ---------- 관찰 노트 ----------
function Watch() {
  const { g, notes } = useContext(C);
  const [f, setF] = useState("open");
  const done = g.cands.filter((c: Any) => notes[c.id]?.checked).length;
  const list = g.cands.filter((c: Any) => f === "all" || !!notes[c.id]?.checked === (f === "done"));
  return (
    <>
      <p className="mb-3 text-base text-slate-600">더 알아보면 좋을 장면 {g.cands.length}가지예요. 시윤이에게 물어보거나 원본을 찾아본 뒤 메모를 남기고 확인 표시를 해 두세요. 지금까지 {done}가지를 확인했어요.</p>
      <Segmented items={[["open", `확인할 것 ${g.cands.length - done}`], ["done", `확인한 것 ${done}`], ["all", "모두"]]} active={f} onChange={setF} />
      {!list.length && <Empty>여기에 해당하는 것이 없어요.</Empty>}
      <div className="grid gap-3">
        {list.map((c: Any) => (
          <Card key={c.id}>
            <div className="flex flex-wrap items-center gap-2"><Pill tone={c.lv === "상" ? "green" : "amber"}>{c.lv === "상" ? "근거가 뚜렷함" : "짧은 글에만 근거"}</Pill><span className="text-sm font-semibold text-slate-500">{c.ty.join(", ")}</span></div>
            <Part label="기록에서 확인되는 것">{c.f}</Part>
            <Part label="이런 관점으로 볼 수 있어요 (AI 제안)">{c.a}</Part>
            <Part label="확인해 볼 것">{c.q}</Part>
            <Fold label={`근거가 된 글 ${c.r.length}개`}><Lines nums={c.r} /></Fold>
            <Memo id={c.id} check />
          </Card>
        ))}
      </div>
    </>
  );
}

// ---------- 결과와 목록 ----------
function Lists() {
  const { g } = useContext(C);
  const kinds: string[] = [...new Set<string>(g.names.map((n: Any) => n.ty))];
  return (
    <>
      <p className="mb-3 text-base text-slate-600">글에 결과가 적혀 있는 일만 모았어요. 성적표나 상장 원본과 맞춰 본 것은 아니에요.</p>
      <Card>
        <ol>{g.results.map((r: Any) => <li key={r.d + r.t} className="border-t border-slate-100 py-2.5 first:border-t-0 first:pt-0"><p className="text-sm text-slate-500">{dot(r.d)} · {r.ty}</p><p className="text-base text-slate-800"><b className="text-slate-900">{r.t}</b>: {r.o}</p></li>)}</ol>
      </Card>
      <H>기록에 이름이 나온 것들</H>
      <p className="mb-3 text-base text-slate-600">글에 제목이 적힌 것 가운데 골랐어요. 날짜는 해당 글을 올린 달이에요. 읽거나 본 것 모두는 아니에요.</p>
      <div className="grid gap-3 md:grid-cols-2">{kinds.map((k) => <Card key={k}><h3 className="mb-1 text-lg font-bold text-slate-900">{k}</h3><ul>{g.names.filter((n: Any) => n.ty === k).map((n: Any) => <li key={n.t} className="flex justify-between gap-3 border-t border-slate-100 py-1.5 text-base first:border-t-0"><span className="text-slate-800">{n.t}</span><span className="shrink-0 text-slate-500">{ym(n.m)}</span></li>)}</ul></Card>)}</div>
    </>
  );
}

// ---------- 전체 기록 찾기 ----------
function Search() {
  const { g } = useContext(C);
  const [q, setQ] = useState(""), [y, setY] = useState("all"), [k, setK] = useState("");
  const kinds = useMemo(() => { const m: Record<string, number> = {}; for (const r of g.rec as Rec[]) for (const c of new Set(r.c)) m[c] = (m[c] ?? 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]); }, [g]);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (g.rec as Rec[]).filter((r) => (y === "all" || r.d.startsWith(y)) && (!k || r.c.includes(k)) && words.every((w) => r.t.toLowerCase().includes(w) || r.c.some((c) => c.includes(w)))).map((r) => r.n);
  return (
    <>
      <input type="search" aria-label="기록에서 찾기" value={q} onChange={(e) => setQ(e.target.value)} placeholder="낱말로 찾기 (예: 바둑, 도서관, 피아노)" className={inputCls} />
      <div className="mt-3"><Segmented items={[["all", "모든 해"], ...Object.keys(g.years).map((v) => [v, `${v}년`] as [string, string])]} active={y} onChange={setY} /></div>
      <select aria-label="분야 고르기" value={k} onChange={(e) => setK(e.target.value)} className={inputCls}><option value="">모든 분야</option>{kinds.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}</select>
      <p className="my-3 text-base text-slate-600">{hit.length.toLocaleString()}건을 찾았어요.</p>
      {hit.length > 0 && <Card><Lines key={`${q}|${y}|${k}`} nums={hit} tags step={50} /></Card>}
    </>
  );
}

const TABS: [string, string][] = [["diary", "📷 사진·글 기록"], ["amonth", "월별 정리"], ["know", "이해하기"], ["time", "연대표"], ["interest", "관심 흐름"], ["project", "이어진 활동·수업"], ["watch", "관찰 노트"], ["list", "결과·목록"], ["find", "전체 기록 찾기"]];

export function Growth({ api, say }: { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void }) {
  const [g, setG] = useState<Any>(null);
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [err, setErr] = useState<string | null>(null);
  const [top, setTop] = useState("ygh");
  const [sub, setSub] = useState("diary");
  const [gd, reloadGd] = useGrowthData(api, say);
  const load = useCallback(() => {
    api("map.growth").then((r) => { setNotes(Object.fromEntries(r.notes.map((n: Any) => [n.ref, { body: n.body, checked: n.checked }]))); setG(r.g); }).catch((e) => setErr((e as Error).message));
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const save = useCallback(async (ref: string, n: Note) => {
    try { await api("map.note", { ref, ...n }); setNotes((o) => ({ ...o, [ref]: n })); say("저장했어요"); }
    catch (e) { say((e as Error).message); throw e; }
  }, [api, say]);
  // 12/22 지향: 성장 기록은 영과고 준비 중심(시험·검사·수상·공부방 데이터), 아카이브는 탐구심·노력 중심(사진·글, 인스타그램 정리)
  const tops = <div className="mb-3 grid grid-cols-2 gap-2">{([["ygh", "🎯 영과고 준비"], ["arch", "📚 시윤 아카이브"]] as [string, string][]).map(([k, l]) => <button key={k} onClick={() => setTop(k)} className={`min-h-12 rounded-2xl text-base font-bold ${top === k ? "bg-indigo-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}>{l}</button>)}</div>;
  const title = <PageTitle title="🌱 성장 기록" sub={top === "ygh" ? "영재학교·과학고 준비 관점으로 모은 시험·수상·공부 기록" : "탐구심과 노력이 보이는 시윤이의 시간과 관심"} />;
  if (top === "ygh") return <>{title}{tops}<Ygh api={api} say={say} d={gd} reload={reloadGd} /></>;
  const head = (<>{title}{tops}<Segmented items={TABS} active={sub} onChange={setSub} /></>);
  if (sub === "diary") return <>{head}<DiaryList api={api} say={say} /></>;
  if (sub === "amonth") return <>{head}<MonthDocs d={gd} lens="archive" /></>;
  if (err) return <>{head}<Empty icon="🌱"><p className="mb-3">{err}</p><Btn size="sm" onClick={() => { setErr(null); load(); }}>다시 열기</Btn></Empty></>;
  if (!g) return <>{head}<Loading /></>;
  return (
    <C.Provider value={{ g, notes, save }}>
      {head}
      {sub === "know" && <Understand />}
      {sub === "time" && <Timeline />}
      {sub === "interest" && <Interests />}
      {sub === "project" && <Projects />}
      {sub === "watch" && <Watch />}
      {sub === "list" && <Lists />}
      {sub === "find" && <Search />}
    </C.Provider>
  );
}
