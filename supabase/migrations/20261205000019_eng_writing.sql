-- 영작 과목·첫 2주 단어 24개 (초안)
insert into subjects(code,name,seq,mode,in_stats) values ('writing','영작',7,'online',true) on conflict (code) do nothing;
insert into subject_settings(subject,days,amount,minutes,active,config) values ('writing','{1,2,3,4,5,6}','단어 2개로 문장 2개',15,true,'{"per_day":2}') on conflict (subject) do nothing;
with u as (insert into units(subject,seq,code,title,area,source,status) values ('writing',1,'EW-1','초등 필수 영단어 영작 1','영작','claude','draft') returning id),
p as (insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq) select 'writing','영작 (12/7~2/28)','2026-12-07','2027-02-28',array[id],1 from u returning id),
v(seq,word,prompt,text,ex) as (values
(1,'believe','''believe''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: believe
뜻: (동사) 믿다, (그렇다고) 생각하다
이렇게 써요: believe + 사람/말, I believe (that) ~','I believe my best friend because she never lies.'),
(2,'future','''future''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: future
뜻: (명사) 미래, 앞날
이렇게 써요: in the future, my future dream','In the future, I want to build robots that help sick people.'),
(3,'remember','''remember''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: remember
뜻: (동사) 기억하다, 잊지 않고 ~하다
이렇게 써요: remember + 명사, remember to + 동사','I always remember to feed my fish before school.'),
(4,'memory','''memory''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: memory
뜻: (명사) 기억, 추억
이렇게 써요: a happy memory, have a good memory','My best memory is swimming in the sea with my family.'),
(5,'understand','''understand''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: understand
뜻: (동사) 이해하다, 알아듣다
이렇게 써요: understand + 명사, I don''t understand ~','I didn''t understand the question, so I asked my teacher.'),
(6,'problem','''problem''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: problem
뜻: (명사) 문제, 어려운 일
이렇게 써요: solve a problem, have a problem with ~','We solved the hard math problem together.'),
(7,'introduce','''introduce''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: introduce
뜻: (동사) 소개하다
이렇게 써요: introduce A to B, Let me introduce ~','Let me introduce my little brother to you.'),
(8,'culture','''culture''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: culture
뜻: (명사) 문화
이렇게 써요: Korean culture, learn about other cultures','I want to learn about the culture of Japan.'),
(9,'difficult','''difficult''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: difficult
뜻: (형용사) 어려운, 힘든
이렇게 써요: It is difficult to ~, a difficult test','It is difficult to wake up early on cold mornings.'),
(10,'exercise','''exercise''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: exercise
뜻: (명사·동사) 운동(하다), 연습 문제
이렇게 써요: do exercise, exercise every day','My dad exercises in the park every morning.'),
(11,'decide','''decide''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: decide
뜻: (동사) 결정하다, 마음먹다
이렇게 써요: decide to + 동사','I decided to read one book every week.'),
(12,'travel','''travel''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: travel
뜻: (동사·명사) 여행하다, 여행
이렇게 써요: travel to + 장소, travel by train','Someday I will travel to Europe by train.'),
(13,'forget','''forget''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: forget
뜻: (동사) 잊다, 깜빡하다
이렇게 써요: forget to + 동사, Don''t forget ~','Don''t forget to bring your umbrella today.'),
(14,'homework','''homework''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: homework
뜻: (명사) 숙제
이렇게 써요: do my homework, finish homework','I finished my homework before dinner.'),
(15,'invite','''invite''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: invite
뜻: (동사) 초대하다
이렇게 써요: invite A to B','I invited my classmates to my birthday party.'),
(16,'festival','''festival''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: festival
뜻: (명사) 축제
이렇게 써요: a music festival, go to the festival','We saw fireworks at the summer festival.'),
(17,'congratulate','''congratulate''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: congratulate
뜻: (동사) 축하하다
이렇게 써요: congratulate A on B','I congratulated my sister on winning the race.'),
(18,'danger','''danger''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: danger
뜻: (명사) 위험 (dangerous: 위험한)
이렇게 써요: in danger, It is dangerous to ~','The little cat was in danger on the busy road.'),
(19,'delicious','''delicious''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: delicious
뜻: (형용사) 아주 맛있는
이렇게 써요: delicious food, taste delicious','My grandma makes delicious kimchi soup.'),
(20,'vegetable','''vegetable''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: vegetable
뜻: (명사) 채소
이렇게 써요: eat vegetables, fresh vegetables','I don''t like vegetables, but I eat carrots.'),
(21,'discuss','''discuss''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: discuss
뜻: (동사) 의논하다, 토론하다
이렇게 써요: discuss + 주제 (about 없이)','We discussed our class trip in the meeting.'),
(22,'idea','''idea''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: idea
뜻: (명사) 생각, 아이디어
이렇게 써요: a good idea, I have an idea','I have a great idea for our science project.'),
(23,'become','''become''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: become
뜻: (동사) ~이 되다
이렇게 써요: become + 명사/형용사','I want to become a doctor when I grow up.'),
(24,'energy','''energy''를 넣어 나만의 영어 문장을 하나 써 보세요. (주어와 동사가 있는 완전한 문장, 6단어 이상)','✏️ 오늘의 단어: energy
뜻: (명사) 에너지, 힘, 기운
이렇게 써요: full of energy, save energy','We should save energy by turning off the lights.')),
qs as (insert into questions(subject,unit_id,stage,qtype,skill,prompt,data,origin,review_status,seq,difficulty)
  select 'writing',(select id from u),'basic','sentence','영작',v.prompt,jsonb_build_object('text',v.text,'word',v.word),'claude','draft',v.seq,3 from v returning id,seq)
insert into question_keys(question_id,answer,explanation,auto_gradable)
select qs.id, jsonb_build_object('accept',jsonb_build_array('(예시) '||v.ex)),
 '채점 기준: ① 단어 뜻에 맞게 썼는지 ② 주어와 동사가 있는 완전한 문장인지 ③ 철자·대문자·마침표. 예시와 달라도 뜻이 맞으면 정답.', false
from qs join v on v.seq=qs.seq
returning question_id;
