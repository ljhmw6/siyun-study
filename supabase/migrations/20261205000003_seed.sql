-- 기본 데이터: 과목, 과목 설정, 생활 루틴, 경험치 규칙, AI 기능, 성찰 질문, 영어 활동, 보상
insert into subjects(code,name,seq,mode,in_stats) values
 ('math','수학',1,'paper',true),
 ('arith','기초연산',2,'drill',true),
 ('science','과학',3,'online',true),
 ('social','사회',4,'online',true),
 ('vocab','어휘',5,'online',true),
 ('english','영어',6,'check',false)
on conflict (code) do nothing;

-- 요일: 0=일 … 6=토
insert into subject_settings(subject,days,amount,minutes,config) values
 ('math','{1,2,3,4,5,6}','교재 4~6쪽',50,'{}'),
 ('arith','{1,2,3,4,5,6}','20문제',10,'{"level":1,"count":20}'),
 ('science','{1,3,5}','학습지 1차시',40,'{}'),
 ('social','{2,4,6}','1차시',40,'{}'),
 ('vocab','{1,2,3,4,5}','15문항',15,'{}')
on conflict (subject) do nothing;

insert into routines(name,scheduled_time,done_criteria,importance,seq) values
 ('기상','07:30','알람 듣고 10분 안에 일어나기',3,1),
 ('세면·양치(아침)','07:40','세수하고 양치 2분',2,2),
 ('아침 식사','07:50','자리에 앉아 끝까지 먹기',2,3),
 ('옷과 개인 물건 준비','08:10','옷 입고 가방·물병 챙기기',2,4),
 ('사용한 물건 정리','19:30','쓴 물건 제자리에',2,5),
 ('책상·주변 정리','20:30','책상 위 비우기',2,6),
 ('다음 날 준비','20:45','가방·준비물·옷 꺼내 두기',3,7),
 ('양치(저녁)','21:00','양치 2분',2,8),
 ('취침 준비·취침','21:30','불 끄고 눕기',3,9);

insert into english_activities(name,days,seq) values
 ('말해보카','{1,2,3,4,5,6,0}',1),
 ('영어 화상 수업','{2,4}',2);

-- 보상은 결과보다 과정(스스로 고치기, 복습 유지)에 무게. 성찰 작성 자체는 낮게
insert into xp_rules(code,label,xp,daily_cap) values
 ('routine_done','생활 루틴 완료',2,20),
 ('english_done','영어 활동 실행',3,6),
 ('study_done','학습 일정 완료',5,null),
 ('assignment_submit','과제 제출',3,null),
 ('correct_first','처음에 맞힌 문제',2,30),
 ('wrong_fixed','오답을 스스로 고침',8,null),
 ('review_kept','복습에서 다시 맞힘',5,null),
 ('arith_done','기초연산 완료',4,8),
 ('checkin','학습 전후 점검',1,4),
 ('reflection_weekly','주간 돌아보기',5,null),
 ('reflection_monthly','월간 돌아보기',10,null),
 ('parent_bonus','부모님 보너스',0,null)
on conflict (code) do nothing;

insert into ai_features(code,label,model,monthly_cap_usd,enabled,needs_approval) values
 ('photo_assist','수학 사진 채점 보조','claude-code',0,true,true),
 ('essay_assist','서술형 채점 보조','claude-code',0,true,true),
 ('similar_gen','유사 문제 만들기','claude-code',0,true,true),
 ('weekly_report','주간 보고서(마음 신호 포함)','claude-code',0,true,true)
on conflict (code) do nothing;

insert into rewards(name,cost,note) values
 ('주말 게임 30분',60,null),
 ('좋아하는 간식',40,null),
 ('원하는 책 한 권',150,null);

-- 성찰 질문 (지시서 7-1~7-5 + 마음 살피기)
insert into reflection_prompts(code,phase,text,kind,options,seq) values
 ('b_know','before','오늘 배울 내용을 얼마나 알고 있나요?','scale','{"min":1,"max":5,"labels":["처음 봐요","조금","반쯤","거의","다 알아요"]}',1),
 ('b_diff','before','오늘 공부는 얼마나 어려울 것 같나요?','scale','{"min":1,"max":5,"labels":["아주 쉬움","쉬움","보통","어려움","아주 어려움"]}',2),
 ('b_curious','before','오늘 새로 알고 싶은 것은?','text',null,3),
 ('b_hard','before','어떤 부분이 어려울 것 같나요?','text',null,4),
 ('b_goal','before','오늘 어디까지 해낼 수 있을 것 같나요?','choice','{"choices":["계획보다 조금","계획만큼","계획보다 더"]}',5),
 ('d_understand','during','지금 내용이 이해되나요?','scale','{"min":1,"max":5,"labels":["전혀","조금","반쯤","거의","완전히"]}',1),
 ('d_explain','during','다른 사람에게 설명할 수 있나요?','choice','{"choices":["아니요","조금","네"]}',2),
 ('d_stuck','during','어느 부분에서 막혔나요?','text',null,3),
 ('d_help','during','어떤 도움이 필요한가요?','choice','{"choices":["필요 없어요","설명을 다시 보고 싶어요","예시가 필요해요","부모님께 물어볼래요"]}',4),
 ('d_recheck','during','다시 확인해야 할 내용은?','text',null,5),
 ('a_new','after','오늘 새롭게 알게 된 것은?','text',null,1),
 ('a_good','after','잘 이해한 부분은?','text',null,2),
 ('a_unknown','after','아직 모르는 부분은?','text',null,3),
 ('a_self','after','혼자 해결한 문제는 몇 개쯤인가요?','choice','{"choices":["거의 없음","절반쯤","대부분","전부"]}',4),
 ('a_helped','after','도움을 받아 해결한 문제가 있나요?','text',null,5),
 ('a_vs','after','예상보다 쉬웠나요, 어려웠나요?','choice','{"choices":["더 쉬웠어요","비슷했어요","더 어려웠어요"]}',6),
 ('a_next','after','다음에는 무엇을 다르게 해 볼까요?','text',null,7),
 ('a_conf','after','오늘 공부한 내용, 얼마나 자신 있나요?','scale','{"min":1,"max":5,"labels":["전혀","조금","보통","꽤","아주"]}',8),
 ('w_best','weekly','이번 주 가장 잘한 점','text',null,1),
 ('w_hard','weekly','가장 어려웠던 점','text',null,2),
 ('w_solved','weekly','처음엔 어려웠지만 해결한 것','text',null,3),
 ('w_unsolved','weekly','아직 해결하지 못한 것','text',null,4),
 ('w_alone','weekly','혼자 해낸 것','text',null,5),
 ('w_improve','weekly','다음 주에 개선할 점','text',null,6),
 ('m_new','monthly','이번 달 새롭게 알게 된 것','text',null,1),
 ('m_explain','monthly','자신 있게 설명할 수 있는 내용','text',null,2),
 ('m_hard','monthly','어려웠던 내용','text',null,3),
 ('m_change','monthly','처음과 비교해 달라진 점','text',null,4),
 ('m_proud','monthly','스스로 잘했다고 생각하는 행동','text',null,5),
 ('m_improve','monthly','다음 달 개선할 점','text',null,6),
 ('mood_now','mood','지금 기분은 어때요?','scale','{"min":1,"max":5,"labels":["😢","🙁","😐","🙂","😄"]}',1),
 ('mood_energy','mood','몸과 마음의 힘은 얼마나 남았나요?','scale','{"min":1,"max":5,"labels":["바닥","조금","보통","넉넉","가득"]}',2)
on conflict (code) do nothing;
