"use client";
// 정보 과목 파이썬 실행기(12/18 지향: 시윤이가 직접 코드를 쳐 보는 환경).
// 브라우저 안 Pyodide(public/pyodide/runner.mjs 웹 워커)로 돌린다. 로그인·서버 없음.
// - 코드 칸 + 입력(input) 칸 + ▶ 실행 + 🧪 테스트 돌리기(문제의 예제·경계값 입력으로 출력 비교)
// - 태블릿 화면 키보드용 도움 버튼 줄(들여쓰기·괄호·콜론 등), Tab = 들여쓰기, Enter = 자동 들여쓰기
// - 5초 넘게 안 끝나면(무한 반복) 워커를 끝내고 새로 만든다
import { useEffect, useRef, useState } from "react";
import { Btn } from "@/components/ui";

type Test = { input?: string; output: string; note?: string };
type Run = { ok: boolean; out: string; err: string | null; timeout?: boolean };

const LIMIT_MS = 5000;
let worker: Worker | null = null;
let readyP: Promise<void> | null = null;
let seq = 0;
const waiting = new Map<number, (r: Run) => void>();

function boot() {
  if (worker) return readyP!;
  worker = new Worker("/pyodide/runner.mjs", { type: "module" });
  readyP = new Promise<void>((res) => {
    worker!.onmessage = (e) => {
      const m = e.data;
      if (m?.type === "ready") { res(); return; }
      const f = waiting.get(m.id);
      if (f) { waiting.delete(m.id); f({ ok: m.ok, out: m.out ?? "", err: m.err ?? null }); }
    };
  });
  return readyP;
}
function reset() { worker?.terminate(); worker = null; readyP = null; for (const f of waiting.values()) f({ ok: false, out: "", err: null, timeout: true }); waiting.clear(); }

export async function runPython(code: string, stdin: string): Promise<Run> {
  await boot();
  const id = ++seq;
  return await new Promise<Run>((res) => {
    const t = setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); reset(); res({ ok: false, out: "", err: null, timeout: true }); } }, LIMIT_MS);
    waiting.set(id, (r) => { clearTimeout(t); res(r); });
    worker!.postMessage({ id, code, stdin });
  });
}

// 파이썬 오류를 시윤이 말로: 마지막 줄 + 몇 번째 줄 + 흔한 오류 도움말
const HELP: [RegExp, string][] = [
  [/IndentationError|unexpected indent|expected an indented block/, "들여쓰기(줄 앞 칸)가 안 맞아. if·for·while 다음 줄은 4칸 들여 쓰고, 같은 묶음은 칸을 똑같이 맞춰."],
  [/SyntaxError/, "문법이 어긋났어. 콜론(:), 괄호 짝, 따옴표 짝, == 와 = 를 확인해 봐."],
  [/NameError/, "없는 이름을 썼어. 변수 이름 철자가 맞는지, 쓰기 전에 값을 넣었는지 봐."],
  [/TypeError.*(str|int)/, "글자(str)와 숫자(int)를 섞어서 계산했어. input()은 늘 글자라서 int()로 바꿔야 해."],
  [/TypeError/, "값의 종류(자료형)가 안 맞아. 숫자인지 글자인지 확인해 봐."],
  [/ValueError.*int\(\)/, "숫자로 바꿀 수 없는 글자를 int()에 넣었어. 입력 칸에 숫자를 넣었는지 봐."],
  [/ZeroDivisionError/, "0으로 나눴어. 나누는 수가 0이 되는 경우를 조건으로 막아 봐."],
  [/EOFError/, "input()이 읽을 값이 없어. 아래 '입력' 칸에 값을 한 줄에 하나씩 넣어 줘."],
  [/IndexError/, "리스트(또는 글자) 번호가 범위를 벗어났어. 번호는 0부터 시작해."],
];
export function friendlyError(err: string) {
  const lines = err.trim().split("\n");
  const last = lines[lines.length - 1] ?? err;
  const lineNo = [...err.matchAll(/File "<exec>", line (\d+)/g)].pop()?.[1];
  const help = HELP.find(([re]) => re.test(err))?.[1];
  return { last, lineNo, help };
}

const norm = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

const KEYS: [string, string][] = [["⇥", "    "], [":", ":"], ["(", "()"], ["\"", "\"\""], ["[", "[]"], ["=", " = "], ["==", " == "], ["print(", "print()"], ["input()", "input()"], ["int(", "int()"]];

export function PyEditor({ value, onChange, tests = [], stdinDefault = "", readOnly, height = 10 }: { value: string; onChange?: (v: string) => void; tests?: Test[]; stdinDefault?: string; readOnly?: boolean; height?: number }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [stdin, setStdin] = useState(stdinDefault || tests[0]?.input || "");
  const [busy, setBusy] = useState<"" | "run" | "test" | "load">("");
  const [run, setRun] = useState<Run | null>(null);
  const [res, setRes] = useState<{ t: Test; r: Run; pass: boolean }[] | null>(null);
  useEffect(() => { const t = setTimeout(() => { boot().catch(() => {}); }, 300); return () => clearTimeout(t); }, []);

  const insert = (txt: string) => {
    const el = ta.current; if (!el || readOnly) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const v = value.slice(0, s) + txt + value.slice(e);
    onChange?.(v);
    const caret = s + (txt.endsWith("()") || txt.endsWith("\"\"") || txt.endsWith("[]") ? txt.length - 1 : txt.length);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret, caret); });
  };
  const onKey = (ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key === "Tab") { ev.preventDefault(); insert("    "); return; }
    if (ev.key === "Enter") {
      const el = ev.currentTarget; const s = el.selectionStart;
      const line = value.slice(0, s).split("\n").pop() ?? "";
      const ind = (line.match(/^ */)?.[0] ?? "") + (/:\s*$/.test(line) ? "    " : "");
      if (ind) { ev.preventDefault(); insert("\n" + ind); }
    }
  };
  const doRun = async () => {
    setBusy(run ? "run" : "load"); setRes(null);
    try { setRun(await runPython(value, stdin)); } finally { setBusy(""); }
  };
  const doTests = async () => {
    setBusy("test"); setRun(null);
    const out: { t: Test; r: Run; pass: boolean }[] = [];
    try { for (const t of tests) { const r = await runPython(value, t.input ?? ""); out.push({ t, r, pass: r.ok && norm(r.out) === norm(t.output) }); } setRes(out); } finally { setBusy(""); }
  };
  const passN = res?.filter((x) => x.pass).length ?? 0;
  return (
    <div className="rounded-2xl bg-slate-900 p-2 text-slate-100">
      {!readOnly && <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">{KEYS.map(([l, t]) => <button key={l} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(t)} className="min-h-10 shrink-0 rounded-lg bg-slate-700 px-3 font-mono text-base font-bold active:bg-slate-600">{l}</button>)}</div>}
      <textarea ref={ta} value={value} readOnly={readOnly} onChange={(e) => onChange?.(e.target.value)} onKeyDown={onKey} rows={height} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
        className="w-full resize-y rounded-xl bg-slate-950 p-3 font-mono text-lg leading-relaxed text-emerald-100 outline-none ring-1 ring-slate-700 focus:ring-emerald-500" placeholder="# 여기에 파이썬 코드를 써 봐" />
      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="block"><span className="text-sm text-slate-400">⌨️ 입력 (input()이 위에서부터 한 줄씩 읽어)</span>
          <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} spellCheck={false} autoCapitalize="off" className="mt-1 w-full rounded-xl bg-slate-950 p-2 font-mono text-base text-slate-100 ring-1 ring-slate-700" placeholder="예) 7" /></label>
        <div className="flex gap-2 sm:flex-col sm:justify-end">
          <Btn className="flex-1" disabled={!!busy || !value.trim()} onClick={doRun}>{busy === "load" ? "파이썬 준비 중…" : busy === "run" ? "실행 중…" : "▶ 실행"}</Btn>
          {tests.length > 0 && <Btn kind="soft" className="flex-1" disabled={!!busy || !value.trim()} onClick={doTests}>{busy === "test" ? "확인 중…" : `🧪 테스트 ${tests.length}개`}</Btn>}
        </div>
      </div>
      {run && <Output r={run} />}
      {res && <div className="mt-2 rounded-xl bg-slate-950 p-3 ring-1 ring-slate-700">
        <p className={`text-lg font-bold ${passN === res.length ? "text-emerald-300" : "text-amber-300"}`}>{passN === res.length ? `🎉 테스트 ${res.length}개 모두 통과!` : `테스트 ${res.length}개 중 ${passN}개 통과`}</p>
        <div className="mt-2 grid gap-2">{res.map((x, i) => (
          <div key={i} className={`rounded-lg p-2 ring-1 ${x.pass ? "ring-emerald-700" : "ring-amber-600"}`}>
            <p className="text-sm font-bold">{x.pass ? "✅" : "❌"} 테스트 {i + 1}{x.t.note ? ` · ${x.t.note}` : ""}</p>
            <div className="mt-1 grid grid-cols-1 gap-1 font-mono text-sm sm:grid-cols-3">
              <p><span className="text-slate-400">입력</span><br /><span className="whitespace-pre-wrap">{x.t.input || "(없음)"}</span></p>
              <p><span className="text-slate-400">나와야 할 것</span><br /><span className="whitespace-pre-wrap">{x.t.output}</span></p>
              <p><span className="text-slate-400">내 결과</span><br /><span className="whitespace-pre-wrap">{x.r.timeout ? "⏱️ 시간 초과" : x.r.ok ? x.r.out.replace(/\n$/, "") : friendlyError(x.r.err ?? "").last}</span></p>
            </div>
          </div>))}</div>
        {passN < res.length && <p className="mt-2 text-sm text-slate-300">💡 틀린 테스트의 입력을 위 '입력' 칸에 넣고 ▶ 실행해서 어디가 다른지 찾아봐.</p>}
      </div>}
    </div>
  );
}

function Output({ r }: { r: Run }) {
  const fe = r.err ? friendlyError(r.err) : null;
  return (
    <div className="mt-2 rounded-xl bg-slate-950 p-3 ring-1 ring-slate-700">
      <p className="text-sm text-slate-400">🖥️ 결과</p>
      {r.out && <pre className="mt-1 whitespace-pre-wrap font-mono text-lg text-slate-100">{r.out.replace(/\n$/, "")}</pre>}
      {!r.out && r.ok && <p className="mt-1 text-slate-400">(출력이 없어. print()를 썼는지 봐)</p>}
      {r.timeout && <p className="mt-1 text-lg text-amber-300">⏱️ 5초 안에 안 끝났어. 반복이 끝나지 않는(무한 반복) 건 아닌지 확인해 봐.</p>}
      {fe && <div className="mt-2 rounded-lg bg-rose-950/60 p-2 ring-1 ring-rose-800">
        <p className="font-mono text-base text-rose-200">{fe.lineNo ? `${fe.lineNo}번째 줄 · ` : ""}{fe.last}</p>
        {fe.help && <p className="mt-1 text-base text-rose-100">💡 {fe.help}</p>}
      </div>}
    </div>
  );
}
