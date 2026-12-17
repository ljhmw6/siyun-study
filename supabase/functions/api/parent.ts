// 부모 화면용 API. 모든 데이터 접근 가능(정답, 메모, 관찰 기록 포함)
import { addDays, CAUSES, db, HttpError, mondayOf, must, PARENT_EVENTS, req, seoulToday, sha256 } from "./shared.ts";
import { activeMinutes, afterGraded, applyRetryResult, awardXp, kstDate, markResolved, selfStartOk, startDelay, withImages, openWrong, setWrongStatus, createRemediation, ensureWrongReview } from "./domain.ts";
import { applyProposal, evaluateProgress, generateSchedule, mathMasteryCheck } from "./progress.ts";
import { ARITH_LEVELS } from "./arith.ts";
import { isLesson, kvocabStat, lessonResults } from "./lessons.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();

// 부모가 직접 편집할 수 있는 설정·콘텐츠 테이블
const EDITABLE: Record<string, string> = {
  routines: "id", english_activities: "id", subject_settings: "subject", rewards: "id", xp_rules: "code",
  reflection_prompts: "code", materials: "id", units: "id", concepts: "id", contents: "id", questions: "id",
  question_keys: "question_id", progress_plans: "id", assignments: "id", schedule_items: "id", app_settings: "key",
  ai_features: "code", unit_progress: "id", material_analyses: "id",
};
function table(name: string) {
  if (!EDITABLE[name]) throw new HttpError(400, `편집할 수 없는 표예요: ${name}`);
  return name;
}

async function photosFor(attemptIds: string[]) {
  if (!attemptIds.length) return [];
  const ph = must(await d().from("attempt_photos").select("attempt_id,storage_path,question_id").in("attempt_id", attemptIds).order("created_at")) as any[];
  const out = [];
  for (const p of ph) {
    const s = await d().storage.from("photos").createSignedUrl(p.storage_path, 600);
    out.push({ attempt_id: p.attempt_id, question_id: p.question_id, path: p.storage_path, url: s.data?.signedUrl ?? null });
  }
  return out;
}

function rate(n: number, total: number) { return total ? Math.round((n / total) * 100) : null; }

export const parent: Record<string, H> = {
  async dashboard() {
    const today = seoulToday();
    // 진도 점검은 하루 한 번 자동으로(부모 화면을 열 때)
    const evd = must(await d().from("app_settings").select("value").eq("key", "progress_eval_date").maybeSingle()) as any;
    if (evd?.value !== today) {
      // 화면이 거의 동시에 두 번 열려도 하루 점검은 한 번만: 날짜를 먼저 바꾼 쪽만 점검한다
      const won = evd
        ? must(await d().from("app_settings").update({ value: today, updated_at: new Date().toISOString() }).eq("key", "progress_eval_date").eq("value", JSON.stringify(evd.value)).select("key")) as any[]
        : (await d().from("app_settings").insert({ key: "progress_eval_date", value: today }).select("key")).data ?? [];
      if (won.length) { try { await evaluateProgress(); } catch (e) { console.error("evaluateProgress", e); } }
    }
    try { await mathMasteryCheck(); } catch (e) { console.error("mathMasteryCheck", e); }
    // 12/18 속도 개선: 밀린 일정·보상 제안·코인도 같이 조회
    const [grading, proposals, flagged, wrong, claims, items, mood, aiReq, late0, sugg0, ev0, goal0] = await Promise.all([
      d().from("attempts").select("id", { count: "exact", head: true }).eq("status", "submitted"),
      d().from("progress_proposals").select("*").eq("status", "pending").order("created_at"),
      d().from("question_flags").select("id,question_id,note,status,created_at,questions(id,subject,prompt,qtype,choices,data,question_keys(answer,explanation))").eq("status", "open").order("created_at").limit(20),
      d().from("wrong_items").select("status"),
      d().from("reward_claims").select("id,reward_id,cost,created_at").eq("status", "pending"),
      d().from("schedule_items").select("id,date,kind,subject,title,detail,status,started_at,completed_at,start_time,minutes,self_started,est_minutes,est_correct").eq("date", today).order("seq"),
      d().from("mood_logs").select("date,moment,mood,energy,note").gte("date", addDays(today, -6)).order("created_at"),
      d().from("ai_requests").select("id,feature,status,created_at").in("status", ["pending"]),
      d().from("schedule_items").select("id,date,subject,kind,title,status,started_at,completed_at,self_started").eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", today).gte("date", addDays(today, -14)).order("date").order("seq"),
      d().from("reward_suggestions").select("*").eq("status", "pending").order("created_at"),
      d().from("xp_events").select("xp"),
      d().from("app_settings").select("value").eq("key", "xp_goal").maybeSingle(),
    ]);
    const late = must(late0 as any) as any[];
    const sugg = must(sugg0 as any) as any[];
    const ev = must(ev0 as any) as any[];
    const goal = (must(goal0 as any) as any)?.value ?? null;
    const coins = { earned: ev.reduce((s, r) => s + r.xp, 0), goal };
    const wc: Record<string, number> = {};
    for (const w of (wrong.data ?? []) as any[]) wc[w.status] = (wc[w.status] ?? 0) + 1;
    // 오늘·밀린 일정의 행동 기록(멈춤·도움 요청·부모 개입)
    const allIds = [...((items.data ?? []) as any[]).map((i) => i.id), ...late.map((i) => i.id)];
    const evs = allIds.length ? must(await d().from("item_events").select("schedule_item_id,kind,by,data,at").in("schedule_item_id", allIds).order("at")) as any[] : [];
    const withEv = (i: any) => {
      const e = evs.filter((x) => x.schedule_item_id === i.id);
      const cnt: Record<string, number> = {};
      for (const x of e) cnt[x.kind] = (cnt[x.kind] ?? 0) + 1;
      const lastH = [...e].reverse().find((x) => x.kind === "help" || x.kind === "parent_help");
      return { ...i, ev: cnt, help: lastH?.kind === "help" ? { at: lastH.at, where: lastH.data?.where ?? null } : null };
    };
    // 이상한 문제: AI 답장 제안(반려 제외)을 붙여 부모가 고쳐 보내게 한다
    const flagRows = (flagged.data ?? []) as any[];
    const fOut = flagRows.length ? must(await d().from("ai_outputs").select("target,output,edited_output,status").eq("feature", "flag_reply").neq("status", "rejected").order("created_at", { ascending: false })) as any[] : [];
    const fReq = flagRows.length ? must(await d().from("ai_requests").select("target").eq("feature", "flag_reply").eq("status", "pending")) as any[] : [];
    const flaggedOut = flagRows.map((f) => { const o = fOut.find((x) => x.target?.flag_id === f.id); const out = o ? (o.edited_output ?? o.output) : null; return { ...f, ai: out ? { summary: out.summary ?? null, feedback: out.feedback ?? null, fix: out.fix ?? null } : null, ai_pending: fReq.some((r) => r.target?.flag_id === f.id) }; });
    return { today, gradingQueue: grading.count ?? 0, proposals: proposals.data, flagged: flaggedOut, wrongByStatus: wc, rewardClaims: claims.data, items: ((items.data ?? []) as any[]).map(withEv), mood: mood.data, aiRequests: aiReq.data ?? [], rewardSuggestions: sugg, coins, late: late.map(withEv) };
  },

  // ---------- 공통 편집 ----------
  async "crud.list"(b) {
    const t = table(req(b.table, "table"));
    let q: any = d().from(t).select(b.select ?? "*");
    for (const [k, v] of Object.entries(b.eq ?? {})) q = q.eq(k, v);
    if (b.order) q = q.order(b.order, { ascending: b.asc !== false });
    q = q.limit(Math.min(Number(b.limit ?? 500), 2000));
    return must(await q);
  },
  async "crud.save"(b) {
    const t = table(req(b.table, "table"));
    const rows = Array.isArray(b.rows) ? b.rows : [req(b.row, "row")];
    return must(await d().from(t).upsert(rows, { onConflict: EDITABLE[t] }).select("*"));
  },
  async "crud.delete"(b) {
    const t = table(req(b.table, "table"));
    must(await d().from(t).delete().eq(EDITABLE[t], req(b.id, "id")));
    return { ok: true };
  },

  // 문제 + 정답을 한 번에
  async "question.save"(b) {
    const q = req(b.question, "question");
    const row = must(await d().from("questions").upsert(q).select("*").single()) as any;
    if (b.key) must(await d().from("question_keys").upsert({ ...b.key, question_id: row.id, updated_at: now() }));
    return row;
  },
  async "question.get"(b) {
    const q = must(await d().from("questions").select("*").eq("id", req(b.id, "id")).single());
    const key = must(await d().from("question_keys").select("*").eq("question_id", b.id).maybeSingle());
    return { question: q, key };
  },
  async "questions.review"(b) {
    // 검토 대기 목록 또는 승인/반려
    if (b.ids && b.status) {
      must(await d().from("questions").update({ review_status: b.status }).in("id", b.ids));
      return { ok: true };
    }
    let q = d().from("questions").select("*, question_keys(*)").eq("review_status", b.review_status ?? "draft").order("created_at").limit(200);
    if (b.subject) q = q.eq("subject", b.subject);
    return must(await q);
  },

  // ---------- 확인(루틴·영어) ----------
  async "day.view"(b) {
    const date = b.date ?? seoulToday();
    const [r, rl, e, el, it, ef, dn] = await Promise.all([
      d().from("routines").select("*").eq("active", true).order("seq"),
      d().from("routine_logs").select("*").eq("date", date),
      d().from("english_activities").select("*").eq("active", true).order("seq"),
      d().from("english_logs").select("*").eq("date", date),
      d().from("schedule_items").select("*").eq("date", date).order("seq"),
      d().from("ef_observations").select("*").eq("date", date).order("created_at"),
      d().from("daily_notes").select("*").eq("date", date).maybeSingle(),
    ]);
    return { date, routines: r.data, routineLogs: rl.data, english: e.data, englishLogs: el.data, items: it.data, ef: ef.data, note: dn.data ?? null };
  },
  // 부모의 하루 행동 기록(아이 화면에는 보내지 않음)
  async "day.note.save"(b) {
    const cut = (x: unknown, n: number) => (x == null || String(x).trim() === "" ? null : String(x).slice(0, n));
    const tags = Array.isArray(b.tags) ? b.tags.map((t: unknown) => String(t).slice(0, 40)).slice(0, 30) : [];
    return must(await d().from("daily_notes").upsert({ date: req(b.date, "date"), tags, good: cut(b.good, 2000), hard: cut(b.hard, 2000), note: cut(b.note, 4000), updated_at: now() }).select("*").single());
  },
  // 루틴 확인: 말하기 전에 했음(self) / 말하고 했음(told) / 취소(null)
  async "routine.confirm"(b) {
    const kind = b.kind === "self" || b.kind === "told" ? b.kind : null;
    const row: Record<string, unknown> = { routine_id: req(b.routine_id, "routine_id"), date: b.date ?? seoulToday() };
    if (b.kind !== undefined) Object.assign(row, { parent_confirmed: !!kind, confirm_kind: kind, ...(kind ? { done: true } : {}) });
    else Object.assign(row, { parent_confirmed: !!b.confirmed, ...(b.done !== undefined ? { done: !!b.done } : {}) });
    must(await d().from("routine_logs").upsert(row, { onConflict: "routine_id,date" }));
    return { ok: true };
  },
  async "english.confirm"(b) {
    must(await d().from("english_logs").upsert({ activity_id: req(b.activity_id, "activity_id"), date: b.date ?? seoulToday(), parent_confirmed: !!b.confirmed, ...(b.done !== undefined ? { done: !!b.done } : {}), ...(b.minutes !== undefined ? { minutes: b.minutes } : {}) }, { onConflict: "activity_id,date" }));
    return { ok: true };
  },

  // ---------- 일정·진도 ----------
  async "schedule.generate"(b) {
    const from = b.from ?? seoulToday();
    return await generateSchedule(from, b.to ?? addDays(from, 6));
  },
  async "schedule.range"(b) {
    return must(await d().from("schedule_items").select("*").gte("date", req(b.from, "from")).lte("date", req(b.to, "to")).order("date").order("seq"));
  },
  async "progress.evaluate"() { return await evaluateProgress(); },
  async "progress.proposals"(b) {
    return must(await d().from("progress_proposals").select("*").eq("status", b.status ?? "pending").order("created_at", { ascending: false }).limit(100));
  },
  async "progress.decide"(b) {
    return await applyProposal(req(b.id, "id"), req(b.action, "action"), b.params, b.note);
  },
  async "progress.overview"() {
    const subjects = must(await d().from("subjects").select("*").order("seq")) as any[];
    const plans = must(await d().from("progress_plans").select("*").order("subject").order("seq")) as any[];
    const units = must(await d().from("units").select("id,subject,title,code,grade,semester,seq,page_from,page_to,is_enrichment,status").order("subject").order("grade").order("semester").order("seq")) as any[];
    const prog = must(await d().from("unit_progress").select("*")) as any[];
    return { subjects, plans, units, progress: prog };
  },
  // 부모 개입 기록: 시작하라고 말함 / 설명·도움을 줌 / 대신 해 줌 (누를 때마다 1회)
  async "item.intervene"(b) {
    const kind = req(b.kind, "kind");
    if (!PARENT_EVENTS.includes(kind)) throw new HttpError(400, "기록할 수 없는 종류예요");
    const it = must(await d().from("schedule_items").select("id").eq("id", req(b.id, "id")).single()) as any;
    must(await d().from("item_events").insert({ schedule_item_id: it.id, kind, by: "parent", data: b.note ? { note: String(b.note).slice(0, 300) } : null }));
    return { ok: true };
  },
  async "item.events"(b) {
    return must(await d().from("item_events").select("*").eq("schedule_item_id", req(b.id, "id")).order("at"));
  },
  async "unit.mark"(b) {
    must(await d().from("unit_progress").upsert({ unit_id: req(b.unit_id, "unit_id"), stage: b.stage ?? "unit", status: req(b.status, "status"), done_at: b.status === "done" ? now() : null, updated_at: now() }, { onConflict: "unit_id,stage" }));
    return { ok: true };
  },

  // ---------- 채점 ----------
  async "grading.queue"() {
    const atts = must(await d().from("attempts").select("*").eq("status", "submitted").order("submitted_at")) as any[];
    const ids = atts.map((a) => a.id);
    const answers = ids.length ? must(await d().from("attempt_answers").select("*").in("attempt_id", ids)) as any[] : [];
    const qids = [...new Set(answers.map((a) => a.question_id))];
    const qs = qids.length ? await withImages(must(await d().from("questions").select("*, question_keys(*)").in("id", qids)) as any[]) : [];
    const asg = [...new Set(atts.map((a) => a.assignment_id).filter(Boolean))];
    const assignments = asg.length ? must(await d().from("assignments").select("*").in("id", asg)) as any[] : [];
    // 종이 과제는 배정된 핵심 문제 목록을 함께 보내 부모가 틀린 번호를 눌러 고를 수 있게 한다
    const aqIds = [...new Set(assignments.flatMap((x) => x.question_ids ?? []))];
    const aqs = aqIds.length ? await withImages(must(await d().from("questions").select("id,page,number,stage,qtype,prompt,choices,data,question_keys(answer,explanation,rubric)").in("id", aqIds)) as any[]) : [];
    for (const x of assignments) x.questions = (x.question_ids ?? []).map((id: string) => aqs.find((q) => q.id === id)).filter(Boolean);
    const aiOut = ids.length ? must(await d().from("ai_outputs").select("*").in("feature", ["photo_assist", "essay_assist"]).order("created_at", { ascending: false }).limit(200)) as any[] : [];
    return {
      attempts: atts.map((a) => ({
        ...a, assignment: assignments.find((x) => x.id === a.assignment_id) ?? null,
        answers: answers.filter((x) => x.attempt_id === a.id).map((x) => ({ ...x, question: qs.find((q) => q.id === x.question_id) ?? null })),
        ai: aiOut.filter((o) => o.target?.attempt_id === a.id),
      })),
      photos: await photosFor(ids),
    };
  },

  // 문항 하나 채점(온라인 서술형, 재도전 등)
  async "grading.answer"(b) {
    const aa = must(await d().from("attempt_answers").select("*, attempts(*)").eq("id", req(b.attempt_answer_id, "attempt_answer_id")).single()) as any;
    // 맞았지만 보완: 정답으로 세되 보완할 이유를 남긴다
    const more: string[] | null = Array.isArray(b.more_reasons) ? b.more_reasons.map((x: unknown) => String(x).slice(0, 40)).slice(0, 6) : null;
    const correct = !!b.correct || !!more;
    must(await d().from("attempt_answers").update({ final_correct: correct, graded_by: "parent", graded_at: now(), needs_review: false, needs_more: !!more, more_reasons: more }).eq("id", aa.id));
    if (more) {
      const q0 = must(await d().from("questions").select("subject").eq("id", aa.question_id).single()) as any;
      must(await d().from("polish_items").upsert({ attempt_answer_id: aa.id, question_id: aa.question_id, subject: q0.subject, reasons: more }, { onConflict: "attempt_answer_id" }));
    }
    if (aa.attempts.kind === "first" && correct) await awardXp("correct_first", aa.id, seoulToday(), more ? 1 : 2);
    if (b.note) must(await d().from("grading_notes").insert({ attempt_id: aa.attempt_id, attempt_answer_id: aa.id, note: b.note }));
    const att = aa.attempts;
    let wrongId: string | null = att.wrong_item_id;
    if (att.kind === "first") {
      if (!correct) {
        const q = must(await d().from("questions").select("subject").eq("id", aa.question_id).single()) as any;
        wrongId = await openWrong(aa.question_id, q.subject, aa.id, "wrong_confirmed");
      }
    } else if (wrongId) {
      if (att.kind === "remedial") {
        if (correct) await setWrongStatus(wrongId, "retry_waiting", "parent", "보충 문제 정답 → 원래 문제 재도전");
      } else {
        await applyRetryResult(wrongId, correct, "parent");
      }
    }
    if (b.feedback) must(await d().from("feedbacks").insert({ attempt_answer_id: aa.id, wrong_item_id: wrongId, body: b.feedback, visible_to_child: b.feedback_visible !== false }));
    const left = must(await d().from("attempt_answers").select("id").eq("attempt_id", aa.attempt_id).is("final_correct", null)) as any[];
    if (!left.length) {
      must(await d().from("attempts").update({ status: "graded", graded_at: now() }).eq("id", aa.attempt_id));
      await afterGraded(aa.attempt_id);
    }
    if (!correct && wrongId) await ensureWrongReview();
    return { ok: true, wrong_item_id: wrongId };
  },

  // 종이 문제 첫 제출 채점: 틀린 번호만 입력하면 교재 문제로 등록하고 오답을 연다
  async "grading.paper"(b) {
    const att = must(await d().from("attempts").select("*").eq("id", req(b.attempt_id, "attempt_id")).single()) as any;
    if (att.status === "graded") throw new HttpError(409, "이미 채점한 제출이에요");
    const a = att.assignment_id ? must(await d().from("assignments").select("*").eq("id", att.assignment_id).single()) as any : null;
    const wrong: { question_id?: string; page?: number; number?: string; note?: string }[] = b.wrong ?? [];
    const created: string[] = [];
    for (const w of wrong) {
      let q: any = null;
      if (w.question_id) q = must(await d().from("questions").select("id").eq("id", w.question_id).maybeSingle());
      else {
        if (!w.number) continue;
        let f = d().from("questions").select("id").eq("number", String(w.number));
        f = a?.material_id ? f.eq("material_id", a.material_id) : f.is("material_id", null);
        f = w.page ? f.eq("page", w.page) : f.is("page", null);
        q = must(await f.limit(1).maybeSingle());
      }
      if (!q) {
        q = must(await d().from("questions").insert({ subject: a?.subject ?? req(b.subject, "subject"), unit_id: a?.unit_id ?? null, stage: a?.stage ?? "basic", qtype: "paper", prompt: `${w.page ? `p.${w.page} ` : ""}${w.number ?? "?"}번`, origin: "textbook", material_id: a?.material_id ?? null, page: w.page ?? null, number: String(w.number), review_status: "approved" }).select("id").single());
        must(await d().from("question_keys").insert({ question_id: q.id, auto_gradable: false }));
      }
      const aa = must(await d().from("attempt_answers").insert({ attempt_id: att.id, question_id: q.id, final_correct: false, graded_by: "parent", graded_at: now() }).select("id").single()) as any;
      const wid = await openWrong(q.id, a?.subject ?? b.subject, aa.id, "wrong_confirmed");
      if (w.note) must(await d().from("grading_notes").insert({ attempt_id: att.id, attempt_answer_id: aa.id, note: w.note }));
      created.push(wid);
    }
    // 과제에 들어 있던 나머지 문제는 정답으로 기록(정답률·진도 판단에 쓰임)
    let okFbCount = 0;
    if (a?.question_ids?.length && att.kind === "first") {
      const wrongQ = new Set((must(await d().from("attempt_answers").select("question_id").eq("attempt_id", att.id).eq("final_correct", false)) as any[]).map((x) => x.question_id));
      // 맞았지만 보완으로 고른 문제: 정답으로 세되 보완 목록에 넣고, 처음 정답 코인은 반(1)
      const moreList: { question_id: string; reasons: string[] }[] = Array.isArray(b.more) ? b.more : [];
      const moreOf = (qid: string) => moreList.find((m) => m.question_id === qid);
      const okRows = (a.question_ids as string[]).filter((qid) => !wrongQ.has(qid)).map((qid) => ({ attempt_id: att.id, question_id: qid, final_correct: true, graded_by: "parent", graded_at: now(), needs_more: !!moreOf(qid), more_reasons: moreOf(qid)?.reasons?.map((x) => String(x).slice(0, 40)) ?? null }));
      if (okRows.length) {
        const ins = must(await d().from("attempt_answers").insert(okRows).select("id,question_id,needs_more,more_reasons")) as any[];
        for (const r of ins.filter((x) => x.needs_more)) must(await d().from("polish_items").upsert({ attempt_answer_id: r.id, question_id: r.question_id, subject: a.subject, reasons: r.more_reasons ?? [] }, { onConflict: "attempt_answer_id" }));
        // 맞은 문제에 남긴 한마디: 시윤이 '맞은 문제에 온 한마디'(보완 문제는 보완 카드)에 보임
        const okFb: { question_id: string; body: string }[] = Array.isArray(b.ok_feedback) ? b.ok_feedback : [];
        const fbRows = okFb.map((f) => ({ r: ins.find((x) => x.question_id === f.question_id), body: String(f.body ?? "").trim().slice(0, 1000) })).filter((x) => x.r && x.body).map((x) => ({ attempt_answer_id: x.r.id, body: x.body, visible_to_child: true }));
        if (fbRows.length) must(await d().from("feedbacks").insert(fbRows));
        okFbCount = fbRows.length;
        const nMore = ins.filter((x) => x.needs_more).length;
        await awardXp("correct_first", att.id, seoulToday(), (okRows.length - nMore) * 2 + nMore); // 온라인 과제와 같은 기준(처음에 맞힌 문제당 2, 보완은 1)
      }
    }
    must(await d().from("attempts").update({ status: "graded", graded_at: now() }).eq("id", att.id));
    if (b.summary && (b.summary.total || b.summary.correct || b.summary.memo)) must(await d().from("grading_notes").insert({ attempt_id: att.id, note: `총 ${b.summary.total || "?"}문제 중 ${b.summary.correct || "?"}개 정답${b.summary.memo ? ` · ${b.summary.memo}` : ""}` }));
    await afterGraded(att.id);
    // 수학 마스터 판정(12/21~): 둘째 날 마스터까지 채점이 끝나면 80% 이상인지 보고 일정을 고친다
    if (a?.subject === "math") { try { await mathMasteryCheck(); } catch (e) { console.error("mathMasteryCheck", e); } }
    const review = created.length ? await ensureWrongReview() : null;
    return { wrong_items: created, wrong_review: review, ok_feedback: okFbCount };
  },

  // ---------- 오답 ----------
  async "wrong.list"(b) {
    let q = d().from("wrong_items").select("*, questions:questions!wrong_items_question_id_fkey(*, question_keys(*))").order("updated_at", { ascending: false }).limit(300);
    if (b.status) q = q.eq("status", b.status);
    if (b.subject) q = q.eq("subject", b.subject);
    const items = must(await q) as any[];
    const ids = items.map((w) => w.id);
    const [causes, logs, rems, fbs] = ids.length ? await Promise.all([
      d().from("error_causes").select("*").in("wrong_item_id", ids),
      d().from("wrong_status_log").select("*").in("wrong_item_id", ids).order("at"),
      d().from("remediations").select("*").in("wrong_item_id", ids),
      d().from("feedbacks").select("*").in("wrong_item_id", ids),
    ]) : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }] as any;
    return items.map((w) => ({
      ...w,
      causes: (causes.data ?? []).filter((c: any) => c.wrong_item_id === w.id),
      log: (logs.data ?? []).filter((c: any) => c.wrong_item_id === w.id),
      remediations: (rems.data ?? []).filter((c: any) => c.wrong_item_id === w.id),
      feedbacks: (fbs.data ?? []).filter((c: any) => c.wrong_item_id === w.id),
    }));
  },
  async "wrong.cause"(b) {
    if (!CAUSES.includes(b.cause)) throw new HttpError(400, "원인 값이 올바르지 않아요");
    must(await d().from("error_causes").insert({ wrong_item_id: req(b.wrong_id, "wrong_id"), by: "parent", cause: b.cause, memo: b.memo ?? null }));
    // 시윤이가 먼저 고른 이유가 부모 판단과 같으면 '틀린 이유를 정확히 찾음'
    const cc = must(await d().from("error_causes").select("cause").eq("wrong_item_id", b.wrong_id).eq("by", "child").order("created_at", { ascending: false }).limit(1)) as any[];
    if (cc[0]?.cause === b.cause) await awardXp("cause_match", b.wrong_id);
    return { ok: true };
  },
  async "wrong.assign_retry"(b) {
    // 재도전 문제 지정(원래 문제 또는 유사 문제) 후 재도전 대기로
    must(await d().from("wrong_items").update({ retry_question_id: b.question_id ?? null }).eq("id", req(b.wrong_id, "wrong_id")));
    await setWrongStatus(b.wrong_id, "retry_waiting", "parent", b.question_id ? "유사 문제로 재도전 지정" : "원래 문제로 재도전 지정");
    return { ok: true };
  },
  async "wrong.set_status"(b) {
    if (b.status === "resolved") await markResolved(req(b.wrong_id, "wrong_id"), "parent", b.note ?? "부모 확인");
    else await setWrongStatus(req(b.wrong_id, "wrong_id"), req(b.status, "status"), "parent", b.note);
    return { ok: true };
  },
  async "wrong.feedback"(b) {
    must(await d().from("feedbacks").insert({ wrong_item_id: req(b.wrong_id, "wrong_id"), body: req(b.body, "body"), visible_to_child: b.visible !== false }));
    return { ok: true };
  },
  async "remediation.set"(b) {
    if (b.id) must(await d().from("remediations").update({ content_id: b.content_id ?? null, question_ids: b.question_ids ?? [], note: b.note ?? null }).eq("id", b.id));
    else await createRemediation(req(b.wrong_id, "wrong_id"));
    return { ok: true };
  },

  // ---------- 실행기능 관찰 ----------
  async "ef.save"(b) {
    const row = req(b.row, "row");
    return must(await d().from("ef_observations").upsert({ date: seoulToday(), ...row }).select("*").single());
  },
  async "ef.list"(b) {
    return must(await d().from("ef_observations").select("*").gte("date", b.from ?? addDays(seoulToday(), -27)).lte("date", b.to ?? seoulToday()).order("date"));
  },

  // ---------- 성찰·마음·비교 ----------
  async "reflect.view"(b) {
    const from = b.from ?? addDays(seoulToday(), -27);
    const [refl, revs, checks, mood] = await Promise.all([
      d().from("reflections").select("*").gte("period_start", addDays(from, -31)).order("period_start"),
      d().from("reflection_revisions").select("*").order("revised_at", { ascending: false }).limit(50),
      d().from("checkins").select("*").gte("created_at", from).order("created_at"),
      d().from("mood_logs").select("*").gte("date", from).order("date"),
    ]);
    return { reflections: refl.data, revisions: revs.data, checkins: checks.data, mood: mood.data };
  },
  // 아이의 예상·자기평가 vs 실제 결과, 아이가 고른 오답 원인 vs 부모 판단
  async compare(b) {
    const from = b.from ?? addDays(seoulToday(), -27);
    const checks = must(await d().from("checkins").select("*").eq("phase", "after").gte("created_at", from)) as any[];
    const items = must(await d().from("schedule_items").select("id,date,subject,title,status,assignment_id").in("id", checks.map((c) => c.schedule_item_id).filter(Boolean).concat(["00000000-0000-0000-0000-000000000000"]))) as any[];
    // 회차형 과목(문법·사회·국어 어휘)은 퀴즈 점수가 실제 결과
    const lres = await lessonResults(items);
    const rows = [];
    for (const c of checks) {
      const it = items.find((i) => i.id === c.schedule_item_id);
      let actual: number | null = null;
      const lr = it ? lres.get(it.id) : undefined;
      if (lr) actual = rate(lr.correct, lr.total);
      else if (it?.assignment_id && !isLesson(it.subject)) {
        const at = must(await d().from("attempts").select("id").eq("assignment_id", it.assignment_id).eq("kind", "first").limit(1)) as any[];
        if (at.length) {
          const ans = must(await d().from("attempt_answers").select("final_correct").eq("attempt_id", at[0].id).not("final_correct", "is", null)) as any[];
          actual = rate(ans.filter((a) => a.final_correct).length, ans.length);
        }
      }
      rows.push({ date: it?.date ?? c.created_at.slice(0, 10), subject: c.subject, self: c.answers, actual_accuracy: actual });
    }
    const causes = must(await d().from("error_causes").select("wrong_item_id,by,cause").gte("created_at", from)) as any[];
    const byWrong: Record<string, any> = {};
    for (const c of causes) { byWrong[c.wrong_item_id] ??= {}; byWrong[c.wrong_item_id][c.by] = c.cause; }
    const pairs = Object.entries(byWrong).filter(([, v]) => v.child && v.parent).map(([id, v]) => ({ wrong_item_id: id, child: v.child, parent: v.parent, ai: v.ai ?? null, match: v.child === v.parent }));
    return { selfVsActual: rows, causePairs: pairs, causeAgreement: rate(pairs.filter((p) => p.match).length, pairs.length), lessons_included: true };
  },

  // ---------- 통계 ----------
  async stats(b) {
    const to = b.to ?? seoulToday();
    // 공부 시작일(12/7) 이전은 기록이 없으니 빈 날로 채우지 않는다
    const from = [b.from ?? addDays(to, -27), "2026-12-07"].sort()[1];
    const subjects = must(await d().from("subjects").select("*").order("seq")) as any[];
    const items = must(await d().from("schedule_items").select("date,kind,subject,status").gte("date", from).lte("date", to).lte("date", seoulToday())) as any[];
    const atts = must(await d().from("attempts").select("id,assignment_id,kind,created_at").gte("created_at", from)) as any[];
    const asg = must(await d().from("assignments").select("id,subject")) as any[];
    const ans = atts.length ? must(await d().from("attempt_answers").select("attempt_id,final_correct").in("attempt_id", atts.map((a) => a.id)).not("final_correct", "is", null)) as any[] : [];
    const ar = must(await d().from("arith_sessions").select("date,level,total,correct,first_try_correct,seconds,completed").gte("date", from).lte("date", to).order("date")) as any[];
    const kv = await kvocabStat(from, to);
    const perSubject = subjects.filter((s) => s.in_stats).map((s) => {
      const its = items.filter((i) => i.subject === s.code);
      // 기초연산은 attempts가 아니라 arith_sessions에 문제별 답이 쌓인다(처음 답 = first_try_correct)
      if (s.code === "arith") {
        const done = ar.filter((a) => a.completed), n = done.reduce((t, a) => t + (a.total ?? 0), 0), ok = done.reduce((t, a) => t + (a.first_try_correct ?? 0), 0);
        return { subject: s.code, name: s.name, planned: its.length, done: its.filter((i) => i.status === "done").length, completion: rate(its.filter((i) => i.status === "done").length, its.length), answered: n, ok, accuracy: rate(ok, n) };
      }
      // 국어 어휘는 문제가 회차마다 만들어져 attempts에 없다 → 마무리 퀴즈(vocab_sessions)로 센다
      if (s.code === "kvocab") return { subject: s.code, name: s.name, planned: its.length, done: its.filter((i) => i.status === "done").length, completion: rate(its.filter((i) => i.status === "done").length, its.length), answered: kv.answered, ok: kv.ok, accuracy: kv.accuracy };
      const firstIds = new Set(atts.filter((a) => a.kind === "first" && asg.find((x) => x.id === a.assignment_id)?.subject === s.code).map((a) => a.id));
      const fa = ans.filter((a) => firstIds.has(a.attempt_id));
      return { subject: s.code, name: s.name, planned: its.length, done: its.filter((i) => i.status === "done").length, completion: rate(its.filter((i) => i.status === "done").length, its.length), answered: fa.length, ok: fa.filter((a) => a.final_correct).length, accuracy: rate(fa.filter((a) => a.final_correct).length, fa.length) };
    });
    const rl = must(await d().from("routine_logs").select("date,done,routine_id").gte("date", from).lte("date", to)) as any[];
    const el = must(await d().from("english_logs").select("date,done").gte("date", from).lte("date", to)) as any[];
    const wi = must(await d().from("wrong_items").select("status,subject,created_at,resolved_at")) as any[];
    const ca = must(await d().from("error_causes").select("by,cause").gte("created_at", from)) as any[];
    const ef = must(await d().from("ef_observations").select("domain,level,delay_min,prompts,intervention").gte("date", from).lte("date", to)) as any[];
    const efAvg: Record<string, { n: number; avg: number | null }> = {};
    for (const e of ef) { const x = efAvg[e.domain] ??= { n: 0, avg: 0 }; if (e.level) { x.avg = ((x.avg ?? 0) * x.n + e.level) / (x.n + 1); x.n++; } }
    const causeDist: Record<string, Record<string, number>> = {};
    for (const c of ca) { causeDist[c.by] ??= {}; causeDist[c.by][c.cause] = (causeDist[c.by][c.cause] ?? 0) + 1; }
    const wrongStatus: Record<string, number> = {};
    for (const w of wi) wrongStatus[w.status] = (wrongStatus[w.status] ?? 0) + 1;
    const xp = must(await d().from("xp_events").select("date,xp").gte("date", from).lte("date", to)) as any[];
    // 그래프용 하루 단위 흐름(오늘까지)
    const kst = (ts: string) => new Date(new Date(ts).getTime() + 9 * 3600_000).toISOString().slice(0, 10);
    const firstAtt = new Map(atts.filter((a) => a.kind === "first").map((a) => [a.id, kst(a.created_at)]));
    const daily: any[] = [];
    for (let day = from; day <= to && day <= seoulToday(); day = addDays(day, 1)) {
      const its = items.filter((i) => i.date === day && i.kind !== "english");
      const fa = ans.filter((a) => firstAtt.get(a.attempt_id) === day);
      const rd = rl.filter((r) => r.date === day);
      daily.push({ date: day, planned: its.length, done: its.filter((i) => i.status === "done").length, completion: rate(its.filter((i) => i.status === "done").length, its.length), answered: fa.length, accuracy: rate(fa.filter((a) => a.final_correct).length, fa.length), routine: rate(rd.filter((r) => r.done).length, rd.length), xp: xp.filter((x) => x.date === day).reduce((s, r) => s + r.xp, 0) });
    }
    return {
      daily,
      from, to, perSubject,
      routine: { total: rl.length, done: rl.filter((r) => r.done).length, rate: rate(rl.filter((r) => r.done).length, rl.length) },
      english: { total: el.length, done: el.filter((r) => r.done).length, rate: rate(el.filter((r) => r.done).length, el.length) },
      arith: ar.map((a) => ({ ...a, accuracy: rate(a.first_try_correct, a.total), levelName: ARITH_LEVELS[a.level] })),
      wrongStatus, causeDist, ef: efAvg, xp: xp.reduce((s, r) => s + r.xp, 0),
      lessons_included: true,
    };
  },

  // ---------- 맞았지만 보완 ----------
  async "polish.list"(b) {
    const ps = must(await d().from("polish_items").select("*").in("status", b.status ? [b.status] : ["open", "submitted"]).order("created_at", { ascending: false }).limit(100)) as any[];
    const qs = ps.length ? await withImages(must(await d().from("questions").select("*, question_keys(answer,explanation)").in("id", ps.map((p) => p.question_id))) as any[]) : [];
    return ps.map((p) => ({ ...p, question: qs.find((q: any) => q.id === p.question_id) ?? null }));
  },
  async "polish.done"(b) {
    // 다시 보완하게 하려면 again=true (아이 화면에 다시 열림)
    must(await d().from("polish_items").update(b.again ? { status: "open" } : { status: "done", done_at: now() }).eq("id", req(b.id, "id")));
    if (b.feedback) {
      const p = must(await d().from("polish_items").select("attempt_answer_id").eq("id", b.id).single()) as any;
      must(await d().from("feedbacks").insert({ attempt_answer_id: p.attempt_answer_id, body: String(b.feedback).slice(0, 1000), visible_to_child: true }));
    }
    return { ok: true };
  },

  // ---------- 실행 행동·학습 수행 (주 단위, 최근 4주) ----------
  // 과학 KPSO 대비: 처음 푼 답(first) 기준 영역별·문제 유형별·사고 유형별 정답률
  async "kpso.stats"() {
    const qs = must(await d().from("questions").select("id,qtype,data,unit_id").eq("subject", "science").not("data->kpso", "is", null)) as any[];
    const ids = qs.filter((q) => q.data?.role !== "opener").map((q) => q.id);
    if (!ids.length) return { total: 0, area: [], type: [], think: [], recent: [] };
    const ans: any[] = [];
    for (let i = 0; i < ids.length; i += 200) ans.push(...must(await d().from("attempt_answers").select("question_id,final_correct,created_at,attempts!inner(kind)").in("question_id", ids.slice(i, i + 200)).eq("attempts.kind", "first").not("final_correct", "is", null)) as any[]);
    const AREA: Record<string, string> = { P: "물리", C: "화학", L: "생명과학", E: "지구과학" };
    const group = (key: (q: any) => string | null, order: string[]) => {
      const m = new Map<string, { n: number; ok: number }>();
      for (const a of ans) { const q = qs.find((x) => x.id === a.question_id); const k = q ? key(q) : null; if (!k) continue; const g = m.get(k) ?? { n: 0, ok: 0 }; g.n++; if (a.final_correct) g.ok++; m.set(k, g); }
      return order.filter((k) => m.has(k)).map((k) => ({ key: k, n: m.get(k)!.n, ok: m.get(k)!.ok, rate: Math.round((m.get(k)!.ok / m.get(k)!.n) * 100) }));
    };
    const area = group((q) => AREA[String(q.data?.kpso?.code ?? "")[0]] ?? null, Object.values(AREA));
    const type = group((q) => q.data?.role === "essay" ? `유형 ${q.data?.kpso?.type ?? "?"}` : q.data?.role === "check" ? "개념 확인" : null, ["개념 확인", "유형 Ⅰ", "유형 Ⅱ", "유형 Ⅲ", "유형 Ⅳ"]);
    const think = group((q) => q.data?.role === "essay" ? q.data?.kpso?.think ?? null : null, ["확인하기", "비교하기", "분석하기", "적용하기", "추리하기", "판단하기"]);
    return { total: ans.length, area, type, think };
  },

  // b.end(기준일, 기본 오늘)·b.n(주 수, 기본 4): 보고서가 같은 지표 정의를 그대로 쓰도록 기간을 받는다
  async "exec.stats"(b = {}) {
    const today = b.end && b.end < seoulToday() ? b.end : seoulToday();
    const mon0 = mondayOf(today);
    const nW = Math.min(Math.max(Number(b.n ?? 4), 1), 12);
    const weeks = Array.from({ length: nW }, (_, i) => addDays(mon0, -7 * (nW - 1 - i)));
    const from = weeks[0];
    const items = must(await d().from("schedule_items").select("id,date,kind,subject,title,status,start_time,started_at,completed_at,self_started,est_correct,est_minutes,minutes,assignment_id,seq").gte("date", from).lte("date", today).in("kind", ["study", "arith"]).order("seq")) as any[];
    const stimes = must(await d().from("study_times").select("week_start,weekday").gte("week_start", from)) as any[];
    const ids = items.map((i) => i.id);
    const evs = ids.length ? must(await d().from("item_events").select("schedule_item_id,kind,by,data,at").in("schedule_item_id", ids)) as any[] : [];
    const aids = [...new Set(items.map((i) => i.assignment_id).filter(Boolean))];
    const atts = aids.length ? must(await d().from("attempts").select("id,assignment_id,status").eq("kind", "first").in("assignment_id", aids)) as any[] : [];
    const firstAll = must(await d().from("attempts").select("id,created_at").eq("kind", "first").gte("created_at", from)) as any[];
    const attIds = [...new Set([...atts.map((a) => a.id), ...firstAll.map((a) => a.id)])];
    const ans = attIds.length ? must(await d().from("attempt_answers").select("attempt_id,final_correct,needs_more").in("attempt_id", attIds).not("final_correct", "is", null)) as any[] : [];
    const wrongs = must(await d().from("wrong_items").select("id,created_at,subject").gte("created_at", from)) as any[];
    const wids = wrongs.map((w) => w.id);
    const retries = wids.length ? must(await d().from("attempts").select("id,wrong_item_id,kind").in("wrong_item_id", wids).in("kind", ["retry", "review"])) as any[] : [];
    const rAns = retries.length ? must(await d().from("attempt_answers").select("attempt_id,final_correct").in("attempt_id", retries.map((r) => r.id)).not("final_correct", "is", null)) as any[] : [];
    const causes = must(await d().from("error_causes").select("wrong_item_id,by,cause,created_at").gte("created_at", from)) as any[];
    const rl = must(await d().from("routine_logs").select("date,done,parent_confirmed,confirm_kind").gte("date", from).lte("date", today)) as any[];
    const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : null);
    const median = (xs: number[]) => { if (!xs.length) return null; const s2 = [...xs].sort((a, b) => a - b); const m = Math.floor(s2.length / 2); return s2.length % 2 ? s2[m] : Math.round((s2[m - 1] + s2[m]) / 2); };
    const mean = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
    const lres = await lessonResults(items);
    const PARENT = ["prompt_start", "parent_help", "parent_did"];
    const out = weeks.map((w) => {
      const end = addDays(w, 6);
      const its = items.filter((i) => i.date >= w && i.date <= end);
      const ev = (i: any) => evs.filter((e) => e.schedule_item_id === i.id);
      const started = its.filter((i) => i.started_at);
      const done = its.filter((i) => i.status === "done");
      const delays = started.map((i) => startDelay(i)).filter((x): x is number => x !== null);
      const inter: Record<string, number> = { prompt_start: 0, parent_help: 0, parent_did: 0 };
      for (const i of its) for (const e of ev(i)) if (e.kind in inter) inter[e.kind]++;
      const indep = done.filter((i) => !ev(i).some((e) => PARENT.includes(e.kind)));
      // 매일 하는 공부(기초연산·어휘·영작): 있던 날 중 다 한 날
      const daily = its.filter((i) => i.kind === "arith" || ["vocab", "writing"].includes(i.subject));
      const dDays = [...new Set(daily.map((i) => i.date))];
      const dDone = dDays.filter((dt) => daily.filter((i) => i.date === dt).every((i) => i.status === "done"));
      // 단계별 혼자 해낸 비율
      const paused = its.filter((i) => ev(i).some((e) => e.kind === "pause"));
      const pausedBack = paused.filter((i) => (i.status === "done" || ev(i).some((e) => e.kind === "resume")) && !ev(i).some((e) => e.kind === "prompt_start" && e.at > (ev(i).find((x) => x.kind === "pause")?.at ?? "")));
      const submitItems = done.filter((i) => i.assignment_id || isLesson(i.subject)); // 국어 어휘는 과제 없이 끝내기 전 확인
      const checked = submitItems.filter((i) => ev(i).some((e) => e.kind === "self_check" && (e.data?.checks ?? []).length));
      const wc = causes.filter((c) => kstDate(c.created_at) >= w && kstDate(c.created_at) <= end);
      const byW: Record<string, Record<string, string>> = {};
      for (const c of wc) { byW[c.wrong_item_id] ??= {}; byW[c.wrong_item_id][c.by] = c.cause; }
      const pairs = Object.values(byW).filter((v) => v.child && v.parent);
      // 학습 수행
      const fIds = new Set(firstAll.filter((a) => kstDate(a.created_at) >= w && kstDate(a.created_at) <= end).map((a) => a.id));
      const fa = ans.filter((a) => fIds.has(a.attempt_id));
      const ok = fa.filter((a) => a.final_correct);
      const ww = wrongs.filter((x) => kstDate(x.created_at) >= w && kstDate(x.created_at) <= end);
      const retried = ww.filter((x) => retries.some((r) => r.wrong_item_id === x.id));
      const retryOk = retried.filter((x) => rAns.some((a) => a.final_correct && retries.find((r) => r.id === a.attempt_id)?.wrong_item_id === x.id));
      const predGap: number[] = [], timeGap: number[] = [];
      for (const i of done) {
        // 회차형 과목은 퀴즈 점수(첫 시도)와 비교, 그 밖은 채점 끝난 첫 풀이와 비교
        const lr = lres.get(i.id);
        if (lr && i.est_correct != null) predGap.push(i.est_correct - lr.correct);
        const at = isLesson(i.subject) ? null : atts.find((a) => a.assignment_id === i.assignment_id && a.status === "graded");
        if (at && i.est_correct != null) { const a = ans.filter((x) => x.attempt_id === at.id); if (a.length) predGap.push(i.est_correct - a.filter((x) => x.final_correct).length); }
        const m = activeMinutes(i, ev(i));
        if (i.est_minutes != null && m != null) timeGap.push(i.est_minutes - m);
      }
      const cd: Record<string, Record<string, number>> = {};
      for (const c of wc) { cd[c.by] ??= {}; cd[c.by][c.cause] = (cd[c.by][c.cause] ?? 0) + 1; }
      const rw = rl.filter((r) => r.date >= w && r.date <= end && r.parent_confirmed && r.confirm_kind);
      // 수행 유형(끝낸 과제): A 스스로 시작해 끝까지 / B 늦게 시작했지만 혼자 끝냄 / C 시작하라는 말을 듣고 함 / D 부모가 직접 도움
      const types: Record<string, any> = { A: 0, B: 0, C: 0, D: 0, by_subject: {} as Record<string, Record<string, number>> };
      for (const i of done) {
        const ks = ev(i).map((e) => e.kind);
        const t = ks.includes("parent_help") || ks.includes("parent_did") ? "D" : ks.includes("prompt_start") ? "C" : selfStartOk(i) ? "A" : "B";
        types[t]++;
        const sj = i.subject ?? i.kind;
        types.by_subject[sj] ??= { A: 0, B: 0, C: 0, D: 0 };
        types.by_subject[sj][t]++;
      }
      const prompts = its.map((i) => ev(i).filter((e) => e.kind === "prompt_start").length).filter((x) => x > 0);
      // 5단계: 남은 공부가 2개 이상인 날 중 다음 할 일을 스스로 고른 날, 내가 정한 시각에 시작한 날
      const days = [...new Set(its.map((i) => i.date))];
      const multi = days.filter((dt) => its.filter((i) => i.date === dt).length >= 2);
      const pickDays = multi.filter((dt) => its.some((i) => i.date === dt && ev(i).some((e) => e.kind === "pick_next")));
      const setDays = days.filter((dt) => dt < today && stimes.some((t) => t.week_start === w && t.weekday === new Date(dt + "T00:00:00Z").getUTCDay()));
      const keptDays = setDays.filter((dt) => { const f = its.find((i) => i.date === dt); return f && f.started_at && selfStartOk(f); });
      return {
        week: w, current: w === mon0,
        exec: {
          self_start: { v: pct(started.filter((i) => selfStartOk(i)).length, started.length), n: started.length },
          delay: { v: median(delays), n: delays.length },
          completion: { v: pct(done.length, its.length), n: its.length, late_done: done.filter((i) => i.completed_at && kstDate(i.completed_at) > i.date).length },
          independent: { v: pct(indep.length, done.length), n: done.length },
          interventions: inter,
          daily: { v: pct(dDone.length, dDays.length), n: dDays.length, done: dDone.length },
          routine_self: { v: pct(rw.filter((r) => r.confirm_kind === "self").length, rw.length), n: rw.length },
          types, repeat_prompt_items: prompts.filter((x) => x >= 2).length,
          help_asked: its.filter((i) => ev(i).some((e) => e.kind === "help")).length,
          paused: paused.length,
        },
        stages: {
          s2: { v: pct(started.filter((i) => selfStartOk(i)).length, its.length), n: its.length },
          s3: { v: pct(pausedBack.length, paused.length), n: paused.length },
          s4: { v: pct(checked.length, submitItems.length), n: submitItems.length, agree: pct(pairs.filter((p) => p.child === p.parent).length, pairs.length), pairs: pairs.length },
          s5: { v: pct(pickDays.length, multi.length), n: multi.length, kept: pct(keptDays.length, setDays.length), kept_n: setDays.length },
        },
        learn: {
          accuracy: { v: pct(ok.length, fa.length), n: fa.length },
          complete: { v: pct(ok.filter((a) => !a.needs_more).length, ok.length), n: ok.length },
          retry: { v: pct(retried.length, ww.length), n: ww.length },
          retry_ok: { v: pct(retryOk.length, retried.length), n: retried.length },
          pred_gap: { v: mean(predGap), n: predGap.length },
          time_gap: { v: mean(timeGap), n: timeGap.length },
          causes: cd,
        },
      };
    });
    // 2주 연속 80% 넘은 단계는 '알림·확인을 줄여 보세요' 제안(제안만, 바뀌는 건 없음)
    const done2 = out.filter((x) => !x.current).slice(-2);
    const tips: string[] = [];
    const hi = (f: (x: any) => { v: number | null; n: number }) => done2.length === 2 && done2.every((x) => { const r = f(x); return r.n >= 5 && (r.v ?? 0) >= 80; });
    if (hi((x) => x.stages.s2)) tips.push("2주 연속 스스로 시작 80%가 넘었어요. '시작하라고 말하기'를 줄이고, 공부 시작 알림을 꺼 보는 것도 좋아요.");
    if (hi((x) => x.stages.s4)) tips.push("2주 연속 제출 전 확인을 80% 넘게 했어요. 채점 때 확인 여부를 묻는 것을 줄여도 돼요.");
    if (hi((x) => x.exec.routine_self)) tips.push("2주 연속 루틴을 말하기 전에 80% 넘게 했어요. 루틴 확인을 주 1회로 줄여 보세요.");
    if (hi((x) => x.exec.independent)) tips.push("2주 연속 부모 개입 없이 끝낸 과제가 80%를 넘었어요. 옆에서 지켜보는 시간을 줄여 보세요.");
    return { weeks: out, tips, lessons_included: true };
  },

  // ---------- 보상 ----------
  // 이상한 문제 답장 보내기(아이 오늘 화면에 보임) / 보내지 않고 닫기 / AI 답장 요청
  async "flag.reply"(b) {
    const f = must(await d().from("question_flags").select("id,question_id").eq("id", req(b.id, "id")).single()) as any;
    const reply = String(req(b.reply, "reply")).trim().slice(0, 1000);
    if (!reply) throw new HttpError(400, "보낼 말을 적어 주세요");
    must(await d().from("question_flags").update({ status: "answered", reply, replied_at: now() }).eq("id", f.id));
    await unflagIfClear(f.question_id);
    return { ok: true };
  },
  async "flag.close"(b) {
    const f = must(await d().from("question_flags").select("id,question_id").eq("id", req(b.id, "id")).single()) as any;
    must(await d().from("question_flags").update({ status: "closed" }).eq("id", f.id));
    await unflagIfClear(f.question_id);
    return { ok: true };
  },
  async "flag.ai"(b) {
    const id = req(b.id, "id");
    const pend = must(await d().from("ai_requests").select("id,target").eq("feature", "flag_reply").eq("status", "pending")) as any[];
    if (pend.some((x) => x.target?.flag_id === id)) return { duplicate: true };
    return must(await d().from("ai_requests").insert({ feature: "flag_reply", target: { flag_id: id } }).select("id").single());
  },

  async "reward.decide"(b) {
    must(await d().from("reward_claims").update({ status: req(b.status, "status"), decided_at: now() }).eq("id", req(b.id, "id")));
    return { ok: true };
  },
  // 시윤이의 보상 제안: 승인하면 보상 목록에 추가(이름·경험치는 부모가 정함)
  async "reward.suggestion.decide"(b) {
    const sg = must(await d().from("reward_suggestions").select("*").eq("id", req(b.id, "id")).single()) as any;
    if (sg.status !== "pending") throw new HttpError(409, "이미 답한 제안이에요");
    if (b.action === "approve") {
      const cost = Math.round(Number(req(b.cost, "cost")));
      if (!(cost >= 0)) throw new HttpError(400, "코인을 숫자로 적어 주세요");
      const r = must(await d().from("rewards").insert({ name: String(b.name ?? sg.name).slice(0, 100), cost, note: b.note ?? sg.reason ?? null, active: true }).select("id").single()) as any;
      must(await d().from("reward_suggestions").update({ status: "approved", reward_id: r.id, parent_note: b.note ?? null, decided_at: now() }).eq("id", sg.id));
    } else {
      must(await d().from("reward_suggestions").update({ status: "rejected", parent_note: b.note ?? null, decided_at: now() }).eq("id", sg.id));
    }
    return { ok: true };
  },
  async "xp.adjust"(b) {
    // 부모가 직접 주거나 빼는 경험치
    must(await d().from("xp_events").insert({ date: seoulToday(), code: "parent_bonus", xp: Number(req(b.xp, "xp")), ref: `bonus:${crypto.randomUUID()}` }));
    return { ok: true };
  },

  // ---------- 접속 주소 ----------
  async "keys.rotate"(b) {
    const role = req(b.role, "role");
    if (!["parent", "child"].includes(role)) throw new HttpError(400, "role 값이 올바르지 않아요");
    const raw = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(36).padStart(2, "0")).join("").slice(0, 32);
    must(await d().from("access_keys").update({ revoked_at: now() }).eq("role", role).is("revoked_at", null));
    must(await d().from("access_keys").insert({ role, key_hash: await sha256(raw), label: b.label ?? null }));
    return { role, key: raw }; // 원문은 이번 한 번만 보여 준다
  },

  // ---------- 주간 범위 도우미 ----------
  async week(b) {
    const start = b.start ?? mondayOf(seoulToday());
    return { start, end: addDays(start, 6) };
  },
};

async function unflagIfClear(questionId: string) {
  const left = must(await db().from("question_flags").select("id").eq("question_id", questionId).eq("status", "open")) as any[];
  if (!left.length) must(await db().from("questions").update({ flagged: false }).eq("id", questionId));
}
