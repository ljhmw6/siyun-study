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

export async function call<T = any>(key: string, op: string, args: Record<string, unknown> = {}, opts: { keepalive?: boolean } = {}): Promise<T> {
  // 국어 어휘(kvocab.*)·사회(social.*)·관찰 보조(insight.*)는 작은 전용 함수로 간다(api 함수 재배포 부담을 줄이려고)
  // 코인 차감(coin.*)은 작은 coin 함수로 간다(12/23 잘못했을 때 부모가 코인 빼기)
  // 이용권(coupon.*)은 코인과 따로인 작은 coupon 함수로 간다(시윤랩 완료 보상)
  // 채점 기다리는 오답 목록(wrongq.*)도 작은 함수로 간다(12/12 누적 복습 두 번 제출 막기)
  // 일정 만들기·진도 제안 적용은 작은 sched 함수로 보낸다(12/12 과학 매일 개념 확인 5 + 서술형 2를 api 재배포 없이 내보내려고)
  // 과학 학습 기록(회차별·자주 틀리는 내용·서술형, scirec.*)도 작은 함수로 간다(12/12)
  // 첫 화면(아이 today, 부모 dashboard)은 작은 fast 함수로 간다(12/18 속도 개선: 조회를 한꺼번에)
  // 영어 문법 진도 현황(grammar.overview)은 작은 gram 함수로 간다(12/28 문제가 935개로 늘어 api v26에서 주소 길이 500 → 로딩만 되던 것)
  // 수학 승인 대기 목록(mathrev.list)도 작은 함수로 간다(12/28 api는 200개까지만 돌려줘 단원 문제가 빠져 보이던 것)
  const alias: Record<string, string> = { "grammar.overview": "gram.overview", "schedule.generate": "sched.generate", "progress.decide": "sched.decide", today: "fast.today", dashboard: "fast.dashboard", "progress.evaluate": "fast.evaluate" };
  op = alias[op] ?? op;
  const pre = op.split(".")[0];
  const url = pre === "fast" || pre === "kvocab" || pre === "social" || pre === "insight" || pre === "sched" || pre === "coupon" || pre === "coin" || pre === "wrongq" || pre === "scirec" || pre === "relook" || pre === "info" || pre === "news" || pre === "map" || pre === "prep" || pre === "diary" || pre === "gram" || pre === "mathrev" ? BASE.replace(/\/api$/, `/${pre}`) : BASE;
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ op, args }), keepalive: opts.keepalive });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `오류 ${res.status}`);
  return j.data as T;
}

// 사진을 줄여서(긴 변 1400px, JPEG 0.75: 풀이 글씨는 잘 보이고 한 장 200KB 안팎) data URL로
// side: 긴 변 크기(기록용 사진은 더 크게 남긴다)
export async function shrinkPhoto(file: File, side = 1400, quality = 0.75): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const k = Math.min(1, side / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", quality);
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
// 회차형 과목의 '맞힐 개수 예상' 문제 수(supabase/functions/api/lessons.ts LESSON_Q와 같게)
export const LESSON_Q: Record<string, number> = { grammar: 9, society: 8, kvocab: 8 };
export const SUBJECT_LABEL: Record<string, string> = { math: "수학", arith: "기초연산", science: "과학", social: "사회(예전)", society: "사회", vocab: "어휘(예전)", english: "영어", writing: "영작", grammar: "영어 문법", kvocab: "어휘", info: "정보" };
export const STATUS_LABEL: Record<string, string> = {
  grading: "채점 대기", wrong_confirmed: "오답 확인", retry_waiting: "재풀이 대기", retry_submitted: "재풀이 제출",
  remedial_needed: "보충 학습 필요", resolved: "해결 확인", reviewing: "누적 복습", retained: "복습 통과",
};
export const SUBJECT_ICON: Record<string, string> = { math: "🔢", arith: "➗", science: "🔬", social: "🌏", society: "🌏", vocab: "📝", english: "🔤", writing: "✍️", grammar: "🔤", kvocab: "📚", info: "💻", wrong_review: "🔁", reflection: "💭", checkin: "✅", prep: "🎒" };
// 과목별 색(아이 화면 카드 왼쪽 띠·아이콘 배경)
export const SUBJECT_TONE: Record<string, { bar: string; bg: string; text: string }> = {
  math: { bar: "bg-indigo-500", bg: "bg-indigo-50", text: "text-indigo-700" },
  arith: { bar: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-700" },
  science: { bar: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
  social: { bar: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
  society: { bar: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
  vocab: { bar: "bg-sky-500", bg: "bg-sky-50", text: "text-sky-700" },
  english: { bar: "bg-rose-400", bg: "bg-rose-50", text: "text-rose-700" },
  writing: { bar: "bg-teal-500", bg: "bg-teal-50", text: "text-teal-700" },
  grammar: { bar: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-700" },
  kvocab: { bar: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
  info: { bar: "bg-sky-600", bg: "bg-sky-50", text: "text-sky-700" },
};
export const ITEM_STATUS: Record<string, string> = { planned: "예정", in_progress: "하는 중", done: "끝", skipped: "건너뜀" };
export const STAGE_LABEL: Record<string, string> = { diagnostic: "진단", prereq: "선수", concept_check: "개념 확인", basic: "기본", applied: "응용", advanced: "심화", top: "최상위", descriptive: "서술형", unit_eval: "단원 평가", review: "복습", remedial: "보충", similar: "유사" };
export const QTYPE_LABEL: Record<string, string> = { mc: "객관식", short: "단답", choice: "고르기", sentence: "문장", essay: "서술", data: "자료 해석", steps: "단계", classify: "분류", paper: "교재(종이)" };

// 맞았지만 보완: 부모가 고르는 이유와 아이 화면 문구
export const POLISH_REASONS: [string, string, string][] = [
  ["no_basis", "근거 없음", "왜 그런지 이유를 더 써 줘"],
  ["no_condition", "조건 확인 없음", "문제 조건을 어떻게 썼는지 적어 줘"],
  ["no_verify", "검산 없음", "답이 맞는지 확인한 방법을 적어 줘"],
  ["format", "답 형식", "단위나 답 쓰는 형식을 고쳐서 다시 써 줘"],
];
// 채점 뒤 돌아보기 보기
export const WHY_DIFF = ["예상이 맞았어", "조건을 놓쳤어", "검토를 안 했어", "개념이 헷갈렸어", "생각보다 어려웠어", "생각보다 쉬웠어"];
export const NEXT_ACTIONS = ["문제 조건에 밑줄 긋기", "내기 전에 한 번 더 풀기", "단위 확인하기", "모르면 바로 도움 요청하기"];
// 코인을 받을 때 이유를 같이 보여 준다: "스스로 시작 +3"
export function coinText(coins?: { label: string; xp: number }[]): string | null {
  return coins?.length ? coins.map((c) => `${c.label} +${c.xp}`).join(" · ") : null;
}

// 오답 문제에 시윤이가 낸 답(부모 전용 작은 함수 wrong-answers)
export async function wrongAnswers(questionIds: string[]): Promise<any[]> {
  const key = typeof window === "undefined" ? null : localStorage.getItem("siyun-key-p");
  if (!key || !questionIds.length) return [];
  const res = await fetch(BASE.replace(/\/api$/, "/wrong-answers"), { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ args: { question_ids: questionIds } }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `오류 ${res.status}`);
  return j.data ?? [];
}
