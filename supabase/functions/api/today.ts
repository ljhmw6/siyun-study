// 아이 첫 화면(today) 조회. 작은 함수 fast에서도 같은 코드를 쓰려고 child.ts에서 떼어 냄(12/18 속도 개선)
import { TIME_EVENTS } from "./timing.ts";
import { addDays, db, mondayOf, must, seoulToday, weekday, WRONG_OPEN } from "./shared.ts";
import { activeMinutes, awardXp, selfStartOk } from "./domain.ts";
import { isLesson, LESSON_Q, lessonResults } from "./lessons.ts";

const d = () => db();

export async function childToday() {
  const today = seoulToday();
  const wd = weekday(today);
  const COLS = "id,date,kind,subject,title,detail,start_time,minutes,unit_id,assignment_id,english_activity_id,status,started_at,completed_at,seq";
  const weekStart = mondayOf(today);
  // 12/18 속도 개선: 서로 상관없는 조회는 한꺼번에(예전엔 30번 가까이 차례로 기다려서 아이 화면이 몇 초씩 걸림)
  const [routines0, rlogs, eng0, elogs, todayItems, late, ss, plans, arith, reviewDue, wrongOpen0, mood, weekly, review, polishRows, xp, flag_replies] = await Promise.all([
    d().from("routines").select("id,name,scheduled_time,done_criteria,importance,seq,days").eq("active", true).order("seq").then(must),
    d().from("routine_logs").select("routine_id,done,parent_confirmed").eq("date", today).then(must),
    d().from("english_activities").select("id,name,days").eq("active", true).order("seq").then(must),
    d().from("english_logs").select("activity_id,done,minutes").eq("date", today).then(must),
    d().from("schedule_items").select(COLS).eq("date", today).order("seq").then(must),
    // 밀린 공부: 끝내지 못한 공부는 다음 날로 이어 붙는다(최근 2주). 일요일엔 이걸 끝내는 날
    d().from("schedule_items").select(COLS).eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", today).gte("date", addDays(today, -14)).order("date").order("seq").then(must),
    // 첫 행동(과목 설정)
    d().from("subject_settings").select("subject,first_step").then(must),
    // 지난번에 정한 행동(같은 과목, 아직 실천 확인 전)
    d().from("action_plans").select("id,subject,next_action,schedule_item_id,created_at").is("followed", null).not("next_action", "is", null).order("created_at", { ascending: false }).limit(30).then(must),
    d().from("arith_sessions").select("id,level,total,correct,completed").eq("date", today).order("created_at", { ascending: false }).limit(1).then(must),
    d().from("wrong_items").select("id").eq("status", "resolved").lte("next_review_date", today).then(must),
    d().from("wrong_items").select("id,status").in("status", ["wrong_confirmed", "retry_waiting", "remedial_needed", "reviewing"]).then(must),
    d().from("mood_logs").select("moment,mood,energy").eq("date", today).then(must),
    d().from("reflections").select("id").eq("period", "weekly").eq("period_start", weekStart).maybeSingle().then(must),
    reviewReady(today),
    d().from("polish_items").select("id").eq("status", "open").then(must),
    xpTotal(),
    flagReplies(),
    weeklyCoins(today),
  ]) as any[];
  const routines = routines0.filter((r: any) => r.days.includes(wd));
  const eng = eng0.filter((a: any) => a.days.includes(wd));
  const items0 = [...late.map((i: any) => ({ ...i, carried: true })), ...todayItems];
  const aids = items0.map((i: any) => i.assignment_id).filter(Boolean);
  const iids = items0.map((i: any) => i.id);
  const revIds = wrongOpen0.filter((w: any) => w.status === "reviewing").map((w: any) => w.id);
  const [asg, evs, picks, first_up, revPend] = await Promise.all([
    aids.length ? d().from("assignments").select("id,question_ids").in("id", aids).then(must) : [],
    iids.length ? d().from("item_events").select("schedule_item_id,kind,at").in("schedule_item_id", iids).in("kind", ["pause", "resume", "help", "parent_help"]).order("at").then(must) : [],
    // 다음 할 일: 오늘 아이가 고른 것(아직 안 끝난 것)
    iids.length ? d().from("item_events").select("schedule_item_id,at").in("schedule_item_id", iids).eq("kind", "pick_next").gte("at", `${today}T00:00:00+09:00`).order("at", { ascending: false }).then(must) : [],
    firstUp(items0),
    revIds.length ? d().from("attempts").select("wrong_item_id").in("wrong_item_id", revIds).eq("status", "submitted").then(must) : [],
  ]) as any[];
  // 문제 수에서 '질문 먼저'(과학 opener, 채점 안 함)는 뺀다
  const allQ = [...new Set(asg.flatMap((a: any) => a.question_ids ?? []))];
  const openers = new Set(allQ.length ? (must(await d().from("questions").select("id").in("id", allQ).contains("data", { role: "opener" })) as any[]).map((q) => q.id) : []);
  const qCount = (aid: string) => { const ids = asg.find((a: any) => a.id === aid)?.question_ids; return ids ? ids.filter((x: string) => !openers.has(x)).length : null; };
  const items = items0.map((i: any) => {
    const e = evs.filter((x: any) => x.schedule_item_id === i.id);
    const lastPR = [...e].reverse().find((x: any) => x.kind === "pause" || x.kind === "resume");
    const lastH = [...e].reverse().find((x: any) => x.kind === "help" || x.kind === "parent_help");
    const lp = i.status !== "done" ? plans.find((p: any) => p.subject === i.subject && p.schedule_item_id !== i.id) : null;
    return { ...i, first_step: ss.find((x: any) => x.subject === i.subject)?.first_step ?? null, q_count: isLesson(i.subject) ? LESSON_Q[i.subject] : i.assignment_id ? qCount(i.assignment_id) : null, paused: lastPR?.kind === "pause", help_waiting: lastH?.kind === "help", last_plan: lp ? { id: lp.id, action: lp.next_action } : null };
  });
  const picked = picks.find((p: any) => items0.some((i: any) => i.id === p.schedule_item_id && i.status !== "done"))?.schedule_item_id ?? null;
  const wrongOpen = wrongOpen0.filter((w: any) => !revPend.some((p: any) => p.wrong_item_id === w.id));
  return {
    date: today, weekday: wd,
    routines: routines.map((r: any) => ({ ...r, done: !!rlogs.find((l: any) => l.routine_id === r.id)?.done, confirmed: !!rlogs.find((l: any) => l.routine_id === r.id)?.parent_confirmed })),
    english: eng.map((a: any) => ({ ...a, done: !!elogs.find((l: any) => l.activity_id === a.id)?.done, minutes: elogs.find((l: any) => l.activity_id === a.id)?.minutes ?? null })),
    items, arith: arith[0] ?? null,
    wrong: { open: wrongOpen.length, reviewDue: reviewDue.length },
    mood, weeklyReflectionDone: !!weekly, weekStart, carried: late.length,
    review: review.slice(0, 3),
    polish: polishRows.length,
    picked, first_up,
    xp,
    flag_replies,
  };
}

export async function xpTotal() {
  const ev = must(await d().from("xp_events").select("xp")) as any[];
  const spent = must(await d().from("reward_claims").select("cost,status").neq("status", "rejected")) as any[];
  const earned = ev.reduce((s, r) => s + r.xp, 0);
  // 누적 목표(써도 줄지 않음): app_settings 'xp_goal' {target, until, label}
  const g = must(await d().from("app_settings").select("value").eq("key", "xp_goal").maybeSingle()) as any;
  return { earned, spent: spent.reduce((s, r) => s + r.cost, 0), balance: earned - spent.reduce((s, r) => s + r.cost, 0), goal: g?.value ?? null };
}

// 채점이 끝났지만 아직 돌아보지 않은 공부: 예상(맞힐 개수·시간)과 실제를 나란히
export async function reviewReady(today: string, onlyId?: string) {
  const COLS = "id,date,subject,title,status,assignment_id,started_at,completed_at,est_correct,est_minutes,minutes";
  // 회차형 과목(문법·사회·국어 어휘)은 퀴즈가 바로 채점되므로 끝나면 바로 돌아본다(국어 어휘는 과제가 없음)
  const its = (onlyId
    ? must(await d().from("schedule_items").select(COLS).eq("id", onlyId))
    : must(await d().from("schedule_items").select(COLS).eq("kind", "study").eq("status", "done").gte("date", addDays(today, -14))).filter((i: any) => i.assignment_id || isLesson(i.subject))) as any[];
  if (!its.length) return [];
  const done = onlyId ? [] : (must(await d().from("action_plans").select("schedule_item_id").in("schedule_item_id", its.map((i) => i.id))) as any[]).map((p) => p.schedule_item_id);
  const left = its.filter((i) => !done.includes(i.id));
  if (!left.length) return [];
  const lres = await lessonResults(left);
  const aids = left.filter((i) => !isLesson(i.subject) && i.assignment_id).map((i) => i.assignment_id);
  const atts = aids.length ? must(await d().from("attempts").select("id,assignment_id,status").eq("kind", "first").eq("status", "graded").in("assignment_id", aids)) as any[] : [];
  const ans = atts.length ? must(await d().from("attempt_answers").select("attempt_id,final_correct").in("attempt_id", atts.map((a) => a.id)).not("final_correct", "is", null)) as any[] : [];
  const evs = must(await d().from("item_events").select("schedule_item_id,kind,at,data").in("schedule_item_id", left.map((i) => i.id)).in("kind", TIME_EVENTS)) as any[];
  const out = [];
  for (const i of left) {
    const lr = lres.get(i.id);
    const at = lr ? null : atts.find((a) => a.assignment_id === i.assignment_id);
    if (!lr && !at) continue;
    const a = at ? ans.filter((x) => x.attempt_id === at.id) : [];
    const correct = lr ? lr.correct : a.filter((x) => x.final_correct).length, total = lr ? lr.total : a.length;
    out.push({ id: i.id, date: i.date, subject: i.subject, title: i.title, est_correct: i.est_correct, correct, total, est_minutes: i.est_minutes, minutes: activeMinutes(i, evs.filter((e) => e.schedule_item_id === i.id)) });
  }
  return out;
}

// 지난주 몫 코인(한 번만): 매일 하는 공부 주 5일 이상, 스스로 시작 비율이 지지난주보다 좋아짐
export async function weeklyCoins(today: string) {
  const mon = addDays(mondayOf(today), -7), sun = addDays(mon, 6);
  const ref = `week:${mon}`;
  const have = must(await d().from("xp_events").select("code").eq("ref", ref).in("code", ["streak_week", "better_week"])) as any[];
  if (have.length >= 2) return;
  const its = must(await d().from("schedule_items").select("date,kind,subject,start_time,started_at,self_started,status").gte("date", addDays(mon, -7)).lte("date", sun)) as any[];
  if (!have.some((h) => h.code === "streak_week")) {
    const daily = its.filter((i) => i.date >= mon && (i.kind === "arith" || ["vocab", "writing"].includes(i.subject)));
    const days = [...new Set(daily.map((i) => i.date))].filter((dt) => daily.filter((i) => i.date === dt).every((i) => i.status === "done"));
    if (days.length >= 5) await awardXp("streak_week", ref, today);
  }
  if (!have.some((h) => h.code === "better_week")) {
    const rate = (from: string, to: string) => { const w = its.filter((i) => i.date >= from && i.date <= to && ["study", "arith"].includes(i.kind) && i.started_at); return w.length >= 5 ? w.filter((i) => selfStartOk(i)).length / w.length : null; };
    const a = rate(addDays(mon, -7), addDays(mon, -1)), b = rate(mon, sun);
    if (a !== null && b !== null && b > a) await awardXp("better_week", ref, today);
  }
}

// 부모님이 보낸 "이상한 문제" 답장(아직 안 읽은 것)
export async function flagReplies() {
  const fs = must(await d().from("question_flags").select("id,question_id,reply,replied_at").eq("status", "answered").is("seen_at", null).order("replied_at", { ascending: false }).limit(5)) as any[];
  if (!fs.length) return [];
  const qs = must(await d().from("questions").select("id,prompt,subject").in("id", fs.map((f) => f.question_id))) as any[];
  return fs.map((f) => ({ id: f.id, reply: f.reply, subject: qs.find((q) => q.id === f.question_id)?.subject ?? null, prompt: qs.find((q) => q.id === f.question_id)?.prompt ?? null }));
}

// 새 단원 첫날인데 같은 과목의 보완·안 끝난 오답이 남아 있으면 그것부터 하자고 알려 준다
export async function firstUp(items: any[]) {
  const cand = items.filter((i) => i.kind === "study" && i.unit_id && i.status !== "done");
  if (!cand.length) return [];
  const prev = must(await d().from("schedule_items").select("id,unit_id,date").in("unit_id", [...new Set(cand.map((i) => i.unit_id))])) as any[];
  const fresh = cand.filter((i) => !prev.some((p) => p.unit_id === i.unit_id && p.id !== i.id && p.date < i.date));
  if (!fresh.length) return [];
  const subs = [...new Set(fresh.map((i) => i.subject))];
  const pol = must(await d().from("polish_items").select("subject").eq("status", "open").in("subject", subs)) as any[];
  const wr = must(await d().from("wrong_items").select("subject").in("status", WRONG_OPEN).in("subject", subs)) as any[];
  return fresh.map((i) => ({ item_id: i.id, subject: i.subject, title: i.title, polish: pol.filter((p) => p.subject === i.subject).length, wrong: wr.filter((w) => w.subject === i.subject).length })).filter((x) => x.polish + x.wrong > 0);
}
