// 부모 첫 화면(dashboard) 조회. 작은 함수 fast에서도 같은 코드를 쓰려고 parent.ts에서 떼어 냄(12/18 속도 개선)
import { addDays, db, must, seoulToday } from "./shared.ts";
import { evaluateProgress, mathMasteryCheck } from "./progress.ts";

const d = () => db();

export async function parentDashboard() {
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
}
