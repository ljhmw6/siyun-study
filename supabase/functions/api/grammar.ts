// 영어 문법 학습(85주제): 만화 → 개념 → 예문 → 확인 9문제(한 문제씩 바로 채점) → 영작
// 영작은 기존 영작(writing) 방식 그대로: 답을 내면 부모 채점 화면(+서술형 의견 요청)으로 간다.
// 정답·해설은 그 문제를 끝낸 뒤에만 내보낸다(풀기 전에는 절대 안 보냄).
import { db, HttpError, must, req, seoulToday } from "./shared.ts";
import { autoGrade, awardXp, coinNote, ensureWrongReview, kstDate, openWrong, Q_PUBLIC, withImages } from "./domain.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();

const L_COLS = "id,lesson_number,part_no,part_title,title,objectives,cartoon,cartoon_note,sections,source_ref,unit_id,version,review_status";

async function settings() {
  const s = must(await d().from("subject_settings").select("config").eq("subject", "grammar").maybeSingle()) as any;
  return { retryInPlace: s?.config?.retry_in_place !== false };
}

async function lessonQuestions(unitId: string | null) {
  if (!unitId) return { quiz: [] as any[], writing: [] as any[] };
  const qs = must(await d().from("questions").select(Q_PUBLIC + ",seq").eq("unit_id", unitId).eq("review_status", "approved").is("similar_of", null).order("seq")) as any[];
  const imgs = await withImages(qs);
  return { quiz: imgs.filter((q) => q.subject === "grammar"), writing: imgs.filter((q) => q.subject === "writing") };
}

// 정답을 사람이 읽는 글로
function answerText(q: any, key: any): string | null {
  const a = key?.answer ?? {};
  const ch: string[] = q.choices?.options ?? q.choices ?? [];
  if (a.correct !== undefined) return (Array.isArray(a.correct) ? a.correct : [a.correct]).map((i: number) => ch[i] ?? String(i)).join(", ");
  if (a.accept?.length) return String(a.accept[0]);
  if (a.map) return Object.entries(a.map).map(([k, v]) => `${k} → ${v}`).join(" / ");
  return null;
}

// 한 문제의 아이용 상태: 끝난 문제만 정답·해설을 붙인다
function quizState(q: any, st: any, key: any | null) {
  if (!st) return { done: false, tries: [] };
  const out: any = { done: !!st.done, tries: (st.tries ?? []).map((t: any) => ({ answer: t.answer, correct: t.correct })), correct_first: st.correct_first ?? null };
  if (st.done && key) { out.explanation = key.explanation ?? null; if (st.shown_answer) out.answer_text = answerText(q, key); }
  if (!st.done && (st.tries ?? []).length) out.concept = q.data?.concept ?? null;
  return out;
}

async function view(p: any) {
  const lesson = must(await d().from("grammar_lessons").select(L_COLS).eq("id", p.lesson_id).single()) as any;
  const { quiz, writing } = await lessonQuestions(lesson.unit_id);
  const keys = quiz.length ? must(await d().from("question_keys").select("question_id,answer,explanation").in("question_id", quiz.map((q) => q.id))) as any[] : [];
  const state: Record<string, unknown> = {};
  for (const q of quiz) state[q.id] = quizState(q, p.quiz?.[q.id], keys.find((k) => k.question_id === q.id) ?? null);
  // 영작 결과(기존 영작과 같은 표시: 확인 중 / 맞았어 / 다시 살펴보자)
  let writingResults: any[] = [];
  if (p.attempt_id && writing.length) {
    const rows = must(await d().from("attempt_answers").select("id,question_id,answer,auto_correct,needs_review,final_correct").eq("attempt_id", p.attempt_id).in("question_id", writing.map((q) => q.id))) as any[];
    const fb = rows.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", rows.map((r) => r.id)).eq("visible_to_child", true)) as any[] : [];
    writingResults = rows.map((r) => ({ question_id: r.question_id, answer: r.answer, correct: r.final_correct, pending: r.final_correct === null && r.needs_review, feedback: fb.filter((f) => f.attempt_answer_id === r.id).map((f) => f.body) }));
  }
  const { retryInPlace } = await settings();
  return {
    progress: { id: p.id, status: p.status, step: p.step, quiz_index: p.quiz_index, is_review: p.is_review, quiz_correct: p.quiz_correct, quiz_total: p.quiz_total, completed_at: p.completed_at, cartoon_seen: !!p.cartoon_seen_at, concept_seen: !!p.concept_seen_at },
    lesson: { ...lesson, unit_id: undefined, review_status: undefined },
    quiz, writing: p.is_review ? [] : writing, state, writingResults, retryInPlace,
  };
}

async function firstRuns() {
  return must(await d().from("grammar_progress").select("id,lesson_id,status,assignment_id,completed_at").eq("is_review", false)) as any[];
}

// 아직 안 끝난 첫 주제(승인된 것만, 번호 순)
async function currentLesson() {
  const lessons = must(await d().from("grammar_lessons").select("id,lesson_number,title,unit_id").eq("review_status", "approved").order("lesson_number")) as any[];
  const runs = await firstRuns();
  for (const l of lessons) {
    const r = runs.find((x) => x.lesson_id === l.id);
    if (!r || r.status !== "done") return { lesson: l, run: r ?? null, runs };
  }
  return { lesson: null, run: null, runs };
}

async function loadProgress(id: string) {
  return must(await d().from("grammar_progress").select("*").eq("id", req(id, "progress_id")).single()) as any;
}

export const grammarChild: Record<string, H> = {
  // 일정 칸을 열면: 이 칸에 붙은 주제가 있으면 그것, 없으면 아직 안 끝난 첫 주제를 붙인다.
  // 오늘 이미 새 주제를 하나 끝냈으면 새 주제를 붙이지 않는다(하루 신규 1개).
  async "grammar.open"(b) {
    const it = must(await d().from("schedule_items").select("id,date,subject,assignment_id,status,source,unit_id,title").eq("id", req(b.item_id, "item_id")).single()) as any;
    if (it.subject !== "grammar") throw new HttpError(400, "영어 문법 칸이 아니야");
    // 부모가 지정한 복습 칸: 그 주제를 복습으로 연다
    if (it.source === "parent" && it.unit_id && String(it.title).startsWith("영어 문법 복습")) {
      const l = must(await d().from("grammar_lessons").select("id").eq("unit_id", it.unit_id).single()) as any;
      return { ...(await grammarChild["grammar.review"]({ lesson_id: l.id }) as any), review_item: true };
    }
    if (it.assignment_id) {
      const p = must(await d().from("grammar_progress").select("*").eq("assignment_id", it.assignment_id).eq("is_review", false).maybeSingle()) as any;
      if (p) return await view(p);
    }
    const { lesson, run, runs } = await currentLesson();
    if (!lesson) return { empty: true };
    if (run?.assignment_id) {
      // 끝내지 못한 주제를 이 칸에서 이어서 한다
      must(await d().from("schedule_items").update({ assignment_id: run.assignment_id, unit_id: lesson.unit_id, title: `영어 문법 · ${lesson.lesson_number}. ${lesson.title}` }).eq("id", it.id));
      return await view(await loadProgress(run.id));
    }
    const today = seoulToday();
    if (runs.some((r) => r.status === "done" && r.completed_at && kstDate(r.completed_at) === today)) return { wait: true };
    const { quiz, writing } = await lessonQuestions(lesson.unit_id);
    if (quiz.length === 0) return { empty: true };
    const a = must(await d().from("assignments").insert({ subject: "grammar", unit_id: lesson.unit_id, title: `영어 문법 · ${lesson.lesson_number}. ${lesson.title}`, mode: "online", question_ids: [...quiz, ...writing].map((q) => q.id), due_date: it.date, auto: false }).select("id").single()) as any;
    must(await d().from("schedule_items").update({ assignment_id: a.id, unit_id: lesson.unit_id, title: `영어 문법 · ${lesson.lesson_number}. ${lesson.title}`, detail: "만화 · 개념 · 9문제 · 영작" }).eq("id", it.id));
    const full = must(await d().from("grammar_lessons").select("version").eq("id", lesson.id).single()) as any;
    const p = must(await d().from("grammar_progress").insert({ lesson_id: lesson.id, lesson_version: full.version, assignment_id: a.id, schedule_item_id: it.id, status: "learning", step: "cartoon", started_at: now() }).select("*").single()) as any;
    return await view(p);
  },

  // 다 끝낸 주제 목록(복습용)
  async "grammar.done_list"() {
    const runs = must(await d().from("grammar_progress").select("lesson_id,completed_at").eq("is_review", false).eq("status", "done").order("completed_at")) as any[];
    if (!runs.length) return [];
    const ls = must(await d().from("grammar_lessons").select("id,lesson_number,title,part_title").in("id", runs.map((r) => r.lesson_id))) as any[];
    return ls.sort((a, b) => a.lesson_number - b.lesson_number).map((l) => ({ ...l, completed_at: runs.find((r) => r.lesson_id === l.id)?.completed_at ?? null }));
  },

  // 복습: 끝낸 주제를 다시 본다(첫 기록과 따로 저장, 오답·코인 없음, 영작 없음)
  async "grammar.review"(b) {
    const lessonId = req(b.lesson_id, "lesson_id");
    const first = must(await d().from("grammar_progress").select("status").eq("lesson_id", lessonId).eq("is_review", false).maybeSingle()) as any;
    if (first?.status !== "done") throw new HttpError(400, "아직 끝내지 않은 주제야");
    const open = must(await d().from("grammar_progress").select("*").eq("lesson_id", lessonId).eq("is_review", true).neq("status", "done").order("created_at", { ascending: false }).limit(1)) as any[];
    if (open.length && !b.fresh) return await view(open[0]);
    const l = must(await d().from("grammar_lessons").select("version").eq("id", lessonId).single()) as any;
    const p = must(await d().from("grammar_progress").insert({ lesson_id: lessonId, lesson_version: l.version, is_review: true, status: "learning", step: "cartoon", started_at: now() }).select("*").single()) as any;
    return await view(p);
  },

  // 단계 이동 저장(새로고침·이탈 뒤 이어서 하기)
  async "grammar.step"(b) {
    const p = await loadProgress(b.progress_id);
    const step = String(req(b.step, "step"));
    if (!["cartoon", "concept", "examples", "quiz", "writing"].includes(step)) throw new HttpError(400, "단계가 이상해");
    const patch: any = { step, updated_at: now() };
    if (b.quiz_index !== undefined) patch.quiz_index = Math.max(0, Math.min(20, Number(b.quiz_index) || 0));
    if (step !== "cartoon" && !p.cartoon_seen_at) patch.cartoon_seen_at = now();
    if ((step === "examples" || step === "quiz" || step === "writing") && !p.concept_seen_at) patch.concept_seen_at = now();
    if (p.status === "not_started") patch.status = "learning";
    if (step === "quiz" && p.status === "learning") patch.status = "quiz";
    must(await d().from("grammar_progress").update(patch).eq("id", p.id));
    return { ok: true };
  },

  // 확인 문제 한 문제 제출 → 바로 채점
  async "grammar.answer"(b) {
    const p = await loadProgress(b.progress_id);
    const qid = req(b.question_id, "question_id");
    const lesson = must(await d().from("grammar_lessons").select("unit_id").eq("id", p.lesson_id).single()) as any;
    const { quiz } = await lessonQuestions(lesson.unit_id);
    const q = quiz.find((x) => x.id === qid);
    if (!q) throw new HttpError(400, "이 주제 문제가 아니야");
    const key = must(await d().from("question_keys").select("question_id,answer,explanation,auto_gradable").eq("question_id", qid).maybeSingle()) as any;
    const quizState0 = { ...(p.quiz ?? {}) };
    const st = { tries: [], ...(quizState0[qid] ?? {}) } as any;
    if (st.done) return { state: quizState(q, st, key), progress_status: p.status };
    if (b.answer === null || b.answer === undefined || String(b.answer).trim() === "") throw new HttpError(400, "답을 골라 줘");
    const g = autoGrade(q.qtype, key ?? null, b.answer);
    const correct = g.correct === true;
    st.tries = [...st.tries, { answer: b.answer, correct, at: now() }];
    if (st.tries.length === 1) st.correct_first = correct;
    const { retryInPlace } = await settings();
    const maxTries = retryInPlace ? 2 : 1;
    if (correct || st.tries.length >= maxTries) { st.done = true; st.shown_answer = !correct; }
    quizState0[qid] = st;
    const idx = quiz.findIndex((x) => x.id === qid);
    must(await d().from("grammar_progress").update({ quiz: quizState0, status: p.status === "done" ? "done" : "quiz", step: "quiz", quiz_index: idx, updated_at: now(), cartoon_seen_at: p.cartoon_seen_at ?? now(), concept_seen_at: p.concept_seen_at ?? now() }).eq("id", p.id));
    let coins: unknown[] = [];
    let finished = false;
    if (quiz.every((x) => quizState0[x.id]?.done) && !p.quiz_done_at) {
      finished = true;
      coins = await finishQuiz({ ...p, quiz: quizState0 }, quiz);
    }
    return { state: quizState(q, st, key), finished, coins };
  },

  // 영작 제출: 기존 영작과 같은 방식(부모 채점 + 서술형 의견 요청)
  async "grammar.submit_writing"(b) {
    const p = await loadProgress(b.progress_id);
    if (p.is_review) throw new HttpError(400, "복습에서는 영작을 내지 않아");
    if (!p.attempt_id) throw new HttpError(400, "확인 문제를 먼저 다 풀자");
    if (p.writing_submitted_at) throw new HttpError(409, "영작은 이미 냈어");
    const lesson = must(await d().from("grammar_lessons").select("unit_id").eq("id", p.lesson_id).single()) as any;
    const { writing } = await lessonQuestions(lesson.unit_id);
    const answers: { question_id: string; answer: string }[] = req(b.answers, "answers");
    for (const q of writing) {
      const a = answers.find((x) => x.question_id === q.id);
      if (!a || !String(a.answer ?? "").trim()) throw new HttpError(400, "문장을 다 써 줘");
    }
    for (const q of writing) {
      const a = answers.find((x) => x.question_id === q.id)!;
      must(await d().from("attempt_answers").insert({ attempt_id: p.attempt_id, question_id: q.id, answer: String(a.answer).trim().slice(0, 600), auto_correct: null, needs_review: true, final_correct: null }));
    }
    must(await d().from("attempts").update({ status: "submitted", submitted_at: now() }).eq("id", p.attempt_id));
    must(await d().from("grammar_progress").update({ writing_submitted_at: now(), completed_at: now(), status: "done", step: "writing", updated_at: now() }).eq("id", p.id));
    // 같은 주제를 붙였다가 끝내지 못한 예전 칸은 '이어서 함'으로 정리(코인 없음)
    if (p.assignment_id) {
      const olds = must(await d().from("schedule_items").select("id").eq("assignment_id", p.assignment_id).in("status", ["planned", "in_progress"]).neq("id", p.schedule_item_id ?? "00000000-0000-0000-0000-000000000000")) as any[];
      const keep = b.item_id ? String(b.item_id) : null;
      for (const o of olds) if (o.id !== keep) must(await d().from("schedule_items").update({ status: "skipped", detail: "다른 날 이어서 끝냄" }).eq("id", o.id));
    }
    const coins = await coinNote([["assignment_submit", await awardXp("assignment_submit", p.attempt_id)]]);
    return { ok: true, coins };
  },
};

// 9문제를 다 풀면: 첫 시도 기준으로 기존 기록(attempts·attempt_answers)에 남기고, 틀린 문제는 다른 과목처럼 오답으로 연다
async function finishQuiz(p: any, quiz: any[]) {
  const correctN = quiz.filter((q) => p.quiz[q.id]?.correct_first).length;
  if (p.is_review) {
    must(await d().from("grammar_progress").update({ quiz_done_at: now(), quiz_correct: correctN, quiz_total: quiz.length, status: "done", completed_at: now() }).eq("id", p.id));
    return [];
  }
  const att = must(await d().from("attempts").insert({ assignment_id: p.assignment_id, kind: "first", mode: "online", status: "in_progress" }).select("id").single()) as any;
  let anyWrong = false;
  for (const q of quiz) {
    const st = p.quiz[q.id];
    const first = st.tries[0];
    const row = must(await d().from("attempt_answers").insert({ attempt_id: att.id, question_id: q.id, answer: first.answer, auto_correct: first.correct, needs_review: false, final_correct: first.correct, graded_by: "auto", graded_at: first.at, self_solved: true }).select("id").single()) as any;
    if (!first.correct) {
      anyWrong = true;
      const wid = await openWrong(q.id, "grammar", row.id, "wrong_confirmed");
      const again = st.tries[1];
      const note = again ? (again.correct ? "그 자리에서 다시 풀어 맞힘" : "그 자리에서 다시 풀었지만 또 틀림 → 정답·해설 봄") : "바로 정답·해설 봄";
      must(await d().from("wrong_status_log").insert({ wrong_item_id: wid, from_status: "wrong_confirmed", to_status: "wrong_confirmed", actor: "system", note: `영어 문법: ${note}${q.data?.concept ? ` · 관련 개념: ${q.data.concept}` : ""}` }));
    }
  }
  must(await d().from("grammar_progress").update({ attempt_id: att.id, quiz_done_at: now(), quiz_correct: correctN, quiz_total: quiz.length, status: "writing", step: "writing" }).eq("id", p.id));
  const got: [string, number][] = [];
  if (correctN) got.push(["correct_first", await awardXp("correct_first", att.id, seoulToday(), correctN * 2)]);
  if (anyWrong) await ensureWrongReview();
  return await coinNote(got);
}

// ---------- 부모 ----------
export const grammarParent: Record<string, H> = {
  // 85주제 진행 현황 + 주제별 정답률 + 영작 원문 + 자주 틀리는 개념
  async "grammar.overview"() {
    // 12/28 처음 열 때 5~10초 걸리던 것: 조회 10여 번을 차례로 하던 것을 서로 상관없는 것끼리 묶어 한꺼번에 보낸다(왕복 3번)
    const [lessons, runs, wrongs, aiOut] = await Promise.all([
      d().from("grammar_lessons").select("id,lesson_number,part_no,part_title,title,unit_id,review_status,source_ref,cartoon").order("lesson_number").then(must),
      d().from("grammar_progress").select("id,lesson_id,is_review,status,step,quiz,quiz_correct,quiz_total,attempt_id,started_at,quiz_done_at,completed_at,schedule_item_id").order("created_at").then(must),
      // 문제 935개 id로 거르면 주소가 너무 길어 500(12/28 진도 계획 영어 문법 로딩만 됨) → 영어 문법·영작 오답을 통째로 받아 고른다
      d().from("wrong_items").select("id,question_id,status").in("subject", ["grammar", "writing"]).then(must),
      d().from("ai_outputs").select("output,status,created_at").eq("feature", "essay_assist").order("created_at", { ascending: false }).limit(200).then(must),
    ]) as any[][];
    const unitIds = lessons.map((l) => l.unit_id).filter(Boolean);
    const attIds = runs.map((r) => r.attempt_id).filter(Boolean);
    const itemIds = runs.map((r) => r.schedule_item_id).filter(Boolean);
    // 85주제 × 11문제 ≈ 935개라 한 번에 받으면 한 요청 최대 1000행에 걸릴 수 있다 → 주제 20개씩 나눠 받는다
    const chunks: string[][] = [];
    for (let i = 0; i < unitIds.length; i += 20) chunks.push(unitIds.slice(i, i + 20));
    const [qParts, aas, items] = await Promise.all([
      Promise.all(chunks.map((c) => d().from("questions").select("id,unit_id,subject,prompt,data,stage,qtype,choices,review_status").in("unit_id", c).order("seq").then(must))),
      attIds.length ? d().from("attempt_answers").select("id,attempt_id,question_id,answer,final_correct,needs_review,graded_at").in("attempt_id", attIds).then(must) : [],
      itemIds.length ? d().from("schedule_items").select("id,date").in("id", itemIds).then(must) : [],
    ]) as [any[][], any[], any[]];
    const qs: any[] = qParts.flat();
    const fbs = aas.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", aas.map((a) => a.id))) as any[] : [];
    const concepts: Record<string, { n: number; lessons: number[] }> = {};
    const out = lessons.map((l) => {
      const first = runs.find((r) => r.lesson_id === l.id && !r.is_review) ?? null;
      const reviews = runs.filter((r) => r.lesson_id === l.id && r.is_review);
      const lq = qs.filter((q) => q.unit_id === l.unit_id);
      const quiz = lq.filter((q) => q.subject === "grammar").map((q) => {
        const st = first?.quiz?.[q.id] ?? null;
        if (st && st.correct_first === false && q.data?.concept) { const c = (concepts[q.data.concept] ??= { n: 0, lessons: [] }); c.n++; if (!c.lessons.includes(l.lesson_number)) c.lessons.push(l.lesson_number); }
        return { id: q.id, prompt: q.prompt, choices: q.choices?.options ?? q.choices ?? null, level: q.data?.level ?? null, concept: q.data?.concept ?? null, tries: st?.tries ?? [], correct_first: st?.correct_first ?? null, wrong_status: wrongs.find((w) => w.question_id === q.id)?.status ?? null };
      });
      const writing = lq.filter((q) => q.subject === "writing").map((q) => {
        const a = first?.attempt_id ? aas.find((x) => x.attempt_id === first.attempt_id && x.question_id === q.id) : null;
        const ai = a ? aiOut.find((o) => (o.output?.items ?? []).some((it: any) => it.attempt_answer_id === a.id)) : null;
        const it = ai ? (ai.output.items as any[]).find((x) => x.attempt_answer_id === a!.id) : null;
        return { id: q.id, word: q.data?.word ?? null, task: q.prompt, answer: a?.answer ?? null, correct: a?.final_correct ?? null, pending: !!a && a.final_correct === null, feedback: a ? fbs.filter((f) => f.attempt_answer_id === a.id).map((f) => f.body) : [], ai: it ? { suggest_correct: it.suggest_correct, reason: it.reason, writing: it.analysis?.writing ?? null } : null };
      });
      return {
        id: l.id, n: l.lesson_number, part: l.part_no, part_title: l.part_title, title: l.title, review_status: l.review_status, source_ref: l.source_ref, cartoons: (l.cartoon ?? []).length,
        quiz_count: lq.filter((q) => q.subject === "grammar").length, writing_count: lq.filter((q) => q.subject === "writing").length,
        status: first?.status ?? "not_started", step: first?.step ?? null, date: items.find((i) => i.id === first?.schedule_item_id)?.date ?? null,
        started_at: first?.started_at ?? null, completed_at: first?.completed_at ?? null,
        quiz_correct: first?.quiz_correct ?? null, quiz_total: first?.quiz_total ?? null,
        reviews: reviews.map((r) => ({ status: r.status, quiz_correct: r.quiz_correct, quiz_total: r.quiz_total, completed_at: r.completed_at })),
        quiz, writing,
        needs_review: !!first && first.status === "done" && first.quiz_total ? (first.quiz_correct ?? 0) / first.quiz_total < 0.7 : false,
      };
    });
    return { lessons: out, weak_concepts: Object.entries(concepts).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.n - a.n).slice(0, 12) };
  },

  // 끝낸 주제를 다시 하도록 지정: 그 날짜에 복습 칸을 만든다(첫 기록은 그대로)
  async "grammar.assign_review"(b) {
    const l = must(await d().from("grammar_lessons").select("id,lesson_number,title,unit_id").eq("id", req(b.lesson_id, "lesson_id")).single()) as any;
    const date = b.date ?? seoulToday();
    must(await d().from("schedule_items").insert({ date, kind: "study", subject: "grammar", title: `영어 문법 복습 · ${l.lesson_number}. ${l.title}`, detail: "부모님이 다시 보자고 한 주제", unit_id: l.unit_id, minutes: 15, seq: 50, source: "parent" }));
    return { ok: true };
  },

  async "grammar.lesson_get"(b) {
    const l = must(await d().from("grammar_lessons").select("*").eq("id", req(b.id, "id")).single()) as any;
    const qs = l.unit_id ? must(await d().from("questions").select("*, question_keys(*)").eq("unit_id", l.unit_id).order("seq")) as any[] : [];
    return { lesson: l, questions: await withImages(qs) };
  },

  // 주제 승인: 주제 + 그 문제들을 함께 승인
  async "grammar.approve"(b) {
    const l = must(await d().from("grammar_lessons").select("id,unit_id").eq("id", req(b.id, "id")).single()) as any;
    const st = b.status === "rejected" ? "rejected" : b.status === "draft" ? "draft" : "approved";
    must(await d().from("grammar_lessons").update({ review_status: st, updated_at: now() }).eq("id", l.id));
    if (l.unit_id) must(await d().from("questions").update({ review_status: st }).eq("unit_id", l.unit_id).neq("review_status", "rejected"));
    return { ok: true };
  },
};
