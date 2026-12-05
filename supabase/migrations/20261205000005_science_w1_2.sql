-- KJSO 1~6 개념 확인 문제 (Claude 작성 초안)
with src(code, seq, stage, qtype, prompt, choices, data, answer, explanation, rubric, auto) as (values
('KJSO-01',1,'concept_check','mc','물체에 해당하는 것은?','["철", "컵", "공기", "유리"]'::jsonb,null,'{"correct": 1}'::jsonb,'컵은 모양과 쓰임이 있는 물체예요. 철·유리는 물체를 만드는 재료(물질)예요.',null,true),
('KJSO-01',2,'concept_check','mc','물질에 해당하는 것은?','["책상", "스마트폰", "걸레", "플라스틱"]'::jsonb,null,'{"correct": 3}'::jsonb,'플라스틱은 여러 물체를 만드는 재료예요.',null,true),
('KJSO-01',3,'concept_check','short','한 가지 성분으로만 이루어진 물질을 무엇이라고 할까요?',null,null,'{"accept": ["순물질"]}'::jsonb,'물, 설탕, 구리처럼 한 가지 성분만 있는 물질이 순물질이에요.',null,true),
('KJSO-01',4,'concept_check','mc','혼합물에 해당하는 것은?','["물", "설탕", "구리", "소금물"]'::jsonb,null,'{"correct": 3}'::jsonb,'소금물은 소금과 물이 섞인 혼합물이에요.',null,true),
('KJSO-01',5,'concept_check','mc','물질의 고유한 성질이 아닌 것은?','["색깔", "끓는점", "질량", "자성"]'::jsonb,null,'{"correct": 2}'::jsonb,'질량(무게)은 양에 따라 달라지므로 고유한 성질이 아니에요.',null,true),
('KJSO-01',6,'concept_check','short','철과 알루미늄을 ''자석에 붙는가''로 구분할 때 이용하는 성질은?',null,null,'{"accept": ["자성"]}'::jsonb,'자석에 붙는 성질을 자성이라고 해요.',null,true),
('KJSO-01',7,'concept_check','mc','의자를 플라스틱으로 만들 때의 좋은 점은?','["가볍고 물에 젖지 않는다", "매우 무겁고 튼튼하다", "열을 잘 전달한다", "자석에 붙는다"]'::jsonb,null,'{"correct": 0}'::jsonb,'플라스틱은 가볍고 물에 젖지 않아요.',null,true),
('KJSO-01',8,'descriptive','essay','컵을 유리로 만드는 까닭을 유리의 성질 두 가지를 들어 설명해 보세요.',null,null,null,'투명해서 안이 보이고, 단단해서 물이 새지 않고 씻어서 다시 쓸 수 있어요.','유리의 성질 2가지(투명함, 단단함·물이 새지 않음·열에 잘 변하지 않음 중)와 컵의 쓰임을 연결하면 정답',false),
('KJSO-02',1,'concept_check','mc','고체가 아닌 것은?','["얼음", "책", "공기", "나무"]'::jsonb,null,'{"correct": 2}'::jsonb,'공기는 기체예요.',null,true),
('KJSO-02',2,'concept_check','classify','물질의 상태에 맞게 나누어 보세요.','["돌", "우유", "산소", "연필", "식용유", "수증기"]'::jsonb,'{"categories": ["고체", "액체", "기체"]}'::jsonb,'{"map": {"돌": "고체", "우유": "액체", "산소": "기체", "연필": "고체", "식용유": "액체", "수증기": "기체"}}'::jsonb,'수증기는 물이 기체가 된 것이에요.',null,true),
('KJSO-02',3,'concept_check','mc','담는 그릇이 바뀌어도 모양과 부피가 변하지 않는 상태는?','["고체", "액체", "기체"]'::jsonb,null,'{"correct": 0}'::jsonb,'고체는 입자가 단단히 붙어 있어 모양과 부피가 일정해요.',null,true),
('KJSO-02',4,'concept_check','mc','모양은 그릇에 따라 변하지만 부피는 일정한 상태는?','["고체", "액체", "기체"]'::jsonb,null,'{"correct": 1}'::jsonb,'액체는 흐르지만 부피는 그대로예요.',null,true),
('KJSO-02',5,'concept_check','mc','입자 사이가 가장 멀고 가장 자유롭게 움직이는 상태는?','["고체", "액체", "기체"]'::jsonb,null,'{"correct": 2}'::jsonb,'기체 입자는 멀리 떨어져 자유롭게 움직여요.',null,true),
('KJSO-02',6,'concept_check','mc','컵을 거꾸로 똑바로 물속에 밀어 넣으면 컵 안에 물이 거의 들어가지 않는 까닭은?','["컵 안의 공기가 공간을 차지하고 있어서", "물이 차가워서", "컵이 무거워서", "공기가 물에 녹아서"]'::jsonb,null,'{"correct": 0}'::jsonb,'공기도 공간을 차지해요.',null,true),
('KJSO-02',7,'concept_check','mc','공기가 있다는 것을 알 수 있는 경우가 아닌 것은?','["부채질하면 바람이 느껴진다", "풍선을 불면 부푼다", "물속에서 주사기를 누르면 거품이 나온다", "얼음이 녹아 물이 된다"]'::jsonb,null,'{"correct": 3}'::jsonb,'얼음이 녹는 것은 상태 변화예요.',null,true),
('KJSO-02',8,'descriptive','essay','액체가 흐를 수 있는 까닭을 입자의 움직임으로 설명해 보세요.',null,null,null,'액체 입자는 고체보다 멀리 떨어져 있어 자리를 바꾸며 움직일 수 있어요.','입자 사이가 고체보다 멀고, 입자가 자리를 바꾸며 움직인다는 내용이 있으면 정답',false),
('KJSO-03',1,'concept_check','mc','힘에 대한 설명으로 옳지 않은 것은?','["힘은 물체의 모양을 바꿀 수 있다", "힘은 물체의 빠르기나 방향을 바꿀 수 있다", "힘의 단위는 N(뉴턴)이다", "힘은 눈에 보이는 물질이다"]'::jsonb,null,'{"correct": 3}'::jsonb,'힘은 물질이 아니라 밀거나 당기는 작용이에요.',null,true),
('KJSO-03',2,'concept_check','short','한 물체에 같은 크기의 힘이 반대 방향으로 작용해 움직이지 않을 때, 힘이 (    )을/를 이루었다고 해요.',null,null,'{"accept": ["평형", "힘의평형"]}'::jsonb,'줄다리기에서 양쪽 힘이 같으면 줄이 움직이지 않아요.',null,true),
('KJSO-03',3,'concept_check','short','지구가 물체를 지구 중심 쪽으로 잡아당기는 힘은?',null,null,'{"accept": ["중력"]}'::jsonb,'물체의 무게는 중력의 크기예요.',null,true),
('KJSO-03',4,'concept_check','mc','용수철을 당겼다 놓으면 원래 모양으로 돌아가려는 힘은?','["마찰력", "탄성력", "중력", "자기력"]'::jsonb,null,'{"correct": 1}'::jsonb,'늘어나거나 눌린 물체가 되돌아가려는 힘이 탄성력이에요.',null,true),
('KJSO-03',5,'concept_check','mc','무게가 다른 두 사람이 시소의 수평을 맞추려면?','["무거운 사람이 받침점에서 더 멀리 앉는다", "무거운 사람이 받침점에 더 가까이 앉는다", "둘이 같은 거리에 앉는다", "가벼운 사람이 받침점에 더 가까이 앉는다"]'::jsonb,null,'{"correct": 1}'::jsonb,'무거운 쪽이 받침점에 가까워야 균형이 맞아요.',null,true),
('KJSO-03',6,'concept_check','mc','지레로 무거운 물체를 더 작은 힘으로 들어 올리려면?','["힘점을 받침점에서 멀리 한다", "힘점을 받침점 가까이 한다", "작용점을 받침점에서 멀리 한다", "받침점을 없앤다"]'::jsonb,null,'{"correct": 0}'::jsonb,'힘점이 받침점에서 멀수록 작은 힘으로 들 수 있어요.',null,true),
('KJSO-03',7,'concept_check','mc','빗면으로 물체를 올릴 때의 설명으로 옳은 것은?','["곧장 들어 올릴 때보다 작은 힘이 든다", "곧장 들어 올릴 때보다 큰 힘이 든다", "움직이는 거리가 짧아진다", "물체의 무게가 줄어든다"]'::jsonb,null,'{"correct": 0}'::jsonb,'힘은 작게 들지만 움직이는 거리는 길어져요.',null,true),
('KJSO-03',8,'descriptive','essay','가위나 병따개처럼 지레를 이용하는 도구를 하나 골라 받침점·힘점·작용점이 어디인지 설명해 보세요.',null,null,null,'가위: 받침점은 나사, 힘점은 손잡이, 작용점은 자르는 날 부분이에요.','도구 하나를 골라 세 점의 위치를 맞게 쓰면 정답',false),
('KJSO-04',1,'concept_check','mc','소리가 나는 물체의 공통점은?','["떨린다", "뜨겁다", "빛이 난다", "무겁다"]'::jsonb,null,'{"correct": 0}'::jsonb,'소리는 물체의 떨림(진동)으로 생겨요.',null,true),
('KJSO-04',2,'concept_check','short','사람의 목소리는 목 안의 무엇이 떨려서 나나요?',null,null,'{"accept": ["성대"]}'::jsonb,'성대가 떨려 목소리가 나요.',null,true),
('KJSO-04',3,'concept_check','mc','북을 더 세게 치면 달라지는 것은?','["소리의 세기", "소리의 높낮이", "소리가 전달되는 빠르기", "북의 색깔"]'::jsonb,null,'{"correct": 0}'::jsonb,'세게 치면 크게 떨려 큰 소리가 나요.',null,true),
('KJSO-04',4,'concept_check','mc','실로폰에서 짧은 음판을 치면 어떤 소리가 나나요?','["긴 음판보다 높은 소리", "긴 음판보다 낮은 소리", "소리가 나지 않는다", "긴 음판과 같은 소리"]'::jsonb,null,'{"correct": 0}'::jsonb,'짧은 음판은 빨리 떨려 높은 소리가 나요.',null,true),
('KJSO-04',5,'concept_check','mc','소리가 전달되지 않는 곳은?','["물속", "공기 중", "철로", "공기가 없는 우주 공간"]'::jsonb,null,'{"correct": 3}'::jsonb,'소리는 물질이 있어야 전달돼요.',null,true),
('KJSO-04',6,'concept_check','mc','수중 발레 선수가 물속에서 음악을 들을 수 있는 까닭은?','["소리가 물을 통해 전달되기 때문", "물이 소리를 막기 때문", "소리가 빛으로 바뀌기 때문", "귀마개를 했기 때문"]'::jsonb,null,'{"correct": 0}'::jsonb,'소리는 액체를 통해서도 전달돼요.',null,true),
('KJSO-04',7,'concept_check','mc','소음을 줄이는 방법이 아닌 것은?','["도로 옆에 방음벽을 세운다", "도로 옆에 나무를 심는다", "스피커 소리를 더 키운다", "창문을 이중창으로 바꾼다"]'::jsonb,null,'{"correct": 2}'::jsonb,'소리를 키우면 소음이 커져요.',null,true),
('KJSO-04',8,'descriptive','essay','실 전화기에서 실을 팽팽하게 해야 소리가 잘 들리는 까닭을 써 보세요.',null,null,null,'실이 팽팽해야 떨림이 실을 따라 상대방 컵까지 잘 전달돼요.','실의 떨림(진동)이 전달된다는 내용이 있으면 정답',false),
('KJSO-05',1,'concept_check','mc','생물을 분류하는 기준으로 가장 알맞은 것은?','["예쁜가, 예쁘지 않은가", "다리가 있는가, 없는가", "내가 좋아하는가, 싫어하는가", "귀여운가, 무서운가"]'::jsonb,null,'{"correct": 1}'::jsonb,'누가 보아도 같은 결과가 나오는 기준이어야 해요.',null,true),
('KJSO-05',2,'concept_check','short','생물학자들이 나라마다 다른 이름 대신 쓰는 세계 공통의 생물 이름은?',null,null,'{"accept": ["학명"]}'::jsonb,'개의 학명은 Canis familiaris예요.',null,true),
('KJSO-05',3,'concept_check','mc','세균에 대한 설명으로 옳은 것은?','["맨눈으로 쉽게 보인다", "아주 작아 현미경으로 보아야 한다", "모두 사람에게 해롭다", "모두 광합성을 한다"]'::jsonb,null,'{"correct": 1}'::jsonb,'세균은 매우 작고, 이로운 세균도 많아요.',null,true),
('KJSO-05',4,'concept_check','mc','버섯과 곰팡이가 속하는 무리는?','["식물계", "동물계", "균계", "세균계"]'::jsonb,null,'{"correct": 2}'::jsonb,'버섯과 곰팡이는 균계예요.',null,true),
('KJSO-05',5,'concept_check','mc','식물계 생물의 특징으로 알맞은 것은?','["광합성으로 스스로 양분을 만든다", "다른 생물을 먹어 양분을 얻는다", "하나의 세포로만 되어 있다", "움직여서 먹이를 찾는다"]'::jsonb,null,'{"correct": 0}'::jsonb,'식물은 햇빛으로 양분을 만들어요.',null,true),
('KJSO-05',6,'concept_check','mc','짚신벌레, 아메바 같은 생물이 속하는 무리는?','["원생동물계", "균계", "식물계", "동물계"]'::jsonb,null,'{"correct": 0}'::jsonb,'작고 단순한 원생생물 무리예요.',null,true),
('KJSO-05',7,'concept_check','classify','생물을 알맞은 무리로 나누어 보세요.','["고양이", "소나무", "표고버섯", "개구리", "고사리", "푸른곰팡이"]'::jsonb,'{"categories": ["동물계", "식물계", "균계"]}'::jsonb,'{"map": {"고양이": "동물계", "소나무": "식물계", "표고버섯": "균계", "개구리": "동물계", "고사리": "식물계", "푸른곰팡이": "균계"}}'::jsonb,'고사리는 포자로 번식하지만 식물이에요.',null,true),
('KJSO-05',8,'descriptive','essay','생물을 분류할 때 ''예쁘다''를 기준으로 하면 안 되는 까닭을 써 보세요.',null,null,null,'사람마다 생각이 달라 분류 결과가 달라지기 때문이에요.','사람마다 판단이 달라진다(객관적이지 않다)는 내용이면 정답',false),
('KJSO-06',1,'concept_check','short','어떤 장소에서 생물과 주변 환경이 서로 영향을 주고받는 것을 무엇이라고 할까요?',null,null,'{"accept": ["생태계"]}'::jsonb,'연못, 숲, 바다가 모두 생태계예요.',null,true),
('KJSO-06',2,'concept_check','mc','비생물 요소가 아닌 것은?','["햇빛", "물", "공기", "토끼"]'::jsonb,null,'{"correct": 3}'::jsonb,'토끼는 생물 요소예요.',null,true),
('KJSO-06',3,'concept_check','classify','생물을 역할에 따라 나누어 보세요.','["벼", "메뚜기", "곰팡이", "개구리", "세균", "소나무"]'::jsonb,'{"categories": ["생산자", "소비자", "분해자"]}'::jsonb,'{"map": {"벼": "생산자", "메뚜기": "소비자", "곰팡이": "분해자", "개구리": "소비자", "세균": "분해자", "소나무": "생산자"}}'::jsonb,'스스로 양분을 만들면 생산자, 먹어서 얻으면 소비자, 죽은 것을 분해하면 분해자예요.',null,true),
('KJSO-06',4,'concept_check','mc','먹이 사슬 ''벼 → 메뚜기 → 개구리 → 뱀''에서 메뚜기가 갑자기 사라지면 곧바로 어떻게 될까요?','["개구리 수가 줄어든다", "개구리 수가 늘어난다", "벼의 수가 줄어든다", "뱀의 수가 늘어난다"]'::jsonb,null,'{"correct": 0}'::jsonb,'먹이가 줄어 개구리가 줄고, 벼는 오히려 늘어요.',null,true),
('KJSO-06',5,'concept_check','short','생태계에서 생물의 종류와 수가 균형을 이루어 안정된 상태를 무엇이라고 할까요?',null,null,'{"accept": ["생태계평형", "평형"]}'::jsonb,'',null,true),
('KJSO-06',6,'concept_check','mc','생태계 평형을 깨뜨리는 원인으로 가장 거리가 먼 것은?','["무분별한 개발", "환경 오염", "외래종의 유입", "계절에 따라 꽃이 피는 것"]'::jsonb,null,'{"correct": 3}'::jsonb,'꽃이 피는 것은 자연스러운 변화예요.',null,true),
('KJSO-06',7,'concept_check','mc','환경 오염을 줄이는 방법이 아닌 것은?','["일회용품 덜 쓰기", "대중교통 이용하기", "음식물 쓰레기 줄이기", "세제를 많이 쓰기"]'::jsonb,null,'{"correct": 3}'::jsonb,'세제를 많이 쓰면 물이 오염돼요.',null,true),
('KJSO-06',8,'descriptive','essay','분해자가 없다면 생태계에 어떤 일이 생길지 써 보세요.',null,null,null,'죽은 생물과 배설물이 쌓이고, 양분이 흙으로 돌아가지 않아 식물이 잘 자라지 못해요.','죽은 생물이 쌓인다, 양분이 순환되지 않는다 중 하나 이상이면 정답',false)
), ins as (
  insert into questions(subject, unit_id, stage, qtype, skill, prompt, choices, data, origin, review_status, core, seq)
  select 'science', u.id, s.stage, s.qtype, '개념 확인', s.prompt, s.choices, s.data, 'claude', 'draft', true, s.seq
  from src s join units u on u.code = s.code
  returning id, unit_id, seq
)
insert into question_keys(question_id, answer, explanation, rubric, auto_gradable)
select i.id, s.answer, s.explanation, s.rubric, s.auto from ins i join units u on u.id = i.unit_id join src s on s.code = u.code and s.seq = i.seq;
update subject_settings set amount='학습지 1개 · 8문제', config = config || '{"per_day":8}' where subject='science';
