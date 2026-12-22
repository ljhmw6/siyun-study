"use client";
import { useCallback, useEffect, useState } from "react";
import { call, loadKey } from "@/lib/api";
import { TopBar, Toast, useAsync, type Tab } from "@/components/ui";
import { Dashboard, DayCheck } from "@/components/parent/today";
import { Grading } from "@/components/parent/grading";
import { WrongMgr } from "@/components/parent/wrong";
import { Plan } from "@/components/parent/plan";
import { Insight } from "@/components/parent/insight";
import { AiPanel } from "@/components/parent/ai";
import { Settings } from "@/components/parent/settings";
import { LabAdmin } from "@/components/parent/lab";
import { NewsAdmin } from "@/components/parent/news";
import { Growth } from "@/components/parent/growth";
import { PrepParent } from "@/components/prep";

type Any = any;
export default function Parent() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [tab, setTab] = useState("today");
  const { msg, setMsg } = useAsync();
  useEffect(() => { setKey(loadKey("p")); }, []);
  const api = useCallback((op: string, args: Any = {}): Promise<Any> => call<Any>(key!, op, args), [key]);
  if (key === undefined) return null;
  if (!key) return <main className="p-8 text-center text-lg">부모용 전용 주소로 들어와 주세요.</main>;
  // 자료·문제 탭은 숨김(12/18 지향): 문제 검토·승인은 일정·진도의 과목 화면에서 함. 화면 코드(components/parent/content.tsx)는 남겨 둠
  const tabs: Tab[] = [["today", "오늘", "🏠"], ["grade", "채점", "✏️"], ["wrong", "오답", "🔁"], ["plan", "일정·진도", "🗓️"], ["news", "신문", "📰"], ["growth", "성장 기록", "🌱"], ["insight", "관찰·통계", "📊"], ["ai", "AI", "✨"], ["set", "설정", "⚙️"], ["lab", "시윤랩", "🔬"]];
  const p = { api, say: setMsg };
  return (
    <div className="pb-24">
      <TopBar title="시윤 공부방" badge="부모" tabs={tabs} active={tab} onChange={setTab} />
      <div className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "today" && <><Dashboard {...p} go={setTab} /><PrepParent api={api} /><DayCheck {...p} /></>}
        {tab === "grade" && <Grading {...p} />}
        {tab === "wrong" && <WrongMgr {...p} />}
        {tab === "plan" && <Plan {...p} />}
        {tab === "news" && <NewsAdmin {...p} />}
        {tab === "growth" && <Growth {...p} />}
        {tab === "insight" && <Insight {...p} />}
        {tab === "ai" && <AiPanel {...p} />}
        {tab === "set" && <Settings {...p} />}
        {tab === "lab" && <LabAdmin parentKey={key} say={setMsg} />}
      </div>
      <Toast msg={msg} onDone={() => setMsg(null)} />
    </div>
  );
}
