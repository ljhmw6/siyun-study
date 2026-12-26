// 정보(19주 38회차, 주 2회 화 이산수학·논리 / 목 Python, 12/18 지향): 개념 → 같이 풀어 보기 → 확인 문제(한 문제씩 바로 채점) → 생각 쓰기·코드 실습
// 사회 회차 학습(social.ts)을 그대로 옮긴 것. 생각 쓰기·코드는 답을 내면 부모 채점 화면으로 간다.
// 코드 문제 = qtype 'essay' + data.code=true. 답은 시윤이가 쓴 파이썬 코드(앱 안 실행기로 data.tests를 돌려 본 뒤 낸다).
// 정답·해설은 그 문제를 끝낸 뒤에만 내보낸다(풀기 전에는 절대 안 보냄).
import { db, HttpError, must, req, seoulToday } from "./shared.ts";
import { autoGrade, awardXp, coinNote, ensureWrongReview, kstDate, openWrong, Q_PUBLIC, withImages } from "./domain.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();

const L_COLS = "id,lesson_number,week_no,kind,part_title,title,objectives,sections,source_ref,unit_id,version,review_status,supp_week";

async function settings() {
  const s = must(await d().from("subject_settings").select("config").eq("subject", "info").maybeSingle()) as any;
  return { retryInPlace: s?.config?.retry_in_place !== false };
}

async function lessonQuestions(unitId: string | null) {
  if (!unitId) return { quiz: [] as any[], writing: [] as any[] };
  const qs = must(await d().from("questions").select(Q_PUBLIC + ",seq").eq("unit_id", unitId).eq("review_status", "approved").is("similar_of", null).order("seq")) as any[];
  const imgs = await withImages(qs);
  return { quiz: imgs.filter((q) => q.qtype !== "essay"), writing: imgs.filter((q) => q.qtype === "essay") };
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
  const lesson = must(await d().from("info_lessons").select(L_COLS).eq("id", p.lesson_id).single()) as any;
  const { quiz, writing } = await lessonQuestions(lesson.unit_id);
  const keys = quiz.length ? must(await d().from("question_keys").select("question_id,answer,explanation").in("question_id", quiz.map((q) => q.id))) as any[] : [];
  const state: Record<string, unknown> = {};
  for (const q of quiz) state[q.id] = quizState(q, p.quiz?.[q.id], keys.find((k) => k.question_id === q.id) ?? null);
  // 서술형 결과(확인 중 / 맞았어 / 다시 살펴보자)
  let writingResults: any[] = [];
  if (p.attempt_id && writing.length) {
    const rows = must(await d().from("attempt_answers").select("id,question_id,answer,auto_correct,needs_review,final_correct").eq("attempt_id", p.attempt_id).in("question_id", writing.map((q) => q.id))) as any[];
    const fb = rows.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", rows.map((r) => r.id)).eq("visible_to_child", true)) as any[] : [];
    writingResults = rows.map((r) => ({ question_id: r.question_id, answer: r.answer, correct: r.final_correct, pending: r.final_correct === null && r.needs_review, feedback: fb.filter((f) => f.attempt_answer_id === r.id).map((f) => f.body) }));
  }
  const { retryInPlace } = await settings();
  return {
    progress: { id: p.id, status: p.status, step: p.step, quiz_index: p.quiz_index, is_review: p.is_review, quiz_correct: p.quiz_correct, quiz_total: p.quiz_total, completed_at: p.completed_at, concept_seen: !!p.concept_seen_at },
    lesson: { ...lesson, unit_id: undefined, review_status: undefined },
    quiz, writing: p.is_review ? [] : writing, state, writingResults, retryInPlace,
  };
}

// 일정 칸 제목: "정보 · 1주차 수학 · 명제와 논리"
function titleOf(l: any) { return `정보 · ${l.week_no}주차 ${l.kind === "python" ? "Python" : "수학"} · ${l.title}`; }

async function firstRuns() {
  return must(await d().from("info_progress").select("id,lesson_id,status,assignment_id,completed_at").eq("is_review", false)) as any[];
}

// 아직 안 끝난 첫 주제(승인된 것만, 번호 순)
async function currentLesson() {
  const lessons = must(await d().from("info_lessons").select("id,lesson_number,week_no,kind,title,unit_id").eq("review_status", "approved").is("supp_week", null).order("lesson_number")) as any[];
  const ids = new Set(lessons.map((l) => l.id));
  const runs = (await firstRuns()).filter((r) => ids.has(r.lesson_id)); // 토요일 보충은 '하루 새 회차 1개'에 세지 않는다
  for (const l of lessons) {
    const r = runs.find((x) => x.lesson_id === l.id);
    if (!r || r.status !== "done") return { lesson: l, run: r ?? null, runs };
  }
  return { lesson: null, run: null, runs };
}

async function loadProgress(id: string) {
  return must(await d().from("info_progress").select("*").eq("id", req(id, "progress_id")).single()) as any;
}

export const infoChild: Record<string, H> = {
  // 일정 칸을 열면: 이 칸에 붙은 주제가 있으면 그것, 없으면 아직 안 끝난 첫 주제를 붙인다.
  // 오늘 이미 새 주제를 하나 끝냈으면 새 주제를 붙이지 않는다(하루 신규 1개).
  async "info.open"(b) {
    const it = must(await d().from("schedule_items").select("id,date,subject,assignment_id,status,source,unit_id,title").eq("id", req(b.item_id, "item_id")).single()) as any;
    if (it.subject !== "info") throw new HttpError(400, "정보 칸이 아니야");
    // 부모가 지정한 복습 칸: 그 주제를 복습으로 연다
    if (it.source === "parent" && it.unit_id && String(it.title).startsWith("정보 복습")) {
      const l = must(await d().from("info_lessons").select("id").eq("unit_id", it.unit_id).single()) as any;
      return { ...(await infoChild["info.review"]({ lesson_id: l.id }) as any), review_item: true };
    }
    if (it.assignment_id) {
      const p = must(await d().from("info_progress").select("*").eq("assignment_id", it.assignment_id).eq("is_review", false).maybeSingle()) as any;
      if (p) return await view(p);
    }
    // 토요일 보충 칸(정답률 80% 미만인 주, 예약 작업이 만든 것): 그 주 학습 자료 다시 보기 + 새 문제
    if (it.source === "ai" && it.unit_id && String(it.title).startsWith("정보 보충")) return await openSupplement(it);
    const { lesson, run, runs } = await currentLesson();
    if (!lesson) return { empty: true };
    if (run?.assignment_id) {
      // 끝내지 못한 주제를 이 칸에서 이어서 한다
      must(await d().from("schedule_items").update({ assignment_id: run.assignment_id, unit_id: lesson.unit_id, title: titleOf(lesson) }).eq("id", it.id));
      return await view(await loadProgress(run.id));
    }
    const today = seoulToday();
    if (runs.some((r) => r.status === "done" && r.completed_at && kstDate(r.completed_at) === today)) return { wait: true };
    const { quiz, writing } = await lessonQuestions(lesson.unit_id);
    if (quiz.length === 0) return { empty: true };
    const a = must(await d().from("assignments").insert({ subject: "info", unit_id: lesson.unit_id, title: titleOf(lesson), mode: "online", question_ids: [...quiz, ...writing].map((q) => q.id), due_date: it.date, auto: false }).select("id").single()) as any;
    must(await d().from("schedule_items").update({ assignment_id: a.id, unit_id: lesson.unit_id, title: titleOf(lesson), detail: lesson.kind === "python" ? "개념 · 같이 풀어 보기 · 확인 문제 · 코드 실습" : "개념 · 같이 풀어 보기 · 확인 문제 · 생각 쓰기" }).eq("id", it.id));
    const full = must(await d().from("info_lessons").select("version").eq("id", lesson.id).single()) as any;
    const p = must(await d().from("info_progress").insert({ lesson_id: lesson.id, lesson_version: full.version, assignment_id: a.id, schedule_item_id: it.id, status: "learning", step: "concept", started_at: now() }).select("*").single()) as any;
    return await view(p);
  },

  // 다 끝낸 주제 목록(복습용)
  async "info.done_list"() {
    const runs = must(await d().from("info_progress").select("lesson_id,completed_at").eq("is_review", false).eq("status", "done").order("completed_at")) as any[];
    if (!runs.length) return [];
    const ls = must(await d().from("info_lessons").select("id,lesson_number,title,part_title").in("id", runs.map((r) => r.lesson_id)).is("supp_week", null)) as any[];
    return ls.sort((a, b) => a.lesson_number - b.lesson_number).map((l) => ({ ...l, completed_at: runs.find((r) => r.lesson_id === l.id)?.completed_at ?? null }));
  },

  // 복습: 끝낸 회차를 다시 본다(첫 기록과 따로 저장, 오답·코인 없음, 서술형 없음)
  async "info.review"(b) {
    const lessonId = req(b.lesson_id, "lesson_id");
    const first = must(await d().from("info_progress").select("status").eq("lesson_id", lessonId).eq("is_review", false).maybeSingle()) as any;
    if (first?.status !== "done") throw new HttpError(400, "아직 끝내지 않은 회차야");
    const open = must(await d().from("info_progress").select("*").eq("lesson_id", lessonId).eq("is_review", true).neq("status", "done").order("created_at", { ascending: false }).limit(1)) as any[];
    if (open.length && !b.fresh) return await view(open[0]);
    const l = must(await d().from("info_lessons").select("version").eq("id", lessonId).single()) as any;
    const p = must(await d().from("info_progress").insert({ lesson_id: lessonId, lesson_version: l.version, is_review: true, status: "learning", step: "concept", started_at: now() }).select("*").single()) as any;
    return await view(p);
  },

  // 단계 이동 저장(새로고침·이탈 뒤 이어서 하기)
  async "info.step"(b) {
    const p = await loadProgress(b.progress_id);
    const step = String(req(b.step, "step"));
    if (!["concept", "example", "quiz", "essay"].includes(step)) throw new HttpError(400, "단계가 이상해");
    const patch: any = { step, updated_at: now() };
    if (b.quiz_index !== undefined) patch.quiz_index = Math.max(0, Math.min(20, Number(b.quiz_index) || 0));
    if ((step === "example" || step === "quiz" || step === "essay") && !p.concept_seen_at) patch.concept_seen_at = now();
    if (p.status === "not_started") patch.status = "learning";
    if (step === "quiz" && p.status === "learning") patch.status = "quiz";
    must(await d().from("info_progress").update(patch).eq("id", p.id));
    return { ok: true };
  },

  // 확인 문제 한 문제 제출 → 바로 채점
  async "info.answer"(b) {
    const p = await loadProgress(b.progress_id);
    const qid = req(b.question_id, "question_id");
    const lesson = must(await d().from("info_lessons").select("unit_id").eq("id", p.lesson_id).single()) as any;
    const { quiz } = await lessonQuestions(lesson.unit_id);
    const q = quiz.find((x) => x.id === qid);
    if (!q) throw new HttpError(400, "이 회차 문제가 아니야");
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
    must(await d().from("info_progress").update({ quiz: quizState0, status: p.status === "done" ? "done" : "quiz", step: "quiz", quiz_index: idx, updated_at: now(), concept_seen_at: p.concept_seen_at ?? now() }).eq("id", p.id));
    let coins: unknown[] = [];
    let finished = false;
    if (quiz.every((x) => quizState0[x.id]?.done) && !p.quiz_done_at) {
      finished = true;
      coins = await finishQuiz({ ...p, quiz: quizState0 }, quiz);
    }
    return { state: quizState(q, st, key), finished, coins };
  },

  // 서술형 제출: 부모 채점 + 서술형 의견 요청(과학 서술형과 같은 방식)
  async "info.submit_essay"(b) {
    const p = await loadProgress(b.progress_id);
    if (p.is_review) throw new HttpError(400, "복습에서는 서술형을 내지 않아");
    if (!p.attempt_id) throw new HttpError(400, "확인 문제를 먼저 다 풀자");
    if (p.writing_submitted_at) throw new HttpError(409, "서술형은 이미 냈어");
    const lesson = must(await d().from("info_lessons").select("unit_id").eq("id", p.lesson_id).single()) as any;
    const { writing } = await lessonQuestions(lesson.unit_id);
    const answers: { question_id: string; answer: string }[] = req(b.answers, "answers");
    for (const q of writing) {
      const a = answers.find((x) => x.question_id === q.id);
      if (!a || !String(a.answer ?? "").trim()) throw new HttpError(400, "모든 문제를 다 써 줘");
    }
    for (const q of writing) {
      const a = answers.find((x) => x.question_id === q.id)!;
      must(await d().from("attempt_answers").insert({ attempt_id: p.attempt_id, question_id: q.id, answer: String(a.answer).replace(/\s+$/, "").slice(0, 6000), auto_correct: null, needs_review: true, final_correct: null }));
    }
    must(await d().from("attempts").update({ status: "submitted", submitted_at: now() }).eq("id", p.attempt_id));
    must(await d().from("info_progress").update({ writing_submitted_at: now(), completed_at: now(), status: "done", step: "essay", updated_at: now() }).eq("id", p.id));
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

// 8문제를 다 풀면: 첫 시도 기준으로 기존 기록(attempts·attempt_answers)에 남기고, 틀린 문제는 다른 과목처럼 오답으로 연다
async function finishQuiz(p: any, quiz: any[]) {
  const correctN = quiz.filter((q) => p.quiz[q.id]?.correct_first).length;
  if (p.is_review) {
    must(await d().from("info_progress").update({ quiz_done_at: now(), quiz_correct: correctN, quiz_total: quiz.length, status: "done", completed_at: now() }).eq("id", p.id));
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
      const wid = await openWrong(q.id, "info", row.id, "wrong_confirmed");
      const again = st.tries[1];
      const note = again ? (again.correct ? "그 자리에서 다시 풀어 맞힘" : "그 자리에서 다시 풀었지만 또 틀림 → 정답·해설 봄") : "바로 정답·해설 봄";
      must(await d().from("wrong_status_log").insert({ wrong_item_id: wid, from_status: "wrong_confirmed", to_status: "wrong_confirmed", actor: "system", note: `정보: ${note}${q.data?.concept ? ` · 관련 개념: ${q.data.concept}` : ""}` }));
    }
  }
  const lesson = must(await d().from("info_lessons").select("unit_id").eq("id", p.lesson_id).single()) as any;
  const noWriting = (await lessonQuestions(lesson.unit_id)).writing.length === 0;
  if (noWriting) {
    // 실습이 없는 회차(토요일 보충): 확인 문제를 다 풀면 끝
    // 모두 자동 채점이라 부모 채점 목록에 올리지 않는다(바로 채점 끝)
    must(await d().from("attempts").update({ status: "graded", submitted_at: now(), graded_at: now() }).eq("id", att.id));
    must(await d().from("info_progress").update({ attempt_id: att.id, quiz_done_at: now(), quiz_correct: correctN, quiz_total: quiz.length, status: "done", step: "quiz", completed_at: now() }).eq("id", p.id));
  } else must(await d().from("info_progress").update({ attempt_id: att.id, quiz_done_at: now(), quiz_correct: correctN, quiz_total: quiz.length, status: "essay", step: "essay" }).eq("id", p.id));
  const got: [string, number][] = [];
  if (correctN) got.push(["correct_first", await awardXp("correct_first", att.id, seoulToday(), correctN * 2)]);
  if (noWriting) got.push(["assignment_submit", await awardXp("assignment_submit", att.id)]);
  if (anyWrong) await ensureWrongReview();
  return await coinNote(got);
}

// 토요일 보충 칸 열기: 처음이면 과제·진행 기록을 만든다(정규 회차 순서와 따로)
async function openSupplement(it: any) {
  const l = must(await d().from("info_lessons").select("id,unit_id,version,title").eq("unit_id", it.unit_id).not("supp_week", "is", null).single()) as any;
  const old = must(await d().from("info_progress").select("*").eq("lesson_id", l.id).eq("is_review", false).maybeSingle()) as any;
  if (old) {
    if (!it.assignment_id && old.assignment_id) must(await d().from("schedule_items").update({ assignment_id: old.assignment_id }).eq("id", it.id));
    return await view(old);
  }
  const { quiz } = await lessonQuestions(l.unit_id);
  if (!quiz.length) return { empty: true };
  const a = must(await d().from("assignments").insert({ subject: "info", unit_id: l.unit_id, title: it.title, mode: "online", question_ids: quiz.map((q) => q.id), due_date: it.date, auto: false }).select("id").single()) as any;
  must(await d().from("schedule_items").update({ assignment_id: a.id }).eq("id", it.id));
  const p = must(await d().from("info_progress").insert({ lesson_id: l.id, lesson_version: l.version, assignment_id: a.id, schedule_item_id: it.id, status: "learning", step: "concept", started_at: now() }).select("*").single()) as any;
  return await view(p);
}

// 주(월~일, 서울)별 확인 문제 첫 시도 정답률(정규 회차만). 80% 미만이면 토요일 보충
function mondayOf(iso: string) { const t = new Date(iso + "T00:00:00Z"); const wd = (t.getUTCDay() + 6) % 7; return new Date(t.getTime() - wd * 864e5).toISOString().slice(0, 10); }

// ---------- 부모 ----------
export const infoParent: Record<string, H> = {
  // 60회차 진행 현황 + 회차별 정답률 + 서술형 원문 + 자주 틀리는 개념
  async "info.overview"() {
    const lessons = must(await d().from("info_lessons").select("id,lesson_number,week_no,kind,part_title,title,unit_id,review_status,source_ref,supp_week").order("lesson_number")) as any[];
    const runs = must(await d().from("info_progress").select("id,lesson_id,is_review,status,step,quiz,quiz_correct,quiz_total,attempt_id,started_at,quiz_done_at,completed_at,schedule_item_id").order("created_at")) as any[];
    const unitIds = lessons.map((l) => l.unit_id).filter(Boolean);
    const qs = unitIds.length ? must(await d().from("questions").select("id,unit_id,subject,prompt,data,stage,qtype,choices,review_status").in("unit_id", unitIds)) as any[] : [];
    const attIds = runs.map((r) => r.attempt_id).filter(Boolean);
    const aas = attIds.length ? must(await d().from("attempt_answers").select("id,attempt_id,question_id,answer,final_correct,needs_review,graded_at").in("attempt_id", attIds)) as any[] : [];
    const wqIds = qs.filter((q) => q.qtype === "essay").map((q) => q.id);
    const aiOut = wqIds.length ? must(await d().from("ai_outputs").select("output,status,created_at").eq("feature", "essay_assist").order("created_at", { ascending: false }).limit(200)) as any[] : [];
    const fbs = aas.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", aas.map((a) => a.id))) as any[] : [];
    // 문제가 수백 개라 id 목록으로 거르면 주소가 너무 길어진다 → 정보 과목 오답을 통째로 받아 고른다
    const wrongs = qs.length ? must(await d().from("wrong_items").select("id,question_id,status").eq("subject", "info")) as any[] : [];
    const items = runs.length ? must(await d().from("schedule_items").select("id,date").in("id", runs.map((r) => r.schedule_item_id).filter(Boolean).concat(["00000000-0000-0000-0000-000000000000"]))) as any[] : [];
    const concepts: Record<string, { n: number; lessons: number[] }> = {};
    const out = lessons.map((l) => {
      const first = runs.find((r) => r.lesson_id === l.id && !r.is_review) ?? null;
      const reviews = runs.filter((r) => r.lesson_id === l.id && r.is_review);
      const lq = qs.filter((q) => q.unit_id === l.unit_id);
      const quiz = lq.filter((q) => q.qtype !== "essay").map((q) => {
        const st = first?.quiz?.[q.id] ?? null;
        if (st && st.correct_first === false && q.data?.concept) { const c = (concepts[q.data.concept] ??= { n: 0, lessons: [] }); c.n++; if (!c.lessons.includes(l.lesson_number)) c.lessons.push(l.lesson_number); }
        return { id: q.id, prompt: q.prompt, choices: q.choices?.options ?? q.choices ?? null, level: q.data?.level ?? null, concept: q.data?.concept ?? null, tries: st?.tries ?? [], correct_first: st?.correct_first ?? null, wrong_status: wrongs.find((w) => w.question_id === q.id)?.status ?? null };
      });
      const writing = lq.filter((q) => q.qtype === "essay").map((q) => {
        const a = first?.attempt_id ? aas.find((x) => x.attempt_id === first.attempt_id && x.question_id === q.id) : null;
        const ai = a ? aiOut.find((o) => (o.output?.items ?? []).some((it: any) => it.attempt_answer_id === a.id)) : null;
        const it = ai ? (ai.output.items as any[]).find((x) => x.attempt_answer_id === a!.id) : null;
        return { id: q.id, word: null, task: q.prompt, code: !!q.data?.code, tests: q.data?.tests ?? [], starter: q.data?.starter ?? null, answer: a?.answer ?? null, correct: a?.final_correct ?? null, pending: !!a && a.final_correct === null, feedback: a ? fbs.filter((f) => f.attempt_answer_id === a.id).map((f) => f.body) : [], ai: it ? { suggest_correct: it.suggest_correct, reason: it.reason, writing: it.analysis?.writing ?? null } : null };
      });
      return {
        id: l.id, n: l.lesson_number, week: l.week_no, supp_week: l.supp_week ?? null, kind: l.kind, part_title: l.part_title, title: l.title, review_status: l.review_status, source_ref: l.source_ref,
        quiz_count: lq.filter((q) => q.qtype !== "essay").length, writing_count: lq.filter((q) => q.qtype === "essay").length,
        status: first?.status ?? "not_started", step: first?.step ?? null, date: items.find((i) => i.id === first?.schedule_item_id)?.date ?? null,
        started_at: first?.started_at ?? null, completed_at: first?.completed_at ?? null,
        quiz_correct: first?.quiz_correct ?? null, quiz_total: first?.quiz_total ?? null,
        reviews: reviews.map((r) => ({ status: r.status, quiz_correct: r.quiz_correct, quiz_total: r.quiz_total, completed_at: r.completed_at })),
        quiz, writing,
        needs_review: !!first && first.status === "done" && first.quiz_total ? (first.quiz_correct ?? 0) / first.quiz_total < 0.7 : false,
      };
    });
    // 주별 정답률(정규 회차 첫 시도) + 그 주 토요일 보충
    const cfg = must(await d().from("app_settings").select("value").eq("key", "info_supp").maybeSingle()) as any;
    const pass = Number(cfg?.value?.pass ?? 80);
    const wk: Record<string, { correct: number; total: number; lessons: number[] }> = {};
    for (const l of lessons) {
      if (l.supp_week) continue;
      const r = runs.find((x) => x.lesson_id === l.id && !x.is_review);
      if (!r?.quiz_done_at || !r.quiz_total) continue;
      const w = (wk[mondayOf(kstDate(r.quiz_done_at))] ??= { correct: 0, total: 0, lessons: [] });
      w.correct += r.quiz_correct ?? 0; w.total += r.quiz_total; w.lessons.push(l.lesson_number);
    }
    const weeks = Object.entries(wk).sort(([a], [b]) => b.localeCompare(a)).map(([mon, w]) => {
      const sl = out.find((x) => x.supp_week === mon);
      return { week_start: mon, ...w, rate: Math.round((100 * w.correct) / w.total), supp: sl ? { id: sl.id, status: sl.status, quiz_correct: sl.quiz_correct, quiz_total: sl.quiz_total } : null };
    });
    return { lessons: out, weeks, pass, supp_on: cfg?.value?.on !== false, weak_concepts: Object.entries(concepts).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.n - a.n).slice(0, 12) };
  },

  // 끝낸 주제를 다시 하도록 지정: 그 날짜에 복습 칸을 만든다(첫 기록은 그대로)
  async "info.assign_review"(b) {
    const l = must(await d().from("info_lessons").select("id,lesson_number,week_no,kind,title,unit_id").eq("id", req(b.lesson_id, "lesson_id")).single()) as any;
    const date = b.date ?? seoulToday();
    must(await d().from("schedule_items").insert({ date, kind: "study", subject: "info", title: `정보 복습 · ${l.week_no}주차 ${l.kind === "python" ? "Python" : "수학"} ${l.title}`, detail: "부모님이 다시 보자고 한 회차", unit_id: l.unit_id, minutes: 20, seq: 50, source: "parent" }));
    return { ok: true };
  },

  // 토요일 보충 켜기/끄기
  async "info.supp_set"(b) {
    const cur = must(await d().from("app_settings").select("value").eq("key", "info_supp").maybeSingle()) as any;
    const value = { pass: 80, ...(cur?.value ?? {}), on: !!b.on };
    must(await d().from("app_settings").upsert({ key: "info_supp", value, updated_at: now() }));
    return value;
  },

  async "info.lesson_get"(b) {
    const l = must(await d().from("info_lessons").select("*").eq("id", req(b.id, "id")).single()) as any;
    const qs = l.unit_id ? must(await d().from("questions").select("*, question_keys(*)").eq("unit_id", l.unit_id).order("seq")) as any[] : [];
    return { lesson: l, questions: await withImages(qs) };
  },

  // 주제 승인: 주제 + 그 문제들을 함께 승인
  async "info.approve"(b) {
    const l = must(await d().from("info_lessons").select("id,unit_id").eq("id", req(b.id, "id")).single()) as any;
    const st = b.status === "rejected" ? "rejected" : b.status === "draft" ? "draft" : "approved";
    must(await d().from("info_lessons").update({ review_status: st, updated_at: now() }).eq("id", l.id));
    if (l.unit_id) must(await d().from("questions").update({ review_status: st }).eq("unit_id", l.unit_id).neq("review_status", "rejected"));
    return { ok: true };
  },
};
