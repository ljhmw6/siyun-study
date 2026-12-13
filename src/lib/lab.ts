"use client";
// 시윤랩(Siyun Lab): 루틴 앱과 따로 도는 lab 서버 함수를 부른다.
const LAB_URL = process.env.NEXT_PUBLIC_LAB_URL ?? "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/lab";
export const LAB_NAME = "시윤랩";

// 발명 연구소(inv.*)는 작은 inv 함수로 간다(같은 키)
const INV_URL = process.env.NEXT_PUBLIC_INV_URL ?? LAB_URL.replace(/\/lab$/, "/inv");
export async function labCall<T = any>(key: string, op: string, args: Record<string, unknown> = {}): Promise<T> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const res = await fetch(op.startsWith("inv.") ? INV_URL : LAB_URL, { method: "POST", headers: { "content-type": "application/json", "x-access-key": key }, body: JSON.stringify({ op, args }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `오류 ${res.status}`);
  return j.data as T;
}

// 9단계 흐름(지시서 5장). 화면의 단계 막대에 쓴다.
export const STAGES: [key: string, label: string][] = [
  ["idea", "아이디어"], ["proposal", "제안"], ["approval", "승인"], ["planning", "계획"], ["execution", "실행"],
  ["checkpoint", "중간 점검"], ["finalization", "완성"], ["reflection", "회고"], ["done", "포트폴리오"],
];
export const STATUS_LABEL: Record<string, string> = {
  proposal: "제안서 쓰는 중", approval: "승인 기다리는 중", on_hold: "보류", rejected: "반려", planning: "계획 세우기",
  execution: "실행 중", checkpoint: "중간 점검", finalization: "결과물 완성", reflection: "회고", done: "완료", stopped: "멈춤",
};
export const STATUS_TONE: Record<string, string> = {
  proposal: "bg-slate-100 text-slate-700", approval: "bg-amber-100 text-amber-800", on_hold: "bg-orange-100 text-orange-800",
  rejected: "bg-rose-100 text-rose-700", planning: "bg-sky-100 text-sky-800", execution: "bg-teal-100 text-teal-800",
  checkpoint: "bg-cyan-100 text-cyan-800", finalization: "bg-violet-100 text-violet-800", reflection: "bg-fuchsia-100 text-fuchsia-800",
  done: "bg-emerald-100 text-emerald-800", stopped: "bg-zinc-200 text-zinc-700",
};
export const ACTIVE = ["approval", "on_hold", "planning", "execution", "checkpoint", "finalization", "reflection"];
export const IDEA_STATUS: Record<string, string> = { kept: "보관", developing: "발전 중", converted: "프로젝트로 바뀜", on_hold: "보류" };
export const DECISION_LABEL: Record<string, string> = { approved: "승인", revise: "수정 요청", rejected: "반려", hold: "보류" };
export const NEEDS: [key: string, child: string, parent: string][] = [
  ["purchase", "사야 할 게 있어", "구매 필요"],
  ["outside", "밖에 나가서 해", "외부 활동"],
  ["online", "인터넷 서비스·앱을 써", "온라인 서비스 이용"],
  ["personal_info", "내 이름·사진·목소리를 올려", "개인정보 공개"],
  ["danger", "불·칼·전기·약품 같은 걸 써", "위험할 수 있는 활동"],
];
export const CHECKS: [key: string, label: string][] = [
  ["topic", "주제 적절성"], ["safety", "안전성"], ["cost", "비용"], ["materials", "준비물"],
  ["outside", "외부 활동"], ["online", "온라인 서비스 이용"], ["privacy", "개인정보 위험"],
];
export const PROPOSAL_FIELDS: [key: string, label: string, hint: string, required?: boolean][] = [
  ["title", "프로젝트 제목", "한 줄로", true],
  ["why", "왜 시작하고 싶어?", "언제, 무엇을 보고 궁금해졌어?", true],
  ["problem", "해결하고 싶은 문제", "불편하거나 이상하다고 느낀 점"],
  ["key_question", "핵심 질문", "물음표로 끝나는 질문 하나", true],
  ["expected_result", "어떤 결과가 나올 것 같아?", "틀려도 괜찮아. 예상만"],
  ["activities", "직접 해보고 싶은 활동", "손으로 해 볼 일", true],
  ["resources", "필요한 자료", "책, 영상, 사이트 등"],
  ["materials", "준비물", "없으면 비워 둬"],
  ["done_criteria", "언제 '다 했다'고 할 수 있어?", "다른 사람이 보고 확인할 수 있게", true],
];

// ---------- 규칙 코치: 한 번에 질문 하나. 답을 대신 써 주지 않는다 ----------
const ABSTRACT = /(열심히|노력|최선|잘\s*하|꾸준히|많이|제대로)/;
const MEASURABLE = /(\d|개|번|장|명|쪽|표|그래프|친구|가족|실행|보여|발표|사진|영상|버전|완성본|측정)/;
export type Coach = { field?: string; q: string; why?: string };
export function coachProposal(f: Record<string, any>): Coach[] { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Coach[] = [];
  const t = (k: string) => String(f[k] ?? "").trim();
  if (!t("why")) out.push({ field: "why", q: "이 주제가 처음 궁금해진 순간이 언제였어?", why: "시작한 이유가 있으면 막힐 때 다시 힘이 나." });
  if (!t("key_question")) out.push({ field: "key_question", q: "제일 알고 싶은 걸 물음표로 끝나는 질문 하나로 써 볼래?", why: "예: '얼음은 소금을 뿌리면 더 빨리 녹을까?'" });
  else if (!/[?？]$/.test(t("key_question"))) out.push({ field: "key_question", q: "핵심 질문을 물음표로 끝나게 바꿔 볼래?" });
  else if (t("key_question").length < 10 || /(모든|전부|다\s)/.test(t("key_question"))) out.push({ field: "key_question", q: "질문이 조금 넓어. 직접 확인할 수 있는 작은 질문으로 좁혀 볼까?" });
  if (!t("activities")) out.push({ field: "activities", q: "직접 손으로 해 볼 일을 하나만 적어 볼래?" });
  if (!t("done_criteria")) out.push({ field: "done_criteria", q: "어떤 상태가 되면 '다 했다'고 할 거야?", why: "예: '게임 만들기' 대신 '친구가 직접 해 볼 수 있는 첫 버전'" });
  else if (!MEASURABLE.test(t("done_criteria"))) out.push({ field: "done_criteria", q: "다 했는지 다른 사람이 보고 확인할 수 있게 바꿔 볼래? 몇 개, 누가, 무엇을 보면 될까?" });
  for (const k of ["why", "activities", "done_criteria", "key_question"]) {
    if (ABSTRACT.test(t(k))) { out.push({ field: k, q: `'${t(k).match(ABSTRACT)![0]}' 대신 실제로 할 행동으로 바꿔 볼래? 무엇을, 몇 번, 언제?` }); break; }
  }
  if (!f.est_days) out.push({ field: "est_days", q: "며칠쯤 걸릴 것 같아?" });
  else if (Number(f.est_days) > 30) out.push({ field: "est_days", q: "한 달이 넘으면 길어. 첫 버전은 2주 안에 끝나게 줄여 볼까?" });
  if (!t("expected_result")) out.push({ field: "expected_result", q: "어떤 결과가 나올 것 같아? 틀려도 괜찮아, 예상만 적어 봐." });
  if ((Number(f.est_cost) > 0 || f.needs?.purchase) && !t("materials")) out.push({ field: "materials", q: "살 게 있으면 무엇을, 얼마쯤에 살지 준비물 칸에 적어 줘. 부모님이 같이 확인해." });
  if (!f.pre_difficulty || !f.pre_likelihood) out.push({ field: "pre", q: "시작하기 전에 예상해 보자. 얼마나 어려울 것 같아? 끝까지 만들 수 있을 것 같아?", why: "끝나고 실제와 비교해 볼 거야. 맞히는 게 목적이 아니야." });
  return out;
}
export function coachIdea(i: Record<string, any>): Coach[] { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Coach[] = [];
  if (!String(i.wonder ?? "").trim()) out.push({ field: "wonder", q: "이 아이디어에서 제일 궁금한 게 뭐야?" });
  if (!String(i.trigger_note ?? "").trim()) out.push({ field: "trigger_note", q: "어디서, 무엇을 보고 떠올랐어?" });
  if (!out.length) out.push({ q: "그 궁금한 걸 직접 확인하려면 뭘 해 볼 수 있을까? 떠오르면 프로젝트로 만들어 봐." });
  return out;
}
export function fmtDay(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// ---------- 2단계: 실행 계획·활동 기록·중간 점검 ----------
export const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const INTERVENTIONS: [key: string, label: string][] = [["safety", "안전 확인"], ["cost", "비용 승인"], ["materials", "준비물 지원"], ["schedule", "일정 알림"], ["direct_help", "직접 도움"], ["advice", "조언"]];
// 활동 기록: 길게 쓰지 않게, '실제로 한 것' 하나만 꼭 쓰고 나머지는 펼쳐서
export const ACTIVITY_MORE: [key: string, label: string, hint: string][] = [
  ["observed", "관찰한 것", "본 그대로, 숫자가 있으면 아래 표에"],
  ["learned", "새로 알게 된 것", "한 줄"],
  ["surprise", "예상과 달랐던 것", "생각과 다르게 나온 것"],
  ["difficulty", "막힌 곳", "어디서 멈췄어?"],
  ["changed_condition", "바꾼 조건", "실험·만들기에서 바꾼 것"],
];
export const CHECKPOINT_FIELDS: [key: string, label: string, hint: string, required?: boolean][] = [
  ["progress", "지금까지 한 것", "끝낸 단계, 만든 것", true],
  ["plan_vs_actual", "계획과 실제 차이", "더 빨랐어? 더 걸렸어? 왜?"],
  ["unexpected", "예상하지 못한 결과", ""],
  ["problems", "어려웠던 점", ""],
  ["changes", "바꿀 것", "계획을 바꾸면 이유가 돼"],
  ["next_action", "다음에 할 행동 하나", "언제, 무엇을", true],
];
export function coachPlan(p: Record<string, any>): Coach[] { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Coach[] = [];
  const ms: Record<string, any>[] = p.milestones ?? []; // eslint-disable-line @typescript-eslint/no-explicit-any
  const t = (v: unknown) => String(v ?? "").trim();
  if (!t(p.final_goal)) out.push({ field: "final_goal", q: "이 계획이 끝나면 무엇이 완성돼 있어야 해?", why: "제안서의 '다 했다' 기준을 보고 한 문장으로." });
  if (!p.planned_start) out.push({ field: "planned_start", q: "언제 처음 시작할 거야? 날짜를 정해 봐." });
  if (ms.filter((m) => t(m.goal)).length < 2) out.push({ field: "m-0-goal", q: "한 번에 다 하긴 어려워. 2~5개 단계로 나눠 볼래? 첫 단계는 30분 안에 끝낼 만큼 작게.", why: "예: 재료 모으기 → 첫 실험 → 결과 표 만들기" });
  ms.forEach((m, i) => {
    if (out.length > 6) return;
    if (t(m.goal) && ABSTRACT.test(t(m.goal))) out.push({ field: `m-${i}-goal`, q: `'${t(m.goal)}'에서 '${t(m.goal).match(ABSTRACT)![0]}' 대신 눈에 보이는 행동으로 바꿔 볼래?` });
    else if (t(m.goal) && !t(m.done_criteria)) out.push({ field: `m-${i}-done_criteria`, q: `'${t(m.goal)}' 단계는 무엇을 보면 끝났다고 할 수 있어?` });
    if (Number(m.est_minutes) > 180) out.push({ field: `m-${i}-est_minutes`, q: `'${t(m.goal)}'는 3시간이 넘어. 두 단계로 나눠 볼까?` });
  });
  if (ms.length && ms.every((m) => !m.target_date)) out.push({ field: "m-0-target_date", q: "단계마다 언제까지 할지 날짜를 정해 볼래? 대충이어도 괜찮아." });
  if (ms.length && ms.every((m) => !t(m.risks))) out.push({ field: "m-0-risks", q: "막힐 것 같은 곳이 하나 있다면 어디야? 그때 어떻게 할지 미리 적어 두자." });
  return out;
}
export function coachActivity(a: Record<string, any>): Coach[] { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Coach[] = [];
  const t = (k: string) => String(a[k] ?? "").trim();
  if (!t("did")) out.push({ field: "did", q: "오늘 실제로 손으로 한 걸 한 줄로 적어 볼래?" });
  else if (ABSTRACT.test(t("did"))) out.push({ field: "did", q: `'${t("did").match(ABSTRACT)![0]}' 말고, 무엇을 몇 번 했는지로 적어 볼래?` });
  if (t("did") && !t("next_action")) out.push({ field: "next_action", q: "다음에 제일 먼저 할 행동 하나는 뭐야?", why: "다음에 시작할 때 바로 손이 가게." });
  if (!out.length) out.push({ q: "숫자로 잴 수 있는 게 있었어? 있으면 표에 적거나 사진을 남겨 봐." });
  return out;
}

// ---------- 성장 관찰: 역량 10영역 × 4단계(부모가 근거 활동 기록과 함께 남김) ----------
export const COMPETENCIES: [key: string, label: string, observe: string][] = [
  ["initiative", "자발적 시작", "누가 말하기 전에 스스로 시작했나"],
  ["questioning", "질문 만들기", "궁금한 것을 확인할 수 있는 질문으로 바꿨나"],
  ["planning", "계획 세우기", "단계를 나누고 끝났다는 기준을 정했나"],
  ["execution", "실행", "계획한 일을 실제로 손으로 해 봤나"],
  ["persistence", "끝까지 하기", "막히거나 지루해도 다시 돌아와 이어 갔나"],
  ["problem_solving", "문제 해결", "막힌 원인을 찾고 하나씩 바꿔 봤나"],
  ["evidence", "근거 남기기", "사진·숫자·관찰로 근거를 남겼나"],
  ["completion", "완성", "완료 기준까지 결과물을 만들었나"],
  ["explanation", "설명하기", "한 일과 알게 된 것을 남에게 설명했나"],
  ["reflection", "돌아보기", "예상과 실제의 차이를 스스로 짚었나"],
];
export const LEVELS: [key: string, label: string, desc: string, tone: string][] = [
  ["not_yet", "아직", "아직 보이지 않음", "bg-slate-300"],
  ["needs_help", "도움 받아", "어른이 이끌어 줘야 함", "bg-amber-400"],
  ["partial", "일부 스스로", "일부는 혼자, 일부는 도움", "bg-sky-500"],
  ["independent", "혼자서", "스스로 해냄", "bg-emerald-500"],
];

// ---------- 7단계: 결과물·회고 ----------
export const RESULT_KINDS: [key: string, label: string, icon: string][] = [
  ["report", "보고서", "📄"], ["data", "실험 데이터", "📊"], ["build", "만든 물건", "🛠️"], ["code", "코드", "💻"], ["game", "게임", "🎮"], ["app", "앱", "📱"],
  ["slides", "발표 자료", "🖥️"], ["video", "영상", "🎬"], ["writing", "글", "✏️"], ["drawing", "그림", "🎨"], ["design", "설계도", "📐"], ["other", "기타", "✨"],
];
export const CRITERIA: [key: string, label: string][] = [["yes", "다 채웠어"], ["partly", "일부만"], ["no", "아직 못 채웠어"]];
export const REFLECT_QS: [key: string, label: string, hint: string, required?: boolean][] = [
  ["q1_wondered", "처음에 뭐가 궁금했어?", "제안서의 핵심 질문을 떠올려 봐", true],
  ["q2_found", "그래서 뭘 알아냈어?", "결과를 한두 문장으로", true],
  ["q3_diff", "처음 예상이랑 뭐가 달랐어?", "예상: … / 실제: …", true],
  ["q4_hardest", "가장 어려웠던 건 뭐야?", "언제, 무엇이", true],
  ["q5_solved", "그 어려움을 어떻게 풀었어?", "누가 도와줬다면 그것도 적어"],
  ["q6_unsolved", "아직 못 푼 건 뭐야?", "없으면 비워도 돼"],
  ["q7_change", "다시 한다면 뭘 바꿀래?", "계획, 재료, 순서 중에서"],
  ["q8_learned", "새로 배운 건 뭐야?", "지식이든 방법이든", true],
  ["q9_next_topic", "다음에 해 보고 싶은 건?", "이어서 궁금해진 것"],
];
