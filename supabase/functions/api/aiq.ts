// AI 보조: API 호출 없음. 부모가 요청을 쌓고, Claude Code(worker 키)가 처리 결과를 올리고, 부모가 승인한다.
import { addDays, db, HttpError, must, req, seoulToday } from "./shared.ts";
import { parent } from "./parent.ts";
import { lessonReport } from "./lessons.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();
export const FEATURES = ["photo_assist", "essay_assist", "similar_gen", "weekly_report", "monthly_report", "flag_reply"];

async function signed(attemptIds: string[]) {
  if (!attemptIds.length) return [];
  const ph = must(await d().from("attempt_photos").select("attempt_id,storage_path").in("attempt_id", attemptIds)) as any[];
  const out = [];
  for (const p of ph) {
    const s = await d().storage.from("photos").createSignedUrl(p.storage_path, 3600);
    out.push({ attempt_id: p.attempt_id, url: s.data?.signedUrl ?? null });
  }
  return out;
}

// 기간 자료 묶음(주간·월간 보고서 공통)
async function rangeData(start: string, end: string) {
    const q = (tb: string, col: string, sel = "*") => d().from(tb).select(sel).gte(col, start).lte(col, end);
    const [items, rl, el, ar, mood, ef, refl, checks, wl, props, notes, evs, plans, sa] = await Promise.all([
      q("schedule_items", "date", "id,date,kind,subject,title,status,start_time,started_at,completed_at,self_started,est_minutes,est_correct"),
      q("routine_logs", "date"), q("english_logs", "date"), q("arith_sessions", "date", "date,level,total,correct,first_try_correct,seconds,completed"),
      q("mood_logs", "date"), q("ef_observations", "date"),
      d().from("reflections").select("*").eq("period", "weekly").gte("period_start", addDays(start, -7)).lte("period_start", end),
      d().from("checkins").select("*").gte("created_at", start).lte("created_at", end + "T23:59:59"),
      d().from("wrong_status_log").select("*, wrong_items(subject,question_id)").gte("at", start).lte("at", end + "T23:59:59"),
      d().from("progress_proposals").select("*").gte("created_at", start).lte("created_at", end + "T23:59:59"),
      q("daily_notes", "date"),
      d().from("item_events").select("schedule_item_id,kind,by,at,data").gte("at", start).lte("at", end + "T23:59:59").order("at"),
      d().from("action_plans").select("*").gte("created_at", start).lte("created_at", end + "T23:59:59"),
      // 풀이 분석(수학·과학 AI 판독, 반려된 판독 제외). 기준: docs/AI_처리지침.md
      d().from("solve_analyses").select("subject,question_id,wrong_item_id,attempt_kind,solved_on,answer_correct,reasoning,a,ai_outputs(status)").gte("solved_on", start).lte("solved_on", end).order("solved_on"),
    ]);
    const solve = ((sa.data ?? []) as any[]).filter((x) => x.ai_outputs?.status !== "rejected").map(({ ai_outputs: _o, ...x }) => x);
    return { from: start, to: end, items: items.data, routine_logs: rl.data, english_logs: el.data, arith: ar.data, mood: mood.data, ef: ef.data, reflections: refl.data, checkins: checks.data, wrong_log: wl.data, progress_proposals: props.data, parent_daily_notes: notes.data, item_events: evs.data, action_plans: plans.data, solve_analyses: solve };
}

// 보고서용 묶음(지향 12/9 고도화): A 자동 지표(관찰·통계 탭과 같은 계산) · B 부모 행동 기록 · C 풀이 분석 · D 장기 누적
// 처리 지침: docs/AI_처리지침.md 2장
async function reportData(start: string, end: string, kind: "weekly" | "monthly") {
  const raw = await rangeData(start, end);
  const histFrom = addDays(start, kind === "weekly" ? -56 : -91);
  const nW = Math.ceil((Date.parse(end) - Date.parse(start)) / 864e5 / 7) + (kind === "weekly" ? 8 : 13);
  const [exec, stats, compare, kpso, prevRep, notesH, saH, efH, wrongH] = await Promise.all([
    parent["exec.stats"]({ end, n: Math.min(nW, 12) }),
    parent.stats({ from: start, to: end }),
    parent.compare({ from: start }),
    parent["kpso.stats"]({}).catch(() => null),
    d().from("ai_outputs").select("feature,target,output,edited_output,created_at").in("feature", ["weekly_report", "monthly_report"]).eq("status", "approved").lt("created_at", end + "T23:59:59").order("created_at", { ascending: false }).limit(kind === "weekly" ? 6 : 8),
    d().from("daily_notes").select("date,tags,behavior,good,hard,note").gte("date", histFrom).lt("date", start).order("date"),
    d().from("solve_analyses").select("subject,solved_on,attempt_kind,answer_correct,reasoning,a,ai_outputs(status)").gte("solved_on", histFrom).lt("solved_on", start),
    d().from("ef_observations").select("date,domain,level,delay_min,prompts,intervention").gte("date", histFrom).lt("date", start),
    d().from("wrong_items").select("id,subject,question_id,status,created_at,resolved_at").lte("created_at", end + "T23:59:59"),
  ]);
  // 반복 횟수: 행동 기록 태그·오류 유형(기간 안 / 그 전 8~13주)
  const count = (xs: string[]) => xs.reduce((m: Record<string, number>, x) => (x ? ((m[x] = (m[x] ?? 0) + 1), m) : m), {});
  const tagsNow = count(((raw.parent_daily_notes ?? []) as any[]).flatMap((n) => n.tags ?? []));
  const tagsBefore = count(((notesH.data ?? []) as any[]).flatMap((n) => n.tags ?? []));
  const saBefore = ((saH.data ?? []) as any[]).filter((x) => x.ai_outputs?.status !== "rejected");
  const errNow = count(raw.solve_analyses.map((x: any) => x.a?.error_type));
  const errBefore = count(saBefore.map((x) => x.a?.error_type));
  const itemDays = new Set(((raw.items ?? []) as any[]).map((i) => i.date));
  const noteDays = ((raw.parent_daily_notes ?? []) as any[]).filter((n) => (n.tags ?? []).length || n.behavior || n.good || n.hard || n.note).map((n) => n.date);
  return {
    period: {
      from: start, to: end, today: seoulToday(),
      days_with_schedule: itemDays.size, parent_note_days: noteDays.length, note_dates: noteDays,
      items: (raw.items ?? []).length, solve_analyses: raw.solve_analyses.length,
      graded_answers: (stats as any).perSubject?.reduce((t: number, x: any) => t + (x.answered ?? 0), 0) ?? 0,
    },
    A_metrics: { exec_weeks: exec, per_subject: stats, self_vs_actual: compare, kpso, lessons: await lessonReport(start, end).catch(() => null) },
    B_parent_obs: { daily_notes: raw.parent_daily_notes, ef: raw.ef, tag_counts: tagsNow },
    C_solve: { analyses: raw.solve_analyses, error_type_counts: errNow },
    D_history: {
      previous_reports: ((prevRep.data ?? []) as any[]).filter((r) => r.feature === "monthly_report" ? r.target?.month !== start.slice(0, 7) : r.target?.week_start !== start).map((r) => ({ feature: r.feature, target: r.target, report: r.edited_output ?? r.output })),
      tag_counts_before: tagsBefore, daily_notes_before: notesH.data,
      error_type_counts_before: errBefore, solve_before: saBefore.map(({ ai_outputs: _o, ...x }) => x),
      ef_before: efH.data,
      wrong_items: wrongH.data,
    },
    raw,
  };
}

// 오답 다시 풀기 판독용: 그 오답의 첫 풀이·이전 재도전·피드백·첫 풀이 분석(같은 기준으로 비교하려고)
async function wrongHistory(wid: string | null) {
  if (!wid) return null;
  const w = must(await d().from("wrong_items").select("id,question_id,status,first_answer_id,created_at").eq("id", wid).single()) as any;
  const [tries, fb, log, sa] = await Promise.all([
    d().from("attempts").select("id,kind,submitted_at,attempt_answers(final_correct)").eq("wrong_item_id", wid).order("created_at"),
    d().from("feedbacks").select("body,created_at").eq("wrong_item_id", wid),
    d().from("wrong_status_log").select("from_status,to_status,actor,note,at").eq("wrong_item_id", wid).order("at"),
    d().from("solve_analyses").select("attempt_kind,solved_on,answer_correct,reasoning,a").or(`wrong_item_id.eq.${wid},attempt_answer_id.eq.${w.first_answer_id}`).order("created_at"),
  ]);
  const first = w.first_answer_id ? must(await d().from("attempt_answers").select("attempt_id").eq("id", w.first_answer_id).maybeSingle()) as any : null;
  return { wrong: w, attempts: tries.data, feedbacks: fb.data, status_log: log.data, analyses: sa.data, first_photos: first ? await signed([first.attempt_id]) : [] };
}

// 요청 하나를 처리하는 데 필요한 자료 묶음
async function jobData(r: any) {
  const t = r.target ?? {};
  if (r.feature === "photo_assist") {
    const att = must(await d().from("attempts").select("*").eq("id", req(t.attempt_id, "attempt_id")).single()) as any;
    const a = att.assignment_id ? must(await d().from("assignments").select("*").eq("id", att.assignment_id).single()) as any : null;
    const mat = a?.material_id ? must(await d().from("materials").select("title,series,grade,semester,answer_ref").eq("id", a.material_id).single()) : null;
    const answers = must(await d().from("attempt_answers").select("id,question_id,answer").eq("attempt_id", att.id)) as any[];
    const keys = answers.length ? must(await d().from("questions").select("id,prompt,page,number,question_keys(answer,explanation,rubric)").in("id", answers.map((x) => x.question_id))) : [];
    return { attempt: att, assignment: a, material: mat, answers, questions: keys, photos: await signed([att.id]), history: await wrongHistory(att.wrong_item_id) };
  }
  if (r.feature === "essay_assist") {
    // 여러 답을 한 번에(attempt_answer_ids). 예전 요청은 attempt_answer_id 하나
    const ids: string[] = Array.isArray(t.attempt_answer_ids) && t.attempt_answer_ids.length ? t.attempt_answer_ids : [req(t.attempt_answer_id, "attempt_answer_id")];
    const aas = must(await d().from("attempt_answers").select("*").in("id", ids)) as any[];
    const qs = must(await d().from("questions").select("*, question_keys(*)").in("id", aas.map((x) => x.question_id))) as any[];
    const answers = aas.map((aa) => ({ answer: aa, question: qs.find((q) => q.id === aa.question_id) }));
    const atts = must(await d().from("attempts").select("wrong_item_id").in("id", [...new Set(aas.map((x) => x.attempt_id))])) as any[];
    const wid = atts.find((x) => x.wrong_item_id)?.wrong_item_id ?? null;
    return { answers, answer: answers[0]?.answer, question: answers[0]?.question, photos: await signed([...new Set(aas.map((x) => x.attempt_id))]), history: await wrongHistory(wid) };
  }
  if (r.feature === "similar_gen") {
    const w = must(await d().from("wrong_items").select("*").eq("id", req(t.wrong_id, "wrong_id")).single()) as any;
    const q = must(await d().from("questions").select("*, question_keys(*)").eq("id", w.question_id).single()) as any;
    const unit = q.unit_id ? must(await d().from("units").select("title,code,grade,semester").eq("id", q.unit_id).single()) : null;
    const concept = q.concept_id ? must(await d().from("concepts").select("name,description").eq("id", q.concept_id).single()) : null;
    const causes = must(await d().from("error_causes").select("by,cause,memo").eq("wrong_item_id", w.id));
    const first = w.first_answer_id ? must(await d().from("attempt_answers").select("answer,attempt_id").eq("id", w.first_answer_id).maybeSingle()) as any : null;
    return { wrong: w, question: q, unit, concept, causes, first_answer: first?.answer ?? null, photos: first ? await signed([first.attempt_id]) : [], count: t.n ?? 2 };
  }
  if (r.feature === "flag_reply") {
    const f = must(await d().from("question_flags").select("*").eq("id", req(t.flag_id, "flag_id")).single()) as any;
    const q = must(await d().from("questions").select("*, question_keys(*)").eq("id", f.question_id).single());
    return { flag: f, question: q };
  }
  if (r.feature === "weekly_report") {
    const start = req(t.week_start, "week_start");
    return { week_start: start, week_end: addDays(start, 6), ...(await reportData(start, addDays(start, 6), "weekly")) };
  }
  if (r.feature === "monthly_report") {
    // 한 달(4~5주) 추세: 같은 자료 + 그 달에 승인된 주간 보고서
    const m = String(req(t.month, "month"));
    if (!/^\d{4}-\d{2}$/.test(m)) throw new HttpError(400, "month는 YYYY-MM 형식이에요");
    const start = `${m}-01`;
    const nm = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 1));
    const end = addDays(nm.toISOString().slice(0, 10), -1);
    const weekly = must(await d().from("ai_outputs").select("output,edited_output,target,created_at").eq("feature", "weekly_report").eq("status", "approved").gte("created_at", start).lte("created_at", addDays(end, 7) + "T23:59:59")) as any[];
    return { month: m, month_start: start, month_end: end, ...(await reportData(start, end, "monthly")), weekly_reports: weekly.map((w) => ({ target: w.target, report: w.edited_output ?? w.output })) };
  }
  throw new HttpError(400, "알 수 없는 요청 종류예요");
}

// ---------- 부모 ----------
export const parentAi: Record<string, H> = {
  async "ai.request"(b) {
    const feature = req(b.feature, "feature");
    if (!FEATURES.includes(feature)) throw new HttpError(400, "알 수 없는 AI 기능이에요");
    const f = must(await d().from("ai_features").select("enabled").eq("code", feature).single()) as any;
    if (!f.enabled) throw new HttpError(409, "이 기능은 꺼져 있어요");
    const target = req(b.target, "target");
    const pend = must(await d().from("ai_requests").select("id,target").eq("feature", feature).eq("status", "pending")) as any[];
    const dup = pend.filter((x) => JSON.stringify(x.target) === JSON.stringify(target));
    if (dup.length) return { id: dup[0].id, duplicate: true };
    return must(await d().from("ai_requests").insert({ feature, target, note: b.note ?? null }).select("*").single());
  },
  async "ai.requests"(b) {
    return must(await d().from("ai_requests").select("*").in("status", b.status ? [b.status] : ["pending", "done"]).order("created_at", { ascending: false }).limit(100));
  },
  async "ai.cancel"(b) {
    must(await d().from("ai_requests").update({ status: "cancelled" }).eq("id", req(b.id, "id")).eq("status", "pending"));
    return { ok: true };
  },
  async "ai.outputs"(b) {
    let q = d().from("ai_outputs").select("*").order("created_at", { ascending: false }).limit(100);
    if (b.feature) q = q.eq("feature", b.feature);
    if (b.status) q = q.eq("status", b.status);
    return must(await q);
  },
  // 승인/반려/수정. 유사 문제는 승인하면 문제도 승인되고, 원하면 바로 재도전 문제로 지정
  async "ai.decide"(b) {
    const o = must(await d().from("ai_outputs").select("*").eq("id", req(b.id, "id")).single()) as any;
    const status = req(b.status, "status");
    must(await d().from("ai_outputs").update({ status, edited_output: b.edited_output ?? null, visible_to_child: !!b.visible_to_child, reviewed_at: now() }).eq("id", o.id));
    if (o.feature === "similar_gen") {
      const qids: string[] = (b.approve_question_ids ?? o.output?.question_ids ?? []) as string[];
      const all: string[] = o.output?.question_ids ?? [];
      if (status === "approved") {
        if (qids.length) must(await d().from("questions").update({ review_status: "approved" }).in("id", qids));
        const rej = all.filter((x) => !qids.includes(x));
        if (rej.length) must(await d().from("questions").update({ review_status: "rejected" }).in("id", rej));
      } else if (status === "rejected" && all.length) {
        must(await d().from("questions").update({ review_status: "rejected" }).in("id", all));
      }
    }
    if (o.feature === "weekly_report" && status === "approved") {
      // AI 코치 문구: 부모가 승인한 보고서의 첫 행동 문구·돌아보기 질문·다음 주 집중 행동을 아이 화면에 반영
      const coach = (b.edited_output ?? o.output)?.coach;
      if (coach) {
        for (const [subj, text] of Object.entries(coach.first_steps ?? {})) if (typeof text === "string" && text.trim()) must(await d().from("subject_settings").update({ first_step: text.trim().slice(0, 200) }).eq("subject", subj));
        const qs = Array.isArray(coach.questions) ? coach.questions.map((x: unknown) => String(x).slice(0, 200)).slice(0, 3) : [];
        must(await d().from("app_settings").upsert({ key: "coach", value: { week_start: o.target?.week_start ?? null, questions: qs, focus: coach.focus ? String(coach.focus).slice(0, 200) : null }, updated_at: now() }));
      }
    }
    if (o.feature === "essay_assist" || o.feature === "photo_assist") {
      // AI가 고른 오답 원인은 부모가 승인했을 때만 기록(부모 판단과 별도 칸)
      if (status === "approved") for (const c of (b.edited_output ?? o.output)?.causes ?? []) {
        if (c.wrong_item_id && c.cause) must(await d().from("error_causes").insert({ wrong_item_id: c.wrong_item_id, by: "ai", cause: c.cause, memo: c.memo ?? null }));
      }
    }
    return { ok: true };
  },
  // 보고서 근거 보기: 결론에 달린 refs를 원본 기록으로 풀어 준다
  // ref {t:"day",date} 하루 기록 / {t:"item",id} 일정 / {t:"answer",id} 문제 풀이(attempt_answer) / {t:"wrong",id} 오답
  async "ai.evidence"(b) {
    const refs = (Array.isArray(b.refs) ? b.refs : []).slice(0, 12);
    const out: any[] = [];
    for (const r of refs) {
      try {
        if (r.t === "day" && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date))) {
          const [note, items, ef, mood] = await Promise.all([
            d().from("daily_notes").select("tags,behavior,good,hard,note").eq("date", r.date).maybeSingle(),
            d().from("schedule_items").select("id,kind,subject,title,status,start_time,started_at,completed_at,self_started").eq("date", r.date).order("seq"),
            d().from("ef_observations").select("domain,level,delay_min,prompts,intervention,memo").eq("date", r.date),
            d().from("mood_logs").select("*").eq("date", r.date),
          ]);
          const ids = ((items.data ?? []) as any[]).map((i) => i.id);
          const evs = ids.length ? must(await d().from("item_events").select("schedule_item_id,kind,by,at").in("schedule_item_id", ids).order("at")) as any[] : [];
          out.push({ ref: r, day: { date: r.date, note: note.data, items: ((items.data ?? []) as any[]).map((i) => ({ ...i, events: evs.filter((e) => e.schedule_item_id === i.id).map((e) => e.kind) })), ef: ef.data, mood: mood.data } });
        } else if (r.t === "item") {
          const it = must(await d().from("schedule_items").select("id,date,kind,subject,title,status,start_time,started_at,completed_at,self_started,est_minutes,est_correct").eq("id", r.id).single());
          const evs = must(await d().from("item_events").select("kind,by,at,data").eq("schedule_item_id", r.id).order("at"));
          out.push({ ref: r, item: { ...(it as any), events: evs } });
        } else if (r.t === "answer") {
          const aa = must(await d().from("attempt_answers").select("id,attempt_id,question_id,answer,final_correct,needs_more,created_at").eq("id", r.id).single()) as any;
          const [q, att, sa] = await Promise.all([
            d().from("questions").select("subject,prompt,number,page,data").eq("id", aa.question_id).single(),
            d().from("attempts").select("kind,submitted_at").eq("id", aa.attempt_id).single(),
            d().from("solve_analyses").select("a,reasoning,answer_correct,solved_on").eq("attempt_answer_id", aa.id),
          ]);
          const ph = must(await d().from("attempt_photos").select("storage_path,question_id").eq("attempt_id", aa.attempt_id)) as any[];
          const mine = ph.filter((p) => !p.question_id || p.question_id === aa.question_id).slice(0, 3);
          const photos: string[] = [];
          for (const p of mine) { const u = await d().storage.from("photos").createSignedUrl(p.storage_path, 3600); if (u.data?.signedUrl) photos.push(u.data.signedUrl); }
          const qd = q.data as any;
          out.push({ ref: r, answer: { ...aa, kind: (att.data as any)?.kind, submitted_at: (att.data as any)?.submitted_at, question: { subject: qd?.subject, prompt: qd?.prompt, number: qd?.number, page: qd?.page, image: qd?.data?.image ?? null }, analyses: sa.data, photos } });
        } else if (r.t === "wrong") {
          const w = must(await d().from("wrong_items").select("id,subject,status,created_at,resolved_at,first_answer_id").eq("id", r.id).single());
          const [log, sa] = await Promise.all([
            d().from("wrong_status_log").select("to_status,actor,note,at").eq("wrong_item_id", r.id).order("at"),
            d().from("solve_analyses").select("attempt_kind,solved_on,answer_correct,reasoning,a").eq("wrong_item_id", r.id).order("created_at"),
          ]);
          out.push({ ref: r, wrong: { ...(w as any), log: log.data, analyses: sa.data } });
        }
      } catch (e) { out.push({ ref: r, error: String((e as Error).message) }); }
    }
    return out;
  },
  async "ai.settings"(b) {
    if (b.rows) must(await d().from("ai_features").upsert(b.rows));
    return must(await d().from("ai_features").select("*").order("code"));
  },
};

// ---------- Claude Code 작업자 ----------
export const worker: Record<string, H> = {
  async jobs(b) {
    let q = d().from("ai_requests").select("*").eq("status", "pending").order("created_at").limit(Math.min(Number(b.limit ?? 10), 20));
    if (b.id) q = d().from("ai_requests").select("*").eq("id", b.id);
    const rs = must(await q) as any[];
    const out = [];
    for (const r of rs) {
      try { out.push({ ...r, data: await jobData(r) }); } catch (e) { out.push({ ...r, error: String((e as Error).message) }); }
    }
    return out;
  },
  // 처리 지침 전체: docs/AI_처리지침.md (먼저 docs/출제지침_공통.md: 시윤 특성·해석 원칙·과목별 출제 기준, 12/13)
  //   12/13: error_type은 0-2 목록, 맞았지만 과정 오류는 reason에 '맞았지만 보완 추천', 영작 analysis.writing.meaning, 수학 similar_gen은 같은 개념·다른 조건
  // output 형식: photo_assist/essay_assist {items:[{attempt_answer_id?,question_id?,number?,suggest_correct,confidence,reason,feedback(시윤이에게 보내는 글, 반말),cause?,analysis}], causes?, summary}
  //   수학·과학·영작은 items[].analysis(풀이 분석 기준 12항목, 영작은 analysis.writing 추가)를 꼭 채움 → DB 트리거가 solve_analyses에 저장, 보고서가 참고
  //   items[].feedback은 부모 채점 화면 '시윤이에게 보여줄 한마디' 칸에 미리 채워진다
  // flag_reply {summary(부모용: 문제가 정말 이상한지), feedback(시윤이에게 보낼 답장, 반말), fix?(고칠 점)}
  // similar_gen {feedback(오답 피드백 칸에 미리 채움), questions:[{prompt,qtype,choices?,data?,difficulty,answer,explanation,intent,auto_gradable}]}
  // weekly_report {summary, learning_change, behavior_change, self_started[], unfinished[], needed_help[], wrong_patterns[], improved[], focus_next, mood_signals[], progress_check, suggestions[], coach:{first_steps:{subject:text}, questions[], focus}, thinking}
  //   thinking: solve_analyses로 쓰는 풀이 분석 {math?, science?, writing?} 각 {accuracy, reasoning_ok, lucky_correct[], sound_wrong[], error_types[], strategy, independence, retry, note}
  // 12/9부터 보고서 v:2 형식(docs/AI_처리지침.md 2장). 결론 F = {text, level:"사실"|"패턴"|"가설"|"유보", basis, refs:[{t,date|id,label}]}
  //   weekly v2: {v:2, period, summary, learning, exec, emotion, observations, strengths[], improvements[], next_watch[], thinking, coach}
  //   monthly v2: {v:2, period, profile, areas, gap[], thinking_style, exec_traits[], emotion_traits[], vs_last_month, next_month}
  // 12/12부터 보고서 v:3(지향 분석 원칙, docs/AI_처리지침.md 2장). 결론 C = {text, level:"사실"|"해석"|"관찰필요", area:"A".."G", src, basis, refs, cause, check, apply, measure}
  //   weekly v3: {v:3, period, summary, key[], patterns[], strengths[], difficulties[], errors[], exec:{types, items[]}, next:{keep[], change[], check[]}, thinking, coach}
  //   thinking.essay(사회·과학 서술형 쓰는 방식, 2-7b): {approach, structure, evidence_use, terms, coverage, own_words, revision, weak_items[], note}
  //   monthly v3: {v:3, period, overall, subjects[{subject, strengths[], weak[], apply[]}], solving[], exec[], error_fix[], meta[], vs_last:{improved[], kept[], stalled[], worse[], note}, methods:{effective[], adjust[]}, next:{priorities[], strategies[], watch[]}, thinking}
  // (예전) monthly_report: weekly_report와 같은 칸(coach 제외) + trend[{week, self_start, independent, accuracy, note}] (주별 추세, 숫자는 자료에서 계산), next_month[] (다음 달 집중할 것)
  async submit(b) {
    const r = must(await d().from("ai_requests").select("*").eq("id", req(b.request_id, "request_id")).single()) as any;
    if (r.status !== "pending") throw new HttpError(409, "이미 처리된 요청이에요");
    let output = req(b.output, "output");
    if (r.feature === "similar_gen") {
      const w = must(await d().from("wrong_items").select("question_id").eq("id", r.target.wrong_id).single()) as any;
      const src = must(await d().from("questions").select("subject,unit_id,concept_id,skill").eq("id", w.question_id).single()) as any;
      const ids: string[] = [];
      for (const q of output.questions ?? []) {
        const row = must(await d().from("questions").insert({ subject: src.subject, unit_id: src.unit_id, concept_id: src.concept_id, skill: src.skill, stage: "similar", qtype: q.qtype ?? "short", prompt: q.prompt, choices: q.choices ?? null, data: q.data ?? null, origin: "ai", difficulty: q.difficulty ?? null, similar_of: w.question_id, review_status: "draft" }).select("id").single()) as any;
        must(await d().from("question_keys").insert({ question_id: row.id, answer: q.answer ?? null, explanation: q.explanation ?? null, intent: q.intent ?? null, auto_gradable: q.auto_gradable !== false, verification: q.verification ?? null }));
        ids.push(row.id);
      }
      output = { ...output, question_ids: ids };
    }
    const o = must(await d().from("ai_outputs").insert({ feature: r.feature, target: r.target, output, status: "pending" }).select("id").single()) as any;
    must(await d().from("ai_requests").update({ status: "done", done_at: now(), ai_output_id: o.id }).eq("id", r.id));
    return { ai_output_id: o.id };
  },
};
