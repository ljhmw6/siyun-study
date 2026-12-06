"use client";
// 브라우저는 DB에 직접 접근하지 않고, 접속 키를 담아 서버 함수(api)만 호출한다.
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api";

export function loadKey(name: "p" | "c"): string | null {
  if (typeof window === "undefined") return null;
  const h = window.location.hash.replace(/^#/, "");
  if (h.length >= 16) {
    localStorage.setItem(`siyun-key-${name}`, h);
    history.replaceState(null, "", window.location.pathname);
    return h;
  }
  return localStorage.getItem(`siyun-key-${name}`);
}
export function clearKey(name: "p" | "c") { localStorage.removeItem(`siyun-key-${name}`); }

export async function call<T = any>(key: string, op: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(BASE, { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ op, args }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `오류 ${res.status}`);
  return j.data as T;
}

// 사진을 줄여서(긴 변 1400px, JPEG 0.75: 풀이 글씨는 잘 보이고 한 장 200KB 안팎) data URL로
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const k = Math.min(1, 1400 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.75);
}

export const CAUSE_LABEL: Record<string, string> = {
  concept: "개념 이해 부족", missed_condition: "조건 놓침", interpretation: "질문 의도 오해", strategy: "풀이 방법 선택 못함",
  calculation: "계산·단순 실수", careless: "계산·단순 실수", reasoning: "근거·설명 부족", expression: "답안 불완전",
  no_check: "검토 안 함", apply: "알지만 적용 못함", data: "자료 해석", other: "기타", unsure: "잘 모르겠어",
};
// 오답 원인 9가지 + 모르겠음(고르는 순서)
export const CAUSE_PICK = ["concept", "missed_condition", "interpretation", "strategy", "calculation", "reasoning", "expression", "no_check", "apply", "unsure"];
// 아이 화면용 말투
export const CHILD_CAUSE: Record<string, string> = {
  concept: "개념이 헷갈렸어", missed_condition: "문제 조건을 놓쳤어", interpretation: "묻는 걸 다르게 이해했어", strategy: "어떻게 풀지 몰랐어",
  calculation: "계산이나 옮겨 쓸 때 실수했어", reasoning: "이유를 충분히 안 썼어", expression: "답을 끝까지 안 썼어(단위, 형식)",
  no_check: "내기 전에 확인 안 했어", apply: "아는데 이 문제에 어떻게 쓰는지 못 떠올렸어", unsure: "잘 모르겠어",
  careless: "계산이나 옮겨 쓸 때 실수했어", data: "자료를 잘못 읽었어", other: "기타",
};
export const SUBJECT_LABEL: Record<string, string> = { math: "수학", arith: "기초연산", science: "과학", social: "사회", vocab: "어휘", english: "영어", writing: "영작" };
export const STATUS_LABEL: Record<string, string> = {
  grading: "채점 대기", wrong_confirmed: "오답 확인", retry_waiting: "재풀이 대기", retry_submitted: "재풀이 제출",
  remedial_needed: "보충 학습 필요", resolved: "해결 확인", reviewing: "누적 복습", retained: "복습 통과",
};
export const SUBJECT_ICON: Record<string, string> = { math: "🔢", arith: "➗", science: "🔬", social: "🌏", vocab: "📝", english: "🔤", writing: "✍️", wrong_review: "🔁", reflection: "💭", checkin: "✅", prep: "🎒" };
// 과목별 색(아이 화면 카드 왼쪽 띠·아이콘 배경)
export const SUBJECT_TONE: Record<string, { bar: string; bg: string; text: string }> = {
  math: { bar: "bg-indigo-500", bg: "bg-indigo-50", text: "text-indigo-700" },
  arith: { bar: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-700" },
  science: { bar: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
  social: { bar: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
  vocab: { bar: "bg-sky-500", bg: "bg-sky-50", text: "text-sky-700" },
  english: { bar: "bg-rose-400", bg: "bg-rose-50", text: "text-rose-700" },
  writing: { bar: "bg-teal-500", bg: "bg-teal-50", text: "text-teal-700" },
};
export const ITEM_STATUS: Record<string, string> = { planned: "예정", in_progress: "하는 중", done: "끝", skipped: "건너뜀" };
export const STAGE_LABEL: Record<string, string> = { diagnostic: "진단", prereq: "선수", concept_check: "개념 확인", basic: "기본", applied: "응용", advanced: "심화", top: "최상위", descriptive: "서술형", unit_eval: "단원 평가", review: "복습", remedial: "보충", similar: "유사" };
export const QTYPE_LABEL: Record<string, string> = { mc: "객관식", short: "단답", choice: "고르기", sentence: "문장", essay: "서술", data: "자료 해석", steps: "단계", classify: "분류", paper: "교재(종이)" };
