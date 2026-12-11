// 공부 시간 바로 재기 (지향 12/12 "시작해 놓고 다른 과목·밥 먹으면 시간이 너무 길게 나온다")
// - 실제 시간 = 시작~끝 − (멈춘 시간 + 자동 멈춘 시간 + 화면 떠난 시간). 겹치는 구간은 한 번만 뺀다
// - 자동 멈춤(auto_pause/auto_resume): 다른 과목을 열거나, 공부 화면을 나가거나, 화면이 꺼지거나, 오래 손을 안 대면(수학 15분·그 외 5분) 아이 화면이 남긴다
//   아이가 누른 '잠깐 멈춤'(pause)과 따로 둬서 멈춤 횟수·코인에는 섞이지 않는다
// - 그래도 계획 시간의 3배를 넘으면 '측정 이상'으로 보고 통계에서 뺀다(분은 null)
// api 함수와 작은 insight 함수가 함께 쓴다(shared.ts만 의존)
import { addDays, db, HttpError, seoulToday } from "./shared.ts";

const d = () => db();
const ok = <T>(r: { data: T | null; error: any }) => { if (r.error) throw new Error(r.error.message); return (r.data ?? []) as T; };

export const TIME_EVENTS = ["pause", "resume", "auto_pause", "auto_resume", "away"];
export const OUTLIER_X = 3; // 계획 시간의 몇 배를 넘으면 측정 이상
const NO_PLAN_CAP = 90; // 계획 시간이 없을 때 상한(분)
export const IDLE_MIN: Record<string, number> = { math: 15 }; // 손 안 댄 채 몇 분이면 확인(없으면 5분)

type Ev = { kind: string; at: string; data?: any };
type It = { started_at?: string | null; completed_at?: string | null; minutes?: number | null; est_minutes?: number | null };

// 쉰 구간들(ms): 멈춤→재개, 자동 멈춤→자동 재개, 화면 떠남(돌아온 시각에서 분만큼 앞으로). 끝까지 안 풀린 멈춤은 끝 시각까지
function idleSpans(evs: Ev[], end: number): [number, number][] {
  const spans: [number, number][] = [];
  const open: Record<string, number | null> = { pause: null, auto: null };
  for (const e of [...evs].sort((a, b) => a.at.localeCompare(b.at))) {
    const t = Date.parse(e.at);
    if (e.kind === "pause" && open.pause === null) open.pause = t;
    else if (e.kind === "resume" && open.pause !== null) { spans.push([open.pause, t]); open.pause = null; }
    else if (e.kind === "auto_pause" && open.auto === null) open.auto = t;
    else if (e.kind === "auto_resume" && open.auto !== null) { spans.push([open.auto, t]); open.auto = null; }
    else if (e.kind === "away" && Number(e.data?.minutes) > 0) spans.push([t - Number(e.data.minutes) * 60000, t]);
  }
  for (const k of ["pause", "auto"]) if (open[k] !== null) spans.push([open[k]!, end]);
  return spans;
}

export function activeTime(it: It, evs: Ev[]) {
  if (!it.started_at || !it.completed_at) return null;
  const s = Date.parse(it.started_at), e = Date.parse(it.completed_at);
  if (!(e > s)) return { raw: 0, minutes: 1, outlier: false, plan: it.minutes ?? it.est_minutes ?? null };
  // 시작~끝 안으로 자르고 겹침을 합친 뒤 뺀다
  const spans = idleSpans(evs, e).map(([a, b]) => [Math.max(a, s), Math.min(b, e)] as [number, number]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
  let idle = 0, curA = -1, curB = -1;
  for (const [a, b] of spans) {
    if (a > curB) { if (curB > curA) idle += curB - curA; curA = a; curB = b; } else curB = Math.max(curB, b);
  }
  if (curB > curA) idle += curB - curA;
  const raw = Math.round((e - s) / 60000);
  const minutes = Math.max(1, Math.round((e - s - idle) / 60000));
  const plan = it.minutes ?? it.est_minutes ?? null;
  const outlier = minutes > (plan ? plan * OUTLIER_X : NO_PLAN_CAP);
  return { raw, minutes, outlier, plan };
}

// 통계에 쓰는 분: 측정 이상이면 null(빼고 센다)
export function statMinutes(it: It, evs: Ev[]): number | null {
  const t = activeTime(it, evs);
  return t && !t.outlier ? t.minutes : null;
}

async function itemEvents(ids: string[]) {
  return ids.length ? ok(await d().from("item_events").select("schedule_item_id,kind,at,data").in("schedule_item_id", ids).in("kind", TIME_EVENTS).order("at")) as any[] : [];
}

// 부모 화면·AI 보고서: 기간 안 일정 칸별 실제 걸린 시간
export async function itemTimes(from: string, to: string) {
  const its = ok(await d().from("schedule_items").select("id,date,kind,subject,title,status,minutes,est_minutes,started_at,completed_at").gte("date", from).lte("date", to).not("started_at", "is", null).order("date")) as any[];
  const evs = await itemEvents(its.map((i) => i.id));
  return its.map((i) => {
    const e = evs.filter((x) => x.schedule_item_id === i.id);
    const t = activeTime(i, e);
    return {
      id: i.id, date: i.date, kind: i.kind, subject: i.subject, title: i.title, status: i.status, plan: i.minutes ?? null, est_minutes: i.est_minutes ?? null,
      raw: t?.raw ?? null, minutes: t?.minutes ?? null, outlier: t?.outlier ?? false,
      auto_pauses: e.filter((x) => x.kind === "auto_pause").length,
    };
  });
}

export const timeOps: Record<string, (b: any) => Promise<unknown>> = {
  async "insight.times"(b = {}) {
    const to = b.to ?? seoulToday();
    const from = b.from ?? addDays(to, -27);
    return { from, to, outlier_x: OUTLIER_X, items: await itemTimes(from, to) };
  },
};

// 아이 화면: 공부 화면이 켜짐(on)/꺼짐(off)을 알린다
// on  : 이 과목 자동 멈춤을 풀고, '하는 중'인 다른 과목은 자동 멈춤(한 번에 한 과목만 시계가 돈다)
// off : 이 과목 자동 멈춤. why = leave(화면 나감)·hidden(화면 꺼짐·다른 앱)·idle(오래 손 안 댐). idle은 마지막으로 만진 때부터
export const timeChild: Record<string, (b: any) => Promise<unknown>> = {
  async "insight.track"(b) {
    const id = String(b.id ?? "");
    if (!id) throw new HttpError(400, "id가 필요해");
    const it = (ok(await d().from("schedule_items").select("id,status,started_at").eq("id", id).limit(1)) as any[])[0];
    if (!it) throw new HttpError(404, "일정을 찾지 못했어");
    const lastAuto = async (sid: string) => (ok(await d().from("item_events").select("kind").eq("schedule_item_id", sid).in("kind", ["auto_pause", "auto_resume"]).order("at", { ascending: false }).limit(1)) as any[])[0]?.kind ?? "auto_resume";
    const now = new Date();
    if (b.on) {
      const others = ok(await d().from("schedule_items").select("id").eq("status", "in_progress").neq("id", id).gte("date", addDays(seoulToday(), -14))) as any[];
      for (const o of others) if ((await lastAuto(o.id)) !== "auto_pause") await d().from("item_events").insert({ schedule_item_id: o.id, kind: "auto_pause", by: "system", data: { why: "switch", to: id } });
      if (it.status === "in_progress" && (await lastAuto(id)) === "auto_pause") await d().from("item_events").insert({ schedule_item_id: id, kind: "auto_resume", by: "system" });
      return { ok: true };
    }
    if (it.status !== "in_progress" || (await lastAuto(id)) === "auto_pause") return { ok: true, skipped: true };
    const why = ["leave", "hidden", "idle"].includes(b.why) ? b.why : "leave";
    // idle: 마지막으로 만진 때로 되돌려 기록(시작 전·1시간 전보다 앞으로는 안 감)
    let at = now;
    if (why === "idle" && b.since) {
      const t = Date.parse(String(b.since));
      if (Number.isFinite(t)) at = new Date(Math.min(now.getTime(), Math.max(t, now.getTime() - 3600_000, it.started_at ? Date.parse(it.started_at) : 0)));
    }
    const r = await d().from("item_events").insert({ schedule_item_id: id, kind: "auto_pause", by: "system", data: { why }, at: at.toISOString() });
    if (r.error) throw new HttpError(500, r.error.message);
    return { ok: true };
  },
};
