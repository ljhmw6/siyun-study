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
  research_add: "조사했어", research_edit: "조사를 고쳤어", design_add: "설계를 했어", design_version: "설계를 고쳤어(새 버전)",
  safety_ok: "어른이 안전 확인을 했어", safety_hold: "어른이 안전 때문에 잠깐 멈춰 달래", build_add: "만들기 기록을 남겼어", build_edit: "만들기 기록을 고쳤어",
  build_done: "다 만들었어", exp_add: "실험 계획을 세웠어", exp_edit: "실험 계획을 고쳤어", trial_add: "실험했어", exp_result: "실험 결과를 정리했어",
  improve_add: "개선했어", improve_retest: "고친 걸로 다시 실험했어",
  coach_ask: "코치한테 물어봤어", coach_ok: "코치 답장이 왔어",
};

// ---------- Phase 2: 조사·설계·제작·실험·개선 ----------
export const RESEARCH_KIND: [key: string, label: string, hint: string][] = [
  ["product", "기존 제품", "비슷한 일을 하는 물건"], ["method", "지금 쓰는 방법", "사람들이 이미 하는 해결법"], ["principle", "과학 원리", "내 발명에 쓰일 원리"],
];
export const RESEARCH_KIND_LABEL: Record<string, string> = Object.fromEntries(RESEARCH_KIND.map(([k, l]) => [k, l]));
export const SURE: [key: string, label: string, tone: string][] = [
  ["checked", "확인했어(출처 있음)", "bg-emerald-100 text-emerald-800"], ["guess", "내 짐작(아직 확인 안 함)", "bg-amber-100 text-amber-800"],
];
export const SURE_LABEL: Record<string, string> = { checked: "확인함", guess: "짐작" };
export const SURE_TONE: Record<string, string> = Object.fromEntries(SURE.map(([k, , t]) => [k, t]));
// 어른과 함께 해야 하는 작업(지시서 8장): 이 표시가 있으면 부모 안전 확인 전엔 만들기·실험 기록을 못 남긴다
export const HAZARDS: [key: string, label: string, icon: string][] = [
  ["electric", "전기(건전지·전선·모터)", "⚡"], ["heat", "열(글루건·불·뜨거운 물)", "🔥"], ["sharp", "날카로운 도구(칼·송곳·톱)", "🔪"], ["other", "그 밖에 위험할 수 있는 것", "⚠️"],
];
export const HAZARD_LABEL: Record<string, string> = Object.fromEntries(HAZARDS.map(([k, l]) => [k, l]));
export const HAZARD_ICON: Record<string, string> = Object.fromEntries(HAZARDS.map(([k, , i]) => [k, i]));
export const DIFF: [key: string, label: string][] = [["easy", "쉬워"], ["normal", "보통"], ["hard", "어려워"]];
export const DIFF_LABEL: Record<string, string> = Object.fromEntries(DIFF);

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

export function coachDesign(d: Any | null, hasFinal: boolean): Coach[] {
  if (!d) return [{ q: hasFinal ? "고른 아이디어를 실제로 만들려면 어떤 부품이 필요할까?" : "아이디어를 먼저 골라 두면 설계가 쉬워. 어떤 아이디어로 만들 거야?", why: "부품마다 하는 일을 적으면 설계도가 돼." }];
  const out: Coach[] = [];
  const parts = (d.parts ?? []) as Any[];
  if (parts.length) out.push({ q: `'${parts[0].name}'이(가) 없으면 네 발명품은 어떻게 작동할까?`, why: "꼭 필요한 부품인지 확인해 보는 거야." });
  else out.push({ q: "어떤 부품이 들어가고, 부품마다 무슨 일을 해?", why: "부품의 역할을 알면 고장 난 곳도 찾기 쉬워." });
  if (!len(d.expected_problems)) out.push({ q: "만들다가 생길 수 있는 문제는 뭘까?", why: "미리 생각해 두면 덜 당황해." });
  if (!(d.steps ?? []).length) out.push({ q: "무엇부터 만들 거야? 순서를 적어 볼래?" });
  if (!len(d.how)) out.push({ q: "이 설계는 어떤 원리로 문제를 해결해?" });
  return out;
}
export function coachTest(exps: Any[], improvements: Any[]): Coach[] {
  if (!exps.length) return [{ q: "네 발명품이 정말 문제를 해결하는지 어떻게 확인할 수 있을까?", why: "지금 쓰는 방법과 나란히 비교해 보면 확실해져." }];
  const out: Coach[] = [];
  const e = exps[exps.length - 1];
  if (!len(e.compare)) out.push({ q: "무엇과 비교할 거야? 지금 쓰는 방법이랑 비교하면 어때?", why: "비교 대상이 있어야 좋아졌는지 알 수 있어." });
  if (!len(e.measures)) out.push({ q: "무엇을 숫자로 잴 수 있을까? (시간, 길이, 무게, 개수…)", why: "숫자로 재면 느낌보다 정확해." });
  const tr = (e.trials ?? []) as Any[];
  if (tr.length === 1) out.push({ q: "한 번 더 해 봐도 같은 결과가 나올까?", why: "여러 번 해 봐야 우연인지 아닌지 알 수 있어." });
  if (tr.some((t) => len(t.unexpected) && !len(t.cause_guess))) out.push({ q: "이번 실험에서 예상과 다른 결과가 나온 이유는 무엇일까?", why: "예상과 다른 결과는 실패가 아니라 중요한 단서야." });
  if (tr.length >= 2 && !len(e.result)) out.push({ q: "회차별 결과를 모아 보면 무엇을 알 수 있어?" });
  if (len(e.result) && !improvements.length) out.push({ q: "한 부분만 바꿀 수 있다면 무엇을 먼저 바꾸고 싶어?", why: "한 번에 하나씩 바꿔야 무엇 때문에 좋아졌는지 알아." });
  return out;
}
export function coachResearch(rs: Any[]): Coach[] {
  if (!rs.length) return [{ q: "네 아이디어와 비슷한 물건이 이미 있을까? 가게나 집에서 찾아봐.", why: "비슷한 게 있어도 괜찮아. 그 물건이 못 푸는 문제를 찾으면 돼." }];
  const out: Coach[] = [];
  if (rs.some((r) => !len(r.limits))) out.push({ q: "그 제품은 어떤 문제를 아직 못 풀고 있어?", why: "기존 제품의 한계가 네 발명이 들어갈 자리야." });
  if (rs.some((r) => !len(r.difference))) out.push({ q: "네 아이디어는 그것과 뭐가 달라?" });
  if (rs.every((r) => r.sure === "guess")) out.push({ q: "짐작한 내용을 어디서 확인할 수 있을까? (책, 가게, 어른께 묻기)", why: "확인한 것과 짐작을 나눠 두면 보고서가 믿음직해져." });
  if (!rs.some((r) => r.kind === "principle")) out.push({ q: "네 발명에는 어떤 과학 원리가 쓰일까?" });
  return out;
}

// 다음 단계 버튼(아이가 직접 넘김)
export function nextStage(s: string): string | null {
  const i = INV_STAGES.findIndex(([k]) => k === s);
  return i >= 0 && i < INV_STAGES.length - 1 ? INV_STAGES[i + 1][0] : null;
}
