"use client";
// 사회·과학·국어 어휘 사고 유형별 누적 관리 (지향 12/12, 국어 12/13, docs/출제지침_사회과학.md 9장). 자료: insight 함수 insight.reason
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, H, Pill } from "../ui";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
const SUBJ: Record<string, string> = { science: "과학", society: "사회", kvocab: "국어 어휘" };
const BY: Record<string, string> = { child: "시윤이 생각", parent: "부모 판단", ai: "AI 판독" };
const md = (d: string) => d.slice(5).replace("-", "/");

function Bar({ v }: { v: number | null }) {
  const tone = v == null ? "bg-slate-200" : v >= 80 ? "bg-emerald-500" : v >= 60 ? "bg-sky-500" : "bg-amber-500";
  return <div className="h-2.5 min-w-0 flex-1 rounded-full bg-slate-100"><div className={`h-2.5 rounded-full ${tone}`} style={{ width: `${Math.max(0, Math.min(100, v ?? 0))}%` }} /></div>;
}
const top = (m: Record<string, number> = {}, names: Record<string, string>) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => `${names[k] ?? k} ${n}`).join(" · ");

export function Reasoning({ api, say, data }: P & { data?: Any }) {
  const [r, setR] = useState<Any>(data ?? null);
  const load = useCallback(async () => { if (!data) setR(await api("insight.reason").catch(() => null)); }, [api, data]);
  useEffect(() => { load(); }, [load]);
  if (!r) return null;
  const W: Record<string, string> = r.why_names ?? {};
  const total = (r.subjects ?? []).reduce((t: number, s: Any) => t + s.types.reduce((u: number, x: Any) => u + x.all_n, 0), 0);
  const whyAll: Record<string, number> = {};
  for (const s of r.subjects ?? []) for (const t of s.types) for (const [k, n] of Object.entries(t.why ?? {})) whyAll[k] = (whyAll[k] ?? 0) + Number(n);
  return (
    <>
      <H>사회·과학·국어 사고 유형별</H>
      <p className="-mt-2 mb-2 text-sm text-slate-400">처음 푼 답 기준 · 막대는 최근 4주({md(r.from)}~{md(r.to)}), 오른쪽은 주별 흐름</p>
      {!total ? <Card className="!p-4"><p className="text-slate-500">12/14부터 유형이 붙은 문제를 풀면 여기에 쌓여요.</p></Card> : <>
        {r.subjects.filter((s: Any) => s.types.some((t: Any) => t.all_n)).map((s: Any) => (
          <Card key={s.subject} className="mb-3 !p-4">
            <p className="mb-1 font-bold text-slate-800">{SUBJ[s.subject]}</p>
            {s.types.map((t: Any) => (
              <div key={t.key} className="border-t border-slate-100 py-2 first:border-0">
                <div className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-sm text-slate-800">{t.key} {t.name}</span>
                  <Bar v={t.rate} />
                  <span className="w-20 shrink-0 text-right text-sm text-slate-600">{t.rate != null ? <><b className="text-slate-900">{t.rate}%</b> · {t.n}</> : <span className="text-slate-400">-</span>}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 pl-24 text-xs text-slate-500">
                  <span>주별 {t.weeks.map((w: Any) => (w.rate == null ? "·" : `${w.rate}`)).join(" → ")}</span>
                  {Object.keys(t.why ?? {}).length > 0 && <span className="text-amber-700">틀린 까닭: {top(t.why, W)}</span>}
                </div>
              </div>
            ))}
          </Card>
        ))}
        {r.weak?.length > 0 && <Card className="mb-3 bg-amber-50 !p-4 ring-amber-200">
          <p className="mb-1 font-bold text-amber-800">반복해서 약한 유형</p>
          {r.weak.map((w: Any) => <p key={w.subject + w.rtype} className="text-sm text-slate-700">{SUBJ[w.subject]} {w.rtype} {w.name}: {w.rate}% ({w.n}문제){w.top_why ? ` · 주로 ${W[w.top_why] ?? w.top_why}` : ""}</p>)}
          <p className="mt-1 text-xs text-slate-500">바로 쉽게 하지 않고, 원인(개념·연결·판단)에 맞춰 같은 유형을 다른 상황으로 다시 내요.</p>
        </Card>}
        <Card className="mb-3 !p-4">
          <p className="mb-1 text-sm font-semibold text-slate-500">오답 원인 (7가지로 묶음)</p>
          <div className="mb-2 flex flex-wrap gap-1.5"><span className="text-sm text-slate-500">고른 보기로 본 원인</span>{Object.keys(whyAll).length ? Object.entries(whyAll).sort((a, b) => b[1] - a[1]).map(([k, n]) => <Pill key={k} tone="amber">{W[k] ?? k} {n}</Pill>) : <span className="text-sm text-slate-400">아직 없어요</span>}</div>
          {Object.entries(r.picked ?? {}).map(([by, m]: Any) => <div key={by} className="mb-1 flex flex-wrap gap-1.5"><span className="text-sm text-slate-500">{BY[by] ?? by}</span>{Object.entries(m).sort((a: Any, b: Any) => b[1] - a[1]).map(([k, n]: Any) => <Pill key={k}>{W[k] ?? k} {n}</Pill>)}</div>)}
          <p className="text-xs text-slate-400">문제마다 틀린 보기에 원인을 달아 두었어요(예: “질량이 다르니 다른 물질” → 개념 오해).</p>
        </Card>
        {r.essay?.n > 0 && <Card className="mb-3 !p-4">
          <p className="mb-1 text-sm font-semibold text-slate-500">서술형 5항목 (AI 판독 {r.essay.n}개, 3점 만점)</p>
          {r.essay.criteria.map((c: Any) => <div key={c.key} className="flex items-center gap-2 py-0.5"><span className="w-24 shrink-0 text-sm text-slate-800">{c.name}</span><Bar v={c.avg != null ? (c.avg / 3) * 100 : null} /><span className="w-12 shrink-0 text-right text-sm text-slate-600">{c.avg ?? "-"}</span></div>)}
          {Object.keys(r.essay.cases ?? {}).length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{Object.entries(r.essay.cases).map(([k, n]: Any) => <Pill key={k} tone="indigo">{k} {n}</Pill>)}</div>}
        </Card>}
      </>}
      {r.need_new?.length > 0 && <Card className="mb-3 !p-4">
        <p className="mb-1 text-sm font-semibold text-slate-500">같은 유형 · 새 상황 문제가 아직 없는 오답 {r.need_new.length}개</p>
        {r.need_new.slice(0, 8).map((w: Any) => <p key={w.wrong_id} className="truncate text-sm text-slate-700">{md(w.date)} {SUBJ[w.subject]} [{w.rtype} {w.name}{w.why ? ` · ${W[w.why] ?? w.why}` : ""}] {w.prompt}</p>)}
        <div className="mt-2"><Btn kind="soft" size="sm" onClick={async () => {
          for (const w of r.need_new) await api("ai.request", { feature: "similar_gen", target: { wrong_id: w.wrong_id, n: 1, rtype: w.rtype, why: w.why } });
          say(`새 상황 문제 요청 ${r.need_new.length}개를 올렸어요. "AI 요청 처리해줘"라고 하면 만들어요`); load();
        }}>같은 유형 새 상황 문제 요청</Btn></div>
      </Card>}
    </>
  );
}
