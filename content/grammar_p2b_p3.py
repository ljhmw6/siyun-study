# 영어 문법 11~18번 학습 콘텐츠 초안(2부 끝 관사 + 3부 대명사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_2부_명사와_관사_설명과_파트별문제.docx, 3부_대명사_설명과_파트별문제.docx (지향 제공)
# 보완: 원본 설명이 짧은 곳(the를 쓰는 4가지 경우, 무관사, her의 두 얼굴, it's/its, which/what) 표·비교·자주 하는 실수로 채움.
# 만화: 11·12번은 public/grammar(12/18 반영). 13~18번은 지향이 만드는 중(13·14 1/6, 15~17 1/11, 18 1/18까지) → N-1.png·N-2.png를 NN_1/NN_2.webp로.
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p2b_p3
from grammar_lib import *

SRC2 = "2부 명사와 관사(설명과 파트별문제).docx"
SRC3 = "3부 대명사(설명과 파트별문제).docx"
LESSONS = []

# ---------------------------------------------------------------- 11
LESSONS.append(dict(
 n=11, part=2, part_title="명사와 관사", title="정관사 the", src=f"{SRC2} · 11. 정관사 the, 11번 확인 문제",
 objectives=["처음 말할 때는 a/an, 서로 아는 '그것'을 말할 때는 the를 쓴다는 걸 알아", "the를 쓰는 4가지 경우(앞에서 말한 것·상황에서 분명한 것·하나뿐인 것·꾸밈을 받아 정해진 것)를 구분할 수 있어", "the는 단수·복수·셀 수 없는 명사 앞에 모두 올 수 있다는 걸 알아"],
 cartoon=CART(11),
 cartoon_note="동물원 표지판에 왜 **the lion**이라고 썼을까? 이 동물원에 있는 **바로 그 사자**를 가리키기 때문이야.\n**the**는 '어떤 것인지 서로 아는 특정한 것'을 말할 때 써. 만화의 the cat is sleeping.은 문장 첫 글자라서 **The** cat is sleeping.처럼 대문자로 써야 해.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 '하나의 ~'를 뜻하는 **a/an**을 배웠지? 오늘은 '**그** ~'를 뜻하는 **the**를 배울 거야."),
   t("친구에게 \"나 어제 고양이 봤어.\"라고 하면 친구는 어떤 고양이인지 몰라. 그다음 \"**그** 고양이 진짜 귀여웠어.\"라고 하면, 이제 둘 다 어떤 고양이인지 알지? 영어도 똑같아."),
   card("오늘 목표", "① a/an과 the를 구분해 ② the를 쓰는 까닭을 말할 수 있어", "indigo"),
  ]),
  sec("core", "핵심 개념: the = 서로 아는 '그것'", [
   table(["관사", "뜻", "언제 쓸까?", "예"], [["a / an", "하나의 ~ (아무거나 하나)", "처음 소개할 때", "I found **a** key."], ["the", "그 ~ (바로 그것)", "어떤 것인지 서로 알 때", "**The** key is on the desk."]]),
   rule("처음 나올 땐 a/an, 다시 나오면 the!"),
   card("the는 수를 따지지 않아", "a/an은 셀 수 있는 단수에만 쓰지만, the는 **단수·복수·셀 수 없는 명사** 앞에 모두 쓸 수 있어.\nthe book / the books / the water\n중요한 건 수가 아니라 '**바로 그것**'인지야.", "sky"),
  ]),
  sec("structure", "the를 쓰는 4가지 경우", [
   table(["경우", "예문", "뜻"], [
     ["① 앞에서 이미 말한 것", "I saw a cat. **The** cat was cute.", "고양이 한 마리를 봤다. 그 고양이는 귀여웠다."],
     ["② 상황에서 무엇인지 분명한 것", "Please close **the** door.", "(지금 이 방의) 문을 닫아 줘."],
     ["③ 세상에 하나뿐인 것", "**the** sun, **the** moon, **the** Earth, **the** sky", "태양, 달, 지구, 하늘"],
     ["④ 뒤에서 꾸밈을 받아 정해진 것", "**The** water in this bottle is cold.", "이 병 안의 물은 차갑다."]]),
   card("④번을 잘 봐", "water는 원래 셀 수 없어서 a를 못 붙여. 그런데 '**이 병 안의**' 물처럼 범위가 정해지면 the를 붙일 수 있어.\nThe students **in this room** are quiet. (이 방에 있는 학생들)", "amber"),
   fold("the 발음 (펼쳐 보기)", [t("the는 보통 [더]라고 읽지만, 모음 소리 앞에서는 [디]라고 읽어.\nthe book [더 북], the apple [디 애플]")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have a dog. The dog is white.", "나는 개 한 마리가 있다. 그 개는 하얗다.", "처음엔 a dog, 다시 말할 땐 the dog"),
   ex("The sun is hot.", "태양은 뜨겁다.", "태양은 하나뿐이라 the"),
   ex("Can you open the window?", "창문 좀 열어 줄래?", "같은 방에 있는 두 사람은 어느 창문인지 알아서 the", level="apply"),
   ex("The books on the table are mine.", "탁자 위에 있는 책들은 내 것이다.", "on the table이 어떤 책들인지 정해 줘서 the + 복수명사", level="apply"),
  ]),
  sec("compare", "헷갈리는 것", [
   cmp("I saw a bird. A bird was blue.", "I saw a bird. The bird was blue.", "두 번째에는 이미 말한 '그 새'라서 the."),
   cmp("a sun", "the sun", "태양은 세상에 하나뿐이라 the."),
   cmp("the는 하나일 때만 쓴다.", "the는 하나든 여럿이든, 셀 수 없든 쓸 수 있다.", "the는 '특정한 것인지'만 봐."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["the = '그 ~', 서로 아는 특정한 것", "처음 소개는 a/an, 다시 말할 때는 the", "하나뿐인 것(the sun, the moon, the Earth)에는 the", "꾸밈을 받아 정해진 것(the water in this cup)에도 the", "the는 단수·복수·셀 수 없는 명사에 모두 OK"]),
   motto("처음엔 a, 다시 보면 the!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 관사를 써 봐.  I saw ______ bird. The bird was blue.", ["a"],
     "새를 처음 소개할 때니까 a. 두 번째 문장에서는 이미 말한 새라서 The를 썼어.", "처음 소개 a / 다시 말할 때 the"),
  mc("basic", "the를 쓰는 까닭으로 알맞은 것은?  I bought a book yesterday. **The** book is interesting.", ["책이 하나라서", "앞 문장에서 이미 말한 바로 그 책이라서", "책이 셀 수 없는 명사라서", "book이 모음으로 시작해서"], 1,
     "앞에서 a book이라고 소개한 바로 그 책을 다시 말하니까 the를 써.", "앞에서 말한 것 → the"),
  ox("basic", "the는 셀 수 있는 단수명사 앞에만 쓸 수 있다.", False,
     "the는 단수(the book), 복수(the books), 셀 수 없는 명사(the water) 앞에 모두 쓸 수 있어.", "the와 명사의 수"),
  classify("apply", "the를 쓰는 까닭에 따라 나눠 봐.", ["the moon", "Close the door, please.", "I saw a cat. The cat was cute.", "the sky", "Turn off the light, please."],
     {"the moon": "하나뿐인 것", "the sky": "하나뿐인 것", "Close the door, please.": "상황에서 분명한 것", "Turn off the light, please.": "상황에서 분명한 것", "I saw a cat. The cat was cute.": "앞에서 말한 것"},
     ["하나뿐인 것", "상황에서 분명한 것", "앞에서 말한 것"],
     "달·하늘은 하나뿐이고, 지금 있는 방의 문·불은 상황에서 분명해. 고양이는 앞에서 a cat으로 이미 말했어.", "the를 쓰는 경우 분류"),
  err("apply", "다음 중 관사가 **틀린** 문장은?", ["The Earth is round.", "I have an apple. The apple is red.", "Look at a moon! It is so bright.", "The water in this cup is cold."], 2,
     "달(moon)은 세상에 하나뿐이라 the moon이라고 해. Look at the moon!", "하나뿐인 것에 the"),
  mc("apply", "빈칸에 알맞은 말은?  ______ students in this room are quiet.", ["A", "An", "The", "(아무것도 안 씀)"], 2,
     "'이 방에 있는' 학생들로 정해졌고 복수명사라서 The. a/an은 복수명사 앞에 못 써.", "꾸밈을 받아 정해진 것 → the"),
  short("think", "'**그 소년은 내 친구다.**'를 영어로 써 봐. (boy, my friend를 써)", ["The boy is my friend."],
     "'그 소년' = 서로 아는 특정한 소년이라 The boy. The boy is my friend.", "the로 문장 만들기", tiles=["The", "boy", "is", "my", "friend."]),
  err("think", "민호가 말했어: \"**the는 '하나'라는 뜻이라서 복수명사 앞에는 쓸 수 없어.**\" 민호의 말에서 틀린 부분은?", ["the의 뜻이 '하나'라는 부분", "'복수명사 앞에 쓸 수 없다'는 부분", "두 부분 모두 틀렸다", "틀린 곳이 없다"], 2,
     "'하나'라는 뜻은 a/an이야. the는 '그 ~'라는 뜻이고, the books처럼 복수명사 앞에도 쓸 수 있어. 그래서 두 부분 모두 틀렸어.", "a/an과 the의 뜻 구분"),
  short("think", "빈칸에 알맞은 관사를 차례로 써 봐. (빈칸 두 개를 띄어 써)\nThere is ______ apple on the table. ______ apple is green.", ["an The", "an, The", "an the"],
     "처음 소개하는 사과 하나 → an apple(모음 소리), 다시 말하는 그 사과 → The apple.", "a/an과 the 함께 쓰기"),
 ],
 writing=[
  wr("treasure", "명사", "보물", "find a treasure, the treasure box", "'treasure'를 넣어 **두 문장**을 써 봐. 첫 문장은 a treasure, 둘째 문장은 the treasure로! (각 3단어 이상)",
     "I found a treasure. The treasure is ___. 모양을 떠올려 봐.", "I found a treasure. The treasure is very old.", "11. 처음 소개 a → 다시 말할 때 the"),
  wr("planet", "명사", "행성", "a big planet, the planet Earth", "'planet'과 'the Earth'를 넣어 문장을 써 봐. (5단어 이상)",
     "The Earth is a ___ planet. 처럼 지구가 어떤 행성인지 말해 봐. Earth는 하나뿐이라 the!", "The Earth is a beautiful planet.", "11. 세상에 하나뿐인 것 → the Earth"),
 ],
))

# ---------------------------------------------------------------- 12
LESSONS.append(dict(
 n=12, part=2, part_title="명사와 관사", title="관사를 사용하지 않는 경우", src=f"{SRC2} · 12. 관사를 사용하지 않는 경우, 12번 확인 문제",
 objectives=["관사를 쓰지 않는 대표적인 경우(이름·일반적인 복수명사·일반적인 셀 수 없는 명사·과목·언어·식사·운동)를 알아", "'일반적인 것'은 관사 없이, '특정한 것'은 the를 쓴다는 걸 구분할 수 있어", "셀 수 있는 단수명사는 관사 없이 혼자 쓰지 않는다는 걸 알아(I like dog ✕)"],
 cartoon=CART(12),
 cartoon_note="Seoul, Korea, Mike처럼 **이름(고유명사)** 앞에는 a도 the도 안 붙여.\n그리고 Love is important.처럼 **눈에 안 보이는 개념**, Cats are cute.처럼 **종류 전체를 말하는 복수명사**, I have lunch.처럼 **식사** 앞에도 관사를 안 써.\n🔎 만화에서 1번 칸에 지구 그림이 있는데, 지구는 하나뿐이라 **the Earth**라고 쓰는 거 기억하지? 이름처럼 보여도 지구·태양·달은 the를 붙여.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("지금까지 a, an, the를 배웠어. 그런데 \"I like music.\", \"I study English.\"에는 관사가 하나도 없지? 영어에서는 **관사를 안 쓰는 자리**도 있어. 이걸 **무관사**라고 해."),
   card("핵심 질문", "'이건 **특정한 하나**를 말하는 걸까, 아니면 **그런 것 전체·일반**을 말하는 걸까?'", "indigo"),
  ]),
  sec("core", "핵심 개념: 관사를 안 쓰는 대표 경우", [
   table(["경우", "예문", "뜻"], [
     ["① 사람·도시·나라 이름", "**Mike** is kind. / **Seoul** is big.", "마이크는 친절하다. / 서울은 크다."],
     ["② 복수명사를 일반적으로 말할 때", "**Dogs** are friendly.", "개는 다정하다. (개라는 동물 전체)"],
     ["③ 셀 수 없는 명사를 일반적으로 말할 때", "**Water** is important. / **Love** is important.", "물은 중요하다. / 사랑은 중요하다."],
     ["④ 언어·과목", "I study **English**. / **Math** is fun.", "나는 영어를 공부한다. / 수학은 재미있다."],
     ["⑤ 식사", "We have **breakfast** at seven.", "우리는 7시에 아침을 먹는다."],
     ["⑥ 운동 경기", "I play **soccer** after school.", "나는 방과 후에 축구를 한다."]]),
   rule("일반적인 것 → 관사 없음, 특정한 그것 → the!"),
  ]),
  sec("structure", "관사가 있을 때와 없을 때", [
   table(["뜻", "바른 표현", "까닭"], [["개라는 동물 일반", "**Dogs** are friendly.", "일반적인 복수명사 → 무관사"], ["개 한 마리", "I saw **a** dog.", "셀 수 있는 단수 하나 → a"], ["그 개", "**The** dog is sleeping.", "특정한 개 → the"], ["물 일반", "**Water** is important.", "일반적인 셀 수 없는 명사 → 무관사"], ["(이 컵에 있는) 그 물", "**The** water in this cup is cold.", "특정한 물 → the"]]),
   card("주의! 단수명사는 혼자 못 다녀", "셀 수 있는 단수명사는 관사(a/the)나 my 같은 말 없이 혼자 쓰지 않아.\n'나는 개를 좋아해' → I like **dogs**. (O) / I like dog. (X)", "rose"),
   card("play 뒤를 잘 봐", "운동 경기: I play **soccer**. (관사 ✕)\n악기: I play **the piano**. (the ○) → 악기는 the를 붙이는 게 보통이야.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I like music.", "나는 음악을 좋아한다.", "음악 전체(셀 수 없음, 일반) → 관사 없음"),
   ex("Birds can fly.", "새는 날 수 있다.", "새라는 동물 전체 → 복수명사, 관사 없음"),
   ex("She speaks Korean.", "그녀는 한국어를 말한다.", "언어 → 관사 없음", level="apply"),
   ex("The milk in the fridge is cold.", "냉장고 안의 우유는 차갑다.", "'냉장고 안의' 특정한 우유 → the", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I like the dogs. (개라는 동물 전체를 좋아한다는 뜻)", "I like dogs.", "동물 전체를 일반적으로 말하면 관사 없이 복수명사."),
   cmp("She studies the English.", "She studies English.", "과목·언어에는 관사를 안 써."),
   cmp("He eats a rice.", "He eats rice.", "rice는 셀 수 없어서 a를 못 붙여."),
   cmp("I like cat.", "I like cats.", "셀 수 있는 단수명사는 혼자 쓰지 않아."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["이름(Mike, Seoul, Korea) → 관사 없음", "일반적인 복수명사(Dogs are ~) → 관사 없음", "일반적인 셀 수 없는 명사(Water, Love, Music) → 관사 없음", "언어·과목·식사·운동 → 관사 없음 (악기는 the piano)", "특정한 것이면 the, 셀 수 있는 단수 하나면 a/an"]),
   motto("일반이면 빼고, 특정이면 the!"),
  ]),
 ],
 questions=[
  classify("basic", "빈칸에 관사가 **필요한지** 나눠 봐. (필요 없음 = 아무것도 안 씀)", ["I like ___ music.", "She speaks ___ English.", "I saw ___ elephant.", "___ water in this cup is cold.", "We have ___ lunch at noon."],
     {"I like ___ music.": "필요 없음", "She speaks ___ English.": "필요 없음", "We have ___ lunch at noon.": "필요 없음", "I saw ___ elephant.": "필요함", "___ water in this cup is cold.": "필요함"},
     ["필요함", "필요 없음"],
     "음악(일반)·언어·식사에는 관사가 없어. 코끼리 한 마리는 an elephant, '이 컵 안의' 물은 The water.", "무관사 구분"),
  mc("basic", "\"Books are important.\"에 관사가 없는 까닭은?", ["특정한 책 한 권을 말해서", "책이라는 것 전체를 일반적으로 말하는 복수명사라서", "책이 셀 수 없는 명사라서", "important가 형용사라서"], 1,
     "어떤 특정한 책이 아니라 '책이라는 것' 전체를 말하니까 관사 없이 복수명사를 써.", "일반적인 복수명사 → 무관사"),
  ox("basic", "Seoul, Korea, Mike 같은 이름 앞에는 보통 a나 the를 쓰지 않는다.", True,
     "사람·도시·나라 이름(고유명사) 앞에는 보통 관사를 안 써. Seoul is big.", "고유명사 → 무관사"),
  fix("apply", "틀린 문장을 바르게 고쳐 써 봐. (학교 과목인 영어를 공부한다는 뜻)\nShe studies the English.", ["She studies English."],
     "과목·언어 앞에는 관사를 쓰지 않아. She studies English.", "과목·언어 → 무관사"),
  err("apply", "다음 중 **틀린** 문장은?", ["I play soccer after school.", "He plays the piano.", "I like dog.", "Milk is good for us."], 2,
     "dog는 셀 수 있는 단수명사라 혼자 쓰지 않아. 개를 좋아한다는 뜻이면 I like dogs.", "단수명사는 혼자 쓰지 않음"),
  match("apply", "문장과 알맞은 뜻을 이어 봐.", ["Dogs are friendly.", "I saw a dog.", "The dog is sleeping."],
     {"Dogs are friendly.": "개라는 동물 전체", "I saw a dog.": "아무 개 한 마리", "The dog is sleeping.": "서로 아는 바로 그 개"},
     ["개라는 동물 전체", "아무 개 한 마리", "서로 아는 바로 그 개"],
     "관사 없는 복수 = 전체(일반), a = 아무거나 하나, the = 특정한 그것.", "무관사·a·the 비교"),
  mc("think", "빈칸에 알맞은 말을 차례로 고른 것은?\nI drink ___ milk every morning. ___ milk in the fridge is cold.", ["a / The", "(없음) / The", "the / A", "(없음) / (없음)"], 1,
     "첫 문장은 우유 일반이라 관사 없음, 둘째 문장은 '냉장고 안의' 특정한 우유라 The.", "일반 vs 특정"),
  short("think", "'**새는 하늘을 난다.**'(새라는 동물 전체)를 영어로 써 봐. (bird, fly, sky를 써)", ["Birds fly in the sky."],
     "새 전체 → 관사 없는 복수 Birds, 하늘은 하나뿐 → the sky. Birds fly in the sky.", "무관사와 the 함께 쓰기", tiles=["Birds", "fly", "in", "the", "sky."]),
  err("think", "지수가 쓴 일기야. 관사가 **틀린** 곳은?\n① I have breakfast at seven. ② I study math. ③ After school, I play the soccer. ④ The sun is bright today.", ["①", "②", "③", "④"], 2,
     "운동 경기 앞에는 관사를 쓰지 않아. I play soccer. (태양은 하나뿐이라 the sun은 맞아.)", "운동 경기 → 무관사"),
 ],
 writing=[
  wr("science", "명사", "과학", "study science, Science is fun.", "'science'를 넣어 문장을 써 봐. 과목이니까 관사 없이! (4단어 이상)",
     "I like science because ___. 또는 Science is ___. 모양을 써 봐.", "Science is my favorite subject.", "12. 과목 이름 → 관사 없음"),
  wr("dinner", "명사", "저녁 식사", "have dinner, after dinner", "'dinner'를 넣어 내가 언제·누구와 저녁을 먹는지 문장을 써 봐. 식사니까 관사 없이! (5단어 이상)",
     "I have dinner with ___ at ___. 모양을 써 봐.", "I have dinner with my family at seven.", "12. 식사 이름 → 관사 없음"),
 ],
))

# ---------------------------------------------------------------- 13
LESSONS.append(dict(
 n=13, part=3, part_title="대명사", title="인칭대명사", src=f"{SRC3} · 13. 인칭대명사, 확인 문제",
 objectives=["대명사는 명사를 대신하는 말이라는 걸 알아", "1인칭(I, we)·2인칭(you)·3인칭(he, she, it, they)을 구분할 수 있어", "앞에서 말한 사람·사물을 알맞은 대명사로 바꿀 수 있어"],
 cartoon=CART(13),
 cartoon_note="같은 이름을 계속 말하면 어색하지? \"시윤이는 학생이야. 시윤이는 친절해.\" → \"시윤이는 학생이야. **그**는 친절해.\"\n이렇게 명사를 **대신**하는 말이 **대명사**야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("\"Mina is my friend. Mina is kind. Mina likes music.\" Mina가 세 번이나 나와서 지루하지? 두 번째부터는 **She**로 바꾸면 훨씬 자연스러워."),
   t("이렇게 **명사를 대신하는 말**을 **대명사(pronoun)**라고 해. 그중 사람이나 사물을 가리키는 I, you, he, she, it, we, they를 **인칭대명사**라고 불러."),
  ]),
  sec("core", "핵심 개념: 1·2·3인칭", [
   table(["인칭", "누구?", "하나(단수)", "둘 이상(복수)"], [["1인칭", "말하는 나", "I (나)", "we (우리)"], ["2인칭", "듣는 너", "you (너)", "you (너희)"], ["3인칭", "나·너 말고 다른 사람·것", "he (그) / she (그녀) / it (그것)", "they (그들, 그것들)"]]),
   rule("나는 1, 너는 2, 나머지는 모두 3!"),
   card("꼭 기억", "**I**는 문장 가운데 있어도 항상 대문자! → Mom and **I** are happy.\n**you**는 한 명에게도, 여러 명에게도 써. 몇 명인지는 앞뒤 내용으로 알아.", "amber"),
  ]),
  sec("structure", "명사를 대명사로 바꾸기", [
   table(["명사", "→ 대명사", "까닭"], [["Siyoon (남자아이)", "he", "남자 한 명"], ["Mina (여자아이)", "she", "여자 한 명"], ["the dog, my bag", "it", "동물·사물 하나"], ["Tom and Mina", "they", "둘 이상(나·너 없음)"], ["my brother and I", "we", "'나'가 들어 있으면 we"], ["you and Mina", "you", "'너'가 들어 있으면(나 없음) you"]]),
   card("묶음은 이렇게 생각해", "'나'가 들어 있으면 → **we**\n'나'는 없고 '너'가 들어 있으면 → **you**\n둘 다 없으면 → **they**", "sky"),
   fold("반려동물은? (펼쳐 보기)", [t("동물은 보통 it이지만, 이름을 알고 아끼는 반려동물은 he나 she로 부르기도 해.\nThis is my dog, Coco. **She** is three years old.")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Siyoon is a student. He is a student.", "시윤이는 학생이다. 그는 학생이다.", "같은 사람을 다시 말하니까 He"),
   ex("The dog is cute. It is cute.", "그 개는 귀엽다. 그것은 귀엽다.", "동물 하나 → It"),
   ex("My brother and I are friends. We are friends.", "내 남동생과 나는 친구다. 우리는 친구다.", "'나'가 들어 있으니 We", level="apply"),
   ex("Tom and Mina are here. They are here.", "톰과 미나는 여기 있다. 그들은 여기 있다.", "둘 이상 → They", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("my mom and i", "my mom and I", "I는 언제나 대문자."),
   cmp("My parents are teachers. He are teachers.", "They are teachers.", "부모님은 두 명이라 They."),
   cmp("The pencils are long. It is long.", "They are long.", "사물이라도 둘 이상이면 they."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["대명사 = 명사를 대신하는 말", "1인칭 I/we, 2인칭 you, 3인칭 he/she/it/they", "'나' 포함 → we, '너' 포함 → you, 둘 다 없음 → they", "I는 항상 대문자, you는 한 명·여러 명 모두"]),
   motto("이름이 반복되면 대명사로 바꿔!"),
  ]),
 ],
 questions=[
  match("basic", "명사를 알맞은 대명사와 이어 봐.", ["Mina", "my father", "the book", "Tom and Jake"],
     {"Mina": "she", "my father": "he", "the book": "it", "Tom and Jake": "they"}, ["he", "she", "it", "they"],
     "Mina(여자 한 명)=she, my father(남자 한 명)=he, the book(사물 하나)=it, Tom and Jake(둘 이상)=they.", "명사 → 인칭대명사"),
  mc("basic", "밑줄 친 말을 대명사로 바꾸면?  Mina is my friend. **Mina** is kind.", ["He", "She", "It", "They"], 1,
     "Mina는 여자 한 명이라 She.", "3인칭 단수 she"),
  short("basic", "빈칸에 알맞은 대명사를 써 봐.  My parents are teachers. ______ are teachers.", ["They"],
     "부모님은 두 명(복수)이고 나·너가 아니니까 They.", "3인칭 복수 they"),
  classify("apply", "몇 인칭인지 나눠 봐.", ["I", "we", "you", "she", "it", "they"],
     {"I": "1인칭", "we": "1인칭", "you": "2인칭", "she": "3인칭", "it": "3인칭", "they": "3인칭"}, ["1인칭", "2인칭", "3인칭"],
     "말하는 나(I, we)=1인칭, 듣는 너(you)=2인칭, 나머지(she, it, they)=3인칭.", "인칭 구분"),
  mc("apply", "'**My sister and I**'를 하나의 대명사로 바꾸면?", ["They", "You", "We", "She"], 2,
     "'나(I)'가 들어 있으니까 We.", "'나' 포함 → we"),
  ox("apply", "you는 한 사람에게만 쓰고, 여러 사람에게는 다른 말을 쓴다.", False,
     "you는 '너'와 '너희' 모두에 써. 몇 명인지는 앞뒤 내용으로 알아.", "you의 단수·복수"),
  err("think", "다음 중 대명사가 **틀린** 문장은?", ["My dog is small. It is cute.", "Jina and I are friends. We like art.", "The pencils are new. It is long.", "Mr. Kim is a doctor. He is kind."], 2,
     "pencils는 여러 개(복수)라서 It이 아니라 They. They are long.", "사물 복수 → they"),
  mc("think", "대문자를 **바르게** 쓴 문장은?", ["my mom and i are happy.", "My mom and i are happy.", "My mom and I are happy.", "my Mom and I are happy."], 2,
     "문장 첫 글자 My는 대문자, '나'를 뜻하는 I는 문장 가운데에서도 항상 대문자. mom은 문장 가운데라 소문자.", "I는 항상 대문자"),
  short("think", "빈칸에 알맞은 대명사를 써 봐.  Jun, you and Mina are on the same team. ______ are a good team!", ["You"],
     "'너(Jun)'와 미나를 함께 부르고 '나'는 없으니까 You(너희).", "'너' 포함 → you"),
 ],
 writing=[
  wr("classmate", "명사", "반 친구", "my classmate, new classmates", "'classmate'로 친구를 소개하고, 다음 문장은 **he 또는 she**로 시작해 봐. (두 문장, 각 3단어 이상)",
     "Jiwoo is my classmate. He/She is ___. 처럼 두 번째 문장에서 이름 대신 대명사!", "Jiwoo is my classmate. She is very funny.", "13. 이름을 he/she로 바꾸기"),
  wr("together", "부사", "함께", "play together, study together", "'together'를 넣어 나와 친구가 함께 하는 일을 써 봐. **We**로 시작! (4단어 이상)",
     "My friend and I = We. We ___ together. 모양으로!", "We play soccer together.", "13. 나를 포함한 여럿 → we"),
 ],
))

# ---------------------------------------------------------------- 14
LESSONS.append(dict(
 n=14, part=3, part_title="대명사", title="주격과 목적격", src=f"{SRC3} · 14. 주격과 목적격, 확인 문제",
 objectives=["주어 자리에는 주격(I, he, she…), 목적어 자리에는 목적격(me, him, her…)을 쓴다는 걸 알아", "주격·목적격 짝(I-me, he-him, she-her, we-us, they-them)을 말할 수 있어", "전치사(to, for, with) 뒤에도 목적격을 쓴다는 걸 알아"],
 cartoon=CART(14),
 cartoon_note="같은 '나'도 자리에 따라 모양이 바뀌어!\n**I** like Mom. (내가 좋아해 → 주격 I)\nMom loves **me**. (나를 사랑해 → 목적격 me)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("우리말은 '나**는**', '나**를**'처럼 뒤에 붙는 말(조사)을 바꾸지? 영어는 조사가 없는 대신 **단어 모양**을 바꿔. 그래서 I와 me가 따로 있어."),
   card("기억나니?", "3번에서 배운 영어 문장의 기본 순서: **주어 + 동사 + 목적어**\n주어 자리 → 주격, 목적어 자리 → 목적격", "indigo"),
  ]),
  sec("core", "핵심 개념: 주격과 목적격 짝", [
   table(["주격 (~은/는/이/가)", "목적격 (~을/를, ~에게)"], [["I (나는)", "me (나를)"], ["you (너는)", "you (너를)"], ["he (그는)", "him (그를)"], ["she (그녀는)", "her (그녀를)"], ["it (그것은)", "it (그것을)"], ["we (우리는)", "us (우리를)"], ["they (그들은)", "them (그들을)"]], note="you와 it은 모양이 같아. 자리로 구분해!"),
   rule("동사 앞 주어 자리 → 주격, 동사 뒤 목적어 자리 → 목적격"),
  ]),
  sec("structure", "목적격이 오는 두 자리", [
   pat([("She", "주어(주격)"), ("helps", "동사"), ("him", "목적어(목적격)")], ko="그녀는 그를 돕는다.", title="① 동사 뒤"),
   pat([("They", "주어(주격)"), ("play", "동사"), ("with us", "전치사 + 목적격")], ko="그들은 우리와 함께 논다.", title="② 전치사 뒤"),
   card("전치사란?", "to(~에게), for(~를 위해), with(~와 함께), about(~에 대해)처럼 명사 앞에 붙는 작은 말이야. 8부에서 자세히 배워. 오늘은 **이 말들 뒤에는 목적격**만 기억!\nto **me**, for **her**, with **them**", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I like music.", "나는 음악을 좋아한다.", "I = 좋아하는 사람(주어) → 주격", parts=[("I", "주어"), ("like", "동사"), ("music", "목적어")]),
   ex("Mom loves me.", "엄마는 나를 사랑한다.", "me = 사랑받는 대상(목적어) → 목적격", parts=[("Mom", "주어"), ("loves", "동사"), ("me", "목적어")]),
   ex("This gift is for her.", "이 선물은 그녀를 위한 것이다.", "전치사 for 뒤 → her", level="apply"),
   ex("We help them.", "우리는 그들을 돕는다.", "We(주격) … them(목적격)", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Him likes soccer.", "He likes soccer.", "주어 자리에는 주격."),
   cmp("I know she.", "I know her.", "동사 뒤 목적어 자리에는 목적격."),
   cmp("Come with I.", "Come with me.", "전치사 with 뒤에는 목적격."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["주격: I, you, he, she, it, we, they (주어 자리)", "목적격: me, you, him, her, it, us, them (목적어·전치사 뒤)", "짝 외우기: I-me, he-him, she-her, we-us, they-them", "you와 it은 모양이 같아"]),
   motto("앞은 주격, 뒤는 목적격!"),
  ]),
 ],
 questions=[
  match("basic", "주격과 목적격 짝을 이어 봐.", ["I", "he", "we", "they"],
     {"I": "me", "he": "him", "we": "us", "they": "them"}, ["me", "him", "us", "them"],
     "I-me, he-him, we-us, they-them.", "주격·목적격 짝"),
  mc("basic", "알맞은 것은?  I know (she / her).", ["she", "her"], 1,
     "know(알다) 뒤 목적어 자리라서 목적격 her.", "동사 뒤 목적격"),
  short("basic", "빈칸에 알맞은 말을 써 봐.  He likes ______. (나를)", ["me"],
     "'나를' = 목적어 자리 → me.", "목적격 me"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  This letter is for ______. (그들)", ["them"],
     "전치사 for 뒤에는 목적격 → them.", "전치사 뒤 목적격"),
  classify("apply", "\"**We** help **him**. **She** plays with **us**.\"의 굵은 대명사를 주격·목적격으로 나눠 봐.", ["We", "him", "She", "us"],
     {"We": "주격", "She": "주격", "him": "목적격", "us": "목적격"}, ["주격", "목적격"],
     "동사 앞 주어 We, She는 주격. 동사 뒤 him, 전치사 with 뒤 us는 목적격.", "주격·목적격 구분"),
  ox("apply", "you와 it은 주격과 목적격의 모양이 같다.", True,
     "You like it. / It likes you.처럼 you와 it은 자리가 바뀌어도 모양이 같아.", "you, it"),
  err("think", "다음 중 **틀린** 문장은?", ["She helps him.", "They play with us.", "Him likes pizza.", "Mom loves me."], 2,
     "주어 자리에는 주격 He를 써야 해. He likes pizza.", "주어 자리 주격"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  Can you come with I?", ["Can you come with me?"],
     "전치사 with 뒤에는 목적격 me.", "전치사 뒤 목적격 고치기"),
  short("think", "'**그들은 우리를 좋아한다.**'를 영어로 써 봐.", ["They like us."],
     "그들은(주어) → They, 우리를(목적어) → us. They like us.", "주격·목적격으로 문장 만들기", tiles=["They", "like", "us."]),
 ],
 writing=[
  wr("visit", "동사", "방문하다, 찾아가다", "visit my grandma, visit us", "'visit'를 넣어 **목적격 대명사(me, him, her, us, them)**가 들어간 문장을 써 봐. (4단어 이상)",
     "My grandma visits us on ___. / I visit him ___. 처럼 visit 뒤에 목적격!", "My cousins visit us every summer.", "14. 동사 뒤 목적어 자리 → 목적격"),
  wr("letter", "명사", "편지", "write a letter, a letter for her", "'letter'와 'for + 목적격'을 넣어 문장을 써 봐. (5단어 이상)",
     "I wrote a letter for ___. 또는 This letter is for ___. 처럼 for 뒤에 me/him/her/them!", "This letter is for her.", "14. 전치사 for 뒤 → 목적격"),
 ],
))

# ---------------------------------------------------------------- 15
LESSONS.append(dict(
 n=15, part=3, part_title="대명사", title="소유격과 소유대명사", src=f"{SRC3} · 15. 소유격과 소유대명사, 확인 문제",
 objectives=["소유격(my, your, his…)은 '누구의 ~'로 뒤에 명사가 온다는 걸 알아", "소유대명사(mine, yours, his…)는 '누구의 것'으로 혼자 쓴다는 걸 알아", "이름 + 's(Tom's)로 소유를 나타내고, its와 it's를 구분할 수 있어"],
 cartoon=CART(15),
 cartoon_note="\"이거 누구 거야?\" \"**my** pencil이야! = 이 연필은 **mine**이야!\"\n**my**는 뒤에 명사(pencil)가 꼭 따라오고, **mine**은 '내 것'이라서 혼자 써.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("\"이건 **나의** 책이야.\"와 \"이 책은 **내 것**이야.\"는 뜻이 비슷하지만 말하는 모양이 달라. 영어도 **my book**과 **mine**으로 나눠서 써."),
  ]),
  sec("core", "핵심 개념: 대명사 표 완성하기", [
   table(["주격", "목적격", "소유격 + 명사", "소유대명사"], [["I", "me", "my book (나의 책)", "mine (내 것)"], ["you", "you", "your bag (너의 가방)", "yours (네 것)"], ["he", "him", "his bike (그의 자전거)", "his (그의 것)"], ["she", "her", "her pencil (그녀의 연필)", "hers (그녀의 것)"], ["it", "it", "its tail (그것의 꼬리)", "(거의 안 씀)"], ["we", "us", "our house (우리의 집)", "ours (우리 것)"], ["they", "them", "their room (그들의 방)", "theirs (그들의 것)"]]),
   rule("소유격 + 명사 / 소유대명사는 혼자!"),
   card("이름에는 's", "사람 이름이나 명사 뒤에 **'s**를 붙이면 '~의'가 돼.\nTom**'s** book (톰의 책), the girl**'s** bag (그 소녀의 가방)", "sky"),
  ]),
  sec("structure", "헷갈리는 세 가지", [
   card("① his는 두 가지로 써", "This is **his** bike. (그의 자전거 — 소유격)\nThe bike is **his**. (그의 것 — 소유대명사)", "amber"),
   card("② her도 두 얼굴", "I know **her**. (그녀를 — 목적격: 동사 뒤)\nThis is **her** pencil. (그녀의 — 소유격: 뒤에 명사)\n→ 뒤에 명사가 오면 소유격!", "amber"),
   card("③ its와 it's", "**its** = 그것의 (The dog wags **its** tail.)\n**it's** = it is의 줄임말 (**It's** cold.)\n→ 작은 점(')이 있으면 is가 숨어 있어!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This is my book.", "이것은 나의 책이다.", "my 뒤에 book"),
   ex("This book is mine.", "이 책은 내 것이다.", "mine = my book, 뒤에 명사 없음"),
   ex("The red bag is hers.", "빨간 가방은 그녀의 것이다.", "hers 뒤에 명사 없음", level="apply"),
   ex("These are Tom's shoes.", "이것들은 톰의 신발이다.", "Tom's = 톰의", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("This is mine pencil.", "This is my pencil. / This pencil is mine.", "mine 뒤에는 명사를 안 써."),
   cmp("The bag is her.", "The bag is hers.", "'그녀의 것'은 hers."),
   cmp("The cat licks it's paw.", "The cat licks its paw.", "'그것의'는 점 없는 its."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["소유격(my, your, his, her, its, our, their) + 명사 = 누구의 ~", "소유대명사(mine, yours, his, hers, ours, theirs) = 누구의 것, 혼자 씀", "이름 + 's = ~의 (Tom's)", "its(그것의) ≠ it's(it is)"]),
   motto("my는 명사와 함께, mine은 혼자서!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  This is (my / mine) desk.", ["my", "mine"], 0,
     "뒤에 명사 desk가 있으니까 소유격 my.", "소유격 + 명사"),
  mc("basic", "알맞은 것은?  This desk is (your / yours).", ["your", "yours"], 1,
     "뒤에 명사가 없고 '네 것'이니까 yours.", "소유대명사"),
  match("basic", "소유격과 소유대명사 짝을 이어 봐.", ["my", "her", "our", "their"],
     {"my": "mine", "her": "hers", "our": "ours", "their": "theirs"}, ["mine", "hers", "ours", "theirs"],
     "my-mine, her-hers, our-ours, their-theirs.", "소유격·소유대명사 짝"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  This is her hat. The hat is ______.", ["hers"],
     "'그녀의 것' = hers. 뒤에 명사가 없어.", "소유대명사 hers"),
  short("apply", "빈칸 두 개에 알맞은 말을 차례로 띄어 써 봐. (그의)\nThat is ______ bike. The bike is ______.", ["his his", "his, his"],
     "his는 소유격(그의)과 소유대명사(그의 것) 모양이 같아.", "his의 두 쓰임"),
  classify("apply", "각 문장의 her가 무엇으로 쓰였는지 나눠 봐.", ["I like her.", "Her dog is big.", "Give her the book.", "This is her room."],
     {"I like her.": "그녀를(목적격)", "Give her the book.": "그녀를(목적격)", "Her dog is big.": "그녀의(소유격)", "This is her room.": "그녀의(소유격)"},
     ["그녀를(목적격)", "그녀의(소유격)"],
     "뒤에 명사(dog, room)가 오면 소유격, 동사 뒤에서 대상이 되면 목적격이야. Give her the book은 '그녀에게'(목적격).", "her 구분"),
  err("think", "다음 중 **틀린** 문장은?", ["The blue cap is mine.", "This is mine cap.", "Is this your cap?", "That cap is Tom's."], 1,
     "mine 뒤에는 명사를 쓰지 않아. This is my cap. 또는 This cap is mine.", "mine + 명사 ✕"),
  ox("think", "\"The dog wags **it's** tail.\"(개가 꼬리를 흔든다)은 바른 문장이다.", False,
     "'그것의'는 its야. it's는 it is의 줄임말이라 여기선 틀려. The dog wags its tail.", "its와 it's"),
  short("think", "'**이 공책은 우리 것이다.**'를 영어로 써 봐. (notebook을 써)", ["This notebook is ours."],
     "우리 것 = ours. This notebook is ours.", "소유대명사로 문장 만들기", tiles=["This", "notebook", "is", "ours."]),
 ],
 writing=[
  wr("favorite", "형용사", "가장 좋아하는", "my favorite color, her favorite food", "'favorite'를 넣어 **가족 한 명의 소유격(his/her)**을 쓴 문장을 만들어 봐. (5단어 이상)",
     "My sister's favorite ___ is ___. 또는 Her favorite food is ___.", "Her favorite food is fried chicken.", "15. 소유격(her) + 명사"),
  wr("jacket", "명사", "재킷, 웃옷", "a warm jacket, my jacket", "'jacket'을 넣어 **소유대명사(mine, yours, his, hers…)**로 끝나는 문장을 써 봐. (4단어 이상)",
     "The blue jacket is ___. 처럼 누구의 것인지 소유대명사로!", "The yellow jacket is mine.", "15. 소유대명사는 혼자 쓴다"),
 ],
))

# ---------------------------------------------------------------- 16
LESSONS.append(dict(
 n=16, part=3, part_title="대명사", title="지시대명사 this, that, these, those", src=f"{SRC3} · 16. 지시대명사, 확인 문제",
 objectives=["가까운 것은 this/these, 먼 것은 that/those를 쓴다는 걸 알아", "하나면 this/that + is, 여럿이면 these/those + are를 쓸 수 있어", "this book처럼 명사 앞에서 '이 ~'로 꾸미는 쓰임도 알아"],
 cartoon=CART(16),
 cartoon_note="손에 든 사과 하나는 **this**, 저 멀리 나무 한 그루는 **that**!\n여러 개면 가까이는 **these**, 멀리는 **those**야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("손가락으로 가리키며 \"**이것**은 뭐야?\", \"**저것**은 뭐야?\"라고 말하지? 영어에서 이렇게 무언가를 **가리키는 말**을 **지시대명사**라고 해."),
   card("두 가지를 함께 봐", "① 가까운지 먼지(거리) ② 하나인지 여럿인지(수)", "indigo"),
  ]),
  sec("core", "핵심 개념: 네 가지 지시대명사", [
   table(["", "하나(단수)", "여럿(복수)"], [["가까이", "this (이것)", "these (이것들)"], ["멀리", "that (저것)", "those (저것들)"]]),
   rule("this·that + is / these·those + are"),
   pat([("These", "가까운 여럿"), ("are", "복수 짝"), ("robots", "복수명사")], ko="이것들은 로봇이다."),
  ]),
  sec("structure", "명사 앞에서 꾸미는 쓰임", [
   table(["혼자 쓸 때", "명사 앞에서 꾸밀 때"], [["This is a book. (이것은 책이다)", "This book is fun. (이 책은 재미있다)"], ["Those are cars. (저것들은 차다)", "Those cars are fast. (저 차들은 빠르다)"]]),
   card("짝을 맞춰", "this / that 뒤에는 **단수명사**: this book, that dog\nthese / those 뒤에는 **복수명사**: these books, those dogs", "amber"),
   fold("대답할 때는? (펼쳐 보기)", [t("Is this your pen? → Yes, **it** is.\nAre those your shoes? → Yes, **they** are.\n대답에서는 this/that을 it으로, these/those를 they로 바꿔 말해.")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This is an apple.", "이것은 사과다.", "가까운 하나"),
   ex("That is a tree.", "저것은 나무다.", "먼 하나"),
   ex("These are my books.", "이것들은 나의 책들이다.", "가까운 여럿 + are", level="apply"),
   ex("Those houses are big.", "저 집들은 크다.", "those가 houses를 꾸밈", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Those is my shoes.", "Those are my shoes.", "those는 복수라 are."),
   cmp("This are apples.", "These are apples.", "여럿이면 these."),
   cmp("these book", "these books", "these 뒤에는 복수명사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["가까이: this(하나) / these(여럿)", "멀리: that(하나) / those(여럿)", "this·that is / these·those are", "this book, those cars처럼 명사 앞에서 꾸미기도 해"]),
   motto("거리와 수, 두 개를 함께 본다!"),
  ]),
 ],
 questions=[
  classify("basic", "알맞은 칸에 나눠 봐.", ["this", "that", "these", "those"],
     {"this": "가까운 하나", "that": "먼 하나", "these": "가까운 여럿", "those": "먼 여럿"}, ["가까운 하나", "먼 하나", "가까운 여럿", "먼 여럿"],
     "this-가까운 하나, that-먼 하나, these-가까운 여럿, those-먼 여럿.", "지시대명사 분류"),
  mc("basic", "멀리 있는 자동차 **여러 대**를 가리킬 때 알맞은 말은?  ______ are cars.", ["This", "That", "These", "Those"], 3,
     "멀리 + 여럿 = Those.", "those"),
  short("basic", "빈칸에 is 또는 are를 써 봐.  These ______ my books.", ["are"],
     "these는 복수라서 are.", "these + are"),
  ox("apply", "this와 these는 둘 다 가까운 것을 가리키지만, these는 둘 이상일 때 쓴다.", True,
     "this는 가까운 하나, these는 가까운 여럿이야.", "this와 these"),
  fix("apply", "어색한 부분을 고쳐 문장을 다시 써 봐.  Those is my shoes.", ["Those are my shoes."],
     "those는 복수라서 is가 아니라 are.", "those + are 고치기"),
  err("apply", "다음 중 **틀린** 것은?", ["this book", "that dog", "these pencil", "those birds"], 2,
     "these 뒤에는 복수명사가 와야 해. these pencils.", "these + 복수명사"),
  mc("think", "책상 위 내 앞에 연필이 **세 자루** 있어. 알맞은 문장은?", ["This is my pencil.", "These are my pencils.", "Those is my pencils.", "That are my pencils."], 1,
     "가까이 + 여럿 → These, 복수 → are, pencils.", "상황에 맞는 지시대명사"),
  short("think", "'**저 집들은 크다.**'를 영어로 써 봐.", ["Those houses are big."],
     "멀리 있는 여러 집 → Those houses, 복수 → are.", "those + 복수명사 문장", tiles=["Those", "houses", "are", "big."]),
  mc("think", "\"Are **these** your gloves?\"에 알맞은 대답은?", ["Yes, it is.", "Yes, they are.", "Yes, these is.", "Yes, this are."], 1,
     "these(여럿)는 대답할 때 they로 바꿔. Yes, they are.", "대답에서 these → they"),
 ],
 writing=[
  wr("photo", "명사", "사진", "take a photo, these photos", "'photo'를 넣어 **These are ~** 또는 **This is ~** 문장을 써 봐. (5단어 이상)",
     "These are photos of ___. / This is a photo of my ___.", "These are photos of my family.", "16. 가까운 것 this/these + is/are"),
  wr("mountain", "명사", "산", "a high mountain, those mountains", "'mountain'을 넣어 멀리 보이는 산을 가리키는 문장을 써 봐. **That** 또는 **Those**로 시작! (4단어 이상)",
     "That mountain is ___. / Those mountains are ___.", "Those mountains are very high.", "16. 먼 것 that/those"),
 ],
))

# ---------------------------------------------------------------- 17
LESSONS.append(dict(
 n=17, part=3, part_title="대명사", title="비인칭 주어 it", src=f"{SRC3} · 17. 비인칭 주어 it, 확인 문제",
 objectives=["날씨·시간·요일·날짜·거리·밝기를 말할 때 주어로 it을 쓴다는 걸 알아", "비인칭 주어 it은 '그것'이라고 해석하지 않는다는 걸 알아", "'그것'을 가리키는 it과 비인칭 it을 구분할 수 있어"],
 cartoon=CART(17),
 cartoon_note="\"비가 와.\" 우리말은 주어가 없어도 되지만 영어 문장은 **주어가 꼭** 있어야 해.\n그래서 날씨·시간을 말할 때는 빈 주어 자리에 **it**을 넣어. **It is rainy.** (그것은 비가 온다 ✕ → 비가 온다 ○)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("13번에서 it은 '그것'(사물·동물 하나)이라고 배웠어. 그런데 \"**It** is sunny.\"의 It은 아무것도 가리키지 않아. 그냥 **주어 자리를 채워 주는 it**이야. 이걸 **비인칭 주어 it**이라고 해."),
   card("왜 필요할까?", "영어 문장은 **주어 + 동사**가 꼭 있어야 해(3번에서 배웠지?). 그래서 주인공이 없는 날씨·시간 문장에도 it을 세워 둬.", "indigo"),
  ]),
  sec("core", "핵심 개념: it을 쓰는 자리", [
   table(["무엇을 말할 때", "예문", "뜻"], [["날씨", "It is sunny. / It is cold.", "맑다. / 춥다."], ["시간", "It is seven o'clock.", "7시다."], ["요일·날짜", "It is Monday. / It is May 5th.", "월요일이다. / 5월 5일이다."], ["거리", "It is two kilometers to the park.", "공원까지 2킬로미터다."], ["밝기·어둠", "It is dark outside.", "밖이 어둡다."]]),
   rule("비인칭 it은 '그것'이라고 해석하지 마!"),
  ]),
  sec("structure", "두 가지 it 구분하기", [
   table(["문장", "it의 정체", "해석"], [["I have a ball. It is red.", "앞의 ball을 가리킴", "그것은 빨갛다."], ["It is cold today.", "가리키는 것 없음(비인칭)", "오늘은 춥다."]]),
   card("구분 방법", "it 자리에 앞에 나온 명사를 넣어 봐. 말이 되면 '그것' it, 말이 안 되면 비인칭 it!\nThe ball is red. (O) → 그것 it\nThe ??? is cold today. → 넣을 게 없으니 비인칭 it", "amber"),
   card("It's = It is", "It's sunny. = It is sunny.\nits(그것의)와 헷갈리지 마! (15번)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("It is rainy today.", "오늘은 비가 온다.", "날씨"),
   ex("It is ten o'clock.", "10시다.", "시간"),
   ex("It is Friday today.", "오늘은 금요일이다.", "요일", level="apply"),
   ex("It is three kilometers from my house to school.", "우리 집에서 학교까지 3킬로미터다.", "거리", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Is sunny today.", "It is sunny today.", "영어는 주어를 빼면 안 돼."),
   cmp("Today is rainy.도 맞을까?", "It is rainy today.가 더 자연스러워", "날씨는 It으로 말하는 게 기본이야."),
   cmp("It is cold. → 그것은 춥다.", "It is cold. → 춥다.", "비인칭 it은 해석하지 않아."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["날씨·시간·요일·날짜·거리·밝기 → 주어 it", "비인칭 it은 해석하지 않아", "앞의 명사를 가리키는 it(그것)과 구분", "It's = It is"]),
   motto("주어가 없으면 it이 대신 선다!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 말을 써 봐.  ______ is rainy today.", ["It"],
     "날씨를 말할 때는 주어 자리에 It.", "날씨 it"),
  classify("basic", "it이 무엇을 말하는지 나눠 봐.", ["It is ten o'clock.", "It is snowy.", "It is Sunday.", "It is windy.", "It is six thirty."],
     {"It is ten o'clock.": "시간", "It is six thirty.": "시간", "It is snowy.": "날씨", "It is windy.": "날씨", "It is Sunday.": "요일"},
     ["날씨", "시간", "요일"],
     "o'clock·six thirty는 시간, snowy·windy는 날씨, Sunday는 요일.", "비인칭 it의 쓰임 분류"),
  ox("basic", "\"It is very cold.\"는 '그것은 매우 춥다'로 해석해야 한다.", False,
     "날씨를 말하는 비인칭 it이라 해석하지 않아. '매우 춥다.'", "비인칭 it 해석"),
  classify("apply", "각 문장의 It이 '그것'인지 비인칭인지 나눠 봐.", ["I have a cap. It is blue.", "It is dark outside.", "Look at my cat. It is sleeping.", "It is five o'clock."],
     {"I have a cap. It is blue.": "그것(앞의 명사)", "Look at my cat. It is sleeping.": "그것(앞의 명사)", "It is dark outside.": "비인칭", "It is five o'clock.": "비인칭"},
     ["그것(앞의 명사)", "비인칭"],
     "cap·cat을 가리키는 It은 '그것'. 밝기·시간을 말하는 It은 비인칭.", "두 가지 it 구분"),
  mc("apply", "'**오늘은 덥다.**'를 바르게 쓴 것은?", ["Is hot today.", "It is hot today.", "Its hot today.", "That hot today."], 1,
     "주어 It이 꼭 필요해. Its는 '그것의'라서 틀려.", "날씨 문장 만들기"),
  err("apply", "다음 중 **틀린** 문장은?", ["It is Monday.", "It's sunny today.", "Is two o'clock now.", "It is far from here."], 2,
     "주어가 빠졌어. It is two o'clock now.", "주어 빠뜨림 찾기"),
  mc("think", "\"It is three kilometers from my house to school.\"을 자연스럽게 해석한 것은?", ["그것은 우리 집에서 학교까지 3킬로미터이다.", "우리 집에서 학교까지 3킬로미터다.", "학교는 우리 집이다.", "3킬로미터를 걸어서 학교에 간다."], 1,
     "거리를 말하는 비인칭 it이라 '그것은'을 빼고 해석해.", "거리 it 해석"),
  short("think", "'**밖이 어둡다.**'를 영어로 써 봐. (dark, outside를 써)", ["It is dark outside.", "It's dark outside."],
     "밝기·어둠도 비인칭 it. It is dark outside.", "밝기 it 문장", tiles=["It", "is", "dark", "outside."]),
  mc("think", "'**오늘은 흐리다.**'를 바르게 쓴 것은?", ["Its cloudy today.", "It's cloudy today.", "It cloudy today.", "Is cloudy today."], 1,
     "its는 '그것의'야. It is를 줄이면 점이 있는 It's. It cloudy today.는 is가 빠졌고, Is cloudy today.는 주어가 빠졌어.", "it's와 its"),
 ],
 writing=[
  wr("weather", "명사", "날씨", "nice weather, the weather today", "오늘 날씨를 **It is ~**로 말하고, 'weather'를 넣은 문장을 하나 더 써 봐. (두 문장)",
     "It is ___ today. The weather is ___. 모양으로!", "It is sunny today. The weather is perfect for a picnic.", "17. 날씨를 말하는 비인칭 it"),
  wr("o'clock", "부사", "~시 (정각)", "at seven o'clock, It is nine o'clock.", "**It is ~ o'clock.**으로 지금 시각을 말하고, 그 시간에 하는 일을 한 문장 더 써 봐. (두 문장)",
     "It is ___ o'clock. I ___ now. 모양으로!", "It is eight o'clock. I eat breakfast now.", "17. 시간을 말하는 비인칭 it"),
 ],
))

# ---------------------------------------------------------------- 18
LESSONS.append(dict(
 n=18, part=3, part_title="대명사", title="의문대명사 who, what, which", src=f"{SRC3} · 18. 의문대명사 who, what, which, 확인 문제",
 objectives=["who는 사람, what은 사물·내용, which는 정해진 것 중 고를 때 쓴다는 걸 알아", "질문에 맞는 대답(사람·물건·고른 것)을 할 수 있어", "Who/What/Which로 시작하는 기본 질문을 만들 수 있어"],
 cartoon=CART(18),
 cartoon_note="\"**누구**야?\"는 **Who**, \"**뭐**야?\"는 **What**, \"(이 중에) **어느 거**야?\"는 **Which**!\n물어보는 대상에 따라 질문 첫 단어가 달라져.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("4번에서 Yes/No로 대답하는 의문문(Are you happy?)을 배웠지? 오늘은 '누구', '무엇', '어느 것'을 묻는 질문을 배울 거야. 이런 질문에는 Yes/No 대신 **진짜 정보**로 대답해."),
  ]),
  sec("core", "핵심 개념: who, what, which", [
   table(["의문대명사", "뜻", "무엇을 물을까?", "예"], [["Who", "누구", "사람", "Who is she? — She is my aunt."], ["What", "무엇", "사물·내용·이름·직업 (선택지 없음)", "What is this? — It is a drone."], ["Which", "어느 것", "정해진 몇 개 중 하나 고르기", "Which is yours, the red one or the blue one? — The blue one."]]),
   rule("사람이면 who, 물건·내용이면 what, 정해진 것 중 고르면 which!"),
  ]),
  sec("structure", "질문 모양과 대답", [
   pat([("Who", "의문대명사"), ("is", "be동사"), ("that boy?", "물어보는 대상")], ko="저 소년은 누구니?", title="기본 모양: 의문대명사 + is + ~?"),
   card("주어가 되는 Who/What", "Who/What이 '누가/무엇이'로 문장의 주인공이 되면 바로 동사가 와.\n**Who** teaches you English? (누가 너에게 영어를 가르치니?)\n**What** makes you happy? (무엇이 너를 행복하게 하니?)", "sky"),
   card("대답은 질문에 맞춰", "Who? → 사람으로: My teacher.\nWhat? → 물건·내용으로: A pencil.\nWhich? → 고른 것으로: The red one.\n(Yes/No로 대답하지 않아!)", "amber"),
   fold("What과 Which는 어떻게 달라? (펼쳐 보기)", [t("What do you want? → 아무거나 말해도 되는 넓은 질문\nWhich do you want, milk or juice? → 우유와 주스 중에서만 고르는 질문\n선택지가 정해져 있으면 which!")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Who is that girl?", "저 소녀는 누구니?", "사람 → Who"),
   ex("What is your name?", "너의 이름은 무엇이니?", "이름(정보) → What"),
   ex("Which is your bag, the blue one or the red one?", "파란 것과 빨간 것 중 어느 것이 네 가방이니?", "두 개 중 고르기 → Which", level="apply"),
   ex("Who likes pizza?", "누가 피자를 좋아하니?", "Who가 주어 → 바로 동사 likes", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("What is she? (누구인지 물을 때)", "Who is she?", "사람이 누구인지 물을 땐 Who."),
   cmp("Who is this? (물건을 가리키며)", "What is this?", "물건은 What."),
   cmp("Which is your bag? — Yes, it is.", "— The red one.", "의문사 질문에는 Yes/No로 대답하지 않아."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Who = 누구 (사람)", "What = 무엇 (사물·내용, 선택지 없음)", "Which = 어느 것 (정해진 것 중 고르기)", "대답은 Yes/No가 아니라 물어본 정보로"]),
   motto("사람은 who, 물건은 what, 고를 땐 which!"),
  ]),
 ],
 questions=[
  match("basic", "질문 첫 단어와 묻는 것을 이어 봐.", ["Who", "What", "Which"],
     {"Who": "사람", "What": "사물·내용", "Which": "정해진 것 중 고르기"}, ["사람", "사물·내용", "정해진 것 중 고르기"],
     "Who=사람, What=사물·내용, Which=정해진 것 중 고르기.", "의문대명사의 쓰임"),
  mc("basic", "빈칸에 알맞은 말은?  ______ is that man? — He is my uncle.", ["Who", "What", "Which"], 0,
     "대답이 사람(my uncle)이니까 Who.", "who"),
  mc("basic", "빈칸에 알맞은 말은?  ______ is this? — It is a drone.", ["Who", "What", "Which"], 1,
     "물건이 무엇인지 묻고 있으니 What.", "what"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  ______ do you want, milk or juice?", ["Which"],
     "우유와 주스, 정해진 두 개 중 고르니까 Which.", "which"),
  classify("apply", "각 질문에 어떤 의문대명사가 알맞은지 나눠 봐.", ["___ is your teacher?", "___ is in the box?", "___ is longer, the red pencil or the blue pencil?", "___ is your name?", "___ is the boy next to you?"],
     {"___ is your teacher?": "Who", "___ is the boy next to you?": "Who", "___ is in the box?": "What", "___ is your name?": "What", "___ is longer, the red pencil or the blue pencil?": "Which"},
     ["Who", "What", "Which"],
     "선생님·옆의 소년은 사람(Who), 상자 안 물건·이름은 What, 두 연필 중 고르기는 Which.", "의문대명사 고르기"),
  err("apply", "질문과 대답이 **어울리지 않는** 것은?", ["Who is she? — She is my sister.", "What is this? — It is a robot.", "Which is yours, this or that? — Yes, it is.", "Who likes apples? — Mina does."], 2,
     "Which 질문에는 Yes/No가 아니라 고른 것(This one.)으로 대답해야 해.", "의문사 질문의 대답"),
  ox("think", "\"Who teaches you English?\"에서 Who는 문장의 주어라서 바로 뒤에 동사가 왔다.", True,
     "'누가' 가르치는지 묻고 있어. Who가 주어라 바로 동사 teaches가 와.", "주어 who"),
  order("think", "단어를 순서대로 놓아 '**저 소녀는 누구니?**'를 만들어 봐.", ["Who", "is", "that", "girl?"], ["girl?", "that", "is", "Who"],
     "의문대명사 Who + is + 물어보는 대상(that girl). Who is that girl?", "의문문 어순"),
  mc("think", "질문에 대한 대답이 \"**The green one.**\"이야. 알맞은 질문은?", ["Who is your friend?", "What is your name?", "Which is your cup, the green one or the white one?", "Is this your cup?"], 2,
     "The green one.(초록색 것)은 정해진 것 중 고른 대답이라 Which 질문에 어울려.", "대답 보고 질문 고르기"),
 ],
 writing=[
  wr("hobby", "명사", "취미", "my hobby, What is your hobby?", "'hobby'를 넣어 **What으로 시작하는 질문**을 쓰고, 내 대답도 한 문장 써 봐. (두 문장)",
     "What is your hobby? — My hobby is ___.", "What is your hobby? My hobby is drawing cartoons.", "18. 내용을 묻는 What"),
  wr("choose", "동사", "고르다, 선택하다", "choose a book, choose one", "'choose'를 넣어 친구에게 **Which로 시작하는 질문**을 써 봐. 고를 것 두 개를 넣어! (6단어 이상)",
     "Which ___ do you choose, A or B? 모양으로!", "Which book do you choose, this one or that one?", "18. 정해진 것 중 고르는 Which"),
 ],
))

if __name__ == "__main__":
    seen = set()
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS], sorted(seen))
