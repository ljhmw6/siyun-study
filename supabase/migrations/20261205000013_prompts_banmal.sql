-- 아이 화면 질문을 친구 말투(반말)로 (12/5 지향 요청). 이미 MCP로 적용됨.
update reflection_prompts set text = v.t, options = coalesce(v.o::jsonb, options) from (values
('a_self','혼자 해결한 문제는 몇 개쯤이야?',null),
('a_helped','도움을 받아서 푼 문제가 있어?',null),
('a_vs','생각보다 쉬웠어, 어려웠어?','{"choices":["더 쉬웠어","비슷했어","더 어려웠어"]}'),
('a_next','다음엔 뭘 다르게 해 볼까?',null),
('a_conf','오늘 공부한 거, 얼마나 자신 있어?',null),
('b_know','오늘 배울 내용, 얼마나 알고 있어?','{"min":1,"max":5,"labels":["처음 봐","조금","반쯤","거의","다 알아"]}'),
('b_diff','오늘 공부는 얼마나 어려울 것 같아?',null),
('b_curious','오늘 새로 알고 싶은 건?',null),
('b_hard','어떤 부분이 어려울 것 같아?',null),
('b_goal','오늘 어디까지 해낼 수 있을 것 같아?',null),
('d_understand','지금 내용이 이해돼?',null),
('d_explain','다른 사람한테 설명할 수 있어?','{"choices":["아니","조금","응"]}'),
('d_stuck','어느 부분에서 막혔어?',null),
('d_help','어떤 도움이 필요해?','{"choices":["필요 없어","설명을 다시 보고 싶어","예시가 필요해","부모님께 물어볼래"]}'),
('d_recheck','다시 확인해야 할 내용은?',null),
('mood_now','지금 기분은 어때?',null),
('mood_energy','오늘 공부할 마음은 어때?','{"min":1,"max":5,"labels":["하기 싫어","조금 싫어","그냥 그래","해 볼 만해","하고 싶어"]}')
) as v(c,t,o) where code = v.c;
