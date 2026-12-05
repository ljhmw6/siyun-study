"use client";
// 가벼운 SVG 차트(라이브러리 없음). 한 차트에 한 가지 값만(단위가 다른 값은 차트를 나눔).
// 색은 앱 기본색(인디고) 한 가지, 축·격자는 옅게, 누르거나 올리면 값이 보인다.
import { useState } from "react";

type Pt = { label: string; value: number | null; tip?: string };
const W = 600, H = 150, L = 34, R = 10, T = 12, B = 24;
const INK = "#4f46e5", GRID = "#e2e8f0", AXIS = "#64748b";

export function MiniChart({ title, points, kind = "bar", max = 100, unit = "%", note, empty = "아직 기록이 없어요" }: { title: string; points: Pt[]; kind?: "bar" | "line"; max?: number; unit?: string; note?: string; empty?: string }) {
  const [hi, setHi] = useState<number | null>(null);
  const vals = points.map((p) => p.value).filter((v): v is number => v != null);
  const top = Math.max(max, ...vals, 1);
  const n = Math.max(points.length, 1);
  const step = (W - L - R) / n;
  const x = (i: number) => L + step * i + step / 2;
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const last = [...points].reverse().find((p) => p.value != null);
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  const every = Math.ceil(n / 7); // x 눈금은 7개 정도만
  const fmt = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`;
  const cur = hi != null ? points[hi] : null;
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-100">
      <div className="mb-1 flex items-baseline justify-between gap-2 px-1">
        <b className="text-[15px] text-slate-800">{title}</b>
        <span className="text-sm text-slate-500">{cur ? <><b className="text-slate-900">{cur.label}</b> · {cur.value == null ? "기록 없음" : fmt(cur.value)}{cur.tip ? ` · ${cur.tip}` : ""}</> : vals.length ? <>최근 <b className="text-slate-900">{fmt(last!.value!)}</b> · 평균 {fmt(avg!)}</> : null}</span>
      </div>
      {!vals.length ? <p className="px-1 py-6 text-center text-sm text-slate-400">{empty}</p> : (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none" role="img" aria-label={`${title}: 최근 ${last ? fmt(last.value!) : "-"}, 평균 ${avg != null ? fmt(avg) : "-"}`} onPointerLeave={() => setHi(null)}>
          {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={y(top * f)} y2={y(top * f)} stroke={GRID} strokeWidth={1} /><text x={L - 6} y={y(top * f) + 4} textAnchor="end" fontSize={11} fill={AXIS}>{Math.round(top * f)}</text></g>)}
          {kind === "bar" && points.map((p, i) => p.value == null ? null : (
            <path key={i} d={bar(x(i), y(p.value), Math.max(3, Math.min(18, step * 0.55)), y(0))} fill={INK} opacity={hi == null || hi === i ? 1 : 0.45} />
          ))}
          {kind === "line" && <>
            <path d={line(points.map((p, i) => (p.value == null ? null : [x(i), y(p.value)])))} fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => p.value == null ? null : <circle key={i} cx={x(i)} cy={y(p.value)} r={hi === i || p === last ? 4.5 : 2.5} fill={INK} stroke="#fff" strokeWidth={2} />)}
          </>}
          {hi != null && <line x1={x(hi)} x2={x(hi)} y1={T} y2={H - B} stroke={AXIS} strokeDasharray="3 3" strokeWidth={1} />}
          {points.map((p, i) => (i % every === 0 || i === n - 1) && <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize={11} fill={AXIS}>{p.label}</text>)}
          {points.map((_, i) => <rect key={i} x={L + step * i} y={0} width={step} height={H} fill="transparent" onPointerEnter={() => setHi(i)} onPointerDown={() => setHi(i)} />)}
        </svg>
      )}
      {note && <p className="px-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

// 위쪽만 4px 둥근 막대(바닥에 붙음)
function bar(cx: number, top: number, w: number, base: number) {
  const h = base - top, r = Math.min(4, w / 2, h);
  if (h <= 0) return "";
  const l = cx - w / 2, rt = cx + w / 2;
  return `M${l},${base}V${top + r}Q${l},${top} ${l + r},${top}H${rt - r}Q${rt},${top} ${rt},${top + r}V${base}Z`;
}
// 값이 없는 날은 선을 끊는다
function line(pts: ([number, number] | null)[]) {
  let d = "", pen = false;
  for (const p of pts) { if (!p) { pen = false; continue; } d += `${pen ? "L" : "M"}${p[0]},${p[1]}`; pen = true; }
  return d;
}

// 누적 목표 막대 + '이 속도면 됨' 표시선
export function GoalPace({ earned, target, until, start = "2026-12-07", today }: { earned: number; target: number; until: string; start?: string; today: string }) {
  const day = (s: string) => new Date(s + "T00:00:00Z").getTime() / 86400000;
  const total = Math.max(1, day(until) - day(start) + 1);
  const passed = Math.min(total, Math.max(0, day(today) - day(start) + 1));
  const pace = Math.round((target * passed) / total);
  const pct = Math.min(100, (earned / target) * 100), pp = Math.min(100, (pace / target) * 100);
  const ahead = earned - pace;
  return (
    <div>
      <div className="relative h-4 overflow-visible rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
        {passed > 0 && <div className="absolute -top-1 h-6 w-0.5 rounded bg-slate-700" style={{ left: `${pp}%` }} title={`오늘까지 목표 속도 ${pace}`} />}
      </div>
      <p className="mt-1.5 text-sm text-slate-600">{passed > 0 ? <>세로선은 오늘까지 있어야 할 코인({pace.toLocaleString()})이에요. {ahead >= 0 ? <b className="text-emerald-700">{ahead.toLocaleString()} 앞서 있어요</b> : <b className="text-rose-700">{(-ahead).toLocaleString()} 뒤처져 있어요</b>}</> : `${start.slice(5).replace("-", "/")}부터 하루 약 ${Math.round(target / total)}코인씩 모으면 돼요.`}</p>
    </div>
  );
}
