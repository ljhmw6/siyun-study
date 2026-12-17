"use client";
import { useEffect, useState } from "react";
import { Btn, Card, inputCls, Pill, Segmented } from "../ui";
import { Crud, DaysChips } from "../crud";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

const PHASES: [string, string][] = [["before", "공부 시작 전"], ["during", "공부 중"], ["after", "공부 끝난 뒤"], ["mood", "기분 체크"], ["weekly", "주간 돌아보기"], ["monthly", "월간 돌아보기"]];
const KINDS: [string, string][] = [["scale", "1~5 고르기"], ["choice", "보기 고르기"], ["text", "짧게 쓰기"]];
const hhmm = (t: string | null) => (t ? String(t).slice(0, 5) : "");

export function Settings({ api, say }: P) {
  const [sub, setSub] = useState("routine");
  return (
    <>
      <Segmented items={[["routine", "생활 루틴"], ["english", "오프라인 활동"], ["reward", "보상·코인"], ["prompt", "질문"], ["keys", "접속 주소"], ["etc", "기타"]]} active={sub} onChange={setSub} />
      {sub === "etc" && <WrongCutoff api={api} say={say} />}
      {sub === "routine" && (
        <Crud api={api} table="routines" title="생활 루틴" order="scheduled_time" titleKey="name" toggleKey="active"
          desc="스위치를 끄면 시윤이 화면과 알림에서 빠져요. 줄을 누르면 고칠 수 있어요."
          group={(r) => (!r.scheduled_time ? "언제든" : hhmm(r.scheduled_time) < "12:00" ? "☀️ 오전" : "🌙 오후·저녁")}
          icon={(r) => <span className="flex h-11 w-14 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">{hhmm(r.scheduled_time) || "–"}</span>}
          sub={(r) => r.done_criteria}
          meta={(r) => <>{r.alarm && <Pill tone="amber">🔔 알림</Pill>}<DaysChips days={r.days} /></>}
          cols={[{ k: "name", label: "이름" }, { k: "scheduled_time", label: "예정 시간", type: "time", half: true }, { k: "alarm", label: "알림 보내기", type: "bool", half: true }, { k: "done_criteria", label: "완료 기준", hint: "시윤이 화면에 이름 아래 작게 보여요" }, { k: "days", label: "반복 요일", type: "days" }, { k: "importance", label: "중요도", type: "select", options: [["1", "낮음"], ["2", "보통"], ["3", "높음"]], half: true }, { k: "seq", label: "같은 시간일 때 순서", type: "number", half: true }, { k: "active", label: "사용", type: "bool" }]}
          defaults={{ days: [0, 1, 2, 3, 4, 5, 6], importance: 2, active: true, alarm: true, seq: 50 }} />
      )}
      {sub === "english" && (
        <Crud api={api} table="english_activities" title="오프라인 활동" order="seq" titleKey="name" toggleKey="active" desc="말해보카·화상 영어·문제집처럼 앱 밖에서 하는 활동이에요. 점수 없이 했는지만 체크해요."
          icon={() => <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-xl">🔤</span>}
          meta={(r) => <DaysChips days={r.days} />}
          cols={[{ k: "name", label: "이름" }, { k: "days", label: "요일", type: "days" }, { k: "seq", label: "순서", type: "number", half: true }, { k: "active", label: "사용", type: "bool", half: true }]}
          defaults={{ days: [1, 2, 3, 4, 5], active: true, seq: 10 }} />
      )}
      {sub === "reward" && (
        <>
          <Crud api={api} table="rewards" title="보상" order="cost" titleKey="name" toggleKey="active" desc="시윤이가 코인으로 받을 수 있는 보상이에요. 끄면 보상 목록에서 숨겨져요."
            icon={() => <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl">🎁</span>}
            sub={(r) => r.note}
            meta={(r) => <b className="text-base text-amber-700">🪙 {r.cost}</b>}
            cols={[{ k: "name", label: "이름" }, { k: "cost", label: "필요 코인", type: "number", half: true }, { k: "active", label: "사용", type: "bool", half: true }, { k: "note", label: "메모" }]}
            defaults={{ active: true, cost: 50 }} />
          <Crud api={api} table="xp_rules" title="코인 규칙" keyField="code" order="xp" asc={false} titleKey="label" canDelete={false} addLabel="＋ 규칙"
            desc="어떤 일을 하면 코인을 몇 개 주는지 정해요. 하루 한도를 넘으면 그날은 더 쌓이지 않아요."
            icon={(r) => <span className="flex h-11 w-14 items-center justify-center rounded-xl bg-amber-50 text-base font-bold text-amber-700">+{r.xp}</span>}
            meta={(r) => r.daily_cap ? <Pill>하루 최대 {r.daily_cap}</Pill> : <Pill tone="none" className="text-slate-400">한도 없음</Pill>}
            cols={[{ k: "label", label: "이름" }, { k: "xp", label: "코인", type: "number", half: true }, { k: "daily_cap", label: "하루 한도 (비우면 없음)", type: "number", half: true }, { k: "code", label: "코드 (앱 내부용)", readOnlyExisting: true, hint: "새 규칙은 앱이 알고 있는 코드여야 쌓여요" }]} />
        </>
      )}
      {sub === "prompt" && (
        <Crud api={api} table="reflection_prompts" title="질문" keyField="code" order="seq" sort={(a, b) => (PHASES.findIndex((p) => p[0] === a.phase) - PHASES.findIndex((p) => p[0] === b.phase)) || (a.seq - b.seq)} titleKey="text" toggleKey="active" canDelete={false}
          desc="시윤이에게 묻는 질문이에요. 시윤이 화면은 친구 말투로 적어 주세요. 끄면 더 이상 묻지 않아요."
          group={(r) => PHASES.find((p) => p[0] === r.phase)?.[1] ?? r.phase}
          sub={(r) => r.options?.labels ? r.options.labels.join(" · ") : r.options?.choices ? r.options.choices.join(" · ") : null}
          meta={(r) => <Pill tone={r.kind === "text" ? "slate" : "indigo"}>{KINDS.find((k) => k[0] === r.kind)?.[1] ?? r.kind}</Pill>}
          cols={[{ k: "text", label: "질문" }, { k: "phase", label: "언제 묻나", type: "select", options: PHASES, half: true }, { k: "kind", label: "답하는 방식", type: "select", options: KINDS, half: true }, { k: "options", label: "보기", type: "json", show: false, hint: '1~5: {"min":1,"max":5,"labels":["전혀","조금","보통","꽤","아주"]} · 보기: {"choices":["가","나"]}' }, { k: "seq", label: "순서", type: "number", half: true }, { k: "active", label: "사용", type: "bool", half: true }, { k: "code", label: "코드 (앱 내부용)", readOnlyExisting: true }]}
          defaults={{ active: true, kind: "text", phase: "after", seq: 50 }} />
      )}
      {sub === "keys" && <Keys api={api} say={say} />}
    </>
  );
}

function Keys({ api }: P) {
  const [k, setK] = useState<Any>(null);
  return (
    <Card className="max-w-2xl">
      <h3 className="text-xl font-bold">접속 주소 바꾸기</h3>
      <p className="mb-4 mt-1 text-slate-600">주소가 새어 나갔다고 느끼면 새로 만들어요. 이전 주소는 바로 막히고, 새 주소는 지금 한 번만 보여요.</p>
      <div className="flex flex-wrap gap-2"><Btn kind="warn" onClick={async () => { if (confirm("시윤이 주소를 새로 만들까요? 이전 주소는 막혀요")) setK(await api("keys.rotate", { role: "child" })); }}>시윤이 주소 새로 만들기</Btn><Btn kind="sub" onClick={async () => { if (confirm("부모 주소를 새로 만들까요? 지금 이 화면 주소도 막혀요")) setK(await api("keys.rotate", { role: "parent" })); }}>부모 주소 새로 만들기</Btn></div>
      {k && <p className="mt-4 break-all rounded-xl bg-amber-50 p-3">{k.role === "child" ? "/c" : "/p"}#{k.key}<br /><span className="text-sm text-slate-600">사이트 주소 뒤에 위 내용을 붙여서 접속해요. 꼭 복사해 두세요.</span></p>}
    </Card>
  );
}

// 채점 뒤 "오답 다시 풀기"를 오늘/내일 중 어디에 넣을지 정하는 기준 시각
function WrongCutoff({ api, say }: P) {
  const [t, setT] = useState<string | null>(null);
  const [on, setOn] = useState(true);
  useEffect(() => { api("crud.list", { table: "app_settings" }).then((rows: Any[]) => { setT(String(rows.find((x) => x.key === "wrong_review_cutoff")?.value?.time ?? "21:00")); setOn(rows.find((x) => x.key === "wrong_review_enabled")?.value?.on !== false); }).catch(() => setT("21:00")); }, [api]);
  if (t === null) return null;
  return (
    <Card className="mt-3">
      <p className="font-semibold">🔁 누적 복습 {on ? <span className="text-emerald-600">켜짐</span> : <span className="text-rose-600">쉬는 중</span>}</p>
      <p className="mt-1 text-sm text-slate-500">끄면 맞힌 뒤 날짜가 돼서 다시 푸는 누적 복습이 시윤이 할 일과 오답 탭에 나오지 않아요. 처음 틀린 문제를 맞을 때까지 다시 푸는 건 그대로예요.</p>
      <div className="mb-4 mt-2"><Btn kind={on ? "warn" : "main"} onClick={async () => { const v = !on; await api("crud.save", { table: "app_settings", row: { key: "wrong_review_enabled", value: { on: v }, updated_at: new Date().toISOString() } }); setOn(v); say(v ? "누적 복습을 켰어요" : "누적 복습을 껐어요"); }}>{on ? "끄기" : "다시 켜기"}</Btn></div>
      <p className="font-semibold">🔁 오답 다시 풀기 기준 시각</p>
      <p className="mt-1 text-sm text-slate-500">이 시각 전에 채점해서 틀린 문제가 생기면 그날 할 일에, 뒤면 다음 날 할 일 맨 앞에 &lsquo;오답 다시 풀기&rsquo;가 들어가요.</p>
      <div className="mt-2 flex gap-2"><input type="time" className={inputCls + " max-w-40"} value={t} onChange={(e) => setT(e.target.value)} /><Btn onClick={async () => { await api("crud.save", { table: "app_settings", row: { key: "wrong_review_cutoff", value: { time: t }, updated_at: new Date().toISOString() } }); say("저장했어요"); }}>저장</Btn></div>
    </Card>
  );
}
