// 국어×영어 어휘 학습(주 2회 화·금, 회당 8단어 = 어휘집 파트 1개)
// 흐름: 워밍업 복습(복습할 단어가 있을 때) → 카드 1~4 → 미니 체크(뜻 고르기) → 카드 5~8 → 미니 체크(짝 맞추기) → 마무리 퀴즈 8문제
// 문제는 회차를 열 때 만들어 vocab_sessions에 저장한다. 아이에게는 답하기 전까지 정답을 보내지 않는다.
// 단어 상태(vocab_word_progress)는 워밍업과 마무리 퀴즈 결과로만 바뀐다(미니 체크는 연습).
import { db, HttpError, must, req, seoulToday } from "./shared.ts";
import { awardXp, coinNote, kstDate } from "./domain.ts";

type H = (b: any) => Promise<unknown>;
const d = () => db();
const now = () => new Date().toISOString();
const USER = "siyun";
const STAGES = ["warmup", "check1", "check2", "final"] as const;
type Stage = typeof STAGES[number];
const STEPS = ["warmup", "cards1", "check1", "cards2", "check2", "final", "done"];
const W_COLS = "id,part_number,seq,korean_word,english_word,meaning_ko,example_sentence,example_blank,active";
const WARMUP_MAX = 8; // 3분 안팎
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

// 한 단어로 4지선다 한 문제. type: ko_en(국어→영어) | en_ko(영어→국어 뜻) | blank(예문 빈칸) | meaning(국어→뜻)
function makeQ(w: any, type: string, pool: any[]): any {
  const others = pool.filter((p) => p.id !== w.id && p.korean_word !== w.korean_word);
  if (type === "ko_en" && w.english_word) return { id: uid(), word_id: w.id, type, prompt: w.korean_word, ask: "알맞은 영어 단어는?", ...choices(w.english_word, others.map((o) => o.english_word)) };
  if (type === "en_ko" && w.english_word) return { id: uid(), word_id: w.id, type, prompt: w.english_word, ask: "이 영어 단어의 우리말 뜻은?", ...choices(w.meaning_ko, others.map((o) => o.meaning_ko)) };
  if (type === "blank" && blanked(w)) return { id: uid(), word_id: w.id, type, prompt: blanked(w), ask: "빈칸에 들어갈 낱말은?", ...choices(w.example_blank === w.korean_word ? w.korean_word : w.example_blank, others.map((o) => o.korean_word)) };
  return { id: uid(), word_id: w.id, type: "meaning", prompt: w.korean_word, ask: "이 낱말의 뜻은?", ...choices(w.meaning_ko, others.map((o) => o.meaning_ko)) };
}

// 마무리 퀴즈: 세 가지 유형을 고르게 섞는다(영어 칸이 없거나 빈칸을 못 만드는 단어는 다른 유형으로)
function finalQuiz(words: any[], pool: any[]) {
  const types = shuffle(["ko_en", "ko_en", "ko_en", "en_ko", "en_ko", "en_ko", "blank", "blank"]);
  const qs = words.map((w, i) => {
    let t = types[i % types.length];
    if (t === "blank" && !blanked(w)) t = w.english_word ? "en_ko" : "meaning";
    if ((t === "ko_en" || t === "en_ko") && !w.english_word) t = blanked(w) ? "blank" : "meaning";
    return makeQ(w, t, pool);
  });
  return shuffle(qs);
}

// 짝 맞추기: 왼쪽 국어 단어, 오른쪽 영어 단어(영어가 없으면 뜻)
function matchQ(words: any[]) {
  const rights = shuffle(words.map((w) => ({ word_id: w.id, text: w.english_word || w.meaning_ko })));
  return [{ id: uid(), type: "match", ask: "국어 단어와 영어 단어를 짝지어 봐", left: words.map((w) => ({ word_id: w.id, text: w.korean_word })), right: rights.map((r) => r.text), answer: words.map((w) => rights.findIndex((r) => r.word_id === w.id)) }];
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

// 아이에게 보낼 모양: 답하지 않은 문제는 정답을 뺀다
function publicQs(qs: any[]) {
  return qs.map((q) => (q.picked === undefined || q.picked === null ? { ...q, answer: undefined } : q));
}

async function view(s: any) {
  const words = s.word_ids.length ? must(await d().from("vocab_words").select(W_COLS).in("id", s.word_ids)) as any[] : [];
  const ordered = s.word_ids.map((id: string) => words.find((w) => w.id === id)).filter(Boolean);
  // 워밍업 문제의 단어 카드(답한 뒤 보여 줄 것)
  const wIds = [...new Set((s.warmup as any[]).map((q) => q.word_id))];
  const wWords = wIds.length ? must(await d().from("vocab_words").select(W_COLS).in("id", wIds)) as any[] : [];
  return {
    session: { id: s.id, part_number: s.part_number, step: s.step, status: s.status, final_correct: s.final_correct, final_total: s.final_total, warmup_correct: s.warmup_correct, warmup_total: s.warmup_total },
    words: ordered, warmup_words: wWords,
    warmup: publicQs(s.warmup), check1: publicQs(s.check1), check2: publicQs(s.check2), final: publicQs(s.final),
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
  const warmup = due.map((w, i) => makeQ(w, ["meaning", "ko_en", "blank", "en_ko"][i % 4], duePool));
  const g1 = words.slice(0, 4), g2 = words.slice(4, 8);
  const check1 = g1.map((w) => makeQ(w, "meaning", pool));
  const check2 = g2.length >= 2 ? matchQ(g2) : g2.map((w) => makeQ(w, "meaning", pool));
  const final = finalQuiz(words, pool);
  // 새로 보는 단어를 'new'로 등록(이미 있으면 그대로)
  for (const w of words) await d().from("vocab_word_progress").insert({ user_id: USER, word_id: w.id, part_number: w.part_number }).then(() => {}, () => {});
  const ins = await d().from("vocab_sessions").insert({ user_id: USER, part_number: part, schedule_item_id: itemId, word_ids: words.map((w) => w.id), step: warmup.length ? "warmup" : "cards1", warmup, check1, check2, final, warmup_total: warmup.length || null }).select("*").single();
  if (ins.error) {
    // 거의 동시에 두 번 열린 경우(연타·새로고침): 열린 회차는 하나뿐(vocab_sessions_one_open) → 먼저 만든 것을 쓴다
    const open = must(await d().from("vocab_sessions").select("*").eq("user_id", USER).eq("status", "learning").limit(1)) as any[];
    if (open.length) return open[0];
    throw new HttpError(500, ins.error.message);
  }
  return ins.data as any;
}

async function finish(s: any) {
  const correct = (s.final as any[]).filter((q) => q.correct).length;
  must(await d().from("vocab_sessions").update({ status: "done", step: "done", final_correct: correct, final_total: s.final.length, completed_at: now(), updated_at: now() }).eq("id", s.id));
  // 같은 파트를 붙였다가 끝내지 못한 다른 칸은 '이어서 함'으로 정리
  const olds = must(await d().from("schedule_items").select("id").eq("subject", "kvocab").eq("title", `국어 어휘 · 파트 ${s.part_number}`).in("status", ["planned", "in_progress"]).neq("id", s.schedule_item_id ?? "00000000-0000-0000-0000-000000000000")) as any[];
  for (const o of olds) must(await d().from("schedule_items").update({ status: "skipped", detail: "다른 날 이어서 끝냄" }).eq("id", o.id));
  const got: [string, number][] = [];
  if (correct) got.push(["correct_first", await awardXp("correct_first", `kvocab:${s.id}`, seoulToday(), correct * 2)]);
  got.push(["assignment_submit", await awardXp("assignment_submit", `kvocab:${s.id}`)]);
  return await coinNote(got);
}

export const kvocabChild: Record<string, H> = {
  // 일정 칸을 열면: 이 칸의 회차 → 끝내지 못한 회차 이어서 → 새 파트(하루에 새 파트 1개)
  async "kvocab.open"(b) {
    const it = must(await d().from("schedule_items").select("id,date,subject").eq("id", req(b.item_id, "item_id")).single()) as any;
    if (it.subject !== "kvocab") throw new HttpError(400, "국어 어휘 칸이 아니야");
    const mine = must(await d().from("vocab_sessions").select("*").eq("schedule_item_id", it.id).order("started_at", { ascending: false }).limit(1)) as any[];
    if (mine.length) return await view(mine[0]);
    const open = must(await d().from("vocab_sessions").select("*").eq("user_id", USER).eq("status", "learning").order("started_at").limit(1)) as any[];
    const label = (p: number) => ({ title: `국어 어휘 · 파트 ${p}`, detail: "워밍업 복습 · 8단어 카드 · 마무리 퀴즈" });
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
    const need: Record<string, Stage | null> = { warmup: null, cards1: "warmup", check1: null, cards2: "check1", check2: null, final: "check2" };
    const st = need[step];
    if (st && (s[st] as any[]).some((q) => q.picked === undefined || q.picked === null)) throw new HttpError(400, "앞 문제를 먼저 다 풀자");
    if (s.status !== "done") must(await d().from("vocab_sessions").update({ step, updated_at: now() }).eq("id", s.id));
    return { ok: true };
  },

  // 한 문제 답하기 → 바로 채점. 짝 맞추기는 picked = 왼쪽 순서대로 고른 오른쪽 번호 배열
  async "kvocab.answer"(b) {
    const s = await loadSession(b.session_id);
    const stage = String(req(b.stage, "stage")) as Stage;
    if (!STAGES.includes(stage)) throw new HttpError(400, "단계가 이상해");
    const qs = [...(s[stage] as any[])];
    const i = qs.findIndex((q) => q.id === b.qid);
    if (i < 0) throw new HttpError(400, "문제를 찾지 못했어");
    const q = { ...qs[i] };
    if (q.picked !== undefined && q.picked !== null) return { q, already: true };
    if (b.picked === undefined || b.picked === null) throw new HttpError(400, "답을 골라 줘");
    if (q.type === "match") {
      const picked = (b.picked as any[]).map((x) => Number(x));
      if (picked.length !== q.answer.length) throw new HttpError(400, "짝을 다 맞춰 줘");
      q.picked = picked;
      q.right_each = q.answer.map((a: number, k: number) => a === picked[k]);
      q.correct = q.right_each.every(Boolean);
    } else {
      q.picked = Number(b.picked);
      q.correct = q.picked === q.answer;
    }
    q.at = now();
    qs[i] = q;
    const patch: any = { [stage]: qs, updated_at: now() };
    if (stage === "warmup" && qs.every((x) => x.picked !== undefined && x.picked !== null)) patch.warmup_correct = qs.filter((x) => x.correct).length;
    must(await d().from("vocab_sessions").update(patch).eq("id", s.id));
    if ((stage === "warmup" || stage === "final") && s.status !== "done") {
      const w = must(await d().from("vocab_words").select(W_COLS).eq("id", q.word_id).single()) as any;
      await applyResult(w, !!q.correct);
    }
    let coins: unknown[] = [];
    let finished = false;
    if (stage === "final" && s.status !== "done" && qs.every((x) => x.picked !== undefined && x.picked !== null)) {
      finished = true;
      coins = await finish({ ...s, final: qs });
    }
    return { q, finished, coins };
  },

  // 끝낸 파트 목록(다시 보기용: 카드만 본다, 기록은 안 바뀜)
  async "kvocab.done_list"() {
    const rows = must(await d().from("vocab_sessions").select("id,part_number,final_correct,final_total,completed_at").eq("user_id", USER).eq("status", "done").order("part_number")) as any[];
    return rows;
  },
  async "kvocab.cards"(b) {
    return await partWords(Number(req(b.part_number, "part_number")));
  },
};

// ---------- 부모 ----------
export const kvocabParent: Record<string, H> = {
  // 진행 현황: 회차 기록·상태별 단어 수·자주 틀리는 단어
  async "kvocab.overview"() {
    const sessions = must(await d().from("vocab_sessions").select("id,part_number,status,step,schedule_item_id,warmup_correct,warmup_total,final_correct,final_total,started_at,completed_at").eq("user_id", USER).order("started_at")) as any[];
    const items = sessions.length ? must(await d().from("schedule_items").select("id,date").in("id", sessions.map((s) => s.schedule_item_id).filter(Boolean).concat(["00000000-0000-0000-0000-000000000000"]))) as any[] : [];
    const prog = must(await d().from("vocab_word_progress").select("word_id,part_number,status,wrong_count,correct_count,streak,next_review_at,last_reviewed_at").eq("user_id", USER)) as any[];
    const parts = must(await d().from("vocab_words").select("part_number")) as any[];
    const loaded = [...new Set(parts.map((p) => p.part_number))].sort((a, b) => a - b);
    const weakIds = prog.filter((p) => p.wrong_count > 0).sort((a, b) => b.wrong_count - a.wrong_count).slice(0, 30);
    const ws = weakIds.length ? must(await d().from("vocab_words").select("id,part_number,korean_word,english_word,meaning_ko").in("id", weakIds.map((p) => p.word_id))) as any[] : [];
    const counts: Record<string, number> = { new: 0, learning: 0, review: 0, mastered: 0 };
    for (const p of prog) counts[p.status] = (counts[p.status] ?? 0) + 1;
    const due = prog.filter((p) => p.next_review_at && p.next_review_at <= now()).length;
    const doneParts = new Set(sessions.filter((s) => s.status === "done").map((s) => s.part_number));
    return {
      loaded_parts: loaded.length, max_part: loaded[loaded.length - 1] ?? 0,
      current_part: loaded.find((p) => !doneParts.has(p)) ?? null,
      done_parts: doneParts.size, counts, due,
      sessions: sessions.map((s) => ({ ...s, date: items.find((i) => i.id === s.schedule_item_id)?.date ?? null })),
      weak: weakIds.map((p) => ({ ...p, ...(ws.find((w) => w.id === p.word_id) ?? {}) })),
    };
  },

  // 파트 하나: 단어·단어별 상태·그 회차 문제 기록
  async "kvocab.part"(b) {
    const part = Number(req(b.part_number, "part_number"));
    const words = must(await d().from("vocab_words").select(W_COLS).eq("part_number", part).order("seq")) as any[];
    const prog = words.length ? must(await d().from("vocab_word_progress").select("*").eq("user_id", USER).in("word_id", words.map((w) => w.id))) as any[] : [];
    const ss = must(await d().from("vocab_sessions").select("id,status,step,warmup,check1,check2,final,final_correct,final_total,warmup_correct,warmup_total,started_at,completed_at").eq("user_id", USER).eq("part_number", part).order("started_at")) as any[];
    return { words: words.map((w) => ({ ...w, progress: prog.find((p) => p.word_id === w.id) ?? null })), sessions: ss };
  },

  // 초등에 안 맞는 단어 빼기/되살리기(이미 만든 회차 문제는 그대로)
  async "kvocab.word_active"(b) {
    must(await d().from("vocab_words").update({ active: !!b.active, updated_at: now() }).eq("id", req(b.id, "id")));
    return { ok: true };
  },
};
