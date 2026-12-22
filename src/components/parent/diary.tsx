"use client";
// 오늘의 사진·기록(12/22 지향): 인스타그램에 올리기 어려운 것까지, 부모가 공부방에 하루 사진 한 장과 글로 시윤이 기록을 쌓는다.
// 부모만 보고 쓴다(diary 함수). 사진은 비공개로 두고 잠깐 쓰는 주소로만 보여 준다.
import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Empty, Field, Loading, inputCls } from "../ui";
import { shrinkPhoto } from "@/lib/api";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type P = { api: (op: string, a?: Any) => Promise<Any>; say: (m: string) => void };
type Entry = { date: string; body: string; photo: string | null; updated_at: string };

const WEEK = "일월화수목금토";
const dayLabel = (d: string) => `${+d.slice(0, 4)}년 ${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일 (${WEEK[new Date(d + "T00:00:00").getDay()]})`;

// 오늘 탭 '하루 확인'에서 고른 날짜의 사진 한 장 + 글
export function DayDiary({ date, api, say }: P & { date: string }) {
  const [e, setE] = useState<Entry | null | undefined>(undefined);
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState<string | null>(null); // 새로 고른 사진(data URL)
  const [drop, setDrop] = useState(false); // 있던 사진 빼기
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("diary.get", { date }).then((r: Entry | null) => { setE(r); setBody(r?.body ?? ""); }).catch(() => setE(null)); }, [api, date]);
  const shown = photo ?? (drop ? null : e?.photo ?? null);
  const changed = body !== (e?.body ?? "") || !!photo || drop;
  const save = async () => {
    setBusy(true);
    try {
      const r: Entry | null = await api("diary.save", { date, body, photo: photo ?? undefined, remove_photo: drop || undefined });
      setE(r); setBody(r?.body ?? ""); setPhoto(null); setDrop(false); say("오늘의 사진·기록을 저장했어요");
    } catch (er) { say((er as Error).message); } finally { setBusy(false); }
  };
  return (
    <Card className="mt-3">
      <h3 className="text-lg font-bold">📷 오늘의 사진·기록</h3>
      <p className="mb-3 text-sm text-slate-500">하루에 사진 한 장과 글을 남겨 두면 성장 기록 → 시윤 아카이브에 차곡차곡 쌓이고, 매월 1일에 지난달 것을 정리해 드려요. 부모 화면에서만 보여요.{e?.updated_at ? ` · 마지막 저장 ${new Date(e.updated_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : ""}</p>
      {e === undefined ? <Loading /> : (
        <>
          <div className="mb-3">
            {shown ? (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shown} alt={`${date} 사진`} className="max-h-96 w-full rounded-xl bg-slate-100 object-contain" />
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200">사진 바꾸기<input type="file" accept="image/*" className="hidden" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) { try { setPhoto(await shrinkPhoto(f, 2000, 0.85)); setDrop(false); } catch { say("사진을 읽지 못했어요"); } } ev.target.value = ""; }} /></label>
                  <Btn size="sm" kind="sub" onClick={() => { setPhoto(null); setDrop(!!e?.photo); }}>사진 빼기</Btn>
                </div>
              </div>
            ) : (
              <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:bg-slate-50">
                <span className="text-3xl">＋</span><span className="text-sm font-semibold">사진 한 장 고르기</span>
                <input type="file" accept="image/*" className="hidden" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) { try { setPhoto(await shrinkPhoto(f, 2000, 0.85)); setDrop(false); } catch { say("사진을 읽지 못했어요"); } } ev.target.value = ""; }} />
              </label>
            )}
          </div>
          <Field label="오늘의 기록"><textarea rows={5} className={inputCls} value={body} onChange={(ev) => setBody(ev.target.value)} placeholder="예: 처음으로 혼자 버스를 타고 도서관에 다녀왔다. 돌아와서 고른 책 이야기를 한참 했다." /></Field>
          <Btn disabled={busy || !changed} onClick={save}>{busy ? "저장하는 중…" : "저장"}</Btn>
        </>
      )}
    </Card>
  );
}

// 성장 기록 탭: 쌓인 사진·글을 최근부터
export function DiaryList({ api, say }: P) {
  const [items, setItems] = useState<Entry[] | null>(null);
  const [more, setMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [big, setBig] = useState<string | null>(null);
  const take = useCallback((before?: string) => api("diary.list", { before })
    .then((r: Any) => { setItems((o) => before ? [...(o ?? []), ...r.items] : r.items); setMore(r.more); setTotal(r.total); })
    .catch((e: Error) => { say(e.message); setItems((o) => o ?? []); })
    .finally(() => setBusy(false)), [api, say]);
  useEffect(() => { take(); }, [take]);
  if (!items) return <Loading />;
  return (
    <>
      <p className="mb-3 text-base text-slate-600">오늘 탭 아래 &lsquo;오늘의 사진·기록&rsquo;에 남긴 것이 여기에 쌓여요. 지금까지 {total}일을 기록했어요.</p>
      {!items.length && <Empty icon="📷">아직 남긴 기록이 없어요. 오늘 탭의 &lsquo;하루 확인&rsquo; 아래에서 사진 한 장과 글을 남겨 보세요.</Empty>}
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((x) => (
          <Card key={x.date}>
            <p className="mb-2 text-sm font-semibold text-slate-500">{dayLabel(x.date)}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {x.photo && <button className="mb-2 block w-full" onClick={() => setBig(x.photo)}><img src={x.photo} alt={`${x.date} 사진`} loading="lazy" className="max-h-80 w-full rounded-xl bg-slate-100 object-contain" /></button>}
            {x.body && <p className="whitespace-pre-wrap text-base text-slate-800">{x.body}</p>}
          </Card>
        ))}
      </div>
      {more && <Btn kind="sub" className="mt-3" disabled={busy} onClick={() => { setBusy(true); take(items[items.length - 1].date); }}>{busy ? "불러오는 중…" : "더 보기"}</Btn>}
      {big && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3" onClick={() => setBig(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={big} alt="크게 보기" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </>
  );
}
