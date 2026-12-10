"use client";
import { useCallback, useEffect, useState } from "react";
import { call, loadKey } from "@/lib/api";
import { TopBar, Toast, useAsync, type Tab } from "@/components/ui";
import { Dashboard, DayCheck } from "@/components/parent/today";
import { Grading } from "@/components/parent/grading";
import { WrongMgr } from "@/components/parent/wrong";
import { Plan } from "@/components/parent/plan";
import { Content } from "@/components/parent/content";
import { Insight } from "@/components/parent/insight";
import { AiPanel } from "@/components/parent/ai";
import { Settings } from "@/components/parent/settings";
import { LabAdmin } from "@/components/parent/lab";
import { GrammarAdmin } from "@/components/parent/grammar";
import { KVocabAdmin } from "@/components/parent/kvocab";

type Any = any;
export default function Parent() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [tab, setTab] = useState("today");
  const { msg, setMsg } = useAsync();
  useEffect(() => { setKey(loadKey("p")); }, []);
  const api = useCallback((op: string, args: Any = {}): Promise<Any> => call<Any>(key!, op, args), [key]);
  if (key === undefined) return null;
  if (!key) return <main className="p-8 text-center text-lg">부모용 전용 주소로 들어와 주세요.</main>;
  const tabs: Tab[] = [["today", "오늘", "🏠"], ["grade", "채점", "✏️"], ["wrong", "오답", "🔁"], ["plan", "일정·진도", "🗓️"], ["content", "자료·문제", "📖"], ["eng", "영어 문법", "🔤"], ["kvo", "국어 어휘", "📚"], ["insight", "관찰·통계", "📊"], ["ai", "AI", "✨"], ["set", "설정", "⚙️"], ["lab", "시윤랩", "🔬"]];
  const p = { api, say: setMsg };
  return (
    <div className="pb-24">
      <TopBar title="시윤 공부방" badge="부모" tabs={tabs} active={tab} onChange={setTab} />
      <div className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "today" && <><Dashboard {...p} go={setTab} /><DayCheck {...p} /></>}
        {tab === "grade" && <Grading {...p} />}
        {tab === "wrong" && <WrongMgr {...p} />}
        {tab === "plan" && <Plan {...p} />}
        {tab === "content" && <Content {...p} />}
        {tab === "eng" && <GrammarAdmin {...p} />}
        {tab === "kvo" && <KVocabAdmin {...p} />}
        {tab === "insight" && <Insight {...p} />}
        {tab === "ai" && <AiPanel {...p} />}
        {tab === "set" && <Settings {...p} />}
        {tab === "lab" && <LabAdmin parentKey={key} say={setMsg} />}
      </div>
      <Toast msg={msg} onDone={() => setMsg(null)} />
    </div>
  );
}
