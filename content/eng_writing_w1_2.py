# 영작: 초등 필수 영단어(2022 개정 기본 어휘 중 초등 권장 *표) 가운데 쉬운 단어는 빼고 고른 단어로 하루 2문장.
# 첫 2주치(12일 x 2단어). 문제는 Claude 작성 초안(draft) → 부모 승인 후 일정에 들어감.
W = [
 ("believe","동사","믿다, (그렇다고) 생각하다","believe + 사람/말, I believe (that) ~","I believe my best friend because she never lies."),
 ("future","명사","미래, 앞날","in the future, my future dream","In the future, I want to build robots that help sick people."),
 ("remember","동사","기억하다, 잊지 않고 ~하다","remember + 명사, remember to + 동사","I always remember to feed my fish before school."),
 ("memory","명사","기억, 추억","a happy memory, have a good memory","My best memory is swimming in the sea with my family."),
 ("understand","동사","이해하다, 알아듣다","understand + 명사, I don't understand ~","I didn't understand the question, so I asked my teacher."),
 ("problem","명사","문제, 어려운 일","solve a problem, have a problem with ~","We solved the hard math problem together."),
 ("introduce","동사","소개하다","introduce A to B, Let me introduce ~","Let me introduce my little brother to you."),
 ("culture","명사","문화","Korean culture, learn about other cultures","I want to learn about the culture of Japan."),
 ("difficult","형용사","어려운, 힘든","It is difficult to ~, a difficult test","It is difficult to wake up early on cold mornings."),
 ("exercise","명사·동사","운동(하다), 연습 문제","do exercise, exercise every day","My dad exercises in the park every morning."),
 ("decide","동사","결정하다, 마음먹다","decide to + 동사","I decided to read one book every week."),
 ("travel","동사·명사","여행하다, 여행","travel to + 장소, travel by train","Someday I will travel to Europe by train."),
 ("forget","동사","잊다, 깜빡하다","forget to + 동사, Don't forget ~","Don't forget to bring your umbrella today."),
 ("homework","명사","숙제","do my homework, finish homework","I finished my homework before dinner."),
 ("invite","동사","초대하다","invite A to B","I invited my classmates to my birthday party."),
 ("festival","명사","축제","a music festival, go to the festival","We saw fireworks at the summer festival."),
 ("congratulate","동사","축하하다","congratulate A on B","I congratulated my sister on winning the race."),
 ("danger","명사","위험 (dangerous: 위험한)","in danger, It is dangerous to ~","The little cat was in danger on the busy road."),
 ("delicious","형용사","아주 맛있는","delicious food, taste delicious","My grandma makes delicious kimchi soup."),
 ("vegetable","명사","채소","eat vegetables, fresh vegetables","I don't like vegetables, but I eat carrots."),
 ("discuss","동사","의논하다, 토론하다","discuss + 주제 (about 없이)","We discussed our class trip in the meeting."),
 ("idea","명사","생각, 아이디어","a good idea, I have an idea","I have a great idea for our science project."),
 ("become","동사","~이 되다","become + 명사/형용사","I want to become a doctor when I grow up."),
 ("energy","명사","에너지, 힘, 기운","full of energy, save energy","We should save energy by turning off the lights."),
]
def q(s): return "'"+s.replace("'","''")+"'"
rows=[]
for i,(w,pos,mean,use,ex) in enumerate(W,1):
    text=f"✏️ 오늘의 단어: {w}\n뜻: ({pos}) {mean}\n이렇게 써요: {use}"
    prompt=f"'{w}'를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)"
    rows.append(f"({i},{q(w)},{q(prompt)},{q(text)},{q(ex)})")
sql=f"""-- 영작 과목·첫 2주 단어 24개 (초안)
insert into subjects(code,name,seq,mode,in_stats) values ('writing','영작',7,'online',true) on conflict (code) do nothing;
insert into subject_settings(subject,days,amount,minutes,active,config) values ('writing','{{1,2,3,4,5,6}}','단어 2개로 문장 2개',15,true,'{{"per_day":2}}') on conflict (subject) do nothing;
with u as (insert into units(subject,seq,code,title,area,source,status) values ('writing',1,'EW-1','초등 필수 영단어 영작 1','영작','claude','draft') returning id),
p as (insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq) select 'writing','영작 (12/7~2/28)','2026-12-07','2027-02-28',array[id],1 from u returning id),
v(seq,word,prompt,text,ex) as (values
{",\n".join(rows)}),
qs as (insert into questions(subject,unit_id,stage,qtype,skill,prompt,data,origin,review_status,seq,difficulty)
  select 'writing',(select id from u),'basic','sentence','영작',v.prompt,jsonb_build_object('text',v.text,'word',v.word),'claude','draft',v.seq,3 from v returning id,seq)
insert into question_keys(question_id,answer,explanation,auto_gradable)
select qs.id, jsonb_build_object('accept',jsonb_build_array('(예시) '||v.ex)),
 '채점 기준: ① 단어 뜻에 맞게 썼는지 ② 주어와 동사가 있는 완전한 문장인지 ③ 철자·대문자·마침표. 예시와 달라도 뜻이 맞으면 정답.', false
from qs join v on v.seq=qs.seq
returning question_id;
"""
open('supabase/migrations/20261205000019_eng_writing.sql','w').write(sql)
print(sql[:600])
