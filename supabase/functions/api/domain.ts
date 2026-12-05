import { addDays, db, HttpError, must, normalize, REVIEW_INTERVALS, seoulToday } from "./shared.ts";

// ---------- 경험치 ----------
export async function awardXp(code: string, ref: string, date = seoulToday(), override?: number) {
  const d = db();
  const rule = must(await d.from("xp_rules").select("*").eq("code", code).maybeSingle()) as any;
  if (!rule) return 0;
  const xp = override ?? rule.xp;
  if (rule.daily_cap) {
    const rows = must(await d.from("xp_events").select("xp").eq("code", code).eq("date", date)) as any[];
    const sum = rows.reduce((s, r) => s + r.xp, 0);
    if (sum >= rule.daily_cap) return 0;
  }
  const res = await d.from("xp_events").insert({ date, code, xp, ref });
  if (res.error) return 0; // 같은 ref 중복이면 무시
  return xp;
}

// ---------- 채점 ----------
export type Key = { answer: any; auto_gradable: boolean };
export function autoGrade(qtype: string, key: Key | null, answer: any): { correct: boolean | null; needsReview: boolean } {
  if (!key || !key.auto_gradable || qtype === "essay" || qtype === "paper") return { correct: null, needsReview: true };
  const a = key.answer ?? {};
  if (a.correct !== undefined) {
    const want = Array.isArray(a.correct) ? [...a.correct].sort() : [a.correct];
    const got = Array.isArray(answer) ? [...answer].sort() : [answer];
    return { correct: JSON.stringify(want.map(Number)) === JSON.stringify(got.map(Number)), needsReview: false };
  }
  if (a.accept) {
    const n = normalize(answer);
    const ok = (a.accept as string[]).some((x) => {
      if (normalize(x) === n) return true;
      const nx = Number(String(x).replace(/,/g, "")), na = Number(String(answer ?? "").replace(/,/g, "").trim());
      return !isNaN(nx) && !isNaN(na) && String(answer ?? "").trim() !== "" && nx === na;
    });
    return { correct: ok, needsReview: false };
  }
  if (a.map) {
    const m = a.map as Record<string, string>;
    const got = (answer ?? {}) as Record<string, string>;
    return { correct: Object.keys(m).every((k) => got[k] === m[k]), needsReview: false };
  }
  if (a.steps) {
    const steps = a.steps as string[][];
    const got = (answer ?? []) as string[];
    return { correct: steps.every((acc, i) => acc.some((x) => normalize(x) === normalize(got[i]))), needsReview: false };
  }
  return { correct: null, needsReview: true };
}

// ---------- 오답 상태 ----------
export async function setWrongStatus(wrongId: string, to: string, actor: "child" | "parent" | "system", note?: string, patch: Record<string, unknown> = {}) {
  const d = db();
  const cur = must(await d.from("wrong_items").select("status").eq("id", wrongId).single()) as any;
  must(await d.from("wrong_items").update({ status: to, updated_at: new Date().toISOString(), ...patch }).eq("id", wrongId));
  must(await d.from("wrong_status_log").insert({ wrong_item_id: wrongId, from_status: cur.status, to_status: to, actor, note }));
}

export async function openWrong(questionId: string, subject: string, firstAnswerId: string, status: "grading" | "wrong_confirmed") {
  const d = db();
  // 같은 문제의 열린 오답이 있으면 새로 만들지 않는다
  const open = must(await d.from("wrong_items").select("id,status").eq("question_id", questionId).not("status", "in", "(resolved,retained)").limit(1)) as any[];
  if (open.length) return open[0].id as string;
  const row = must(await d.from("wrong_items").insert({ question_id: questionId, subject, status, first_answer_id: firstAnswerId }).select("id").single()) as any;
  must(await d.from("wrong_status_log").insert({ wrong_item_id: row.id, from_status: null, to_status: status, actor: "system", note: "최초 풀이 오답" }));
  return row.id as string;
}

// 해결 확인 → 누적 복습 일정(3일, 7일, 21일)
export async function markResolved(wrongId: string, actor: "parent" | "system", note?: string) {
  const d = db();
  const today = seoulToday();
  await setWrongStatus(wrongId, "resolved", actor, note, { resolved_at: new Date().toISOString(), review_stage: 0, next_review_date: addDays(today, REVIEW_INTERVALS[0]) });
  must(await d.from("review_schedule").insert({ wrong_item_id: wrongId, due_date: addDays(today, REVIEW_INTERVALS[0]), interval_days: REVIEW_INTERVALS[0] }));
  await awardXp("wrong_fixed", wrongId);
}

// 재풀이 결과 반영
export async function applyRetryResult(wrongId: string, correct: boolean, actor: "parent" | "system") {
  const d = db();
  const w = must(await d.from("wrong_items").select("*").eq("id", wrongId).single()) as any;
  if (w.status === "reviewing") {
    // 누적 복습 결과
    const pending = must(await d.from("review_schedule").select("*").eq("wrong_item_id", wrongId).eq("result", "pending").order("due_date").limit(1)) as any[];
    if (pending.length) must(await d.from("review_schedule").update({ result: correct ? "correct" : "wrong", done_at: new Date().toISOString() }).eq("id", pending[0].id));
    if (correct) {
      const stage = w.review_stage + 1;
      await awardXp("review_kept", `${wrongId}:${stage}`);
      if (stage >= REVIEW_INTERVALS.length) {
        await setWrongStatus(wrongId, "retained", actor, "누적 복습 모두 통과", { review_stage: stage, next_review_date: null });
      } else {
        const next = addDays(seoulToday(), REVIEW_INTERVALS[stage]);
        must(await d.from("review_schedule").insert({ wrong_item_id: wrongId, due_date: next, interval_days: REVIEW_INTERVALS[stage] }));
        await setWrongStatus(wrongId, "resolved", actor, `누적 복습 ${stage}차 통과`, { review_stage: stage, next_review_date: next });
      }
    } else {
      await setWrongStatus(wrongId, "wrong_confirmed", actor, "누적 복습에서 다시 틀림", { review_stage: 0, next_review_date: null });
    }
    return;
  }
  if (correct) {
    await markResolved(wrongId, actor, "재풀이 정답");
  } else {
    await setWrongStatus(wrongId, "remedial_needed", actor, "재풀이도 오답 → 보충 학습");
    await createRemediation(wrongId);
  }
}

// 보충 학습: 같은 단원·개념의 설명 콘텐츠와 승인된 유사 문제를 연결
export async function createRemediation(wrongId: string) {
  const d = db();
  const w = must(await d.from("wrong_items").select("question_id").eq("id", wrongId).single()) as any;
  const q = must(await d.from("questions").select("unit_id,concept_id,subject").eq("id", w.question_id).single()) as any;
  let content: any[] = [];
  if (q.concept_id) content = must(await d.from("contents").select("id").eq("concept_id", q.concept_id).eq("review_status", "approved").in("kind", ["explain", "remedial", "summary"]).limit(1)) as any[];
  if (!content.length && q.unit_id) content = must(await d.from("contents").select("id").eq("unit_id", q.unit_id).eq("review_status", "approved").in("kind", ["explain", "remedial", "summary"]).limit(1)) as any[];
  const sims = must(await d.from("questions").select("id").eq("similar_of", w.question_id).eq("review_status", "approved").limit(2)) as any[];
  must(await d.from("remediations").insert({ wrong_item_id: wrongId, content_id: content[0]?.id ?? null, question_ids: sims.map((s) => s.id), note: content.length || sims.length ? null : "연결할 보충 자료가 없어요. 부모 화면에서 지정해 주세요." }));
}

// 교재 문제 그림(비공개 버킷 textbook)의 임시 주소를 붙인다
export async function withImages<T extends { data?: any }>(qs: T[]): Promise<(T & { image_url?: string | null })[]> {
  const out: any[] = [];
  for (const q of qs) {
    const path = q?.data?.image;
    if (!path) { out.push(q); continue; }
    if (String(path).startsWith("/")) { out.push({ ...q, image_url: path }); continue; } // 앱에 함께 올린 그림(추측 불가한 파일 이름)
    const s = await db().storage.from("textbook").createSignedUrl(path, 7200);
    out.push({ ...q, image_url: s.data?.signedUrl ?? null });
  }
  return out;
}

export function assertChildCanSee(q: any) {
  if (q.review_status !== "approved") throw new HttpError(403, "아직 준비되지 않은 문제예요");
}

// 아이에게 보여도 되는 문제 필드만
export const Q_PUBLIC = "id,subject,unit_id,stage,qtype,skill,prompt,choices,data,origin,material_id,page,number,difficulty,review_status";
