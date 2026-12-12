// 부모 화면 과학 학습 기록(사회 기록 화면과 같은 구성: 회차별 · 자주 틀리는 내용 · 서술형 기록)
// 작은 scirec 함수가 쓴다(shared.ts·reasoning.ts의 WHY만 의존, api·sched 재배포 없이 배포)
import { db, must } from "./shared.ts";
import { WHY } from "./reasoning.ts";

const d = () => db();

// 과학 학습 기록(사회 기록 화면과 같은 구성, 12/12~): 단원·날(회차)마다 처음 푼 답, 자주 틀리는 내용, 서술형 원문.
// 학습 자료가 없던 12/8~12/13 기록도 단원·날로 묶어 함께 보여 준다. 사고 유형별 통계는 insight.reason(관찰·통계)이 맡는다
export async function scienceRecords() {
  const asg = must(await d().from("assignments").select("id,unit_id,question_ids,units(code,title)").eq("subject", "science").not("unit_id", "is", null)) as any[];
  if (!asg.length) return { sessions: [], weak: [], why_names: WHY };
  const qIds = [...new Set(asg.flatMap((a) => a.question_ids ?? []))] as string[];
  const qs: any[] = [];
  for (let i = 0; i < qIds.length; i += 150) qs.push(...(must(await d().from("questions").select("id,unit_id,seq,qtype,prompt,choices,data").in("id", qIds.slice(i, i + 150))) as any[]));
  const qById = new Map(qs.map((q) => [q.id, q]));
  const keys: any[] = [];
  for (let i = 0; i < qIds.length; i += 150) keys.push(...(must(await d().from("question_keys").select("question_id,answer,explanation").in("question_id", qIds.slice(i, i + 150))) as any[]));
  const kById = new Map(keys.map((k) => [k.question_id, k]));
  const asgIds = asg.map((a) => a.id);
  const items = must(await d().from("schedule_items").select("assignment_id,date,status").in("assignment_id", asgIds)) as any[];
  const atts = must(await d().from("attempts").select("id,assignment_id,status,submitted_at").in("assignment_id", asgIds).eq("kind", "first").neq("status", "in_progress")) as any[];
  const ans = atts.length ? must(await d().from("attempt_answers").select("id,attempt_id,question_id,answer,auto_correct,final_correct,needs_review").in("attempt_id", atts.map((x) => x.id))) as any[] : [];
  const photos = atts.length ? must(await d().from("attempt_photos").select("attempt_id").in("attempt_id", atts.map((x) => x.id))) as any[] : [];
  const essayAns = ans.filter((x) => qById.get(x.question_id)?.qtype === "essay" && qById.get(x.question_id)?.data?.role === "essay");
  const fbs = essayAns.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", essayAns.map((x) => x.id))) as any[] : [];
  const sas = essayAns.length ? must(await d().from("solve_analyses").select("attempt_answer_id,a,created_at").in("attempt_answer_id", essayAns.map((x) => x.id)).order("created_at", { ascending: false })) as any[] : [];
  const aiOut = essayAns.length ? must(await d().from("ai_outputs").select("output,created_at").eq("feature", "essay_assist").order("created_at", { ascending: false }).limit(200)) as any[] : [];
  const wrongs = must(await d().from("wrong_items").select("question_id,status").eq("subject", "science")) as any[];
  const lessons = must(await d().from("science_lessons").select("id,unit_id,day,title,review_status")) as any[];
  const reads = must(await d().from("science_lesson_reads").select("assignment_id,seconds").in("assignment_id", asgIds)) as any[];
  const ok = (x: any) => x.final_correct ?? x.auto_correct;
  const whyOf = (q: any, k: any, a: unknown) => {
    const w = k?.answer?.why;
    if (w == null) return null;
    if (typeof w === "string") return w;
    if (Array.isArray(w) && q.qtype === "mc" && typeof a === "number") return w[a] ?? null;
    return null;
  };
  // 단원·날로 묶기(같은 날 개념 확인 칸·서술형 칸이 따로였던 예전 일정도 한 회차로)
  const groups = new Map<string, any>();
  for (const a of asg) {
    const main = (a.question_ids ?? []).map((id: string) => qById.get(id)).filter((q: any) => q && q.data?.role !== "opener" && q.data?.day != null);
    if (!main.length) continue;
    const cnt: Record<string, number> = {};
    for (const q of main) cnt[q.data.day] = (cnt[q.data.day] ?? 0) + 1;
    const day = Number(Object.entries(cnt).sort((x, y) => y[1] - x[1])[0][0]);
    const it = items.find((i) => i.assignment_id === a.id);
    if (!it) continue;
    const key = `${a.unit_id}:${day}`;
    const g = groups.get(key) ?? { unit_id: a.unit_id, code: a.units?.code, unit_title: String(a.units?.title ?? "").replace(/^과학\s*·\s*/, ""), day, asg: [], dates: [] };
    g.asg.push({ a, main, it });
    if (!g.dates.includes(it.date)) g.dates.push(it.date);
    groups.set(key, g);
  }
  const weakMap = new Map<string, any>();
  const sessions = [...groups.values()].map((g) => {
    g.dates.sort();
    const lesson = lessons.find((l) => l.unit_id === g.unit_id && l.day === g.day) ?? null;
    const check: any[] = [], essay: any[] = [];
    let read: number | null = null, submittedAt: string | null = null, status = "todo";
    for (const { a, main, it } of g.asg) {
      const at = atts.find((x) => x.assignment_id === a.id);
      const rd = reads.find((r) => r.assignment_id === a.id);
      if (rd && read == null) read = rd.seconds;
      if (at?.submitted_at && (!submittedAt || at.submitted_at > submittedAt)) submittedAt = at.submitted_at;
      for (const q of main) {
        const x = at ? ans.find((y) => y.attempt_id === at.id && y.question_id === q.id) : null;
        const k = kById.get(q.id);
        const w = wrongs.find((y) => y.question_id === q.id)?.status ?? null;
        if (q.data?.role === "essay") {
          const ai = x ? aiOut.find((o) => (o.output?.items ?? []).some((i: any) => i.attempt_answer_id === x.id)) : null;
          const ait = ai ? (ai.output.items as any[]).find((i) => i.attempt_answer_id === x!.id) : null;
          const sa = x ? sas.find((s) => s.attempt_answer_id === x.id && s.a?.reason) : null;
          essay.push({ id: q.id, task: q.prompt, rtype: q.data?.rtype ?? null, mode: q.data?.answer_mode ?? "type", answer: x?.answer ?? null, photo: !!at && photos.some((p) => p.attempt_id === at.id) && q.data?.answer_mode === "photo",
            submitted: !!x, correct: x ? x.final_correct : null, pending: !!x && x.final_correct === null, feedback: x ? fbs.filter((f) => f.attempt_answer_id === x.id).map((f) => f.body) : [],
            ai: ait ? { suggest_correct: ait.suggest_correct ?? null, reason: ait.reason ?? null } : null, reason: sa?.a?.reason ?? null, example: k?.answer?.example ?? null, wrong_status: w });
        } else {
          const c = x ? ok(x) : null;
          const why = x && c === false ? whyOf(q, k, x.answer) : null;
          const row = { id: q.id, qtype: q.qtype, prompt: q.prompt, choices: Array.isArray(q.choices) ? q.choices : q.choices?.options ?? null, rtype: q.data?.rtype ?? null,
            answer: x?.answer ?? null, correct_first: c, correct_answer: k?.answer ?? null, explanation: k?.explanation ?? null, why, wrong_status: w };
          check.push(row);
          if (c === false) {
            const wk = weakMap.get(g.unit_id) ?? { unit_id: g.unit_id, code: g.code, title: g.unit_title, wrong: 0, total: 0, items: [] };
            wk.wrong++; wk.items.push({ ...row, date: g.dates[0], day: g.day });
            weakMap.set(g.unit_id, wk);
          }
        }
      }
    }
    const sts = g.asg.map((x: any) => x.it.status);
    status = sts.every((x: string) => x === "done") ? "done" : sts.some((x: string) => x === "done" || x === "in_progress") ? "doing" : "todo";
    const ans1 = check.filter((q) => q.correct_first !== null);
    for (const q of ans1) { const wk = weakMap.get(g.unit_id); if (wk) wk.total++; else weakMap.set(g.unit_id, { unit_id: g.unit_id, code: g.code, title: g.unit_title, wrong: 0, total: 1, items: [] }); }
    const right = ans1.filter((q) => q.correct_first).length;
    return {
      key: `${g.unit_id}:${g.day}`, unit_id: g.unit_id, code: g.code, unit_title: g.unit_title, day: g.day, dates: g.dates,
      lesson_id: lesson?.id ?? null, title: lesson?.title ?? `${g.unit_title} ${g.day === 1 ? "첫날" : "둘째 날"}`,
      status, read_seconds: read, submitted_at: submittedAt,
      check_correct: ans1.length ? right : null, check_total: ans1.length || null, check_count: check.length,
      essay_count: essay.length, check, essay,
      needs_review: ans1.length >= 3 && right / ans1.length < 0.7,
    };
  }).sort((x, y) => x.dates[0].localeCompare(y.dates[0]));
  const weak = [...weakMap.values()].filter((w) => w.wrong > 0).sort((x, y) => y.wrong - x.wrong || x.code.localeCompare(y.code));
  return { sessions, weak, why_names: WHY };
}
