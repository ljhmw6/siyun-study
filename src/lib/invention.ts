// 시윤랩 발명 연구소: 이름표·단계·규칙 코치(즉시 질문). AI 답은 Phase 3에서 '늦은 답변'으로 붙는다.
import type { Coach } from "@/lib/lab";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export const INV_NAME = "발명 연구소";

// 하위 메뉴(지시서 3장). 아이 화면은 이 순서, 짧은 이름은 휴대폰용
export const INV_MENU: [key: string, label: string, short: string, icon: string][] = [
  ["dash", "발명 대시보드", "대시보드", "◎"],
  ["problems", "문제 발견 노트", "문제 노트", "✎"],
  ["ideas", "아이디어 연구실", "아이디어", "✦"],
  ["make", "설계 및 제작실", "설계·제작", "⚒"],
  ["test", "실험 및 검증실", "실험·검증", "⚗"],
  ["projects", "발명 프로젝트", "프로젝트", "▤"],
  ["contests", "발명대회 정보", "대회", "🏆"],
  ["record", "나의 발명 기록", "내 기록", "❒"],
];

export const INV_FIELDS: [key: string, label: string, hint: string][] = [
  ["life", "생활 발명", "생활 속 불편을 바로 고치는 물건"],
  ["science", "과학 원리 활용", "지렛대·자석·마찰·빛·열 같은 원리를 써서"],
  ["robot", "로봇·AI 메이커", "센서·모터·코딩으로 움직이게"],
  ["structure", "구조·설계", "모양과 짜임새를 바꿔서 더 튼튼·편하게"],
  ["creative", "창의적 문제해결", "물건이 아니라 방법·규칙을 새로 만들기"],
  ["unknown", "아직 모르겠어", "해 보면서 정해도 돼"],
];
export const FIELD_LABEL: Record<string, string> = Object.fromEntries(INV_FIELDS.map(([k, l]) => [k, l]));

// 발명 프로젝트 단계(지시서 4장)
export const INV_STAGES: [key: string, label: string][] = [
  ["idea", "아이디어 구상"], ["research", "조사 중"], ["design", "설계 중"], ["build", "제작 중"],
  ["test", "실험 중"], ["improve", "개선 중"], ["done", "완료"],
];
export const INV_STATUS_LABEL: Record<string, string> = { ...Object.fromEntries(INV_STAGES), on_hold: "보류" };
export const INV_STATUS_TONE: Record<string, string> = {
  idea: "bg-amber-100 text-amber-800", research: "bg-sky-100 text-sky-800", design: "bg-indigo-100 text-indigo-800",
  build: "bg-orange-100 text-orange-800", test: "bg-cyan-100 text-cyan-800", improve: "bg-violet-100 text-violet-800",
  done: "bg-emerald-100 text-emerald-800", on_hold: "bg-zinc-200 text-zinc-700",
};

// 문제 발견 노트 8칸(지시서 5장). observe = 기존 발명품 관찰(로드맵 1단계 '기존 발명품 10개 관찰')
export const PROBLEM_FIELDS: Record<"problem" | "observe", [key: string, label: string, hint: string, required?: boolean][]> = {
  problem: [
    ["title", "한 줄 제목", "예: 우산 물이 현관 바닥에 고여", true],
    ["situation", "어떤 상황에서 발견했어?", "언제, 어디서, 무엇을 하다가"],
    ["discomfort", "무엇이 불편했어?", "본 그대로", true],
    ["why_uncomfortable", "왜 불편하다고 생각했어?", "불편이 생기는 까닭을 네 생각대로"],
    ["who", "누가 이 문제를 겪어?", "나만? 가족? 친구? 다른 사람도?"],
    ["current_solution", "지금은 어떻게 해결하고 있어?", "사람들이 지금 쓰는 방법"],
    ["limits", "그 방법은 뭐가 아쉬워?", "지금 방법의 한계"],
    ["my_reason", "내가 해결하고 싶은 이유", "이걸 고치면 뭐가 좋아져?"],
  ],
  observe: [
    ["title", "관찰한 발명품", "예: 접이식 우산", true],
    ["situation", "어디서 봤어?", "집, 학교, 가게, 영상…"],
    ["discomfort", "어떤 불편을 해결해 줘?", "이게 없으면 뭐가 불편할까", true],
    ["why_uncomfortable", "어떻게 작동하는 것 같아?", "부품, 움직임, 원리를 네 말로"],
    ["who", "누가 써?", ""],
    ["limits", "아쉬운 점이나 더 좋게 만들 점", "내가 고친다면?"],
  ],
};
export const FREQ: [key: string, label: string][] = [["daily", "매일"], ["weekly", "일주일에 몇 번"], ["sometimes", "가끔"], ["rarely", "거의 없음"]];
export const FREQ_LABEL: Record<string, string> = Object.fromEntries(FREQ);

// 아이디어 평가 기준 6가지(지시서 6장). 점수가 아니라 '근거'를 적게 한다
export const REVIEW: [key: string, label: string, q: string][] = [
  ["solves", "문제 해결", "이 아이디어가 정말 그 문제를 해결해?"],
  ["different", "기존 제품과 다른 점", "이미 있는 물건이랑 뭐가 달라?"],
  ["principle", "원리", "왜 이 방법으로 해결돼?"],
  ["buildable", "만들 수 있어?", "집에 있는 재료로 내가 만들 수 있어?"],
  ["safe", "안전해?", "다치거나 망가질 위험은 없어?"],
  ["improvable", "더 좋게 할 수 있어?", "나중에 고칠 수 있는 부분이 있어?"],
];
export const LEVEL: [key: string, label: string, tone: string][] = [
  ["good", "그런 것 같아", "bg-emerald-100 text-emerald-800"], ["unsure", "잘 모르겠어", "bg-amber-100 text-amber-800"], ["weak", "아직 약해", "bg-rose-100 text-rose-700"],
];
export const LEVEL_TONE: Record<string, string> = Object.fromEntries(LEVEL.map(([k, , t]) => [k, t]));
export const LEVEL_LABEL: Record<string, string> = Object.fromEntries(LEVEL.map(([k, l]) => [k, l]));

export const EVENT_LABEL: Record<string, string> = {
  created: "프로젝트를 만들었어", status: "단계를 바꿨어", problem_add: "문제 노트를 썼어", observe_add: "발명품을 관찰했어",
  problem_edit: "노트를 고쳤어", problem_link: "노트를 프로젝트에 연결했어", idea_add: "아이디어를 냈어", idea_version: "아이디어를 고쳤어",
  idea_drop: "아이디어를 접어 뒀어", idea_restore: "아이디어를 다시 꺼냈어", final_pick: "최종 아이디어를 골랐어", edit: "프로젝트 정보를 고쳤어",
};

// ---------- 규칙 코치: 시윤이가 쓴 내용을 보고 질문만 한다. 문제나 아이디어를 대신 만들지 않는다 ----------
const len = (v: unknown) => String(v ?? "").trim().length;
const VAGUE = /(그냥|짜증|싫어|별로|귀찮)/;
export function coachProblem(f: Record<string, Any>, kind: "problem" | "observe"): Coach[] {
  const out: Coach[] = [];
  if (kind === "observe") {
    if (!len(f.why_uncomfortable)) out.push({ field: "why_uncomfortable", q: "이 발명품은 어떤 부분이 움직이거나 바뀌어서 불편을 없애 줄까?", why: "작동 원리를 짐작해 보면 내 발명에도 쓸 수 있어." });
    if (!len(f.limits)) out.push({ field: "limits", q: "이걸 쓰면서 아쉬웠던 적은 없어? 내가 고친다면 어디를 바꿀래?", why: "기존 발명품의 한계가 새 발명의 시작이 돼." });
    return out;
  }
  if (len(f.discomfort) && len(f.discomfort) < 12) out.push({ field: "discomfort", q: "무엇이, 언제, 어떻게 불편했는지 조금만 더 자세히 써 볼래?", why: "구체적일수록 해결 방법이 잘 떠올라." });
  if (VAGUE.test(String(f.discomfort ?? "")) || VAGUE.test(String(f.why_uncomfortable ?? ""))) out.push({ field: "why_uncomfortable", q: "'싫다'는 느낌 말고, 실제로 무슨 일이 생겨서 불편한 거야?", why: "불평과 해결할 수 있는 문제를 나눠 보는 거야." });
  if (!len(f.why_uncomfortable)) out.push({ field: "why_uncomfortable", q: "이 문제가 생기는 가장 큰 원인은 뭐라고 생각해?", why: "원인을 알면 어디를 고칠지 보여." });
  if (!len(f.who)) out.push({ field: "who", q: "너 말고 다른 사람도 이 문제를 겪을까? 누가?", why: "여러 사람이 겪는 문제면 발명의 가치가 커져." });
  if (!f.frequency) out.push({ field: "frequency", q: "이 일은 얼마나 자주 생겨?", why: "자주 생길수록 해결하면 좋은 점이 커." });
  if (!len(f.current_solution)) out.push({ field: "current_solution", q: "지금 사람들은 이 문제를 어떻게 넘기고 있어?", why: "지금 방법을 알아야 더 나은 방법을 찾지." });
  if (len(f.current_solution) && !len(f.limits)) out.push({ field: "limits", q: "지금 방법으로 왜 충분하지 않아?", why: "기존 방법의 한계가 네 발명이 들어갈 자리야." });
  if (!len(f.situation)) out.push({ field: "situation", q: "다음에 또 이 일이 생기면 언제, 어디서, 어떻게 생기는지 한 번 더 관찰해 볼래?", why: "직접 본 장면이 제일 좋은 근거야." });
  return out;
}

export function coachIdeas(ideas: Any[], hasFinal: boolean): Coach[] {
  const active = ideas.filter((i) => i.status === "active");
  const out: Coach[] = [];
  if (active.length === 0) return [{ q: "이 문제를 없애려면 무엇을 바꾸면 될까? 생각나는 대로 하나 적어 봐.", why: "처음 아이디어는 엉성해도 괜찮아." }];
  if (active.length < 3) out.push({ q: "네가 생각한 방법 말고도 다른 방식으로 해결할 수 있을까?", why: `지금 ${active.length}개야. 3개쯤 생각해 보면 비교가 쉬워져 (꼭은 아니야).` });
  const cur = active.map((i) => i.current).filter(Boolean);
  if (cur.some((v: Any) => !len(v.principle))) out.push({ q: "왜 이 방법으로 문제가 해결되는지 원리를 적어 볼래?", why: "'그냥 될 것 같아'가 아니라 이유가 있어야 해." });
  if (cur.some((v: Any) => !len(v.risk))) out.push({ q: "예상과 다르게 작동할 수 있는 건 뭘까?", why: "미리 생각해 두면 실험할 때 확인할 게 보여." });
  if (cur.some((v: Any) => !v.review?.different)) out.push({ q: "비슷한 물건이 이미 있을까? 있다면 네 아이디어는 뭐가 달라?", why: "비슷해도 괜찮아. 다른 점을 찾는 게 중요해." });
  if (active.length >= 2 && !hasFinal) out.push({ q: "아이디어들을 기준별로 비교해 보면 어떤 게 제일 나아 보여? 왜?", why: "고르는 건 네가 해." });
  return out;
}

export function coachProject(p: Any): Coach[] {
  const out: Coach[] = [];
  if (!len(p.cause)) out.push({ field: "cause", q: "이 문제가 생기는 가장 큰 원인은 뭐라고 생각해?" });
  if (!len(p.place)) out.push({ field: "place", q: "이 문제를 어디서, 어떤 상황에서 봤어?" });
  if (!len(p.why)) out.push({ field: "why", q: "이 문제를 꼭 해결하고 싶은 이유는 뭐야?" });
  if (p.field === "unknown") out.push({ field: "field", q: "해 보니 어떤 종류 발명에 가까운 것 같아? 아직 몰라도 돼." });
  return out;
}

// 다음 단계 버튼(아이가 직접 넘김)
export function nextStage(s: string): string | null {
  const i = INV_STAGES.findIndex(([k]) => k === s);
  return i >= 0 && i < INV_STAGES.length - 1 ? INV_STAGES[i + 1][0] : null;
}
