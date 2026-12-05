"use client";
import { useState } from "react";
import { Btn, Card, H } from "../ui";
import { Crud } from "../crud";

type Any = any;
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };

export function Settings({ api, say }: P) {
  const [k, setK] = useState<Any>(null);
  return (
    <>
      <Crud api={api} table="routines" title="생활 루틴" order="seq" cols={[{ k: "name", label: "이름" }, { k: "scheduled_time", label: "예정 시간", type: "time" }, { k: "alarm", label: "알림", type: "bool" }, { k: "days", label: "반복 요일", type: "days" }, { k: "done_criteria", label: "완료 기준" }, { k: "importance", label: "중요도(1~3)", type: "number" }, { k: "seq", label: "순서", type: "number" }, { k: "active", label: "사용", type: "bool" }]} defaults={{ days: [0, 1, 2, 3, 4, 5, 6], importance: 2, active: true, seq: 50 }} />
      <Crud api={api} table="english_activities" title="영어 활동 (했는지만 체크)" order="seq" cols={[{ k: "name", label: "이름" }, { k: "days", label: "요일", type: "days" }, { k: "seq", label: "순서", type: "number" }, { k: "active", label: "사용", type: "bool" }]} defaults={{ days: [1, 2, 3, 4, 5], active: true, seq: 10 }} />
      <Crud api={api} table="rewards" title="보상" order="cost" cols={[{ k: "name", label: "이름" }, { k: "cost", label: "필요 경험치", type: "number" }, { k: "note", label: "메모" }, { k: "active", label: "사용", type: "bool" }]} defaults={{ active: true, cost: 50 }} />
      <Crud api={api} table="xp_rules" title="경험치 규칙" keyField="code" order="code" cols={[{ k: "code", label: "코드" }, { k: "label", label: "이름" }, { k: "xp", label: "경험치", type: "number" }, { k: "daily_cap", label: "하루 한도", type: "number" }]} />
      <Crud api={api} table="reflection_prompts" title="성찰 질문" keyField="code" order="phase" cols={[{ k: "code", label: "코드" }, { k: "phase", label: "시점", type: "select", options: ["before", "during", "after", "weekly", "monthly", "mood"] }, { k: "text", label: "질문" }, { k: "kind", label: "형태", type: "select", options: ["scale", "choice", "text"] }, { k: "options", label: "선택지(JSON)", type: "json", show: false }, { k: "seq", label: "순서", type: "number" }, { k: "active", label: "사용", type: "bool" }]} defaults={{ active: true, kind: "text", phase: "after", seq: 50 }} />
      <H>접속 주소 바꾸기</H>
      <Card>
        <p className="mb-2 text-slate-600">주소가 새어 나갔다고 느끼면 새로 만들어요. 이전 주소는 바로 막혀요. 새 주소는 지금 한 번만 보여요.</p>
        <div className="flex gap-2"><Btn kind="warn" onClick={async () => { if (confirm("시윤이 주소를 새로 만들까요? 이전 주소는 막혀요")) setK(await api("keys.rotate", { role: "child" })); }}>시윤이 주소 새로</Btn><Btn kind="warn" onClick={async () => { if (confirm("부모 주소를 새로 만들까요? 지금 이 화면 주소도 막혀요")) setK(await api("keys.rotate", { role: "parent" })); }}>부모 주소 새로</Btn></div>
        {k && <p className="mt-3 break-all rounded bg-amber-50 p-3">{k.role === "child" ? "/c" : "/p"}#{k.key}<br /><span className="text-sm text-slate-600">사이트 주소 뒤에 위 내용을 붙여서 접속해요. 복사해 두세요.</span></p>}
      </Card>
    </>
  );
}
