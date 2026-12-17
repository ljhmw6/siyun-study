// 일정 만들기·진도 제안 적용 + 과학 학습 자료(12/12~) 작은 함수 (12/12 과학 '매일 개념 확인 5 + 서술형 2'를 api 재배포 없이 내보내려고).
// 코드는 api/progress.ts를 그대로 쓴다. api를 다시 배포하면 같은 코드라 어느 쪽으로 가도 결과가 같다.
// 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/sched/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/sched.js
import { db, HttpError, must, req, sha256 } from "../api/shared.ts";
import { applyProposal, generateSchedule, mathMasteryCheck } from "../api/progress.ts";
import { addDays, seoulToday } from "../api/shared.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const d = () => db();

// 과학 과제가 어느 단원·몇째 날·어떤 칸(개념 확인/서술형)인지: 문제의 data.day·role로 판단
async function sciSlot(assignmentId: string) {
  const a = must(await d().from("assignments").select("id,subject,unit_id,question_ids").eq("id", assignmentId).single()) as any;
  if (a.subject !== "science" || !a.unit_id) return null;
  const qs = must(await d().from("questions").select("id,data").in("id", a.question_ids ?? [])) as any[];
  const main = qs.filter((q) => q.data?.role !== "opener");
  if (!main.length) return null;
  const cnt: Record<string, number> = {};
  for (const q of main) if (q.data?.day != null) cnt[q.data.day] = (cnt[q.data.day] ?? 0) + 1;
  const day = Number(Object.entries(cnt).sort((x, y) => y[1] - x[1])[0]?.[0] ?? 0);
  if (!day) return null;
  return { a, day, role: main.every((q) => q.data?.role === "essay") ? "essay" : "check" };
}
const qCount = (qs: any[]) => qs.filter((q) => q.data?.role !== "opener").length;

const parentOps: Record<string, (b: any) => Promise<unknown>> = {
  async "sched.generate"(b) {
    const from = b.from ?? seoulToday();
    return await generateSchedule(from, b.to ?? addDays(from, 6));
  },
  // 수학 마스터 판정(12/21~): 채점이 끝난 단원의 마스터 정답률을 보고 일정을 고친다
  // 학습 콘텐츠 넣기(12/18~): api의 crud.save가 못 다루는 콘텐츠 표만. 부모 키 필요. 문법 회차, 새 어휘(lex_*) 표
  async "sched.upsert"(b) {
    const t = String(req(b.table, "table"));
    if (t !== "grammar_lessons" && !/^lex_[a-z_]+$/.test(t)) throw new HttpError(400, `넣을 수 없는 표예요: ${t}`);
    const on = String(b.on ?? "id");
    if (!/^[a-z_,]+$/.test(on)) throw new HttpError(400, "on 값이 올바르지 않아요");
    const rows = Array.isArray(b.rows) ? b.rows : [req(b.row, "row")];
    return must(await d().from(t).upsert(rows, { onConflict: on }).select(b.select ?? on));
  },
  async "sched.math_check"() {
    return await mathMasteryCheck();
  },
  async "sched.decide"(b) {
    return await applyProposal(req(b.id, "id"), req(b.action, "action"), b.params, b.note);
  },
  // 학습 자료 넣기(Claude 초안 → 부모 승인). 단원 코드·날로 찾아 넣고, 이미 승인된 학습은 덮어쓰지 않는다
  async "sched.lesson_save"(b) {
    const out: any[] = [];
    for (const l of (Array.isArray(b.lessons) ? b.lessons : [req(b.lesson, "lesson")])) {
      const u = must(await d().from("units").select("id").eq("subject", "science").eq("code", req(l.code, "code")).single()) as any;
      const cur = must(await d().from("science_lessons").select("id,review_status").eq("unit_id", u.id).eq("day", req(l.day, "day")).maybeSingle()) as any;
      if (cur?.review_status === "approved") { out.push({ code: l.code, day: l.day, skipped: "approved" }); continue; }
      const row = { unit_id: u.id, day: l.day, title: req(l.title, "title"), minutes: l.minutes ?? 8, source_ref: l.source_ref ?? null, sections: l.sections ?? [], summary: l.summary ?? [], review_status: "draft", updated_at: new Date().toISOString() };
      const r = must(await d().from("science_lessons").upsert(row, { onConflict: "unit_id,day" }).select("id").single()) as any;
      out.push({ code: l.code, day: l.day, id: r.id });
    }
    return { saved: out };
  },
  // 과학 학습 자료 관리: 학습마다 그날 문제(정답·채점 기준 포함), 일정에 들어간 날, 읽은 시간, 첫 시도 결과
  async "sched.lessons"() {
    const ls = must(await d().from("science_lessons").select("id,unit_id,day,title,minutes,source_ref,sections,summary,review_status,units(code,title)")) as any[];
    const unitIds = [...new Set(ls.map((l) => l.unit_id))];
    if (!unitIds.length) return { lessons: [] };
    const qs = must(await d().from("questions").select("id,unit_id,seq,qtype,prompt,choices,data,review_status").in("unit_id", unitIds).not("data->day", "is", null).is("similar_of", null).order("seq")) as any[];
    const keys = must(await d().from("question_keys").select("question_id,answer,explanation,rubric").in("question_id", qs.map((q) => q.id))) as any[];
    const asg = must(await d().from("assignments").select("id,unit_id,question_ids").eq("subject", "science").in("unit_id", unitIds)) as any[];
    const qById = new Map(qs.map((q) => [q.id, q]));
    const asgIds = asg.map((a) => a.id);
    const items = asgIds.length ? must(await d().from("schedule_items").select("assignment_id,date,status,minutes,started_at,completed_at").in("assignment_id", asgIds)) as any[] : [];
    const atts = asgIds.length ? must(await d().from("attempts").select("id,assignment_id,status").in("assignment_id", asgIds).eq("kind", "first")) as any[] : [];
    const ans = atts.length ? must(await d().from("attempt_answers").select("attempt_id,question_id,auto_correct,final_correct,needs_review").in("attempt_id", atts.map((x) => x.id))) as any[] : [];
    const reads = asgIds.length ? must(await d().from("science_lesson_reads").select("assignment_id,seconds,read_at").in("assignment_id", asgIds)) as any[] : [];
    const out = ls.map((l) => {
      const dayQs = qs.filter((q) => q.unit_id === l.unit_id && Number(q.data?.day) === l.day && !q.data?.retired);
      const runs = asg.filter((a) => a.unit_id === l.unit_id).map((a) => {
        const aq = (a.question_ids ?? []).map((id: string) => qById.get(id)).filter(Boolean) as any[];
        const main = aq.filter((q) => q.data?.role !== "opener");
        if (!main.length || Number(main[0].data?.day) !== l.day) return null;
        const it = items.find((i) => i.assignment_id === a.id);
        if (!it) return null;
        const at = atts.find((x) => x.assignment_id === a.id && x.status !== "in_progress");
        const mine = at ? ans.filter((x) => x.attempt_id === at.id && main.some((q) => q.id === x.question_id)) : [];
        const ok = (x: any) => x.final_correct ?? x.auto_correct;
        return {
          assignment_id: a.id, role: main.every((q) => q.data?.role === "essay") ? "essay" : "check", date: it.date, status: it.status, minutes: it.minutes,
          q_count: main.length, submitted: !!at, correct: mine.filter((x) => ok(x) === true).length, wrong: mine.filter((x) => ok(x) === false).length,
          pending: mine.filter((x) => ok(x) == null).length, read: reads.find((r) => r.assignment_id === a.id) ?? null,
        };
      }).filter(Boolean).sort((x: any, y: any) => x.date.localeCompare(y.date) || x.role.localeCompare(y.role));
      return {
        id: l.id, unit_id: l.unit_id, code: l.units?.code, unit_title: l.units?.title, day: l.day, title: l.title, minutes: l.minutes, source_ref: l.source_ref,
        sections: l.sections, summary: l.summary, review_status: l.review_status, runs,
        questions: dayQs.map((q) => ({ ...q, key: keys.find((k) => k.question_id === q.id) ?? null })),
      };
    }).sort((x, y) => String(x.runs[0]?.date ?? "9999").localeCompare(String(y.runs[0]?.date ?? "9999")) || String(x.code).localeCompare(String(y.code)) || x.day - y.day);
    return { lessons: out };
  },
  // 학습 승인/제외. 승인하면 그날 새로 만든 개념 확인 초안(data.added='lesson8')도 함께 승인하고,
  // 이미 일정에 들어갔지만 아직 안 푼 그날 개념 확인 과제에 덧붙인다(일정 칸 'N문제' 글자도 맞춤)
  async "sched.lesson_review"(b) {
    const status = req(b.status, "status");
    if (!["approved", "draft", "rejected"].includes(status)) throw new HttpError(400, "상태가 올바르지 않아요");
    const l = must(await d().from("science_lessons").update({ review_status: status, updated_at: new Date().toISOString() }).eq("id", req(b.id, "id")).select("id,unit_id,day").single()) as any;
    if (status !== "approved") return { ok: true };
    const drafts = (must(await d().from("questions").select("id,seq,data").eq("unit_id", l.unit_id).eq("review_status", "draft").in("data->>added", ["lesson8", "review"]).order("seq")) as any[]).filter((q) => Number(q.data?.day) === l.day);
    if (drafts.length) must(await d().from("questions").update({ review_status: "approved" }).in("id", drafts.map((q) => q.id)));
    // 보충 회차(data.added='review', 12/12~): 아직 과제가 없으면 내일부터 이미 만든 일정 끝까지 다시 만들어 그 자리에 끼운다(뒤 단원은 하루씩 밀림)
    if (drafts.some((q) => q.data?.added === "review")) {
      const has = must(await d().from("assignments").select("id").eq("subject", "science").eq("unit_id", l.unit_id).limit(1)) as any[];
      if (!has.length) {
        const from = addDays(seoulToday(), 1);
        const last = must(await d().from("schedule_items").select("date").eq("source", "rule").order("date", { ascending: false }).limit(1)) as any[];
        const to = last[0]?.date > from ? last[0].date : addDays(from, 13);
        await generateSchedule(from, to);
        return { ok: true, questions_approved: drafts.length, regenerated: { from, to } };
      }
    }
    let updated = 0;
    const asg = must(await d().from("assignments").select("id,question_ids").eq("subject", "science").eq("unit_id", l.unit_id)) as any[];
    for (const a of asg) {
      const aq = must(await d().from("questions").select("id,data").in("id", a.question_ids ?? [])) as any[];
      const main = aq.filter((q) => q.data?.role !== "opener");
      if (!main.length || Number(main[0].data?.day) !== l.day || main.every((q) => q.data?.role === "essay")) continue;
      const add = drafts.filter((q) => !(a.question_ids ?? []).includes(q.id)).map((q) => q.id);
      if (!add.length) continue;
      const started = must(await d().from("attempts").select("id").eq("assignment_id", a.id).limit(1)) as any[];
      if (started.length) continue;
      const ids = [...(a.question_ids ?? []), ...add];
      must(await d().from("assignments").update({ question_ids: ids }).eq("id", a.id));
      const n = qCount([...main, ...add.map((id) => ({ id, data: { role: "check" } }))]);
      const its = must(await d().from("schedule_items").select("id,detail").eq("assignment_id", a.id)) as any[];
      for (const it of its) if (it.detail && /\d+문제/.test(it.detail)) must(await d().from("schedule_items").update({ detail: it.detail.replace(/\d+문제/, `${n}문제`) }).eq("id", it.id));
      updated++;
    }
    return { ok: true, questions_approved: drafts.length, assignments_updated: updated };
  },
};


// 과학 서술형만 든 과제: 같은 단원 개념 확인을 한 번이라도 냈으면(또는 이 과제를 냈으면) 개념 카드를 준다
const childOps: Record<string, (b: any) => Promise<unknown>> = {
  async "sched.cards"(b) {
    const a = must(await d().from("assignments").select("id,subject,unit_id,question_ids").eq("id", req(b.assignment_id, "assignment_id")).single()) as any;
    if (a.subject !== "science" || !a.unit_id) return { concepts: [], check_done: false };
    const qs = must(await d().from("questions").select("id,data").in("id", a.question_ids ?? [])) as any[];
    if (!qs.length || !qs.every((q) => q.data?.role === "essay")) return { concepts: [], check_done: false };
    const others = must(await d().from("assignments").select("id").eq("unit_id", a.unit_id)) as any[];
    const done = (must(await d().from("attempts").select("id").in("assignment_id", others.map((o) => o.id)).eq("kind", "first").neq("status", "in_progress").limit(1)) as any[]).length > 0;
    if (!done) return { concepts: [], check_done: false };
    const concepts = must(await d().from("contents").select("id,unit_id,title,body").eq("kind", "concept").eq("review_status", "approved").eq("unit_id", a.unit_id).order("seq")) as any[];
    return { concepts, check_done: true };
  },
  // 과학 학습 자료: 이 과제의 단원·날에 맞는 승인된 학습(없으면 null)과 읽었는지
  async "sched.lesson"(b) {
    // 오답 화면: 문제 하나로 그 단원·날의 학습을 찾는다
    if (b.question_id) {
      const q = must(await d().from("questions").select("unit_id,subject,data").eq("id", b.question_id).single()) as any;
      if (q.subject !== "science" || !q.unit_id || q.data?.day == null) return { lesson: null };
      const lq = must(await d().from("science_lessons").select("id,day,title,minutes,source_ref,sections,summary").eq("unit_id", q.unit_id).eq("day", Number(q.data.day)).eq("review_status", "approved").limit(1)) as any[];
      return { lesson: lq[0] ?? null, role: "wrong", day: Number(q.data.day), read: true };
    }
    const slot = await sciSlot(req(b.assignment_id, "assignment_id"));
    if (!slot) return { lesson: null };
    const ls = must(await d().from("science_lessons").select("id,day,title,minutes,source_ref,sections,summary").eq("unit_id", slot.a.unit_id).eq("day", slot.day).eq("review_status", "approved").limit(1)) as any[];
    if (!ls[0]) return { lesson: null, role: slot.role, day: slot.day };
    // 서술형 칸은 같은 날 개념 확인 칸에서 읽었으면 읽은 것으로 본다
    const sib = must(await d().from("assignments").select("id").eq("unit_id", slot.a.unit_id)) as any[];
    const rd = must(await d().from("science_lesson_reads").select("assignment_id").eq("lesson_id", ls[0].id).in("assignment_id", sib.map((x) => x.id))) as any[];
    return { lesson: ls[0], role: slot.role, day: slot.day, read: rd.some((r) => r.assignment_id === slot.a.id) || (slot.role === "essay" && rd.length > 0) };
  },
  async "sched.lesson_read"(b) {
    const slot = await sciSlot(req(b.assignment_id, "assignment_id"));
    if (!slot) throw new HttpError(400, "과학 과제가 아니야");
    const lessonId = req(b.lesson_id, "lesson_id");
    const sec = Math.max(0, Math.min(3600, Math.round(Number(b.seconds) || 0)));
    must(await d().from("science_lesson_reads").upsert({ assignment_id: slot.a.id, lesson_id: lessonId, seconds: sec, read_at: new Date().toISOString() }, { onConflict: "assignment_id", ignoreDuplicates: true }));
    return { ok: true };
  },
};
const ROUTES: Record<string, Record<string, (b: any) => Promise<unknown>>> = { parent: parentOps, child: childOps };

async function roleOf(key: string | null) {
  if (!key || key.length < 16 || key.length > 128) return null;
  const rows = must(await db().from("access_keys").select("role,expires_at").eq("key_hash", await sha256(key)).is("revoked_at", null).limit(1)) as any[];
  const r = rows[0];
  if (!r) return null;
  if (r.expires_at && new Date(r.expires_at) < new Date()) return null;
  return r.role as string;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "POST만 받아요" }), { status: 405, headers });
  try {
    const role = await roleOf(request.headers.get("x-access-key"));
    if (!role || !ROUTES[role]) throw new HttpError(401, "접속 주소가 올바르지 않아요");
    const body = await request.json().catch(() => ({}));
    const op = String(body.op ?? "");
    const fn = ROUTES[role][op];
    if (!fn || !Object.hasOwn(ROUTES[role], op)) throw new HttpError(403, "이 화면에서는 할 수 없는 동작이에요");
    return new Response(JSON.stringify({ data: await fn(body.args ?? {}) }), { headers });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), { status, headers });
  }
});
