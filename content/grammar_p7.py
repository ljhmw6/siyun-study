# 영어 문법 43~49번 학습 콘텐츠 초안(7부 형용사와 부사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_7부_형용사와_부사_설명과_파트별문제.docx (지향 제공)
# 보완: 15번 소유격과 겹치는 45번은 '소유형용사 + 명사' 자리 규칙(관사와 같이 쓰지 않기, 수에 따라 안 바뀜, its/it's)으로 다지기.
#   원본 44번 확인 3 "I want something cold?"(물음표만 다른 문제)는 뜻이 불분명해서 '-thing + 형용사 어순' 문제로 바꿈.
#   48번 lately 예문(현재완료 haven't seen)은 아직 안 배운 시제라 빼고 hard/hardly만 다룸.
# 만화: 43~49번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p7
from grammar_lib import *

SRC7 = "7부 형용사와 부사(설명과 파트별문제).docx"
LESSONS = []

# ---------------------------------------------------------------- 43
LESSONS.append(dict(
 n=43, part=7, part_title="형용사와 부사", title="형용사의 개념", src=f"{SRC7} · 43. 형용사의 개념, 세부 내용 확인 문제",
 objectives=["형용사는 사람·사물의 색깔·크기·모양·감정·성격 같은 특징을 나타내는 말이라는 걸 알아", "명사(이름)와 형용사(특징)를 구분할 수 있어", "문장에서 형용사를 찾을 수 있어"],
 cartoon=CART(43),
 cartoon_note="그냥 \"사과\"보다 \"**빨간** 사과\", \"**커다란** 사과\"라고 하면 더 잘 보이지?\n이렇게 명사가 **어떤지** 알려 주는 말이 **형용사**야. a **red** apple, a **big** house",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("7부에서는 다른 말을 **꾸며 주는 말** 두 가지, **형용사**와 **부사**를 배워."),
   table(["", "무엇을 꾸밀까?", "어떤 질문에 답할까?", "예"], [["형용사", "명사(사람·물건)", "어떤 ~?", "a **cute** cat / The cat is **cute**."], ["부사", "동사·형용사·다른 부사", "어떻게? 언제? 어디서? 얼마나?", "run **quickly** / **very** cute"]], title="7부 미리 보기"),
  ]),
  sec("core", "핵심 개념: 형용사가 나타내는 것", [
   table(["종류", "형용사", "예"], [["색깔", "red, blue, black", "a **red** apple"], ["크기", "big, small, tall, long", "a **big** house"], ["모양", "round, square", "a **round** table"], ["감정", "happy, sad, excited", "a **happy** child"], ["성격", "kind, funny, quiet", "a **kind** teacher"], ["상태·느낌", "hot, cold, new, old, interesting", "a **cold** drink"]]),
   rule("명사가 '어떤지' 알려 주면 형용사!"),
  ]),
  sec("structure", "명사와 형용사 구별", [
   table(["명사(이름)", "형용사(특징)", "함께 쓰면"], [["book (책)", "interesting (재미있는)", "an interesting book"], ["flower (꽃)", "beautiful (아름다운)", "a beautiful flower"], ["drink (음료)", "cold (차가운)", "a cold drink"]]),
   card("형용사를 두 개 써도 돼", "She has a **small, round** box. (작고 둥근 상자)\na **big red** ball (크고 빨간 공)", "sky"),
   card("a/an은 형용사 소리를 봐", "an apple → a **red** apple / a book → an **interesting** book\n10번에서 배운 것처럼 바로 뒤 단어의 첫소리로 골라!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("The tall boy is kind.", "그 키 큰 소년은 친절하다.", "형용사: tall, kind"),
   ex("I have a new bike.", "나는 새 자전거가 있다.", "new가 bike를 꾸밈"),
   ex("The boy is excited.", "그 소년은 신이 나 있다.", "excited = 감정", level="apply"),
   ex("It's an old castle.", "그것은 오래된 성이다.", "old가 모음 소리라 an", level="apply"),
  ]),
  sec("compare", "헷갈리는 것", [
   cmp("happiness(행복)는 형용사", "happiness는 명사, happy(행복한)가 형용사", "이름이면 명사, 특징이면 형용사."),
   cmp("a interesting book", "an interesting book", "a/an은 바로 뒤 형용사의 소리로."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["형용사 = 명사의 특징(색깔·크기·모양·감정·성격·상태)", "명사는 이름, 형용사는 그 이름이 '어떤지'", "형용사 여러 개를 함께 쓸 수 있어", "a/an은 바로 뒤 단어 소리로"]),
   motto("어떤 ~? 하고 물어서 답하면 형용사!"),
  ]),
 ],
 questions=[
  classify("basic", "명사와 형용사로 나눠 봐.", ["table", "beautiful", "school", "happy", "cold", "flower"],
     {"table": "명사", "school": "명사", "flower": "명사", "beautiful": "형용사", "happy": "형용사", "cold": "형용사"}, ["명사", "형용사"],
     "table, school, flower는 이름(명사), beautiful, happy, cold는 특징(형용사).", "명사·형용사 구분"),
  mc("basic", "빈칸에 알맞은 말은?  a ______ dog", ["cute", "run", "quickly", "happiness"], 0,
     "dog가 어떤지 꾸미는 형용사 cute.", "형용사 + 명사"),
  short("basic", "문장에서 형용사를 **두 개** 찾아 띄어 써 봐.  The tall boy is kind.", ["tall kind", "tall, kind", "kind tall"],
     "tall(키 큰)은 boy를, kind(친절한)는 주어의 성격을 나타내.", "형용사 찾기"),
  match("apply", "형용사와 나타내는 특징을 이어 봐.", ["round", "excited", "quiet", "tall"],
     {"round": "모양", "excited": "감정", "quiet": "성격", "tall": "크기"}, ["모양", "감정", "성격", "크기"],
     "round 모양, excited 감정, quiet 성격, tall 크기.", "형용사의 종류"),
  err("apply", "다음 중 **틀린** 표현은?", ["a red apple", "a old house", "an interesting book", "a big red ball"], 1,
     "old는 모음 소리로 시작하니 an old house.", "형용사 앞 a/an"),
  ox("apply", "\"a cold drink\"에서 형용사는 drink이다.", False,
     "drink(음료)는 명사, cold(차가운)가 형용사야.", "명사·형용사 구별"),
  short("think", "'**나는 재미있는 책 한 권을 읽었다.**'를 영어로 써 봐. (read의 과거 read, interesting, book을 써)", ["I read an interesting book."],
     "interesting이 모음 소리라 an. I read an interesting book.", "형용사 넣어 문장 만들기", tiles=["I", "read", "an", "interesting", "book."]),
  err("think", "하준이의 설명에서 **틀린** 것은?\n\"① 형용사는 명사가 어떤지 알려 줘. ② happy, kind, red는 형용사야. ③ happiness도 '행복한'이라는 뜻의 형용사야.\"", ["①", "②", "③", "틀린 것 없음"], 2,
     "happiness는 '행복'이라는 이름(명사)이야. '행복한'은 happy.", "명사와 형용사 혼동"),
  mc("think", "빈칸에 들어갈 수 **없는** 말은?  She has a ______ cat.", ["small", "white", "lazy", "slowly"], 3,
     "slowly(천천히)는 부사라서 명사 cat을 꾸밀 수 없어.", "형용사 vs 부사 맛보기"),
 ],
 writing=[
  wr("colorful", "형용사", "알록달록한, 다채로운", "a colorful kite, colorful flowers", "'colorful'을 넣어 **형용사 + 명사**가 들어간 문장을 써 봐. (5단어 이상)",
     "I have a colorful ___. / There are colorful ___ in the garden.", "My sister drew a colorful rainbow.", "43. 형용사가 명사를 꾸밈"),
  wr("curious", "형용사", "호기심이 많은, 궁금한", "a curious cat, curious about space", "'curious'를 넣어 나 또는 친구를 설명하는 문장을 써 봐. (5단어 이상)",
     "I am curious about ___. 무엇이 궁금한지!", "I am very curious about black holes.", "43. 형용사(감정·성격)"),
 ],
))

# ---------------------------------------------------------------- 44
LESSONS.append(dict(
 n=44, part=7, part_title="형용사와 부사", title="형용사의 위치와 역할", src=f"{SRC7} · 44. 형용사의 위치와 역할, 세부 내용 확인 문제",
 objectives=["형용사가 명사 앞(a red apple)에서 꾸미거나 be동사 뒤(The sky is blue.)에서 주어를 설명한다는 걸 알아", "something, someone 같은 말은 형용사가 뒤에 온다는 걸 알아", "일반동사를 꾸밀 때는 형용사가 아니라 부사를 쓴다는 걸 알아"],
 cartoon=CART(44),
 cartoon_note="형용사가 설 수 있는 두 자리!\n① 명사 **앞**: a **blue** sky\n② be동사 **뒤**: The sky is **blue**.\n그리고 특별한 자리: something **cold** (차가운 무언가)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제 형용사가 무엇인지 배웠지? 오늘은 형용사가 문장 **어디에** 서는지 배울 거야. 자리를 알면 문장을 훨씬 정확하게 만들 수 있어."),
  ]),
  sec("core", "핵심 개념: 형용사의 두 자리", [
   table(["자리", "모양", "예문", "역할"], [["① 명사 앞", "(a/the) + 형용사 + 명사", "a **red** apple / an **interesting** book", "명사를 꾸밈"], ["② be동사 뒤", "주어 + be동사 + 형용사", "The sky is **blue**. / I was **tired**.", "주어의 상태 설명"]]),
   rule("명사 앞에서 꾸미거나, be동사 뒤에서 설명하거나!"),
  ]),
  sec("structure", "특별한 자리와 주의할 점", [
   card("-thing, -one 뒤", "something, anything, nothing, someone은 형용사가 **뒤**에 와.\nI want something **cold**. (차가운 무언가)\nShe met someone **famous**. (유명한 누군가)", "sky"),
   card("우리말과 반대 순서 아니야", "영어도 형용사 + 명사: a **pretty** dress (예쁜 드레스)\ndress pretty ✕", "amber"),
   card("일반동사 뒤는 부사", "The flower is **beautiful**. (be동사 뒤 → 형용사 ○)\nShe sings **beautifully**. (일반동사 → 부사)\nShe sings beautiful. ✕ — 48번에서 자세히!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("a big red ball", "크고 빨간 공", "형용사 두 개가 명사 앞"),
   ex("My friends are kind.", "내 친구들은 친절하다.", "be동사 뒤 → 주어 설명"),
   ex("The room is quiet.", "그 방은 조용하다.", "quiet가 주어 The room의 상태", level="apply"),
   ex("I want something sweet.", "나는 단 무언가를 원한다.", "something + 형용사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("a dress pretty", "a pretty dress", "형용사는 명사 앞."),
   cmp("cold something", "something cold", "-thing은 형용사가 뒤."),
   cmp("He runs quick.", "He runs quickly. / He is quick.", "일반동사는 부사로, be동사 뒤는 형용사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["① 명사 앞: a red apple (꾸밈)", "② be동사 뒤: The apple is red. (설명)", "-thing/-one + 형용사: something cold", "일반동사를 꾸밀 땐 부사(sing beautifully)"]),
   motto("형용사는 명사 앞 또는 be동사 뒤!"),
  ]),
 ],
 questions=[
  short("basic", "조각을 바른 순서로 놓아 봐.", ["a pretty dress"],
     "a + 형용사 + 명사. a pretty dress.", "형용사 + 명사 어순", tiles=["dress", "pretty", "a"]),
  mc("basic", "빈칸에 알맞은 말은?  The soup is ______.", ["hot", "heat"], 0,
     "be동사 뒤에서 주어의 상태 → 형용사 hot. heat은 '열'(명사).", "be동사 + 형용사"),
  classify("basic", "형용사가 어느 자리에서 쓰였는지 나눠 봐.", ["a blue sky", "The sky is blue.", "an old castle", "My dog is lazy.", "We were happy."],
     {"a blue sky": "명사 앞(꾸밈)", "an old castle": "명사 앞(꾸밈)", "The sky is blue.": "be동사 뒤(설명)", "My dog is lazy.": "be동사 뒤(설명)", "We were happy.": "be동사 뒤(설명)"},
     ["명사 앞(꾸밈)", "be동사 뒤(설명)"],
     "a blue sky, an old castle은 명사 앞, 나머지는 be동사 뒤에서 주어를 설명.", "형용사의 두 자리"),
  order("apply", "조각을 순서대로 놓아 '**나는 차가운 무언가를 원한다.**'를 만들어 봐.", ["I", "want", "something", "cold."], ["cold.", "something", "want", "I"],
     "something + 형용사(cold) 순서.", "-thing + 형용사"),
  mc("apply", "바른 문장은?", ["He runs quick.", "He is quick.", "He quick runs.", "He is quickly."], 1,
     "be동사 뒤에는 형용사 quick. 일반동사 runs를 꾸미려면 quickly여야 해.", "형용사 vs 부사 자리"),
  ox("apply", "\"The room is quiet.\"에서 quiet는 주어 The room의 상태를 설명한다.", True,
     "be동사 뒤의 형용사는 주어가 어떤지 설명해.", "형용사의 설명 역할"),
  err("think", "다음 중 **틀린** 문장은?", ["She met someone famous.", "I have a dog small.", "The water is cold.", "It's a long story."], 1,
     "형용사는 명사 앞. I have a small dog.", "형용사 위치 오류"),
  short("think", "'**그 꽃들은 아름답다.**'를 영어로 써 봐. (flowers, beautiful을 써)", ["The flowers are beautiful."],
     "flowers(복수) → are + 형용사 beautiful.", "be동사 + 형용사 문장", tiles=["The", "flowers", "are", "beautiful."]),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  I want to eat sweet something.", ["I want to eat something sweet."],
     "something은 형용사가 뒤에 와. something sweet.", "-thing 어순 고치기"),
 ],
 writing=[
  wr("delicious", "형용사", "", "", "", "", "", ""),  # 자리표시(이미 쓴 단어) → 아래에서 바꿈
  wr("special", "형용사", "특별한", "something special, a special day", "'something special'을 넣어 문장을 써 봐. 형용사가 something **뒤**에! (5단어 이상)",
     "I want to do something special for ___. 처럼!", "I want to make something special for Mom.", "44. something + 형용사"),
 ],
))
LESSONS[-1]["writing"][0] = wr("soft", "형용사", "부드러운, 푹신한", "a soft pillow, The blanket is soft.", "'soft'를 **두 자리**에 모두 써 봐: 명사 앞에 한 번, be동사 뒤에 한 번. (두 문장)",
     "I have a soft ___. It is very soft. 처럼!", "I have a soft pillow. It is very soft.", "44. 형용사의 두 자리")

# ---------------------------------------------------------------- 45
LESSONS.append(dict(
 n=45, part=7, part_title="형용사와 부사", title="소유형용사", src=f"{SRC7} · 45. 소유형용사, 세부 내용 확인 문제 (15번 소유격과 이어서 복습)",
 objectives=["my, your, his, her, its, our, their는 뒤에 명사가 꼭 오는 소유형용사라는 걸 알아", "소유형용사는 a/the와 같이 쓰지 않고, 뒤 명사가 여럿이어도 모양이 안 바뀐다는 걸 알아", "소유형용사(my)와 소유대명사(mine), its와 it's를 구별할 수 있어"],
 cartoon=CART(45),
 cartoon_note="15번에서 배운 '소유격'을 7부에서는 **소유형용사**라고 불러. 명사 앞에서 '누구의'인지 꾸며 주니까 형용사 친구야!\n**my** book, **their** house, **its** tail",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("15번에서 my book과 mine을 배웠지? my처럼 명사 앞에서 '누구의'를 알려 주는 말을 **소유형용사**라고도 해. 오늘은 형용사 자리 규칙과 함께 실수 없이 쓰는 법을 다지자."),
  ]),
  sec("core", "핵심 개념: 소유형용사 7개", [
   table(["주어", "소유형용사 + 명사", "뜻", "소유대명사"], [["I", "my book", "나의 책", "mine"], ["you", "your bag", "너의(너희의) 가방", "yours"], ["he", "his bike", "그의 자전거", "his"], ["she", "her pencil", "그녀의 연필", "hers"], ["it", "its tail", "그것의 꼬리", "-"], ["we", "our classroom", "우리의 교실", "ours"], ["they", "their house", "그들의 집", "theirs"]]),
   rule("소유형용사 뒤에는 명사가 꼭 따라와!"),
  ]),
  sec("structure", "꼭 지킬 규칙 세 가지", [
   card("① a/the와 같이 안 써", "my a book ✕ / the my book ✕ → **my book**\n'누구의'가 이미 어떤 것인지 정해 주니까 관사가 필요 없어.", "rose"),
   card("② 뒤 명사 수에 따라 안 바뀌어", "my book / my book**s** (mys ✕)\ntheir dog / their dog**s**", "amber"),
   card("③ its ≠ it's", "The dog wagged **its** tail. (그것의 꼬리)\n**It's** a dog. (= It is)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This is our classroom.", "이곳은 우리 교실이다.", "our + 명사"),
   ex("This classroom is ours.", "이 교실은 우리 것이다.", "ours는 혼자"),
   ex("The cat is drinking its milk.", "고양이가 자기 우유를 마시고 있다.", "its = 그것의", level="apply"),
   ex("They love their grandparents.", "그들은 그들의 조부모님을 사랑한다.", "their + 복수명사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("This is mine book.", "This is my book.", "명사 앞에는 my."),
   cmp("I lost the my pencil.", "I lost my pencil.", "소유형용사와 관사를 같이 쓰지 않아."),
   cmp("The bird built it's nest.", "The bird built its nest.", "'그것의'는 its."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["소유형용사: my, your, his, her, its, our, their + 명사", "a/an/the와 같이 쓰지 않기", "명사가 여럿이어도 모양 그대로(my books)", "my(+명사) ↔ mine(혼자), its ↔ it's"]),
   motto("누구의 + 명사, 관사는 빼고!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 말을 써 봐. (I)  This is ______ bag.", ["my"],
     "명사 bag 앞 → my.", "my + 명사"),
  short("basic", "빈칸에 알맞은 말을 써 봐. (it)  The cat is drinking ______ milk.", ["its"],
     "'그것의' → its. it's는 it is.", "its"),
  classify("basic", "소유형용사와 소유대명사로 나눠 봐.", ["their", "theirs", "our", "mine", "your", "hers"],
     {"their": "소유형용사(+명사)", "our": "소유형용사(+명사)", "your": "소유형용사(+명사)", "theirs": "소유대명사(혼자)", "mine": "소유대명사(혼자)", "hers": "소유대명사(혼자)"},
     ["소유형용사(+명사)", "소유대명사(혼자)"],
     "their, our, your는 뒤에 명사가 와. theirs, mine, hers는 혼자 써.", "소유형용사 vs 소유대명사"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  This is mine book.", ["This is my book."],
     "명사 앞에는 소유형용사 my.", "mine → my"),
  err("apply", "다음 중 **틀린** 표현은?", ["my books", "their dogs", "the my pencil", "its tail"], 2,
     "소유형용사와 관사 the를 같이 쓰지 않아. my pencil.", "관사 + 소유형용사 ✕"),
  match("apply", "주어와 소유형용사를 이어 봐.", ["we", "they", "she", "it"],
     {"we": "our", "they": "their", "she": "her", "it": "its"}, ["our", "their", "her", "its"],
     "we-our, they-their, she-her, it-its.", "주어 → 소유형용사"),
  ox("think", "\"my bike\"가 \"my bikes\"처럼 여럿이 되면 my도 mys로 바뀐다.", False,
     "소유형용사는 뒤 명사 수와 상관없이 모양이 같아. my bike / my bikes.", "소유형용사는 수에 따라 안 바뀜"),
  mc("think", "빈칸에 알맞은 말을 차례로 고른 것은?\nThe bird built ___ nest. ___ very small.", ["its / Its", "it's / It's", "its / It's", "it's / Its"], 2,
     "'그것의 둥지' → its, '그것은 ~이다' → It's(= It is).", "its와 it's 함께"),
  short("think", "'**그들의 집은 크다.**'를 영어로 써 봐. (house, big을 써)", ["Their house is big."],
     "Their + house + is + big.", "소유형용사 문장 만들기", tiles=["Their", "house", "is", "big."]),
 ],
 writing=[
  wr("hometown", "명사", "고향, 사는 동네", "my hometown, our hometown", "'hometown'을 넣어 **소유형용사(my, our, his…)**로 동네를 소개해 봐. (5단어 이상)",
     "My hometown is ___. / Our hometown has a big ___.", "Our hometown has a beautiful river.", "45. 소유형용사 + 명사"),
  wr("tail", "명사", "꼬리", "a long tail, wag its tail", "'its tail'을 넣어 동물이 하는 행동을 써 봐. (5단어 이상)",
     "The dog wags its tail when ___. 처럼! its = 그것의.", "My puppy wags its tail when I come home.", "45. its(그것의)"),
 ],
))

# ---------------------------------------------------------------- 46
LESSONS.append(dict(
 n=46, part=7, part_title="형용사와 부사", title="부사의 개념", src=f"{SRC7} · 46. 부사의 개념, 세부 내용 확인 문제",
 objectives=["부사는 동사·형용사·다른 부사·문장 전체를 꾸민다는 걸 알아", "부사가 '어떻게·언제·어디서·얼마나 자주·얼마나'에 답한다는 걸 알아", "모든 부사가 -ly로 끝나지는 않는다(fast, well, here, now)는 걸 알아"],
 cartoon=CART(46),
 cartoon_note="\"달린다\" → \"**빠르게** 달린다\" / \"키가 크다\" → \"**매우** 키가 크다\"\n동사나 형용사를 꾸며서 **어떻게·얼마나**를 알려 주는 말이 **부사**야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("형용사는 명사를 꾸몄지? **부사**는 명사 말고 **나머지**(동사, 형용사, 다른 부사, 문장 전체)를 꾸며. 그래서 쓰임이 아주 넓어!"),
  ]),
  sec("core", "핵심 개념: 부사가 답하는 질문", [
   table(["질문", "부사의 종류", "예", "예문"], [["어떻게?", "방법", "slowly, carefully, loudly, fast, well", "She runs **quickly**."], ["언제?", "시간", "now, today, yesterday, tomorrow, soon", "We will leave **tomorrow**."], ["어디서?", "장소", "here, there, outside, home", "Come **here**."], ["얼마나 자주?", "빈도", "always, often, sometimes, never", "I **often** read."], ["얼마나?", "정도", "very, too, quite, really", "The test is **very** easy."]]),
   rule("어떻게·언제·어디서·얼마나에 답하면 부사!"),
  ]),
  sec("structure", "부사가 꾸미는 것", [
   table(["꾸미는 것", "예", "뜻"], [["동사", "speak **softly**", "부드럽게 말하다"], ["형용사", "**very** tall", "매우 키가 큰"], ["다른 부사", "**very** slowly", "매우 천천히"], ["문장 전체", "**Luckily**, we arrived on time.", "다행히 우리는 제시간에 도착했다."]]),
   card("-ly가 아닌 부사도 많아", "fast(빠르게), well(잘), hard(열심히), here, there, now, often…\n그리고 -ly로 끝나도 부사가 아닌 말도 있어: friendly(친절한), lovely(사랑스러운)는 **형용사**!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("He walks slowly.", "그는 천천히 걷는다.", "slowly가 동사 walks를 꾸밈"),
   ex("The movie is very funny.", "그 영화는 매우 재미있다.", "very가 형용사 funny를 꾸밈"),
   ex("Please listen carefully.", "주의 깊게 들어 주세요.", "어떻게 들을지", level="apply"),
   ex("The children are playing outside.", "아이들은 밖에서 놀고 있다.", "어디서 → outside", level="apply"),
  ]),
  sec("compare", "헷갈리는 것", [
   cmp("부사는 모두 -ly로 끝난다.", "fast, well, here, now도 부사", "모양보다 하는 일(꾸미는 것)을 봐."),
   cmp("friendly는 부사", "friendly는 형용사(a friendly dog)", "-ly라고 다 부사는 아니야."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["부사 = 동사·형용사·다른 부사·문장을 꾸미는 말", "방법(slowly)·시간(now)·장소(here)·빈도(often)·정도(very)", "-ly가 많지만 fast, well, here처럼 아닌 것도 있어", "명사는 꾸미지 않아(그건 형용사 일)"]),
   motto("명사 빼고 다 꾸미는 부사!"),
  ]),
 ],
 questions=[
  short("basic", "문장에서 부사를 찾아 써 봐.  He walks slowly.", ["slowly"],
     "slowly(천천히)가 walks(걷는다)를 꾸며.", "부사 찾기"),
  match("basic", "부사와 답하는 질문을 이어 봐.", ["here", "yesterday", "carefully", "often"],
     {"here": "어디서?", "yesterday": "언제?", "carefully": "어떻게?", "often": "얼마나 자주?"}, ["어디서?", "언제?", "어떻게?", "얼마나 자주?"],
     "here 장소, yesterday 시간, carefully 방법, often 빈도.", "부사의 종류"),
  short("basic", "very가 꾸미는 말을 찾아 써 봐.  The movie is very funny.", ["funny"],
     "very(매우)는 형용사 funny(재미있는)를 꾸며.", "부사가 꾸미는 말"),
  classify("apply", "형용사와 부사로 나눠 봐.", ["happy", "slowly", "outside", "kind", "now", "friendly"],
     {"happy": "형용사", "kind": "형용사", "friendly": "형용사", "slowly": "부사", "outside": "부사", "now": "부사"}, ["형용사", "부사"],
     "happy, kind, friendly(-ly지만 형용사)는 명사를 꾸미는 말. slowly, outside, now는 부사.", "형용사·부사 구분"),
  ox("apply", "-ly로 끝나는 말은 모두 부사이다.", False,
     "friendly(친절한), lovely(사랑스러운)는 -ly로 끝나지만 형용사야.", "-ly 형용사"),
  err("apply", "부사에 대한 설명으로 **틀린** 것은?", ["동사를 꾸밀 수 있다.", "형용사를 꾸밀 수 있다.", "명사를 꾸미는 것이 주된 일이다.", "fast, well처럼 -ly가 없는 부사도 있다."], 2,
     "명사를 꾸미는 건 형용사의 일이야. 부사는 동사·형용사·다른 부사·문장을 꾸며.", "부사의 역할"),
  classify("think", "\"She **always** sings **very** **well** **here**.\"의 부사가 각각 무엇을 알려 주는지 나눠 봐.", ["always", "very", "well", "here"],
     {"always": "얼마나 자주", "very": "얼마나(정도)", "well": "어떻게", "here": "어디서"}, ["얼마나 자주", "얼마나(정도)", "어떻게", "어디서"],
     "always 빈도, very 정도(well을 꾸밈), well 방법, here 장소.", "한 문장 속 여러 부사"),
  mc("think", "빈칸에 들어갈 수 **없는** 말은?  Please speak ______.", ["slowly", "loudly", "quiet", "clearly"], 2,
     "speak(말하다)를 꾸미려면 부사가 필요해. quiet는 형용사(부사는 quietly).", "동사 + 부사"),
  short("think", "'**아이들은 밖에서 놀고 있다.**'를 영어로 써 봐. (children, play, outside를 써)", ["The children are playing outside.", "Children are playing outside."],
     "현재진행형 + 장소 부사 outside.", "부사 넣어 문장 만들기", tiles=["The", "children", "are", "playing", "outside."]),
 ],
 writing=[
  wr("carefully", "부사", "조심스럽게, 주의 깊게", "listen carefully, carry it carefully", "'carefully'를 넣어 **조심해서 해야 하는 일**을 써 봐. (5단어 이상)",
     "I carry ___ carefully. / Please read the question carefully.", "I always cross the street carefully.", "46. 방법 부사(어떻게?)"),
  wr("outside", "부사", "밖에서, 밖으로", "play outside, go outside", "'outside'를 넣어 **밖에서 하는 일**을 써 봐. (5단어 이상)",
     "We play ___ outside after school. 처럼!", "We play tag outside after lunch.", "46. 장소 부사(어디서?)"),
 ],
))

# ---------------------------------------------------------------- 47
LESSONS.append(dict(
 n=47, part=7, part_title="형용사와 부사", title="빈도부사", src=f"{SRC7} · 47. 빈도부사, 세부 내용 확인 문제",
 objectives=["always > usually > often > sometimes > rarely > never 순서와 뜻을 알아", "빈도부사를 일반동사 앞, be동사 뒤에 놓을 수 있어", "never에는 not을 또 쓰지 않는다는 걸 알아"],
 cartoon=CART(47),
 cartoon_note="얼마나 **자주** 하는지 알려 주는 말이 **빈도부사**야.\n100% **always** → **usually** → **often** → **sometimes** → **never** 0%\n자리: 일반동사 **앞**, be동사 **뒤**!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("34번에서 빈도부사를 살짝 봤지? 오늘은 빈도부사를 **순서·뜻·자리**까지 완벽하게 정리할 거야."),
  ]),
  sec("core", "핵심 개념: 빈도 순서", [
   table(["빈도부사", "뜻", "대략"], [["always", "항상", "100%"], ["usually", "보통, 대개", "80~90%"], ["often", "자주", "60~70%"], ["sometimes", "가끔, 때때로", "40~50%"], ["rarely / seldom", "거의 ~않는", "10% 정도"], ["never", "절대 ~않는", "0%"]]),
   rule("일반동사 앞, be동사 뒤!"),
  ]),
  sec("structure", "빈도부사의 자리", [
   pat([("He", "주어"), ("often", "빈도부사"), ("plays", "일반동사"), ("soccer.", "목적어")], ko="그는 자주 축구를 한다.", title="일반동사 문장: 주어 + 빈도부사 + 일반동사"),
   pat([("They", "주어"), ("are", "be동사"), ("always", "빈도부사"), ("busy.", "형용사")], ko="그들은 항상 바쁘다.", title="be동사 문장: 주어 + be동사 + 빈도부사"),
   card("sometimes는 자유로워", "Sometimes I walk to school. / I sometimes walk to school. / I walk to school sometimes. — 셋 다 OK!", "sky"),
   card("never + not ✕", "never 자체가 '절대 ~않다'야.\nI don't never play tennis. ✕ → I **never** play tennis. ○\nrarely(거의 ~않는)도 not과 같이 안 써.", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I always brush my teeth.", "나는 항상 이를 닦는다.", "always + 일반동사"),
   ex("She is usually cheerful.", "그녀는 보통 쾌활하다.", "be동사 + usually"),
   ex("We never eat here.", "우리는 여기서 절대 먹지 않는다.", "never = 절대 안 함", level="apply"),
   ex("My brother is sometimes late.", "내 남동생은 가끔 늦는다.", "be동사 + sometimes", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She sings always.", "She always sings.", "always는 일반동사 앞에(끝에 두지 않아)."),
   cmp("He always is kind.", "He is always kind.", "be동사 뒤."),
   cmp("I don't never eat carrots.", "I never eat carrots.", "never와 not을 같이 쓰지 않아."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["always > usually > often > sometimes > rarely > never", "일반동사 앞 / be동사 뒤", "sometimes는 앞·가운데·끝 모두 OK", "never·rarely에는 not을 또 쓰지 않기"]),
   motto("얼마나 자주? 빈도부사로 딱!"),
  ]),
 ],
 questions=[
  order("basic", "빈도가 **높은 것부터** 순서대로 놓아 봐.", ["always", "usually", "often", "sometimes", "never"], ["often", "never", "always", "sometimes", "usually"],
     "always(100%) → usually → often → sometimes → never(0%).", "빈도 순서"),
  short("basic", "usually를 넣어 문장을 다시 써 봐.  I do my homework after dinner.", ["I usually do my homework after dinner.", "Usually I do my homework after dinner.", "Usually, I do my homework after dinner."],
     "일반동사 do 앞에 usually.", "빈도부사 + 일반동사"),
  short("basic", "sometimes를 넣어 문장을 다시 써 봐.  My brother is late.", ["My brother is sometimes late.", "Sometimes my brother is late.", "My brother is late sometimes."],
     "be동사 is 뒤에 sometimes. (sometimes는 문장 앞·끝도 OK)", "be동사 + 빈도부사"),
  order("apply", "조각을 순서대로 놓아 '**그녀는 자주 노래한다.**'를 만들어 봐.", ["She", "often", "sings."], ["sings.", "She", "often"],
     "주어 + often + 일반동사.", "빈도부사 어순"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  I don't never play tennis.", ["I never play tennis."],
     "never 자체가 부정이라 don't를 빼.", "이중 부정 고치기"),
  err("apply", "빈도부사의 자리가 **틀린** 문장은?", ["They are always busy.", "He often plays soccer.", "She always is happy.", "We sometimes go camping."], 2,
     "be동사 뒤에 always. She is always happy.", "빈도부사 위치 오류"),
  match("think", "상황과 알맞은 빈도부사를 이어 봐.", ["일주일에 7일 모두 한다", "일주일에 3~4일 한다", "일주일에 하루쯤 한다", "한 번도 안 한다"],
     {"일주일에 7일 모두 한다": "always", "일주일에 3~4일 한다": "often", "일주일에 하루쯤 한다": "sometimes", "한 번도 안 한다": "never"},
     ["always", "often", "sometimes", "never"],
     "매일 always, 자주 often, 가끔 sometimes, 전혀 never.", "빈도 판단"),
  ox("think", "\"Sometimes I walk to school.\"은 sometimes가 문장 맨 앞에 와서 틀린 문장이다.", False,
     "sometimes는 문장 앞·가운데·끝 어디에 와도 괜찮아.", "sometimes 위치"),
  mc("think", "지민이는 야채를 **거의 먹지 않아**. 알맞은 문장은?", ["Jimin always eats vegetables.", "Jimin rarely eats vegetables.", "Jimin doesn't rarely eat vegetables.", "Jimin eats rarely vegetables."], 1,
     "'거의 ~않는' = rarely, 일반동사 eats 앞. not을 또 쓰지 않아.", "rarely"),
 ],
 writing=[
  wr("often", "부사", "자주", "often play, is often late", "'often'을 넣어 **우리 가족이 자주 하는 일**을 써 봐. (5단어 이상)",
     "My family often ___ on weekends. 처럼 일반동사 앞에!", "My family often goes hiking on Sundays.", "47. 빈도부사 + 일반동사"),
  wr("sometimes", "부사", "가끔, 때때로", "sometimes I ~, is sometimes noisy", "'sometimes'를 넣어 **be동사 문장**을 써 봐. be동사 뒤에! (5단어 이상)",
     "My classroom is sometimes ___. / I am sometimes ___.", "My little sister is sometimes grumpy in the morning.", "47. be동사 + 빈도부사"),
 ],
))

# ---------------------------------------------------------------- 48
LESSONS.append(dict(
 n=48, part=7, part_title="형용사와 부사", title="형용사와 부사의 차이", src=f"{SRC7} · 48. 형용사와 부사의 차이, 세부 내용 확인 문제",
 objectives=["형용사는 명사를 꾸미거나 be동사 뒤, 부사는 동사를 꾸민다는 걸 구별할 수 있어", "형용사 + ly로 부사 만들기(quick → quickly, happy → happily, gentle → gently)를 할 수 있어", "fast·hard(모양 같음), good → well(다른 모양), hard ≠ hardly를 알아"],
 cartoon=CART(48),
 cartoon_note="He is a **careful** driver. (조심성 있는 운전자 — 형용사가 명사를 꾸밈)\nHe drives **carefully**. (조심스럽게 운전한다 — 부사가 동사를 꾸밈)\n**good** singer ↔ sing **well**",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("careful과 carefully, 뜻은 비슷한데 언제 뭘 써야 할까? 오늘은 **형용사와 부사를 고르는 법**을 배워. 핵심은 '**무엇을 꾸미나?**'야."),
  ]),
  sec("core", "핵심 개념: 무엇을 꾸미나?", [
   table(["형용사 (명사를 꾸밈 / be동사 뒤)", "부사 (동사를 꾸밈)"], [["She is a **careful** student.", "She studies **carefully**."], ["The children are **happy**.", "They laughed **happily**."], ["a **beautiful** singer", "sing **beautifully**"]]),
   rule("명사·be동사 뒤 → 형용사 / 일반동사 → 부사"),
  ]),
  sec("structure", "부사 만드는 법과 예외", [
   table(["형용사", "규칙", "부사"], [["quick, slow, careful, beautiful", "+ ly", "quickly, slowly, carefully, beautifully"], ["happy, easy (자음 + y)", "y → i + ly", "happily, easily"], ["gentle, simple (-le)", "e → y", "gently, simply"]]),
   table(["형용사", "부사", "주의"], [["fast (빠른)", "fast (빠르게)", "모양이 같아! fastly ✕"], ["hard (힘든, 단단한)", "hard (열심히, 세게)", "모양이 같아!"], ["good (좋은)", "well (잘)", "모양이 완전히 달라!"]], title="꼭 외울 예외"),
   card("hard ≠ hardly", "He works **hard**. (열심히 일한다)\nI **hardly** know him. (그를 **거의 모른다**)\n-ly를 붙였다고 같은 뜻이 아니야!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("He is a fast runner. / He runs fast.", "그는 빠른 주자다. / 그는 빠르게 달린다.", "fast는 둘 다 fast"),
   ex("She is a good dancer. / She dances well.", "그녀는 좋은 춤꾼이다. / 그녀는 춤을 잘 춘다.", "good ↔ well"),
   ex("The turtle moves slowly.", "거북이는 천천히 움직인다.", "moves를 꾸밈 → 부사", level="apply"),
   ex("The test was easy. I finished it easily.", "시험은 쉬웠다. 나는 쉽게 끝냈다.", "was 뒤 형용사 / finished를 꾸미는 부사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She sings beautiful.", "She sings beautifully.", "sings(일반동사)를 꾸밈 → 부사."),
   cmp("He runs fastly.", "He runs fast.", "fast는 부사도 fast."),
   cmp("He plays the piano good.", "He plays the piano well.", "'잘'은 well."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["명사를 꾸미거나 be동사 뒤 → 형용사", "일반동사를 꾸미면 → 부사", "+ly / y → ily / -le → -ly", "fast·hard는 그대로, good → well, hard ≠ hardly"]),
   motto("무엇을 꾸미는지 보면 답이 보인다!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  She is a ______ singer.", ["beautiful", "beautifully"], 0,
     "명사 singer를 꾸밈 → 형용사 beautiful.", "명사 앞 형용사"),
  mc("basic", "빈칸에 알맞은 말은?  She sings ______.", ["beautiful", "beautifully"], 1,
     "동사 sings를 꾸밈 → 부사 beautifully.", "동사 뒤 부사"),
  match("basic", "형용사와 부사를 이어 봐.", ["happy", "gentle", "good", "fast"],
     {"happy": "happily", "gentle": "gently", "good": "well", "fast": "fast"}, ["happily", "gently", "well", "fast"],
     "happy→happily(y→ily), gentle→gently(-le→-ly), good→well, fast→fast.", "형용사 → 부사"),
  classify("apply", "빈칸에 형용사와 부사 중 무엇이 와야 하는지 나눠 봐.", ["The turtle moves ___. (slow)", "It is a ___ turtle. (slow)", "She plays the piano ___. (good)", "She is a ___ cook. (good)", "The test was ___. (easy)"],
     {"The turtle moves ___. (slow)": "부사", "She plays the piano ___. (good)": "부사", "It is a ___ turtle. (slow)": "형용사", "She is a ___ cook. (good)": "형용사", "The test was ___. (easy)": "형용사"},
     ["형용사", "부사"],
     "moves, plays(일반동사)를 꾸미면 부사(slowly, well). 명사 앞이나 be동사 뒤면 형용사(slow, good, easy).", "형용사·부사 고르기"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  He plays the piano ______. (good / well)", ["well"],
     "plays를 꾸미는 '잘' → well.", "good vs well"),
  err("apply", "다음 중 **틀린** 문장은?", ["He can run very fast.", "She studies hard.", "He runs fastly.", "They laughed happily."], 2,
     "fast는 부사도 fast. He runs fast.", "fastly 오류"),
  mc("think", "\"I **hardly** know him.\"의 뜻은?", ["나는 그를 열심히 안다.", "나는 그를 거의 모른다.", "나는 그를 아주 잘 안다.", "나는 그를 세게 안다."], 1,
     "hardly = 거의 ~않다. hard(열심히)와 뜻이 달라.", "hard vs hardly"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  The baby is sleeping quiet.", ["The baby is sleeping quietly."],
     "sleeping(동사)을 꾸미니까 부사 quietly.", "부사로 고치기"),
  ox("think", "\"He is a careful driver.\"와 \"He drives carefully.\"는 비슷한 뜻이지만, careful은 명사를, carefully는 동사를 꾸민다.", True,
     "careful → driver(명사), carefully → drives(동사).", "같은 뜻, 다른 자리"),
 ],
 writing=[
  wr("quietly", "부사", "조용히", "walk quietly, speak quietly", "'quietly'를 넣어 **조용히 해야 하는 곳**에서의 행동을 써 봐. (5단어 이상)",
     "We read books quietly in the ___. 처럼 동사를 꾸미는 부사!", "We walk quietly in the hospital.", "48. 동사를 꾸미는 부사"),
  wr("well", "부사", "잘", "sing well, play well", "'well'을 넣어 친구나 가족이 **잘하는 것**을 써 봐. good과 헷갈리지 말기! (5단어 이상)",
     "My friend plays ___ very well. 처럼!", "My friend Yuna draws animals very well.", "48. good(형용사) vs well(부사)"),
 ],
))

# ---------------------------------------------------------------- 49
LESSONS.append(dict(
 n=49, part=7, part_title="형용사와 부사", title="정도를 나타내는 부사", src=f"{SRC7} · 49. 정도를 나타내는 부사, 세부 내용 확인 문제",
 objectives=["very, really, so, quite, too, almost의 뜻을 알고 형용사·부사 앞에 쓸 수 있어", "very(매우)와 too(너무 ~해서 곤란)의 차이를 구별할 수 있어", "enough는 형용사·부사 뒤(tall enough), 명사 앞(enough time)에 온다는 걸 알아"],
 cartoon=CART(49),
 cartoon_note="The bag is **very** heavy. (매우 무거워 — 그냥 정도가 높음)\nThe bag is **too** heavy to carry. (**너무** 무거워서 못 들어 — 곤란함!)\nvery와 too는 느낌이 달라.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("'조금 춥다', '꽤 춥다', '매우 춥다', '너무 춥다'처럼 **얼마나** 그런지 알려 주는 부사를 **정도부사**라고 해. 7부의 마지막 주제야!"),
  ]),
  sec("core", "핵심 개념: 정도부사", [
   table(["정도부사", "뜻", "예"], [["very", "매우", "very clean"], ["really", "정말", "really interesting"], ["so", "정말, 아주", "so funny"], ["quite", "꽤", "quite tired"], ["too", "너무 (지나쳐서 곤란)", "too hot"], ["almost", "거의", "almost ready"]]),
   rule("정도부사는 꾸미는 형용사·부사 바로 앞에!"),
   card("명사는 직접 못 꾸며", "very tall ○ / very slowly ○\nvery book ✕ → a very **good** book (형용사를 꾸며야 해)", "amber"),
  ]),
  sec("structure", "very vs too, 그리고 enough", [
   table(["very", "too"], [["The coffee is very hot. (매우 뜨겁다 — 마실 수는 있음)", "The coffee is too hot to drink. (너무 뜨거워서 못 마신다)"], ["I am very tired. (매우 피곤하다)", "I am too tired to play. (너무 피곤해서 못 논다)"]], title="very와 too"),
   table(["enough의 자리", "예", "뜻"], [["형용사·부사 **뒤**", "He is tall **enough**.", "그는 충분히 키가 크다."], ["명사 **앞**", "We have **enough** time.", "우리는 충분한 시간이 있다."]]),
   card("almost", "almost = '거의(조금 모자람)'\nWe are **almost** ready. (거의 준비됐어 — 아직 다는 아님)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("The room is very clean.", "그 방은 매우 깨끗하다.", "very + 형용사"),
   ex("This question is really difficult.", "이 문제는 정말 어렵다.", "really + 형용사"),
   ex("He walks too slowly.", "그는 너무 느리게 걷는다.", "too + 부사", level="apply"),
   ex("The water is warm enough.", "물은 충분히 따뜻하다.", "형용사 + enough", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("enough tall", "tall enough", "형용사 뒤에 enough."),
   cmp("time enough", "enough time", "명사 앞에 enough."),
   cmp("This cake is too delicious! (칭찬)", "This cake is very/so delicious!", "too는 '지나쳐서 곤란'이라 칭찬에는 어색해."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["very 매우, really 정말, so 아주, quite 꽤, almost 거의, too 너무(곤란)", "정도부사는 형용사·부사 앞", "very = 정도가 높음 / too = 지나쳐서 곤란", "형용사 + enough / enough + 명사"]),
   motto("얼마나? very, too, enough로 딱 맞게!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  The mountain is ______ high.", ["very", "many"], 0,
     "형용사 high를 꾸미는 정도부사 very. many는 명사 앞(많은).", "very + 형용사"),
  match("basic", "정도부사와 뜻을 이어 봐.", ["quite", "almost", "too", "really"],
     {"quite": "꽤", "almost": "거의", "too": "너무(지나침)", "really": "정말"}, ["꽤", "거의", "너무(지나침)", "정말"],
     "quite 꽤, almost 거의, too 너무, really 정말.", "정도부사 뜻"),
  mc("basic", "빈칸에 알맞은 말은?  The movie was ______ interesting.", ["really", "much"], 0,
     "형용사 interesting을 꾸미는 really.", "really + 형용사"),
  mc("apply", "\"The soup is **too** hot.\"에 가장 알맞은 뜻은?", ["수프가 조금 따뜻하다.", "수프가 너무 뜨거워서 지금 먹기 어렵다.", "수프가 뜨거워서 맛있다.", "수프가 식었다."], 1,
     "too는 '지나쳐서 곤란하다'는 느낌. 너무 뜨거워 먹기 어렵다는 뜻이야.", "too의 뜻"),
  short("apply", "조각을 바른 순서로 놓아 '**그는 충분히 키가 크다.**'를 만들어 봐.", ["He is tall enough."],
     "형용사 tall 뒤에 enough.", "형용사 + enough", tiles=["enough.", "tall", "is", "He"]),
  short("apply", "조각을 바른 순서로 놓아 '**우리는 충분한 시간이 있다.**'를 만들어 봐.", ["We have enough time."],
     "명사 time 앞에 enough.", "enough + 명사", tiles=["time.", "have", "We", "enough"]),
  err("think", "다음 중 **어색하거나 틀린** 문장은?", ["I am quite sure.", "We are almost ready.", "She is enough tall to ride it.", "He walks too slowly."], 2,
     "enough는 형용사 뒤. She is tall enough to ride it.", "enough 위치 오류"),
  classify("think", "빈칸에 very와 too 중 무엇이 더 알맞은지 나눠 봐.", ["The box is ___ heavy. I can't lift it.", "Thank you! This gift is ___ nice.", "It's ___ cold to swim today.", "My grandma is ___ kind."],
     {"The box is ___ heavy. I can't lift it.": "too", "It's ___ cold to swim today.": "too", "Thank you! This gift is ___ nice.": "very", "My grandma is ___ kind.": "very"},
     ["very", "too"],
     "들 수 없다·수영할 수 없다처럼 곤란하면 too, 칭찬·좋은 정도면 very.", "very vs too"),
  ox("think", "\"We are almost finished.\"는 '우리는 완전히 다 끝냈다'는 뜻이다.", False,
     "almost는 '거의'. 아직 조금 남았다는 뜻이야.", "almost"),
 ],
 writing=[
  wr("too", "부사", "너무 (지나쳐서 곤란한)", "too hot, too heavy", "'too'를 넣어 **너무 ~해서 곤란했던 일**을 써 봐. (6단어 이상)",
     "The ___ was too ___, so I couldn't ___. 처럼!", "The water was too cold, so I didn't swim.", "49. too = 지나쳐서 곤란"),
  wr("enough", "형용사·부사", "충분한, 충분히", "enough time, big enough", "'enough'를 넣어 **충분한 것(enough + 명사)** 또는 **충분히 ~한(형용사 + enough)** 문장을 써 봐. (5단어 이상)",
     "We have enough ___ for ___. / I am tall enough to ___.", "I am tall enough to ride the roller coaster.", "49. enough의 자리"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
