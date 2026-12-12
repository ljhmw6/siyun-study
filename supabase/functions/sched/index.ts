// 일정 만들기·진도 제안 적용 작은 함수 (12/12 과학 '매일 개념 확인 5 + 서술형 2'를 api 재배포 없이 내보내려고).
// 코드는 api/progress.ts를 그대로 쓴다. api를 다시 배포하면 같은 코드라 어느 쪽으로 가도 결과가 같다.
// 배포할 때는 한 파일로 묶어서 올린다:
//   npx esbuild supabase/functions/sched/index.ts --bundle --format=esm --platform=neutral --charset=utf8 --external:@supabase/supabase-js --outfile=/tmp/sched.js
import { db, HttpError, must, req, sha256 } from "../api/shared.ts";
import { applyProposal, generateSchedule } from "../api/progress.ts";
import { addDays, seoulToday } from "../api/shared.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-access-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "content-type": "application/json; charset=utf-8",
};
const d = () => db();

const parentOps: Record<string, (b: any) => Promise<unknown>> = {
  async "sched.generate"(b) {
    const from = b.from ?? seoulToday();
    return await generateSchedule(from, b.to ?? addDays(from, 6));
  },
  async "sched.decide"(b) {
    return await applyProposal(req(b.id, "id"), req(b.action, "action"), b.params, b.note);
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
