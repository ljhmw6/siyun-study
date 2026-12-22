"use client";
// 실험 준비물 목록(수업 3일 전부터). 시윤이가 집에 있는 걸 직접 찾아 표시하고, 없는 건 부모님께 말한다.
// 표시는 서버(prep_marks)에 저장해서 부모 화면 오늘 탭에서도 본다. 수업을 끝내면 목록에서 빠진다.
import { useEffect, useState } from "react";
import { Btn } from "@/components/ui";

type Lesson = { id: string; date: string; days_left: number; title: string; unit: string | null; have: string[]; told_at: string | null; items: { name: string; hint: string | null }[] };
type Api = (op: string, args?: Record<string, unknown>) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const whenText = (n: number) => (n > 0 ? `${n}일 뒤` : n === 0 ? "오늘" : "일요일까지");
const dayText = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });

function useList(api: Api) {
  const [list, setList] = useState<Lesson[]>([]);
  // 못 받아도 오늘 화면은 그대로 쓴다
  useEffect(() => { api("prep.list").then((r) => setList(r ?? [])).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return list;
}

export function PrepList({ api }: { api: Api }) {
  const list = useList(api).filter((l) => l.days_left <= 3); // 아이 화면은 3일 전부터
  return <>{list.map((l) => <PrepCard key={l.id} l={l} api={api} />)}</>;
}

function PrepCard({ l, api }: { l: Lesson; api: Api }) {
  const [m, setM] = useState({ have: l.have ?? [], told: !!l.told_at });
  const save = (x: typeof m) => { setM(x); api("prep.mark", { id: l.id, have: x.have, told: x.told }).catch(() => {}); };
  const toggle = (n: string) => save({ told: false, have: m.have.includes(n) ? m.have.filter((x) => x !== n) : [...m.have, n] });
  const missing = l.items.filter((i) => !m.have.includes(i.name));
  const day = dayText(l.date);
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

// 부모 화면 오늘 탭(일주일 전부터): 시윤이가 챙긴 것과 아직 없는 것(읽기만)
export function PrepParent({ api }: { api: Api }) {
  const list = useList(api);
  if (!list.length) return null;
  return (
    <div className="mt-4 grid gap-3">
      {list.map((l) => { const missing = l.items.filter((i) => !l.have.includes(i.name)); return (
        <div key={l.id} className="rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-200">
          <p className="font-bold text-teal-900">🎒 실험 준비물 · {dayText(l.date)} 과학 {l.unit ?? l.title} <span className="ml-1 rounded-full bg-teal-600 px-2 py-0.5 text-xs font-bold text-white">{whenText(l.days_left)}</span></p>
          <ul className="mt-2 grid gap-1 text-sm">
            {l.items.map((i) => { const ok = l.have.includes(i.name); return <li key={i.name} className={ok ? "text-emerald-700" : "text-slate-700"}>{ok ? "✓ 챙김" : "○ 아직"} · <b>{i.name}</b>{i.hint && <span className="text-slate-500"> ({i.hint})</span>}</li>; })}
          </ul>
          <p className={`mt-2 text-sm font-semibold ${missing.length ? "text-amber-700" : "text-emerald-700"}`}>
            {!missing.length ? "시윤이가 다 챙겼어요." : l.told_at ? `시윤이가 없다고 알려 줬어요: ${missing.map((i) => i.name).join(", ")}` : !l.have.length ? "시윤이가 아직 확인하지 않았어요." : `아직 없는 것: ${missing.map((i) => i.name).join(", ")}`}
          </p>
        </div>); })}
    </div>
  );
}
