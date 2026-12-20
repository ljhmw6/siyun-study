"use client";
// 부모 '신문' 탭(12/20 지향): 매일 밤 12시에 들어오는 어린이 신문 검토·승인, 시윤이 감상문 보기·한마디.
// 처음 일주일쯤은 검토 뒤 보여 주고, 괜찮으면 '바로 보여 주기'로 바꾼다(app_settings news.review).
import { useCallback, useEffect, useState } from "react";
import { Article, dateKo } from "@/components/news/child";
import { Btn, Card, Empty, Loading, PageTitle, Pill, inputCls } from "@/components/ui";

type Any = any;
const ST: Record<string, [string, "amber" | "green" | "slate"]> = { draft: ["검토 대기", "amber"], approved: ["시윤이에게 보이는 중", "green"], hidden: ["숨김", "slate"] };

export function NewsAdmin({ api, say }: { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void }) {
  const [d, setD] = useState<Any>(null);
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(async () => { try { setD(await api("news.admin")); } catch (e) { say((e as Error).message); } }, [api, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <Loading />;
  const act = async (op: string, args: Any, ok: string) => { try { await api(op, args); say(ok); await load(); } catch (e) { say((e as Error).message); } };
  const drafts = d.issues.filter((i: Any) => i.status === "draft").length;
  return (
    <>
      <PageTitle title="📰 어린이 신문" sub="매일 밤 12시에 전날 소식으로 새 호가 들어와요" />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[14rem] flex-1">
            <p className="font-bold text-slate-800">{d.review ? "검토 후 보여 주기" : "바로 보여 주기"}</p>
            <p className="text-sm text-slate-500">{d.review ? "새 호는 '검토 대기'로 들어오고, 승인해야 시윤이에게 보여요." : "새 호가 들어오면 바로 시윤이에게 보여요. 문제가 있는 기사는 빼거나 호를 숨길 수 있어요."}</p>
          </div>
          <Btn size="sm" kind="sub" onClick={() => act("news.settings", { review: !d.review }, d.review ? "이제 새 호가 바로 보여요" : "이제 새 호는 검토 뒤 보여요")}>{d.review ? "바로 보여 주기로 바꾸기" : "다시 검토하기로 바꾸기"}</Btn>
        </div>
        {drafts > 0 && <p className="mt-2 font-semibold text-amber-700">검토 기다리는 호 {drafts}개</p>}
      </Card>
      {!d.issues.length && <Empty icon="📰">아직 들어온 신문이 없어요.</Empty>}
      <div className="grid gap-3">
        {d.issues.map((i: Any, n: number) => {
          const isOpen = open === i.id || (open === null && n === 0);
          const [label, tone] = ST[i.status] ?? [i.status, "slate"];
          const shown = i.articles.filter((a: Any) => !a.hidden).length;
          return (
            <Card key={i.id}>
              <button className="w-full text-left" onClick={() => setOpen(isOpen ? "" : i.id)}>
                <p className="text-lg font-bold text-slate-800">{dateKo(i.issue_date)}호</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <Pill tone={tone}>{label}</Pill><span>{dateKo(i.news_date, false)} 소식 · 기사 {shown}개</span>
                  {i.response ? <Pill tone="indigo">감상문 있음{i.response.reply ? " · 한마디 보냄" : ""}</Pill> : i.status === "approved" && i.issue_date <= d.today ? <Pill>감상문 아직</Pill> : null}
                  <span className="ml-auto">{isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
                </div>
              </button>
              {isOpen && (
                <div className="mt-4">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {i.status !== "approved" && <Btn size="sm" onClick={() => act("news.status", { id: i.id, status: "approved" }, "승인했어요. 시윤이에게 보여요")}>승인하기</Btn>}
                    {i.status !== "hidden" && <Btn size="sm" kind="sub" onClick={() => act("news.status", { id: i.id, status: "hidden" }, "이 호를 숨겼어요")}>이 호 숨기기</Btn>}
                    {i.status === "hidden" && <Btn size="sm" kind="sub" onClick={() => act("news.status", { id: i.id, status: "draft" }, "검토 대기로 되돌렸어요")}>검토 대기로</Btn>}
                  </div>
                  {i.note && <p className="mb-3 rounded-2xl bg-slate-50 px-4 py-2 text-sm text-slate-600">만든 쪽 메모: {i.note}</p>}
                  {i.response && <Response r={i.response} arts={i.articles} act={act} />}
                  <div className="grid gap-3 lg:grid-cols-2">
                    {i.articles.map((a: Any) => <Article key={a.id} a={a} action={<Btn size="sm" kind={a.hidden ? "soft" : "ghost"} onClick={() => act("news.article", { id: i.id, article_id: a.id, hidden: !a.hidden }, a.hidden ? "기사를 다시 넣었어요" : "기사를 뺐어요")}>{a.hidden ? "다시 넣기" : "이 기사 빼기"}</Btn>} />)}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}

function Response({ r, arts, act }: Any) {
  const [reply, setReply] = useState(r.reply ?? "");
  const a = arts.find((x: Any) => x.id === r.article_id);
  return (
    <div className="mb-4 rounded-2xl bg-indigo-50/60 p-4 ring-1 ring-indigo-100">
      <p className="font-bold text-indigo-900">✍️ 시윤이 감상문</p>
      <p className="mt-1 text-sm text-slate-500">고른 기사: {a?.title ?? "?"} · {new Date(r.updated_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
      <p className="mt-2 whitespace-pre-wrap rounded-xl bg-white px-4 py-3 text-lg">{r.body}</p>
      <label className="mt-3 block text-sm font-semibold text-slate-600">시윤이에게 한마디</label>
      <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={2} className={`${inputCls} mt-1`} placeholder="예) 왜 그렇게 생각했는지 이유까지 써서 멋지다!" />
      <Btn size="sm" className="mt-2" disabled={!reply.trim() || reply.trim() === (r.reply ?? "")} onClick={() => act("news.reply", { id: r.id, reply }, "한마디를 보냈어요")}>{r.reply ? "한마디 고쳐 보내기" : "한마디 보내기"}</Btn>
    </div>
  );
}
