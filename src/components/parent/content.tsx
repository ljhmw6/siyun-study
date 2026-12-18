"use client";
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Field, H, inputCls, Pill, Segmented, overlayCls, sheetCls, Empty } from "../ui";
import { Crud } from "../crud";
import { QTYPE_LABEL, STAGE_LABEL, SUBJECT_LABEL } from "@/lib/api";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
// 12/21 개편: 지금 과목만(수학·기초연산·과학·영어 문법·어휘·정보). 끝난 과목(사회·예전 어휘·영작)은 목록에서 뺌(기록은 DB에 남음)
const SUBJ = ["math", "arith", "science", "grammar", "kvocab", "info"];
const RETIRED = ["social", "society", "vocab", "writing", "english"];
const current = (r: Any) => !RETIRED.includes(r.subject);
const STAGES = ["diagnostic", "prereq", "concept_check", "basic", "applied", "advanced", "top", "descriptive", "unit_eval", "review", "remedial", "similar"];
const QTYPES = ["mc", "short", "choice", "sentence", "essay", "data", "steps", "classify", "paper"];

const SUBJ_OPTS: [string, string][] = SUBJ.map((s) => [s, SUBJECT_LABEL[s] ?? s]);
const SUBJ_ICON: Record<string, string> = { math: "🔢", arith: "➗", science: "🔬", social: "🌏", vocab: "📝", writing: "✍️", english: "🔤", grammar: "🔤", kvocab: "📚", info: "💻" };
const KIND_LABEL: Record<string, string> = { goal: "학습 목표", explain: "설명", summary: "요약", example: "예시", remedial: "보충 설명", material_ref: "교재 안내", concept: "개념 카드" };
const REVIEW_LABEL: Record<string, string> = { draft: "검토 대기", approved: "승인됨", rejected: "반려" };
const ORIGIN_OPTS: [string, string][] = [["parent", "부모"], ["claude", "Claude"], ["ai", "AI"], ["source_ref", "교재 원문"], ["textbook", "교재"], ["curriculum", "교육과정"], ["kjso", "KJSO"]];
const UNIT_REF = { table: "units", order: "seq", label: (u: Any) => `${SUBJECT_LABEL[u.subject] ?? u.subject} · ${u.code ? u.code + " " : ""}${u.title}` };
const MAT_REF = { table: "materials", order: "title", label: (m: Any) => `${SUBJECT_LABEL[m.subject] ?? m.subject} · ${m.title}` };

const SUBJ_ORDER = ["math", "science", "grammar", "kvocab", "info", "arith"];
const unitSort = (a: Any, b: Any) => (SUBJ_ORDER.indexOf(a.subject) - SUBJ_ORDER.indexOf(b.subject)) || ((a.grade ?? 99) - (b.grade ?? 99)) || ((a.semester ?? 0) - (b.semester ?? 0)) || ((a.seq ?? 0) - (b.seq ?? 0));
// 단원: 과목별로 거르고 학년·학기로 묶는다
function Units({ api }: { api: P["api"] }) {
  return <Crud api={api} table="units" title="단원" order="seq" titleKey="title" filterKey="subject"
    desc="진도 계획과 문제는 이 단원에 묶여요. 지금 하는 과목(수학·과학·영어 문법·어휘·정보)만 보여요."
    initialFilter="math" sort={unitSort} rowFilter={current}
    group={(r) => `${SUBJECT_LABEL[r.subject] ?? r.subject}${r.grade ? ` · ${r.grade}학년${r.semester ? ` ${r.semester}학기` : ""}${r.subject === "math" && r.grade === 3 ? " (끝남)" : ""}` : ""}`}
    icon={(r) => <span className="flex h-11 min-w-14 items-center justify-center rounded-xl bg-slate-100 px-2 text-xs font-bold text-slate-600">{r.code ?? "–"}</span>}
    sub={(r) => [r.area, r.page_from ? `p.${r.page_from}~${r.page_to ?? ""}` : null, r.is_enrichment ? "심화(필수 아님)" : null].filter(Boolean).join(" · ")}
    meta={(r) => r.status === "confirmed" ? <Pill tone="green">확인됨</Pill> : <Pill tone="amber">목차 확인 필요</Pill>}
    cols={[{ k: "title", label: "단원명" }, { k: "subject", label: "과목", type: "select", options: SUBJ_OPTS, half: true }, { k: "code", label: "코드", half: true }, { k: "grade", label: "학년", type: "number", half: true }, { k: "semester", label: "학기", type: "number", half: true }, { k: "area", label: "영역", half: true }, { k: "seq", label: "순서", type: "number", half: true }, { k: "material_id", label: "교재", type: "ref", ref: MAT_REF }, { k: "page_from", label: "시작 쪽", type: "number", half: true }, { k: "page_to", label: "끝 쪽", type: "number", half: true }, { k: "source", label: "출처", type: "select", options: ORIGIN_OPTS, half: true, show: false }, { k: "status", label: "상태", type: "select", options: [["draft", "목차 확인 필요"], ["confirmed", "확인됨"]], half: true }, { k: "is_enrichment", label: "심화 단원 (필수 아님)", type: "bool" }]}
    defaults={{ subject: "math", source: "textbook", status: "draft", seq: 0 }} />;
}

export function Content({ api, say }: P) {
  const [sub, setSub] = useState("q");
  // 12/12 지향: 개념 카드·과제 만들기·설명 콘텐츠·학습지 분석은 쓰지 않아 숨김(과학·사회·영어는 학습 자료로, 과제는 일정 만들기가 자동으로). 코드는 남겨 둠
  const tabs: [string, string][] = [["q", "문제 검토·추가"], ["u", "단원"], ["m", "교재"]];
  return (
    <>
      <Segmented items={tabs as [string, string][]} active={sub} onChange={setSub} />
      {sub === "q" && <Questions api={api} say={say} />}
      {sub === "k" && <ConceptCards api={api} say={say} />}
      {sub === "a" && <Assignments api={api} say={say} />}
      {sub === "u" && <Units api={api} />}
      {sub === "c" && <Crud api={api} table="contents" title="설명·학습 콘텐츠" titleKey="title" filterKey="subject" desc="단원에 붙는 설명 글이에요. 개념 카드는 '개념 카드' 탭에서 보는 게 편해요."
        group={(r) => KIND_LABEL[r.kind] ?? r.kind}
        meta={(r) => <Pill tone={r.review_status === "approved" ? "green" : r.review_status === "rejected" ? "rose" : "amber"}>{REVIEW_LABEL[r.review_status] ?? r.review_status}</Pill>}
        cols={[{ k: "title", label: "제목" }, { k: "subject", label: "과목", type: "select", options: SUBJ_OPTS, half: true }, { k: "kind", label: "종류", type: "select", options: Object.entries(KIND_LABEL), half: true }, { k: "unit_id", label: "단원", type: "ref", ref: UNIT_REF }, { k: "body", label: "내용", type: "textarea", show: false }, { k: "source_ref", label: "원본 참조 (교재·쪽)", show: false }, { k: "origin", label: "만든 곳", type: "select", options: ORIGIN_OPTS, half: true, show: false }, { k: "review_status", label: "검토", type: "select", options: Object.entries(REVIEW_LABEL), half: true }, { k: "seq", label: "순서", type: "number", show: false }]}
        defaults={{ subject: "science", kind: "explain", origin: "parent", review_status: "approved", seq: 0 }} />}
      {sub === "m" && <Crud api={api} table="materials" title="교재·학습지" titleKey="title" filterKey="subject" toggleKey="active" order="title" rowFilter={current}
        sort={(a: Any, b: Any) => (SUBJ_ORDER.indexOf(a.subject) - SUBJ_ORDER.indexOf(b.subject)) || ((a.grade ?? 99) - (b.grade ?? 99)) || ((a.semester ?? 0) - (b.semester ?? 0)) || String(a.title).localeCompare(String(b.title))}
        group={(r) => `${SUBJECT_LABEL[r.subject] ?? r.subject}${r.subject === "math" && r.grade ? ` · ${r.grade}학년${r.grade === 3 ? " (끝남)" : ""}` : ""}`}
        icon={(r) => <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">{SUBJ_ICON[r.subject] ?? "📘"}</span>}
        sub={(r) => [r.series, r.grade ? `${r.grade}학년${r.semester ? ` ${r.semester}학기` : ""}` : null, r.level].filter(Boolean).join(" · ")}
        meta={() => null}
        cols={[{ k: "title", label: "이름" }, { k: "subject", label: "과목", type: "select", options: SUBJ_OPTS, half: true }, { k: "series", label: "시리즈", half: true }, { k: "grade", label: "학년", type: "number", half: true }, { k: "semester", label: "학기", type: "number", half: true }, { k: "level", label: "단계", half: true }, { k: "active", label: "사용", type: "bool", half: true }, { k: "file_ref", label: "파일 위치", show: false }, { k: "answer_ref", label: "정답 위치", show: false }, { k: "notes", label: "메모", type: "textarea", show: false }]}
        defaults={{ subject: "math", active: true }} />}
      {sub === "an" && <Crud api={api} table="material_analyses" title="학습지 분석 결과" titleKey="material_id" cols={[{ k: "material_id", label: "교재", type: "ref", ref: MAT_REF }, { k: "unit_id", label: "단원", type: "ref", ref: UNIT_REF }, { k: "analysis", label: "분석(JSON)", type: "json" }, { k: "origin", label: "출처", type: "select", options: ["ai", "claude", "parent"] }, { k: "status", label: "검토", type: "select", options: ["draft", "approved", "rejected"] }]} defaults={{ origin: "claude", status: "draft" }} />}
    </>
  );
}

function Questions({ api, say }: P) {
  const units = useRefList(api, "units", "seq");
  const [list, setList] = useState<Any[]>([]);
  const [rs, setRs] = useState("draft");
  const [subject, setSubject] = useState("");
  const [edit, setEdit] = useState<Any | null>(null);
  const load = useCallback(() => api("questions.review", { review_status: rs, subject: subject || undefined }).then(setList), [api, rs, subject]);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <div className="mb-2 flex flex-wrap gap-2"><select className={inputCls + " max-w-40"} value={rs} onChange={(e) => setRs(e.target.value)}><option value="draft">검토 대기</option><option value="approved">승인됨</option><option value="rejected">반려</option></select><select className={inputCls + " max-w-40"} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">모든 과목</option>{SUBJ.map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s]}</option>)}</select><Btn kind="sub" onClick={() => setEdit({ question: { subject: "science", stage: "basic", qtype: "mc", origin: "claude", review_status: "draft", difficulty: 2 }, key: { auto_gradable: true, answer: {} } })}>＋ 문제 추가</Btn></div>
      <p className="mb-2 text-sm text-slate-500">승인한 문제만 시윤이에게 보여요. AI·Claude가 만든 문제는 정답을 확인하고 승인해요.</p>
      {rs === "draft" && list.length > 1 && <div className="mb-3"><Btn kind="soft" onClick={async () => { if (!confirm(`지금 보이는 ${list.length}문제를 모두 승인할까요? 정답을 확인한 뒤에 눌러 주세요.`)) return; await api("questions.review", { ids: list.map((q) => q.id), status: "approved" }); say(`${list.length}문제를 승인했어요`); load(); }}>보이는 {list.length}문제 모두 승인</Btn></div>}
      {list.map((q) => { const k = Array.isArray(q.question_keys) ? q.question_keys[0] : q.question_keys; return (
        <Card key={q.id} className="mb-2">
          <div className="flex flex-wrap items-center gap-2"><Pill>{SUBJECT_LABEL[q.subject]}</Pill><Pill tone="indigo">{STAGE_LABEL[q.stage] ?? q.stage}</Pill><Pill>{QTYPE_LABEL[q.qtype] ?? q.qtype}</Pill><Pill tone={q.origin === "ai" || q.origin === "claude" ? "amber" : "slate"}>{{ textbook: "교재", ai: "AI 생성", claude: "Claude 작성", parent: "직접" }[q.origin as string]}</Pill>{q.flagged && <Pill tone="rose">신고됨 {q.flag_note}</Pill>}{q.data?.kpso && <Pill tone="sky">{q.data.kpso.code} · {q.data.day}일차 · {{ opener: "질문 먼저", check: "개념 확인", essay: `서술형 유형 ${q.data.kpso.type ?? ""} · ${q.data.kpso.think ?? ""}` }[q.data.role as string] ?? ""}{q.data.answer_mode === "photo" ? " · 사진" : q.data.role === "essay" ? " · 입력" : ""}</Pill>}</div>
          <p className="mt-1 whitespace-pre-wrap font-semibold">{q.prompt ?? `${q.page ?? ""}쪽 ${q.number ?? ""}번`}</p>
          {q.data?.table && <table className="mt-1 border text-center text-sm"><tbody>{(q.data.table as string[][]).map((row, ri) => <tr key={ri}>{row.map((c, ci) => <td key={ci} className="border px-2 py-0.5">{c}</td>)}</tr>)}</tbody></table>}
          {q.data?.guide && <p className="mt-1 text-sm text-slate-500">🧭 생각의 길잡이: {q.data.guide}</p>}
          {q.choices && <ol className="mt-1 grid gap-1 text-slate-600">{((q.choices?.options ?? q.choices) as Any[]).map((c: Any, i: number) => { const ok = isCorrectIdx(k?.answer, i); return <li key={i} className={`rounded-xl px-3 py-1 ${ok ? "bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-emerald-300" : "bg-slate-50"}`}>{"①②③④⑤⑥⑦⑧"[i] ?? i + 1} {typeof c === "string" ? c : JSON.stringify(c)}{ok && " ✓"}</li>; })}</ol>}
          <p className="text-emerald-700">정답: {answerText(k?.answer, (q.choices?.options ?? q.choices) as Any[] | null)}</p>{k?.explanation && <p className="text-slate-600">해설: {k.explanation}</p>}
          {k?.rubric && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-amber-50 p-2 text-sm text-amber-900">체크 포인트{"\n"}{k.rubric}</p>}
          <div className="mt-2 flex gap-2">
            {rs !== "approved" && <Btn onClick={async () => { await api("questions.review", { ids: [q.id], status: "approved" }); load(); }}>승인</Btn>}
            {rs !== "rejected" && <Btn kind="sub" onClick={async () => { await api("questions.review", { ids: [q.id], status: "rejected" }); load(); }}>반려</Btn>}
            <Btn kind="ghost" onClick={() => setEdit({ question: { ...q, question_keys: undefined }, key: k ?? { auto_gradable: true, answer: {} } })}>수정</Btn>
          </div>
        </Card>); })}
      {!list.length && <Empty icon="📭">해당하는 문제가 없어요.</Empty>}
      {edit && <QEdit e={edit} units={units} setE={setEdit} api={api} say={say} done={() => { setEdit(null); load(); }} />}
    </>
  );
}

function QEdit({ e, setE, api, say, done, units }: Any) {
  const q = e.question, k = e.key;
  const [ans, setAns] = useState(JSON.stringify(k.answer ?? {}));
  const [ch, setCh] = useState(q.choices ? JSON.stringify(q.choices) : "");
  const [dt, setDt] = useState(q.data ? JSON.stringify(q.data) : "");
  const sq = (p: Any) => setE({ ...e, question: { ...q, ...p } });
  const sk = (p: Any) => setE({ ...e, key: { ...k, ...p } });
  return (
    <div className={overlayCls}><div className={sheetCls + " max-w-2xl"}>
      <h3 className="mb-2 text-lg font-bold">문제와 정답</h3>
      <div className="grid grid-cols-2 gap-2">
        <Field label="과목"><select className={inputCls} value={q.subject} onChange={(x) => sq({ subject: x.target.value })}>{SUBJ.map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s]}</option>)}</select></Field>
        <Field label="단계"><select className={inputCls} value={q.stage} onChange={(x) => sq({ stage: x.target.value })}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s] ?? s}</option>)}</select></Field>
        <Field label="유형"><select className={inputCls} value={q.qtype} onChange={(x) => sq({ qtype: x.target.value })}>{QTYPES.map((s) => <option key={s} value={s}>{QTYPE_LABEL[s] ?? s}</option>)}</select></Field>
        <Field label="난이도(1~5)"><input type="number" className={inputCls} value={q.difficulty ?? ""} onChange={(x) => sq({ difficulty: Number(x.target.value) || null })} /></Field>
        <Field label="단원"><select className={inputCls} value={q.unit_id ?? ""} onChange={(x) => sq({ unit_id: x.target.value || null })}><option value="">선택 안 함</option>{(units ?? []).filter((u: Any) => u.subject === q.subject).map((u: Any) => <option key={u.id} value={u.id}>{u.code ? `${u.code} ` : ""}{u.title}</option>)}</select></Field>
        <Field label="출처"><select className={inputCls} value={q.origin} onChange={(x) => sq({ origin: x.target.value })}>{["textbook", "ai", "claude", "parent"].map((s) => <option key={s}>{s}</option>)}</select></Field>
      </div>
      <Field label="문제"><textarea rows={3} className={inputCls} value={q.prompt ?? ""} onChange={(x) => sq({ prompt: x.target.value })} /></Field>
      <Field label='보기 (JSON 배열, 예: ["가","나","다"])'><input className={inputCls} value={ch} onChange={(x) => setCh(x.target.value)} /></Field>
      <Field label="추가 자료 (JSON, 예: 지문·표·분류 항목)"><input className={inputCls} value={dt} onChange={(x) => setDt(x.target.value)} /></Field>
      <Field label='정답 (JSON: 객관식은 {"correct":0}이 ①번, {"correct":1}이 ②번 · {"accept":["답1","답2"]} · {"map":{"항목":"분류"}} · {"steps":[["1단계 답"],["2단계 답"]]})'><input className={inputCls} value={ans} onChange={(x) => setAns(x.target.value)} /></Field>
      <label className="mb-3 flex items-center gap-2"><input type="checkbox" className="h-6 w-6" checked={k.auto_gradable !== false} onChange={(x) => sk({ auto_gradable: x.target.checked })} />자동 채점 (서술형은 끄고 평가 기준을 적어요)</label>
      <Field label="해설"><textarea rows={3} className={inputCls} value={k.explanation ?? ""} onChange={(x) => sk({ explanation: x.target.value })} /></Field>
      <Field label="출제 의도"><input className={inputCls} value={k.intent ?? ""} onChange={(x) => sk({ intent: x.target.value })} /></Field>
      <Field label="평가 기준"><input className={inputCls} value={k.rubric ?? ""} onChange={(x) => sk({ rubric: x.target.value })} /></Field>
      <div className="flex gap-2"><Btn onClick={async () => { try { await api("question.save", { question: { ...q, choices: ch ? JSON.parse(ch) : null, data: dt ? JSON.parse(dt) : null }, key: { auto_gradable: k.auto_gradable !== false, answer: JSON.parse(ans || "{}"), explanation: k.explanation ?? null, intent: k.intent ?? null, rubric: k.rubric ?? null } }); say("저장했어요"); done(); } catch (er) { say((er as Error).message); } }}>저장</Btn><Btn kind="sub" onClick={() => setE(null)}>닫기</Btn></div>
    </div></div>
  );
}

// 단원·교재 고르기용 목록
function useRefList(api: P["api"], table: string, order: string) {
  const [rows, setRows] = useState<Any[]>([]);
  useEffect(() => { api("crud.list", { table, order }).then(setRows).catch(() => {}); }, [api, table, order]);
  return rows;
}

function Assignments({ api, say }: P) {
  const units = useRefList(api, "units", "seq");
  const mats = useRefList(api, "materials", "title");
  const [list, setList] = useState<Any[]>([]);
  const [f, setF] = useState<Any>({ subject: "science", mode: "online", title: "", unit_id: "", pages: "", instructions: "", material_id: "", stage: "basic" });
  const [qs, setQs] = useState<Any[]>([]);
  const [pick, setPick] = useState<string[]>([]);
  const [item, setItem] = useState({ date: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), id: "" });
  const load = useCallback(() => api("crud.list", { table: "assignments", order: "created_at", asc: false, limit: 50 }).then(setList), [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (f.mode === "online") api("questions.review", { review_status: "approved", subject: f.subject }).then((r: Any[]) => setQs(f.unit_id ? r.filter((q) => q.unit_id === f.unit_id) : r)); }, [api, f.mode, f.subject, f.unit_id]);
  return (
    <>
      <Card>
        <h3 className="mb-2 text-lg font-bold">새 과제</h3>
        <div className="grid gap-2 md:grid-cols-2">
          <Field label="제목"><input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="과목"><select className={inputCls} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value, mode: e.target.value === "math" ? "paper" : "online" })}>{["math", "science", "social", "vocab", "writing"].map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s]}</option>)}</select></Field>
          <Field label="방식"><select className={inputCls} value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}><option value="paper">종이 + 사진</option><option value="online">온라인</option></select></Field>
          <Field label="단원 (선택)"><select className={inputCls} value={f.unit_id} onChange={(e) => setF({ ...f, unit_id: e.target.value })}><option value="">선택 안 함</option>{units.filter((u) => u.subject === f.subject).map((u) => <option key={u.id} value={u.id}>{u.code ? `${u.code} ` : ""}{u.title}</option>)}</select></Field>
          <Field label="교재 (종이 과제)"><select className={inputCls} value={f.material_id} onChange={(e) => setF({ ...f, material_id: e.target.value })}><option value="">선택 안 함</option>{mats.filter((m) => m.subject === f.subject).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
          <Field label="쪽·범위(종이)"><input className={inputCls} value={f.pages} onChange={(e) => setF({ ...f, pages: e.target.value })} /></Field>
        </div>
        <Field label="안내"><textarea rows={2} className={inputCls} value={f.instructions} onChange={(e) => setF({ ...f, instructions: e.target.value })} /></Field>
        {f.mode === "online" && <><p className="font-semibold">문제 고르기 (승인된 문제 {qs.length}개)</p><div className="max-h-64 overflow-y-auto">{qs.map((q) => <label key={q.id} className="flex items-center gap-2 border-b py-1"><input type="checkbox" className="h-5 w-5" checked={pick.includes(q.id)} onChange={() => setPick(pick.includes(q.id) ? pick.filter((x) => x !== q.id) : [...pick, q.id])} /><span className="min-w-0 flex-1 truncate">{q.prompt}</span><Pill className="hidden sm:inline-flex">{q.stage}</Pill></label>)}</div></>}
        <div className="mt-2"><Btn disabled={!f.title || (f.mode === "online" && !pick.length)} onClick={async () => { const r = await api("crud.save", { table: "assignments", row: { subject: f.subject, mode: f.mode, title: f.title, unit_id: f.unit_id || null, material_id: f.material_id || null, pages: f.pages || null, instructions: f.instructions || null, stage: f.stage, question_ids: pick } }); say(`과제를 만들었어요 (ID ${r[0].id.slice(0, 8)})`); setPick([]); load(); }}>과제 만들기</Btn></div>
      </Card>
      <H>만든 과제를 날짜에 넣기</H>
      <div className="mb-2 flex flex-wrap gap-2"><input type="date" className={inputCls + " max-w-44"} value={item.date} onChange={(e) => setItem({ ...item, date: e.target.value })} /></div>
      {list.map((a) => <Card key={a.id} className="mb-1 flex flex-wrap items-center gap-2"><span className="min-w-0 flex-1"><b>{a.title}</b> <Pill>{SUBJECT_LABEL[a.subject]}</Pill> <Pill tone="indigo">{a.mode === "paper" ? "사진" : "온라인"}</Pill></span><Btn kind="sub" onClick={async () => { await api("crud.save", { table: "schedule_items", row: { date: item.date, kind: "study", subject: a.subject, title: a.title, detail: a.pages ?? null, assignment_id: a.id, unit_id: a.unit_id, seq: 40, source: "parent" } }); say(`${item.date} 일정에 넣었어요`); }}>일정에 넣기</Btn><Btn kind="ghost" onClick={async () => { await api("crud.delete", { table: "assignments", id: a.id }); load(); }}>삭제</Btn></Card>)}
    </>
  );
}

// 정답을 사람이 읽기 쉬운 글로(선택지 번호는 ①부터)
function isCorrectIdx(a: Any, i: number) {
  if (!a || a.correct === undefined) return false;
  return Array.isArray(a.correct) ? a.correct.map(Number).includes(i) : Number(a.correct) === i;
}
export function answerText(a: Any, choices: Any[] | null): string {
  if (!a) return "없음";
  const circ = (i: number) => "①②③④⑤⑥⑦⑧"[i] ?? String(i + 1);
  if (a.correct !== undefined) {
    const arr = (Array.isArray(a.correct) ? a.correct : [a.correct]).map(Number);
    return arr.map((i: number) => `${circ(i)} ${choices?.[i] ?? ""}`.trim()).join(", ");
  }
  if (a.accept) return (a.accept as string[]).join(" 또는 ");
  if (a.map) return Object.entries(a.map).map(([k, v]) => `${k} → ${v}`).join(" · ");
  if (typeof a.example === "string") return a.example;
  if (a.steps) return (a.steps as string[][]).map((s, i) => `${i + 1}단계: ${s.join(" 또는 ")}`).join(" / ");
  return JSON.stringify(a);
}

// 개념 카드: 사회는 문제를 낸 뒤에만, 과학(KPSO)은 첫날 문제 전에 본다. 승인한 카드만 아이에게 보인다
function CardBody({ body }: { body: string }) {
  // ■로 시작하는 줄은 소제목, 나머지는 문단(아이 화면과 같은 모양)
  const parts: { h: string | null; lines: string[] }[] = [];
  for (const line of String(body ?? "").split("\n")) {
    if (line.trim().startsWith("■")) parts.push({ h: line.trim().replace(/^■\s*/, ""), lines: [] });
    else if (line.trim()) { if (!parts.length) parts.push({ h: null, lines: [] }); parts[parts.length - 1].lines.push(line); }
  }
  return <div className="grid gap-2">{parts.map((p, i) => <div key={i} className="rounded-xl bg-sky-50/60 p-3">{p.h && <p className="mb-1 font-bold text-sky-800">{p.h}</p>}{p.lines.map((l, j) => <p key={j} className="leading-relaxed text-slate-700">{l}</p>)}</div>)}</div>;
}

function ConceptCards({ api, say }: P) {
  const [list, setList] = useState<Any[]>([]);
  const [units, setUnits] = useState<Record<string, { name: string; seq: number }>>({});
  const [edit, setEdit] = useState<Any | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [subj, setSubj] = useState("all");
  const [st, setSt] = useState("draft");
  const load = useCallback(async () => {
    const [c, u] = await Promise.all([api("crud.list", { table: "contents", eq: { kind: "concept" }, order: "created_at", limit: 2000 }), api("crud.list", { table: "units", select: "id,code,title,seq,subject", order: "seq", limit: 2000 })]);
    setList(c); setUnits(Object.fromEntries(u.map((x: Any, i: number) => [x.id, { name: `${x.code ?? ""} ${x.title}`.trim(), seq: i }])));
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const save = async (row: Any, msg: string) => { await api("crud.save", { table: "contents", row }); say(msg); setEdit(null); load(); };
  const tone: Record<string, "amber" | "green" | "rose"> = { draft: "amber", approved: "green", rejected: "rose" };
  const label: Record<string, string> = { draft: "검토 대기", approved: "승인됨", rejected: "반려" };
  const subjects = [...new Set(list.map((c) => c.subject))];
  const bySubj = list.filter((c) => subj === "all" || c.subject === subj);
  const count = (s: string) => bySubj.filter((c) => c.review_status === s).length;
  const shown = bySubj.filter((c) => st === "all" || c.review_status === st).sort((a, b) => (units[a.unit_id]?.seq ?? 9e9) - (units[b.unit_id]?.seq ?? 9e9));
  const drafts = shown.filter((c) => c.review_status === "draft");
  const approveAll = async () => {
    if (!confirm(`검토 대기 카드 ${drafts.length}장을 모두 승인할까요?`)) return;
    await api("crud.save", { table: "contents", rows: drafts.map((c) => ({ ...c, review_status: "approved" })) });
    say(`${drafts.length}장을 승인했어요`); load();
  };
  return (
    <>
      <p className="mb-3 text-sm text-slate-500">승인한 카드만 시윤이에게 보여요. 사회는 문제를 낸 뒤에, 과학은 첫날 문제 전에 읽어요. 오답을 다시 풀 때도 볼 수 있어요.</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented active={subj} onChange={setSubj} items={[["all", "전체 과목"], ...subjects.map((s): [string, string] => [s, SUBJECT_LABEL[s] ?? s])]} />
        <Segmented active={st} onChange={setSt} items={[["draft", `검토 대기 ${count("draft")}`], ["approved", `승인됨 ${count("approved")}`], ["rejected", `반려 ${count("rejected")}`], ["all", "전체"]]} />
      </div>
      {drafts.length > 1 && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200"><span className="flex-1 text-amber-900">검토 대기 카드가 {drafts.length}장 있어요. 내용을 훑어본 뒤 한 번에 승인할 수 있어요.</span><Btn onClick={approveAll}>{drafts.length}장 모두 승인</Btn></div>}
      {!shown.length && <Empty icon="📘">{st === "draft" ? "검토할 개념 카드가 없어요." : "해당하는 개념 카드가 없어요."}</Empty>}
      <div className="grid gap-3 lg:grid-cols-2">
      {shown.map((c) => {
        const isOpen = open[c.id] ?? c.review_status === "draft";
        return (
        <Card key={c.id} className={c.review_status === "draft" ? "ring-2 ring-amber-200" : ""}>
          <div className="mb-2 flex flex-wrap items-center gap-2"><Pill tone={tone[c.review_status] ?? "slate"}>{label[c.review_status] ?? c.review_status}</Pill><span className="text-sm text-slate-500">{SUBJECT_LABEL[c.subject] ?? c.subject} · {units[c.unit_id]?.name ?? "단원 없음"}</span></div>
          {edit?.id === c.id ? (
            <>
              <Field label="제목"><input className={inputCls} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
              <Field label="내용 (■로 시작하는 줄은 소제목)"><textarea rows={16} className={inputCls} value={edit.body ?? ""} onChange={(e) => setEdit({ ...edit, body: e.target.value })} /></Field>
              <div className="mt-2 flex gap-2"><Btn onClick={() => save(edit, "저장했어요")}>저장</Btn><Btn kind="sub" onClick={() => setEdit(null)}>취소</Btn></div>
            </>
          ) : (
            <>
              <button type="button" className="flex w-full items-center gap-2 text-left" onClick={() => setOpen({ ...open, [c.id]: !isOpen })}><h3 className="flex-1 text-lg font-bold">📘 {c.title}</h3><span className="text-sm text-slate-400">{isOpen ? "접기 ▲" : "펼치기 ▼"}</span></button>
              {isOpen && <div className="mt-2"><CardBody body={c.body} /></div>}
              <div className="mt-3 flex flex-wrap gap-2">
                {c.review_status !== "approved" && <Btn onClick={() => save({ ...c, review_status: "approved" }, "승인했어요")}>승인</Btn>}
                {c.review_status !== "rejected" && <Btn kind="sub" onClick={() => save({ ...c, review_status: "rejected" }, "반려했어요")}>반려</Btn>}
                <Btn kind="soft" onClick={() => setEdit({ ...c })}>고치기</Btn>
              </div>
            </>
          )}
        </Card>
        );
      })}
      </div>
    </>
  );
}
