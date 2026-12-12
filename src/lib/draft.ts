"use client";
import { useCallback, useState } from "react";

// 쓰던 답 임시 저장(지향 12/12 "멈춤 했더니 쓰던 영작이 날아갔다")
// 서술형·영작처럼 길게 쓰는 칸은 쓰는 대로 이 기기(태블릿)에 저장해 두고, 멈춤·화면 이동·새로고침 뒤에도 그대로 되살린다.
// 제출에 성공하면 clear()로 지운다. 2주 지난 것은 버린다.
const TTL = 14 * 864e5;
const PRE = "siyun-draft:";

function read<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(PRE + key);
    if (!raw) return undefined;
    const x = JSON.parse(raw);
    if (!x || Date.now() - x.t > TTL) { localStorage.removeItem(PRE + key); return undefined; }
    return x.v as T;
  } catch { return undefined; }
}

export function useDraft<T>(key: string | null, init: T): [T, (v: T) => void, () => void] {
  const [v, setV] = useState<T>(() => (key && typeof window !== "undefined" ? read<T>(key) ?? init : init));
  const set = useCallback((nv: T) => {
    setV(nv);
    if (!key) return;
    try { localStorage.setItem(PRE + key, JSON.stringify({ v: nv, t: Date.now() })); } catch { /* 저장 공간이 없으면 화면 값만 유지 */ }
  }, [key]);
  const clear = useCallback(() => { if (key) try { localStorage.removeItem(PRE + key); } catch { /* 무시 */ } }, [key]);
  return [v, set, clear];
}
