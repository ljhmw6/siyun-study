// 생활 루틴 알림. pg_cron이 1분마다 부른다(x-cron-secret 확인).
// GET ?vapid=1 → 공개키(알림 등록용), POST {subscribe} + x-access-key → 기기 등록, POST {test: endpoint} → 등록된 기기에 시험 알림
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-cron-secret, x-access-key", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "content-type": "application/json; charset=utf-8" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: cors });

async function config() {
  const { data, error } = await db.from("push_config").select("*").eq("id", 1).single();
  if (error) throw error;
  let c = data as any;
  if (!c.vapid_public || !c.vapid_private) {
    const k = webpush.generateVAPIDKeys();
    // 동시에 두 번 만들어지지 않게, 비어 있을 때만 채운다
    await db.from("push_config").update({ vapid_public: k.publicKey, vapid_private: k.privateKey, updated_at: new Date().toISOString() }).eq("id", 1).is("vapid_public", null);
    c = (await db.from("push_config").select("*").eq("id", 1).single()).data;
  }
  webpush.setVapidDetails("mailto:noreply@siyun-study.vercel.app", c.vapid_public, c.vapid_private);
  return c;
}

function seoulNow() {
  const d = new Date(Date.now() + 9 * 3600_000);
  return { date: d.toISOString().slice(0, 10), wd: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

async function sendAll(payload: Record<string, unknown>, onlyEndpoint?: string) {
  let q = db.from("push_subscriptions").select("*");
  q = onlyEndpoint ? q.eq("endpoint", onlyEndpoint) : q.eq("role", "child");
  const { data: subs } = await q;
  let ok = 0;
  for (const s of (subs ?? []) as any[]) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 600, urgency: "high" });
      ok++;
      await db.from("push_subscriptions").update({ last_ok_at: new Date().toISOString() }).eq("id", s.id);
    } catch (e) {
      const code = (e as any)?.statusCode;
      if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("id", s.id); // 만료된 등록
      else console.error("push 실패", code, (e as Error).message);
    }
  }
  return ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    const c = await config();
    const url = new URL(req.url);
    if (req.method === "GET" && url.searchParams.has("vapid")) return json({ publicKey: c.vapid_public });
    const body = await req.json().catch(() => ({}));
    if (body.subscribe) {
      // 아이(또는 부모) 접속 키가 맞을 때만 등록
      const key = req.headers.get("x-access-key") ?? "";
      if (key.length < 16 || key.length > 128) return json({ error: "접속 주소가 올바르지 않아요" }, 401);
      const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)))].map((b) => b.toString(16).padStart(2, "0")).join("");
      const { data: k } = await db.from("access_keys").select("role").eq("key_hash", hash).is("revoked_at", null).maybeSingle();
      const role = (k as any)?.role;
      if (role !== "child" && role !== "parent") return json({ error: "접속 주소가 올바르지 않아요" }, 401);
      const sub = body.subscribe;
      if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth || !String(sub.endpoint).startsWith("https://")) return json({ error: "알림 등록 정보가 올바르지 않아요" }, 400);
      const { error } = await db.from("push_subscriptions").upsert({ role, endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300) }, { onConflict: "endpoint" });
      if (error) throw error;
      return json({ ok: true });
    }
    if (body.test) {
      const n = await sendAll({ title: "알림이 켜졌어요 🔔", body: "루틴 시간이 되면 이렇게 알려 줄게요.", tag: "test" }, String(body.test));
      return json({ sent: n });
    }
    if (req.headers.get("x-cron-secret") !== c.cron_secret) return json({ error: "forbidden" }, 403);

    const now = seoulNow();
    const { data: routines } = await db.from("routines").select("id,name,scheduled_time,days,done_criteria,alarm").eq("active", true).eq("alarm", true).not("scheduled_time", "is", null);
    // 지금부터 3분 전까지 예정된 루틴(1분마다 돌지만 늦게 돌 때를 대비)
    const due = ((routines ?? []) as any[]).filter((r) => {
      if (!r.days?.includes(now.wd)) return false;
      const [h, m] = String(r.scheduled_time).split(":").map(Number);
      const t = h * 60 + m;
      return t <= now.min && now.min - t <= 3;
    });
    let sent = 0;
    for (const r of due) {
      const { data: log } = await db.from("routine_logs").select("done").eq("routine_id", r.id).eq("date", now.date).maybeSingle();
      if ((log as any)?.done) continue; // 이미 했으면 안 울림
      const ins = await db.from("push_log").insert({ routine_id: r.id, date: now.date }).select("id").single();
      if (ins.error) continue; // 오늘 이미 보냄
      const n = await sendAll({ title: `⏰ ${r.name} 할 시간이에요`, body: r.done_criteria ?? "다 하면 앱에서 체크해요!", tag: `routine-${r.id}`, url: "/c" });
      await db.from("push_log").update({ sent: n }).eq("id", (ins.data as any).id);
      sent += n;
    }
    return json({ due: due.length, sent });
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
