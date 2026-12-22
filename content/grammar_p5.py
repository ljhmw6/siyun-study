# 영어 문법 26~33번 학습 콘텐츠 초안(5부 일반동사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_5부_일반동사_설명과_파트별문제.docx (지향 제공)
# 보완: -s/-es/-ies 규칙 표(8번 복수형 규칙과 연결), does가 -s를 가져가는 그림 설명, do 두 얼굴, be동사·일반동사 비교 표.
# 만화: 26~33번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p5
from grammar_lib import *

SRC5 = "5부 일반동사(설명과 파트별문제).docx"
LESSONS = []

# ---------------------------------------------------------------- 26
LESSONS.append(dict(
 n=26, part=5, part_title="일반동사", title="일반동사의 개념", src=f"{SRC5} · 26. 일반동사의 개념, 세부 내용 확인 문제",
 objectives=["일반동사는 be동사(am, are, is)가 아닌 동사로 동작·감정·생각·소유를 나타낸다는 걸 알아", "눈에 안 보이는 like, know, have, want도 일반동사라는 걸 알아", "문장에서 일반동사를 찾고 be동사와 구별할 수 있어"],
 cartoon=CART(26),
 cartoon_note="run, eat, read처럼 **움직임**뿐 아니라 like(좋아하다), know(알다), have(가지다)처럼 **마음·생각·가진 것**을 나타내는 말도 일반동사야.\nam, are, is만 빼면 대부분이 일반동사!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("4부에서는 am, are, is(be동사)를 배웠어. 오늘부터는 **그 밖의 모든 동사**, 즉 **일반동사**를 배울 거야. 영어 문장에서 가장 많이 쓰는 동사들이야."),
  ]),
  sec("core", "핵심 개념: 일반동사가 나타내는 것", [
   table(["무엇을 나타낼까?", "일반동사", "예문"], [["동작", "play, eat, run, read, go, swim", "I **play** games. 나는 게임을 한다."], ["감정·좋고 싫음", "like, love, hate", "She **likes** cats. 그녀는 고양이를 좋아한다."], ["생각·앎", "know, understand, think", "I **know** the answer. 나는 답을 안다."], ["가짐·바람", "have, want, need", "They **have** a dog. 그들은 개를 키운다."]]),
   rule("am, are, is가 아니면 일반동사!"),
  ]),
  sec("structure", "일반동사 뒤에 오는 말", [
   pat([("Mina", "주어"), ("reads", "일반동사"), ("a book", "목적어(무엇을)")], ko="미나는 책을 읽는다.", title="목적어가 오는 동사"),
   pat([("The baby", "주어"), ("sleeps", "일반동사")], ko="아기가 잔다.", title="목적어 없이도 끝나는 동사"),
   card("be동사와 함께 쓰지 않아", "한 문장의 동사 자리에 be동사와 일반동사를 같이 넣지 않아.\nI am like music. (X) → I **like** music. (O)\nI am happy. (O) — happy는 동사가 아니라 형용사라서 be동사가 필요해.", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I watch TV.", "나는 TV를 본다.", "watch = 보다(동작)"),
   ex("We want a new book.", "우리는 새 책을 원한다.", "want = 원하다(바람)"),
   ex("Tom eats an apple.", "톰은 사과를 먹는다.", "eats = 동사, an apple = 목적어", level="apply", parts=[("Tom", "주어"), ("eats", "일반동사"), ("an apple", "목적어")]),
   ex("He is kind. / He likes music.", "그는 친절하다. / 그는 음악을 좋아한다.", "is = be동사, likes = 일반동사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I am know the answer.", "I know the answer.", "know가 동사라서 am이 필요 없어."),
   cmp("일반동사는 몸을 움직이는 말뿐이다.", "like, know, have처럼 마음·생각·가짐도 일반동사.", "눈에 안 보여도 일반동사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["일반동사 = be동사가 아닌 동사", "동작(play), 감정(like), 생각(know), 가짐·바람(have, want)", "뒤에 목적어가 오기도 하고(read a book), 안 오기도 해(sleep)", "be동사와 일반동사를 한 동사 자리에 같이 쓰지 않아"]),
   motto("am, are, is 말고는 모두 일반동사!"),
  ]),
 ],
 questions=[
  short("basic", "문장에서 일반동사를 찾아 써 봐.  I watch TV.", ["watch"],
     "watch(보다)가 동작을 나타내는 일반동사야.", "일반동사 찾기"),
  classify("basic", "be동사와 일반동사로 나눠 봐.", ["is", "run", "are", "like", "am", "have"],
     {"is": "be동사", "are": "be동사", "am": "be동사", "run": "일반동사", "like": "일반동사", "have": "일반동사"}, ["be동사", "일반동사"],
     "am, are, is는 be동사, 나머지는 일반동사.", "be동사·일반동사 구분"),
  match("basic", "일반동사와 나타내는 것을 이어 봐.", ["swim", "love", "know", "need"],
     {"swim": "동작", "love": "감정", "know": "생각·앎", "need": "가짐·바람"}, ["동작", "감정", "생각·앎", "가짐·바람"],
     "swim 동작, love 감정, know 생각, need 필요(바람).", "일반동사의 뜻 갈래"),
  ox("apply", "know(알다)는 몸을 움직이지 않으니까 일반동사가 아니다.", False,
     "생각·앎을 나타내는 know도 일반동사야. be동사(am, are, is)만 아니면 일반동사.", "눈에 안 보이는 일반동사"),
  classify("apply", "\"Tom eats an apple.\"의 각 부분이 무엇인지 나눠 봐.", ["Tom", "eats", "an apple"],
     {"Tom": "주어", "eats": "동사", "an apple": "목적어"}, ["주어", "동사", "목적어"],
     "누가(Tom) 먹는다(eats) 무엇을(an apple).", "동사와 목적어"),
  err("apply", "다음 중 **틀린** 문장은?", ["I like music.", "I am like music.", "I am happy.", "She reads books."], 1,
     "like가 동사라서 am이 필요 없어. I like music.", "be동사 + 일반동사 ✕"),
  short("think", "'**나는 답을 안다.**'를 영어로 써 봐. (know, answer를 써)", ["I know the answer."],
     "I + know + the answer.", "일반동사 문장 만들기", tiles=["I", "know", "the", "answer."]),
  mc("think", "빈칸에 들어갈 말이 **나머지와 다른 종류**인 것은?", ["We ___ happy. (are)", "We ___ pizza. (like)", "We ___ a cat. (have)", "We ___ soccer. (play)"], 0,
     "are는 be동사, 나머지 like, have, play는 일반동사야.", "동사 종류 구분"),
  err("think", "서윤이의 설명에서 **틀린** 것은?\n\"① like는 감정을 나타내는 일반동사야. ② have는 가진 것을 나타내는 일반동사야. ③ 일반동사 뒤에는 꼭 목적어가 와야 해.\"", ["①", "②", "③", "틀린 것 없음"], 2,
     "The baby sleeps.처럼 목적어 없이 끝나는 일반동사도 있어.", "목적어가 없는 일반동사"),
 ],
 writing=[
  wr("enjoy", "동사", "즐기다", "enjoy music, enjoy the game", "'enjoy'를 넣어 내가 즐기는 것을 문장으로 써 봐. (4단어 이상)",
     "I enjoy ___ on weekends. 처럼!", "I enjoy reading comics on weekends.", "26. 일반동사(감정) + 목적어"),
  wr("need", "동사", "필요로 하다", "need help, need a pencil", "'need'를 넣어 지금 나에게 **필요한 것**을 써 봐. (4단어 이상)",
     "I need a new ___ for ___. 처럼!", "I need a new eraser for school.", "26. 일반동사(필요) + 목적어"),
 ],
))

# ---------------------------------------------------------------- 27
LESSONS.append(dict(
 n=27, part=5, part_title="일반동사", title="일반동사의 현재형", src=f"{SRC5} · 27. 일반동사의 현재형, 세부 내용 확인 문제",
 objectives=["현재형이 습관·반복, 늘 그런 사실, 지금의 좋고 싫음을 나타낸다는 걸 알아", "I, you, we, they, 복수 주어 뒤에는 동사원형을 쓸 수 있어", "every day, always, usually 같은 말이 습관을 알려 준다는 걸 알아"],
 cartoon=CART(27),
 cartoon_note="\"나는 **매일** 우유를 마셔.\" 이렇게 **늘 하는 일**을 말할 때 현재형을 써.\nI **drink** milk every morning. / Birds **fly**. (새는 날아 — 늘 그런 사실)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("'현재'라고 하면 '바로 지금'이 떠오르지? 그런데 영어의 현재형은 **늘, 매일, 원래** 그런 일을 말할 때 더 많이 써. '지금 하고 있는 중'은 35번 현재진행형에서 배워."),
  ]),
  sec("core", "핵심 개념: 현재형이 나타내는 것", [
   table(["쓰임", "예문", "뜻"], [["① 습관·반복", "I play games after school.", "나는 방과 후에 게임을 한다."], ["② 늘 그런 사실", "Birds fly. / Water boils at 100°C.", "새는 난다. / 물은 100도에서 끓는다."], ["③ 지금의 상태·좋고 싫음", "I like pizza.", "나는 피자를 좋아한다."]]),
   rule("현재형 = 늘·매일·원래 그런 일!"),
  ]),
  sec("structure", "현재형의 기본 모양", [
   table(["주어", "동사 모양", "예"], [["I / you / we / they", "동사원형", "I **read** every day. / They **play** soccer."], ["복수명사 (my friends)", "동사원형", "My friends **like** music."], ["he / she / it / 단수명사", "동사 + s (다음 시간!)", "My brother **plays** soccer."]], note="동사원형 = 아무것도 붙지 않은 기본 모양(play, read, go)."),
   card("습관을 알려 주는 말", "every day(매일), every morning(매일 아침), every Sunday(일요일마다), always(항상), usually(보통), often(자주), sometimes(가끔)\n→ 이런 말이 있으면 현재형일 가능성이 커!", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I drink milk every morning.", "나는 매일 아침 우유를 마신다.", "every morning → 습관"),
   ex("We study English every day.", "우리는 매일 영어를 공부한다.", "We + 동사원형 study"),
   ex("The sun rises in the east.", "해는 동쪽에서 뜬다.", "늘 그런 사실(the sun은 단수라 rises)", level="apply"),
   ex("They usually walk to school.", "그들은 보통 걸어서 학교에 간다.", "usually → 습관", level="apply"),
  ]),
  sec("compare", "헷갈리는 것", [
   cmp("현재형 = 지금 이 순간 하는 중", "현재형 = 평소에·늘 하는 일", "'지금 ~하는 중'은 현재진행형(35번)."),
   cmp("They reads books.", "They read books.", "They 뒤에는 동사원형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["현재형: 습관·반복 / 늘 그런 사실 / 지금의 상태·좋고 싫음", "I, you, we, they, 복수 주어 + 동사원형", "every day, always, usually는 습관의 신호", "he, she, it은 -s (28·29번)"]),
   motto("매일 하는 일은 현재형!"),
  ]),
 ],
 questions=[
  mc("basic", "**습관**을 나타내는 문장은?", ["I play tennis every Sunday.", "I played tennis yesterday.", "I will play tennis tomorrow."], 0,
     "every Sunday(일요일마다) → 반복되는 습관이라 현재형 play.", "현재형 = 습관"),
  mc("basic", "빈칸에 알맞은 말은?  They ______ books.", ["read", "reads"], 0,
     "They(복수) 뒤에는 동사원형 read.", "복수 주어 + 동사원형"),
  classify("basic", "현재형 문장이 무엇을 나타내는지 나눠 봐.", ["I brush my teeth every night.", "Water boils at 100°C.", "We go to the library on Saturdays.", "The Earth goes around the sun."],
     {"I brush my teeth every night.": "습관", "We go to the library on Saturdays.": "습관", "Water boils at 100°C.": "늘 그런 사실", "The Earth goes around the sun.": "늘 그런 사실"},
     ["습관", "늘 그런 사실"],
     "every night, on Saturdays는 반복(습관). 물이 끓는 온도, 지구가 도는 것은 늘 그런 사실.", "현재형의 쓰임 분류"),
  short("apply", "'**나는 매일 아침 우유를 마신다.**'를 영어로 써 봐.", ["I drink milk every morning."],
     "I + drink(동사원형) + milk + every morning.", "현재형 문장 만들기", tiles=["I", "drink", "milk", "every", "morning."]),
  ox("apply", "영어의 현재형은 '바로 지금 하고 있는 중'이라는 뜻으로만 쓴다.", False,
     "현재형은 주로 습관·늘 그런 사실을 말해. '지금 하는 중'은 현재진행형이야.", "현재형의 뜻"),
  err("apply", "다음 중 **틀린** 문장은?", ["We study English every day.", "You like music.", "My friends plays soccer.", "I go to bed at ten."], 2,
     "My friends는 복수라서 동사원형 play. My friends play soccer.", "복수 주어 + 동사원형"),
  match("think", "습관을 나타내는 말과 뜻을 이어 봐.", ["always", "usually", "sometimes", "every day"],
     {"always": "항상", "usually": "보통", "sometimes": "가끔", "every day": "매일"}, ["항상", "보통", "가끔", "매일"],
     "always 항상, usually 보통, sometimes 가끔, every day 매일.", "습관 신호어"),
  mc("think", "\"Water boils at 100°C.\"의 현재형이 나타내는 것은?", ["어제 일어난 일", "늘 그런 사실", "내일 할 계획", "지금 하는 중인 일"], 1,
     "물이 100도에서 끓는 건 언제나 그런 사실이라 현재형.", "사실의 현재형"),
  short("think", "빈칸에 알맞은 동사를 써 봐. (walk)  We usually ______ to school.", ["walk"],
     "We 뒤에는 동사원형 walk. usually는 습관의 신호.", "현재형 + 빈도"),
 ],
 writing=[
  wr("usually", "부사", "보통, 대개", "I usually ~, usually at seven", "'usually'를 넣어 내가 **보통 하는 일**을 써 봐. (5단어 이상)",
     "I usually ___ after school. 처럼! I 뒤에는 동사원형.", "I usually play badminton after school.", "27. 현재형 = 습관"),
  wr("breakfast", "명사", "아침 식사", "eat breakfast, for breakfast", "'breakfast'를 넣어 **매일 아침** 하는 일을 써 봐. (5단어 이상)",
     "I eat ___ for breakfast every day. 처럼!", "I eat rice and soup for breakfast.", "27. 현재형 = 매일 하는 일"),
 ],
))

# ---------------------------------------------------------------- 28
LESSONS.append(dict(
 n=28, part=5, part_title="일반동사", title="주어에 따른 동사 변화", src=f"{SRC5} · 28. 주어에 따른 동사 변화, 세부 내용 확인 문제",
 objectives=["주어를 먼저 찾고, 그 주어에 맞는 동사 모양을 고를 수 있어", "he, she, it과 한 사람·한 개(Tom, my mom, the dog) 뒤에는 동사에 -s를 붙인다는 걸 알아", "you는 한 명이어도, A and B는 둘이라서 동사원형을 쓴다는 걸 알아"],
 cartoon=CART(28),
 cartoon_note="I **play**. / You **play**. / He **plays**. / They **play**.\n주어가 **he, she, it(나·너가 아닌 하나)**일 때만 동사에 **-s** 꼬리가 붙어!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사는 주어에 따라 am, are, is로 바뀌었지? 일반동사도 주어에 따라 모양이 조금 바뀌어. 그래서 **주어부터 찾는 습관**이 중요해."),
  ]),
  sec("core", "핵심 개념: 동사원형 vs 동사 + s", [
   table(["주어", "동사", "예문"], [["I / you / we / they", "동사원형", "I **play** soccer. / You **like** music."], ["복수명사 / A and B", "동사원형", "The dogs **run** fast. / Tom and Jane **play** soccer."], ["he / she / it", "동사 + s", "He **plays** soccer."], ["한 사람·한 개 (Tom, my mother, the dog, this computer)", "동사 + s", "My mother **cooks** dinner."]]),
   rule("나·너가 아닌 '하나'(3인칭 단수)일 때만 -s!"),
  ]),
  sec("structure", "주어 찾는 연습", [
   card("이름·명사도 바꿔 봐", "주어를 he, she, it, they로 바꿔 보면 쉬워.\nMy mother → she → **cooks**\nThe dogs → they → **run**\nThis computer → it → **works**", "sky"),
   card("you는 한 명이어도 원형", "You **like** music. (O) / You likes music. (X)\nbe동사에서 You are였던 것처럼, you는 늘 '여럿' 쪽 규칙을 따라.", "amber"),
   card("I는 1인칭", "I는 '나 혼자'지만 3인칭이 아니라서 -s를 안 붙여. I **play**. (O) / I plays. (X)", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She reads books.", "그녀는 책을 읽는다.", "She → reads"),
   ex("The students study English.", "학생들은 영어를 공부한다.", "students(복수) → study"),
   ex("My father works at a bank.", "우리 아빠는 은행에서 일하신다.", "My father → he → works", level="apply"),
   ex("Jin and I like baseball.", "진이와 나는 야구를 좋아한다.", "Jin and I → we → like", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("My friends plays soccer.", "My friends play soccer.", "복수 주어는 동사원형."),
   cmp("The cat sleep on the sofa.", "The cat sleeps on the sofa.", "The cat(하나) → sleeps."),
   cmp("You likes pizza.", "You like pizza.", "you는 원형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["동사를 고르기 전에 주어부터!", "I, you, we, they, 복수 주어 → 동사원형", "he, she, it, 한 사람·한 개 → 동사 + s", "주어를 대명사로 바꿔 보면 쉬워"]),
   motto("주어가 '하나(3인칭)'면 동사에 -s!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  She ______ books.", ["read", "reads"], 1,
     "She는 3인칭 단수 → reads.", "3인칭 단수 + s"),
  mc("basic", "빈칸에 알맞은 말은?  My friends ______ soccer.", ["play", "plays"], 0,
     "My friends(여럿) → 동사원형 play.", "복수 주어 + 원형"),
  classify("basic", "동사원형을 쓰는 주어와 -s를 붙이는 주어로 나눠 봐.", ["he", "we", "the cat", "my sisters", "you", "Tom"],
     {"he": "동사 + s", "the cat": "동사 + s", "Tom": "동사 + s", "we": "동사원형", "my sisters": "동사원형", "you": "동사원형"}, ["동사원형", "동사 + s"],
     "he, the cat, Tom은 3인칭 단수 → -s. we, my sisters, you → 원형.", "주어별 동사 모양"),
  short("apply", "주어에 맞게 동사를 바꿔 써 봐.  My father + work → My father ______", ["works"],
     "My father는 한 사람 → works.", "명사 주어 + s"),
  ox("apply", "\"You likes music.\"은 바른 문장이다.", False,
     "you는 한 명이어도 동사원형. You like music.", "you + 원형"),
  err("apply", "다음 중 **틀린** 문장은?", ["I play the piano.", "The dogs run fast.", "This computer work well.", "We like cookies."], 2,
     "This computer는 하나(it) → works. This computer works well.", "단수명사 주어 + s"),
  match("think", "주어를 대명사로 바꾸고 알맞은 동사를 이어 봐. (like)", ["My mother", "My parents", "The puppy", "Jin and I"],
     {"My mother": "she likes", "My parents": "they like", "The puppy": "it likes", "Jin and I": "we like"}, ["she likes", "they like", "it likes", "we like"],
     "엄마=she→likes, 부모님=they→like, 강아지=it→likes, 진이와 나=we→like.", "주어 바꿔 동사 고르기"),
  short("think", "빈칸에 알맞은 동사를 써 봐. (cook)  My grandma ______ dinner.", ["cooks"],
     "My grandma → she → cooks.", "3인칭 단수 동사"),
  mc("think", "빈칸에 들어갈 동사 모양이 **나머지와 다른** 하나는? (eat)", ["The children ___ lunch.", "My brother ___ lunch.", "You ___ lunch.", "Mina and Jun ___ lunch."], 1,
     "My brother(한 명)만 eats, 나머지는 모두 eat.", "동사 모양 비교"),
 ],
 writing=[
  wr("grandmother", "명사", "할머니", "my grandmother, visit my grandmother", "'grandmother'를 주어로, **-s가 붙은 동사**를 써서 할머니가 하시는 일을 써 봐. (5단어 이상)",
     "My grandmother likes/makes/grows ___. 처럼 동사에 -s!", "My grandmother grows tomatoes in her garden.", "28. 3인칭 단수 주어 + 동사-s"),
  wr("parents", "명사", "부모님", "my parents, Our parents ~", "'parents'를 주어로 써서 부모님이 함께 하시는 일을 써 봐. 이번엔 -s 없이! (5단어 이상)",
     "My parents ___ every weekend. 처럼! parents는 여럿이라 동사원형.", "My parents walk in the park every weekend.", "28. 복수 주어 + 동사원형"),
 ],
))

# ---------------------------------------------------------------- 29
LESSONS.append(dict(
 n=29, part=5, part_title="일반동사", title="3인칭 단수 현재형", src=f"{SRC5} · 29. 3인칭 단수 현재형, 세부 내용 확인 문제",
 objectives=["대부분의 동사는 -s, -s·-sh·-ch·-x·-o로 끝나면 -es를 붙일 수 있어", "자음 + y는 y → ies, 모음 + y는 -s만 붙일 수 있어", "have → has를 따로 기억해"],
 cartoon=CART(29),
 cartoon_note="8번 복수형 규칙 기억나? 동사에 -s를 붙이는 규칙도 거의 똑같아!\nplay → play**s** / watch → watch**es** / study → stud**ies** / **have → has**",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제 he, she, it 뒤에서는 동사에 -s를 붙인다고 했지? 오늘은 **끝 글자에 따라 붙이는 방법**을 배울 거야. 8번에서 배운 명사 복수형 규칙(boxes, babies)과 아주 비슷해!"),
  ]),
  sec("core", "핵심 규칙", [
   table(["동사 끝 글자", "규칙", "예"], [["대부분", "+ s", "play → plays, read → reads, like → likes"], ["-s, -sh, -ch, -x, -o", "+ es", "pass → passes, wash → washes, watch → watches, fix → fixes, go → goes, do → does"], ["자음 + y", "y → i + es", "study → studies, cry → cries, fly → flies"], ["모음 + y", "+ s", "play → plays, enjoy → enjoys, buy → buys"], ["불규칙", "따로 외우기", "have → has"]]),
   rule("y 앞이 모음(a, e, i, o, u)이면 s만, 자음이면 ies!"),
  ]),
  sec("structure", "명사 복수형과 비교", [
   table(["", "명사 복수형 (8번)", "동사 3인칭 단수 (오늘)"], [["-es", "box → boxes", "fix → fixes"], ["자음 + y", "baby → babies", "cry → cries"], ["모음 + y", "toy → toys", "play → plays"], ["-o", "tomato → tomatoes", "go → goes"]]),
   card("have → has는 특별", "have에 -s를 붙여 haves라고 하지 않아. **has**!\nShe **has** a new bag. / My brother **has** a bike.", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("He watches TV.", "그는 TV를 본다.", "-ch → es"),
   ex("Mina goes to school.", "미나는 학교에 간다.", "-o → es"),
   ex("She studies English.", "그녀는 영어를 공부한다.", "자음(d) + y → ies", level="apply"),
   ex("He has two cats.", "그는 고양이 두 마리를 키운다.", "have → has", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She gos to school.", "She goes to school.", "-o는 es."),
   cmp("He studys math.", "He studies math.", "자음 + y → ies."),
   cmp("She plaies piano.", "She plays the piano.", "모음 + y → s만."),
   cmp("He haves a dog.", "He has a dog.", "have → has."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["대부분 + s", "-s, -sh, -ch, -x, -o + es", "자음 + y → ies / 모음 + y → s", "have → has, do → does, go → goes"]),
   motto("끝 글자를 보고 꼬리를 고른다!"),
  ]),
 ],
 questions=[
  classify("basic", "3인칭 단수 현재형을 만드는 방법에 따라 나눠 봐.", ["read", "wash", "study", "enjoy", "go", "cry"],
     {"read": "+ s", "enjoy": "+ s", "wash": "+ es", "go": "+ es", "study": "y → ies", "cry": "y → ies"}, ["+ s", "+ es", "y → ies"],
     "read·enjoy(모음+y) → s, wash(-sh)·go(-o) → es, study·cry(자음+y) → ies.", "-s/-es/-ies 규칙"),
  short("basic", "3인칭 단수 현재형을 써 봐.  watch → ______", ["watches"],
     "-ch로 끝나니까 es. watches.", "-es"),
  short("basic", "3인칭 단수 현재형을 써 봐.  study → ______", ["studies"],
     "자음 d + y → y를 i로 바꾸고 es. studies.", "-ies"),
  short("apply", "빈칸에 알맞은 말을 써 봐. (have)  My brother ______ a bike.", ["has"],
     "have의 3인칭 단수 현재형은 has.", "have → has"),
  match("apply", "동사원형과 3인칭 단수 현재형을 이어 봐.", ["fly", "fix", "buy", "do"],
     {"fly": "flies", "fix": "fixes", "buy": "buys", "do": "does"}, ["flies", "fixes", "buys", "does"],
     "fly(자음+y)→flies, fix(-x)→fixes, buy(모음+y)→buys, do(-o)→does.", "규칙 적용"),
  err("apply", "다음 중 **틀린** 것은?", ["play → plays", "go → goes", "cry → crys", "wash → washes"], 2,
     "cry는 자음 r + y라서 cries.", "자음 + y 오류"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  She go to school by bus.", ["She goes to school by bus."],
     "She는 3인칭 단수, go는 -o로 끝나서 goes.", "goes 고치기"),
  ox("think", "enjoy는 y로 끝나니까 3인칭 단수 현재형이 enjoies이다.", False,
     "enjoy는 y 앞이 모음 o라서 s만 붙여. enjoys.", "모음 + y"),
  short("think", "'**그녀는 매일 피아노를 연습한다.**'를 영어로 써 봐. (practice the piano, every day를 써)", ["She practices the piano every day."],
     "She + practices(-e로 끝나 s만) + the piano + every day.", "3인칭 단수 문장 만들기", tiles=["She", "practices", "the", "piano", "every", "day."]),
 ],
 writing=[
  wr("watch", "동사", "보다, 지켜보다", "watch TV, watch a movie", "가족 한 명이 **watches**를 써서 무엇을 보는지 문장을 써 봐. (5단어 이상)",
     "My dad watches ___ every ___. 처럼 -es를 꼭 붙여!", "My dad watches baseball every evening.", "29. -ch로 끝나는 동사 + es"),
  wr("fly", "동사", "날다", "fly high, A bird flies.", "'fly'를 **flies**로 바꿔 무언가가 나는 모습을 문장으로 써 봐. (4단어 이상)",
     "A bird flies over ___. / The kite flies ___. 처럼! 자음 + y → ies.", "The eagle flies over the mountain.", "29. 자음 + y → ies"),
 ],
))

# ---------------------------------------------------------------- 30
LESSONS.append(dict(
 n=30, part=5, part_title="일반동사", title="일반동사의 부정문", src=f"{SRC5} · 30. 일반동사의 부정문, 세부 내용 확인 문제",
 objectives=["일반동사 부정문은 동사 앞에 do not(don't) / does not(doesn't)을 쓴다는 걸 알아", "3인칭 단수 주어에는 doesn't, 나머지에는 don't를 고를 수 있어", "doesn't 뒤에는 꼭 동사원형을 쓴다는 걸 알아(does가 -s를 가져감)"],
 cartoon=CART(30),
 cartoon_note="She like**s** milk. → She **does not** like milk.\n**does**가 나타나면 동사의 **-s 꼬리를 가져가!** 그래서 뒤에는 동사원형 like만 남아.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사 부정문은 be동사 뒤에 not을 붙였지(22번)? 그런데 일반동사 문장에는 not을 붙일 be동사가 없어. 그래서 **do / does**라는 도우미를 불러와."),
  ]),
  sec("core", "핵심 개념: don't / doesn't + 동사원형", [
   table(["주어", "부정", "줄임말", "예문"], [["I / you / we / they / 복수", "do not", "don't", "I **don't** like onions."], ["he / she / it / 단수", "does not", "doesn't", "He **doesn't** play tennis."]]),
   rule("don't·doesn't 뒤에는 무조건 동사원형!"),
  ]),
  sec("structure", "does가 -s를 가져가요", [
   pat([("She", "주어"), ("likes", "동사+s"), ("coffee.", "목적어")], ko="긍정: 그녀는 커피를 좋아한다."),
   pat([("She", "주어"), ("doesn't", "does + not (-s를 가져감)"), ("like", "동사원형"), ("coffee.", "목적어")], ko="부정: 그녀는 커피를 좋아하지 않는다."),
   card("-s는 한 번만", "3인칭 단수 표시(-s)는 한 문장에 한 번만! does에 이미 -s가 있으니까 뒤 동사는 원형.\nHe doesn't watch**es** TV. (X) → He doesn't **watch** TV. (O)", "rose"),
   card("be동사 부정문과 헷갈리지 마", "She **is not** happy. (be동사 + not)\nShe **does not like** it. (does not + 동사원형)\nShe doesn't happy. (X) — happy는 동사가 아니야!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I do not like onions.", "나는 양파를 좋아하지 않는다.", "I → do not"),
   ex("They don't watch TV.", "그들은 TV를 보지 않는다.", "They → don't"),
   ex("Tom doesn't go there.", "톰은 그곳에 가지 않는다.", "goes가 아니라 go", level="apply"),
   ex("My father doesn't drink coffee.", "우리 아빠는 커피를 마시지 않는다.", "My father → doesn't + drink", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("He doesn't watches TV.", "He doesn't watch TV.", "doesn't 뒤는 원형."),
   cmp("She don't like milk.", "She doesn't like milk.", "3인칭 단수는 doesn't."),
   cmp("I not like carrots.", "I don't like carrots.", "일반동사 부정에는 do가 꼭 필요."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["일반동사 부정문 = 주어 + don't/doesn't + 동사원형", "he, she, it, 단수 → doesn't / 나머지 → don't", "does가 -s를 가져가니 뒤 동사는 원형", "be동사 문장은 be동사 + not (따로!)"]),
   motto("doesn't 뒤엔 꼬리 없는 원형!"),
  ]),
 ],
 questions=[
  short("basic", "부정문으로 바꿔 써 봐.  I play soccer. → ______", ["I do not play soccer.", "I don't play soccer."],
     "I → do not(don't), play는 원형 그대로.", "don't"),
  mc("basic", "빈칸에 알맞은 말은?  They ______ not study French.", ["do", "does"], 0,
     "They(복수) → do.", "do / does 고르기"),
  short("basic", "부정문으로 바꿔 써 봐.  She likes milk. → ______", ["She does not like milk.", "She doesn't like milk."],
     "does not이 -s를 가져가니까 like. She doesn't like milk.", "doesn't + 원형"),
  classify("apply", "빈칸에 don't와 doesn't 중 무엇이 알맞은지 나눠 봐.", ["My sister ___ eat fish.", "We ___ have a car.", "The dog ___ bark.", "You ___ know him.", "Jun ___ like spiders."],
     {"My sister ___ eat fish.": "doesn't", "The dog ___ bark.": "doesn't", "Jun ___ like spiders.": "doesn't", "We ___ have a car.": "don't", "You ___ know him.": "don't"},
     ["don't", "doesn't"],
     "My sister, The dog, Jun은 3인칭 단수 → doesn't. We, You → don't.", "don't / doesn't"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  He doesn't watches TV.", ["He doesn't watch TV.", "He does not watch TV."],
     "doesn't 뒤에는 동사원형 watch.", "doesn't + 원형 고치기"),
  err("apply", "다음 중 **틀린** 문장은?", ["We don't eat meat.", "She isn't hungry.", "Tom don't like math.", "I don't understand."], 2,
     "Tom은 3인칭 단수 → doesn't. Tom doesn't like math.", "주어에 맞는 doesn't"),
  order("think", "조각을 순서대로 놓아 '**우리 아빠는 커피를 마시지 않는다.**'를 만들어 봐.", ["My father", "doesn't", "drink", "coffee."], ["drink", "coffee.", "My father", "doesn't"],
     "주어 + doesn't + 동사원형 + 목적어.", "부정문 어순"),
  ox("think", "\"She doesn't happy.\"는 '그녀는 행복하지 않다'라는 바른 문장이다.", False,
     "happy는 동사가 아니라 형용사라서 be동사 부정문을 써야 해. She isn't happy.", "be동사 부정 vs 일반동사 부정"),
  mc("think", "\"Minsu likes cats, but he ______ dogs.\" (민수는 고양이는 좋아하지만 개는 좋아하지 않는다) 빈칸에 알맞은 것은?", ["don't like", "doesn't like", "doesn't likes", "isn't like"], 1,
     "he → doesn't + 동사원형 like.", "상황 속 부정문"),
 ],
 writing=[
  wr("spicy", "형용사", "매운", "spicy food, too spicy", "'spicy'를 넣어 **don't 또는 doesn't**가 들어간 문장을 써 봐. (5단어 이상)",
     "I don't like spicy food. / My brother doesn't eat spicy ___.", "My little brother doesn't eat spicy food.", "30. don't/doesn't + 동사원형"),
  wr("waste", "동사", "낭비하다", "waste water, waste time", "'waste'를 넣어 우리 가족이 **하지 않는 일**을 써 봐. (5단어 이상)",
     "We don't waste ___. 처럼 무엇을 낭비하지 않는지!", "We don't waste food at home.", "30. 일반동사 부정문"),
 ],
))

# ---------------------------------------------------------------- 31
LESSONS.append(dict(
 n=31, part=5, part_title="일반동사", title="일반동사의 의문문", src=f"{SRC5} · 31. 일반동사의 의문문, 세부 내용 확인 문제",
 objectives=["Do/Does + 주어 + 동사원형 ~? 순서로 질문을 만들 수 있어", "3인칭 단수 주어면 Does, 나머지면 Do로 시작해", "Does 뒤 동사에 -s를 붙이지 않는다는 걸 알아"],
 cartoon=CART(31),
 cartoon_note="일반동사로 질문할 땐 **Do / Does**를 맨 앞에 **추가**해!\nYou read books. → **Do** you read books?\nMina studies English. → **Does** Mina **study** English? (does가 -es를 가져감)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사 의문문은 be동사가 앞으로 점프했지(23번)? 일반동사는 앞으로 보낼 be동사가 없어서, 부정문처럼 **Do / Does**를 불러와 맨 앞에 세워."),
  ]),
  sec("core", "핵심 개념: Do/Does + 주어 + 동사원형 ~?", [
   table(["평서문", "의문문", "뜻"], [["You like apples.", "**Do** you **like** apples?", "너는 사과를 좋아하니?"], ["They live near here.", "**Do** they **live** near here?", "그들은 이 근처에 사니?"], ["She plays the piano.", "**Does** she **play** the piano?", "그녀는 피아노를 치니?"], ["Tom goes to school.", "**Does** Tom **go** to school?", "톰은 학교에 가니?"]]),
   rule("앞에 Do/Does를 더하고, 동사는 원형으로!"),
  ]),
  sec("structure", "의문문 만드는 3단계", [
   pts(["① 주어 보기: Mina(3인칭 단수) → Does", "② 맨 앞에 Does 놓기: Does Mina …", "③ 동사는 원형으로: studies → study → Does Mina study English?"], title="Mina studies English. → ?"),
   card("be동사 문장과 구별", "be동사 문장: You are hungry. → **Are you** hungry? (Do ✕)\n일반동사 문장: You want water. → **Do you want** water? (Are ✕)", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Do you like dogs?", "너는 개를 좋아하니?", "Do + you + like"),
   ex("Does he play soccer?", "그는 축구를 하니?", "Does + he + play(원형)"),
   ex("Do your friends watch cartoons?", "네 친구들은 만화를 보니?", "your friends(복수) → Do", level="apply"),
   ex("Does your cat sleep a lot?", "너희 고양이는 잠을 많이 자니?", "your cat → Does", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Does he plays soccer?", "Does he play soccer?", "Does 뒤는 원형."),
   cmp("Do she like music?", "Does she like music?", "she → Does."),
   cmp("Are you like pizza?", "Do you like pizza?", "like는 일반동사라 Do."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Do + I/you/we/they/복수 + 동사원형 ~?", "Does + he/she/it/단수 + 동사원형 ~?", "Does가 -s를 가져가니 동사는 원형", "be동사 문장에는 Do/Does ✕"]),
   motto("질문은 Do/Does를 앞에, 동사는 원형!"),
  ]),
 ],
 questions=[
  short("basic", "의문문으로 바꿔 써 봐.  You like dogs. → ______", ["Do you like dogs?"],
     "You → Do를 맨 앞에. Do you like dogs?", "Do 의문문"),
  short("basic", "빈칸에 알맞은 말을 써 봐.  ______ your parents cook dinner?", ["Do"],
     "your parents(복수) → Do.", "복수 주어 → Do"),
  mc("basic", "의문문으로 바르게 바꾼 것은?  Mina studies English.", ["Do Mina study English?", "Does Mina studies English?", "Does Mina study English?", "Is Mina study English?"], 2,
     "Mina(3인칭 단수) → Does, 동사는 원형 study.", "Does + 원형"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Does he plays soccer?", ["Does he play soccer?"],
     "Does 뒤 동사는 원형 play.", "Does 뒤 원형 고치기"),
  classify("apply", "빈칸에 Do와 Does 중 무엇이 알맞은지 나눠 봐.", ["___ you have a pet?", "___ your brother wear glasses?", "___ the bus stop here?", "___ Jun and Mina live here?", "___ we need a ticket?"],
     {"___ you have a pet?": "Do", "___ Jun and Mina live here?": "Do", "___ we need a ticket?": "Do", "___ your brother wear glasses?": "Does", "___ the bus stop here?": "Does"},
     ["Do", "Does"],
     "you, Jun and Mina, we → Do / your brother, the bus → Does.", "Do / Does 고르기"),
  order("apply", "조각을 순서대로 놓아 '**그들은 이 근처에 사니?**'를 만들어 봐.", ["Do", "they", "live", "near here?"], ["live", "near here?", "Do", "they"],
     "Do + 주어 + 동사원형 + 나머지?", "의문문 어순"),
  err("think", "다음 중 **틀린** 의문문은?", ["Do you want some water?", "Are you hungry?", "Do you are tired?", "Does she read comics?"], 2,
     "tired는 형용사라 be동사 의문문. Are you tired?", "be동사·일반동사 의문문 구별"),
  ox("think", "\"Do they live near here?\"는 '그들은 이 근처에 사니?'라는 뜻이다.", True,
     "Do they live ~? = 그들은 ~에 사니?", "의문문 해석"),
  short("think", "'**너희 형은 안경을 쓰니?**'를 영어로 써 봐. (your brother, wear glasses를 써)", ["Does your brother wear glasses?"],
     "your brother(한 명) → Does + 원형 wear.", "Does 의문문 만들기", tiles=["Does", "your", "brother", "wear", "glasses?"]),
 ],
 writing=[
  wr("pet", "명사", "반려동물", "have a pet, my pet", "'pet'을 넣어 친구에게 묻는 **Do 의문문**을 써 봐. (4단어 이상)",
     "Do you have a pet? / Do you want a ___ pet?", "Do you have a pet at home?", "31. Do + 주어 + 동사원형 ~?"),
  wr("wear", "동사", "입다, 쓰다, 신다", "wear glasses, wear a hat", "'wear'를 넣어 가족이나 친구에 대해 묻는 **Does 의문문**을 써 봐. (5단어 이상)",
     "Does your sister wear ___? 처럼! Does 뒤는 원형 wear.", "Does your sister wear a school uniform?", "31. Does + 3인칭 단수 + 원형 ~?"),
 ],
))

# ---------------------------------------------------------------- 32
LESSONS.append(dict(
 n=32, part=5, part_title="일반동사", title="Do와 Does의 활용", src=f"{SRC5} · 32. Do와 Does의 활용, 세부 내용 확인 문제",
 objectives=["Do/Does 질문에 Yes, ~ do/does. / No, ~ don't/doesn't.로 짧게 대답할 수 있어", "대답할 때 이름을 he/she/they로 바꿀 수 있어", "do가 '하다'라는 일반동사로도 쓰인다는 걸 구별할 수 있어"],
 cartoon=CART(32),
 cartoon_note="\"Do you play chess?\" — \"Yes, I **do**.\"\n\"Does he have a bike?\" — \"No, he **doesn't**.\"\n질문에 나온 do/does를 대답에도 그대로 써!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사 질문에는 Yes, I am.처럼 be동사로 대답했지(24번)? 일반동사 질문에는 **do / does**로 대답해. 오늘은 do/does를 정리하는 시간이야."),
  ]),
  sec("core", "핵심 개념: 짧은 대답", [
   table(["질문", "Yes 대답", "No 대답"], [["Do you play chess?", "Yes, I do.", "No, I don't."], ["Do they live here?", "Yes, they do.", "No, they don't."], ["Does Mina read comics?", "Yes, she does.", "No, she doesn't."], ["Does your dog bark?", "Yes, it does.", "No, it doesn't."]]),
   rule("Do로 물으면 do로, Does로 물으면 does로 대답!"),
   card("동사는 다시 안 써", "Do you like pizza? — Yes, I **do**. (Yes, I like. ✕)\ndo가 '좋아해'를 대신해 줘.", "sky"),
  ]),
  sec("structure", "do의 두 얼굴", [
   table(["문장", "첫 번째 do/does", "두 번째 do"], [["Do you do your homework?", "Do = 질문 도우미", "do = 하다(일반동사)"], ["Does she do yoga?", "Does = 질문 도우미", "do = 하다(일반동사)"], ["I don't do the dishes.", "don't = 부정 도우미", "do = 하다(일반동사)"]]),
   card("도우미인지 진짜 동사인지", "주어 **앞**이나 not 앞에 있으면 → 도우미(조동사)\n주어 **뒤**에서 '하다'라는 뜻이면 → 진짜 동사(일반동사)\nHe **does** his homework. (그는 숙제를 한다 — does가 진짜 동사, do + es)", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Do you know him? — Yes, I do.", "너는 그를 아니? — 응, 알아.", "you → I do"),
   ex("Does your sister sing? — No, she doesn't.", "네 여동생은 노래하니? — 아니, 안 해.", "your sister → she"),
   ex("I do my homework after dinner.", "나는 저녁 먹고 숙제를 한다.", "do = 하다(일반동사)", level="apply"),
   ex("Does he do his homework? — Yes, he does.", "그는 숙제를 하니? — 응, 해.", "Does(도우미) + do(하다)", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Do you like cats? — Yes, I am.", "— Yes, I do.", "Do 질문에는 do로."),
   cmp("Does Tom swim? — No, Tom don't.", "— No, he doesn't.", "Tom → he, Does → doesn't."),
   cmp("Do you like it? — Yes, I like.", "— Yes, I do.", "짧은 대답은 do로."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Do 질문 → Yes, I/we/they do. / No, ~ don't.", "Does 질문 → Yes, he/she/it does. / No, ~ doesn't.", "대답에서는 이름을 대명사로", "do는 도우미(조동사)도 되고 '하다'(일반동사)도 돼"]),
   motto("묻는 말 그대로 do/does로 대답!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  ______ your brother like soccer?", ["Do", "Does"], 1,
     "your brother(한 명) → Does.", "Does"),
  short("basic", "빈칸에 don't 또는 doesn't를 써 봐.  We ______ watch horror movies.", ["don't"],
     "We → don't.", "don't"),
  short("basic", "짧게 대답해 봐.  Does Mina read comics? — Yes, ______.", ["she does"],
     "Mina → she, Does 질문 → does. Yes, she does.", "Yes, she does."),
  match("apply", "질문에 알맞은 대답을 이어 봐.", ["Do you play chess?", "Does your dad cook?", "Do your cousins live in Busan?"],
     {"Do you play chess?": "Yes, I do.", "Does your dad cook?": "No, he doesn't.", "Do your cousins live in Busan?": "Yes, they do."},
     ["Yes, I do.", "No, he doesn't.", "Yes, they do."],
     "you → I do, your dad → he doesn't, your cousins → they do.", "짧은 대답 고르기"),
  short("apply", "짧게 대답해 봐.  Do they live here? — No, ______.", ["they don't", "they do not"],
     "Do 질문 → don't. No, they don't.", "No, they don't."),
  err("apply", "질문과 대답이 **어울리지 않는** 것은?", ["Do you like music? — Yes, I do.", "Does he have a bike? — No, he doesn't.", "Do you like cats? — Yes, I am.", "Does it rain a lot here? — Yes, it does."], 2,
     "Do 질문에는 do로 대답해. Yes, I do.", "do로 대답하기"),
  classify("think", "\"Does he do his homework?\"의 두 단어가 각각 무엇인지 나눠 봐.", ["Does", "do"],
     {"Does": "질문 도우미(조동사)", "do": "하다(일반동사)"}, ["질문 도우미(조동사)", "하다(일반동사)"],
     "앞의 Does는 의문문을 만드는 도우미, 뒤의 do는 '숙제를 하다'의 진짜 동사.", "do의 두 얼굴"),
  ox("think", "\"He does his homework every day.\"에서 does는 '하다'라는 뜻의 일반동사이다.", True,
     "주어 He 뒤에서 '숙제를 하다'라는 뜻이야. do에 -es가 붙은 일반동사.", "일반동사 do"),
  mc("think", "\"Does your cat like fish?\" — \"______ It eats fish every day.\" 빈칸에 알맞은 것은?", ["Yes, it does.", "No, it doesn't.", "Yes, it is.", "Yes, I do."], 0,
     "매일 생선을 먹는다고 했으니 긍정. your cat → it, Does → does.", "상황에 맞는 대답"),
 ],
 writing=[
  wr("dishes", "명사", "설거지(그릇들)", "do the dishes, wash the dishes", "'do the dishes'를 넣어 우리 집에서 **누가 설거지를 하는지** 써 봐. (5단어 이상)",
     "My dad does the dishes after dinner. 처럼! do는 여기서 '하다'.", "My mom and I do the dishes together.", "32. 일반동사 do(하다)"),
  wr("chess", "명사", "체스", "play chess, a chess club", "'chess'를 넣어 **Do 질문 + 짧은 대답**을 써 봐.",
     "Do you play chess? — Yes, I do. / No, I don't.", "Do you play chess? No, I don't.", "32. Do 질문과 짧은 대답"),
 ],
))

# ---------------------------------------------------------------- 33
LESSONS.append(dict(
 n=33, part=5, part_title="일반동사", title="일반동사와 be동사의 차이", src=f"{SRC5} · 33. 일반동사와 be동사의 차이, 세부 내용 확인 문제",
 objectives=["be동사 문장과 일반동사 문장의 뜻·순서 차이를 말할 수 있어", "부정문·의문문을 만들 때 be동사는 not·자리 바꾸기, 일반동사는 do/does를 쓴다는 걸 구별해", "be동사와 일반동사를 섞어 쓴 틀린 문장을 고칠 수 있어"],
 cartoon=CART(33),
 cartoon_note="be동사 팀(am, are, is)과 일반동사 팀(like, play, have…)은 **규칙이 달라!**\nbe동사: She **isn't** happy. / **Is** she happy?\n일반동사: She **doesn't like** cats. / **Does** she **like** cats?",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("4부와 5부에서 두 종류의 동사를 배웠어. 오늘은 둘을 **나란히 놓고 비교**해 볼 거야. 이것만 확실히 하면 6부 시제가 훨씬 쉬워!"),
  ]),
  sec("core", "핵심 개념: 두 팀 비교표", [
   table(["", "be동사 팀", "일반동사 팀"], [["누구?", "am, are, is", "like, play, have, go …"], ["뜻", "~이다, ~하다(상태), ~에 있다", "동작·감정·생각·가짐"], ["긍정문", "She **is** kind.", "She **likes** cats."], ["부정문", "She **is not** kind.", "She **does not like** cats."], ["의문문", "**Is** she kind?", "**Does** she **like** cats?"], ["대답", "Yes, she is. / No, she isn't.", "Yes, she does. / No, she doesn't."]]),
   rule("be동사는 스스로 움직이고, 일반동사는 do/does를 부른다!"),
  ]),
  sec("structure", "어떤 팀인지 고르는 법", [
   card("뒤에 오는 말을 봐", "형용사(happy, kind, tired)·장소(at home)를 말하려면 → be동사\nHe **is** tired. / They **are** at home.\n동작·감정을 말하려면 → 일반동사\nHe **sleeps** a lot. / They **love** music.", "sky"),
   card("섞으면 안 돼!", "She is like cats. (X) → She likes cats.\nDoes he is kind? (X) → Is he kind?\nHe doesn't likes pizza. (X) → He doesn't like pizza.", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am tired. / I like music.", "나는 피곤하다. / 나는 음악을 좋아한다.", "상태 → am / 감정 → like"),
   ex("He is not busy. / He does not work here.", "그는 바쁘지 않다. / 그는 여기서 일하지 않는다.", "is + not / does not + 원형"),
   ex("Are you hungry? / Do you want water?", "너는 배고프니? / 너는 물을 원하니?", "be동사 질문 / Do 질문", level="apply"),
   ex("They are happy. They enjoy music.", "그들은 행복하다. 그들은 음악을 즐긴다.", "happy(형용사) → are / enjoy(일반동사)", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Does she is busy?", "Is she busy?", "busy는 형용사 → be동사 의문문."),
   cmp("I am not like carrots.", "I don't like carrots.", "like는 일반동사 → don't."),
   cmp("Do you are ready?", "Are you ready?", "ready는 형용사 → be동사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["be동사 부정: be동사 + not / 의문: be동사를 앞으로", "일반동사 부정: don't/doesn't + 원형 / 의문: Do/Does + 주어 + 원형", "형용사·장소 → be동사, 동작·감정 → 일반동사", "한 문장에 두 팀을 섞지 않기"]),
   motto("어느 팀인지 먼저 보고 규칙을 고른다!"),
  ]),
 ],
 questions=[
  classify("basic", "문장의 동사가 어느 팀인지 나눠 봐.", ["The cat sleeps.", "She is a nurse.", "They have a car.", "We are at the zoo.", "He runs fast."],
     {"The cat sleeps.": "일반동사", "They have a car.": "일반동사", "He runs fast.": "일반동사", "She is a nurse.": "be동사", "We are at the zoo.": "be동사"},
     ["be동사", "일반동사"],
     "sleeps, have, runs는 일반동사, is, are는 be동사.", "be동사·일반동사 구분"),
  short("basic", "부정문으로 바꿔 써 봐.  She is kind. → ______", ["She is not kind.", "She isn't kind.", "She's not kind."],
     "be동사 is 뒤에 not.", "be동사 부정문"),
  short("basic", "부정문으로 바꿔 써 봐.  She likes cats. → ______", ["She does not like cats.", "She doesn't like cats."],
     "일반동사 → does not + 원형 like.", "일반동사 부정문"),
  match("apply", "평서문과 알맞은 의문문을 이어 봐.", ["They are ready.", "They play basketball.", "He is your cousin.", "He has a bike."],
     {"They are ready.": "Are they ready?", "They play basketball.": "Do they play basketball?", "He is your cousin.": "Is he your cousin?", "He has a bike.": "Does he have a bike?"},
     ["Are they ready?", "Do they play basketball?", "Is he your cousin?", "Does he have a bike?"],
     "be동사 문장은 be동사를 앞으로, 일반동사 문장은 Do/Does + 원형.", "두 가지 의문문"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Does she is busy?", ["Is she busy?"],
     "busy는 형용사라 be동사 의문문. Is she busy?", "be동사 의문문 고치기"),
  err("apply", "다음 중 **바른** 문장은? (틀린 것 셋 사이에서 바른 것을 찾아)", ["She is like cats.", "He doesn't likes pizza.", "I am not like carrots.", "They are happy."], 3,
     "They are happy.만 맞아. She likes cats. / He doesn't like pizza. / I don't like carrots.로 고쳐야 해.", "섞어 쓴 문장 찾기"),
  mc("think", "빈칸에 알맞은 것을 차례로 고른 것은?\n___ you tired? / ___ you want some water?", ["Are / Are", "Do / Do", "Are / Do", "Do / Are"], 2,
     "tired는 형용사 → Are, want는 일반동사 → Do.", "be동사 vs Do"),
  ox("think", "\"I'm not hungry, but I don't want dinner.\"에는 be동사 부정과 일반동사 부정이 모두 들어 있다.", True,
     "I'm not hungry = be동사 + not, I don't want = don't + 원형.", "두 부정문 함께"),
  short("think", "'**그는 축구를 하지 않는다.**'를 영어로 써 봐. (play soccer를 써)", ["He doesn't play soccer.", "He does not play soccer."],
     "play는 일반동사 → doesn't + 원형 play.", "일반동사 부정 만들기", tiles=["He", "doesn't", "play", "soccer."]),
 ],
 writing=[
  wr("shy", "형용사", "수줍어하는", "a shy boy, I'm not shy.", "'shy'를 넣어 **be동사 문장 하나**, 그 사람이 좋아하는 것을 **일반동사 문장 하나** 써 봐. (두 문장)",
     "My friend is shy. She likes ___. 처럼 두 팀을 하나씩!", "My cousin is shy. He likes drawing pictures.", "33. be동사 문장 + 일반동사 문장"),
  wr("noisy", "형용사", "시끄러운", "a noisy room, not noisy", "'noisy'를 넣어 **be동사 부정문**을, 이어서 **don't를 쓴 일반동사 부정문**을 써 봐. (두 문장)",
     "The library is not noisy. People don't ___ there. 처럼!", "The library is not noisy. We don't talk loudly there.", "33. be동사 부정 vs 일반동사 부정"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4
    for M in (grammar_p2b_p3, grammar_p4):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
