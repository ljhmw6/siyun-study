# 영어 문법 19~25번 학습 콘텐츠 초안(4부 be동사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_4부_be동사_설명과_파트별문제.docx (지향 제공)
# 보완: 줄임말 표, not 위치, 대답에서 대명사 바꾸기, There is/are 부정·의문을 표·비교로 채움.
# 원본 오류: 25번 확인 5 "There are any books on the desk."(긍정문에 any) → 앱에서는 "There are some books ~ → Are there any books ~?"로 바로잡음.
# 만화: 19·20번은 지향이 1/18까지, 21~25번은 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p4
from grammar_lib import *

SRC4 = "4부 be동사(설명과 파트별문제).docx"
LESSONS = []

# ---------------------------------------------------------------- 19
LESSONS.append(dict(
 n=19, part=4, part_title="be동사", title="be동사의 의미와 역할", src=f"{SRC4} · 19. be동사의 의미와 역할, 확인 문제",
 objectives=["be동사(am, are, is)가 주어와 설명을 이어 주는 말이라는 걸 알아", "be동사의 세 가지 뜻(~이다, ~하다/한 상태이다, ~에 있다)을 구분할 수 있어", "be동사를 문장에 맞게 자연스럽게 해석할 수 있어"],
 cartoon=CART(19),
 cartoon_note="be동사는 **주어와 설명을 잇는 다리**야.\nHe **is** a doctor. (~이다) / She **is** happy. (~하다) / They **are** here. (~에 있다)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("지금까지 is, are를 여러 번 봤지? 이 말들을 **be동사**라고 해. 오늘부터 be동사를 제대로 공부할 거야."),
   t("run(달리다), eat(먹다) 같은 동사는 **움직임**을 말해. 그런데 be동사는 움직임이 아니라 **주어가 누구인지, 어떤지, 어디 있는지**를 이어서 설명해 줘."),
  ]),
  sec("core", "핵심 개념: be동사의 세 가지 뜻", [
   table(["be동사 뒤에 오는 말", "뜻", "예문"], [["명사 (누구·무엇)", "~이다", "He **is** a doctor. 그는 의사이다."], ["형용사 (상태·기분·모양)", "~하다, ~한 상태이다", "She **is** happy. 그녀는 행복하다."], ["장소 (어디)", "~에 있다", "They **are** at school. 그들은 학교에 있다."]]),
   rule("be동사 = 주어와 설명을 잇는 다리! 뒤를 보고 뜻을 정해."),
   pat([("The room", "주어"), ("is", "be동사(다리)"), ("clean", "상태")], ko="그 방은 깨끗하다."),
  ]),
  sec("structure", "자연스럽게 해석하기", [
   card("무조건 '이다'가 아니야", "My bag is under the desk. → 내 가방은 책상 아래**이다** ✕ → 책상 아래에 **있다** ○\nThe soup is hot. → 수프는 뜨거운 것**이다** ✕ → 수프는 **뜨겁다** ○", "amber"),
   table(["주어", "be동사"], [["I", "am"], ["He / She / It / 단수명사", "is"], ["You / We / They / 복수명사", "are"]], note="다음 시간(20번)에 자세히! 오늘은 세 가지 모양이 있다는 것만."),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am a student.", "나는 학생이다.", "뒤에 명사 → ~이다"),
   ex("The cat is cute.", "그 고양이는 귀엽다.", "뒤에 형용사 → ~하다"),
   ex("My mom is in the kitchen.", "엄마는 부엌에 있다.", "뒤에 장소 → ~에 있다", level="apply"),
   ex("The children are happy.", "아이들은 행복하다.", "children은 복수라 are", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I happy.", "I am happy.", "형용사만으로는 동사가 없어. be동사가 꼭 필요해."),
   cmp("She is run.", "She runs.", "be동사와 일반동사를 같이 쓰지 않아(진행형은 나중에)."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["be동사 = am, are, is", "명사 앞 → ~이다 / 형용사 앞 → ~하다 / 장소 앞 → ~에 있다", "be동사는 주어와 설명을 이어 주는 다리", "'I happy.'처럼 be동사를 빼먹지 않기"]),
   motto("뒤를 보면 뜻이 보인다!"),
  ]),
 ],
 questions=[
  short("basic", "문장에서 be동사를 찾아 써 봐.  My sister is kind.", ["is"],
     "주어 My sister와 kind(친절한)를 잇는 is가 be동사야.", "be동사 찾기"),
  classify("basic", "be동사가 어떤 뜻으로 쓰였는지 나눠 봐.", ["He is a pilot.", "She is sleepy.", "They are at the park.", "I am a singer.", "The water is cold.", "My shoes are under the bed."],
     {"He is a pilot.": "~이다(정체)", "I am a singer.": "~이다(정체)", "She is sleepy.": "~하다(상태)", "The water is cold.": "~하다(상태)", "They are at the park.": "~에 있다(위치)", "My shoes are under the bed.": "~에 있다(위치)"},
     ["~이다(정체)", "~하다(상태)", "~에 있다(위치)"],
     "명사(a pilot, a singer) → 정체, 형용사(sleepy, cold) → 상태, 장소(at the park, under the bed) → 위치.", "be동사의 세 가지 뜻"),
  mc("basic", "빈칸에 알맞은 말은?  I ______ a student.", ["am", "is", "are"], 0,
     "I와 짝인 be동사는 am.", "I am"),
  ox("apply", "be동사는 항상 '~이다'로만 해석한다.", False,
     "뒤에 오는 말에 따라 '~이다', '~하다', '~에 있다'로 자연스럽게 해석해.", "be동사 해석"),
  mc("apply", "\"My bag is under the desk.\"를 가장 자연스럽게 해석한 것은?", ["내 가방은 책상 아래이다.", "내 가방은 책상 아래에 있다.", "내 가방은 책상이다.", "책상은 내 가방 아래에 있다."], 1,
     "장소(under the desk) 앞의 is는 '~에 있다'.", "위치의 be동사"),
  err("apply", "다음 중 **틀린** 문장은?", ["You are kind.", "I hungry.", "The flowers are pretty.", "He is in his room."], 1,
     "be동사가 빠졌어. I am hungry.", "be동사 빠뜨림"),
  short("think", "'**아이들은 행복하다.**'를 영어로 써 봐. (children, happy를 써)", ["The children are happy.", "Children are happy."],
     "children은 복수 → are. The children are happy.", "be동사 문장 만들기", tiles=["The", "children", "are", "happy."]),
  match("think", "문장과 해석을 알맞게 이어 봐.", ["The soup is hot.", "Dad is a cook.", "Dad is in the garden."],
     {"The soup is hot.": "수프가 뜨겁다.", "Dad is a cook.": "아빠는 요리사이다.", "Dad is in the garden.": "아빠는 정원에 있다."},
     ["수프가 뜨겁다.", "아빠는 요리사이다.", "아빠는 정원에 있다."],
     "같은 is라도 뒤에 무엇이 오느냐에 따라 '~하다/~이다/~에 있다'로 달라져.", "be동사 뜻 구분"),
  err("think", "준호의 설명에서 **틀린** 것은?\n\"① am, are, is를 be동사라고 해. ② be동사는 달리기처럼 움직임을 나타내. ③ be동사 뒤에는 명사·형용사·장소가 올 수 있어.\"", ["①", "②", "③", "틀린 것 없음"], 1,
     "be동사는 움직임이 아니라 주어가 누구인지·어떤지·어디 있는지를 이어 주는 말이야.", "be동사의 역할"),
 ],
 writing=[
  wr("kitchen", "명사", "부엌", "in the kitchen, a clean kitchen", "'kitchen'을 넣어 **누가 어디에 있는지**(~에 있다) 문장을 써 봐. (5단어 이상)",
     "My ___ is in the kitchen. 모양으로!", "My dad is in the kitchen now.", "19. be동사 + 장소 = ~에 있다"),
  wr("excited", "형용사", "신이 난, 들뜬", "I am excited., excited about the trip", "'excited'를 넣어 **기분(상태)**을 말하는 문장을 써 봐. (4단어 이상)",
     "I am excited about ___. 무엇 때문에 신이 나는지!", "I am excited about the field trip.", "19. be동사 + 형용사 = ~한 상태이다"),
 ],
))

# ---------------------------------------------------------------- 20
LESSONS.append(dict(
 n=20, part=4, part_title="be동사", title="am, are, is의 구분", src=f"{SRC4} · 20. am, are, is의 구분, 확인 문제",
 objectives=["I는 am, 단수(he, she, it, 한 사람·한 개)는 is, you·복수는 are를 쓴다는 걸 알아", "you는 한 명이어도 are를 쓴다는 걸 알아", "주어가 길어도 '진짜 주어'를 찾아 be동사를 고를 수 있어"],
 cartoon=CART(20),
 cartoon_note="**I am / You are / He is / She is / It is / We are / They are**\n노래처럼 외워 두면 언제든 꺼내 쓸 수 있어!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사는 세 가지 모양(am, are, is)이 있어. 어떤 걸 쓸지는 **주어**가 정해. 주어를 보면 be동사가 보여!"),
  ]),
  sec("core", "핵심 개념: 주어별 be동사", [
   table(["주어", "be동사", "줄임말", "예문"], [["I", "am", "I'm", "I am tired."], ["he / she / it", "is", "he's / she's / it's", "He is tall."], ["단수명사 (Tom, the dog)", "is", "", "The dog is hungry."], ["you (너, 너희)", "are", "you're", "You are my friend."], ["we / they", "are", "we're / they're", "They are funny."], ["복수명사 (my friends)", "are", "", "My friends are kind."]]),
   rule("I는 am, 하나는 is, 너·여럿은 are!"),
  ]),
  sec("structure", "까다로운 주어", [
   card("① A and B는 여럿", "My brother **and** I → 두 명 → **are**\nTom **and** Mina → **are**", "amber"),
   card("② 꾸미는 말에 속지 마", "The boy **with two dogs** is kind.\n주어의 중심은 The boy(한 명) → is\ntwo dogs에 속아서 are를 쓰면 안 돼!", "rose"),
   card("③ 셀 수 없는 명사는 is", "Water **is** important. / The milk **is** cold. (6번에서 배운 셀 수 없는 명사는 하나로 취급)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am ready.", "나는 준비됐다.", "I → am"),
   ex("You are a good student.", "너는 좋은 학생이다.", "you는 한 명이어도 are"),
   ex("My brother and I are happy.", "내 남동생과 나는 행복하다.", "두 명 → are", level="apply"),
   ex("The books on the desk are mine.", "책상 위의 책들은 내 것이다.", "중심 주어 The books(복수) → are", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("You is my friend.", "You are my friend.", "you는 항상 are."),
   cmp("My mom and dad is busy.", "My mom and dad are busy.", "두 사람이면 are."),
   cmp("The girl with the cats are tall.", "The girl with the cats is tall.", "진짜 주어는 The girl(한 명)."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["I → am", "he, she, it, 단수명사, 셀 수 없는 명사 → is", "you, we, they, 복수명사, A and B → are", "꾸미는 말(with ~, on ~)을 빼고 진짜 주어를 봐"]),
   motto("주어를 보면 be동사가 보인다!"),
  ]),
 ],
 questions=[
  classify("basic", "알맞은 be동사에 따라 주어를 나눠 봐.", ["I", "she", "we", "my father", "you", "the dogs"],
     {"I": "am", "she": "is", "my father": "is", "we": "are", "you": "are", "the dogs": "are"}, ["am", "is", "are"],
     "I는 am, she·my father(한 명)는 is, we·you·the dogs는 are.", "주어별 be동사"),
  short("basic", "빈칸에 am, are, is 중 알맞은 것을 써 봐.  My mother ______ busy.", ["is"],
     "My mother는 한 명(단수) → is.", "단수명사 + is"),
  mc("basic", "빈칸에 알맞은 말은?  You ______ a good student.", ["am", "is", "are"], 2,
     "you는 한 명에게 말할 때도 are.", "you + are"),
  short("apply", "빈칸에 알맞은 be동사를 써 봐.  My brother and I ______ happy.", ["are"],
     "남동생과 나, 두 명이라 are.", "A and B + are"),
  ox("apply", "\"The boy with two dogs **are** kind.\"는 바른 문장이다.", False,
     "진짜 주어는 The boy(한 명)라서 is. with two dogs는 꾸미는 말이야.", "진짜 주어 찾기"),
  err("apply", "다음 중 **틀린** 문장은?", ["It is my pencil.", "We are classmates.", "Water are important.", "I am ten years old."], 2,
     "water는 셀 수 없는 명사라 하나로 취급해서 is. Water is important.", "셀 수 없는 명사 + is"),
  match("think", "주어와 be동사를 줄인 말을 이어 봐.", ["I am", "she is", "they are", "we are"],
     {"I am": "I'm", "she is": "she's", "they are": "they're", "we are": "we're"}, ["I'm", "she's", "they're", "we're"],
     "be동사를 줄일 때는 사라진 글자 자리에 '를 찍어.", "줄임말"),
  mc("think", "빈칸에 들어갈 be동사가 **나머지와 다른** 하나는?", ["The cats ___ sleepy.", "Jun and Mina ___ late.", "The girl in the picture ___ my cousin.", "You ___ tall."], 2,
     "The girl(한 명)이 진짜 주어라서 is. 나머지는 모두 are.", "be동사 고르기"),
  short("think", "'**그 개는 배고프다.**'를 영어로 써 봐. (dog, hungry를 써)", ["The dog is hungry."],
     "그 개(한 마리) → is. The dog is hungry.", "단수 주어 문장", tiles=["The", "dog", "is", "hungry."]),
 ],
 writing=[
  wr("brave", "형용사", "용감한", "a brave boy, You are brave.", "'brave'를 넣어 **you** 또는 **we**로 시작하는 문장을 써 봐. are를 써야 해! (3단어 이상)",
     "You are very brave. / We are brave ___. 모양으로!", "You are very brave.", "20. you, we → are"),
  wr("twins", "명사", "쌍둥이", "my twin brothers, They are twins.", "'twins'를 넣어 두 사람을 소개하는 문장을 써 봐. **A and B are ~** 모양으로! (5단어 이상)",
     "Minho and Minsu are twins. 처럼 두 이름을 and로 이어서!", "Jiho and Jimin are twins.", "20. A and B → are"),
 ],
))

# ---------------------------------------------------------------- 21
LESSONS.append(dict(
 n=21, part=4, part_title="be동사", title="be동사의 긍정문", src=f"{SRC4} · 21. be동사의 긍정문, 확인 문제",
 objectives=["주어 + be동사 + 나머지(명사·형용사·장소) 순서로 긍정문을 만들 수 있어", "I'm, you're, he's, it's 같은 줄임말을 바르게 쓸 수 있어", "주어진 단어로 be동사 문장을 완성할 수 있어"],
 cartoon=CART(21),
 cartoon_note="\"그렇다!\"라고 말하는 문장이 **긍정문**이야.\n**주어 + be동사 + 나머지** 순서만 지키면 돼. She is kind. / The pencils are in the box.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어떤 사실을 '그렇다'고 말하는 문장을 **긍정문**이라고 해. be동사 긍정문은 순서가 아주 간단해."),
  ]),
  sec("core", "핵심 개념: 긍정문 순서", [
   pat([("주어", "누가·무엇이"), ("be동사", "am/are/is"), ("나머지", "명사·형용사·장소")], ko="주어는 ~이다 / ~하다 / ~에 있다", title="기본 틀"),
   table(["주어", "be동사", "나머지", "뜻"], [["I", "am", "happy.", "나는 행복하다."], ["They", "are", "friends.", "그들은 친구다."], ["The pencils", "are", "in the box.", "연필들은 상자 안에 있다."]]),
   rule("주어가 먼저, be동사는 바로 그다음!"),
  ]),
  sec("structure", "줄임말(축약형)", [
   table(["원래", "줄임말", "원래", "줄임말"], [["I am", "I'm", "it is", "it's"], ["you are", "you're", "we are", "we're"], ["he is", "he's", "they are", "they're"], ["she is", "she's", "", ""]]),
   card("' 를 빼먹지 마", "he's(그는 ~이다)와 hes는 달라. 줄인 자리에 꼭 ' (아포스트로피)를 찍어.\nthey're(그들은 ~이다) ↔ their(그들의) 헷갈리지 말기!", "rose"),
   fold("말할 때는 줄임말이 자연스러워 (펼쳐 보기)", [t("친구와 이야기할 때는 I'm, you're를 많이 써. 글을 꼼꼼히 쓸 때는 I am처럼 풀어 써도 좋아. 둘 다 맞아!")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She is kind.", "그녀는 친절하다.", "주어 She → is"),
   ex("He's my uncle.", "그는 나의 삼촌이다.", "He's = He is"),
   ex("The dog is under the table.", "그 개는 탁자 아래에 있다.", "주어 + is + 장소", level="apply"),
   ex("We're in the same class.", "우리는 같은 반이다.", "We're = We are", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Happy I am.", "I am happy.", "주어가 먼저."),
   cmp("Theyre students.", "They're students.", "줄임말에는 '가 꼭 있어."),
   cmp("Their students. (그들은 학생이다)", "They're students.", "their는 '그들의'."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["긍정문 = 주어 + be동사 + 나머지", "나머지에는 명사·형용사·장소가 와", "줄임말: I'm, you're, he's, she's, it's, we're, they're", "they're(그들은 ~이다) ≠ their(그들의)"]),
   motto("주어 다음엔 바로 be동사!"),
  ]),
 ],
 questions=[
  short("basic", "단어를 바른 순서로 배열해 문장을 만들어 봐.", ["I am hungry."],
     "주어 I → be동사 am → 상태 hungry.", "긍정문 어순", tiles=["hungry.", "am", "I"]),
  short("basic", "빈칸에 알맞은 be동사를 써 봐.  The flowers ______ beautiful.", ["are"],
     "flowers는 복수라 are.", "복수 주어 + are"),
  match("basic", "줄임말과 원래 모양을 이어 봐.", ["I'm", "he's", "you're", "it's"],
     {"I'm": "I am", "he's": "he is", "you're": "you are", "it's": "it is"}, ["I am", "he is", "you are", "it is"],
     "' 자리에 a나 i가 숨어 있어.", "줄임말"),
  short("apply", "줄임말을 써서 다시 써 봐.  They are students. → ______ students.", ["They're"],
     "They are → They're.", "they're"),
  err("apply", "다음 중 **틀린** 문장은?", ["She's my teacher.", "Their my friends.", "It's a sunny day.", "We're ready."], 1,
     "'그들은 ~이다'는 They're. Their는 '그들의'야. They're my friends.", "they're와 their"),
  order("apply", "단어를 순서대로 놓아 '**그 개는 탁자 아래에 있다.**'를 만들어 봐.", ["The dog", "is", "under", "the table."], ["under", "is", "the table.", "The dog"],
     "주어(The dog) + be동사(is) + 장소(under the table).", "주어 + be동사 + 장소"),
  ox("think", "\"He's\"와 \"His\"는 둘 다 '그는 ~이다'라는 뜻이다.", False,
     "He's = He is(그는 ~이다), His = 그의(소유격)야.", "he's와 his"),
  classify("think", "be동사 뒤에 온 말이 무엇인지 나눠 봐.", ["She is a nurse.", "We are tired.", "The keys are in my bag.", "It is a robot.", "I am thirsty."],
     {"She is a nurse.": "명사", "It is a robot.": "명사", "We are tired.": "형용사", "I am thirsty.": "형용사", "The keys are in my bag.": "장소"},
     ["명사", "형용사", "장소"],
     "a nurse·a robot은 명사, tired·thirsty는 형용사(상태), in my bag은 장소.", "be동사 뒤에 오는 말"),
  short("think", "'**그는 나의 형이다.**'를 **줄임말**로 써 봐. (brother를 써)", ["He's my brother.", "He's my older brother.", "He's my big brother."],
     "He is → He's. He's my brother.", "줄임말 문장"),
 ],
 writing=[
  wr("thirsty", "형용사", "목마른", "I'm thirsty., a thirsty dog", "'thirsty'를 넣어 **줄임말(I'm, He's, She's…)**로 시작하는 문장을 써 봐. (4단어 이상)",
     "I'm thirsty after ___. 처럼 언제 목마른지!", "I'm thirsty after soccer practice.", "21. 줄임말 + be동사 긍정문"),
  wr("garden", "명사", "정원, 뜰", "in the garden, a small garden", "'garden'을 넣어 **주어 + be동사 + 장소** 문장을 써 봐. (5단어 이상)",
     "The flowers are in the garden. 처럼!", "My grandma is in the garden.", "21. 주어 + be동사 + 장소"),
 ],
))

# ---------------------------------------------------------------- 22
LESSONS.append(dict(
 n=22, part=4, part_title="be동사", title="be동사의 부정문", src=f"{SRC4} · 22. be동사의 부정문, 확인 문제",
 objectives=["be동사 바로 뒤에 not을 붙여 부정문을 만들 수 있어", "isn't, aren't, I'm not 줄임말을 쓸 수 있어", "not의 위치가 틀린 문장을 고칠 수 있어"],
 cartoon=CART(22),
 cartoon_note="\"아니야!\"라고 말하고 싶을 땐 be동사 **바로 뒤에 not**!\nI am **not** sleepy. / She is **not** angry. = She **isn't** angry.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("'~이 아니다', '~하지 않다', '~에 없다'처럼 **아니라고 말하는 문장**을 **부정문**이라고 해. 4번에서 잠깐 봤지? 오늘은 be동사 부정문을 확실히 익히자."),
  ]),
  sec("core", "핵심 개념: not은 be동사 바로 뒤", [
   pat([("She", "주어"), ("is", "be동사"), ("not", "부정"), ("angry.", "나머지")], ko="그녀는 화나지 않았다."),
   table(["긍정문", "부정문", "줄임말"], [["I am sleepy.", "I am not sleepy.", "I'm not sleepy."], ["He is a doctor.", "He is not a doctor.", "He isn't a doctor."], ["They are at home.", "They are not at home.", "They aren't at home."]]),
   rule("be동사 + not! (not은 be동사 뒤에 딱 붙어)"),
  ]),
  sec("structure", "줄임말 두 가지", [
   table(["원래", "줄임말 ①", "줄임말 ②"], [["is not", "isn't", "he's not / she's not"], ["are not", "aren't", "you're not / they're not"], ["am not", "(amn't ✕)", "I'm not"]]),
   card("am not은 I'm not만!", "am not은 amn't로 줄이지 않아. 꼭 **I'm not**으로!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am not tired.", "나는 피곤하지 않다.", "am + not"),
   ex("He isn't my teacher.", "그는 나의 선생님이 아니다.", "isn't = is not"),
   ex("We aren't late.", "우리는 늦지 않았다.", "aren't = are not", level="apply"),
   ex("The keys aren't in my bag.", "열쇠들은 내 가방 안에 없다.", "위치 부정 → ~에 없다", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She not is sad.", "She is not sad.", "not은 be동사 뒤."),
   cmp("I amn't hungry.", "I'm not hungry.", "am not → I'm not."),
   cmp("The boys isn't hungry.", "The boys aren't hungry.", "복수 주어는 aren't."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["부정문 = 주어 + be동사 + not + 나머지", "is not = isn't, are not = aren't, I am not = I'm not", "부정문에서도 주어에 맞는 am/are/is를 그대로", "not은 be동사 앞에 오지 않아"]),
   motto("be동사 다음에 not!"),
  ]),
 ],
 questions=[
  order("basic", "조각을 순서대로 놓아 '**그녀는 슬프지 않다.**'를 만들어 봐.", ["She", "is", "not", "sad."], ["not", "sad.", "She", "is"],
     "주어 + be동사 + not + 나머지. She is not sad.", "부정문 어순"),
  short("basic", "부정문으로 바꿔 써 봐.  He is a doctor. → ______", ["He is not a doctor.", "He isn't a doctor.", "He's not a doctor."],
     "is 뒤에 not. He is not a doctor. (= He isn't a doctor.)", "is not"),
  mc("basic", "알맞은 것은?  The boys (isn't / aren't) hungry.", ["isn't", "aren't"], 1,
     "The boys는 복수 → are not → aren't.", "aren't"),
  match("apply", "원래 말과 줄임말을 이어 봐.", ["is not", "are not", "I am not"],
     {"is not": "isn't", "are not": "aren't", "I am not": "I'm not"}, ["isn't", "aren't", "I'm not"],
     "am not은 amn't가 아니라 I'm not으로 줄여.", "부정 줄임말"),
  err("apply", "다음 중 **틀린** 문장은?", ["We aren't busy.", "It isn't cold.", "I amn't sleepy.", "She's not here."], 2,
     "am not은 amn't로 줄이지 않아. I'm not sleepy.", "I'm not"),
  fix("apply", "어순을 바르게 고쳐 문장을 다시 써 봐.  They not are at home.", ["They are not at home.", "They aren't at home.", "They're not at home."],
     "not은 be동사 뒤. They are not at home.", "not 위치 고치기"),
  ox("think", "\"My shoes aren't under the bed.\"는 '내 신발은 침대 아래에 없다'라는 뜻이다.", True,
     "장소 앞의 be동사 부정 → '~에 없다'.", "위치 부정 해석"),
  mc("think", "\"Jina is happy. But Jiho ______.\" (지호는 행복하지 않다) 빈칸에 알맞은 것은?", ["isn't happy", "aren't happy", "not is happy", "am not happy"], 0,
     "Jiho는 한 명 → is not → isn't happy.", "상황에 맞는 부정문"),
  short("think", "'**우리는 늦지 않았다.**'를 영어로 써 봐. (late를 써)", ["We are not late.", "We aren't late.", "We're not late."],
     "We + are + not + late.", "부정문 만들기", tiles=["We", "are", "not", "late."]),
 ],
 writing=[
  wr("scared", "형용사", "무서워하는, 겁먹은", "I'm not scared., scared of spiders", "'scared'를 넣어 **부정문**을 써 봐. (5단어 이상)",
     "I'm not scared of ___. 무엇이 무섭지 않은지!", "I'm not scared of the dark.", "22. be동사 + not"),
  wr("crowded", "형용사", "붐비는, 사람이 많은", "a crowded bus, The park isn't crowded.", "'crowded'를 넣어 **isn't 또는 aren't**가 들어간 문장을 써 봐. (5단어 이상)",
     "The library isn't crowded today. 처럼 어디가 붐비지 않는지!", "The playground isn't crowded today.", "22. isn't / aren't"),
 ],
))

# ---------------------------------------------------------------- 23
LESSONS.append(dict(
 n=23, part=4, part_title="be동사", title="be동사의 의문문", src=f"{SRC4} · 23. be동사의 의문문, 확인 문제",
 objectives=["be동사를 주어 앞으로 옮겨 의문문(Are you ~? Is he ~?)을 만들 수 있어", "주어에 맞는 Am/Are/Is로 질문을 시작할 수 있어", "be동사 의문문에 do를 쓰지 않는다는 걸 알아"],
 cartoon=CART(23),
 cartoon_note="질문하고 싶을 땐 be동사가 **앞으로 점프!**\nYou are happy. → **Are** you happy?\n문장 끝에는 물음표(?)를 잊지 마.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("우리말은 '너는 행복해.' → '너는 행복해**?**'처럼 끝만 올리면 질문이 돼. 영어는 **자리**를 바꿔야 질문이 돼. be동사가 주어 앞으로 가는 거야."),
  ]),
  sec("core", "핵심 개념: be동사 + 주어 ~?", [
   table(["평서문", "의문문", "뜻"], [["You are ready.", "**Are** you ready?", "너는 준비됐니?"], ["He is your brother.", "**Is** he your brother?", "그는 네 형제니?"], ["I am late.", "**Am** I late?", "내가 늦었니?"], ["They are at school.", "**Are** they at school?", "그들은 학교에 있니?"]]),
   rule("be동사를 주어 앞으로! 끝에는 ?"),
  ]),
  sec("structure", "의문문 만드는 3단계", [
   pts(["① 주어와 be동사 찾기: She **is** a student.", "② be동사를 맨 앞으로: **Is** she a student", "③ 첫 글자 대문자 + 끝에 물음표: Is she a student?"], title="She is a student. → ?"),
   card("do는 안 써!", "be동사 문장에는 do를 붙이지 않아.\nDo you are hungry? (X) → **Are you hungry?** (O)\n(do는 5부 일반동사에서 배워.)", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Are you ready?", "너는 준비됐니?", "Are + you"),
   ex("Is this your bag?", "이것은 네 가방이니?", "Is + this"),
   ex("Are the kids in the park?", "아이들은 공원에 있니?", "주어가 the kids(복수) → Are", level="apply"),
   ex("Is your mom a teacher?", "너희 엄마는 선생님이시니?", "주어 your mom(한 명) → Is", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("You are happy?", "Are you happy?", "be동사를 앞으로 옮겨야 해."),
   cmp("Do you are ready?", "Are you ready?", "be동사 의문문에 do ✕."),
   cmp("Is they tired?", "Are they tired?", "앞으로 가도 주어에 맞는 be동사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["의문문 = be동사 + 주어 + 나머지 + ?", "주어에 맞춰 Am I / Are you·we·they / Is he·she·it", "be동사 의문문에는 do를 쓰지 않아", "첫 글자는 대문자, 끝은 물음표"]),
   motto("질문은 be동사가 앞으로 점프!"),
  ]),
 ],
 questions=[
  short("basic", "의문문으로 바꿔 써 봐.  She is a student. → ______", ["Is she a student?"],
     "Is를 주어 she 앞으로. Is she a student?", "is 의문문"),
  short("basic", "빈칸에 알맞은 be동사를 써 봐.  ______ he your friend?", ["Is"],
     "주어 he → Is.", "Is + he"),
  order("basic", "조각을 순서대로 놓아 '**너는 행복하니?**'를 만들어 봐.", ["Are", "you", "happy?"], ["you", "happy?", "Are"],
     "be동사 Are가 맨 앞, 그다음 주어 you.", "의문문 어순"),
  classify("apply", "빈칸에 Is와 Are 중 무엇이 알맞은지 나눠 봐.", ["___ they tired?", "___ it your cat?", "___ Tom and Jane here?", "___ the water hot?", "___ you hungry?"],
     {"___ they tired?": "Are", "___ Tom and Jane here?": "Are", "___ you hungry?": "Are", "___ it your cat?": "Is", "___ the water hot?": "Is"},
     ["Is", "Are"],
     "they, Tom and Jane, you → Are / it, the water(셀 수 없음) → Is.", "Is와 Are 고르기"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Do you are ready?", ["Are you ready?"],
     "be동사 의문문에는 do를 쓰지 않아. Are you ready?", "do 빼기"),
  err("apply", "다음 중 **틀린** 의문문은?", ["Am I late?", "Is this your pen?", "Is they your friends?", "Are we in the same team?"], 2,
     "they는 복수라 Are. Are they your friends?", "주어에 맞는 be동사"),
  ox("think", "\"You are happy?\"처럼 끝에 물음표만 붙여도 바른 be동사 의문문이 된다.", False,
     "영어는 be동사를 주어 앞으로 옮겨야 해. Are you happy?", "의문문 만드는 법"),
  mc("think", "\"The books are on the desk.\"를 의문문으로 바르게 바꾼 것은?", ["Is the books on the desk?", "Are the books on the desk?", "The books are on the desk?", "Do the books are on the desk?"], 1,
     "주어 The books(복수) → Are를 맨 앞으로.", "복수 주어 의문문"),
  short("think", "'**너희 아빠는 집에 계시니?**'를 영어로 써 봐. (your dad, at home을 써)", ["Is your dad at home?"],
     "주어 your dad(한 명) → Is를 앞으로. Is your dad at home?", "의문문 만들기", tiles=["Is", "your", "dad", "at", "home?"]),
 ],
 writing=[
  wr("ready", "형용사", "준비된", "Are you ready?, ready for school", "'ready'를 넣어 친구에게 묻는 **be동사 의문문**을 써 봐. (4단어 이상)",
     "Are you ready for ___? 무엇을 준비했는지 물어봐!", "Are you ready for the test?", "23. be동사 + 주어 ~?"),
  wr("museum", "명사", "박물관", "a science museum, at the museum", "'museum'을 넣어 **Is로 시작하는 질문**을 써 봐. (5단어 이상)",
     "Is the museum ___? / Is your dad at the museum? 처럼!", "Is the museum open today?", "23. Is + 단수 주어 ~?"),
 ],
))

# ---------------------------------------------------------------- 24
LESSONS.append(dict(
 n=24, part=4, part_title="be동사", title="의문문에 대한 대답", src=f"{SRC4} · 24. 의문문에 대한 대답, 확인 문제",
 objectives=["Yes, 주어 + be동사. / No, 주어 + be동사 + not.으로 짧게 대답할 수 있어", "질문의 you는 대답에서 I로, 이름은 he/she로 바꿀 수 있어", "Yes, I'm.처럼 긍정 대답을 줄이면 안 된다는 걸 알아"],
 cartoon=CART(24),
 cartoon_note="\"Are you hungry?\" 하고 물으면 대답하는 사람은 **나**니까 **Yes, I am.**\n대답에서는 **누가 말하는지** 생각해서 대명사를 바꿔!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 be동사 의문문을 만들었지? 오늘은 그 질문에 **짧게 대답**하는 법을 배울 거야. Yes나 No 뒤에 **주어 + be동사**만 붙이면 돼."),
  ]),
  sec("core", "핵심 개념: 짧은 대답 모양", [
   table(["질문", "Yes 대답", "No 대답"], [["Are you happy?", "Yes, I am.", "No, I'm not."], ["Is she kind?", "Yes, she is.", "No, she isn't."], ["Are they students?", "Yes, they are.", "No, they aren't."], ["Is it your book?", "Yes, it is.", "No, it isn't."]]),
   rule("Yes, 주어 + be동사. / No, 주어 + be동사 + not."),
  ]),
  sec("structure", "대명사 바꾸기", [
   table(["질문의 주어", "대답의 주어", "예"], [["you (너)", "I", "Are you tired? — Yes, I am."], ["you (너희)", "we", "Are you classmates? — Yes, we are."], ["I (나)", "you", "Am I late? — No, you aren't."], ["Tom / my dad", "he", "Is Tom busy? — No, he isn't."], ["Mina / your mom", "she", "Is Mina here? — Yes, she is."], ["this / that / the bag", "it", "Is this your bag? — Yes, it is."], ["these / the kids", "they", "Are these yours? — Yes, they are."]]),
   card("Yes, I'm. ✕", "긍정 짧은 대답은 줄이지 않아. **Yes, I am.** / **Yes, he is.**\n부정은 줄여도 돼: No, I'm not. / No, he isn't.", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Are you a student? — Yes, I am.", "너는 학생이니? — 응, 그래.", "you → I"),
   ex("Is Tom busy? — No, he isn't.", "톰은 바쁘니? — 아니, 안 바빠.", "Tom → he"),
   ex("Am I late? — No, you aren't.", "내가 늦었니? — 아니, 안 늦었어.", "질문의 I는 상대방 → you", level="apply"),
   ex("Are these your shoes? — Yes, they are.", "이것들이 네 신발이니? — 응, 그래.", "these → they", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Are you hungry? — Yes, you are.", "— Yes, I am.", "대답하는 사람은 '나'."),
   cmp("Yes, I'm.", "Yes, I am.", "긍정 짧은 대답은 줄이지 않아."),
   cmp("Is Mina here? — Yes, Mina is.", "— Yes, she is.", "대답에서는 이름 대신 대명사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Yes, 주어 + be동사. / No, 주어 + be동사 + not.", "you → I(또는 we), I → you, 이름 → he/she, 물건 → it/they", "긍정 대답은 줄이지 않기(Yes, I am.)", "부정 대답은 isn't, aren't, I'm not"]),
   motto("대답은 '누가 말하나'부터 생각!"),
  ]),
 ],
 questions=[
  short("basic", "긍정으로 짧게 대답해 봐.  Are you a student? — Yes, ______.", ["I am"],
     "질문의 you에 대답하는 사람은 나 → Yes, I am.", "Yes, I am."),
  short("basic", "부정으로 짧게 대답해 봐.  Is Tom busy? — No, he ______.", ["isn't", "is not"],
     "Tom → he, is not → isn't.", "No, he isn't."),
  mc("basic", "\"Are you hungry?\"에 알맞은 대답은?", ["Yes, I am.", "Yes, you are.", "Yes, I'm.", "Yes, I is."], 0,
     "대답하는 나 → I am. 긍정은 줄이지 않아.", "you → I"),
  match("apply", "질문에 알맞은 대답을 이어 봐.", ["Is this your bag?", "Are Jin and Sora here?", "Is your mom a nurse?"],
     {"Is this your bag?": "Yes, it is.", "Are Jin and Sora here?": "No, they aren't.", "Is your mom a nurse?": "Yes, she is."},
     ["Yes, it is.", "No, they aren't.", "Yes, she is."],
     "this → it, Jin and Sora → they, your mom → she.", "대답의 대명사"),
  short("apply", "자연스러운 부정 대답을 써 봐.  Am I late? — No, ______.", ["you aren't", "you are not", "you're not"],
     "질문의 I는 상대방이니까 대답에서는 you. No, you aren't.", "I → you"),
  err("apply", "다음 중 **틀린** 대답은?", ["Is it cold? — Yes, it is.", "Are you ready? — Yes, I'm.", "Is he your uncle? — No, he isn't.", "Are they twins? — Yes, they are."], 1,
     "긍정 짧은 대답은 줄이지 않아. Yes, I am.", "긍정 대답 줄이지 않기"),
  ox("think", "\"Are you classmates?\"(너희는 반 친구니?)에 두 사람이 함께 대답하면 \"Yes, we are.\"라고 한다.", True,
     "질문의 you가 '너희'이고 대답하는 사람이 둘 이상이면 we.", "you(너희) → we"),
  classify("think", "대답의 주어로 알맞은 대명사를 골라 나눠 봐.", ["Is your sister tall?", "Are these cookies yours?", "Is the door open?", "Is Mr. Lee at school?"],
     {"Is your sister tall?": "she", "Are these cookies yours?": "they", "Is the door open?": "it", "Is Mr. Lee at school?": "he"},
     ["he", "she", "it", "they"],
     "your sister → she, these cookies → they, the door → it, Mr. Lee → he.", "대답에서 대명사 바꾸기"),
  mc("think", "\"Is your dog small?\" — \"______ It's very big!\" 빈칸에 알맞은 것은?", ["Yes, it is.", "No, it isn't.", "Yes, he is.", "No, I'm not."], 1,
     "뒤에서 아주 크다고 했으니 부정 대답. your dog → it. No, it isn't.", "상황에 맞는 대답"),
 ],
 writing=[
  wr("sleepy", "형용사", "졸린", "I'm sleepy., a sleepy cat", "'sleepy'를 넣어 **질문 하나와 그 대답**을 써 봐. (예: Are you ~? — Yes/No, ~.)",
     "Are you sleepy? — No, I'm not. 처럼 질문과 대답을 함께!", "Are you sleepy? No, I'm not.", "24. be동사 의문문과 짧은 대답"),
  wr("cousin", "명사", "사촌", "my cousin, Is your cousin ~?", "'cousin'을 넣어 **Is your cousin ~?** 질문과 **he/she**로 하는 대답을 써 봐.",
     "Is your cousin ___? — Yes, she is. / No, he isn't.", "Is your cousin older than you? Yes, she is.", "24. 이름·사람 → he/she로 대답"),
 ],
))

# ---------------------------------------------------------------- 25
LESSONS.append(dict(
 n=25, part=4, part_title="be동사", title="There is / There are", src=f"{SRC4} · 25. There is / There are, 확인 문제 (확인 5번 원문 'There are any books'는 바로잡음)",
 objectives=["There is + 단수·셀 수 없는 명사, There are + 복수명사로 '~이 있다'를 말할 수 있어", "There isn't / aren't 부정문, Is there / Are there 의문문을 만들 수 있어", "Yes, there is. / No, there aren't.로 짧게 대답할 수 있어"],
 cartoon=CART(25),
 cartoon_note="방 안에 무엇이 있는지 소개할 땐 **There is / There are**!\n**There is** a cat. (한 마리) / **There are** two cats. (두 마리)\n여기서 There는 '거기에'라고 해석하지 않아.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("\"책상 위에 책이 한 권 **있어**.\" 이렇게 무엇이 **있다**고 소개할 때 영어는 **There is / There are**로 시작해. be동사 4부의 마지막 내용이야!"),
  ]),
  sec("core", "핵심 개념: is와 are는 뒤의 명사가 정해", [
   table(["모양", "뒤에 오는 말", "예문", "뜻"], [["There is", "단수명사", "There is a book on the desk.", "책상 위에 책 한 권이 있다."], ["There is", "셀 수 없는 명사", "There is some water in the bottle.", "병 안에 물이 조금 있다."], ["There are", "복수명사", "There are three apples on the table.", "탁자 위에 사과 세 개가 있다."]]),
   rule("뒤에 오는 명사가 하나(또는 셀 수 없음)면 is, 여럿이면 are!"),
   pat([("There", "(해석 안 함)"), ("are", "be동사"), ("two cats", "있는 것"), ("in the room", "장소")], ko="방에 고양이 두 마리가 있다."),
  ]),
  sec("structure", "부정문·의문문·대답", [
   table(["종류", "만드는 법", "예"], [["부정문", "There is/are + not", "There isn't a park near my house. / There aren't any eggs."], ["의문문", "Is/Are + there ~?", "Is there a bank near here? / Are there any books on the desk?"], ["대답", "Yes, there is/are. / No, there isn't/aren't.", "Are there any books? — Yes, there are."]]),
   card("some과 any", "긍정문: There are **some** books. (책이 몇 권 있다)\n부정문·의문문: There aren't **any** books. / Are there **any** books?\n→ any는 주로 부정문·의문문에!", "amber"),
   fold("there의 두 얼굴 (펼쳐 보기)", [t("There is a cat. → 고양이가 있다 (there 해석 ✕)\nThe cat is over **there**. → 고양이가 **저기에** 있다 (장소 there)")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("There is a dog in the garden.", "정원에 개 한 마리가 있다.", "a dog(하나) → is"),
   ex("There are five pencils in my bag.", "내 가방에 연필 다섯 자루가 있다.", "pencils(여럿) → are"),
   ex("There is some juice in the glass.", "유리잔에 주스가 조금 있다.", "juice(셀 수 없음) → is", level="apply"),
   ex("Are there any students in the room? — No, there aren't.", "교실에 학생이 있니? — 아니, 없어.", "의문문과 대답", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("There are a cat.", "There is a cat.", "하나면 is."),
   cmp("There is three books.", "There are three books.", "여럿이면 are."),
   cmp("There are some waters.", "There is some water.", "water는 셀 수 없어서 is + water."),
   cmp("There are any books on the desk.", "There are some books on the desk.", "긍정문에는 보통 some."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["There is + 단수명사 / 셀 수 없는 명사", "There are + 복수명사", "부정: There isn't / aren't, 의문: Is there / Are there ~?", "대답: Yes, there is/are. / No, there isn't/aren't.", "There는 '거기'라고 해석하지 않아"]),
   motto("하나면 is, 여럿이면 are, 있다고 말할 땐 There!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 것은?  There ______ a dog in the garden.", ["is", "are"], 0,
     "a dog(한 마리) → is.", "There is + 단수"),
  short("basic", "빈칸에 is 또는 are를 써 봐.  There ______ five pencils in my bag.", ["are"],
     "five pencils(여럿) → are.", "There are + 복수"),
  classify("basic", "There is와 There are 중 무엇이 알맞은지 나눠 봐.", ["___ some juice in the glass.", "___ four chairs in the room.", "___ a clock on the wall.", "___ many stars in the sky.", "___ a little milk in the cup."],
     {"___ some juice in the glass.": "There is", "___ a clock on the wall.": "There is", "___ a little milk in the cup.": "There is", "___ four chairs in the room.": "There are", "___ many stars in the sky.": "There are"},
     ["There is", "There are"],
     "juice·milk(셀 수 없음)와 a clock(하나) → There is, chairs·stars(여럿) → There are.", "There is/are 고르기"),
  short("apply", "부정문으로 바꿔 써 봐.  There is a park near my house. → ______", ["There is not a park near my house.", "There isn't a park near my house."],
     "is 뒤에 not. There isn't a park near my house.", "There is 부정문"),
  order("apply", "조각을 순서대로 놓아 '**책상 위에 책이 (좀) 있니?**'를 만들어 봐.", ["Are", "there", "any books", "on the desk?"], ["any books", "on the desk?", "there", "Are"],
     "의문문은 Are + there + any 명사 + 장소?", "There are 의문문"),
  short("apply", "긍정으로 짧게 대답해 봐.  Are there three students in the room? — Yes, ______.", ["there are"],
     "Are there ~?의 긍정 대답은 Yes, there are.", "There 의문문 대답"),
  err("think", "다음 중 **틀린** 문장은?", ["There is some water in the cup.", "There are two cats under the table.", "There is three bananas in the box.", "Is there a bank near here?"], 2,
     "three bananas는 여럿이라 There are three bananas.", "There is/are 오류"),
  ox("think", "\"There are two pictures on the wall.\"은 '거기에 두 그림이 벽 위에 있다'로 해석해야 한다.", False,
     "There is/are의 There는 해석하지 않아. '벽에 그림 두 개가 있다.'", "There 해석"),
  short("think", "'**우리 반에는 학생이 스무 명 있다.**'를 영어로 써 봐. (twenty students, in my class를 써)", ["There are twenty students in my class."],
     "스무 명(여럿) → There are. There are twenty students in my class.", "There are 문장 만들기", tiles=["There", "are", "twenty", "students", "in", "my", "class."]),
 ],
 writing=[
  wr("playground", "명사", "놀이터, 운동장", "on the playground, a big playground", "'playground'를 넣어 **There is 또는 There are** 문장을 써 봐. (6단어 이상)",
     "There are many kids on the playground. / There is a slide in the playground.", "There are many children on the playground.", "25. There is/are + 장소"),
  wr("refrigerator", "명사", "냉장고", "in the refrigerator, a big refrigerator", "'refrigerator'를 넣어 냉장고 안에 **무엇이 있는지·없는지** 써 봐. 셀 수 없는 음식이면 is! (6단어 이상)",
     "There is some milk in the refrigerator. / There aren't any eggs in the refrigerator.", "There is some cheese in the refrigerator.", "25. There is + 셀 수 없는 명사"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3
    for L in grammar_p2b_p3.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
