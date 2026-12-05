// 시윤 공부방 알림 서비스 워커: 루틴 시간 알림을 받아 보여 준다
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { title: "시윤 공부방", body: event.data ? event.data.text() : "" }; }
  event.waitUntil(self.registration.showNotification(d.title || "시윤 공부방", {
    body: d.body || "",
    tag: d.tag || "siyun",
    renotify: true,
    requireInteraction: true,
    vibrate: [400, 150, 400, 150, 400],
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    data: { url: d.url || "/c" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/c";
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if (new URL(c.url).pathname.startsWith("/c")) { await c.focus(); return; } }
    await self.clients.openWindow(url);
  })());
});
