// 규칙 기반 일정 생성과 진도 조정 제안 (AI 사용 없음)
import { addDays, db, HttpError, must, seoulToday, weekday } from "./shared.ts";

const d = () => db();

async function rules() {
  const r = must(await d().from("app_settings").select("value").eq("key", "progress_rules").maybeSingle()) as any;
  return { advance_accuracy: 80, hold_accuracy: 60, min_answers: 8, overdue_days: 2, repeat_wrong_concept: 3, postpone_days: 2, ...(r?.value ?? {}) };
}

// 진도 계획 안에서 아직 끝나지 않은 첫 단원
export async function currentUnit(subject: string, date: string) {
  const plans = must(await d().from("progress_plans").select("*").eq("subject", subject).lte("start_date", date).gte("end_date", date).order("seq")) as any[];
  const unitIds: string[] = plans.flatMap((p) => p.unit_ids);
  if (!unitIds.length) return null;
  const prog = must(await d().from("unit_progress").select("unit_id,status").in("unit_id", unitIds).eq("stage", "unit")) as any[];
  const doneSet = new Set(prog.filter((p) => p.status === "done" || p.status === "skipped").map((p) => p.unit_id));
  const next = unitIds.find((id) => !doneSet.has(id));
  if (!next) return null;
  return must(await d().from("units").select("id,subject,title,code,grade,semester,material_id,page_from,page_to").eq("id", next).single()) as any;
}

// from~to 날짜에 규칙으로 일정 만들기. 규칙으로 만든 '계획' 상태 항목만 다시 만든다(부모가 넣은 항목, 진행된 항목은 유지)
export async function generateSchedule(from: string, to: string) {
  if (to < from) throw new HttpError(400, "날짜 범위가 올바르지 않아요");
  const settings = must(await d().from("subject_settings").select("*").eq("active", true)) as any[];
  const subjects = must(await d().from("subjects").select("code,name,mode,seq").order("seq")) as any[];
  const eng = must(await d().from("english_activities").select("*").eq("active", true).order("seq")) as any[];
  let created = 0;
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const wd = weekday(date);
    must(await d().from("schedule_items").delete().eq("date", date).eq("source", "rule").eq("status", "planned"));
    const keep = must(await d().from("schedule_items").select("kind,subject,english_activity_id").eq("date", date)) as any[];
    const rows: any[] = [];
    let seq = 10;
    for (const s of subjects) {
      const st = settings.find((x) => x.subject === s.code);
      if (!st || !st.days.includes(wd) || s.code === "english") continue;
      if (keep.some((k) => k.subject === s.code && k.kind !== "wrong_review")) continue;
      if (s.code === "arith") {
        rows.push({ date, kind: "arith", subject: "arith", title: "기초연산 훈련", detail: st.amount ?? null, minutes: st.minutes ?? 10, seq: seq++, source: "rule" });
        continue;
      }
      const u = await currentUnit(s.code, date);
      const detail = u ? `${u.title}${u.page_from ? ` (p.${u.page_from}${u.page_to ? `~${u.page_to}` : ""})` : ""}${st.amount ? ` · ${st.amount}` : ""}` : (st.amount ?? "진도 계획을 먼저 정해 주세요");
      rows.push({ date, kind: "study", subject: s.code, title: `${s.name} 공부`, detail, minutes: st.minutes ?? null, unit_id: u?.id ?? null, seq: seq++, source: "rule" });
    }
    for (const a of eng) {
      if (!a.days.includes(wd) || keep.some((k) => k.english_activity_id === a.id)) continue;
      rows.push({ date, kind: "english", subject: "english", title: a.name, english_activity_id: a.id, seq: seq++, source: "rule" });
    }
    const due = must(await d().from("wrong_items").select("id").eq("status", "resolved").lte("next_review_date", date)) as any[];
    const openW = date === seoulToday() ? must(await d().from("wrong_items").select("id").in("status", ["wrong_confirmed", "retry_waiting", "remedial_needed"])) as any[] : [];
    if ((due.length || openW.length) && !keep.some((k) => k.kind === "wrong_review")) rows.push({ date, kind: "wrong_review", title: "오답 다시 풀기", detail: due.length ? `복습할 문제 ${due.length}개` : null, minutes: 15, seq: seq++, source: "rule" });
    if (wd === 0 && !keep.some((k) => k.kind === "reflection")) rows.push({ date, kind: "reflection", title: "이번 주 돌아보기", minutes: 15, seq: seq++, source: "rule" });
    if (rows.length) { must(await d().from("schedule_items").insert(rows)); created += rows.length; }
  }
  return { created };
}

async function unitMetrics(unitId: string) {
  const qs = must(await d().from("questions").select("id,concept_id").eq("unit_id", unitId)) as any[];
  const qids = qs.map((q) => q.id);
  if (!qids.length) return { answered: 0, correct: 0, accuracy: null as number | null, openWrong: 0, conceptRepeat: 0 };
  const ans = must(await d().from("attempt_answers").select("question_id,final_correct,attempt_id").in("question_id", qids).not("final_correct", "is", null)) as any[];
  const firstIds = new Set((must(await d().from("attempts").select("id").eq("kind", "first").in("id", [...new Set(ans.map((a) => a.attempt_id))].concat(["00000000-0000-0000-0000-000000000000"]))) as any[]).map((a) => a.id));
  const first = ans.filter((a) => firstIds.has(a.attempt_id));
  const correct = first.filter((a) => a.final_correct).length;
  const open = must(await d().from("wrong_items").select("question_id").in("question_id", qids).not("status", "in", "(resolved,retained)")) as any[];
  const byConcept: Record<string, number> = {};
  for (const o of open) { const c = qs.find((q) => q.id === o.question_id)?.concept_id; if (c) byConcept[c] = (byConcept[c] ?? 0) + 1; }
  return { answered: first.length, correct, accuracy: first.length ? Math.round((correct / first.length) * 100) : null, openWrong: open.length, conceptRepeat: Math.max(0, ...Object.values(byConcept)) };
}

// 과목별 현재 단원 지표를 보고 조정 제안을 만든다(이미 대기 중인 같은 제안은 다시 만들지 않음)
export async function evaluateProgress() {
  const R = await rules();
  const today = seoulToday();
  const subjects = must(await d().from("subjects").select("code,name,mode").in("mode", ["paper", "online"])) as any[];
  const pending = must(await d().from("progress_proposals").select("subject,kind,unit_id").eq("status", "pending")) as any[];
  const made: any[] = [];
  const add = async (p: any) => {
    if (pending.some((x) => x.subject === p.subject && x.kind === p.kind && (x.unit_id ?? null) === (p.unit_id ?? null))) return;
    made.push(must(await d().from("progress_proposals").insert(p).select("*").single()));
  };
  for (const s of subjects) {
    const overdue = must(await d().from("schedule_items").select("id,date").eq("subject", s.code).eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", today)) as any[];
    const overdueDays = new Set(overdue.map((o) => o.date)).size;
    const u = await currentUnit(s.code, today);
    const m = u ? await unitMetrics(u.id) : null;
    const metrics = { ...m, overdueDays, unit: u?.title ?? null };
    if (u && m && m.accuracy !== null && m.answered >= R.min_answers) {
      if (m.accuracy >= R.advance_accuracy && m.openWrong === 0) {
        await add({ subject: s.code, unit_id: u.id, kind: "advance", metrics, reason: `정답률 ${m.accuracy}% (기준 ${R.advance_accuracy}%) · 남은 오답 없음 → 다음 단원으로` });
      } else if (m.accuracy < R.hold_accuracy || m.conceptRepeat >= R.repeat_wrong_concept) {
        await add({ subject: s.code, unit_id: u.id, kind: "hold", metrics, params: { days: 2 }, reason: m.accuracy < R.hold_accuracy ? `정답률 ${m.accuracy}% (기준 ${R.hold_accuracy}% 미만) → 진도 멈추고 보충` : `같은 개념 오답 ${m.conceptRepeat}개 → 진도 멈추고 보충` });
      }
    }
    if (overdueDays >= R.overdue_days) {
      await add({ subject: s.code, unit_id: u?.id ?? null, kind: "postpone", metrics, params: { days: R.postpone_days }, reason: `밀린 공부 ${overdueDays}일 → 남은 일정을 ${R.postpone_days}일 뒤로` });
    }
  }
  return { created: made.length, proposals: made };
}

// 부모 승인 시 적용
export async function applyProposal(id: string, action: "approve" | "reject", params?: Record<string, unknown>, note?: string) {
  const p = must(await d().from("progress_proposals").select("*").eq("id", id).single()) as any;
  if (p.status !== "pending") throw new HttpError(409, "이미 처리한 제안이에요");
  if (action === "reject") {
    must(await d().from("progress_proposals").update({ status: "rejected", parent_note: note ?? null, decided_at: new Date().toISOString() }).eq("id", id));
    return { ok: true };
  }
  const prm = { ...p.params, ...(params ?? {}) };
  const today = seoulToday();
  if (p.kind === "advance" && p.unit_id) {
    must(await d().from("unit_progress").upsert({ unit_id: p.unit_id, stage: "unit", status: "done", done_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "unit_id,stage" }));
    await generateSchedule(addDays(today, 1), addDays(today, 14));
  } else if (p.kind === "hold") {
    const days = Number(prm.days ?? 2);
    for (let i = 1; i <= days; i++) {
      const date = addDays(today, i);
      must(await d().from("schedule_items").update({ title: "보충 학습", detail: `${p.metrics?.unit ?? ""} 보충 · 오답과 같은 개념 다시 보기` }).eq("date", date).eq("subject", p.subject).eq("kind", "study").eq("status", "planned"));
    }
  } else if (p.kind === "postpone" || p.kind === "reduce") {
    const days = Number(prm.days ?? 2);
    const items = must(await d().from("schedule_items").select("id,date").eq("subject", p.subject).eq("kind", "study").in("status", ["planned"]).gte("date", today)) as any[];
    for (const it of items) must(await d().from("schedule_items").update({ date: addDays(it.date, days) }).eq("id", it.id));
    const overdue = must(await d().from("schedule_items").select("id").eq("subject", p.subject).eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", today)) as any[];
    for (const it of overdue) must(await d().from("schedule_items").update({ status: "skipped" }).eq("id", it.id));
    const plans = must(await d().from("progress_plans").select("id,end_date").eq("subject", p.subject).gte("end_date", today)) as any[];
    for (const pl of plans) must(await d().from("progress_plans").update({ end_date: addDays(pl.end_date, days) }).eq("id", pl.id));
  }
  must(await d().from("progress_proposals").update({ status: params ? "edited" : "approved", params: prm, parent_note: note ?? null, decided_at: new Date().toISOString() }).eq("id", id));
  return { ok: true };
}
