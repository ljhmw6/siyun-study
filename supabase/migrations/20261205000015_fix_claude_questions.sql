-- Claude 작성 문제 사실 검토 후 고친 부분 (정답 번호는 모두 맞았음)
update questions set prompt = '컵을 거꾸로 뒤집어 물속에 똑바로 밀어 넣으면 컵 안에 물이 거의 들어가지 않는 까닭은?' where origin='claude' and prompt like '컵을 거꾸로 똑바로 물속에%';
update question_keys set explanation = '생물마다 세계 공통으로 붙인 이름이에요. 예: 사람의 학명은 Homo sapiens(호모 사피엔스)예요.' where question_id in (select id from questions where origin='claude' and prompt like '%세계 공통의 생물 이름은?%');
update questions set choices = '["식물계","동물계","균계","원핵생물계"]'::jsonb where origin='claude' and prompt = '버섯과 곰팡이가 속하는 무리는?';
update questions set choices = '["원생생물계","균계","식물계","동물계"]'::jsonb where origin='claude' and prompt like '짚신벌레, 아메바%';
update question_keys set explanation = '짚신벌레·아메바·해캄처럼 구조가 단순하고 동물·식물·균 어디에도 넣기 어려운 생물은 원생생물계예요.' where question_id in (select id from questions where origin='claude' and prompt like '짚신벌레, 아메바%');
update question_keys set explanation = '생물의 종류와 수가 균형을 이루면 생태계 평형이에요. 한 종이 줄거나 늘어도 시간이 지나면 다시 균형을 찾아가요.' where question_id in (select id from questions where origin='claude' and prompt like '생태계에서 생물의 종류와 수가 균형%');
update questions set prompt = '실험 결과를 (    )해 보니 햇빛을 받은 쪽 물의 온도가 더 높았다.' where origin='claude' and prompt like '실험 결과를 (    )해 보니 따뜻한 물이%';
