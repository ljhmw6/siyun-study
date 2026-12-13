// 사회·과학·국어 어휘 사고 유형별 누적 관리 (지향 12/12, docs/출제지침_사회과학.md 6·9장)
// - 문제마다 questions.data.rtype(A~F). 처음 푼 답(attempts.kind first) 기준 유형별 정답률, 주별 흐름
// - 틀린 보기로 본 원인: question_keys.answer.why — 객관식은 보기 순서대로 원인 배열(정답 자리는 null), 그 밖의 문제는 원인 하나(문자열)
// - 서술형 5항목: AI 판독(solve_analyses.a.reason, docs/AI_처리지침.md 1-3)
// - 같은 유형 새 상황 문제가 아직 없는 오답 목록(부모가 '유사 문제 요청'으로 보냄)
// 작은 insight 함수가 쓴다(shared.ts만 의존, api 재배포 없이 배포)
import { addDays, db, mondayOf, seoulToday } from "./shared.ts";

const d = () => db();
const ok = <T>(r: { data: T | null; error: any }) => { if (r.error) throw new Error(r.error.message); return (r.data ?? []) as T; };
const kst = (ts: string) => new Date(new Date(ts).getTime() + 9 * 3600_000).toISOString().slice(0, 10);
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : null);

export const RTYPES = ["A", "B", "C", "D", "E", "F"];
export const RTYPE_NAME: Record<string, string> = { A: "기본 개념", B: "정보 연결", C: "원인·결과", D: "자료 해석", E: "상황 적용", F: "근거 판단" };
// 오답 원인 7가지(지침 8장). 아이·부모가 고르는 원인(error_causes)도 가까운 것으로 묶어 함께 보여 준다
export const WHY: Record<string, string> = { concept: "개념 오해", condition: "조건 놓침", data: "자료 잘못 읽음", link: "정보 연결 못 함", guess: "근거 없는 추측", conclusion: "결론 선택 실수", expression: "표현 부족" };
const FROM_PICK: Record<string, string> = { concept: "concept", missed_condition: "condition", interpretation: "condition", data: "data", apply: "link", reasoning: "guess", expression: "expression", careless: "conclusion", calculation: "conclusion", no_check: "conclusion" };
const LV: Record<string, number> = { "상": 3, "중": 2, "하": 1 };
const CRIT: [string, string][] = [["concept", "개념 이해"], ["evidence", "근거 활용"], ["logic", "논리적 연결"], ["conclusion", "결론 도출"], ["expression", "표현"]];
const SUBJ = ["science", "society"];
const OPEN = ["wrong_confirmed", "retry_waiting", "retry_submitted", "remedial_needed"];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
// 처음 낸 답으로 원인 찾기
function whyOf(q: any, key: any, answer: unknown): string | null {
  const why = key?.answer?.why;
  if (why == null) return null;
  if (typeof why === "string") return why;
  if (Array.isArray(why) && q.qtype === "mc") {
    const i = typeof answer === "number" ? answer : Number((answer as any)?.choice ?? (answer as any)?.index ?? answer);
    return Number.isInteger(i) ? (why[i] ?? null) : null;
  }
  return null;
}

async function inChunks<T>(ids: string[], f: (part: string[]) => Promise<T[]>) {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 150) out.push(...await f(ids.slice(i, i + 150)));
  return out;
}

export async function reasonStats(b: any = {}) {
  const to = b.to ?? seoulToday();
  const from = b.from ?? addDays(to, -27);
  const qs = ok(await d().from("questions").select("id,subject,qtype,prompt,data,similar_of").in("subject", SUBJ).not("data->rtype", "is", null)) as any[];
  const qmap = new Map(qs.map((q) => [q.id, q]));
  const ids = qs.map((q) => q.id);
  const keys = new Map((await inChunks(ids, async (p) => ok(await d().from("question_keys").select("question_id,answer").in("question_id", p)) as any[])).map((k) => [k.question_id, k]));
  const ans = await inChunks(ids, async (p) => ok(await d().from("attempt_answers").select("id,question_id,answer,final_correct,created_at,attempts!inner(kind)").in("question_id", p).eq("attempts.kind", "first").not("final_correct", "is", null)) as any[]);
  const inP = (a: any) => { const k = kst(a.created_at); return k >= from && k <= to; };

  // 유형별: 기간 안 / 지금까지 전체
  const cell = () => ({ n: 0, ok: 0 });
  const by: Record<string, Record<string, { all: { n: number; ok: number }; period: { n: number; ok: number }; why: Record<string, number> }>> = {};
  for (const s of SUBJ) { by[s] = {}; for (const t of RTYPES) by[s][t] = { all: cell(), period: cell(), why: {} }; }
  const weekStarts = Array.from({ length: 4 }, (_, i) => addDays(mondayOf(to), -7 * (3 - i)));
  const weekly: Record<string, Record<string, { n: number; ok: number }[]>> = {};
  for (const s of SUBJ) { weekly[s] = {}; for (const t of RTYPES) weekly[s][t] = weekStarts.map(cell); }
  const wrongFirst: any[] = [];
  for (const a of ans) {
    const q = qmap.get(a.question_id); const t = q?.data?.rtype; if (!q || !by[q.subject]?.[t]) continue;
    const g = by[q.subject][t];
    g.all.n++; if (a.final_correct) g.all.ok++;
    const day = kst(a.created_at);
    const wi = weekStarts.findIndex((w) => day >= w && day <= addDays(w, 6));
    if (wi >= 0) { weekly[q.subject][t][wi].n++; if (a.final_correct) weekly[q.subject][t][wi].ok++; }
    if (!inP(a)) continue;
    g.period.n++; if (a.final_correct) g.period.ok++;
    if (!a.final_correct) {
      const w = whyOf(q, keys.get(q.id), a.answer);
      if (w) g.why[w] = (g.why[w] ?? 0) + 1;
      wrongFirst.push({ answer_id: a.id, question_id: q.id, subject: q.subject, rtype: t, date: day, why: w });
    }
  }
  // 국어 어휘(12/13~): 회차 문제(vocab_sessions)에 rtype·틀린 보기 원인(why)이 들어 있다. 파고들기는 첫 시도 기준
  by.kvocab = {}; weekly.kvocab = {};
  for (const t of RTYPES) { by.kvocab[t] = { all: cell(), period: cell(), why: {} }; weekly.kvocab[t] = weekStarts.map(cell); }
  const vs = ok(await d().from("vocab_sessions").select("id,part_number,warmup,check2,deep,final,updated_at")) as any[];
  for (const s of vs) for (const stage of ["deep", "final", "warmup", "check2"]) for (const q of (s[stage] ?? []) as any[]) {
    if (q.picked === undefined || q.picked === null || !q.rtype || !by.kvocab[q.rtype]) continue;
    if (stage === "check2" && q.type !== "match") continue;
    const t = q.rtype, g = by.kvocab[t];
    const day = kst(q.at ?? s.updated_at);
    g.all.n++; if (q.correct) g.all.ok++;
    const wi = weekStarts.findIndex((w) => day >= w && day <= addDays(w, 6));
    if (wi >= 0) { weekly.kvocab[t][wi].n++; if (q.correct) weekly.kvocab[t][wi].ok++; }
    if (day < from || day > to) continue;
    g.period.n++; if (q.correct) g.period.ok++;
    if (!q.correct) {
      const first = q.type === "deep" ? q.first_pick ?? q.picked : q.picked;
      const w = Array.isArray(q.why) && typeof first === "number" ? q.why[first] ?? null : null;
      if (w) g.why[w] = (g.why[w] ?? 0) + 1;
      wrongFirst.push({ answer_id: `${s.id}:${q.id}`, question_id: null, subject: "kvocab", rtype: t, date: day, why: w, prompt: String(q.text ?? q.ask ?? q.prompt ?? "").slice(0, 80) });
    }
  }
  const ALL = [...SUBJ, "kvocab"];

  const types = (s: string) => RTYPES.map((t) => {
    const g = by[s][t];
    return { key: t, name: RTYPE_NAME[t], n: g.period.n, ok: g.period.ok, rate: pct(g.period.ok, g.period.n), all_n: g.all.n, all_rate: pct(g.all.ok, g.all.n),
      weeks: weekly[s][t].map((c, i) => ({ week: weekStarts[i], n: c.n, rate: pct(c.ok, c.n) })), why: g.why };
  });

  // 아이·부모·AI가 고른 원인(오답 카드)도 7가지로 묶어서
  const wrongs = ok(await d().from("wrong_items").select("id,question_id,subject,status,created_at").in("subject", SUBJ).gte("created_at", from + "T00:00:00+09:00")) as any[];
  const tagged = wrongs.filter((w) => qmap.has(w.question_id));
  const ec = tagged.length ? ok(await d().from("error_causes").select("wrong_item_id,by,cause").in("wrong_item_id", tagged.map((w) => w.id))) as any[] : [];
  const picked: Record<string, Record<string, number>> = {};
  for (const c of ec) { const k = FROM_PICK[c.cause]; if (!k) continue; picked[c.by] ??= {}; picked[c.by][k] = (picked[c.by][k] ?? 0) + 1; }

  // 서술형 5항목 (AI 판독)
  const sa = ok(await d().from("solve_analyses").select("question_id,subject,solved_on,a").in("subject", SUBJ).gte("solved_on", from).lte("solved_on", to)) as any[];
  const withR = sa.filter((x) => x.a?.reason);
  const essay = {
    n: withR.length,
    criteria: CRIT.map(([k, name]) => { const v = withR.map((x) => LV[x.a.reason[k]]).filter(Boolean); return { key: k, name, n: v.length, avg: v.length ? Math.round((v.reduce((s, x) => s + x, 0) / v.length) * 10) / 10 : null }; }),
    cases: withR.reduce((m: Record<string, number>, x) => { const c = x.a.reason.case; if (c) m[c] = (m[c] ?? 0) + 1; return m; }, {}),
    causes: withR.reduce((m: Record<string, number>, x) => { const c = x.a.reason.cause; if (c) m[c] = (m[c] ?? 0) + 1; return m; }, {}),
  };

  // 반복해서 약한 유형: 지금까지 3문제 이상인데 정답률 60% 미만
  const weak = ALL.flatMap((s) => types(s).filter((t) => t.all_n >= 3 && (t.all_rate ?? 100) < 60).map((t) => ({ subject: s, rtype: t.key, name: t.name, n: t.all_n, rate: t.all_rate, top_why: Object.entries(t.why).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null })));

  // 같은 유형 새 상황 문제가 아직 없는 열린 오답
  const open = tagged.filter((w) => OPEN.includes(w.status));
  const sims = open.length ? ok(await d().from("questions").select("similar_of,review_status").in("similar_of", [...new Set(open.map((w) => w.question_id))]).neq("review_status", "rejected")) as any[] : [];
  const reqs = open.length ? ok(await d().from("ai_requests").select("target,status").eq("feature", "similar_gen").eq("status", "pending")) as any[] : [];
  const needNew = open.filter((w) => !sims.some((s) => s.similar_of === w.question_id) && !reqs.some((r) => r.target?.wrong_id === w.id)).map((w) => {
    const q = qmap.get(w.question_id); const f = wrongFirst.find((x) => x.question_id === w.question_id);
    return { wrong_id: w.id, subject: w.subject, rtype: q?.data?.rtype, name: RTYPE_NAME[q?.data?.rtype] ?? "", prompt: String(q?.prompt ?? "").slice(0, 80), why: f?.why ?? null, date: kst(w.created_at) };
  });

  return { from, to, why_names: WHY, subjects: ALL.map((s) => ({ subject: s, types: types(s) })), picked, essay, weak, need_new: needNew,
    wrong_first: wrongFirst.slice(-60) };
}

export const reasonOps: Record<string, (b: any) => Promise<unknown>> = {
  "insight.reason": reasonStats,
};
