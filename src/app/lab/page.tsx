"use client";
import { useCallback, useEffect, useState } from "react";
import { labCall } from "@/lib/lab";
import { LabApp } from "@/components/lab/child";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

// 주소 # 뒤의 시윤랩 전용 키를 이 기기에 저장한다(루틴 앱 키와 따로 보관)
function loadLabKey(): string | null {
  const h = window.location.hash.replace(/^#/, "");
  if (h.length >= 16) {
    localStorage.setItem("siyun-key-lab", h);
    history.replaceState(null, "", window.location.pathname + window.location.search);
    return h;
  }
  return localStorage.getItem("siyun-key-lab");
}

export default function LabPage() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [start, setStart] = useState<string | null>(null);
  useEffect(() => { setStart(new URLSearchParams(window.location.search).get("go")); setKey(loadLabKey()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- 주소의 키는 브라우저에서만 읽을 수 있다
  const api = useCallback((op: string, args: Any = {}): Promise<Any> => labCall<Any>(key!, op, args), [key]);
  if (key === undefined) return null;
  if (!key) return <main className="p-8 text-center text-lg">시윤랩 전용 주소로 들어와 줘.</main>;
  return <LabApp api={api} start={start} />;
}
