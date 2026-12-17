// 규칙 기반 일정 생성과 진도 조정 제안 (AI 사용 없음)
import { addDays, db, HttpError, mondayOf, must, reviewDailyMax, seoulToday, weekday, cumReviewOn } from "./shared.ts";

const d = () => db();

async function rules() {
  const r = must(await d().from("app_settings").select("value").eq("key", "progress_rules").maybeSingle()) as any;
  return { advance_accuracy: 80, hold_accuracy: 60, min_answers: 8, overdue_days: 1, repeat_wrong_concept: 3, postpone_days: 2, hold_days: 2, ...(r?.value ?? {}) };
}

// 이미 시작한 진도 계획의 단원들(계획 순서대로). 늦어진 단원도 이어서 하도록 시작일만 본다
async function planUnitIds(subject: string, date: string) {
  const plans = must(await d().from("progress_plans").select("unit_ids,seq").eq("subject", subject).lte("start_date", date).order("seq")) as any[];
  return [...new Set(plans.flatMap((p) => p.unit_ids as string[]))];
}
async function doneUnits(ids: string[]) {
  if (!ids.length) return new Set<string>();
  const prog = must(await d().from("unit_progress").select("unit_id,status").in("unit_id", ids).eq("stage", "unit")) as any[];
  return new Set(prog.filter((p) => p.status === "done" || p.status === "skipped").map((p) => p.unit_id));
}

// 진도 계획 안에서 아직 끝나지 않은 첫 단원
export async function currentUnit(subject: string, date: string) {
  const unitIds = await planUnitIds(subject, date);
  const done = await doneUnits(unitIds);
  const next = unitIds.find((id) => !done.has(id));
  if (!next) return null;
  return must(await d().from("units").select("id,subject,title,code,grade,semester,material_id,page_from,page_to").eq("id", next).single()) as any;
}

// 과제에 이미 들어간 문제(같은 문제를 두 번 배정하지 않기 위해)
// since: 그 날짜부터 낸 과제만 센다(수학 마스터 방식은 12/21에 4-1 1단원부터 다시 시작해서 예전 과제는 안 셈)
async function usedQuestions(subject: string, since?: string) {
  let q: any = d().from("assignments").select("question_ids").eq("subject", subject);
  if (since) q = q.gte("due_date", since);
  const rows = must(await q) as any[];
  return new Set(rows.flatMap((r) => r.question_ids as string[]));
}

// 하루치 문제 고르기: 단원 순서대로, 아직 배정 안 된 승인 문제(종이 문제는 핵심 문제만)를 per_day개
// byDay: 과학(KPSO)처럼 문제마다 data.day(1·2…)가 있으면 같은 day 묶음을 하루치로 낸다(한 단원 = 이틀)
async function nextBatch(subject: string, date: string, perDay: number, used: Set<string>, byDay = false) {
  const unitIds = await planUnitIds(subject, date);
  const done = await doneUnits(unitIds);
  for (const uid of unitIds) {
    if (done.has(uid)) continue;
    const qs = must(await d().from("questions").select("id,qtype,core,page,number,seq,material_id,data").eq("unit_id", uid).eq("review_status", "approved").is("similar_of", null).order("seq", { nullsFirst: false }).order("page").order("created_at")) as any[];
    // byDay(과학 KPSO): 예전 방식 문제(day 없음)는 새 흐름에 섞지 않는다
    const pool = qs.filter((q) => (q.qtype !== "paper" || q.core) && (!byDay || q.data?.day != null));
    const unit = must(await d().from("units").select("id,title,material_id,page_from,page_to").eq("id", uid).single()) as any;
    if (!pool.length) return { unit, questions: [] as any[], missing: true };
    // byDay: 낮은 날(day)부터. 수학 마스터는 쪽 순서로는 대표문제(3·4일)가 MATH MASTER(1·2일)보다 앞이라 날 순서로 다시 줄 세운다
    const left = pool.filter((q) => !used.has(q.id)).sort((a, b) => byDay ? Number(a.data?.day ?? 0) - Number(b.data?.day ?? 0) : 0);
    if (!left.length) continue; // 이 단원 문제는 다 배정됨 → 다음 단원
    if (byDay && left[0].data?.day != null) {
      const day = left[0].data.day;
      return { unit, questions: left.filter((q) => q.data?.day === day), missing: false, day };
    }
    return { unit, questions: left.slice(0, perDay), missing: false };
  }
  return null;
}

function pageSummary(qs: any[]) {
  const byPage = new Map<number, string[]>();
  for (const q of qs) { const k = q.page ?? 0; byPage.set(k, [...(byPage.get(k) ?? []), q.number]); }
  return [...byPage.entries()].map(([p, ns]) => `p.${p} ${ns.join("·")}`).join(" / ");
}

// 규칙으로 만든 계획 상태 일정과 그 자동 과제를 지운다(제출이 있는 과제는 남김)
async function clearRuleItems(date: string) {
  const items = must(await d().from("schedule_items").select("id,assignment_id").eq("date", date).eq("source", "rule").eq("status", "planned")) as any[];
  if (!items.length) return;
  must(await d().from("schedule_items").delete().in("id", items.map((i) => i.id)));
  const aids = items.map((i) => i.assignment_id).filter(Boolean);
  if (!aids.length) return;
  const tried = new Set((must(await d().from("attempts").select("assignment_id").in("assignment_id", aids)) as any[]).map((a) => a.assignment_id));
  const del = aids.filter((id) => !tried.has(id));
  if (del.length) must(await d().from("assignments").delete().in("id", del).eq("auto", true));
}

// from~to 날짜에 규칙으로 일정 만들기. 규칙으로 만든 '계획' 상태 항목만 다시 만든다(부모가 넣은 항목, 진행된 항목은 유지)
// 동시에 두 번 실행되면(버튼 연타 등) 같은 날 일정이 두 벌 생기므로 잠금을 건다.
const LOCK = "schedule_lock";
async function takeLock(): Promise<void> {
  const ins = await d().from("app_settings").insert({ key: LOCK, value: { at: new Date().toISOString() } });
  if (!ins.error) return;
  const cur = must(await d().from("app_settings").select("updated_at").eq("key", LOCK).maybeSingle()) as any;
  if (cur && Date.now() - new Date(cur.updated_at).getTime() < 120_000) throw new HttpError(409, "일정을 만드는 중이에요. 잠시 뒤에 다시 확인해 주세요");
  // 2분 넘게 남은 잠금은 비정상 종료로 보고 넘겨받는다(동시에 넘겨받기는 updated_at 비교로 한 명만)
  const q = d().from("app_settings").update({ value: { at: new Date().toISOString() }, updated_at: new Date().toISOString() }).eq("key", LOCK);
  const got = must(await (cur ? q.eq("updated_at", cur.updated_at) : q).select("key")) as any[];
  if (!got.length) throw new HttpError(409, "일정을 만드는 중이에요. 잠시 뒤에 다시 확인해 주세요");
}
export async function generateSchedule(from: string, to: string) {
  if (to < from) throw new HttpError(400, "날짜 범위가 올바르지 않아요");
  await takeLock();
  try { return await buildSchedule(from, to); }
  finally { await d().from("app_settings").delete().eq("key", LOCK); }
}
async function buildSchedule(from: string, to: string) {
  const reviewMax = await reviewDailyMax();
  const reviewOn = await cumReviewOn();
  const settings = must(await d().from("subject_settings").select("*").eq("active", true)) as any[];
  const subjects = must(await d().from("subjects").select("code,name,mode,seq").order("seq")) as any[];
  const eng = must(await d().from("english_activities").select("*").eq("active", true).order("seq")) as any[];
  // 일요일 '발명 노트'(시윤랩 발명 연구소, 12/13~). 그 주에 문제 노트를 쓰면 DB 트리거(lab.inv_weekly_done)가 자동 완료
  const inv = (must(await d().from("app_settings").select("value").eq("key", "invention_weekly").maybeSingle()) as any)?.value;
  const allPlans = must(await d().from("progress_plans").select("subject,start_date")) as any[];
  // 계획이 있는데 아직 시작 전인 날은 그 과목 칸을 만들지 않는다
  const notStarted = (subject: string, date: string) => { const ps = allPlans.filter((p) => p.subject === subject); return ps.length > 0 && ps.every((p) => p.start_date > date); };
  for (let date = from; date <= to; date = addDays(date, 1)) await clearRuleItems(date);
  const used: Record<string, Set<string>> = {};
  let created = 0;
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const wd = weekday(date);
    const keep = must(await d().from("schedule_items").select("kind,subject,english_activity_id,title").eq("date", date)) as any[];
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
      if (notStarted(s.code, date)) continue;
      // 끝나는 날이 정해진 과목(예: 예전 단어 영작은 12/13까지)
      if (st.config?.until && date > String(st.config.until)) continue;
      // 영어 문법·국어 어휘: 칸만 만들고, 시윤이가 열 때 '아직 안 끝난 첫 주제(파트)'를 붙인다(못 끝내면 다음으로 안 넘어감)
      if (st.config?.batch === "lesson") {
        rows.push({ date, kind: "study", subject: s.code, title: s.name, detail: st.config?.detail ?? "오늘의 문법 주제 · 만화 · 개념 · 9문제 · 영작", minutes: st.minutes ?? null, seq: seq++, source: "rule" });
        continue;
      }
      used[s.code] ??= await usedQuestions(s.code, st.config?.mastery?.from);
      // 날짜별 분량: per_day_by_date 중 from <= 오늘인 마지막 항목, 없으면 per_day
      let n = Number(st.config?.per_day ?? 6);
      const byDate = Array.isArray(st.config?.per_day_by_date) ? st.config.per_day_by_date : [];
      for (const e of [...byDate].sort((a: any, b: any) => String(a.from).localeCompare(String(b.from)))) {
        if (e?.from && String(e.from) <= date && Number(e.n) > 0) n = Number(e.n);
      }
      const perDay = Math.max(1, n);
      const b: any = await nextBatch(s.code, date, perDay, used[s.code], st.config?.batch === "day" || !!st.config?.mastery);
      if (!b) { rows.push({ date, kind: "study", subject: s.code, title: `${s.name} 공부`, detail: "진도 계획을 먼저 정해 주세요", minutes: st.minutes ?? null, seq: seq++, source: "rule" }); continue; }
      if (b.missing) {
        rows.push({ date, kind: "study", subject: s.code, title: `${s.name} 공부`, detail: `${b.unit.title} · 문제 준비 중${b.unit.page_from ? ` (p.${b.unit.page_from}~${b.unit.page_to ?? ""})` : ""}`, minutes: st.minutes ?? null, unit_id: b.unit.id, seq: seq++, source: "rule" });
        continue;
      }
      // 과학 KPSO(config.split_roles, 12/12~): 하루치를 '개념 확인'(+💭 질문 먼저)과 '서술형' 두 과제로 나눈다.
      // 개념 확인은 문제 먼저 → 제출 뒤 카드, 서술형은 카드 보고(사진 묶음도 따로 낼 수 있게)
      const parts: { qs: any[]; label: string; minutes: number | null; detail?: string }[] = [];
      if (b.day != null && st.config?.split_roles) {
        const mins = st.config?.minutes_by_role ?? {};
        const dayName = b.day === 1 ? "첫날" : b.day === 2 ? "둘째 날" : `${b.day}일째`;
        const checks = b.questions.filter((q: any) => q.data?.role !== "essay");
        const essays = b.questions.filter((q: any) => q.data?.role === "essay");
        const nCheck = checks.filter((q: any) => q.data?.role !== "opener").length;
        // 12/12 지향: 같은 화면이니 한 칸으로(학습 → 개념 확인 → 서술형). 서술형이 연습장 사진이면 내는 화면이 달라서 두 칸 그대로
        if (st.config?.one_slot && checks.length && essays.length && !essays.some((q: any) => q.data?.answer_mode === "photo")) {
          parts.push({ qs: [...checks, ...essays], label: "", detail: `${dayName} · 학습 → 개념 확인 ${nCheck} + 서술형 ${essays.length}`, minutes: (mins.check ?? 0) + (mins.essay ?? 0) || (st.minutes ?? null) });
        } else {
          if (checks.length) parts.push({ qs: checks, label: `${dayName} · 개념 확인 · `, minutes: mins.check ?? null });
          // 3일째(12/21~): 새 상황 적용 + 집 실험, 일요일까지(밀린 공부는 일요일까지 이어짐)
          if (essays.length) parts.push({ qs: essays, label: b.day === 3 ? "3일째 · 실험 + 새 상황 (일요일까지) · " : `${dayName} · 서술형 · `, minutes: b.day === 3 ? (st.minutes ?? null) : (mins.essay ?? null) });
        }
      } else if (b.day != null && st.config?.mastery) {
        // 수학 마스터 방식(12/21~, 지향 12/17): 1·2일 MATH MASTER 반씩 → 80% 넘으면 다음 단원, 아니면 3·4일 대표 학습(개념 + 대표문제)
        const label = ({ 1: "마스터 1/2 · ", 2: "마스터 2/2 · ", 3: "대표 학습 1/2 · 개념 + 대표문제 ", 4: "대표 학습 2/2 · 개념 + 대표문제 " } as Record<number, string>)[b.day] ?? "";
        parts.push({ qs: b.questions, label, minutes: st.minutes ?? null });
      } else {
        parts.push({ qs: b.questions, label: b.day == null ? "" : b.day === 1 ? "첫날 · 개념 확인 · " : "둘째 날 · 서술형 · ", minutes: st.minutes ?? null });
      }
      for (const part of parts) {
        // 교재 문제라도 문제 그림이 있으면 화면에 보여 주는 과제(online)로 만든다
        const paper = part.qs.every((q: any) => q.qtype === "paper" && !q.data?.image);
        const detail = paper ? pageSummary(part.qs) : part.detail ?? `${part.label}${part.qs.filter((q: any) => q.data?.role !== "opener").length}문제`;
        const a = must(await d().from("assignments").insert({ subject: s.code, unit_id: b.unit.id, title: `${s.name} · ${b.unit.title}`, mode: paper ? "paper" : "online", question_ids: part.qs.map((q: any) => q.id), material_id: part.qs[0].material_id ?? b.unit.material_id ?? null, pages: paper ? detail : null, due_date: date, auto: true }).select("id").single()) as any;
        for (const q of part.qs) used[s.code].add(q.id);
        rows.push({ date, kind: "study", subject: s.code, title: `${s.name} · ${b.unit.title}`, detail, minutes: part.minutes ?? st.minutes ?? null, unit_id: b.unit.id, assignment_id: a.id, seq: seq++, source: "rule" });
      }
    }
    for (const a of eng) {
      if (!a.days.includes(wd) || keep.some((k) => k.english_activity_id === a.id)) continue;
      rows.push({ date, kind: "english", subject: "english", title: a.name, english_activity_id: a.id, seq: seq++, source: "rule" });
    }
    // 누적 복습은 하루 reviewMax(기본 5)개까지만 센다(12/13 지향). 처음 틀린 오답은 따로(openW), 개수 제한 없음
    const due = reviewOn ? must(await d().from("wrong_items").select("id").eq("status", "resolved").lte("next_review_date", date)) as any[] : [];
    const openW = date === seoulToday() ? must(await d().from("wrong_items").select("id").in("status", ["wrong_confirmed", "retry_waiting", "remedial_needed"])) as any[] : [];
    if ((due.length || openW.length) && !keep.some((k) => k.kind === "wrong_review")) rows.push({ date, kind: "wrong_review", title: "오답 다시 풀기", detail: due.length ? `복습할 문제 ${Math.min(due.length, reviewMax)}개` : null, minutes: 15, seq: seq++, source: "rule" });
    if (wd === 0 && !keep.some((k) => k.kind === "reflection")) rows.push({ date, kind: "reflection", title: "이번 주 돌아보기", minutes: 15, seq: seq++, source: "rule" });
    if (wd === 0 && inv?.active && !keep.some((k: any) => k.kind === "checkin" && k.title === (inv.title ?? "발명 노트"))) rows.push({ date, kind: "checkin", title: inv.title ?? "발명 노트", detail: "이번 주에 불편했던 것 하나를 발명 연구소 문제 노트에 적기", minutes: inv.minutes ?? 15, seq: 90, source: "rule" });
    if (rows.length) { must(await d().from("schedule_items").insert(rows)); created += rows.length; }
  }
  await applyStudyTimes(from, to);
  return { created };
}

// 아이가 정한 요일별 공부 시작 시각을 그 날 첫 공부(기초연산 포함) 일정의 start_time으로 넣는다
export async function applyStudyTimes(from: string, to: string) {
  const weeks = new Set<string>();
  for (let x = from; x <= to; x = addDays(x, 1)) weeks.add(mondayOf(x));
  const st = must(await d().from("study_times").select("week_start,weekday,start_time").in("week_start", [...weeks])) as any[];
  if (!st.length) return;
  const items = must(await d().from("schedule_items").select("id,date,seq,status").gte("date", from).lte("date", to).in("kind", ["study", "arith"]).order("seq")) as any[];
  for (let x = from; x <= to; x = addDays(x, 1)) {
    const t = st.find((r) => r.week_start === mondayOf(x) && r.weekday === weekday(x));
    const first = items.find((i) => i.date === x);
    if (t && first && first.status === "planned") must(await d().from("schedule_items").update({ start_time: t.start_time }).eq("id", first.id));
  }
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
  // 12/18 지향: 진도 조정 제안은 수학만. 다른 과목(과학·문법·어휘…)은 넘기거나 멈추지 않고 순서대로 다 한다.
  // 수학도 마스터 방식(config.mastery)이면 다음 단원·보충은 mathMasteryCheck가 자동으로 정하고, 밀린 공부 미루기 제안도 하지 않는다(지향 12/18)
  const sts = must(await d().from("subject_settings").select("subject,active,config")) as any[];
  const st = (code: string) => sts.find((x) => x.subject === code);
  for (const s of [...subjects]) {
    const x = st(s.code);
    if (s.code !== "math" || !x?.active || x.config?.mastery || (x.config?.until && String(x.config.until) < today)) subjects.splice(subjects.indexOf(s), 1);
  }
  const pending = must(await d().from("progress_proposals").select("subject,kind,unit_id").eq("status", "pending")) as any[];
  const made: any[] = [];
  const add = async (p: any) => {
    if (pending.some((x) => x.subject === p.subject && x.kind === p.kind && (x.unit_id ?? null) === (p.unit_id ?? null))) return;
    // 점검이 동시에 두 번 돌면(화면 두 번 열기 등) 위 확인을 둘 다 통과한다 → DB의 대기 중 중복 금지 인덱스에 걸리면 건너뜀
    const r = await d().from("progress_proposals").insert(p).select("*").single();
    if ((r.error as any)?.code === "23505") return;
    made.push(must(r));
  };
  for (const s of subjects) {
    // 밀린 공부는 다음 날로 이어지고 일요일에 끝내는 게 원칙 → 지난주(이번 주 월요일 전) 것이 남아 있을 때만 '뒤로 미루기' 제안
    const overdue = must(await d().from("schedule_items").select("id,date").eq("subject", s.code).eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", mondayOf(today))) as any[];
    const overdueDays = new Set(overdue.map((o) => o.date)).size;
    const u = await currentUnit(s.code, today);
    const m = u ? await unitMetrics(u.id) : null;
    const metrics = { ...m, overdueDays, unit: u?.title ?? null };
    if (u && m && m.accuracy !== null && m.answered >= R.min_answers) {
      if (m.accuracy >= R.advance_accuracy && m.openWrong === 0) {
        await add({ subject: s.code, unit_id: u.id, kind: "advance", metrics, reason: `정답률 ${m.accuracy}% (기준 ${R.advance_accuracy}%) · 남은 오답 없음 → 다음 단원으로` });
      } else if (m.accuracy < R.hold_accuracy || m.conceptRepeat >= R.repeat_wrong_concept) {
        await add({ subject: s.code, unit_id: u.id, kind: "hold", metrics, params: { days: R.hold_days }, reason: m.accuracy < R.hold_accuracy ? `정답률 ${m.accuracy}% (기준 ${R.hold_accuracy}% 미만) → 진도 멈추고 보충` : `같은 개념 오답 ${m.conceptRepeat}개 → 진도 멈추고 보충` });
      }
    }
    if (overdueDays >= R.overdue_days) {
      await add({ subject: s.code, unit_id: u?.id ?? null, kind: "postpone", metrics, params: { days: R.postpone_days }, reason: `일요일까지 못 끝낸 공부 ${overdueDays}일치 → 남은 일정을 ${R.postpone_days}일 뒤로` });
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
      const its = must(await d().from("schedule_items").select("id,assignment_id").eq("date", date).eq("subject", p.subject).eq("kind", "study").eq("status", "planned")) as any[];
      for (const it of its) {
        must(await d().from("schedule_items").update({ title: "보충 학습", detail: `${p.metrics?.unit ?? ""} 보충 · 오답과 같은 개념 다시 보기`, assignment_id: null }).eq("id", it.id));
        if (it.assignment_id) must(await d().from("assignments").delete().eq("id", it.assignment_id).eq("auto", true));
      }
    }
    // 보충 뒤 일정은 남은 문제로 다시 채운다
    await generateSchedule(addDays(today, days + 1), addDays(today, 14));
  } else if (p.kind === "postpone" || p.kind === "reduce") {
    const days = Number(prm.days ?? 2);
    // 밀린 공부는 '건너뜀'으로 닫고, 손대지 않은 자동 과제는 풀어서 문제를 다시 배정할 수 있게 한다
    const overdue = must(await d().from("schedule_items").select("id,assignment_id").eq("subject", p.subject).eq("kind", "study").in("status", ["planned", "in_progress"]).lt("date", today)) as any[];
    for (const it of overdue) {
      must(await d().from("schedule_items").update({ status: "skipped", assignment_id: null }).eq("id", it.id));
      if (it.assignment_id) {
        const tried = must(await d().from("attempts").select("id").eq("assignment_id", it.assignment_id).limit(1)) as any[];
        if (!tried.length) must(await d().from("assignments").delete().eq("id", it.assignment_id).eq("auto", true));
      }
    }
    // 진행 중인 계획은 끝나는 날만, 아직 시작 전인 계획은 시작일도 함께 미뤄 기간이 겹치지 않게 한다
    const plans = must(await d().from("progress_plans").select("id,start_date,end_date").eq("subject", p.subject).gte("end_date", today)) as any[];
    for (const pl of plans) must(await d().from("progress_plans").update({ start_date: pl.start_date > today ? addDays(pl.start_date, days) : pl.start_date, end_date: addDays(pl.end_date, days) }).eq("id", pl.id));
    // 오늘부터 남은 문제로 일정을 다시 채운다(밀린 만큼 뒤로 밀림)
    await generateSchedule(today, addDays(today, 14));
  }
  must(await d().from("progress_proposals").update({ status: params ? "edited" : "approved", params: prm, parent_note: note ?? null, decided_at: new Date().toISOString() }).eq("id", id));
  return { ok: true };
}

// ---------- 수학 마스터 판정 (12/21~, 지향 12/17) ----------
// 단원마다 1·2일째 MATH MASTER(data.day 1·2)를 다 채점하면 첫 시도 정답률을 본다.
// 기준(config.mastery.pass, 기본 80%) 이상이면 그 단원을 끝냄 → 3·4일째 대표 학습(아직 시작 안 한 것)을 빼고 다음 단원 마스터로 다시 일정을 만든다.
// 채점이 안 끝났으면 기준 미만으로 보고 그대로 대표 학습을 한다(지향 12/18). 판정 결과는 app_settings 'math_mastery'에 단원별로 남긴다.
export async function mathMasteryCheck() {
  const st = must(await d().from("subject_settings").select("config,active").eq("subject", "math").maybeSingle()) as any;
  const m = st?.active ? st.config?.mastery : null;
  if (!m) return { checked: 0 };
  const pass = Number(m.pass ?? 80);
  const today = seoulToday();
  const logRow = must(await d().from("app_settings").select("value").eq("key", "math_mastery").maybeSingle()) as any;
  const log: Record<string, any> = logRow?.value ?? {};
  const asg = must(await d().from("assignments").select("id,unit_id,question_ids,due_date").eq("subject", "math").gte("due_date", m.from ?? today)) as any[];
  const unitIds = [...new Set(asg.map((a) => a.unit_id).filter((u) => u && !log[u]))];
  const out: any[] = [];
  for (const uid of unitIds) {
    const ua = asg.filter((a) => a.unit_id === uid);
    const qs = must(await d().from("questions").select("id,data").in("id", [...new Set(ua.flatMap((a) => a.question_ids ?? []))])) as any[];
    const dayOf = (a: any) => { const q = qs.find((x) => x.id === (a.question_ids ?? [])[0]); return Number(q?.data?.day ?? 0); };
    const masters = ua.filter((a) => dayOf(a) === 1 || dayOf(a) === 2);
    if (!masters.some((a) => dayOf(a) === 1) || !masters.some((a) => dayOf(a) === 2)) continue;
    const atts = must(await d().from("attempts").select("id,assignment_id,status").eq("kind", "first").in("assignment_id", masters.map((a) => a.id))) as any[];
    if (atts.length < masters.length || atts.some((a) => a.status !== "graded")) continue;
    const ans = must(await d().from("attempt_answers").select("question_id,final_correct").in("attempt_id", atts.map((a) => a.id))) as any[];
    const mqIds = new Set(masters.flatMap((a) => a.question_ids ?? []));
    const mine = ans.filter((x) => mqIds.has(x.question_id) && x.final_correct != null);
    if (!mine.length || mine.length < mqIds.size) continue;
    const correct = mine.filter((x) => x.final_correct).length;
    const acc = Math.round((correct / mine.length) * 100);
    const passed = acc >= pass;
    log[uid] = { acc, correct, total: mine.length, passed, at: new Date().toISOString() };
    out.push({ unit_id: uid, ...log[uid] });
    if (!passed) continue;
    // 통과: 단원 끝 → 대표 학습 중 아직 손대지 않은 칸을 빼고 다시 만든다
    must(await d().from("unit_progress").upsert({ unit_id: uid, stage: "unit", status: "done", done_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "unit_id,stage" }));
    const reps = ua.filter((a) => dayOf(a) >= 3).map((a) => a.id);
    const repItems = reps.length ? must(await d().from("schedule_items").select("id,date,status,assignment_id").in("assignment_id", reps)) as any[] : [];
    const startedToday = repItems.some((i) => i.date === today && i.status !== "planned");
    const from = startedToday ? addDays(today, 1) : today;
    const last = must(await d().from("schedule_items").select("date").eq("source", "rule").order("date", { ascending: false }).limit(1)) as any[];
    const to = last[0]?.date > from ? last[0].date : addDays(from, 13);
    must(await d().from("app_settings").upsert({ key: "math_mastery", value: log, updated_at: new Date().toISOString() }, { onConflict: "key" }));
    await generateSchedule(from, to);
  }
  if (out.length) must(await d().from("app_settings").upsert({ key: "math_mastery", value: log, updated_at: new Date().toISOString() }, { onConflict: "key" }));
  return { checked: out.length, results: out };
}
