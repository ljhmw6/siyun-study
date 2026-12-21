"use client";
// 아이 화면 '신문' 탭(12/20 지향): 오늘의 어린이 신문을 읽고, 기사 하나를 골라 짧은 감상문을 쓴다.
// 신문은 매일 밤 12시 예약 작업이 전날 소식으로 만든다(docs/어린이신문_지침.md). 부모가 승인한 호만 보인다.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useDraft } from "@/lib/draft";
import { Btn, Card, Empty, Loading, Pill, inputCls } from "@/components/ui";

type Any = any;
type Api = (op: string, args?: Any) => Promise<Any>;

export const FIELD_TONE: Record<string, string> = {
  과학: "bg-emerald-100 text-emerald-800", 사회: "bg-amber-100 text-amber-800", 경제: "bg-sky-100 text-sky-800", 수학: "bg-indigo-100 text-indigo-800",
  기술: "bg-violet-100 text-violet-800", 환경: "bg-lime-100 text-lime-800", 세계: "bg-rose-100 text-rose-800", 문화: "bg-pink-100 text-pink-800", 우주: "bg-slate-200 text-slate-800",
};
export function dateKo(iso: string, withDay = true) {
  const d = new Date(iso + "T00:00:00");
  return `${d.getMonth() + 1}월 ${d.getDate()}일${withDay ? ` (${"일월화수목금토"[d.getDay()]})` : ""}`;
}

// 기사 한 편(부모 검토 화면도 같이 씀)
export function Article({ a, action }: { a: Any; action?: ReactNode }) {
  return (
    <Card className={`flex flex-col ${a.hidden ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-0.5 text-sm font-bold ${FIELD_TONE[a.field] ?? "bg-slate-100 text-slate-700"}`}>{a.field}</span>{a.hidden && <Pill tone="rose">뺀 기사</Pill>}</div>
      <h3 className="mt-2 text-2xl font-extrabold leading-snug text-slate-900">{a.emoji ? `${a.emoji} ` : ""}{a.title}</h3>
      {a.summary && <p className="mt-2 rounded-2xl bg-slate-50 px-4 py-2 text-lg font-semibold text-slate-700">{a.summary}</p>}
      <div className="mt-3 space-y-3 text-lg leading-relaxed text-slate-800">{(a.body ?? []).map((p: string, i: number) => <p key={i}>{p}</p>)}</div>
      {a.en?.summary && <EnSummary en={a.en} />}
      {a.words?.length > 0 && (
        <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-amber-100">
          <p className="mb-1 text-base font-bold text-amber-800">📖 어려운 낱말</p>
          <ul className="space-y-1 text-base text-slate-700">{a.words.map((w: Any, i: number) => <li key={i}><b>{w.word}</b>: {w.meaning}</li>)}</ul>
        </div>
      )}
      {a.think && <p className="mt-3 rounded-2xl bg-indigo-50 px-4 py-3 text-lg text-indigo-900 ring-1 ring-indigo-100">🤔 <b>생각해 볼까?</b> {a.think}</p>}
      {a.sources?.length > 0 && <p className="mt-3 text-sm text-slate-400">출처: {a.sources.map((s: Any, i: number) => <span key={i}>{i > 0 && ", "}{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline">{s.name}</a> : s.name}</span>)}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

// 12/21 지향: 기사마다 쉬운 영어 요약(2~3문장)과 핵심 단어. 패드 음성(TTS)으로 들을 수 있다
function speak(text: string, rate: number) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  const v = synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en-us")) ?? synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith("en"));
  if (v) u.voice = v;
  synth.speak(u);
}
function EnSummary({ en }: { en: Any }) {
  return (
    <div className="mt-4 rounded-2xl bg-sky-50 px-4 py-3 ring-1 ring-sky-100">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 text-base font-bold text-sky-800">🇬🇧 In English</p>
        <button type="button" onClick={() => speak(en.summary, 0.85)} className="min-h-10 rounded-xl bg-sky-100 px-3 text-sm font-semibold text-sky-800 active:scale-95">🔊 듣기</button>
        <button type="button" onClick={() => speak(en.summary, 0.6)} className="min-h-10 rounded-xl bg-white px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 active:scale-95">🐢 천천히</button>
      </div>
      <p lang="en" className="mt-2 text-lg leading-relaxed text-slate-800">{en.summary}</p>
      {en.words?.length > 0 && <p className="mt-2 text-sm text-slate-600">{en.words.map((w: Any, i: number) => <span key={i} className="mr-3 inline-block"><b lang="en">{w.word}</b> {w.meaning}</span>)}</p>}
    </div>
  );
}

export function NewsTab({ api, say }: { api: Api; say: (m: string) => void }) {
  const [d, setD] = useState<Any>(null);
  const [date, setDate] = useState<string | null>(null);
  const load = useCallback(async () => { try { setD(await api("news.today", date ? { date } : {})); } catch (e) { say((e as Error).message); setD({ issue: null, list: [] }); } }, [api, date, say]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <Loading />;
  if (!d.issue) return <Empty icon="📰">아직 신문이 없어. 내일 아침에 다시 와 봐!</Empty>;
  return <Issue key={d.issue.id} d={d} api={api} say={say} reload={load} setDate={setDate} />;
}

function Issue({ d, api, say, reload, setDate }: Any) {
  const { issue, response: r, list } = d;
  const arts: Any[] = issue.articles;
  const [pick, setPick] = useState<string | null>(r?.article_id ?? null);
  const [edit, setEdit] = useState(!r);
  const [text, setText, clear] = useDraft<string>(`news:${issue.id}`, r?.body ?? "");
  const box = useRef<HTMLDivElement>(null);
  function choose(id: string) { setPick(id); setEdit(true); setTimeout(() => box.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }
  async function submit() {
    try { const w = await api("news.write", { issue_id: issue.id, article_id: pick, body: text }); clear(); setEdit(false); say(w?.coins?.length ? `감상문 냈어! 잘 썼다 👏 코인 +${w.coins[0].xp}` : "감상문 고쳤어 👍"); reload(); }
    catch (e) { say((e as Error).message); }
  }
  const picked = arts.find((a) => a.id === pick);
  return (
    <>
      <div className="rounded-3xl bg-gradient-to-br from-slate-800 to-slate-700 px-5 py-4 text-white shadow-lg">
        <p className="text-sm text-slate-300">{dateKo(issue.issue_date)} · {dateKo(issue.news_date, false)} 소식</p>
        <h1 className="mt-0.5 text-2xl font-extrabold">📰 시윤 어린이 신문</h1>
        <p className="mt-1 text-slate-200">기사를 읽고, 제일 마음에 남는 기사 하나로 감상문을 써 봐. 내면 🪙 3코인!</p>
      </div>
      {list.length > 1 && (
        <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {list.map((x: Any) => <button key={x.id} onClick={() => setDate(x.issue_date)} className={`shrink-0 rounded-full px-3 py-1.5 text-base font-semibold ring-1 ${x.id === issue.id ? "bg-slate-800 text-white ring-slate-800" : "bg-white text-slate-600 ring-slate-200"}`}>{dateKo(x.issue_date, false)}{x.written ? " ✓" : ""}{x.new_reply ? " 💬" : ""}</button>)}
        </div>
      )}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {arts.map((a) => <Article key={a.id} a={a} action={<Btn size="sm" kind={pick === a.id ? "main" : "soft"} onClick={() => choose(a.id)}>{pick === a.id ? "✓ 이 기사로 감상문 쓰는 중" : "✍️ 이 기사로 감상문 쓰기"}</Btn>} />)}
      </div>
      <div ref={box} className="scroll-mt-4">
        <Card className="mt-5">
          <h2 className="text-xl font-bold text-slate-800">✍️ 오늘의 감상문</h2>
          {r?.reply && (
            <div className="mt-3 rounded-2xl bg-violet-50 px-4 py-3 ring-1 ring-violet-100">
              <p className="font-semibold text-violet-800">💬 부모님 한마디</p><p className="mt-1 whitespace-pre-wrap text-lg">{r.reply}</p>
              {!r.reply_seen && <Btn size="sm" kind="sub" className="mt-2" onClick={async () => { await api("news.reply_seen", { id: r.id }); reload(); }}>확인했어</Btn>}
            </div>
          )}
          {!edit && r ? (
            <>
              <p className="mt-3 text-base text-slate-500">고른 기사: <b className="text-slate-700">{arts.find((a) => a.id === r.article_id)?.title ?? ""}</b></p>
              <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-slate-50 px-4 py-3 text-lg">{r.body}</p>
              <Btn size="sm" kind="sub" className="mt-3" onClick={() => { setText(r.body); setEdit(true); }}>고쳐 쓰기</Btn>
            </>
          ) : !picked ? (
            <p className="mt-2 text-lg text-slate-500">위에서 기사 하나를 골라 &lsquo;이 기사로 감상문 쓰기&rsquo;를 눌러 줘.</p>
          ) : (
            <>
              <p className="mt-2 text-base text-slate-500">고른 기사: <b className="text-slate-700">{picked.title}</b></p>
              <ul className="mt-2 space-y-0.5 text-base text-slate-600">
                <li>① 새로 알게 된 것은 뭐야?</li>
                <li>② 왜 그런 일이 생겼을까? 아니면 앞으로 어떻게 될까?</li>
                <li>③ 내 생각이나 궁금한 점은?</li>
              </ul>
              <p className="mt-1 text-sm text-slate-400">세 개 다 안 써도 돼. 두세 문장이면 충분해.</p>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className={`${inputCls} mt-3`} placeholder="이 기사를 읽고 나는…" />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Btn onClick={submit} disabled={text.trim().length < 10}>감상문 내기</Btn>
                {r && <Btn kind="ghost" onClick={() => setEdit(false)}>그만 고치기</Btn>}
                <span className="text-sm text-slate-400">{text.trim().length}자</span>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
