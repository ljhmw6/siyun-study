// 회차형 과목(영어 문법·사회·국어 어휘)의 관찰·통계 자료 (지향 12/12 "새 과목에도 관찰·통계가 쌓이게")
// - 이 과목들은 시윤이가 공부를 열 때 문제가 붙어서, 시작 전에는 과제가 없다 → 문제 수를 정해 두고 '맞힐 개수 예상'을 묻는다
// - 실제 결과는 각 과목 진행 기록의 퀴즈 점수(첫 시도 기준). 영작·서술형은 부모 채점이라 예상 비교에서 뺀다
// - 국어 어휘는 attempts에 남지 않으므로(문제가 그때그때 만들어짐) vocab_sessions 마무리 퀴즈로 정답률을 센다
// api 함수와 작은 insight 함수가 함께 쓴다(shared.ts만 의존)
import { addDays, db, HttpError, seoulToday } from "./shared.ts";
import { activeMinutes } from "./domain.ts";
import { activeTime, TIME_EVENTS, timeChild, timeOps } from "./timing.ts";

const d = () => db();
const NIL = "00000000-0000-0000-0000-000000000000";

// 시작 전 예상 질문에 쓰는 문제 수(문법 확인 9, 사회 확인 8, 국어 어휘 마무리 퀴즈 8)
export const LESSON_Q: Record<string, number> = { grammar: 9, society: 8, kvocab: 8 };
export const isLesson = (s: string | null | undefined) => !!s && s in LESSON_Q;

const kst = (ts: string) => new Date(new Date(ts).getTime() + 9 * 3600_000).toISOString().slice(0, 10);
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : null);
const ok = <T>(r: { data: T | null; error: any }) => { if (r.error) throw new Error(r.error.message); return (r.data ?? []) as T; };

// 일정 칸(회차형 과목)별 실제 퀴즈 결과: item_id → {correct, total}
export async function lessonResults(items: any[]): Promise<Map<string, { correct: number; total: number }>> {
  const out = new Map<string, { correct: number; total: number }>();
  const its = items.filter((i) => isLesson(i.subject));
  if (!its.length) return out;
  for (const [subj, table] of [["grammar", "grammar_progress"], ["society", "social_progress"]] as const) {
    const xs = its.filter((i) => i.subject === subj);
    if (!xs.length) continue;
    const aids = xs.map((i) => i.assignment_id).filter(Boolean);
    const ps = ok(await d().from(table).select("assignment_id,schedule_item_id,quiz_correct,quiz_total").eq("is_review", false).not("quiz_total", "is", null)
      .or(`schedule_item_id.in.(${xs.map((i) => i.id).join(",")}),assignment_id.in.(${(aids.length ? aids : [NIL]).join(",")})`)) as any[];
    for (const i of xs) {
      const p = ps.find((x) => x.schedule_item_id === i.id) ?? (i.assignment_id ? ps.find((x) => x.assignment_id === i.assignment_id) : null);
      if (p) out.set(i.id, { correct: p.quiz_correct ?? 0, total: p.quiz_total });
    }
  }
  const kv = its.filter((i) => i.subject === "kvocab");
  if (kv.length) {
    const parts = kv.map((i) => Number(/파트 (\d+)/.exec(i.title ?? "")?.[1])).filter((n) => n > 0);
    const ss = ok(await d().from("vocab_sessions").select("schedule_item_id,part_number,final_correct,final_total").eq("status", "done")
      .or(`schedule_item_id.in.(${kv.map((i) => i.id).join(",")}),part_number.in.(${(parts.length ? parts : [0]).join(",")})`)) as any[];
    for (const i of kv) {
      const part = Number(/파트 (\d+)/.exec(i.title ?? "")?.[1]);
      const s = ss.find((x) => x.schedule_item_id === i.id) ?? (i.status === "done" ? ss.find((x) => x.part_number === part) : null);
      if (s && s.final_total) out.set(i.id, { correct: s.final_correct ?? 0, total: s.final_total });
    }
  }
  return out;
}

// 국어 어휘 정답률(마무리 퀴즈, 기간 안에 끝낸 회차)
export async function kvocabStat(from: string, to: string) {
  const ss = ok(await d().from("vocab_sessions").select("final_correct,final_total,warmup_correct,warmup_total,completed_at").eq("status", "done")
    .gte("completed_at", addDays(from, -1) + "T15:00:00Z").lte("completed_at", to + "T15:00:00Z")) as any[];
  const n = ss.reduce((t, s) => t + (s.final_total ?? 0), 0), c = ss.reduce((t, s) => t + (s.final_correct ?? 0), 0);
  const wn = ss.reduce((t, s) => t + (s.warmup_total ?? 0), 0), wc = ss.reduce((t, s) => t + (s.warmup_correct ?? 0), 0);
  return { sessions: ss.length, answered: n, ok: c, accuracy: pct(c, n), warmup: { answered: wn, ok: wc, accuracy: pct(wc, wn) } };
}

// 시작 전 예상(맞힐 개수) vs 실제 퀴즈 점수: 회차형 과목 일정 칸
export async function lessonPred(from: string, to: string) {
  const items = ok(await d().from("schedule_items").select("id,date,subject,title,status,assignment_id,est_correct,est_minutes")
    .gte("date", from).lte("date", to).in("subject", Object.keys(LESSON_Q))) as any[];
  const res = await lessonResults(items);
  return items.filter((i) => res.has(i.id)).map((i) => ({ item_id: i.id, date: i.date, subject: i.subject, title: i.title, est_correct: i.est_correct, correct: res.get(i.id)!.correct, total: res.get(i.id)!.total, accuracy: pct(res.get(i.id)!.correct, res.get(i.id)!.total) }));
}

// 보고서용: 회차별 퀴즈 결과·그 자리 다시 풀기·국어 단어 상태
export async function lessonReport(from: string, to: string) {
  const range = (q: any) => q.gte("completed_at", addDays(from, -1) + "T15:00:00Z").lte("completed_at", to + "T15:00:00Z");
  // 걸린 시간: 공부 칸의 멈춤·자동 멈춤·화면 떠남을 빼고, 계획 시간의 3배를 넘으면 측정 이상(null)
  const timeOf = async (rows: any[]) => {
    const ids = [...new Set(rows.map((r) => r.schedule_item_id).filter(Boolean))] as string[];
    const its = ids.length ? ok(await d().from("schedule_items").select("id,minutes").in("id", ids)) as any[] : [];
    const evs = ids.length ? ok(await d().from("item_events").select("schedule_item_id,kind,at,data").in("schedule_item_id", ids).in("kind", TIME_EVENTS)) as any[] : [];
    return (r: any) => {
      if (!r.started_at || !r.completed_at) return { minutes: null, outlier: false };
      const t = activeTime({ started_at: r.started_at, completed_at: r.completed_at, minutes: its.find((i) => i.id === r.schedule_item_id)?.minutes ?? 15 }, evs.filter((e) => e.schedule_item_id === r.schedule_item_id && r.schedule_item_id));
      return t ? { minutes: t.outlier ? null : t.minutes, outlier: t.outlier } : { minutes: null, outlier: false };
    };
  };
  const one = async (table: string, lessonTable: string) => {
    const ps = ok(await range(d().from(table).select("lesson_id,is_review,quiz,quiz_correct,quiz_total,started_at,completed_at,schedule_item_id").not("completed_at", "is", null))) as any[];
    const tm = await timeOf(ps);
    const ls = ps.length ? ok(await d().from(lessonTable).select("id,lesson_number,title").in("id", ps.map((p) => p.lesson_id))) as any[] : [];
    return ps.map((p) => {
      const l = ls.find((x) => x.id === p.lesson_id);
      const tries = Object.values(p.quiz ?? {}) as any[];
      const again = tries.filter((t) => (t.tries ?? []).length > 1);
      return {
        lesson: l?.lesson_number ?? null, title: l?.title ?? null, review: p.is_review, date: kst(p.completed_at),
        quiz_correct: p.quiz_correct, quiz_total: p.quiz_total,
        retried_in_place: again.length, retry_ok: again.filter((t) => t.tries[1]?.correct).length, shown_answer: tries.filter((t) => t.shown_answer).length,
        ...tm(p),
      };
    }).sort((a, b) => a.date.localeCompare(b.date));
  };
  const ss = ok(await range(d().from("vocab_sessions").select("part_number,warmup_correct,warmup_total,final_correct,final_total,deep_correct,deep_total,started_at,completed_at,schedule_item_id").eq("status", "done"))) as any[];
  const ktm = await timeOf(ss);
  const wp = ok(await d().from("vocab_word_progress").select("word_id,status,wrong_count,correct_count")) as any[];
  const status: Record<string, number> = { new: 0, learning: 0, review: 0, mastered: 0 };
  for (const w of wp) status[w.status] = (status[w.status] ?? 0) + 1;
  const often = wp.filter((w) => w.wrong_count >= 2).sort((a, b) => b.wrong_count - a.wrong_count).slice(0, 10);
  const words = often.length ? ok(await d().from("vocab_words").select("id,korean_word,english_word").in("id", often.map((w) => w.word_id))) as any[] : [];
  return {
    grammar: await one("grammar_progress", "grammar_lessons"),
    society: await one("social_progress", "social_lessons"),
    kvocab: {
      sessions: ss.map((s) => ({ part: s.part_number, date: kst(s.completed_at), warmup: s.warmup_total ? `${s.warmup_correct}/${s.warmup_total}` : null, final: `${s.final_correct}/${s.final_total}`, deep: s.deep_total ? `${s.deep_correct ?? 0}/${s.deep_total}` : null, ...ktm(s) })).sort((a, b) => a.date.localeCompare(b.date)),
      word_status: status,
      often_wrong: often.map((w) => { const x = words.find((v) => v.id === w.word_id); return { word: x?.korean_word ?? null, english: x?.english_word ?? null, wrong: w.wrong_count, right: w.correct_count }; }),
    },
    pred: await lessonPred(from, to),
  };
}

// 작은 insight 함수(부모·AI 처리)가 내보내는 동작. api를 다시 배포하기 전에도 관찰 탭·보고서가 이 자료를 쓸 수 있게
export const insightOps: Record<string, (b: any) => Promise<unknown>> = {
  ...timeOps,
  async "insight.lessons"(b = {}) {
    const to = b.to ?? seoulToday();
    const from = [b.from ?? addDays(to, -27), "2026-12-07"].sort()[1];
    const r = await lessonReport(from, to);
    return { from, to, ...r, kvocab: { ...r.kvocab, stat: await kvocabStat(from, to) } };
  },
};

// 채점 뒤 돌아보기(회차형 과목): 끝낸 회차의 예상(맞힐 개수·시간) vs 실제 퀴즈 점수·걸린 시간. 이미 돌아본 것은 뺀다
export async function lessonReviewReady(today: string, onlyId?: string) {
  const COLS = "id,date,kind,subject,title,status,assignment_id,started_at,completed_at,est_correct,est_minutes,minutes";
  let q = d().from("schedule_items").select(COLS);
  q = onlyId ? q.eq("id", onlyId) : q.eq("kind", "study").eq("status", "done").gte("date", addDays(today, -14)).in("subject", Object.keys(LESSON_Q)).order("date", { ascending: false });
  const its = (ok(await q) as any[]).filter((i) => isLesson(i.subject));
  if (!its.length) return [];
  const done = onlyId ? [] : (ok(await d().from("action_plans").select("schedule_item_id").in("schedule_item_id", its.map((i) => i.id))) as any[]).map((p) => p.schedule_item_id);
  const left = its.filter((i) => !done.includes(i.id));
  if (!left.length) return [];
  const res = await lessonResults(left);
  const evs = ok(await d().from("item_events").select("schedule_item_id,kind,at,data").in("schedule_item_id", left.map((i) => i.id)).in("kind", TIME_EVENTS)) as any[];
  return left.filter((i) => res.has(i.id)).map((i) => ({ id: i.id, date: i.date, subject: i.subject, title: i.title, est_correct: i.est_correct, correct: res.get(i.id)!.correct, total: res.get(i.id)!.total, est_minutes: i.est_minutes, minutes: activeMinutes(i, evs.filter((e) => e.schedule_item_id === i.id)) }));
}

// 아이 화면용(api 재배포 전에도 회차형 과목 돌아보기가 되게)
export const insightChild: Record<string, (b: any) => Promise<unknown>> = {
  ...timeChild,
  async "insight.review"() {
    return (await lessonReviewReady(seoulToday())).slice(0, 3);
  },
  async "insight.plan_save"(b) {
    const r = (await lessonReviewReady(seoulToday(), String(b.id ?? "")))[0];
    if (!r) throw new HttpError(400, "돌아볼 공부를 찾지 못했어");
    const cut = (x: unknown) => (x == null || String(x).trim() === "" ? null : String(x).trim().slice(0, 200));
    const up = await d().from("action_plans").upsert({ schedule_item_id: r.id, subject: r.subject, why_diff: cut(b.why_diff), next_action: cut(b.next_action), est_correct: r.est_correct ?? null, actual_correct: r.correct, total: r.total, est_minutes: r.est_minutes ?? null, actual_minutes: r.minutes ?? null }, { onConflict: "schedule_item_id" });
    if (up.error) throw new HttpError(500, up.error.message);
    return { ok: true };
  },
};
