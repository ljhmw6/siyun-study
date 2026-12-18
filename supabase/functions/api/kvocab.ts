// 국어×영어 어휘 학습(주 2회 화·금, 회당 8단어 = 어휘집 파트 1개)
// 12/13 지향 승인 새 방식(12/15 첫 회차부터): 단어 하나를 5가지 각도로
// 흐름: 워밍업 복습 → 카드 1~4(뜻·원래 예문 → 비슷한 말·반대말·같이 쓰는 말 → 영어) → 미니 체크(뜻)
//       → 카드 5~8 → 짝 맞추기(비슷한 말) → 핵심 단어 파고들기(핵심 3단어 × C·F·E, 틀리면 카드 보고 한 번 더)
//       → 마무리 퀴즈 8(A3: 영어2+뜻1 · B2 · D1 · E1 · F1) → 문장 만들기 2(부모 채점 + AI 의견, 영작과 같은 길)
// 콘텐츠: vocab_words.extra (content/kvocab/deep_*.py). extra가 없는 파트는 예전 방식(카드·뜻·영어 퀴즈)으로 나간다.
// 문제는 회차를 열 때 만들어 vocab_sessions에 저장한다. 아이에게는 답하기 전까지 정답·원인·풀이를 보내지 않는다.
// 단어 상태(vocab_word_progress)는 워밍업과 마무리 퀴즈 결과로만 바뀐다(미니 체크·파고들기는 연습).
// 문제마다 rtype(A~F, 사회·과학과 같은 사고 유형)과 틀린 보기별 원인(why)을 담아 부모 '사고 유형별' 통계에 쌓는다.
import { db, HttpError, must, req, seoulToday } from "./shared.ts";
import { awardXp, coinNote, kstDate } from "./domain.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();
const USER = "siyun";
const STAGES = ["warmup", "check1", "check2", "deep", "final"] as const;
type Stage = typeof STAGES[number];
const STEPS = ["warmup", "cards1", "check1", "cards2", "check2", "deep", "final", "write", "done"];
const W_COLS = "id,part_number,seq,korean_word,english_word,meaning_ko,example_sentence,example_blank,active,extra";
const WARMUP_MAX = 6; // 3분 안팎
// 연속으로 맞힌 횟수 → 다음 복습까지 날짜(주 2회라 3·7·14일). 3번 연속이면 '익힘'(한 달 뒤 한 번 더)
const INTERVAL_DAYS = [0, 3, 7, 14];
const MASTER_STREAK = 3;
const MASTERED_DAYS = 30;

function shuffle<T>(a: T[]): T[] {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const uid = () => crypto.randomUUID().slice(0, 8);
const plusDays = (n: number) => new Date(Date.now() + n * 86400_000).toISOString();
const answered = (q: any) => q.picked !== undefined && q.picked !== null;

// 아이 화면에 보낼 단어: 문제(deep·final)는 빼고 카드에 쓸 것만
function cardWord(w: any) {
  const x = w.extra ?? {};
  return { ...w, extra: x.dict || x.syn ? { dict: x.dict ?? null, hanja: x.hanja ?? null, colloc: x.colloc ?? [], syn: x.syn ?? [], ant: x.ant ?? [], pair: x.pair ?? [], core: !!x.core } : null };
}

// 일정 칸 이름. 파트 1~100 = 예전 수능 어휘집(12/20까지), 101~ = 새 어휘(12/21 개편: 1단계 101~120, 2단계 201~212, 사자성어 301~324)
export function partTitle(p: number) {
  return p > 300 ? `어휘 · 사자성어 ${p % 100}회` : p > 100 ? `어휘 · ${Math.floor(p / 100)}단계 ${p % 100}회` : `국어 어휘 · 파트 ${p}`;
}

// 보기 3개를 다른 단어에서 고른다(같은 글자·빈 값 제외)
function choices(right: string, pool: string[]): { options: string[]; answer: number } {
  const others = shuffle([...new Set(pool.filter((p) => p && p !== right))]).slice(0, 3);
  const options = shuffle([right, ...others]);
  return { options, answer: options.indexOf(right) };
}

function blanked(w: any): string | null {
  if (!w.example_blank || !w.example_sentence.includes(w.example_blank)) return null;
  return w.example_sentence.split(w.example_blank).join("( 　　 )");
}

// 한 단어로 4지선다 한 문제(A 기본 개념). type: ko_en(국어→영어) | en_ko(영어→국어 뜻) | blank(예문 빈칸) | meaning(국어→뜻)
function makeQ(w: any, type: string, pool: any[]): any {
  const others = pool.filter((p) => p.id !== w.id && p.korean_word !== w.korean_word);
  const base = { id: uid(), word_id: w.id, rtype: "A" };
  if (type === "ko_en" && w.english_word) return { ...base, type, prompt: w.korean_word, ask: "알맞은 영어 단어는?", ...choices(w.english_word, others.map((o) => o.english_word)) };
  if (type === "en_ko" && w.english_word) return { ...base, type, prompt: w.english_word, ask: "이 영어 단어의 우리말 뜻은?", ...choices(w.meaning_ko, others.map((o) => o.meaning_ko)) };
  if (type === "blank" && blanked(w)) return { ...base, type, prompt: blanked(w), ask: "빈칸에 들어갈 낱말은?", ...choices(w.example_blank === w.korean_word ? w.korean_word : w.example_blank, others.map((o) => o.korean_word)) };
  // 12/18 지향: 개념 확인 형식 다양화. word = 뜻 보고 낱말 고르기(인출), ox = 낱말과 뜻이 맞는지 판단
  if (type === "word") return { ...base, type, prompt: w.meaning_ko, ask: "이 뜻을 가진 낱말은?", ...choices(w.korean_word, others.map((o) => o.korean_word)) };
  if (type === "ox") {
    const wrong = shuffle(others.map((o) => o.meaning_ko).filter((m) => m && m !== w.meaning_ko))[0];
    const truth = !wrong || Math.random() < 0.5;
    return { ...base, type, prompt: `${w.korean_word}: ${truth ? w.meaning_ko : wrong}`, ask: "낱말의 뜻이 맞으면 O, 틀리면 X", options: ["O", "X"], answer: truth ? 0 : 1 };
  }
  return { ...base, type: "meaning", prompt: w.korean_word, ask: "이 낱말의 뜻은?", ...choices(w.meaning_ko, others.map((o) => o.meaning_ko)) };
}
// 영어 없는 새 어휘(101~)용 형식 돌려쓰기: 뜻 고르기 · 빈칸 · OX · 뜻 보고 낱말
const KO_TYPES = ["meaning", "blank", "ox", "word"];
function koType(w: any, i: number) {
  const t = KO_TYPES[i % KO_TYPES.length];
  return t === "blank" && !blanked(w) ? "word" : t;
}

// 미리 만든 문항(콘텐츠: options[0]이 정답) → 보기를 섞고 정답·원인 자리를 맞춘다
function itemQ(w: any, it: any, type: "deep" | "item"): any {
  const order = shuffle(it.options.map((_: string, i: number) => i));
  return {
    id: uid(), word_id: w.id, type, rtype: it.rtype, ask: it.ask, text: it.text ?? null, prompt: w.korean_word,
    options: order.map((i: number) => it.options[i]), answer: order.indexOf(0), why: order.map((i: number) => it.why[i] ?? null), explain: it.explain ?? null,
  };
}

// 마무리 퀴즈: 콘텐츠가 있으면 단어마다 정해 둔 문항(B·D·E·F), 나머지 단어는 A(영어 2 + 뜻 1).
// 콘텐츠가 없는 파트는 예전처럼 영어 3·영어→뜻 3·빈칸 2
function finalQuiz(words: any[], pool: any[]) {
  if (words.some((w) => w.extra?.final)) {
    let a = 0;
    const qs = words.map((w) => {
      if (w.extra?.final) return itemQ(w, w.extra.final, "item");
      const k = a++;
      const t = ["ko_en", "en_ko", "meaning"][k % 3];
      return makeQ(w, w.english_word ? t : koType(w, k + 1), pool);
    });
    return shuffle(qs);
  }
  const types = shuffle(["ko_en", "ko_en", "ko_en", "en_ko", "en_ko", "en_ko", "blank", "blank"]);
  const qs = words.map((w, i) => {
    let t = types[i % types.length];
    if (t === "blank" && !blanked(w)) t = w.english_word ? "en_ko" : "meaning";
    if ((t === "ko_en" || t === "en_ko") && !w.english_word) t = koType(w, i);
    return makeQ(w, t, pool);
  });
  return shuffle(qs);
}

// 짝 맞추기: 왼쪽 국어 단어, 오른쪽 비슷한 말(콘텐츠가 있을 때, B 정보 연결) 또는 영어 단어(없으면 뜻)
function matchQ(words: any[]) {
  const bySyn = words.every((w) => w.extra?.syn?.[0]?.w);
  const rights = shuffle(words.map((w) => ({ word_id: w.id, text: bySyn ? w.extra.syn[0].w : (w.english_word || w.meaning_ko) })));
  return [{ id: uid(), type: "match", rtype: bySyn ? "B" : "A", by: bySyn ? "syn" : "en", ask: bySyn ? "단어와 뜻이 비슷한 말을 짝지어 봐" : "국어 단어와 영어 단어를 짝지어 봐", left: words.map((w) => ({ word_id: w.id, text: w.korean_word })), right: rights.map((r) => r.text), answer: words.map((w) => rights.findIndex((r) => r.word_id === w.id)) }];
}

async function partWords(part: number) {
  return must(await d().from("vocab_words").select(W_COLS).eq("part_number", part).eq("active", true).order("seq")) as any[];
}
async function poolNear(part: number) {
  return must(await d().from("vocab_words").select(W_COLS).eq("active", true).gte("part_number", Math.max(1, part - 3)).lte("part_number", part + 3)) as any[];
}

// 복습할 단어: 틀린 단어(learning) 먼저, 그다음 많이 틀린 순·예정일 순
async function dueWords(excludePart: number) {
  const rows = must(await d().from("vocab_word_progress").select("word_id,status,wrong_count,next_review_at,part_number").eq("user_id", USER).lte("next_review_at", now()).neq("part_number", excludePart)) as any[];
  rows.sort((a, b) => (a.status === "learning" ? 0 : 1) - (b.status === "learning" ? 0 : 1) || b.wrong_count - a.wrong_count || String(a.next_review_at).localeCompare(String(b.next_review_at)));
  const ids = rows.slice(0, WARMUP_MAX * 2).map((r) => r.word_id);
  if (!ids.length) return [];
  const ws = must(await d().from("vocab_words").select(W_COLS).in("id", ids).eq("active", true)) as any[];
  return ids.map((id) => ws.find((w) => w.id === id)).filter(Boolean).slice(0, WARMUP_MAX);
}

// 답 하나로 단어 상태 바꾸기(워밍업·마무리 퀴즈)
async function applyResult(w: any, correct: boolean) {
  const cur = must(await d().from("vocab_word_progress").select("*").eq("user_id", USER).eq("word_id", w.id).maybeSingle()) as any;
  const base = cur ?? { user_id: USER, word_id: w.id, part_number: w.part_number, status: "new", wrong_count: 0, correct_count: 0, streak: 0 };
  const next: any = { ...base, last_reviewed_at: now() };
  if (correct) {
    next.correct_count = base.correct_count + 1;
    next.streak = base.streak + 1;
    if (next.streak >= MASTER_STREAK) { next.status = "mastered"; next.next_review_at = plusDays(MASTERED_DAYS); }
    else { next.status = "review"; next.next_review_at = plusDays(INTERVAL_DAYS[next.streak] ?? 14); }
  } else {
    next.wrong_count = base.wrong_count + 1;
    next.streak = 0;
    next.status = "learning";
    next.next_review_at = now(); // 다음 회차 워밍업에서 먼저 나온다
  }
  delete next.id;
  must(await d().from("vocab_word_progress").upsert(next, { onConflict: "user_id,word_id" }));
}

// 아이에게 보낼 모양: 답이 끝나지 않은 문제는 정답·원인·풀이를 뺀다
function publicQs(qs: any[]) {
  return qs.map((q) => (answered(q) ? q : { ...q, answer: undefined, why: undefined, explain: undefined }));
}

async function sentenceQs(ids: string[]) {
  if (!ids?.length) return [];
  const qs = must(await d().from("questions").select("id,prompt,data").in("id", ids)) as any[];
  return ids.map((id) => qs.find((q) => q.id === id)).filter(Boolean).map((q) => ({ id: q.id, prompt: q.prompt, word: q.data?.word ?? null, word_id: null }));
}

// 문장 만들기 낸 답·채점·선생님(부모) 한마디
async function sentenceResults(attemptId: string | null) {
  if (!attemptId) return [];
  const rows = must(await d().from("attempt_answers").select("id,question_id,answer,final_correct,needs_review,needs_more").eq("attempt_id", attemptId)) as any[];
  const fb = rows.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", rows.map((r) => r.id))) as any[] : [];
  return rows.map((r) => ({ question_id: r.question_id, answer: r.answer, correct: r.final_correct, pending: r.final_correct === null, more: !!r.needs_more, feedback: fb.filter((f) => f.attempt_answer_id === r.id).map((f) => f.body) }));
}

async function view(s: any) {
  const words = s.word_ids.length ? must(await d().from("vocab_words").select(W_COLS).in("id", s.word_ids)) as any[] : [];
  const ordered = s.word_ids.map((id: string) => words.find((w) => w.id === id)).filter(Boolean).map(cardWord);
  // 워밍업 문제의 단어 카드(답한 뒤 보여 줄 것)
  const wIds = [...new Set((s.warmup as any[]).map((q) => q.word_id))];
  const wWords = wIds.length ? (must(await d().from("vocab_words").select(W_COLS).in("id", wIds)) as any[]).map(cardWord) : [];
  return {
    session: { id: s.id, part_number: s.part_number, step: s.step, status: s.status, final_correct: s.final_correct, final_total: s.final_total, warmup_correct: s.warmup_correct, warmup_total: s.warmup_total, deep_correct: s.deep_correct, deep_total: s.deep_total },
    words: ordered, warmup_words: wWords,
    warmup: publicQs(s.warmup), check1: publicQs(s.check1), check2: publicQs(s.check2), deep: publicQs(s.deep ?? []), final: publicQs(s.final),
    write: await sentenceQs(s.sentence_qids ?? []), write_results: await sentenceResults(s.attempt_id ?? null),
  };
}

async function loadSession(id: string) {
  return must(await d().from("vocab_sessions").select("*").eq("id", req(id, "session_id")).single()) as any;
}

async function partsDone() {
  const rows = must(await d().from("vocab_sessions").select("part_number,status,completed_at").eq("user_id", USER)) as any[];
  return rows;
}

// 아직 안 끝낸 첫 파트(단어가 들어 있는 파트만)
async function currentPart(doneRows: any[]) {
  const ps = must(await d().from("vocab_words").select("part_number").eq("active", true).order("part_number")) as any[];
  const parts = [...new Set(ps.map((p) => p.part_number))];
  const done = new Set(doneRows.filter((r) => r.status === "done").map((r) => r.part_number));
  return parts.find((p) => !done.has(p)) ?? null;
}

async function createSession(part: number, itemId: string | null) {
  const words = await partWords(part);
  if (!words.length) return null;
  const pool = await poolNear(part);
  const due = await dueWords(part);
  const duePool = [...pool, ...due];
  // 워밍업: 정해 둔 문항이 있는 단어는 번갈아 그 문항(비슷한 말·문맥·상황)으로, 나머지는 뜻·영어·빈칸
  const warmup = due.map((w, i) => (w.extra?.final && i % 2 === 1 ? itemQ(w, w.extra.final, "item") : makeQ(w, w.english_word ? ["meaning", "ko_en", "blank", "en_ko"][i % 4] : koType(w, i + 2), duePool)));
  const g1 = words.slice(0, 4), g2 = words.slice(4, 8);
  const check1 = g1.map((w, i) => makeQ(w, w.english_word ? "meaning" : koType(w, i), pool));
  const check2 = g2.length >= 2 ? matchQ(g2) : g2.map((w) => makeQ(w, "meaning", pool));
  const core = words.filter((w) => w.extra?.core && Array.isArray(w.extra?.deep));
  const deep = core.flatMap((w) => w.extra.deep.map((it: any) => ({ ...itemQ(w, it, "deep"), tries: [] })));
  const final = finalQuiz(words, pool);
  const sentenceIds = words.map((w) => w.extra?.sentence_qid).filter(Boolean);
  // 새로 보는 단어를 'new'로 등록(이미 있으면 그대로)
  for (const w of words) await d().from("vocab_word_progress").insert({ user_id: USER, word_id: w.id, part_number: w.part_number }).then(() => {}, () => {});
  const ins = await d().from("vocab_sessions").insert({ user_id: USER, part_number: part, schedule_item_id: itemId, word_ids: words.map((w) => w.id), step: warmup.length ? "warmup" : "cards1", warmup, check1, check2, deep, final, sentence_qids: sentenceIds, warmup_total: warmup.length || null, deep_total: deep.length || null }).select("*").single();
  if (ins.error) {
    // 거의 동시에 두 번 열린 경우(연타·새로고침): 열린 회차는 하나뿐(vocab_sessions_one_open) → 먼저 만든 것을 쓴다
    const open = must(await d().from("vocab_sessions").select("*").eq("user_id", USER).eq("status", "learning").limit(1)) as any[];
    if (open.length) return open[0];
    throw new HttpError(500, ins.error.message);
  }
  return ins.data as any;
}

// 같은 파트를 붙였다가 끝내지 못한 다른 칸은 '이어서 함'으로 정리
async function closeOtherItems(s: any) {
  const olds = must(await d().from("schedule_items").select("id").eq("subject", "kvocab").eq("title", partTitle(s.part_number)).in("status", ["planned", "in_progress"]).neq("id", s.schedule_item_id ?? "00000000-0000-0000-0000-000000000000")) as any[];
  for (const o of olds) must(await d().from("schedule_items").update({ status: "skipped", detail: "다른 날 이어서 끝냄" }).eq("id", o.id));
}

// 마무리 퀴즈를 다 풀면: 문장 만들기가 있으면 그 단계로, 없으면(예전 방식 파트) 회차 끝
async function finishFinal(s: any) {
  const correct = (s.final as any[]).filter((q) => q.correct).length;
  const hasWrite = (s.sentence_qids ?? []).length > 0;
  must(await d().from("vocab_sessions").update(hasWrite
    ? { step: "write", final_correct: correct, final_total: s.final.length, updated_at: now() }
    : { status: "done", step: "done", final_correct: correct, final_total: s.final.length, completed_at: now(), updated_at: now() }).eq("id", s.id));
  const got: [string, number][] = [];
  if (correct) got.push(["correct_first", await awardXp("correct_first", `kvocab:${s.id}`, seoulToday(), correct * 2)]);
  if (!hasWrite) {
    await closeOtherItems(s);
    got.push(["assignment_submit", await awardXp("assignment_submit", `kvocab:${s.id}`)]);
  }
  return { coins: await coinNote(got), write: hasWrite };
}

export const kvocabChild: Record<string, H> = {
  // 일정 칸을 열면: 이 칸의 회차 → 끝내지 못한 회차 이어서 → 새 파트(하루에 새 파트 1개)
  async "kvocab.open"(b) {
    const it = must(await d().from("schedule_items").select("id,date,subject").eq("id", req(b.item_id, "item_id")).single()) as any;
    if (it.subject !== "kvocab") throw new HttpError(400, "국어 어휘 칸이 아니야");
    const mine = must(await d().from("vocab_sessions").select("*").eq("schedule_item_id", it.id).order("started_at", { ascending: false }).limit(1)) as any[];
    if (mine.length) return await view(mine[0]);
    const open = must(await d().from("vocab_sessions").select("*").eq("user_id", USER).eq("status", "learning").order("started_at").limit(1)) as any[];
    const label = (p: number) => ({ title: partTitle(p), detail: "워밍업 · 단어 카드 · 핵심 단어 파고들기 · 마무리 퀴즈 · 문장 만들기" });
    if (open.length) {
      must(await d().from("vocab_sessions").update({ schedule_item_id: it.id, updated_at: now() }).eq("id", open[0].id));
      must(await d().from("schedule_items").update(label(open[0].part_number)).eq("id", it.id));
      return await view({ ...open[0], schedule_item_id: it.id });
    }
    const rows = await partsDone();
    const today = seoulToday();
    if (rows.some((r) => r.status === "done" && r.completed_at && kstDate(r.completed_at) === today)) return { wait: true };
    const part = await currentPart(rows);
    if (part === null) return { empty: true };
    const s = await createSession(part, it.id);
    if (!s) return { empty: true };
    must(await d().from("schedule_items").update(label(part)).eq("id", it.id));
    return await view(s);
  },

  // 단계 이동 저장(새로고침·이탈 뒤 이어서 하기). 앞 단계 문제를 다 풀어야 넘어간다
  async "kvocab.step"(b) {
    const s = await loadSession(b.session_id);
    const step = String(req(b.step, "step"));
    if (!STEPS.includes(step) || step === "done") throw new HttpError(400, "단계가 이상해");
    const deepN = (s.deep ?? []).length;
    const need: Record<string, Stage | null> = { warmup: null, cards1: "warmup", check1: null, cards2: "check1", check2: null, deep: "check2", final: deepN ? "deep" : "check2", write: "final" };
    const st = need[step];
    if (st && ((s[st] ?? []) as any[]).some((q) => !answered(q))) throw new HttpError(400, "앞 문제를 먼저 다 풀자");
    if (step === "deep" && !deepN) throw new HttpError(400, "이 파트는 파고들기가 없어");
    if (step === "write" && !(s.sentence_qids ?? []).length) throw new HttpError(400, "이 파트는 문장 만들기가 없어");
    // 이미 더 뒤 단계(예: 문장 만들기)에 와 있으면 앞 단계로 되돌려 저장하지 않는다
    if (s.status !== "done" && STEPS.indexOf(step) > STEPS.indexOf(s.step)) must(await d().from("vocab_sessions").update({ step, updated_at: now() }).eq("id", s.id));
    return { ok: true };
  },

  // 한 문제 답하기 → 바로 채점. 짝 맞추기는 picked = 왼쪽 순서대로 고른 오른쪽 번호 배열
  // 파고들기(deep)는 틀리면 한 번 더(카드 다시 보기). 두 번째도 틀리면 정답·풀이. 정답 여부는 첫 시도 기준
  async "kvocab.answer"(b) {
    const s = await loadSession(b.session_id);
    const stage = String(req(b.stage, "stage")) as Stage;
    if (!STAGES.includes(stage)) throw new HttpError(400, "단계가 이상해");
    const qs = [...((s[stage] ?? []) as any[])];
    const i = qs.findIndex((q) => q.id === b.qid);
    if (i < 0) throw new HttpError(400, "문제를 찾지 못했어");
    const q = { ...qs[i] };
    if (answered(q)) return { q, already: true };
    if (b.picked === undefined || b.picked === null) throw new HttpError(400, "답을 골라 줘");
    let retry = false;
    if (q.type === "match") {
      const picked = (b.picked as any[]).map((x) => Number(x));
      if (picked.length !== q.answer.length) throw new HttpError(400, "짝을 다 맞춰 줘");
      q.picked = picked;
      q.right_each = q.answer.map((a: number, k: number) => a === picked[k]);
      q.correct = q.right_each.every(Boolean);
    } else if (stage === "deep") {
      const p = Number(b.picked);
      const tries = [...(q.tries ?? []), { picked: p, correct: p === q.answer, at: now() }];
      q.tries = tries;
      if (p === q.answer || tries.length >= 2) { q.picked = p; q.correct = tries[0].correct; q.first_pick = tries[0].picked; }
      else retry = true;
    } else {
      q.picked = Number(b.picked);
      q.correct = q.picked === q.answer;
    }
    q.at = now();
    qs[i] = q;
    const patch: any = { [stage]: qs, updated_at: now() };
    if (stage === "warmup" && qs.every(answered)) patch.warmup_correct = qs.filter((x) => x.correct).length;
    if (stage === "deep" && qs.every(answered)) patch.deep_correct = qs.filter((x) => x.correct).length;
    must(await d().from("vocab_sessions").update(patch).eq("id", s.id));
    if (retry) return { q: { ...q, answer: undefined, why: undefined, explain: undefined }, retry: true };
    if ((stage === "warmup" || stage === "final") && s.status !== "done") {
      const w = must(await d().from("vocab_words").select(W_COLS).eq("id", q.word_id).single()) as any;
      await applyResult(w, !!q.correct);
    }
    let coins: unknown[] = [];
    let finished = false, write = false;
    if (stage === "final" && s.status !== "done" && s.step !== "write" && qs.every(answered)) {
      finished = true;
      const r = await finishFinal({ ...s, final: qs });
      coins = r.coins; write = r.write;
    }
    return { q, finished, write, coins };
  },

  // 문장 만들기 제출: 영작과 같은 길(attempts → 부모 채점 화면 + 'AI 의견 요청'). 내면 회차 끝
  async "kvocab.submit_write"(b) {
    const s = await loadSession(b.session_id);
    if (s.status === "done" || s.attempt_id) throw new HttpError(409, "문장은 이미 냈어");
    if ((s.final as any[]).some((q) => !answered(q))) throw new HttpError(400, "마무리 퀴즈를 먼저 다 풀자");
    const ids: string[] = s.sentence_qids ?? [];
    if (!ids.length) throw new HttpError(400, "이 파트는 문장 만들기가 없어");
    const answers: { question_id: string; answer: string }[] = req(b.answers, "answers");
    for (const id of ids) {
      const a = answers.find((x) => x.question_id === id);
      if (!a || String(a.answer ?? "").trim().length < 4) throw new HttpError(400, "문장을 다 써 줘");
    }
    const it = s.schedule_item_id ? must(await d().from("schedule_items").select("date").eq("id", s.schedule_item_id).maybeSingle()) as any : null;
    const asg = must(await d().from("assignments").insert({ subject: "kvocab", title: `${partTitle(s.part_number)} 문장 만들기`, mode: "online", question_ids: ids, due_date: it?.date ?? seoulToday(), auto: false }).select("id").single()) as any;
    const att = must(await d().from("attempts").insert({ assignment_id: asg.id, kind: "first", mode: "online", status: "in_progress" }).select("id").single()) as any;
    for (const id of ids) {
      const a = answers.find((x) => x.question_id === id)!;
      must(await d().from("attempt_answers").insert({ attempt_id: att.id, question_id: id, answer: String(a.answer).trim().slice(0, 400), auto_correct: null, needs_review: true, final_correct: null }));
    }
    must(await d().from("attempts").update({ status: "submitted", submitted_at: now() }).eq("id", att.id));
    must(await d().from("vocab_sessions").update({ attempt_id: att.id, status: "done", step: "done", completed_at: now(), updated_at: now() }).eq("id", s.id));
    await closeOtherItems(s);
    const coins = await coinNote([["assignment_submit", await awardXp("assignment_submit", `kvocab:${s.id}`)]]);
    return { ok: true, coins };
  },

  // 끝낸 파트 목록(다시 보기용: 카드만 본다, 기록은 안 바뀜)
  async "kvocab.done_list"() {
    const rows = must(await d().from("vocab_sessions").select("id,part_number,final_correct,final_total,completed_at").eq("user_id", USER).eq("status", "done").order("part_number")) as any[];
    return rows;
  },
  async "kvocab.cards"(b) {
    return (await partWords(Number(req(b.part_number, "part_number")))).map(cardWord);
  },
};

// ---------- 부모 ----------
export const kvocabParent: Record<string, H> = {
  // 진행 현황: 회차 기록·상태별 단어 수·자주 틀리는 단어
  async "kvocab.overview"() {
    const sessions = must(await d().from("vocab_sessions").select("id,part_number,status,step,schedule_item_id,warmup_correct,warmup_total,final_correct,final_total,deep_correct,deep_total,warmup,check2,deep,final,attempt_id,started_at,completed_at").eq("user_id", USER).order("started_at")) as any[];
    const items = sessions.length ? must(await d().from("schedule_items").select("id,date").in("id", sessions.map((s) => s.schedule_item_id).filter(Boolean).concat(["00000000-0000-0000-0000-000000000000"]))) as any[] : [];
    const prog = must(await d().from("vocab_word_progress").select("word_id,part_number,status,wrong_count,correct_count,streak,next_review_at,last_reviewed_at").eq("user_id", USER)) as any[];
    const parts = must(await d().from("vocab_words").select("part_number").eq("active", true)) as any[];
    const loaded = [...new Set(parts.map((p) => p.part_number))].sort((a, b) => a - b);
    const weakIds = prog.filter((p) => p.wrong_count > 0).sort((a, b) => b.wrong_count - a.wrong_count).slice(0, 30);
    const ws = weakIds.length ? must(await d().from("vocab_words").select("id,part_number,korean_word,english_word,meaning_ko").in("id", weakIds.map((p) => p.word_id))) as any[] : [];
    const counts: Record<string, number> = { new: 0, learning: 0, review: 0, mastered: 0 };
    for (const p of prog) counts[p.status] = (counts[p.status] ?? 0) + 1;
    const due = prog.filter((p) => p.next_review_at && p.next_review_at <= now()).length;
    const doneParts = new Set(sessions.filter((s) => s.status === "done").map((s) => s.part_number));
    // 문장 만들기 채점 상태
    const attIds = sessions.map((s) => s.attempt_id).filter(Boolean);
    const aas = attIds.length ? must(await d().from("attempt_answers").select("attempt_id,final_correct").in("attempt_id", attIds)) as any[] : [];
    const writeOf = (aid: string | null) => { if (!aid) return null; const r = aas.filter((x) => x.attempt_id === aid); return { n: r.length, graded: r.filter((x) => x.final_correct !== null).length, ok: r.filter((x) => x.final_correct).length }; };
    return {
      loaded_parts: loaded.length, parts: loaded, max_part: loaded[loaded.length - 1] ?? 0, min_part: loaded[0] ?? 0,
      current_part: loaded.find((p) => !doneParts.has(p)) ?? null,
      done_parts: loaded.filter((p) => doneParts.has(p)).length, counts, due,
      sessions: sessions.map(({ warmup: _w, check2: _c, deep: _d, final: _f, ...s }) => ({ ...s, write: writeOf(s.attempt_id), date: items.find((i) => i.id === s.schedule_item_id)?.date ?? null })),
      types: typeStats(sessions),
      weak: weakIds.map((p) => ({ ...p, ...(ws.find((w) => w.id === p.word_id) ?? {}) })),
    };
  },

  // 파트 하나: 단어(카드 뒷면·파고들기·마무리 문항 포함)·단어별 상태·그 회차 문제 기록·문장 만들기 답과 채점
  async "kvocab.part"(b) {
    const part = Number(req(b.part_number, "part_number"));
    const words = must(await d().from("vocab_words").select(W_COLS).eq("part_number", part).order("seq")) as any[];
    const prog = words.length ? must(await d().from("vocab_word_progress").select("*").eq("user_id", USER).in("word_id", words.map((w) => w.id))) as any[] : [];
    const ss = must(await d().from("vocab_sessions").select("id,status,step,warmup,check1,check2,deep,final,sentence_qids,attempt_id,final_correct,final_total,warmup_correct,warmup_total,deep_correct,deep_total,started_at,completed_at").eq("user_id", USER).eq("part_number", part).order("started_at")) as any[];
    const qids = [...new Set([...words.map((w) => w.extra?.sentence_qid).filter(Boolean), ...ss.flatMap((x) => x.sentence_qids ?? [])])];
    const sq = qids.length ? must(await d().from("questions").select("id,prompt,data,question_keys(answer,rubric)").in("id", qids)) as any[] : [];
    const attIds = ss.map((x) => x.attempt_id).filter(Boolean);
    const aas = attIds.length ? must(await d().from("attempt_answers").select("id,attempt_id,question_id,answer,final_correct,needs_more,graded_at").in("attempt_id", attIds)) as any[] : [];
    const fb = aas.length ? must(await d().from("feedbacks").select("attempt_answer_id,body").in("attempt_answer_id", aas.map((a) => a.id))) as any[] : [];
    const aiOut = aas.length ? must(await d().from("ai_outputs").select("output,status,created_at").eq("feature", "essay_assist").order("created_at", { ascending: false }).limit(200)) as any[] : [];
    const aiOf = (aaId: string) => { for (const o of aiOut) { const it = (o.output?.items ?? []).find((x: any) => x.attempt_answer_id === aaId); if (it) return { suggest_correct: it.suggest_correct, reason: it.reason, vocab: it.analysis?.vocab ?? null }; } return null; };
    return {
      words: words.map((w) => ({ ...w, progress: prog.find((p) => p.word_id === w.id) ?? null })),
      sentences: sq.map((q) => ({ id: q.id, prompt: q.prompt, word: q.data?.word, example: q.question_keys?.answer?.example ?? (Array.isArray(q.question_keys) ? q.question_keys[0]?.answer?.example : null) })),
      sessions: ss.map((x) => ({ ...x, write: aas.filter((a) => a.attempt_id === x.attempt_id).map((a) => ({ ...a, feedback: fb.filter((f) => f.attempt_answer_id === a.id).map((f) => f.body), ai: aiOf(a.id) })) })),
    };
  },

  // 새 방식 콘텐츠 넣기(content/kvocab/deep_*.py → scripts/push_kvocab_deep.py). 파트·순번으로 찾아 extra만 바꾼다
  async "kvocab.set_extra"(b) {
    const rows: any[] = req(b.rows, "rows");
    let n = 0;
    for (const r of rows) {
      const hit = must(await d().from("vocab_words").update({ extra: r.extra ?? null, updated_at: now() }).eq("part_number", Number(r.part_number)).eq("seq", Number(r.seq)).eq("korean_word", String(r.korean_word)).select("id")) as any[];
      if (hit.length !== 1) throw new HttpError(400, `단어를 찾지 못했어요: 파트 ${r.part_number}-${r.seq} ${r.korean_word}`);
      n++;
    }
    return { ok: true, n };
  },

  // 새 어휘 단어 넣기(content/lex → scripts/push_lex.py). 파트·순번이 같으면 고쳐 쓴다(진도 기록은 word id로 이어짐)
  async "kvocab.add_words"(b) {
    const rows: any[] = req(b.rows, "rows");
    const clean = rows.map((r) => ({ part_number: Number(r.part_number), seq: Number(r.seq), korean_word: String(req(r.korean_word, "korean_word")), english_word: r.english_word ?? null,
      meaning_ko: String(req(r.meaning_ko, "meaning_ko")), example_sentence: String(req(r.example_sentence, "example_sentence")), example_blank: r.example_blank ?? null,
      active: r.active ?? true, extra: r.extra ?? null, updated_at: now() }));
    const out = must(await d().from("vocab_words").upsert(clean, { onConflict: "part_number,seq" }).select("id")) as any[];
    return { ok: true, n: out.length };
  },
  // 파트 범위를 한꺼번에 숨기기/되살리기(12/21 개편: 예전 수능 어휘집 1~100 숨김)
  async "kvocab.parts_active"(b) {
    const out = must(await d().from("vocab_words").update({ active: !!b.active, updated_at: now() }).gte("part_number", Number(req(b.from, "from"))).lte("part_number", Number(req(b.to, "to"))).select("id")) as any[];
    return { ok: true, n: out.length };
  },

  // 초등에 안 맞는 단어 빼기/되살리기(이미 만든 회차 문제는 그대로)
  async "kvocab.word_active"(b) {
    must(await d().from("vocab_words").update({ active: !!b.active, updated_at: now() }).eq("id", req(b.id, "id")));
    return { ok: true };
  },
};

// 사고 유형(A~F)별 첫 시도 정답률과 틀린 보기로 본 원인(파고들기·마무리 퀴즈·워밍업). 짝 맞추기는 B로 한 덩어리
export function typeStats(sessions: any[]) {
  const by: Record<string, { n: number; ok: number; why: Record<string, number> }> = {};
  for (const t of ["A", "B", "C", "D", "E", "F"]) by[t] = { n: 0, ok: 0, why: {} };
  for (const s of sessions) for (const stage of ["deep", "final", "warmup", "check2"]) for (const q of (s[stage] ?? []) as any[]) {
    if (!answered(q) || !q.rtype || !by[q.rtype]) continue;
    if (stage === "check2" && q.type !== "match") continue;
    const g = by[q.rtype];
    g.n++; if (q.correct) g.ok++;
    const first = q.type === "deep" ? q.first_pick ?? q.picked : q.picked;
    const w = !q.correct && Array.isArray(q.why) && typeof first === "number" ? q.why[first] : null;
    if (w) g.why[w] = (g.why[w] ?? 0) + 1;
  }
  return by;
}
