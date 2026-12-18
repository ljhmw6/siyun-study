// 정보 과목 파이썬 실행기(웹 워커). Pyodide(MPL-2.0)로 브라우저 안에서 파이썬을 돌린다. 서버로 코드를 보내지 않는다.
// 메시지: {id, code, stdin} → {id, ok, out, err}. 무한 반복은 화면 쪽이 시간 제한으로 워커를 끝내고 새로 만든다.
import { loadPyodide } from "./pyodide.mjs";

const MAX_OUT = 20000;
let py = null;
const ready = loadPyodide({ indexURL: new URL("./", import.meta.url).href }).then((p) => { py = p; postMessage({ type: "ready" }); });

onmessage = async (e) => {
  const { id, code, stdin } = e.data ?? {};
  try { await ready; } catch (err) { postMessage({ id, ok: false, out: "", err: "파이썬을 불러오지 못했어: " + String(err) }); return; }
  const lines = String(stdin ?? "").replace(/\r/g, "").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  let li = 0;
  let out = "";
  const add = (s) => { if (out.length < MAX_OUT) out += s + "\n"; };
  py.setStdout({ batched: add });
  py.setStderr({ batched: add });
  py.setStdin({ stdin: () => (li < lines.length ? lines[li++] : null), isatty: false });
  const ns = py.globals.get("dict")();
  try {
    await py.runPythonAsync(String(code ?? ""), { globals: ns });
    postMessage({ id, ok: true, out: out.length >= MAX_OUT ? out + "\n…(출력이 너무 길어서 잘랐어)" : out, err: null });
  } catch (err) {
    postMessage({ id, ok: false, out, err: String(err?.message ?? err) });
  } finally {
    ns.destroy?.();
  }
};
