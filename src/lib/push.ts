"use client";
// 생활 루틴 알림(웹 푸시) 켜기. 서버 함수 push-cron이 루틴 시간에 알림을 보낸다.
const API = process.env.NEXT_PUBLIC_API_URL ?? "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api";
const PUSH = API.replace(/\/api$/, "/push-cron");

export type PushState = "unsupported" | "denied" | "off" | "on";

function b64ToBytes(b64: string) {
  const s = (b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(s);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function pushState(): Promise<PushState> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

// 앱을 열 때마다 서비스 워커를 등록해 두고, 이미 켜져 있으면 등록 정보를 서버에 다시 알린다(기기 교체·만료 대비)
export async function refreshPush(key: string) {
  if ((await pushState()) !== "on") { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); return; }
  const reg = await navigator.serviceWorker.register("/sw.js");
  const sub = await reg.pushManager.getSubscription();
  if (sub) await fetch(PUSH, { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ subscribe: sub.toJSON() }) }).catch(() => {});
}

export async function enablePush(key: string): Promise<string> {
  const st = await pushState();
  if (st === "unsupported") throw new Error("이 브라우저는 알림을 지원하지 않아요. 크롬으로 열어 주세요.");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("알림이 허용되지 않았어요. 크롬 설정 → 사이트 설정 → 알림에서 허용해 주세요.");
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const { publicKey } = await (await fetch(PUSH + "?vapid=1")).json();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(publicKey) });
  const r = await fetch(PUSH, { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ subscribe: sub.toJSON() }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "알림 등록에 실패했어요");
  await fetch(PUSH, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ test: sub.endpoint }) });
  return "알림을 켰어요. 시험 알림이 곧 와요!";
}
