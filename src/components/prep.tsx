"use client";
// 실험 준비물 목록(수업 3일 전부터). 시윤이가 집에 있는 걸 직접 찾아 표시하고, 없는 건 부모님께 말한다.
// 표시한 것은 이 기기에만 저장한다(localStorage). 수업을 끝내면 서버가 목록에서 뺀다.
import { useEffect, useState } from "react";
import { Btn } from "@/components/ui";

type Lesson = { id: string; date: string; days_left: number; title: string; unit: string | null; items: { name: string; hint: string | null }[] };
type Mark = { have: string[]; told: boolean };
const keyOf = (id: string) => `siyun-prep-${id}`;
const load = (id: string): Mark => { try { return { have: [], told: false, ...JSON.parse(localStorage.getItem(keyOf(id)) ?? "{}") }; } catch { return { have: [], told: false }; } };
const whenText = (n: number) => (n > 0 ? `${n}일 뒤` : n === 0 ? "오늘" : "일요일까지");

export function PrepList({ api }: { api: (op: string) => Promise<Lesson[]> }) {
  const [list, setList] = useState<Lesson[]>([]);
  // 못 받아도 오늘 화면은 그대로 쓴다
  useEffect(() => { api("prep.list").then((r) => setList(r ?? [])).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{list.map((l) => <PrepCard key={l.id} l={l} />)}</>;
}

function PrepCard({ l }: { l: Lesson }) {
  const [m, setM] = useState<Mark>(() => load(l.id));
  const save = (x: Mark) => { setM(x); try { localStorage.setItem(keyOf(l.id), JSON.stringify(x)); } catch { /* 저장이 막혀도 표시는 된다 */ } };
  const toggle = (n: string) => save({ told: false, have: m.have.includes(n) ? m.have.filter((x) => x !== n) : [...m.have, n] });
  const missing = l.items.filter((i) => !m.have.includes(i.name));
  const day = new Date(l.date + "T00:00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
  return (
    <div className="rounded-3xl bg-teal-50 p-4 ring-1 ring-teal-200">
      <p className="text-lg font-extrabold text-teal-900">🎒 실험 준비물 <span className="ml-1 rounded-full bg-teal-600 px-3 py-0.5 text-sm font-bold text-white">{whenText(l.days_left)}</span></p>
      <p className="mt-0.5 text-base text-teal-800">{day} 과학 · {l.unit ?? l.title}. 집에 있는지 찾아보고 있으면 눌러.</p>
      <div className="mt-3 grid gap-2">
        {l.items.map((i) => { const ok = m.have.includes(i.name); return (
          <button key={i.name} aria-pressed={ok} onClick={() => toggle(i.name)} className={`flex min-h-14 items-center gap-3 rounded-2xl p-3 text-left text-lg ring-1 ${ok ? "bg-emerald-50 ring-emerald-200" : "bg-white ring-slate-100"}`}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${ok ? "bg-emerald-500 text-white" : "border-2 border-slate-300"}`}>{ok ? "✓" : ""}</span>
            <span><b>{i.name}</b>{i.hint && <span className="block text-base text-slate-500">{i.hint}</span>}</span>
          </button>); })}
      </div>
      {!missing.length ? <p className="mt-3 text-base font-bold text-emerald-700">다 챙겼어 🎉 한곳에 모아 두자.</p>
        : m.told ? <p className="mt-3 text-base font-semibold text-teal-800">부모님께 말했어 👍 받으면 위에서 눌러.</p>
        : <div className="mt-3 rounded-2xl bg-white p-3 text-base ring-1 ring-teal-100"><p>찾아봐도 없으면 부모님께 이렇게 말해 봐.</p><p className="mt-1 font-bold text-slate-800">&ldquo;{day} 실험에 필요한데 없어요: {missing.map((i) => i.name).join(", ")}&rdquo;</p><Btn size="sm" kind="sub" className="mt-2" onClick={() => save({ ...m, told: true })}>부모님께 말했어</Btn></div>}
    </div>
  );
}
