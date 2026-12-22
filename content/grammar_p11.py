# 영어 문법 71~78번 학습 콘텐츠 초안(11부 문장 확장): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_11부_문장확장.docx (지향 제공)
# 접속사(73~75)는 test_results에서 틀린 영역이라 이유·결과 방향, when절 현재형을 문제마다 다시 확인.
# 보완: 문장이 길어지는 4단계 그림표, because/so 화살표 표, 성분 기호 S·V·O·C·M 색칠 연습(분류형).
# 만화: 71~78번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p11
from grammar_lib import *

SRC11 = "11부 문장 확장.docx"
LESSONS = []

GROW = table(["단계", "문장", "더해진 것"], [["1", "Mina reads.", "주어 + 동사"], ["2", "Mina reads **a book**.", "목적어"], ["3", "Mina reads a book **at night**.", "시간(수식어)"], ["4", "Mina reads a book at night **because she likes stories**.", "이유(접속사)"]], title="문장이 길어지는 모습")

# ---------------------------------------------------------------- 71
LESSONS.append(dict(
 n=71, part=11, part_title="문장 확장", title="명령문과 Let's", src=f"{SRC11} · 71. 명령문과 Let's, 직접 풀어 보기",
 objectives=["주어 없이 동사원형으로 시작하는 명령문을 만들 수 있어", "Don't + 동사원형(하지 마), Be + 형용사(~해), Please(정중하게)를 쓸 수 있어", "Let's + 동사원형(같이 ~하자)과 Let's not(~하지 말자)을 명령문과 구별해"],
 cartoon=CART(71),
 cartoon_note="\"창문 열어.\" **Open** the window. (you 없이 동사원형!)\n\"뛰지 마!\" **Don't run**!\n\"조심해!\" **Be careful**!\n\"같이 공원 가자!\" **Let's go** to the park!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("11부는 지금까지 배운 문장을 **더 길고 다양하게** 만드는 법이야. 첫 번째는 '~해!', '~하지 마!', '같이 ~하자!'처럼 행동을 부탁하거나 제안하는 문장이야."),
   GROW,
  ]),
  sec("core", "핵심 개념: 명령문은 동사원형으로 시작", [
   table(["종류", "모양", "예문"], [["긍정 명령", "동사원형 ~.", "**Open** the window. / **Listen** carefully."], ["부정 명령", "Don't + 동사원형 ~.", "**Don't run** in the hallway."], ["Be 명령", "Be + 형용사.", "**Be** careful. / **Don't be** late."], ["정중하게", "Please + 동사원형 / ~, please.", "**Please** help me. / Close the door, **please**."]]),
   rule("명령문 = 주어 you 없이 동사원형으로 시작!"),
  ]),
  sec("structure", "Let's: 함께 하자", [
   table(["모양", "뜻", "예문"], [["Let's + 동사원형", "같이 ~하자", "**Let's play** a board game."], ["Let's not + 동사원형", "같이 ~하지 말자", "**Let's not give** up."]]),
   table(["문장", "누가 하나?"], [["Open your book.", "너(듣는 사람)만"], ["Let's open our books.", "나와 너 함께"], ["Please open your book.", "너에게 정중하게 부탁"]], title="명령문 vs Let's"),
   card("Let's는 Let us의 줄임", "Let's 뒤에도 동사원형! Let's **goes** ✕ → Let's **go** ○\n'하지 말자'는 Let's **not** + 원형 (Let's don't ✕)", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Turn left at the corner.", "모퉁이에서 왼쪽으로 도세요.", "길 안내도 명령문"),
   ex("Don't touch the painting.", "그림을 만지지 마.", "Don't + 원형"),
   ex("Be quiet, please.", "조용히 해 주세요.", "Be + 형용사 + please", level="apply"),
   ex("Let's not be late.", "늦지 말자.", "Let's not + be", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Doesn't run in the hallway.", "Don't run in the hallway.", "부정 명령은 늘 Don't."),
   cmp("Please careful.", "Please be careful.", "형용사 앞에는 Be."),
   cmp("Let's don't make noise.", "Let's not make noise.", "Let's 부정은 Let's not."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["명령문 = 동사원형으로 시작(you ✕)", "Don't + 원형 = ~하지 마", "Be + 형용사 = ~해 / Please = 정중하게", "Let's + 원형 = 같이 ~하자, Let's not = ~하지 말자"]),
   motto("명령은 동사원형, 같이 하자는 Let's!"),
  ]),
 ],
 questions=[
  short("basic", "명령문으로 바꿔 써 봐.  You close the door. → ______", ["Close the door."],
     "주어 You를 빼고 동사원형으로 시작.", "명령문"),
  short("basic", "부정 명령문으로 바꿔 써 봐.  Touch the painting. → ______", ["Don't touch the painting.", "Do not touch the painting."],
     "Don't + 원형.", "Don't + 원형"),
  short("basic", "'**같이 축구하자.**'를 영어로 써 봐.", ["Let's play soccer."],
     "Let's + 원형 play + soccer.", "Let's", tiles=["Let's", "play", "soccer."]),
  mc("apply", "빈칸에 알맞은 말은?  Please ______ careful.", ["be", "is", "are", "being"], 0,
     "형용사 careful 앞 명령문은 Be(원형).", "Be + 형용사"),
  classify("apply", "문장을 '너에게 하라는 말'과 '같이 하자는 말'로 나눠 봐.", ["Open your book.", "Let's go to the park.", "Don't be late.", "Let's not make noise.", "Please help me."],
     {"Open your book.": "너에게 하라는 말", "Don't be late.": "너에게 하라는 말", "Please help me.": "너에게 하라는 말", "Let's go to the park.": "같이 하자는 말", "Let's not make noise.": "같이 하자는 말"},
     ["너에게 하라는 말", "같이 하자는 말"],
     "Let's가 있으면 나도 함께 하자는 제안이야.", "명령문 vs Let's"),
  err("apply", "다음 중 **틀린** 문장은?", ["Listen carefully.", "Don't be late.", "Let's don't give up.", "Close the door, please."], 2,
     "Let's 부정은 Let's not. Let's not give up.", "Let's not"),
  ox("think", "\"Be quiet.\"와 \"Let's be quiet.\"는 같은 뜻이다.", False,
     "Be quiet.는 너에게 조용히 하라는 말, Let's be quiet.는 우리 같이 조용히 하자는 말.", "명령문 vs Let's 뜻"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  Doesn't run in the classroom.", ["Don't run in the classroom.", "Do not run in the classroom."],
     "부정 명령문은 주어와 상관없이 Don't + 원형.", "부정 명령 고치기"),
  short("think", "'**우리 함께 책을 읽자.**'를 영어로 써 봐. (a book을 써)", ["Let's read a book."],
     "Let's + 원형 read + a book.", "Let's 문장 만들기", tiles=["Let's", "read", "a", "book."]),
 ],
 writing=[
  wr("safe", "형용사", "안전한", "be safe, stay safe", "'safe'를 넣어 친구나 동생에게 하는 **명령문**(Be ~ / Don't ~)을 써 봐. 두 문장도 좋아.",
     "Be safe! Don't ___. 처럼!", "Be safe on the road. Don't play with your phone.", "71. Be + 형용사 / Don't + 원형"),
  wr("noise", "명사", "소음, 시끄러운 소리", "make noise, a loud noise", "'noise'를 넣어 **Let's not ~** 또는 **Don't ~** 문장을 써 봐. (5단어 이상)",
     "Let's not make noise in the ___.", "Let's not make noise in the library.", "71. Let's not + 원형"),
 ],
))

# ---------------------------------------------------------------- 72
LESSONS.append(dict(
 n=72, part=11, part_title="문장 확장", title="감탄문", src=f"{SRC11} · 72. 감탄문, 직접 풀어 보기",
 objectives=["What + (a/an) + 형용사 + 명사 + 주어 + 동사! 로 명사를 강조하는 감탄문을 만들 수 있어", "How + 형용사/부사 + 주어 + 동사! 로 감탄문을 만들 수 있어", "단수 명사에는 a/an, 복수·셀 수 없는 명사에는 a/an을 쓰지 않는다는 걸 구별해"],
 cartoon=CART(72),
 cartoon_note="\"**What a** beautiful flower it is!\" (정말 아름다운 꽃이구나!) → 명사(flower)가 있으면 What\n\"**How** beautiful it is!\" (정말 아름답구나!) → 형용사만 있으면 How",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("1부에서 감탄문을 살짝 봤지? 오늘은 **What 감탄문**과 **How 감탄문**을 제대로 구별해서 만들어 보자. 비밀은 '명사가 있느냐 없느냐'야!"),
  ]),
  sec("core", "핵심 개념: What vs How", [
   table(["", "What 감탄문", "How 감탄문"], [["강조하는 것", "명사(형용사 + 명사)", "형용사 또는 부사"], ["모양", "What + (a/an) + 형용사 + 명사 + 주어 + 동사!", "How + 형용사/부사 + 주어 + 동사!"], ["예", "**What a tall building** it is!", "**How tall** the building is!"]]),
   rule("명사가 있으면 What, 형용사·부사만 있으면 How!"),
  ]),
  sec("structure", "a/an을 쓸까 말까?", [
   table(["명사 종류", "예"], [["단수(셀 수 있음) → a/an", "What **a** lovely dog! / What **an** old house!"], ["복수 → a/an ✕", "What beautiful **stars** they are!"], ["셀 수 없음 → a/an ✕", "What delicious **food** this is! / What fresh water!"]]),
   table(["평서문", "감탄문"], [["It is a wonderful day.", "**What a wonderful day** it is!"], ["The cake is delicious.", "**How delicious** the cake is!"], ["He runs fast.", "**How fast** he runs!"]], title="평서문 → 감탄문 바꾸기"),
   card("a와 an", "모음 소리(아·에·이·오·우)로 시작하면 an: an interesting book, an amazing story", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("What a pretty picture it is!", "정말 예쁜 그림이구나!", "a + 형용사 + 명사"),
   ex("How kind you are!", "너는 정말 친절하구나!", "How + 형용사"),
   ex("What an exciting game this is!", "정말 신나는 경기구나!", "모음 소리 → an", level="apply"),
   ex("How beautifully the bird sings!", "새가 정말 아름답게 노래하는구나!", "How + 부사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("What a delicious food it is!", "What delicious food it is!", "food(셀 수 없음) 앞엔 a ✕."),
   cmp("How a lovely day!", "What a lovely day!", "명사(day)가 있으면 What."),
   cmp("What clever she is!", "How clever she is!", "형용사만 있으면 How."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["What + (a/an) + 형용사 + 명사 + 주어 + 동사!", "How + 형용사/부사 + 주어 + 동사!", "단수 명사엔 a/an, 복수·셀 수 없는 명사엔 ✕", "끝에는 느낌표(!)"]),
   motto("명사 있으면 What, 없으면 How!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  (What / How) clever she is!", ["What", "How"], 1,
     "명사 없이 형용사 clever만 → How.", "How 감탄문"),
  mc("basic", "알맞은 것은?  (What / How) a lovely day!", ["What", "How"], 0,
     "a lovely day(명사) → What.", "What 감탄문"),
  short("basic", "빈칸에 a 또는 an을 써 봐.  What ______ exciting game this is!", ["an"],
     "exciting은 모음 소리로 시작 → an.", "a / an"),
  short("apply", "What 감탄문으로 바꿔 써 봐.  It is a pretty picture. → ______", ["What a pretty picture it is!"],
     "What + a + pretty + picture + it is!", "What 감탄문 만들기", tiles=["What", "a", "pretty", "picture", "it", "is!"]),
  short("apply", "How 감탄문으로 바꿔 써 봐.  The bird sings beautifully. → ______", ["How beautifully the bird sings!"],
     "How + 부사 beautifully + the bird + sings!", "How 감탄문 만들기", tiles=["How", "beautifully", "the", "bird", "sings!"]),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  What a delicious food it is!", ["What delicious food it is!"],
     "food는 셀 수 없는 명사라 a를 빼.", "What + 셀 수 없는 명사"),
  classify("think", "빈칸에 What과 How 중 무엇이 알맞은지 나눠 봐.", ["___ tall the tree is!", "___ a big dog it is!", "___ fast he runs!", "___ beautiful stars they are!", "___ kind you are!"],
     {"___ tall the tree is!": "How", "___ fast he runs!": "How", "___ kind you are!": "How", "___ a big dog it is!": "What", "___ beautiful stars they are!": "What"},
     ["What", "How"],
     "뒤에 명사(dog, stars)가 오면 What, 형용사·부사만 있으면 How.", "What vs How 구별"),
  err("think", "다음 중 **틀린** 감탄문은?", ["What an old house it is!", "How kind you are!", "What a beautiful flowers they are!", "How fast the car goes!"], 2,
     "복수 flowers 앞엔 a ✕. What beautiful flowers they are!", "복수 명사 + a ✕"),
  ox("think", "\"It is an amazing story.\"를 감탄문으로 바꾸면 \"What an amazing story it is!\"이다.", True,
     "단수 명사 story → What + an + amazing + story + it is!", "평서문 → 감탄문"),
 ],
 writing=[
  wr("amazing", "형용사", "놀라운, 굉장한", "an amazing story, amazing view", "'amazing'을 넣어 **What 감탄문**을 써 봐. (a/an 확인!)",
     "What an amazing ___ it is!", "What an amazing view it is!", "72. What + an + 형용사 + 명사"),
  wr("wonderful", "형용사", "멋진, 훌륭한", "a wonderful day, wonderful music", "'wonderful'을 넣어 **How 감탄문**을 써 봐.",
     "How wonderful the ___ is!", "How wonderful the fireworks are!", "72. How + 형용사 + 주어 + 동사"),
 ],
))

# ---------------------------------------------------------------- 73
LESSONS.append(dict(
 n=73, part=11, part_title="문장 확장", title="접속사 and, but, or", src=f"{SRC11} · 73. 접속사 and, but, or, 직접 풀어 보기",
 objectives=["and(그리고·추가), but(하지만·반대), or(또는·선택)을 알맞게 골라 쓸 수 있어", "단어와 단어, 문장과 문장을 같은 종류끼리 연결할 수 있어", "명령문 뒤 or가 '그렇지 않으면'이라는 걸 알아"],
 cartoon=CART(73),
 cartoon_note="\"사과**와** 오렌지 좋아해.\" apples **and** oranges (더하기)\n\"작**지만** 쓸모 있어.\" small **but** useful (반대)\n\"차 **아니면** 주스?\" tea **or** juice? (고르기)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**접속사**는 말과 말을 이어 주는 다리야. 가장 기본인 **and, but, or** 세 개만 잘 써도 문장이 훨씬 풍부해져! (12월 테스트에서 접속사 문제가 나왔으니 꼼꼼히 해 보자.)"),
  ]),
  sec("core", "핵심 개념: and / but / or", [
   table(["접속사", "뜻", "언제?", "예문"], [["and", "그리고, ~와", "정보를 더할 때", "She is kind **and** friendly."], ["but", "하지만, 그러나", "앞뒤가 반대일 때", "I was tired, **but** I kept studying."], ["or", "또는, 아니면", "둘 중 고를 때", "Do you want tea **or** juice?"]]),
   rule("더하면 and, 반대면 but, 고르면 or!"),
  ]),
  sec("structure", "무엇과 무엇을 잇나?", [
   table(["연결 단위", "예"], [["단어 + 단어", "bread **and** butter / big **but** light / tea **or** coffee"], ["구 + 구", "in the morning **and** at night"], ["문장 + 문장", "I called him, **but** he did not answer."]]),
   card("명령문 + or = 그렇지 않으면", "Hurry up, **or** you will miss the bus.\n서둘러, 그렇지 않으면 버스를 놓칠 거야.", "amber"),
   card("주어가 같으면 줄일 수 있어", "Tom opened the box. Tom found a toy.\n→ Tom opened the box **and** found a toy.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have a brother and a sister.", "나는 남동생 하나와 여동생 하나가 있다.", "and = 추가"),
   ex("The room is small but clean.", "방은 작지만 깨끗하다.", "but = 반대"),
   ex("You can walk or take the bus.", "걸어가거나 버스를 탈 수 있어.", "or = 선택", level="apply"),
   ex("Study hard, or you may fail.", "열심히 공부해, 그렇지 않으면 떨어질지도 몰라.", "명령문 + or", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("The test was difficult, and I finished it.", "The test was difficult, but I finished it.", "어려웠지만 끝냄 = 반대 → but."),
   cmp("Would you like milk and water? (하나만 고를 때)", "Would you like milk or water?", "고르기 → or."),
   cmp("She is kind and friendliness.", "She is kind and friendly.", "같은 종류(형용사 + 형용사)끼리."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["and = 그리고(추가)", "but = 하지만(반대)", "or = 또는(선택) / 명령문 뒤 = 그렇지 않으면", "같은 종류끼리 연결"]),
   motto("더하면 and, 반대면 but, 고르면 or!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 and, but, or 중 알맞은 것을 써 봐.  I have a brother ______ a sister.", ["and"],
     "남동생도 있고 여동생도 있음 = 추가 → and.", "and"),
  short("basic", "빈칸에 and, but, or 중 알맞은 것을 써 봐.  The test was difficult, ______ I finished it.", ["but"],
     "어려웠지만 끝냄 = 반대 → but.", "but"),
  short("basic", "빈칸에 and, but, or 중 알맞은 것을 써 봐.  Would you like milk ______ water?", ["or"],
     "둘 중 고르기 → or.", "or"),
  classify("apply", "빈칸에 들어갈 접속사로 나눠 봐.", ["I was sleepy, ___ I finished my work.", "Do you want pizza ___ pasta?", "I like cats ___ dogs.", "It is cheap ___ delicious.", "The bag is small ___ heavy."],
     {"I was sleepy, ___ I finished my work.": "but", "The bag is small ___ heavy.": "but", "Do you want pizza ___ pasta?": "or", "I like cats ___ dogs.": "and", "It is cheap ___ delicious.": "and"},
     ["and", "but", "or"],
     "졸렸지만 끝냄·작지만 무거움은 반대(but), 고르기는 or, 둘 다 좋으면 and.", "and / but / or 고르기"),
  short("apply", "두 문장을 and로 이어 한 문장으로 써 봐.  Tom opened the box. Tom found a toy.", ["Tom opened the box and found a toy.", "Tom opened the box, and he found a toy.", "Tom opened the box and he found a toy."],
     "주어가 같으니 Tom opened the box and found a toy.", "and로 문장 잇기"),
  short("apply", "'**방은 작지만 깨끗하다.**'를 영어로 써 봐.", ["The room is small but clean."],
     "small but clean (형용사 + but + 형용사).", "but 문장 만들기", tiles=["The", "room", "is", "small", "but", "clean."]),
  mc("think", "\"Hurry up, or you will miss the bus.\"에서 or의 뜻은?", ["또는", "그리고", "그렇지 않으면", "그래서"], 2,
     "명령문 뒤 or = 그렇지 않으면.", "명령문 + or"),
  err("think", "접속사가 **어색하게** 쓰인 문장은?", ["I was tired, but I kept studying.", "She is kind and friendly.", "It was sunny, but we went to the beach.", "You can walk or take the bus."], 2,
     "맑아서 해변에 간 건 반대가 아니야. and(또는 so)가 자연스러워.", "but의 뜻 확인"),
  ox("think", "\"I called him, but he did not answer.\"에서 but은 두 문장을 연결한다.", True,
     "I called him + he did not answer 두 문장을 but이 이어.", "문장 + 문장 연결"),
 ],
 writing=[
  wr("useful", "형용사", "쓸모 있는, 유용한", "a useful tool, very useful", "'useful'과 **but**을 넣어 물건 하나를 설명해 봐. (반대되는 두 성질)",
     "My ___ is old but useful.", "My pencil case is small but very useful.", "73. but = 반대"),
  wr("juice", "명사", "주스", "orange juice, a glass of juice", "'juice'와 **or**를 넣어 고르라고 묻는 질문을 쓰고, **and**로 대답해 봐.",
     "Do you want juice or ___? — I want ___ and ___.", "Do you want juice or milk? I want juice and a cookie.", "73. or = 선택 / and = 추가"),
 ],
))

# ---------------------------------------------------------------- 74
LESSONS.append(dict(
 n=74, part=11, part_title="문장 확장", title="접속사 because, so", src=f"{SRC11} · 74. 접속사 because, so, 직접 풀어 보기",
 objectives=["because 뒤에는 이유, so 뒤에는 결과가 온다는 방향을 구별할 수 있어", "결과 + because + 이유 / 이유, so + 결과 로 두 문장을 이을 수 있어", "because와 so를 한 문장에 같이 쓰지 않고, because of + 명사를 구별해"],
 cartoon=CART(74),
 cartoon_note="비가 왔어 ☔ → 집에 있었어 🏠\nI stayed home **because** it was raining. (결과 ← 이유)\nIt was raining, **so** I stayed home. (이유 → 결과)\nBecause와 so는 한 문장에 **하나만**!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("66번 Why에서 because를 배웠지? 오늘은 because와 짝꿍 **so(그래서)**를 함께 배워. 둘은 화살표 방향이 반대야!"),
  ]),
  sec("core", "핵심 개념: 이유와 결과의 방향", [
   table(["", "because", "so"], [["뜻", "~때문에", "그래서"], ["뒤에 오는 것", "**이유**", "**결과**"], ["순서", "결과 + because + 이유", "이유, so + 결과"], ["예", "I wore a coat **because it was cold**.", "It was cold, **so I wore a coat**."]]),
   rule("because 뒤는 이유, so 뒤는 결과!"),
  ]),
  sec("structure", "주의할 두 가지", [
   table(["", "문장"], [["✕", "Because it was cold, so I wore a coat."], ["○", "Because it was cold, I wore a coat."], ["○", "It was cold, so I wore a coat."]], title="① because와 so는 하나만"),
   table(["because + 문장(주어 + 동사)", "because of + 명사"], [["We canceled the game **because it rained**.", "We canceled the game **because of the rain**."]], title="② because vs because of (66번 복습)"),
   card("Because로 시작하면 쉼표", "**Because** I was tired, I went to bed early.\n이유 부분 뒤에 쉼표(,)를 찍어.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She is happy because she passed the test.", "그녀는 시험에 합격해서 행복하다.", "결과 + because + 이유"),
   ex("He was hungry, so he made a sandwich.", "그는 배가 고파서 샌드위치를 만들었다.", "이유 + so + 결과"),
   ex("Mina stayed home because she was sick.", "미나는 아파서 집에 있었다.", "because로 잇기", level="apply"),
   ex("I was thirsty, so I drank some water.", "목이 말라서 물을 좀 마셨다.", "so로 잇기", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Because I was late, so I ran.", "Because I was late, I ran. / I was late, so I ran.", "because와 so 둘 중 하나만."),
   cmp("I took an umbrella so it was raining.", "I took an umbrella because it was raining.", "비가 온 건 이유 → because."),
   cmp("The picnic was canceled because the storm.", "The picnic was canceled because of the storm.", "명사 앞은 because of."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["because + 이유 / so + 결과", "결과 + because + 이유 = 이유, so + 결과", "because와 so는 한 문장에 하나만", "because of + 명사"]),
   motto("왜? 는 because, 그래서? 는 so!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 because 또는 so를 써 봐.  I took an umbrella ______ it was raining.", ["because"],
     "비가 온 건 이유 → because.", "because = 이유"),
  short("basic", "빈칸에 because 또는 so를 써 봐.  It was raining, ______ I took an umbrella.", ["so"],
     "우산을 챙긴 건 결과 → so.", "so = 결과"),
  short("apply", "두 문장을 because로 이어 써 봐.  Mina was sick. She stayed home.", ["She stayed home because she was sick.", "Mina stayed home because she was sick.", "Because Mina was sick, she stayed home.", "Because she was sick, Mina stayed home."],
     "결과(집에 있었다) + because + 이유(아팠다).", "because로 잇기"),
  short("apply", "두 문장을 so로 이어 써 봐.  I was thirsty. I drank some water.", ["I was thirsty, so I drank some water.", "I was thirsty so I drank some water."],
     "이유 + , so + 결과.", "so로 잇기"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐. (because는 남기기)  Because I was late, so I ran.", ["Because I was late, I ran.", "I ran because I was late."],
     "because와 so를 함께 쓰지 않아. so를 빼.", "because + so ✕"),
  match("apply", "앞 문장과 알맞은 뒷부분을 이어 봐.", ["It was cold, so", "I wore a coat because", "We stayed inside because of", "He was tired, so"],
     {"It was cold, so": "I wore a coat.", "I wore a coat because": "it was cold.", "We stayed inside because of": "the rain.", "He was tired, so": "he went to bed early."},
     ["I wore a coat.", "it was cold.", "the rain.", "he went to bed early."],
     "so 뒤는 결과, because 뒤는 이유(문장), because of 뒤는 명사.", "because / so / because of"),
  classify("think", "밑줄 부분(___ 뒤)이 이유인지 결과인지 나눠 봐.", ["I was hungry, so ___ I ate bread.", "I ate bread because ___ I was hungry.", "The road was wet, so ___ we walked slowly.", "We walked slowly because ___ the road was wet."],
     {"I was hungry, so ___ I ate bread.": "결과", "The road was wet, so ___ we walked slowly.": "결과", "I ate bread because ___ I was hungry.": "이유", "We walked slowly because ___ the road was wet.": "이유"},
     ["이유", "결과"],
     "so 뒤는 늘 결과, because 뒤는 늘 이유.", "이유·결과 방향"),
  err("think", "다음 중 **틀린** 문장은?", ["She is happy because she passed the test.", "It was cold, so I wore a coat.", "Because it was cold, so I wore a coat.", "We canceled the game because of the rain."], 2,
     "because와 so를 함께 쓰면 안 돼.", "because + so ✕"),
  ox("think", "\"He wore a jacket because it was cold.\"와 \"It was cold, so he wore a jacket.\"은 같은 상황을 말한다.", True,
     "순서만 다르고 이유(추움)와 결과(재킷)는 같아.", "because ↔ so 바꾸기"),
 ],
 writing=[
  wr("storm", "명사", "폭풍, 폭풍우", "a big storm, because of the storm", "'storm'을 넣어 **because of** 또는 **so**를 쓴 문장을 써 봐. (6단어 이상)",
     "There was a storm, so ___. / ___ because of the storm.", "There was a big storm, so we stayed home.", "74. so = 결과 / because of + 명사"),
  wr("coat", "명사", "코트, 외투", "wear a coat, a warm coat", "'coat'를 넣어 **because**로 이유를 말하는 문장을 써 봐. (7단어 이상)",
     "I wore my ___ coat because ___.", "I wore my warm coat because it was snowing.", "74. 결과 + because + 이유"),
 ],
))

# ---------------------------------------------------------------- 75
LESSONS.append(dict(
 n=75, part=11, part_title="문장 확장", title="시간 접속사 when", src=f"{SRC11} · 75. 시간 접속사 when, 직접 풀어 보기",
 objectives=["when(~할 때)으로 두 문장을 시간 관계로 이을 수 있어", "when절이 앞에 오면 쉼표를 찍고, 앞뒤 어디에 와도 뜻이 같다는 걸 알아", "미래 이야기라도 when절에는 will 대신 현재형을 쓰고, 의문사 When과 접속사 when을 구별해"],
 cartoon=CART(75),
 cartoon_note="\"도착하**면** 전화할게.\" I will call you **when I arrive**. (when I will arrive ✕)\n\"언제 도착해?\" **When** will you arrive? ← 이건 질문(의문사)\n같은 when이라도 하는 일이 달라!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("64번에서 질문하는 **When(언제)**을 배웠지? 오늘은 문장 가운데에서 '**~할 때**'라는 뜻으로 두 문장을 잇는 **when**이야. 미래 이야기에서 조심할 규칙이 하나 있어!"),
  ]),
  sec("core", "핵심 개념: when = ~할 때", [
   pat([("I listen to music", "주절"), ("when", "접속사"), ("I study.", "when절")], ko="나는 공부할 때 음악을 듣는다."),
   table(["when절 위치", "예문"], [["뒤에", "The students leave the classroom **when the bell rings**."], ["앞에(쉼표!)", "**When the bell rings,** the students leave the classroom."]]),
   rule("When ~가 앞에 오면 쉼표(,)!"),
  ]),
  sec("structure", "미래라도 when절은 현재형", [
   table(["", "문장"], [["✕", "I will call you when I **will arrive**."], ["○", "I will call you when I **arrive**."], ["○", "**When she comes**, we will start dinner."]]),
   rule("when절(~할 때) 안에는 will ✕ → 현재형!"),
   table(["의문사 When(언제?)", "접속사 when(~할 때)"], [["**When** do you get up?", "I get up **when** the sun rises."], ["질문 맨 앞, 물음표", "문장 가운데나 앞, 뒤에 주어 + 동사"], ["When **will** you arrive? (will 가능)", "Call me when you **arrive**. (will ✕)"]], title="When 두 가지 구별"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("When I got home, my mother was cooking.", "내가 집에 도착했을 때 엄마는 요리하고 계셨다.", "과거 + 과거진행(39번)"),
   ex("I feel happy when I see my friends.", "나는 친구들을 볼 때 행복하다.", "현재 습관"),
   ex("Call me when you get home.", "집에 도착하면 나에게 전화해.", "명령문 + when", level="apply"),
   ex("When the rain stops, we will go outside.", "비가 그치면 우리는 밖에 나갈 거야.", "미래 → when절 현재형", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I will wait when he will come.", "I will wait when he comes.", "when절에 will ✕, he → comes."),
   cmp("When the rain stops we will go outside.", "When the rain stops, we will go outside.", "When절 뒤 쉼표."),
   cmp("When I will finish dinner, I will read.", "When I finish dinner, I will read.", "when절은 현재형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["when = ~할 때 (두 문장을 시간으로 연결)", "When절이 앞에 오면 쉼표", "미래라도 when절엔 현재형(will ✕)", "질문하는 When(언제?)과 구별"]),
   motto("~할 때의 when 안에는 will이 못 들어가!"),
  ]),
 ],
 questions=[
  short("basic", "두 문장을 when으로 이어 써 봐.  I feel happy. I see my friends.", ["I feel happy when I see my friends.", "When I see my friends, I feel happy."],
     "행복한 때 = 친구들을 볼 때. I feel happy when I see my friends.", "when으로 잇기"),
  short("basic", "괄호 안 동사를 알맞게 바꿔 써 봐.  I will wait when he ______ (come).", ["comes"],
     "when절은 미래라도 현재형, he → comes.", "when절 현재형"),
  short("apply", "'**집에 도착하면 나에게 전화해.**'를 영어로 써 봐. (get home을 써)", ["Call me when you get home."],
     "명령문 Call me + when + you get home(현재형).", "명령문 + when", tiles=["Call", "me", "when", "you", "get", "home."]),
  classify("apply", "when이 '언제?(질문)'인지 '~할 때(연결)'인지 나눠 봐.", ["When does the store open?", "I read when I have free time.", "When is your birthday?", "When I finish dinner, I read a book.", "Call me when you arrive."],
     {"When does the store open?": "언제?(질문)", "When is your birthday?": "언제?(질문)", "I read when I have free time.": "~할 때(연결)", "When I finish dinner, I read a book.": "~할 때(연결)", "Call me when you arrive.": "~할 때(연결)"},
     ["언제?(질문)", "~할 때(연결)"],
     "물음표로 끝나는 질문 맨 앞이면 의문사, 두 문장을 이으면 접속사.", "When 쓰임 구별"),
  order("apply", "조각을 순서대로 놓아 '**비가 그치면 우리는 밖에 나갈 거야.**'를 만들어 봐.", ["When the rain stops,", "we will", "go", "outside."], ["go", "outside.", "we will", "When the rain stops,"],
     "When절(쉼표) + 주절(will + 원형).", "When절 + 주절 어순"),
  err("think", "다음 중 **틀린** 문장은?", ["I will call you when I arrive.", "When she comes, we will start dinner.", "I will text you when I will get there.", "When I got home, my mom was cooking."], 2,
     "when절에는 will ✕. when I get there.", "when절 will ✕"),
  ox("think", "\"When will you arrive?\"는 질문이라서 will을 써도 된다.", True,
     "의문사 When(언제?) 질문에는 will을 쓸 수 있어. will ✕ 규칙은 '~할 때' when절에만.", "의문사 When vs 접속사 when"),
  mc("think", "쉼표(,)가 **바르게** 들어간 문장은?", ["When, the bell rings the students leave.", "When the bell rings, the students leave.", "When the bell, rings the students leave.", "When the bell rings the students, leave."], 1,
     "When절(When the bell rings)이 끝나는 곳에 쉼표.", "When절 쉼표"),
  mc("think", "\"When I got home, my mother was cooking.\"의 뜻은?", ["내가 집에 도착하면 엄마가 요리하실 거다.", "내가 집에 도착했을 때 엄마는 요리하고 계셨다.", "엄마가 요리할 때 나는 집에 도착한다.", "내가 언제 집에 왔는지 엄마가 물으셨다."], 1,
     "got(과거) + was cooking(과거진행): 도착했을 때 요리하고 계셨다.", "when 문장 해석"),
 ],
 writing=[
  wr("bell", "명사", "종, 벨", "the school bell, ring a bell", "'bell'을 넣어 **When ~, ~.** 문장을 써 봐. (쉼표 기억!)",
     "When the bell rings, ___.", "When the bell rings, we go out to the playground.", "75. When절 + 쉼표 + 주절"),
  wr("sunset", "명사", "해 질 녘, 노을", "watch the sunset, at sunset", "'sunset'을 넣어 **미래 이야기 + when절(현재형)** 문장을 써 봐.",
     "We will watch the sunset when we ___. / When I see the sunset, I will ___.", "We will watch the sunset when we arrive at the beach.", "75. 미래 + when절 현재형"),
 ],
))

# ---------------------------------------------------------------- 76
LESSONS.append(dict(
 n=76, part=11, part_title="문장 확장", title="There is / There are 활용", src=f"{SRC11} · 76. There is / There are 활용, 직접 풀어 보기",
 objectives=["단수·셀 수 없는 명사엔 There is, 복수엔 There are를 쓸 수 있어", "There isn't/aren't (any) ~, Is/Are there ~? — Yes, there is. 를 만들 수 있어", "장소에 있는 것은 There is/are, 누가 가진 것은 have로 구별해"],
 cartoon=CART(76),
 cartoon_note="\"바구니에 사과가 **있어**?\" **Are there** any apples in the basket?\n\"아니, **없어**.\" No, **there aren't**.\n\"나는 자전거가 있어.\" I **have** a bike. (가진 것 → have)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("4부(25번)에서 There is/are를 배웠지? 오늘은 **부정문·의문문**, a few·a little 같은 수량 표현, 그리고 **have와의 차이**까지 넓혀 보자."),
  ]),
  sec("core", "핵심 개념: is? are? (뒤 명사가 정해!)", [
   table(["뒤 명사", "모양", "예문"], [["하나(단수)", "There is", "There **is** a book on the desk."], ["셀 수 없음", "There is", "There **is** some milk in the fridge."], ["둘 이상(복수)", "There are", "There **are** three pencils in the box."]]),
   rule("There 뒤 be동사는 뒤에 오는 명사에 맞춰!"),
  ]),
  sec("structure", "부정문·의문문·수량·have", [
   table(["종류", "예문"], [["부정", "There **isn't** a bus stop near here. / There **aren't any** cookies in the jar."], ["의문", "**Is there** a bank near here? — Yes, there is."], ["의문", "**Are there** any apples? — No, there aren't."], ["수량", "There are **a few** chairs. / There is **a little** water."]]),
   table(["There is / are", "have"], [["장소에 무엇이 **있다**", "누가 무엇을 **가지고 있다**"], ["There is a computer in the room.", "I have a computer."]], title="There is vs have"),
   card("부정·의문엔 any", "복수·셀 수 없는 명사: There aren't **any** cookies. / Is there **any** juice?\n(긍정은 some: There is some milk.)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("There is a dog in the garden.", "정원에 개 한 마리가 있다.", "단수 → is"),
   ex("There are many students in the library.", "도서관에 학생이 많다.", "복수 → are"),
   ex("Are there two windows in the room? — Yes, there are.", "방에 창문이 두 개 있니? — 응.", "Are there ~?", level="apply"),
   ex("Is there any juice? — No, there isn't.", "주스 좀 있니? — 아니, 없어.", "any + 셀 수 없음", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("There are a cat under the chair.", "There is a cat under the chair.", "a cat(하나) → is."),
   cmp("There is five books on the shelf.", "There are five books on the shelf.", "five books(복수) → are."),
   cmp("There is a new bicycle. (내 자전거라고 말할 때)", "I have a new bicycle.", "가진 것 → have."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["There is + 단수·셀 수 없는 명사", "There are + 복수 명사", "부정: There isn't / aren't (any) / 의문: Is / Are there ~?", "장소에 있다 = There is, 가지고 있다 = have"]),
   motto("뒤에 오는 명사를 먼저 봐!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  There ______ a dog in the garden.", ["is", "are"], 0,
     "a dog(하나) → is.", "There is"),
  mc("basic", "빈칸에 알맞은 말은?  There ______ five books on the shelf.", ["is", "are"], 1,
     "five books(복수) → are.", "There are"),
  short("basic", "부정문으로 바꿔 써 봐.  There is a park near my house. → ______", ["There isn't a park near my house.", "There is not a park near my house."],
     "is 뒤에 not.", "There isn't"),
  short("apply", "의문문으로 바꿔 써 봐.  There are two windows in the room. → ______", ["Are there two windows in the room?"],
     "are를 There 앞으로.", "Are there ~?"),
  short("apply", "짧은 대답을 완성해 봐.  Is there any juice? — No, ______.", ["there isn't", "there is not"],
     "Is there ~? → No, there isn't.", "Is there 대답"),
  classify("apply", "There is와 There are 중 무엇과 쓰는지 나눠 봐.", ["some bread", "three cats", "a bank", "many students", "a little water", "a few chairs"],
     {"some bread": "There is", "a bank": "There is", "a little water": "There is", "three cats": "There are", "many students": "There are", "a few chairs": "There are"},
     ["There is", "There are"],
     "bread·water(셀 수 없음)와 a bank(하나)는 is, 복수(cats, students, chairs)는 are.", "is / are 고르기"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  There are a cat under the chair.", ["There is a cat under the chair."],
     "a cat은 하나 → is.", "There is 고치기"),
  err("think", "다음 중 **어색한** 문장은?", ["There is a computer in the room.", "I have a new bicycle.", "There is a new bicycle me.", "There are a few chairs in the room."], 2,
     "내가 가진 것은 have로: I have a new bicycle.", "There is vs have"),
  ox("think", "\"There aren't any cookies in the jar.\"는 '병 안에 쿠키가 하나도 없다'는 뜻이다.", True,
     "There aren't any ~ = ~가 하나도 없다.", "There aren't any"),
 ],
 writing=[
  wr("basket", "명사", "바구니", "a fruit basket, in the basket", "'basket'을 넣어 **There is / There are** 문장을 써 봐. (6단어 이상)",
     "There are ___ in the basket.", "There are five red apples in the basket.", "76. There are + 복수"),
  wr("bakery", "명사", "빵집", "a bakery near here, go to the bakery", "'bakery'를 넣어 **Is there ~?** 질문과 짧은 대답을 써 봐.",
     "Is there a bakery near ___? — Yes, there is.", "Is there a bakery near your school? Yes, there is.", "76. Is there ~? / Yes, there is."),
 ],
))

# ---------------------------------------------------------------- 77
LESSONS.append(dict(
 n=77, part=11, part_title="문장 확장", title="목적어가 있는 문장", src=f"{SRC11} · 77. 목적어가 있는 문장, 직접 풀어 보기",
 objectives=["'무엇을/누구를'에 해당하는 목적어를 찾을 수 있어", "목적어가 필요한 동사(read, like)와 필요 없는 동사(sleep, cry)를 구별하고, in the park 같은 말은 목적어가 아니라는 걸 알아", "be동사 뒤 보어(She is a doctor)와 일반동사 뒤 목적어(She helps a doctor)를 구별해"],
 cartoon=CART(77),
 cartoon_note="\"Tom kicked **the ball**.\" 무엇을 찼어? → the ball = **목적어**\n\"The baby cried.\" 무엇을 울었어? → ✕ 목적어 없음\n\"I know **her**.\" (she ✕, 목적어 자리엔 목적격!)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("1부에서 문장 성분(주어·동사·목적어)을 처음 봤지? 오늘은 **목적어**를 제대로 찾아보자. 동사 뒤에서 '**무엇을? 누구를?**'에 답하는 말이 목적어야."),
  ]),
  sec("core", "핵심 개념: 주어 + 동사 + 목적어", [
   pat([("The dog", "주어"), ("chased", "동사"), ("the ball.", "목적어")], ko="그 개는 공을 쫓았다."),
   rule("동사 뒤 '무엇을/누구를' = 목적어"),
   table(["문장", "목적어", "포인트"], [["I read a book.", "a book", "명사"], ["We need water.", "water", "셀 수 없는 명사도 OK"], ["I know her.", "her", "대명사는 목적격(me, him, her, us, them)"]]),
  ]),
  sec("structure", "목적어가 없는 문장, 보어와 구별", [
   table(["목적어 없음", "뒤에 붙은 말"], [["The baby sleeps.", "—"], ["The baby sleeps **in the room**.", "장소(수식어) — 목적어 ✕"], ["Birds fly **in the sky**.", "장소(수식어) — 목적어 ✕"]], title="① 목적어 없이도 완성되는 동사"),
   table(["보어", "목적어"], [["She **is** a doctor. (그녀 = 의사)", "She **helps** a doctor. (그녀가 의사를 도움)"], ["be동사 뒤, 주어를 설명", "일반동사 뒤, 동작의 대상"]], title="② 같은 a doctor, 다른 역할"),
   card("목적어가 두 개인 문장", "She gave **me** **a present**. (나에게 + 선물을)\nDad told **us** **a story**. (우리에게 + 이야기를)\ngive, send, show, tell은 '누구에게 + 무엇을'을 함께 쓸 수 있어.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Mina likes music.", "미나는 음악을 좋아한다.", "목적어 music"),
   ex("They played in the park.", "그들은 공원에서 놀았다.", "in the park = 장소, 목적어 ✕"),
   ex("My mother is a teacher.", "우리 엄마는 선생님이다.", "a teacher = 보어", level="apply"),
   ex("He loves his family.", "그는 가족을 사랑한다.", "목적어 his family", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I know she.", "I know her.", "목적어 자리엔 목적격."),
   cmp("in the park를 목적어로 착각", "in the park = 수식어(장소)", "전치사로 시작하면 목적어가 아니야."),
   cmp("She is a doctor. → a doctor = 목적어", "a doctor = 보어", "be동사 뒤는 보어."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["목적어 = 동사 뒤 '무엇을/누구를'", "대명사 목적어는 목적격(me, him, her, them)", "sleep·cry·fly처럼 목적어 없는 동사도 있어", "be동사 뒤 명사는 보어, 전치사구는 수식어"]),
   motto("무엇을? 누구를? 에 답하면 목적어!"),
  ]),
 ],
 questions=[
  mc("basic", "\"Tom kicked the ball.\"에서 목적어는?", ["Tom", "kicked", "the ball", "없음"], 2,
     "무엇을 찼어? → the ball.", "목적어 찾기"),
  mc("basic", "\"She likes him.\"에서 목적어는?", ["She", "likes", "him", "없음"], 2,
     "누구를 좋아해? → him.", "대명사 목적어"),
  short("basic", "괄호 안 말을 목적격으로 바꿔 써 봐.  I know (she). → I know ______.", ["her"],
     "목적어 자리엔 목적격 her.", "목적격 대명사"),
  classify("apply", "목적어가 있는 문장과 없는 문장으로 나눠 봐.", ["The baby cried.", "I read a book.", "Birds fly in the sky.", "We need water.", "They played in the park."],
     {"I read a book.": "목적어 있음", "We need water.": "목적어 있음", "The baby cried.": "목적어 없음", "Birds fly in the sky.": "목적어 없음", "They played in the park.": "목적어 없음"},
     ["목적어 있음", "목적어 없음"],
     "in the sky, in the park는 장소를 더하는 수식어지 목적어가 아니야.", "목적어 유무 판단"),
  match("apply", "밑줄 친 말의 역할을 이어 봐. (밑줄 = 대문자)", ["My mother is A TEACHER.", "She helps A TEACHER.", "They played IN THE PARK."],
     {"My mother is A TEACHER.": "보어", "She helps A TEACHER.": "목적어", "They played IN THE PARK.": "수식어"},
     ["보어", "목적어", "수식어"],
     "be동사 뒤 = 보어, 일반동사의 대상 = 목적어, 장소 = 수식어.", "목적어·보어·수식어"),
  short("apply", "주어진 단어로 목적어가 있는 문장을 써 봐.  (I / watch / a movie)", ["I watch a movie."],
     "주어 I + 동사 watch + 목적어 a movie.", "S + V + O", tiles=["I", "watch", "a", "movie."]),
  err("think", "설명이 **틀린** 것은?", ["\"I read a book.\"에서 a book은 목적어다.", "\"The baby sleeps in the room.\"에서 in the room은 목적어다.", "\"She is a doctor.\"에서 a doctor는 보어다.", "\"She gave me a present.\"에는 목적어가 두 개 있다."], 1,
     "in the room은 장소를 더하는 수식어야. sleep은 목적어가 필요 없어.", "수식어 vs 목적어"),
  ox("think", "\"She gave me a present.\"에서 me와 a present는 둘 다 목적어다.", True,
     "나에게(me) + 선물을(a present): give는 목적어 두 개를 가질 수 있어.", "목적어 두 개"),
  mc("think", "\"The girl opened the box carefully.\"에서 목적어는?", ["The girl", "opened", "the box", "carefully"], 2,
     "무엇을 열었어? → the box. carefully는 방법(수식어).", "목적어 찾기(수식어와 구별)"),
 ],
 writing=[
  wr("present", "명사", "선물", "give a present, a birthday present", "'present'를 넣어 **목적어가 두 개인 문장**(누구에게 + 무엇을)을 써 봐.",
     "My ___ gave me a present. 처럼!", "My aunt gave me a present for my birthday.", "77. 목적어 두 개(give 누구에게 무엇을)"),
  wr("kick", "동사", "차다", "kick a ball, kick hard", "'kick'을 넣어 **주어 + 동사 + 목적어** 문장을 쓰고, 목적어가 무엇인지 생각해 봐. (6단어 이상)",
     "My friend kicked the ___ ___.", "My friend kicked the ball over the fence.", "77. 주어 + 동사 + 목적어"),
 ],
))

# ---------------------------------------------------------------- 78
LESSONS.append(dict(
 n=78, part=11, part_title="문장 확장", title="문장 성분 구분하기", src=f"{SRC11} · 78. 문장 성분 구분하기, 단원 종합",
 objectives=["주어(S)·동사(V)·목적어(O)·보어(C)·수식어(M)를 문장에서 찾을 수 있어", "동사부터 찾는 분석 순서를 따라 할 수 있어", "품사(단어의 종류)와 문장 성분(문장 안의 역할)이 다르다는 걸 알아"],
 cartoon=CART(78),
 cartoon_note="The young girl / reads / a book / in the library.\n　　　**S**　　　　 **V**　　　**O**　　　　 **M**\n문장을 블록처럼 나눠 보자! 동사부터 찾으면 쉬워.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("11부 마지막! 문장을 **블록(성분)**으로 나눠 보는 연습이야. 긴 문장도 블록으로 나누면 뜻이 한눈에 보여."),
   table(["기호", "이름", "핵심 질문"], [["S", "주어", "누가? 무엇이?"], ["V", "동사", "무엇을 하나? 어떤 상태?"], ["O", "목적어", "누구를? 무엇을?"], ["C", "보어", "주어(목적어)가 무엇·어떤 상태?"], ["M", "수식어", "언제? 어디서? 어떻게?"]], title="문장 성분 기호"),
  ]),
  sec("core", "핵심 개념: 분석 순서 5단계", [
   pts(["① 동사(V)를 먼저 찾는다", "② 동사 앞에서 주어(S)를 찾는다", "③ '누구를/무엇을' → 목적어(O)", "④ 주어를 설명하는 말 → 보어(C)", "⑤ 시간·장소·방법 → 수식어(M)"]),
   rule("동사 먼저! 그다음 주어 → 목적어/보어 → 수식어"),
   table(["S", "V", "O / C", "M"], [["The young girl", "reads", "a book (O)", "in the library"], ["My father", "is", "kind (C)", ""], ["The children", "play", "soccer (O)", "after school"], ["The baby", "sleeps", "", "peacefully"]], title="분석 예시"),
  ]),
  sec("structure", "품사 ≠ 문장 성분", [
   table(["단어(품사)", "문장", "성분"], [["book(명사)", "I like **books**.", "목적어"], ["book(명사)", "The **book** is new.", "주어"], ["happy(형용사)", "She is **happy**.", "보어"], ["quickly(부사)", "He runs **quickly**.", "수식어"]]),
   card("성분은 묶음일 수도 있어", "The young girl 전체가 주어(S), in the library 전체가 수식어(M)야. 한 단어씩이 아니라 덩어리로 봐!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("The small dog barked loudly.", "작은 개가 시끄럽게 짖었다.", "S: The small dog / V: barked / M: loudly"),
   ex("Mina reads books every night.", "미나는 매일 밤 책을 읽는다.", "S / V / O / M"),
   ex("My brother is a student.", "내 형은 학생이다.", "S / V / C", level="apply"),
   ex("The boy kicked the ball yesterday.", "그 소년은 어제 공을 찼다.", "S / V / O / M", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("The small dog에서 dog만 주어", "The small dog 전체가 주어", "꾸미는 말까지 한 덩어리."),
   cmp("She is happy. → happy = 수식어", "happy = 보어", "주어 상태를 설명하면 보어."),
   cmp("every night = 목적어", "every night = 수식어(시간)", "언제? 에 답하면 수식어."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["S 주어, V 동사, O 목적어, C 보어, M 수식어", "동사 먼저 찾고 → 주어 → 목적어/보어 → 수식어", "품사(단어 종류) ≠ 성분(문장 속 역할)", "성분은 여러 단어 덩어리일 수 있어"]),
   motto("동사부터 찾으면 문장이 보인다!"),
  ]),
 ],
 questions=[
  mc("basic", "\"The small dog barked loudly.\"에서 주어(S)는?", ["The small dog", "dog", "barked", "loudly"], 0,
     "꾸미는 말까지 한 덩어리: The small dog.", "주어 찾기"),
  mc("basic", "\"My friends play basketball.\"에서 동사(V)는?", ["My friends", "play", "basketball", "friends"], 1,
     "하는 일 = play.", "동사 찾기"),
  short("basic", "\"The flowers are beautiful.\"에서 보어(C)를 찾아 써 봐.", ["beautiful"],
     "주어 The flowers의 상태를 설명하는 beautiful이 보어.", "보어 찾기"),
  classify("apply", "\"Mina reads books every night.\"을 성분으로 나눠 봐.", ["Mina", "reads", "books", "every night"],
     {"Mina": "S 주어", "reads": "V 동사", "books": "O 목적어", "every night": "M 수식어"},
     ["S 주어", "V 동사", "O 목적어", "C 보어", "M 수식어"],
     "누가 Mina, 한다 reads, 무엇을 books, 언제 every night.", "S V O M 분석"),
  classify("apply", "\"My brother is a student.\"를 성분으로 나눠 봐.", ["My brother", "is", "a student"],
     {"My brother": "S 주어", "is": "V 동사", "a student": "C 보어"},
     ["S 주어", "V 동사", "O 목적어", "C 보어", "M 수식어"],
     "be동사 뒤에서 주어를 설명하는 a student는 보어.", "S V C 분석"),
  order("apply", "문장 분석 순서를 차례대로 놓아 봐.", ["동사 찾기", "주어 찾기", "목적어·보어 찾기", "수식어 찾기"], ["목적어·보어 찾기", "수식어 찾기", "동사 찾기", "주어 찾기"],
     "동사 먼저 → 주어 → 목적어/보어 → 수식어.", "분석 순서"),
  err("think", "분석이 **틀린** 것은?", ["The boy(S) kicked(V) the ball(O) yesterday(M)", "Her sister(S) is(V) clever(C)", "He(S) speaks(V) slowly(O)", "We(S) watched(V) a funny movie(O)"], 2,
     "slowly는 '어떻게' 말하는지 꾸미는 수식어(M)야.", "수식어 vs 목적어"),
  ox("think", "\"I like books.\"와 \"The book is new.\"에서 book은 품사도 같고 문장 성분도 같다.", False,
     "둘 다 명사(품사 같음)지만, 앞은 목적어, 뒤는 주어(성분 다름).", "품사 ≠ 성분"),
  mc("think", "\"The baby sleeps in the room.\"에 목적어가 없는 이유로 알맞은 것은?", ["baby가 사람이 아니라서", "sleep은 '무엇을'이 필요 없는 동사이고, in the room은 장소 수식어라서", "the room이 단수라서", "현재형이라서"], 1,
     "sleep은 목적어 없이 완성되는 동사, in the room은 장소를 더하는 수식어.", "목적어 없는 이유"),
 ],
 writing=[
  wr("loudly", "부사", "큰 소리로, 시끄럽게", "laugh loudly, sing loudly", "'loudly'를 넣어 **주어 + 동사 + 수식어** 문장을 써 봐. 어느 게 수식어인지 생각해 봐! (5단어 이상)",
     "The ___ barked loudly at night.", "The baby laughed loudly at the clown.", "78. S + V + M(수식어)"),
  wr("student", "명사", "학생", "a good student, a new student", "'student'를 넣어 **S + V + C(보어)** 문장 하나와 **S + V + O(목적어)** 문장 하나를 써 봐.",
     "My cousin is a student. / The teacher helped the ___.", "My cousin is a middle school student. The teacher praised the student.", "78. S + V + C / S + V + O"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9, grammar_p10
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9, grammar_p10):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
