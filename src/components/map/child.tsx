"use client";
// 아이 화면 '모험' 탭(12/22 지향): 시윤이의 모험 지도. 화면·사진은 비공개 저장소에 있고 map 함수가 접속 키를 확인해 내보낸다.
// 지도는 iframe 안에서 돌고, 한마디·도전 저장과 시윤랩 이동은 postMessage로 받는다.
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn } from "@/components/ui";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type Api = (op: string, args?: Any) => Promise<Any>;

export function MapTab({ api, say, onClose }: { api: Api; say: (m: string) => void; onClose: () => void }) {
  const [html, setHtml] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const saving = useRef<Promise<unknown>>(Promise.resolve());

  const load = useCallback(() => { api("map.page").then((r) => setHtml(r.html)).catch((e) => setErr((e as Error).message)); }, [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const d = e.data ?? {};
      if (d.map === "close") onClose();
      // 앞 저장이 끝난 뒤 이어서 보내 순서가 뒤바뀌지 않게 한다
      if (d.map === "save") saving.current = saving.current.then(() => api("map.save", { say: d.st.say, goals: d.st.q })).catch(() => say("저장하지 못했어. 인터넷을 확인하고 다시 해 줘"));
      if (d.map === "lab") {
        if (!localStorage.getItem("siyun-key-lab")) return say("이 기기에서는 시윤랩 전용 주소로 먼저 들어가 줘");
        saving.current.finally(() => { window.location.href = d.to === "inv" ? "/lab?go=invent" : "/lab"; });
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [api, say, onClose]);

  return (
    <div className="fixed inset-0 z-40 bg-[#18a4dc]">
      {html ? <iframe ref={frame} title="시윤이의 모험 지도" srcDoc={html} allowFullScreen className="h-full w-full border-0" /> : (
        <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center text-white">
          <p className="text-2xl font-bold">{err ?? "모험 지도를 펼치는 중이야"}</p>
          <div className="flex gap-3">{err && <Btn onClick={() => { setErr(null); load(); }}>다시 열기</Btn>}<Btn kind="sub" onClick={onClose}>공부방으로</Btn></div>
        </div>
      )}
    </div>
  );
}
