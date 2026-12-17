// 아이 화면용 API. 정답·해설(조건부)·부모 메모·관찰 기록은 절대 내보내지 않는다.
import { TIME_EVENTS } from "./timing.ts";
import { addDays, CAUSES, CHILD_EVENTS, db, HttpError, mondayOf, must, req, reviewDailyMax, reviewTouchedToday, seoulToday, weekday, WRONG_OPEN } from "./shared.ts";
import { activeMinutes, afterGraded, applyRetryResult, assertChildCanSee, autoGrade, awardXp, closeWrongReviewIfClear, coinNote, ensureWrongReview, openWrong, Q_PUBLIC, selfStartOk, setWrongStatus, withImages } from "./domain.ts";
import { makeSet } from "./arith.ts";
import { applyStudyTimes } from "./progress.ts";
import { isLesson, LESSON_Q, lessonResults } from "./lessons.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();

async function xpTotal() {
  const ev = must(await d().from("xp_events").select("xp")) as any[];
  const spent = must(await d().from("reward_claims").select("cost,status").neq("status", "rejected")) as any[];
  const earned = ev.reduce((s, r) => s + r.xp, 0);
  // 누적 목표(써도 줄지 않음): app_settings 'xp_goal' {target, until, label}
  const g = must(await d().from("app_settings").select("value").eq("key", "xp_goal").maybeSingle()) as any;
  return { earned, spent: spent.reduce((s, r) => s + r.cost, 0), balance: earned - spent.reduce((s, r) => s + r.cost, 0), goal: g?.value ?? null };
}

async function publicQuestions(ids: string[]) {
  if (!ids.length) return [];
  const qs = must(await d().from("questions").select(Q_PUBLIC).in("id", ids).eq("review_status", "approved")) as any[];
  const order = new Map(ids.map((id, i) => [id, i]));
  return await withImages(qs.sort((a, b) => order.get(a.id)! - order.get(b.id)!));
}

export const child: Record<string, H> = {
  async today() {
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
  },

  async "routine.toggle"(b) {
    const today = seoulToday();
    const id = req(b.routine_id, "routine_id");
    const done = !!b.done;
    must(await d().from("routine_logs").upsert({ routine_id: id, date: today, done, done_at: done ? new Date().toISOString() : null }, { onConflict: "routine_id,date" }));
    if (done) await awardXp("routine_done", `${id}:${today}`);
    return { ok: true };
  },

  async "english.toggle"(b) {
    const today = seoulToday();
    const id = req(b.activity_id, "activity_id");
    const done = !!b.done;
    must(await d().from("english_logs").upsert({ activity_id: id, date: today, done, done_at: done ? new Date().toISOString() : null, minutes: b.minutes ?? null }, { onConflict: "activity_id,date" }));
    if (done) await awardXp("english_done", `${id}:${today}`);
    return { ok: true };
  },

  async "item.start"(b) {
    const it = must(await d().from("schedule_items").select("id,date,status,start_time").eq("id", req(b.id, "id")).single()) as any;
    if (it.status === "planned") {
      // 부모가 '시작하라고 말함'을 누르기 전에 시작했으면 스스로 시작
      const prompted = must(await d().from("item_events").select("id").eq("schedule_item_id", it.id).eq("kind", "prompt_start").limit(1)) as any[];
      const started_at = new Date().toISOString();
      must(await d().from("schedule_items").update({ status: "in_progress", started_at, self_started: !prompted.length }).eq("id", it.id));
      // 재촉 없이 계획 시각 15분 안에 시작하면 코인(속도가 아니라 '스스로 시작'에 주는 것)
      if (selfStartOk({ ...it, started_at, self_started: !prompted.length })) return { ok: true, coins: await coinNote([["self_start", await awardXp("self_start", it.id, it.date)]]) };
    } else if (it.status === "in_progress") {
      // 멈춘 과제를 다시 열면 재개로 기록
      const last = must(await d().from("item_events").select("kind").eq("schedule_item_id", it.id).in("kind", ["pause", "resume"]).order("at", { ascending: false }).limit(1)) as any[];
      if (last[0]?.kind === "pause") must(await d().from("item_events").insert({ schedule_item_id: it.id, kind: "resume" }));
    }
    return { ok: true };
  },

  // 아이 행동 기록: 멈춤·재개·화면 떠남·도움 요청·제출 전 검토
  async "item.event"(b) {
    const kind = req(b.kind, "kind");
    if (!CHILD_EVENTS.includes(kind)) throw new HttpError(400, "기록할 수 없는 종류야");
    const it = must(await d().from("schedule_items").select("id,status").eq("id", req(b.id, "id")).single()) as any;
    if (kind === "pause" || kind === "resume") {
      const last = must(await d().from("item_events").select("kind").eq("schedule_item_id", it.id).in("kind", ["pause", "resume"]).order("at", { ascending: false }).limit(1)) as any[];
      if ((last[0]?.kind ?? "resume") === kind) return { ok: true, same: true };
      if (kind === "pause" && it.status !== "in_progress") return { ok: true, skipped: true };
    }
    const data = b.data && typeof b.data === "object" ? JSON.parse(JSON.stringify(b.data).slice(0, 2000)) : null;
    must(await d().from("item_events").insert({ schedule_item_id: it.id, kind, by: "child", data }));
    if (kind !== "self_check") return { ok: true };
    // 제출 전 확인: 한 것을 하나라도 골랐으면 코인. 지난번에 정한 행동을 했다고 하면 실천으로 기록
    const got: [string, number][] = [];
    if ((data?.checks ?? []).length) got.push(["self_check", await awardXp("self_check", it.id)]);
    if (data?.plan_id && typeof data.followed === "boolean") {
      const up = must(await d().from("action_plans").update({ followed: data.followed, followed_item_id: it.id, checked_at: new Date().toISOString() }).eq("id", data.plan_id).is("followed", null).select("id")) as any[];
      if (up.length && data.followed) got.push(["action_followed", await awardXp("action_followed", data.plan_id)]);
    }
    return { ok: true, coins: await coinNote(got) };
  },

  // 5단계: 남은 공부 중 다음에 할 것을 아이가 고른다(순서만 바뀌고 빼기는 못 함)
  async "item.pick_next"(b) {
    const today = seoulToday();
    const it = must(await d().from("schedule_items").select("id,date,kind,status").eq("id", req(b.id, "id")).maybeSingle()) as any;
    if (!it || it.status === "done" || it.date > today || it.date < addDays(today, -14) || !["study", "arith", "wrong_review"].includes(it.kind)) throw new HttpError(400, "이건 고를 수 없어");
    must(await d().from("item_events").insert({ schedule_item_id: it.id, kind: "pick_next", by: "child" }));
    return { ok: true, coins: await coinNote([["pick_next", await awardXp("pick_next", today)]]) };
  },

  // 주말(토·일)에 다음 주 요일별 공부 시작 시각을 아이가 정한다
  async "times.get"() {
    const today = seoulToday();
    const mon = mondayOf(today), next = addDays(mon, 7);
    const rows = must(await d().from("study_times").select("week_start,weekday,start_time").in("week_start", [mon, next])) as any[];
    const pick = (w: string) => Object.fromEntries(rows.filter((r) => r.week_start === w).map((r) => [r.weekday, String(r.start_time).slice(0, 5)]));
    return { this_week: mon, next_week: next, current: pick(mon), next: pick(next), can_edit: [6, 0].includes(weekday(today)) };
  },
  async "times.save"(b) {
    const today = seoulToday();
    if (![6, 0].includes(weekday(today))) throw new HttpError(400, "다음 주 시작 시각은 토요일이나 일요일에 정하자");
    const next = addDays(mondayOf(today), 7);
    const times = req(b.times, "times") as Record<string, string>;
    const rows: any[] = [];
    for (const [k, v] of Object.entries(times)) {
      const wd = Number(k);
      if (!Number.isInteger(wd) || wd < 0 || wd > 6) continue;
      if (!v) { must(await d().from("study_times").delete().eq("week_start", next).eq("weekday", wd)); continue; }
      if (!/^\d{2}:\d{2}$/.test(v) || v < "06:00" || v > "21:00") throw new HttpError(400, "시각은 06:00부터 21:00 사이로 정하자");
      rows.push({ week_start: next, weekday: wd, start_time: v, updated_at: new Date().toISOString() });
    }
    if (rows.length) must(await d().from("study_times").upsert(rows, { onConflict: "week_start,weekday" }));
    await applyStudyTimes(next, addDays(next, 6));
    return { ok: true };
  },

  async "item.complete"(b) {
    const it = must(await d().from("schedule_items").select("id,date,status,kind").eq("id", req(b.id, "id")).single()) as any;
    const got: [string, number][] = [];
    if (it.status !== "done") {
      must(await d().from("schedule_items").update({ status: "done", completed_at: new Date().toISOString() }).eq("id", it.id));
      const ev = must(await d().from("item_events").select("kind").eq("schedule_item_id", it.id).in("kind", ["parent_did", "pause"])) as any[];
      // 부모가 '대신 해 줌'을 누른 과제는 완료 코인 없음
      if (!ev.some((e) => e.kind === "parent_did")) got.push(["study_done", await awardXp("study_done", it.id, it.date)]);
      // 멈췄거나 밀린 과제를 다시 이어서 끝냄
      if (ev.some((e) => e.kind === "pause") || it.date < seoulToday()) got.push(["resumed", await awardXp("resumed", it.id)]);
    }
    return { ok: true, coins: await coinNote(got) };
  },

  // 채점 뒤 돌아보기: 예상과 달랐던 이유 + 다음에 바꿀 행동 하나
  async "plan.save"(b) {
    const it = must(await d().from("schedule_items").select("id,subject").eq("id", req(b.id, "id")).single()) as any;
    const r = (await reviewReady(seoulToday(), it.id))[0] ?? {};
    const cut = (x: unknown) => (x == null || String(x).trim() === "" ? null : String(x).trim().slice(0, 200));
    must(await d().from("action_plans").upsert({ schedule_item_id: it.id, subject: it.subject, why_diff: cut(b.why_diff), next_action: cut(b.next_action), est_correct: r.est_correct ?? null, actual_correct: r.correct ?? null, total: r.total ?? null, est_minutes: r.est_minutes ?? null, actual_minutes: r.minutes ?? null }, { onConflict: "schedule_item_id" }));
    return { ok: true };
  },

  // 맞았지만 보완: 이유를 더 써서 다시 낸다
  async "polish.list"() {
    const ps = must(await d().from("polish_items").select("id,attempt_answer_id,question_id,subject,reasons,status,created_at").in("status", ["open", "submitted"]).order("created_at")) as any[];
    const qs = ps.length ? await withImages(must(await d().from("questions").select(Q_PUBLIC).in("id", ps.map((p) => p.question_id))) as any[]) : [];
    const fbs = ps.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").eq("visible_to_child", true).in("attempt_answer_id", ps.map((p) => p.attempt_answer_id))) as any[] : [];
    return ps.map((p) => ({ ...p, attempt_answer_id: undefined, question: qs.find((q: any) => q.id === p.question_id) ?? null, feedback: fbs.filter((f) => f.attempt_answer_id === p.attempt_answer_id).map((f) => f.body) }));
  },
  // 맞은 답에 온 한마디(서술형 등): 부모가 채점하며 남긴 의견을 시윤이가 볼 수 있게 최근 2주치만
  async "praise.list"() {
    const since = new Date(Date.now() - 14 * 86400000).toISOString();
    const fbs = must(await d().from("feedbacks").select("id,attempt_answer_id,body,created_at").eq("visible_to_child", true).is("wrong_item_id", null).is("seen_at", null).not("attempt_answer_id", "is", null).gte("created_at", since).order("created_at", { ascending: false }).limit(30)) as any[];
    if (!fbs.length) return [];
    const aas = must(await d().from("attempt_answers").select("id,question_id,final_correct").in("id", fbs.map((f) => f.attempt_answer_id)).eq("final_correct", true)) as any[];
    if (!aas.length) return [];
    const pol = must(await d().from("polish_items").select("attempt_answer_id").in("attempt_answer_id", aas.map((x) => x.id))) as any[];
    const polSet = new Set(pol.map((x) => x.attempt_answer_id));
    const okAa = aas.filter((x) => !polSet.has(x.id));
    const qs = okAa.length ? await withImages(must(await d().from("questions").select(Q_PUBLIC).in("id", okAa.map((x) => x.question_id))) as any[]) : [];
    return fbs.flatMap((f) => { const x = okAa.find((y) => y.id === f.attempt_answer_id); return x ? [{ id: f.id, body: f.body, created_at: f.created_at, question: qs.find((q: any) => q.id === x.question_id) ?? null }] : []; });
  },
  // 한마디 확인: 누르면 목록에서 빠짐(맞은 답 한마디만)
  async "praise.seen"(b) {
    must(await d().from("feedbacks").update({ seen_at: new Date().toISOString() }).eq("id", req(b.id, "id")).is("wrong_item_id", null).is("seen_at", null));
    return { ok: true };
  },
  async "polish.submit"(b) {
    const text = String(req(b.text, "text")).trim().slice(0, 2000);
    if (text.length < 2) throw new HttpError(400, "조금만 더 써 줘");
    const up = must(await d().from("polish_items").update({ status: "submitted", child_text: text, submitted_at: new Date().toISOString() }).eq("id", req(b.id, "id")).eq("status", "open").select("id")) as any[];
    if (!up.length) throw new HttpError(409, "이미 낸 거야");
    return { ok: true, coins: await coinNote([["polish_done", await awardXp("polish_done", up[0].id)]]) };
  },

  // 내 기록: 예상 vs 실제, 스스로 시작, 정한 행동 실천(지난주와 비교). 점수·등급 없음, 부모 기록은 보내지 않음
  async mystats() {
    const today = seoulToday();
    const mon = mondayOf(today), prev = addDays(mon, -7);
    const its = must(await d().from("schedule_items").select("id,date,kind,start_time,started_at,self_started,status").gte("date", prev).lte("date", today).in("kind", ["study", "arith"])) as any[];
    const plans = must(await d().from("action_plans").select("subject,why_diff,next_action,est_correct,actual_correct,total,est_minutes,actual_minutes,followed,created_at").order("created_at", { ascending: false }).limit(40)) as any[];
    const wk = (from: string, to: string) => {
      const w = its.filter((i) => i.date >= from && i.date <= to);
      const pl = plans.filter((p) => p.created_at.slice(0, 10) >= from && p.created_at.slice(0, 10) <= to);
      return { started: w.filter((i) => i.started_at).length, self: w.filter((i) => selfStartOk(i)).length, done: w.filter((i) => i.status === "done").length, planned: w.length, followed: plans.filter((p) => p.followed === true && p.created_at.slice(0, 10) >= addDays(from, -7) && p.created_at.slice(0, 10) <= to).length, plans: pl.length };
    };
    const coach = (must(await d().from("app_settings").select("value").eq("key", "coach").maybeSingle()) as any)?.value ?? null;
    return { this_week: wk(mon, today), last_week: wk(prev, addDays(mon, -1)), recent: plans.filter((p) => p.est_correct != null || p.est_minutes != null).slice(0, 10), focus: coach?.focus ?? null };
  },

  async "assignment.get"(b) {
    const a = must(await d().from("assignments").select("id,subject,unit_id,title,mode,stage,instructions,question_ids,material_id,pages,due_date,eval_mode").eq("id", req(b.id, "id")).single()) as any;
    const questions = a.mode === "online" ? await publicQuestions(a.question_ids) : [];
    const material = a.material_id ? must(await d().from("materials").select("title,series,grade,semester").eq("id", a.material_id).single()) : null;
    const contents = a.unit_id ? must(await d().from("contents").select("id,kind,title,body,source_ref,seq").eq("unit_id", a.unit_id).eq("review_status", "approved").in("kind", ["goal", "explain", "summary", "example", "material_ref"]).order("seq")) : [];
    const attempts = must(await d().from("attempts").select("id,status,submitted_at,mode").eq("assignment_id", a.id).eq("kind", "first").order("created_at")) as any[];
    let results: any[] = [];
    if (attempts.length) {
      const last = attempts[attempts.length - 1];
      results = (must(await d().from("attempt_answers").select("question_id,answer,auto_correct,needs_review,final_correct").eq("attempt_id", last.id)) as any[])
        .map((r) => ({ question_id: r.question_id, answer: r.answer, correct: r.final_correct ?? r.auto_correct, pending: r.final_correct === null && r.needs_review }));
    }
    const photos = attempts.length ? await childPhotos(attempts[attempts.length - 1].id) : [];
    // 개념 카드는 문제를 제출한 뒤에만 보여 준다(먼저 풀고 → 카드 → 틀린 문제 다시)
    // 과학(KPSO 대비)도 첫날 개념 확인은 문제 먼저 → 제출 뒤 카드(12/8 지향 결정).
    // 둘째 날 서술형은 첫날 카드를 이미 봤으니 처음부터 보여 준다.
    // 12/12~ 과학은 매일 '개념 확인'과 '서술형'이 따로 나온다: 서술형만 든 과제는 그 단원 개념 확인을 한 번이라도 낸 뒤 카드를 보여 준다
    // (예전 둘째 날 서술형 과제도 같은 규칙: 첫날 개념 확인을 이미 냈으니 그대로 열림)
    const submittedOnce = attempts.some((t) => t.status !== "in_progress");
    const sciEssayOnly = a.subject === "science" && questions.length > 0 && questions.every((q: any) => q.data?.role === "essay");
    let checkDone = false;
    if (sciEssayOnly && !submittedOnce && a.unit_id) {
      const others = must(await d().from("assignments").select("id").eq("unit_id", a.unit_id).neq("id", a.id)) as any[];
      if (others.length) checkDone = (must(await d().from("attempts").select("id").in("assignment_id", others.map((o) => o.id)).eq("kind", "first").neq("status", "in_progress").limit(1)) as any[]).length > 0;
    }
    const concepts = (submittedOnce || checkDone) && a.unit_id ? await conceptCards([a.unit_id]) : [];
    // 과학 둘째 날: 첫날 '질문 먼저'에 쓴 내 생각을 다시 보여 준다
    let opener: any = null;
    if (a.subject === "science" && a.unit_id && !questions.some((q: any) => q.data?.role === "opener")) {
      const oq = must(await d().from("questions").select("id,prompt").eq("unit_id", a.unit_id).eq("review_status", "approved").contains("data", { role: "opener" }).limit(1)) as any[];
      if (oq.length) {
        const oa = must(await d().from("attempt_answers").select("answer,created_at").eq("question_id", oq[0].id).order("created_at", { ascending: false }).limit(1)) as any[];
        if (oa.length && oa[0].answer) opener = { prompt: oq[0].prompt, answer: oa[0].answer };
      }
    }
    return { assignment: { ...a, question_ids: undefined }, material, questions, contents, concepts, attempts, results, photos, opener, sci_essay_only: sciEssayOnly, check_done: checkDone || submittedOnce };
  },

  async "assignment.submit_online"(b) {
    const a = must(await d().from("assignments").select("id,subject,mode,question_ids").eq("id", req(b.assignment_id, "assignment_id")).single()) as any;
    if (a.mode !== "online") throw new HttpError(400, "온라인 과제가 아니야");
    if (a.subject === "math") throw new HttpError(400, "수학은 노트에 푼 풀이를 사진으로 찍어서 내자");
    const answers: { question_id: string; answer: unknown; self_solved?: boolean }[] = req(b.answers, "answers");
    const prior = must(await d().from("attempts").select("id").eq("assignment_id", a.id).eq("kind", "first")) as any[];
    if (prior.length) throw new HttpError(409, "이미 제출한 과제야. 틀린 문제는 오답 노트에서 다시 풀자.");
    const att = must(await d().from("attempts").insert({ assignment_id: a.id, kind: "first", mode: "online", status: "submitted", submitted_at: new Date().toISOString() }).select("id").single()) as any;
    const keys = must(await d().from("question_keys").select("question_id,answer,auto_gradable").in("question_id", a.question_ids)) as any[];
    const qs = must(await d().from("questions").select("id,qtype,subject,data").in("id", a.question_ids)) as any[];
    const out: any[] = [];
    let allAuto = true, correctN = 0;
    for (const qid of a.question_ids) {
      const ans = answers.find((x) => x.question_id === qid);
      const q = qs.find((x) => x.id === qid);
      // '질문 먼저'(과학 단원 첫 질문)는 내 생각을 적는 칸이라 채점하지 않는다
      const g = q.data?.role === "opener" ? { correct: null, needsReview: false } : autoGrade(q.qtype, keys.find((k) => k.question_id === qid) ?? null, ans?.answer ?? null);
      if (g.needsReview) allAuto = false;
      const row = must(await d().from("attempt_answers").insert({
        attempt_id: att.id, question_id: qid, answer: ans?.answer ?? null, auto_correct: g.correct, needs_review: g.needsReview,
        final_correct: g.needsReview ? null : g.correct, graded_by: g.needsReview ? null : "auto", graded_at: g.needsReview ? null : new Date().toISOString(), self_solved: ans?.self_solved ?? null,
      }).select("id").single()) as any;
      if (g.correct === true) correctN++;
      if (g.correct === false) await openWrong(qid, q.subject, row.id, "wrong_confirmed");
      out.push({ question_id: qid, correct: g.correct, pending: g.needsReview });
    }
    if (allAuto) must(await d().from("attempts").update({ status: "graded", graded_at: new Date().toISOString() }).eq("id", att.id));
    if (allAuto) await afterGraded(att.id);
    await awardXp("assignment_submit", att.id);
    if (correctN) await awardXp("correct_first", att.id, seoulToday(), correctN * 2);
    if (out.some((o) => o.correct === false)) await ensureWrongReview();
    const total = qs.filter((q) => q.data?.role !== "opener").length;
    return { attempt_id: att.id, results: out, correct: correctN, total };
  },

  async "assignment.submit_paper"(b) {
    const a = must(await d().from("assignments").select("id,mode").eq("id", req(b.assignment_id, "assignment_id")).single()) as any;
    const photos: string[] = req(b.photos, "photos");
    if (!photos.length || photos.length > 12) throw new HttpError(400, "사진은 1~12장까지 올릴 수 있어");
    const kind = b.wrong_item_id ? "retry" : "first";
    if (kind === "first") {
      // 이미 낸 과제: 채점 전이면 빠뜨린 사진을 같은 제출에 더하고, 채점이 끝났으면 막는다
      const prior = must(await d().from("attempts").select("id,status").eq("assignment_id", a.id).eq("kind", "first").order("created_at", { ascending: false }).limit(1)) as any[];
      if (prior.length && prior[0].status === "graded") throw new HttpError(409, "이미 채점이 끝난 과제야. 틀린 문제는 오답 노트에서 다시 풀자.");
      if (prior.length) { await savePhotos(prior[0].id, photos); return { attempt_id: prior[0].id, added: true }; }
    }
    const att = must(await d().from("attempts").insert({ assignment_id: a.id, wrong_item_id: b.wrong_item_id ?? null, kind, mode: "paper", status: "submitted", submitted_at: new Date().toISOString() }).select("id").single()) as any;
    await savePhotos(att.id, photos);
    await awardXp("assignment_submit", att.id);
    return { attempt_id: att.id };
  },

  // 수학: 문제마다 풀이 사진을 바로 올린다(제출 전에는 in_progress로 모아 둠)
  async "assignment.photo_add"(b) {
    const a = must(await d().from("assignments").select("id,subject,mode,question_ids").eq("id", req(b.assignment_id, "assignment_id")).single()) as any;
    const qid = req(b.question_id, "question_id");
    if (!(a.question_ids ?? []).includes(qid)) throw new HttpError(400, "이 과제의 문제가 아니야");
    const photos: string[] = req(b.photos, "photos");
    if (!photos.length || photos.length > 4) throw new HttpError(400, "사진은 한 번에 1~4장까지 올릴 수 있어");
    const prior = must(await d().from("attempts").select("id,status").eq("assignment_id", a.id).eq("kind", "first").order("created_at", { ascending: false }).limit(1)) as any[];
    if (prior.length && prior[0].status === "graded") throw new HttpError(409, "이미 채점이 끝난 과제야. 틀린 문제는 오답 노트에서 다시 풀자.");
    const attId = prior.length ? prior[0].id : (must(await d().from("attempts").insert({ assignment_id: a.id, kind: "first", mode: "paper", status: "in_progress" }).select("id").single()) as any).id;
    const have = must(await d().from("attempt_photos").select("id").eq("attempt_id", attId).eq("question_id", qid)) as any[];
    if (have.length + photos.length > 6) throw new HttpError(400, "한 문제에 사진은 6장까지야");
    await savePhotos(attId, photos, qid);
    return { photos: await childPhotos(attId) };
  },

  async "assignment.photo_remove"(b) {
    const p = must(await d().from("attempt_photos").select("id,storage_path,attempt_id,attempts(status)").eq("id", req(b.photo_id, "photo_id")).single()) as any;
    if (p.attempts?.status === "graded") throw new HttpError(409, "채점이 끝나서 지울 수 없어");
    await d().storage.from("photos").remove([p.storage_path]);
    must(await d().from("attempt_photos").delete().eq("id", p.id));
    return { photos: await childPhotos(p.attempt_id) };
  },

  async "assignment.photos_submit"(b) {
    const a = must(await d().from("assignments").select("id,question_ids").eq("id", req(b.assignment_id, "assignment_id")).single()) as any;
    const prior = must(await d().from("attempts").select("id,status").eq("assignment_id", a.id).eq("kind", "first").order("created_at", { ascending: false }).limit(1)) as any[];
    if (!prior.length) throw new HttpError(400, "아직 올린 사진이 없어");
    const att = prior[0];
    if (att.status !== "in_progress") return { attempt_id: att.id, already: true };
    const ph = must(await d().from("attempt_photos").select("question_id").eq("attempt_id", att.id)) as any[];
    const missing = (a.question_ids ?? []).filter((q: string) => !ph.some((p) => p.question_id === q));
    if (missing.length) throw new HttpError(400, `사진을 안 올린 문제가 ${missing.length}개 있어`);
    must(await d().from("attempts").update({ status: "submitted", submitted_at: new Date().toISOString() }).eq("id", att.id));
    await awardXp("assignment_submit", att.id);
    return { attempt_id: att.id };
  },

  async "wrong.list"() {
    const items = must(await d().from("wrong_items").select("id,question_id,subject,status,retry_question_id,review_stage,next_review_date,created_at,first_answer_id").not("status", "eq", "retained").order("created_at", { ascending: false }).limit(200)) as any[];
    const today = seoulToday();
    const qids = [...new Set(items.flatMap((w) => [w.question_id, w.retry_question_id].filter(Boolean)))];
    const qs = qids.length ? await withImages(must(await d().from("questions").select(Q_PUBLIC).in("id", qids)) as any[]) : [];
    const ids = items.map((w) => w.id);
    const causes = ids.length ? must(await d().from("error_causes").select("wrong_item_id,cause,memo").eq("by", "child").in("wrong_item_id", ids)) as any[] : [];
    const fbs = ids.length ? must(await d().from("feedbacks").select("wrong_item_id,body,created_at").eq("visible_to_child", true).in("wrong_item_id", ids)) as any[] : [];
    const fids = items.map((w: any) => w.first_answer_id).filter(Boolean);
    const firsts = fids.length ? must(await d().from("attempt_answers").select("id,question_id,answer").in("id", fids)) as any[] : [];
    const cards = await conceptCards([...new Set(qs.map((q: any) => q.unit_id).filter(Boolean))] as string[]);
    // 누적 복습은 내도 상태가 'reviewing' 그대로라서, 부모 채점을 기다리는 답이 있으면 따로 알려 준다(다시 내지 않게)
    const pend = ids.length ? must(await d().from("attempts").select("wrong_item_id").in("wrong_item_id", ids).eq("status", "submitted")) as any[] : [];
    return items
      .filter((w) => w.status !== "resolved" || (w.next_review_date && w.next_review_date <= today))
      .map((w) => ({
        ...w,
        review_pending: w.status === "reviewing" && pend.some((p) => p.wrong_item_id === w.id),
        reviewDue: w.status === "resolved" && w.next_review_date && w.next_review_date <= today,
        question: qs.find((q) => q.id === w.question_id) ?? null,
        retry_question: w.retry_question_id ? qs.find((q) => q.id === w.retry_question_id) ?? null : null,
        my_cause: causes.filter((c) => c.wrong_item_id === w.id).pop() ?? null,
        feedback: fbs.filter((f) => f.wrong_item_id === w.id),
        first_answer: firsts.find((f: any) => f.id === w.first_answer_id)?.answer ?? null,
        concepts: cards.filter((c: any) => c.unit_id === qs.find((q) => q.id === w.question_id)?.unit_id),
      }));
  },

  async "wrong.cause"(b) {
    const cause = req(b.cause, "cause");
    if (!CAUSES.includes(cause)) throw new HttpError(400, "원인 값이 올바르지 않아요");
    const wid = req(b.wrong_id, "wrong_id");
    must(await d().from("error_causes").insert({ wrong_item_id: wid, by: "child", cause, memo: b.memo ?? null }));
    // 틀린 이유를 고르는 것도 인정하는 행동. 부모 판단과 같으면 하나 더
    const got: [string, number][] = [["cause_pick", await awardXp("cause_pick", wid)]];
    const pc = must(await d().from("error_causes").select("cause").eq("wrong_item_id", wid).eq("by", "parent").order("created_at", { ascending: false }).limit(1)) as any[];
    if (pc[0]?.cause === cause) got.push(["cause_match", await awardXp("cause_match", wid)]);
    return { ok: true, coins: await coinNote(got) };
  },

  // 찾아보기 안내: 정답·해설·쪽수는 아이에게 보내지 않는다(부모 결정). 어떤 개념을 찾아볼지만 알려 준다.
  async "wrong.solution"(b) {
    const w = must(await d().from("wrong_items").select("id,question_id").eq("id", req(b.wrong_id, "wrong_id")).single()) as any;
    const q = must(await d().from("questions").select("unit_id,concept_id,material_id,page,subject").eq("id", w.question_id).single()) as any;
    const unit = q.unit_id ? must(await d().from("units").select("title").eq("id", q.unit_id).maybeSingle()) as any : null;
    const concept = q.concept_id ? must(await d().from("concepts").select("name").eq("id", q.concept_id).maybeSingle()) as any : null;
    const rem = must(await d().from("remediations").select("id,question_ids,status").eq("wrong_item_id", w.id).order("created_at", { ascending: false }).limit(1)) as any[];
    const questions = rem[0]?.question_ids?.length ? await publicQuestions(rem[0].question_ids) : [];
    // 정답·해설은 스스로 다시 풀고도 틀린 뒤에만 보여 준다(부모 결정 12/6)
    let explain: any = null;
    const retries = must(await d().from("attempts").select("id").eq("wrong_item_id", w.id).in("kind", ["retry", "review"])) as any[];
    const failed = retries.length ? must(await d().from("attempt_answers").select("id").in("attempt_id", retries.map((r) => r.id)).eq("final_correct", false).limit(1)) as any[] : [];
    if (failed.length) {
      const key = must(await d().from("question_keys").select("answer,explanation").eq("question_id", w.question_id).maybeSingle()) as any;
      const qq = must(await d().from("questions").select("choices").eq("id", w.question_id).single()) as any;
      const a = key?.answer ?? {};
      let ans: string | null = null;
      if (a.accept?.length) ans = String(a.accept[0]);
      else if (a.correct !== undefined) ans = (Array.isArray(a.correct) ? a.correct : [a.correct]).map((i: number) => qq.choices?.[i] ?? String(i)).join(", ");
      else if (a.map) ans = Object.entries(a.map).map(([k, v]) => `${k} → ${v}`).join(" / ");
      else if (a.steps) ans = (a.steps as string[][]).map((x) => x[0]).join(" → ");
      else if (typeof a.example === "string") ans = a.example;
      if (ans || key?.explanation) explain = { answer: ans, explanation: key?.explanation ?? null };
    }
    return { explain, lookup: { concept: concept?.name ?? null, unit: unit?.title ? String(unit.title).replace(/\s*\(.*?\)\s*/g, " ").replace(/^\S+\s+\d+단원\s*/, "").trim() : null }, remediation: rem[0] ? { id: rem[0].id, status: rem[0].status, questions } : null };
  },

  // 재도전(온라인 자동채점 가능하면 즉시, 아니면 부모 채점 대기). 복습 기한이 된 문제도 같은 경로
  async "wrong.retry"(b) {
    const w = must(await d().from("wrong_items").select("*").eq("id", req(b.wrong_id, "wrong_id")).single()) as any;
    const today = seoulToday();
    const reviewDue = w.status === "resolved" && w.next_review_date && w.next_review_date <= today;
    if (!["wrong_confirmed", "retry_waiting", "remedial_needed", "reviewing"].includes(w.status) && !reviewDue) throw new HttpError(409, "지금은 다시 풀 수 없어");
    // 이미 낸 답이 부모 채점을 기다리면 또 만들지 않는다(두 번 누르기·복습 화면에 남아 다시 내기 방지)
    const waiting = must(await d().from("attempts").select("id").eq("wrong_item_id", w.id).eq("status", "submitted").limit(1)) as any[];
    if (waiting.length) return { pending: true, duplicate: true };
    if (reviewDue || w.status === "reviewing") {
      const touched = await reviewTouchedToday();
      if (!touched.includes(w.id) && touched.length >= await reviewDailyMax()) throw new HttpError(409, "오늘 복습은 여기까지야. 나머지는 내일 하자");
    }
    if (reviewDue) await setWrongStatus(w.id, "reviewing", "child", "누적 복습 시작");
    const kind = reviewDue || w.status === "reviewing" ? "review" : w.status === "remedial_needed" ? "remedial" : "retry";
    const qid = b.question_id && w.status === "remedial_needed" ? b.question_id : (w.retry_question_id ?? w.question_id);
    const q = must(await d().from("questions").select("id,qtype,subject,review_status").eq("id", qid).single()) as any;
    assertChildCanSee(q);
    if (q.subject === "math" && !b.photos?.length) throw new HttpError(400, "수학은 노트에 푼 풀이를 사진으로 찍어서 내자");
    if (b.photos?.length || q.qtype === "paper") {
      const att = must(await d().from("attempts").insert({ wrong_item_id: w.id, kind, mode: "paper", status: "submitted", submitted_at: new Date().toISOString() }).select("id").single()) as any;
      if (b.photos?.length) await savePhotos(att.id, b.photos);
      must(await d().from("attempt_answers").insert({ attempt_id: att.id, question_id: qid, answer: b.answer ?? null, needs_review: true }));
      if (kind !== "review") await setWrongStatus(w.id, "retry_submitted", "child", "재도전 제출(부모 채점 대기)");
      await closeWrongReviewIfClear();
      return { pending: true };
    }
    const key = must(await d().from("question_keys").select("answer,auto_gradable").eq("question_id", qid).maybeSingle()) as any;
    const g = autoGrade(q.qtype, key, b.answer);
    const att = must(await d().from("attempts").insert({ wrong_item_id: w.id, kind, mode: "online", status: g.needsReview ? "submitted" : "graded", submitted_at: new Date().toISOString(), graded_at: g.needsReview ? null : new Date().toISOString() }).select("id").single()) as any;
    must(await d().from("attempt_answers").insert({ attempt_id: att.id, question_id: qid, answer: b.answer ?? null, auto_correct: g.correct, needs_review: g.needsReview, final_correct: g.needsReview ? null : g.correct, graded_by: g.needsReview ? null : "auto", graded_at: g.needsReview ? null : new Date().toISOString(), self_solved: b.self_solved ?? null }));
    if (g.needsReview) {
      if (kind !== "review") await setWrongStatus(w.id, "retry_submitted", "child", "재도전 제출(부모 채점 대기)");
      await closeWrongReviewIfClear();
      return { pending: true };
    }
    if (kind === "remedial" && g.correct) {
      // 보충 문제를 맞히면 원래 문제로 다시 도전하게 한다
      await setWrongStatus(w.id, "retry_waiting", "system", "보충 문제 정답 → 원래 문제 재도전");
      const rem = must(await d().from("remediations").select("id").eq("wrong_item_id", w.id).eq("status", "open")) as any[];
      for (const r of rem) must(await d().from("remediations").update({ status: "done", completed_at: new Date().toISOString() }).eq("id", r.id));
      await closeWrongReviewIfClear();
      return { correct: true, next: "retry_original" };
    }
    if (kind === "remedial") return { correct: false };
    await applyRetryResult(w.id, !!g.correct, "system");
    await closeWrongReviewIfClear();
    return { correct: g.correct };
  },

  async "checkin.save"(b) {
    const phase = req(b.phase, "phase");
    if (!["before", "during", "after"].includes(phase)) throw new HttpError(400, "phase 값이 올바르지 않아요");
    const row = must(await d().from("checkins").insert({ phase, schedule_item_id: b.schedule_item_id ?? null, subject: b.subject ?? null, unit_id: b.unit_id ?? null, answers: req(b.answers, "answers") }).select("id").single()) as any;
    // 시작 전 예상(맞힐 개수·걸릴 시간)은 일정에도 적어 실제 결과와 비교한다
    if (phase === "before" && b.schedule_item_id) {
      const a = b.answers ?? {};
      const est: Record<string, number> = {};
      if (a.b_pred !== undefined && !isNaN(Number(a.b_pred))) est.est_correct = Number(a.b_pred);
      const m = /(\d+)/.exec(String(a.b_time ?? ""));
      if (m) est.est_minutes = Number(m[1]);
      if (Object.keys(est).length) must(await d().from("schedule_items").update(est).eq("id", b.schedule_item_id));
    }
    await awardXp("checkin", row.id);
    return { id: row.id };
  },

  async prompts(b) {
    let q = d().from("reflection_prompts").select("code,phase,text,kind,options,subjects,seq").eq("active", true).order("seq");
    if (b.phase) q = q.eq("phase", b.phase);
    return must(await q);
  },

  async "reflection.get"(b) {
    const period = req(b.period, "period");
    const start = b.period_start ?? (period === "weekly" ? mondayOf(seoulToday()) : seoulToday().slice(0, 8) + "01");
    const row = must(await d().from("reflections").select("id,period,period_start,answers,updated_at").eq("period", period).eq("period_start", start).maybeSingle());
    // 지난 주 성찰(비교용)
    const prevStart = period === "weekly" ? addDays(start, -7) : null;
    const prev = prevStart ? must(await d().from("reflections").select("answers").eq("period", period).eq("period_start", prevStart).maybeSingle()) : null;
    // 부모가 승인한 이번 주 코치 질문(주간 보고서에서 만든 것)
    const coach = period === "weekly" ? (must(await d().from("app_settings").select("value").eq("key", "coach").maybeSingle()) as any)?.value ?? null : null;
    return { period, period_start: start, reflection: row, previous: prev, coach: coach ? { questions: coach.questions ?? [], focus: coach.focus ?? null } : null };
  },

  async "reflection.save"(b) {
    const period = req(b.period, "period");
    if (!["weekly", "monthly"].includes(period)) throw new HttpError(400, "period 값이 올바르지 않아요");
    const start = req(b.period_start, "period_start");
    const row = must(await d().from("reflections").upsert({ period, period_start: start, answers: req(b.answers, "answers") }, { onConflict: "period,period_start" }).select("id").single()) as any;
    await awardXp(period === "weekly" ? "reflection_weekly" : "reflection_monthly", `${period}:${start}`);
    return { id: row.id };
  },

  async "mood.save"(b) {
    const moment = req(b.moment, "moment");
    must(await d().from("mood_logs").insert({ date: seoulToday(), moment, mood: b.mood ?? null, energy: b.energy ?? null, note: b.note ?? null }));
    return { ok: true };
  },

  async "arith.start"() {
    const today = seoulToday();
    const cur = must(await d().from("arith_sessions").select("id,level,problems,answers,total,correct,completed").eq("date", today).eq("completed", false).order("created_at", { ascending: false }).limit(1)) as any[];
    if (cur.length) {
      const s = cur[0];
      return { id: s.id, level: s.level, total: s.total, problems: s.problems.map((p: any) => p.q), answers: s.answers.map((a: any) => ({ i: a.i, correct: a.correct })) };
    }
    const set = must(await d().from("subject_settings").select("config").eq("subject", "arith").maybeSingle()) as any;
    const level = Math.min(6, Math.max(1, Number(set?.config?.level ?? 6)));
    const n = Math.min(40, Math.max(5, Number(set?.config?.count ?? 20)));
    const problems = makeSet(level, n);
    const s = must(await d().from("arith_sessions").insert({ date: today, level, problems, total: problems.length }).select("id").single()) as any;
    return { id: s.id, level, total: problems.length, problems: problems.map((p) => p.q), answers: [] };
  },

  async "arith.answer"(b) {
    const s = must(await d().from("arith_sessions").select("*").eq("id", req(b.session_id, "session_id")).single()) as any;
    if (s.completed) throw new HttpError(409, "이미 끝난 연습이야");
    const i = Number(req(b.index, "index"));
    const p = s.problems[i];
    if (!p) throw new HttpError(400, "문제 번호가 올바르지 않아요");
    const val = Number(String(b.answer ?? "").replace(/[−–]/g, "-").replace(/\s/g, ""));
    const correct = !isNaN(val) && String(b.answer ?? "").trim() !== "" && val === p.a;
    const answers = [...s.answers];
    const tries = answers.filter((a: any) => a.i === i).length;
    if (answers.some((a: any) => a.i === i && a.correct)) return { correct: true, already: true };
    answers.push({ i, v: b.answer, correct, t: tries + 1 });
    const correctSet = new Set(answers.filter((a: any) => a.correct).map((a: any) => a.i));
    const firstTry = answers.filter((a: any) => a.correct && a.t === 1).length;
    must(await d().from("arith_sessions").update({ answers, correct: correctSet.size, first_try_correct: firstTry }).eq("id", s.id));
    return { correct, tries: tries + 1 };
  },

  async "arith.finish"(b) {
    const s = must(await d().from("arith_sessions").select("*").eq("id", req(b.session_id, "session_id")).single()) as any;
    if (!s.completed) {
      must(await d().from("arith_sessions").update({ completed: true, seconds: b.seconds ?? null }).eq("id", s.id));
      await awardXp("arith_done", s.id, s.date);
    }
    return { total: s.total, correct: s.correct, first_try_correct: s.first_try_correct, level: s.level };
  },

  async xp() {
    const total = await xpTotal();
    const recent = must(await d().from("xp_events").select("date,code,xp").order("created_at", { ascending: false }).limit(30));
    const rules = must(await d().from("xp_rules").select("code,label"));
    // 받은 코인을 하나씩 나열하지 않고 날짜·종류별로 묶어서 보낸다(최근 14일)
    const today = seoulToday();
    const ev = must(await d().from("xp_events").select("date,code,xp").gte("date", addDays(today, -13))) as any[];
    const byDate = new Map<string, Map<string, { n: number; xp: number }>>();
    for (const e of ev) {
      const m = byDate.get(e.date) ?? new Map();
      const c = m.get(e.code) ?? { n: 0, xp: 0 };
      c.n += 1; c.xp += e.xp; m.set(e.code, c); byDate.set(e.date, m);
    }
    const days = [...byDate.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([date, m]) => {
      const items = [...m.entries()].map(([code, c]) => ({ code, ...c })).sort((a, b) => b.xp - a.xp);
      return { date, total: items.reduce((s, i) => s + i.xp, 0), items };
    });
    return { ...total, recent, rules, today, days };
  },

  async rewards() {
    const list = must(await d().from("rewards").select("id,name,cost,note").eq("active", true).order("cost"));
    const claims = must(await d().from("reward_claims").select("id,reward_id,cost,status,created_at").order("created_at", { ascending: false }).limit(20));
    // 시윤이가 제안한 보상(부모 메모는 승인·보류 뒤 보여 줌)
    const suggestions = must(await d().from("reward_suggestions").select("id,name,reason,wish_cost,status,parent_note,created_at").order("created_at", { ascending: false }).limit(20));
    return { rewards: list, claims, suggestions, xp: await xpTotal() };
  },

  async "reward.suggest"(b) {
    const name = String(req(b.name, "name")).trim().slice(0, 100);
    if (!name) throw new HttpError(400, "어떤 보상인지 적어 줘");
    const pending = must(await d().from("reward_suggestions").select("id").eq("status", "pending")) as any[];
    if (pending.length >= 5) throw new HttpError(409, "부모님이 확인 중인 제안이 5개 있어. 답을 받은 뒤에 또 제안하자");
    const wish = b.wish_cost === undefined || b.wish_cost === null || b.wish_cost === "" ? null : Math.max(0, Math.min(100000, Math.round(Number(b.wish_cost)) || 0));
    must(await d().from("reward_suggestions").insert({ name, reason: b.reason ? String(b.reason).slice(0, 300) : null, wish_cost: wish }));
    return { ok: true };
  },

  async "reward.claim"(b) {
    const r = must(await d().from("rewards").select("id,cost,active").eq("id", req(b.reward_id, "reward_id")).single()) as any;
    if (!r.active) throw new HttpError(400, "지금은 받을 수 없는 보상이야");
    const t = await xpTotal();
    if (t.balance < r.cost) throw new HttpError(400, "코인이 아직 모자라");
    must(await d().from("reward_claims").insert({ reward_id: r.id, cost: r.cost }));
    return { ok: true };
  },

  async "question.flag"(b) {
    const qid = req(b.question_id, "question_id");
    const note = String(b.note ?? "아이가 이상하다고 표시").slice(0, 500);
    must(await d().from("questions").update({ flagged: true, flag_note: note }).eq("id", qid));
    // 같은 문제에 열린 표시가 없을 때만 새로 남기고, AI 답장 요청을 쌓는다(부모 확인 뒤 아이에게 보임)
    const open = must(await d().from("question_flags").select("id").eq("question_id", qid).eq("status", "open").limit(1)) as any[];
    if (!open.length) {
      const f = must(await d().from("question_flags").insert({ question_id: qid, note }).select("id").single()) as any;
      const on = must(await d().from("ai_features").select("enabled").eq("code", "flag_reply").maybeSingle()) as any;
      if (on?.enabled) must(await d().from("ai_requests").insert({ feature: "flag_reply", target: { flag_id: f.id } }));
    }
    return { ok: true };
  },
  async "flag.seen"(b) {
    must(await d().from("question_flags").update({ seen_at: new Date().toISOString() }).eq("id", req(b.id, "id")).eq("status", "answered"));
    return { ok: true };
  },
};

// 사진: data URL(base64) → 비공개 버킷 photos/attempts/<id>/<n>.jpg
export async function savePhotos(attemptId: string, photos: string[], questionId: string | null = null) {
  let n = 0;
  for (const p of photos) {
    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(p);
    if (!m) throw new HttpError(400, "사진 형식이 올바르지 않아요");
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > 6_000_000) throw new HttpError(400, "사진이 너무 커");
    const path = `attempts/${attemptId}/${Date.now()}-${++n}.${m[2] === "jpeg" ? "jpg" : m[2]}`;
    const up = await d().storage.from("photos").upload(path, bytes, { contentType: m[1], upsert: true });
    if (up.error) throw new HttpError(500, up.error.message);
    must(await d().from("attempt_photos").insert({ attempt_id: attemptId, storage_path: path, question_id: questionId }));
  }
}

// 승인된 개념 카드(제출 뒤·오답에서만 부른다)
async function conceptCards(unitIds: string[]) {
  if (!unitIds.length) return [];
  return must(await d().from("contents").select("id,unit_id,title,body").eq("kind", "concept").eq("review_status", "approved").in("unit_id", unitIds).order("seq")) as any[];
}

async function childPhotos(attemptId: string) {
  const ph = must(await d().from("attempt_photos").select("id,question_id,storage_path").eq("attempt_id", attemptId).order("created_at")) as any[];
  const out = [];
  for (const p of ph) {
    const s = await d().storage.from("photos").createSignedUrl(p.storage_path, 3600);
    out.push({ id: p.id, question_id: p.question_id, url: s.data?.signedUrl ?? null });
  }
  return out;
}

export { WRONG_OPEN };

// 채점이 끝났지만 아직 돌아보지 않은 공부: 예상(맞힐 개수·시간)과 실제를 나란히
async function reviewReady(today: string, onlyId?: string) {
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
async function weeklyCoins(today: string) {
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
async function flagReplies() {
  const fs = must(await d().from("question_flags").select("id,question_id,reply,replied_at").eq("status", "answered").is("seen_at", null).order("replied_at", { ascending: false }).limit(5)) as any[];
  if (!fs.length) return [];
  const qs = must(await d().from("questions").select("id,prompt,subject").in("id", fs.map((f) => f.question_id))) as any[];
  return fs.map((f) => ({ id: f.id, reply: f.reply, subject: qs.find((q) => q.id === f.question_id)?.subject ?? null, prompt: qs.find((q) => q.id === f.question_id)?.prompt ?? null }));
}

// 새 단원 첫날인데 같은 과목의 보완·안 끝난 오답이 남아 있으면 그것부터 하자고 알려 준다
async function firstUp(items: any[]) {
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
