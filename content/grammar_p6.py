# 영어 문법 34~42번 학습 콘텐츠 초안(6부 시제): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_6부_시제_설명과_파트별문제.docx (지향 제공)
# 12/13 지향 지시(test_results): 시제(34~42)는 A*List 문법에서 틀린 부분(과거진행·미래)과 이어지므로 문제·영작을 더 꼼꼼히
#   → 회차마다 '시간 표현 보고 시제 고르기', '두 문장 뜻 차이', 'did/will 뒤 원형' 오류 찾기를 넣음.
# 보완: 시제 한눈 표, -ing·-ed 철자 표, 자주 쓰는 불규칙동사 20개 표, will vs be going to 비교, 질문 종류(Do/Is/Did/Was/Will) 정리.
# 만화: 34~42번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p6
from grammar_lib import *

SRC6 = "6부 시제(설명과 파트별문제).docx"
LESSONS = []

TENSE_MAP = table(["시제", "모양", "예문", "뜻"], [["현재", "주어 + 동사(-s)", "I play soccer.", "(평소에) 축구를 한다"], ["현재진행", "주어 + am/is/are + 동사-ing", "I am playing soccer.", "(지금) 축구를 하고 있다"], ["과거", "주어 + was/were / 동사-ed", "I played soccer.", "축구를 했다"], ["미래", "주어 + will + 동사원형", "I will play soccer.", "축구를 할 것이다"], ["미래(계획)", "주어 + am/is/are going to + 동사원형", "I am going to play soccer.", "축구를 할 예정이다"]], title="6부 시제 한눈에 보기")

# ---------------------------------------------------------------- 34
LESSONS.append(dict(
 n=34, part=6, part_title="시제", title="현재시제", src=f"{SRC6} · 34. 현재시제, 세부 내용 확인 문제",
 objectives=["시제는 일이 '언제' 일어나는지 동사 모양으로 나타낸다는 걸 알아", "현재시제가 습관·늘 그런 사실·지금의 상태를 나타낸다는 걸 알아", "빈도부사(always, usually…)를 일반동사 앞, be동사 뒤에 놓을 수 있어"],
 cartoon=CART(34),
 cartoon_note="같은 '축구'라도 **언제**냐에 따라 동사 모양이 달라져. 이걸 **시제**라고 해.\n오늘은 첫 번째, **현재시제**! I **walk** to school every day. (매일 하는 일)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("6부에서는 **시제**를 배워. 시제는 어떤 일이 **언제** 일어나는지(지금·과거·미래)를 **동사 모양**으로 보여 주는 거야."),
   TENSE_MAP,
   card("오늘은 현재시제", "27번에서 배운 현재형을 더 단단하게 다지고, **빈도부사**의 자리와 **현재진행형과의 차이**까지 알아보자.", "indigo"),
  ]),
  sec("core", "핵심 개념: 현재시제의 세 가지 쓰임", [
   table(["쓰임", "예문", "뜻"], [["습관·반복", "I walk to school every day.", "나는 매일 걸어서 학교에 간다."], ["늘 그런 사실", "The Earth goes around the Sun.", "지구는 태양 주위를 돈다."], ["지금의 생각·감정·상태", "She likes science.", "그녀는 과학을 좋아한다."]]),
   rule("현재시제 = 평소에, 늘, 원래 그런 일!"),
  ]),
  sec("structure", "빈도부사의 자리", [
   table(["빈도부사", "뜻", "얼마나 자주?"], [["always", "항상", "100%"], ["usually", "보통", "약 80%"], ["often", "자주", "약 60%"], ["sometimes", "가끔", "약 40%"], ["never", "절대 ~않다", "0%"]]),
   card("자리 규칙", "일반동사 **앞**: He **usually gets** up at seven.\nbe동사 **뒤**: She **is always** kind.\n(47번에서 더 자세히 배워.)", "amber"),
   table(["현재시제", "현재진행형(다음 시간!)"], [["I play tennis on Saturdays. (토요일마다 친다 — 습관)", "I am playing tennis now. (지금 치고 있다)"], ["She sings. (노래를 한다 — 평소에)", "She is singing. (지금 노래하는 중)"]], title="현재시제 vs 현재진행형"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("My brother drinks milk every morning.", "내 남동생은 매일 아침 우유를 마신다.", "every morning → 습관, My brother → drinks"),
   ex("Water boils at 100°C.", "물은 100도에서 끓는다.", "늘 그런 사실, water → boils"),
   ex("They usually eat lunch at noon.", "그들은 보통 정오에 점심을 먹는다.", "usually는 일반동사 eat 앞", level="apply"),
   ex("He is never late for school.", "그는 절대 학교에 늦지 않는다.", "never는 be동사 is 뒤", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Water boil at 100°C.", "Water boils at 100°C.", "water는 하나로 취급 → boils."),
   cmp("He gets usually up at seven.", "He usually gets up at seven.", "빈도부사는 일반동사 앞."),
   cmp("She always is kind.", "She is always kind.", "빈도부사는 be동사 뒤."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["시제 = 언제 일어난 일인지 동사 모양으로 보여 주기", "현재시제: 습관 / 늘 그런 사실 / 지금의 상태", "he, she, it → 동사 + s", "빈도부사: 일반동사 앞, be동사 뒤"]),
   motto("늘 하는 일, 늘 그런 일은 현재시제!"),
  ]),
 ],
 questions=[
  classify("basic", "현재시제 문장이 무엇을 나타내는지 나눠 봐.", ["My brother drinks milk every morning.", "The Sun rises in the east.", "She likes science.", "We go swimming on Sundays.", "I know his name."],
     {"My brother drinks milk every morning.": "습관", "We go swimming on Sundays.": "습관", "The Sun rises in the east.": "늘 그런 사실", "She likes science.": "지금의 상태·감정", "I know his name.": "지금의 상태·감정"},
     ["습관", "늘 그런 사실", "지금의 상태·감정"],
     "every morning·on Sundays는 습관, 해가 동쪽에서 뜨는 건 사실, likes·know는 지금의 감정·상태.", "현재시제의 쓰임"),
  short("basic", "빈칸에 알맞은 말을 써 봐. (boil)  Water ______ at 100°C.", ["boils"],
     "늘 그런 사실이고 water는 하나로 취급 → boils.", "사실의 현재시제"),
  short("basic", "빈칸에 알맞은 말을 써 봐. (eat)  They usually ______ lunch at noon.", ["eat"],
     "They(복수) → 원형 eat.", "복수 주어 현재시제"),
  order("apply", "조각을 순서대로 놓아 '**그는 보통 7시에 일어난다.**'를 만들어 봐.", ["He", "usually", "gets up", "at seven."], ["gets up", "He", "at seven.", "usually"],
     "빈도부사 usually는 일반동사 gets up 앞.", "빈도부사 위치(일반동사)"),
  err("apply", "다음 중 빈도부사의 자리가 **틀린** 문장은?", ["I always brush my teeth.", "She is often busy.", "Tom sometimes plays chess.", "We are late never."], 3,
     "빈도부사는 be동사 바로 뒤. We are never late.", "빈도부사 위치(be동사)"),
  mc("apply", "\"She sings.\"와 \"She is singing.\"의 차이로 알맞은 것은?", ["둘 다 '지금 노래하고 있다'는 뜻이다.", "첫 문장은 평소에 노래한다는 뜻, 둘째 문장은 지금 노래하는 중이라는 뜻이다.", "첫 문장은 과거, 둘째 문장은 미래이다.", "둘째 문장은 틀린 문장이다."], 1,
     "현재시제는 평소·습관, 현재진행형은 지금 하는 중.", "현재 vs 현재진행"),
  match("think", "빈도부사를 자주 하는 순서대로 생각하며 뜻과 이어 봐.", ["always", "often", "sometimes", "never"],
     {"always": "항상(100%)", "often": "자주", "sometimes": "가끔", "never": "절대 안 함(0%)"}, ["항상(100%)", "자주", "가끔", "절대 안 함(0%)"],
     "always > usually > often > sometimes > never.", "빈도부사 뜻"),
  ox("think", "\"I play tennis on Saturdays.\"는 '나는 지금 테니스를 치고 있다'는 뜻이다.", False,
     "on Saturdays(토요일마다) → 습관. '나는 토요일마다 테니스를 친다.'", "현재시제 해석"),
  short("think", "'**지구는 태양 주위를 돈다.**'를 영어로 써 봐. (The Earth, go around, the Sun을 써)", ["The Earth goes around the Sun."],
     "늘 그런 사실 → 현재시제, The Earth(하나) → goes.", "사실 문장 만들기", tiles=["The", "Earth", "goes", "around", "the", "Sun."]),
 ],
 writing=[
  wr("always", "부사", "항상", "always help, is always kind", "'always'를 넣어 **내가 항상 하는 일**을 써 봐. 일반동사 앞에 always! (5단어 이상)",
     "I always ___ before ___. 처럼!", "I always wash my hands before dinner.", "34. 현재시제 + 빈도부사(일반동사 앞)"),
  wr("never", "부사", "절대 ~않다", "never forget, is never late", "'never'를 넣어 가족 중 한 명이 **절대 하지 않는 일**을 써 봐. (5단어 이상)",
     "My dad never ___. / My sister is never ___. 처럼! never 자체가 '안 한다'는 뜻이라 don't는 필요 없어.", "My grandpa never skips breakfast.", "34. 현재시제 + never"),
 ],
))

# ---------------------------------------------------------------- 35
LESSONS.append(dict(
 n=35, part=6, part_title="시제", title="현재진행형", src=f"{SRC6} · 35. 현재진행형, 세부 내용 확인 문제",
 objectives=["현재진행형(am/is/are + 동사-ing)이 '지금 ~하고 있다'는 뜻이라는 걸 알아", "주어에 맞는 am/is/are를 빠뜨리지 않고 쓸 수 있어", "-ing 철자 규칙(e 빼기, 자음 한 번 더, ie → y)을 적용할 수 있어"],
 cartoon=CART(35),
 cartoon_note="\"봐! 강아지가 **달리고 있어**!\" Look! The dog **is running**.\n지금 하고 있는 일은 **be동사 + 동사-ing**. be동사를 빼먹으면 안 돼!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 '평소에 하는 일'(현재시제)을 배웠지? 오늘은 '**바로 지금 하고 있는 일**'을 말하는 **현재진행형**을 배울 거야."),
  ]),
  sec("core", "핵심 개념: am/is/are + 동사-ing", [
   pat([("Dad", "주어"), ("is", "be동사"), ("cooking", "동사-ing"), ("dinner.", "목적어")], ko="아빠는 저녁을 요리하고 있다."),
   table(["주어", "be동사", "예문"], [["I", "am", "I **am studying** now."], ["he / she / it / 단수", "is", "Dad **is cooking** dinner."], ["you / we / they / 복수", "are", "The children **are playing** outside."]]),
   rule("현재진행형 = be동사 + 동사-ing (둘 다 꼭!)"),
   card("신호가 되는 말", "now(지금), right now(바로 지금), at the moment(지금), Look!(봐!), Listen!(들어 봐!)", "sky"),
  ]),
  sec("structure", "-ing 붙이는 규칙", [
   table(["동사 끝", "규칙", "예"], [["대부분", "+ ing", "read → reading, play → playing, watch → watching"], ["-e로 끝남", "e 빼고 + ing", "make → making, write → writing, dance → dancing"], ["짧은 모음 + 자음 하나", "자음 한 번 더 + ing", "run → running, sit → sitting, swim → swimming, cut → cutting"], ["-ie로 끝남", "ie → y + ing", "lie → lying, die → dying"]]),
   card("자음을 두 번 쓰는 건 일부만!", "모음 하나 + 자음 하나로 끝나는 짧은 동사만 겹쳐 써.\nread(모음 두 개 ea) → reading / help(자음 두 개 lp) → helping / play(y) → playing", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am drawing a picture.", "나는 그림을 그리고 있다.", "I → am + drawing"),
   ex("Look! The dog is running.", "봐! 개가 달리고 있어.", "run → running(n 한 번 더)"),
   ex("They are talking at the moment.", "그들은 지금 이야기하고 있다.", "They → are", level="apply"),
   ex("Mom is making cookies now.", "엄마는 지금 쿠키를 만들고 계신다.", "make → making(e 빼기)", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I studying now.", "I am studying now.", "be동사를 꼭 넣어."),
   cmp("She is writeing.", "She is writing.", "-e로 끝나면 e 빼고 ing."),
   cmp("He is runing.", "He is running.", "짧은 모음 + 자음은 한 번 더."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["현재진행형 = 주어 + am/is/are + 동사-ing", "뜻: (지금) ~하고 있다", "-e 빼고 ing / 자음 한 번 더(run → running) / ie → y(lie → lying)", "now, right now, Look!은 신호"]),
   motto("지금 하는 중이면 be + -ing!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  I ______ drawing a picture.", ["am", "is", "are", "do"], 0,
     "I → am. am drawing.", "I am + -ing"),
  classify("basic", "-ing를 붙이는 방법에 따라 나눠 봐.", ["read", "write", "swim", "dance", "sit", "watch"],
     {"read": "그냥 + ing", "watch": "그냥 + ing", "write": "e 빼고 + ing", "dance": "e 빼고 + ing", "swim": "자음 한 번 더 + ing", "sit": "자음 한 번 더 + ing"},
     ["그냥 + ing", "e 빼고 + ing", "자음 한 번 더 + ing"],
     "reading, watching / writing, dancing / swimming, sitting.", "-ing 철자 규칙"),
  short("basic", "swim에 -ing를 붙여 써 봐.", ["swimming"],
     "짧은 모음 i + 자음 m → m을 한 번 더. swimming.", "자음 한 번 더"),
  short("apply", "현재진행형으로 바꿔 써 봐.  He reads a book now. → ______", ["He is reading a book now."],
     "He → is + reading. He is reading a book now.", "현재진행형 만들기"),
  err("apply", "다음 중 **틀린** 문장은?", ["The children are playing outside.", "Mom is cooking dinner.", "I making a robot now.", "Look! It is snowing."], 2,
     "be동사가 빠졌어. I am making a robot now.", "be동사 빠뜨림"),
  ox("apply", "lie(눕다)에 -ing를 붙이면 lieing이다.", False,
     "ie로 끝나면 ie를 y로 바꾸고 ing. lying.", "ie → y"),
  mc("think", "그림 설명: 지금 미나는 노래를 **부르고 있고**, 미나의 동생들은 춤을 **추고 있어**. 알맞은 문장은?", ["Mina sings, and her brothers dance.", "Mina is singing, and her brothers are dancing.", "Mina is singing, and her brothers is dancing.", "Mina singing, and her brothers dancing."], 1,
     "지금 하는 중 → 현재진행형. Mina → is, her brothers(복수) → are, dance → dancing.", "상황에 맞는 현재진행형"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  He is runing in the park.", ["He is running in the park."],
     "run은 짧은 모음 u + 자음 n → running.", "running 철자"),
  short("think", "'**아이들은 지금 밖에서 놀고 있다.**'를 영어로 써 봐. (The children, play, outside, now를 써)", ["The children are playing outside now."],
     "The children(복수) → are + playing.", "현재진행형 문장 만들기", tiles=["The", "children", "are", "playing", "outside", "now."]),
 ],
 writing=[
  wr("right now", "부사(구)", "바로 지금", "right now, I'm busy right now.", "'right now'를 넣어 **지금 우리 집에서 누가 무엇을 하고 있는지** 써 봐. (5단어 이상)",
     "My mom is ___ right now. 처럼 be동사 + -ing!", "My brother is taking a shower right now.", "35. 현재진행형 = 지금 ~하고 있다"),
  wr("build", "동사", "짓다, 만들다", "build a house, build a robot", "'build'를 **building**으로 바꿔 지금 만들고 있는 것을 써 봐. (5단어 이상)",
     "I am building a ___ with ___. 처럼!", "We are building a sandcastle on the beach.", "35. be동사 + 동사-ing"),
 ],
))

# ---------------------------------------------------------------- 36
LESSONS.append(dict(
 n=36, part=6, part_title="시제", title="현재진행형의 긍정문·부정문·의문문", src=f"{SRC6} · 36. 현재진행형의 긍정문·부정문·의문문, 세부 내용 확인 문제",
 objectives=["현재진행형 부정문(am/is/are + not + -ing)을 만들 수 있어", "현재진행형 의문문(Am/Is/Are + 주어 + -ing?)과 짧은 대답을 할 수 있어", "현재진행형에는 do/does를 쓰지 않는다는 걸 알아"],
 cartoon=CART(36),
 cartoon_note="현재진행형은 **be동사**가 들어 있어서 be동사 규칙 그대로!\n부정: He **isn't** listening. / 의문: **Is** Mina drawing? — Yes, she **is**.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("현재진행형에는 **be동사(am/is/are)**가 들어 있지? 그래서 부정문·의문문도 **4부 be동사 규칙**(22·23·24번)을 그대로 쓰면 돼. Do/Does는 필요 없어!"),
  ]),
  sec("core", "핵심 개념: 세 가지 문장", [
   table(["종류", "모양", "예문"], [["긍정문", "주어 + am/is/are + -ing", "She **is dancing**."], ["부정문", "주어 + am/is/are + not + -ing", "She **isn't dancing**. / I **am not sleeping**."], ["의문문", "Am/Is/Are + 주어 + -ing ~?", "**Is** she **dancing**?"]]),
   rule("진행형 = be동사 문장! not은 be동사 뒤, 질문은 be동사를 앞으로."),
  ]),
  sec("structure", "짧은 대답", [
   table(["질문", "Yes", "No"], [["Are you listening?", "Yes, I am.", "No, I'm not."], ["Is he playing soccer?", "Yes, he is.", "No, he isn't."], ["Are they sleeping?", "Yes, they are.", "No, they aren't."]]),
   card("Do/Does ✕", "Does she studying? (X) → **Is she studying?** (O)\nDo you playing? (X) → **Are you playing?** (O)", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am not sleeping.", "나는 자고 있지 않다.", "am + not + -ing"),
   ex("He isn't listening.", "그는 듣고 있지 않다.", "isn't = is not"),
   ex("Are you studying? — Yes, I am.", "너 공부하고 있니? — 응.", "you → I am", level="apply"),
   ex("Is Mina drawing? — No, she isn't. She's reading.", "미나는 그림을 그리고 있니? — 아니. 책을 읽고 있어.", "Mina → she", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Does she studying?", "Is she studying?", "진행형 질문은 be동사로."),
   cmp("He not is listening.", "He is not listening.", "not은 be동사 뒤."),
   cmp("Are they eating? — Yes, they do.", "— Yes, they are.", "be동사 질문에는 be동사로 대답."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["부정문: am/is/are + not + 동사-ing", "의문문: Am/Is/Are + 주어 + 동사-ing?", "대답: Yes, 주어 + be동사. / No, 주어 + be동사 + not.", "진행형에는 do/does를 쓰지 않아"]),
   motto("진행형은 be동사 규칙 그대로!"),
  ]),
 ],
 questions=[
  short("basic", "부정문으로 바꿔 써 봐.  She is dancing. → ______", ["She is not dancing.", "She isn't dancing.", "She's not dancing."],
     "is 뒤에 not.", "진행형 부정문"),
  short("basic", "의문문으로 바꿔 써 봐.  They are eating lunch. → ______", ["Are they eating lunch?"],
     "are를 주어 앞으로. Are they eating lunch?", "진행형 의문문"),
  mc("basic", "빈칸에 알맞은 말은?  ______ he watching TV?", ["Is", "Are", "Does", "Do"], 0,
     "he → Is. 진행형 질문은 be동사로.", "Is + he + -ing"),
  short("apply", "긍정으로 짧게 대답해 봐.  Are you listening? — Yes, ______.", ["I am"],
     "질문의 you → I. Yes, I am.", "짧은 대답"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Does she studying?", ["Is she studying?"],
     "진행형 의문문은 be동사를 앞으로. Is she studying?", "진행형 의문문 고치기"),
  match("apply", "질문과 알맞은 대답을 이어 봐.", ["Is it raining?", "Are your parents working?", "Are you sleeping?"],
     {"Is it raining?": "No, it isn't.", "Are your parents working?": "Yes, they are.", "Are you sleeping?": "No, I'm not."},
     ["No, it isn't.", "Yes, they are.", "No, I'm not."],
     "it → it isn't, your parents → they are, you → I'm not.", "진행형 짧은 대답"),
  err("think", "다음 중 **틀린** 것은?", ["Are they sleeping? — No, they aren't.", "Is Tom swimming? — Yes, he does.", "I'm not watching TV.", "Is your dog barking?"], 1,
     "be동사 질문에는 be동사로 대답해. Yes, he is.", "진행형 대답 오류"),
  mc("think", "아빠가 지금 책을 읽는 게 아니라 **자고 계셔**. 알맞은 두 문장은?", ["Dad isn't reading. He is sleeping.", "Dad doesn't reading. He sleeping.", "Dad is reading. He isn't sleeping.", "Dad not is reading. He is sleep."], 0,
     "부정: isn't reading, 긍정: is sleeping.", "긍정·부정 함께"),
  ox("think", "\"Do you playing a game?\"은 바른 의문문이다.", False,
     "진행형은 be동사로 질문해. Are you playing a game?", "진행형 질문에 do ✕"),
 ],
 writing=[
  wr("homework", "명사", "숙제", "", "", "", "", ""),  # 자리표시: 아래에서 바꿈
  wr("listen", "동사", "듣다", "listen to music, listen carefully", "'listen'을 넣어 친구에게 **Are you ~ing?** 질문을 쓰고 짧게 대답도 써 봐.",
     "Are you listening to ___? — Yes, I am. / No, I'm not.", "Are you listening to music? No, I'm not.", "36. 진행형 의문문과 짧은 대답"),
 ],
))
# 36번 영작 첫 번째: homework는 이미 쓴 단어라 다른 단어로
LESSONS[-1]["writing"][0] = wr("puzzle", "명사", "퍼즐", "do a puzzle, a jigsaw puzzle", "'puzzle'을 넣어 **현재진행형 부정문**을 쓰고, 대신 무엇을 하고 있는지 한 문장 더 써 봐. (두 문장)",
     "I'm not doing a puzzle. I'm ___. 처럼!", "My sister isn't doing a puzzle. She is reading a book.", "36. 진행형 부정문 + 긍정문")

# ---------------------------------------------------------------- 37
LESSONS.append(dict(
 n=37, part=6, part_title="시제", title="과거시제의 개념", src=f"{SRC6} · 37. 과거시제의 개념, 세부 내용 확인 문제",
 objectives=["과거시제가 이미 끝난 일·과거의 상태를 나타낸다는 걸 알아", "yesterday, last week, ~ ago 같은 과거 표현을 찾을 수 있어", "과거 표현이 있으면 동사도 과거형으로 바꿔야 한다는 걸 알아"],
 cartoon=CART(37),
 cartoon_note="\"어제 할머니 댁에 **갔어**.\" 이미 끝난 일은 **과거시제**!\nI visit**ed** my grandma **yesterday**. / She **was** tired **last night**.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("지금까지는 '지금·평소'를 말했어. 오늘부터는 **이미 지나간 일**을 말하는 **과거시제**를 배울 거야. 일기를 쓸 때 꼭 필요한 시제야!"),
  ]),
  sec("core", "핵심 개념: 과거시제", [
   table(["종류", "과거 모양", "예문"], [["be동사", "was / were (38번)", "She **was** tired last night."], ["일반동사", "동사-ed 또는 불규칙 (39·40번)", "I **visited** my grandma yesterday."]]),
   rule("이미 끝난 일 → 동사를 과거형으로!"),
  ]),
  sec("structure", "과거를 알려 주는 말", [
   table(["표현", "뜻", "예"], [["yesterday", "어제", "yesterday morning(어제 아침)"], ["last ~", "지난 ~", "last night, last week, last Sunday, last year"], ["~ ago", "~ 전에", "two days ago, three hours ago, a week ago"], ["in + 과거 연도", "~년에", "in 2020"]]),
   card("ago는 뒤에!", "우리말은 '2년 **전에**'인데 영어는 **two years ago**. 기간 뒤에 ago를 붙여.", "amber"),
   table(["현재", "과거"], [["I walk to school.", "I walked to school yesterday."], ["They are happy today.", "They were happy yesterday."]], title="현재 → 과거 바꾸기"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("We played soccer last Sunday.", "우리는 지난 일요일에 축구를 했다.", "last Sunday → played"),
   ex("He moved here two years ago.", "그는 2년 전에 이곳으로 이사 왔다.", "two years ago → moved"),
   ex("I visited my uncle yesterday.", "나는 어제 삼촌 댁을 방문했다.", "yesterday → visited", level="apply"),
   ex("It was cold last night.", "어젯밤에는 추웠다.", "날씨 it + was", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I play soccer yesterday.", "I played soccer yesterday.", "과거 표현이 있으면 동사도 과거형."),
   cmp("ago two days", "two days ago", "ago는 기간 뒤."),
   cmp("last night은 미래?", "last night = 어젯밤(과거)", "last는 '지난'."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["과거시제 = 이미 끝난 일, 과거의 상태", "be동사 과거: was/were, 일반동사 과거: -ed 또는 불규칙", "과거 신호: yesterday, last ~, ~ ago, in 2020", "과거 신호가 있으면 동사도 과거형으로"]),
   motto("지나간 일은 동사도 과거로!"),
  ]),
 ],
 questions=[
  classify("basic", "시간 표현을 과거·현재·미래로 나눠 봐.", ["yesterday", "now", "last week", "tomorrow", "two days ago", "next year"],
     {"yesterday": "과거", "last week": "과거", "two days ago": "과거", "now": "현재", "tomorrow": "미래", "next year": "미래"},
     ["과거", "현재", "미래"],
     "yesterday, last week, two days ago는 과거, now는 현재, tomorrow, next year는 미래.", "시간 표현 분류"),
  short("basic", "빈칸에 알맞은 말을 써 봐. (visit)  I ______ my uncle yesterday.", ["visited"],
     "yesterday → 과거. visit + ed = visited.", "과거형 -ed"),
  ox("basic", "과거시제는 이미 끝난 일이나 과거의 상태를 나타낸다.", True,
     "말하는 때보다 앞서 일어난 일을 과거시제로 말해.", "과거시제의 뜻"),
  short("apply", "과거 문장으로 바꿔 써 봐. (yesterday를 붙여)  We play outside. → ______", ["We played outside yesterday.", "Yesterday we played outside.", "Yesterday, we played outside."],
     "play + ed = played, 끝에 yesterday.", "현재 → 과거"),
  err("apply", "다음 중 **틀린** 문장은?", ["We played soccer last Sunday.", "He moved here two years ago.", "I watch a movie yesterday.", "They were happy last night."], 2,
     "yesterday가 있으니 과거형 watched. I watched a movie yesterday.", "과거 신호 + 현재형 오류"),
  order("apply", "조각을 순서대로 놓아 '**그는 3일 전에 여기 왔다.**'(came)를 만들어 봐.", ["He", "came", "here", "three days ago."], ["three days ago.", "here", "came", "He"],
     "ago는 기간 뒤. three days ago는 문장 끝.", "ago 위치"),
  mc("think", "빈칸에 알맞은 시간 표현은?  I cleaned my room ______.", ["tomorrow", "now", "last night", "every day"], 2,
     "cleaned는 과거형이라 과거 표현 last night이 어울려.", "동사 보고 시간 표현 고르기"),
  match("think", "문장과 시제를 이어 봐.", ["I walk to school.", "I am walking to school.", "I walked to school."],
     {"I walk to school.": "평소에 하는 일(현재)", "I am walking to school.": "지금 하는 중(현재진행)", "I walked to school.": "이미 한 일(과거)"},
     ["평소에 하는 일(현재)", "지금 하는 중(현재진행)", "이미 한 일(과거)"],
     "walk 현재, am walking 현재진행, walked 과거.", "세 시제 비교"),
  short("think", "'**우리는 지난주에 할머니 댁을 방문했다.**'를 영어로 써 봐. (visit, our grandma, last week를 써)", ["We visited our grandma last week."],
     "last week → 과거 visited.", "과거 문장 만들기", tiles=["We", "visited", "our", "grandma", "last", "week."]),
 ],
 writing=[
  wr("yesterday", "부사", "어제", "yesterday morning, yesterday afternoon", "'yesterday'를 넣어 **어제 내가 한 일**을 과거형으로 써 봐. (5단어 이상)",
     "Yesterday I ___ed ___. 처럼 동사 끝에 -ed!", "Yesterday I played board games with my dad.", "37. 과거시제 + yesterday"),
  wr("ago", "부사", "~ 전에", "two days ago, a year ago", "'ago'를 넣어 **얼마 전에 있었던 일**을 써 봐. 기간 뒤에 ago! (5단어 이상)",
     "I visited ___ three days ago. / I learned ___ a year ago.", "I learned to ride a bike two years ago.", "37. 과거 표현 ~ ago"),
 ],
))

# ---------------------------------------------------------------- 38
LESSONS.append(dict(
 n=38, part=6, part_title="시제", title="be동사의 과거형", src=f"{SRC6} · 38. be동사의 과거형, 세부 내용 확인 문제",
 objectives=["am/is → was, are → were로 바꿀 수 있어", "wasn't/weren't 부정문, Was/Were 의문문과 짧은 대답을 만들 수 있어", "you는 한 명이어도 were를 쓴다는 걸 알아"],
 cartoon=CART(38),
 cartoon_note="am, is는 과거에 **was**, are는 과거에 **were**!\nI **was** at home yesterday. / They **were** excited.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("be동사(am, are, is)에도 과거형이 있어. 딱 두 개, **was**와 **were**! '~이었다, ~했다(상태), ~에 있었다'라는 뜻이야."),
  ]),
  sec("core", "핵심 개념: was와 were", [
   table(["현재", "과거", "주어"], [["am", "was", "I"], ["is", "was", "he / she / it / 단수"], ["are", "were", "you / we / they / 복수"]]),
   rule("am·is → was, are → were!"),
   card("you는 늘 were", "You **were** late. (너는 늦었다) — 한 명이어도 were. You was ✕", "amber"),
  ]),
  sec("structure", "부정문·의문문·대답", [
   table(["종류", "모양", "예문"], [["부정문", "was/were + not", "We **were not** busy. / I **wasn't** hungry."], ["의문문", "Was/Were + 주어 ~?", "**Was** he sick? / **Were** they at school?"], ["대답", "Yes, 주어 + was/were. / No, 주어 + wasn't/weren't.", "Yes, he was. / No, they weren't."]]),
   card("줄임말", "was not = **wasn't**, were not = **weren't**", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I was at home yesterday.", "나는 어제 집에 있었다.", "I → was"),
   ex("The movie was interesting.", "그 영화는 재미있었다.", "The movie(하나) → was"),
   ex("My friends were at the park.", "내 친구들은 공원에 있었다.", "복수 → were", level="apply"),
   ex("Were you tired? — Yes, I was.", "너 피곤했니? — 응, 그랬어.", "you → I was", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("They was happy.", "They were happy.", "복수는 were."),
   cmp("You was late.", "You were late.", "you는 were."),
   cmp("Did you were tired?", "Were you tired?", "be동사 과거 질문은 Was/Were로."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["I, he, she, it, 단수 → was", "you, we, they, 복수 → were", "부정: wasn't / weren't", "의문: Was/Were + 주어 ~? → Yes, ~ was/were. / No, ~ wasn't/weren't."]),
   motto("am·is는 was, are는 were!"),
  ]),
 ],
 questions=[
  classify("basic", "was와 were 중 무엇을 쓰는지 주어를 나눠 봐.", ["I", "my friends", "the movie", "you", "she", "we"],
     {"I": "was", "the movie": "was", "she": "was", "my friends": "were", "you": "were", "we": "were"}, ["was", "were"],
     "I, the movie, she → was / my friends, you, we → were.", "was / were 고르기"),
  short("basic", "빈칸에 알맞은 말을 써 봐.  My friends ______ at the park yesterday.", ["were"],
     "My friends(복수) → were.", "복수 → were"),
  short("basic", "부정문으로 바꿔 써 봐.  I was hungry. → ______", ["I was not hungry.", "I wasn't hungry."],
     "was 뒤에 not.", "wasn't"),
  short("apply", "의문문으로 바꿔 써 봐.  You were tired. → ______", ["Were you tired?"],
     "were를 주어 앞으로.", "Were 의문문"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  They was very happy.", ["They were very happy."],
     "They(복수) → were.", "were 고치기"),
  match("apply", "현재 문장과 과거 문장을 이어 봐.", ["I am sick.", "She is at school.", "We are busy."],
     {"I am sick.": "I was sick.", "She is at school.": "She was at school.", "We are busy.": "We were busy."},
     ["I was sick.", "She was at school.", "We were busy."],
     "am·is → was, are → were.", "현재 → 과거 be동사"),
  err("think", "다음 중 **틀린** 것은?", ["Was he sick? — Yes, he was.", "Were they at school? — No, they weren't.", "Did you were tired? — Yes, I did.", "The cake was delicious."], 2,
     "be동사 과거 질문은 Did가 아니라 Were. Were you tired? — Yes, I was.", "Was/Were vs Did"),
  ox("think", "\"You was late this morning.\"은 바른 문장이다.", False,
     "you는 한 명이어도 were. You were late this morning.", "you → were"),
  mc("think", "\"어제는 날씨가 추웠지만, 오늘은 따뜻하다.\"에 맞는 문장은?", ["It is cold yesterday, but it was warm today.", "It was cold yesterday, but it is warm today.", "It were cold yesterday, but it is warm today.", "It was cold yesterday, but it was warm today."], 1,
     "어제(과거) → was, 오늘(현재) → is.", "과거·현재 함께"),
 ],
 writing=[
  wr("nervous", "형용사", "긴장한, 떨리는", "I was nervous., nervous about the test", "'nervous'를 넣어 **was 또는 were**로 과거에 긴장했던 때를 써 봐. (5단어 이상)",
     "I was nervous before ___. 처럼!", "I was nervous before my piano concert.", "38. be동사 과거 was"),
  wr("crowded", "형용사", "붐비는", "", "", "", "", ""),  # 자리표시(22번에서 씀) → 아래에서 바꿈
 ],
))
LESSONS[-1]["writing"][1] = wr("zoo", "명사", "동물원", "at the zoo, go to the zoo", "'zoo'를 넣어 **were**를 쓴 문장으로 지난번 동물원에서 본 동물을 말해 봐. (5단어 이상)",
     "The ___ were ___ at the zoo. 처럼 여럿이면 were!", "The penguins were very cute at the zoo.", "38. be동사 과거 were")

# ---------------------------------------------------------------- 39
LESSONS.append(dict(
 n=39, part=6, part_title="시제", title="일반동사의 과거형", src=f"{SRC6} · 39. 일반동사의 과거형, 세부 내용 확인 문제",
 objectives=["일반동사 과거형은 주어와 상관없이 모양이 하나라는 걸 알아(I/she/they played)", "didn't + 동사원형으로 과거 부정문을 만들 수 있어", "Did + 주어 + 동사원형 ~?으로 질문하고 Yes, ~ did. / No, ~ didn't.로 대답할 수 있어"],
 cartoon=CART(39),
 cartoon_note="과거 질문의 도우미는 **Did**!\nYou saw the bird. → **Did** you **see** the bird? (Did가 과거를 가져가서 see는 원형)\n현재의 do/does처럼 did도 동사의 꼬리를 가져가.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("현재에는 do/does가 부정문·의문문 도우미였지(30~32번)? 과거에는 **did** 하나만 있으면 돼. 주어가 누구든 did!"),
  ]),
  sec("core", "핵심 개념: 과거형과 did", [
   table(["종류", "모양", "예문"], [["긍정문", "주어 + 과거형", "I **watched** a movie. / She **went** to the library."], ["부정문", "주어 + didn't + 동사원형", "I **didn't play** tennis."], ["의문문", "Did + 주어 + 동사원형 ~?", "**Did** you **see** the bird?"], ["대답", "Yes, 주어 + did. / No, 주어 + didn't.", "Yes, I did. / No, she didn't."]]),
   rule("did / didn't 뒤에는 동사원형! (did가 과거를 가져가)"),
   card("과거형은 주어를 안 가려", "I played. / She played. / They played.\n현재처럼 3인칭 단수 -s를 신경 쓸 필요가 없어!", "sky"),
  ]),
  sec("structure", "현재 도우미와 과거 도우미", [
   table(["", "현재", "과거"], [["부정", "don't / doesn't + 원형", "didn't + 원형"], ["의문", "Do / Does + 주어 + 원형?", "Did + 주어 + 원형?"], ["예", "Does she go? / She doesn't go.", "Did she go? / She didn't go."]]),
   card("be동사 과거와 구별", "일반동사 과거 질문: **Did** they win? — Yes, they did.\nbe동사 과거 질문: **Was** she happy? — Yes, she was.\n→ 뒤에 형용사·장소가 오면 Was/Were, 동작·감정이면 Did!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("He did not eat breakfast.", "그는 아침을 먹지 않았다.", "did not + 원형 eat"),
   ex("Did Mina call you?", "미나가 너에게 전화했니?", "Did + Mina + 원형 call"),
   ex("She didn't visit the museum.", "그녀는 박물관에 가지 않았다.", "visited → didn't visit", level="apply"),
   ex("Did you call me? — No, I didn't.", "너 나한테 전화했니? — 아니.", "Did 질문 → didn't 대답", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Did he went home?", "Did he go home?", "Did 뒤는 원형."),
   cmp("She didn't went there.", "She didn't go there.", "didn't 뒤는 원형."),
   cmp("Did you happy?", "Were you happy?", "happy는 형용사 → be동사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["과거형은 주어와 상관없이 같은 모양", "부정: didn't + 동사원형", "의문: Did + 주어 + 동사원형 ~?", "대답: Yes, ~ did. / No, ~ didn't.", "be동사 과거 질문은 Was/Were"]),
   motto("did가 나오면 동사는 원형으로 돌아가!"),
  ]),
 ],
 questions=[
  short("basic", "부정문으로 바꿔 써 봐.  She visited the museum. → ______", ["She didn't visit the museum.", "She did not visit the museum."],
     "didn't + 원형 visit.", "didn't + 원형"),
  short("basic", "의문문으로 바꿔 써 봐.  They watched TV. → ______", ["Did they watch TV?"],
     "Did + they + 원형 watch.", "Did 의문문"),
  short("basic", "부정으로 짧게 대답해 봐.  Did you call me? — No, ______.", ["I didn't", "I did not"],
     "Did 질문 → didn't. No, I didn't.", "Did 짧은 대답"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Did he went home?", ["Did he go home?"],
     "Did 뒤에는 동사원형 go.", "Did + 원형 고치기"),
  classify("apply", "빈칸에 Did와 Was/Were 중 무엇이 알맞은지 나눠 봐.", ["___ you see the rainbow?", "___ she happy?", "___ they win the game?", "___ you at home?", "___ Tom eat lunch?"],
     {"___ you see the rainbow?": "Did", "___ they win the game?": "Did", "___ Tom eat lunch?": "Did", "___ she happy?": "Was/Were", "___ you at home?": "Was/Were"},
     ["Did", "Was/Were"],
     "see, win, eat은 일반동사 → Did. happy(형용사), at home(장소) → Was/Were.", "Did vs Was/Were"),
  ox("apply", "일반동사의 과거형은 주어가 she일 때 -s를 한 번 더 붙인다. (예: she playeds)", False,
     "과거형은 주어와 상관없이 같아. She played.", "과거형은 주어 무관"),
  err("think", "다음 중 **틀린** 문장은?", ["I didn't play tennis.", "Did Mina call you?", "He didn't ate breakfast.", "They watched a movie."], 2,
     "didn't 뒤에는 원형 eat. He didn't eat breakfast.", "didn't + 과거형 오류"),
  mc("think", "\"Did your team win?\" — \"______ We lost 2 to 3.\" 빈칸에 알맞은 것은?", ["Yes, we did.", "No, we didn't.", "No, we weren't.", "Yes, we were."], 1,
     "2대3으로 졌다고 했으니 부정. Did 질문 → No, we didn't.", "상황에 맞는 대답"),
  short("think", "'**너는 그 새를 봤니?**'를 영어로 써 봐. (see, the bird를 써)", ["Did you see the bird?"],
     "Did + you + 원형 see + the bird?", "Did 의문문 만들기", tiles=["Did", "you", "see", "the", "bird?"]),
 ],
 writing=[
  wr("breakfast", "명사", "", "", "", "", "", ""),  # 자리표시(27번에서 씀) → 아래에서 바꿈
  wr("finish", "동사", "끝내다", "finish homework, finish the book", "'finish'를 넣어 친구에게 묻는 **Did 질문**과 짧은 대답을 써 봐.",
     "Did you finish ___? — Yes, I did. / No, I didn't.", "Did you finish the science project? Yes, I did.", "39. Did + 주어 + 원형 ~? 대답"),
 ],
))
LESSONS[-1]["writing"][0] = wr("lunch", "명사", "점심 식사", "eat lunch, for lunch", "'lunch'를 넣어 **어제 점심에 먹지 않은 것**을 didn't로 써 봐. (5단어 이상)",
     "I didn't eat ___ for lunch yesterday. 처럼! didn't 뒤는 원형 eat.", "I didn't eat carrots for lunch yesterday.", "39. didn't + 동사원형")

# ---------------------------------------------------------------- 40
IRR = [["go", "went"], ["come", "came"], ["see", "saw"], ["eat", "ate"], ["have", "had"], ["do", "did"], ["get", "got"], ["make", "made"], ["take", "took"], ["buy", "bought"], ["write", "wrote"], ["give", "gave"], ["run", "ran"], ["swim", "swam"], ["sing", "sang"], ["drink", "drank"], ["bring", "brought"], ["think", "thought"], ["read", "read [레드]"], ["put", "put"]]
LESSONS.append(dict(
 n=40, part=6, part_title="시제", title="규칙동사와 불규칙동사", src=f"{SRC6} · 40. 규칙동사와 불규칙동사, 세부 내용 확인 문제",
 objectives=["규칙동사 과거형 철자(-ed, -d, y → ied, 자음 한 번 더)를 쓸 수 있어", "자주 쓰는 불규칙동사 과거형 20개를 짝으로 익혀", "did/didn't 뒤에서는 불규칙동사도 원형으로 돌아간다는 걸 알아"],
 cartoon=CART(40),
 cartoon_note="walk → walk**ed**처럼 규칙대로 바뀌는 **규칙동사**, go → **went**처럼 제멋대로 바뀌는 **불규칙동사**!\n불규칙동사는 노래처럼 짝으로 외우자. go-went, see-saw, eat-ate…",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("과거형은 대부분 -ed를 붙이면 되지만, 끝 글자에 따라 조금씩 달라. 그리고 go → went처럼 **완전히 다른 모양**으로 바뀌는 동사도 있어. 이런 걸 **불규칙동사**라고 해."),
  ]),
  sec("core", "핵심 개념: 규칙동사 철자", [
   table(["동사 끝", "규칙", "예"], [["대부분", "+ ed", "play → played, watch → watched, open → opened"], ["-e로 끝남", "+ d", "live → lived, dance → danced, hope → hoped"], ["자음 + y", "y → i + ed", "study → studied, carry → carried, cry → cried"], ["모음 + y", "+ ed", "enjoy → enjoyed, stay → stayed"], ["짧은 모음 + 자음 하나", "자음 한 번 더 + ed", "stop → stopped, plan → planned"]]),
   rule("29번(-s)·35번(-ing) 규칙과 비슷해! 끝 글자를 먼저 봐."),
  ]),
  sec("structure", "꼭 외울 불규칙동사 20개", [
   table(["원형", "과거형", "원형", "과거형"], [[IRR[i][0], IRR[i][1], IRR[i + 10][0], IRR[i + 10][1]] for i in range(10)], note="read는 모양은 같지만 과거형은 [레드]로 읽어. put은 모양도 소리도 같아."),
   card("did 뒤에서는 원형으로!", "긍정: She **went** home.\n부정: She **didn't go** home.\n의문: **Did** she **go** home?", "rose"),
   fold("외우는 꿀팁 (펼쳐 보기)", [t("비슷한 소리끼리 묶어 봐.\nsing-sang, drink-drank, swim-swam (i → a)\nbring-brought, think-thought, buy-bought (-ought)\ncome-came, give-gave, make-made, take-took")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She bought a new bag.", "그녀는 새 가방을 샀다.", "buy → bought"),
   ex("We took a bus.", "우리는 버스를 탔다.", "take → took"),
   ex("The car stopped suddenly.", "차가 갑자기 멈췄다.", "stop → stopped(p 한 번 더)", level="apply"),
   ex("He didn't see me.", "그는 나를 보지 못했다.", "didn't + 원형 see", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I goed to the park.", "I went to the park.", "go는 불규칙."),
   cmp("She studyed hard.", "She studied hard.", "자음 + y → ied."),
   cmp("She didn't went there.", "She didn't go there.", "didn't 뒤는 원형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["규칙동사: +ed / -e는 +d / 자음+y는 ied / 짧은 모음+자음은 한 번 더", "불규칙동사는 짝으로 외우기(go-went, see-saw, eat-ate …)", "did/didn't 뒤에서는 원형으로"]),
   motto("규칙은 끝 글자로, 불규칙은 짝으로!"),
  ]),
 ],
 questions=[
  classify("basic", "규칙동사와 불규칙동사로 나눠 봐.", ["open", "go", "watch", "eat", "live", "buy"],
     {"open": "규칙동사", "watch": "규칙동사", "live": "규칙동사", "go": "불규칙동사", "eat": "불규칙동사", "buy": "불규칙동사"}, ["규칙동사", "불규칙동사"],
     "opened, watched, lived는 규칙. went, ate, bought는 불규칙.", "규칙·불규칙 구분"),
  match("basic", "원형과 과거형을 이어 봐.", ["see", "make", "write", "bring"],
     {"see": "saw", "make": "made", "write": "wrote", "bring": "brought"}, ["saw", "made", "wrote", "brought"],
     "see-saw, make-made, write-wrote, bring-brought.", "불규칙 과거형"),
  short("basic", "과거형을 써 봐.  carry → ______", ["carried"],
     "자음 r + y → y를 i로 바꾸고 ed. carried.", "자음 + y → ied"),
  short("apply", "과거형을 써 봐.  plan → ______", ["planned"],
     "짧은 모음 a + 자음 n → n을 한 번 더. planned.", "자음 한 번 더"),
  err("apply", "과거형이 **틀린** 것은?", ["live → lived", "enjoy → enjoyed", "stop → stoped", "take → took"], 2,
     "stop은 짧은 모음 o + 자음 p → stopped.", "철자 오류 찾기"),
  short("apply", "빈칸에 알맞은 과거형을 써 봐. (make)  We ______ a big cake yesterday.", ["made"],
     "make의 과거형은 made(불규칙).", "make → made"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  She didn't went there.", ["She didn't go there.", "She did not go there."],
     "didn't 뒤에는 원형 go.", "didn't + 원형"),
  ox("think", "read의 과거형은 readed이다.", False,
     "read의 과거형은 모양이 같은 read야. 소리만 [레드]로 바뀌어.", "read 과거형"),
  short("think", "'**나는 어제 수영장에서 수영을 했다.**'를 영어로 써 봐. (swim, at the pool, yesterday를 써)", ["I swam at the pool yesterday."],
     "swim의 과거형은 swam(불규칙).", "불규칙 과거 문장 만들기", tiles=["I", "swam", "at", "the", "pool", "yesterday."]),
 ],
 writing=[
  wr("buy", "동사", "사다", "buy a gift, bought a book", "'buy'의 과거형 **bought**를 넣어 최근에 산 물건을 써 봐. (5단어 이상)",
     "I bought a ___ last ___. 처럼!", "My mom bought a new umbrella last week.", "40. 불규칙동사 buy → bought"),
  wr("carry", "동사", "나르다, 들고 가다", "carry a bag, carried a box", "'carry'의 과거형 **carried**를 넣어 누가 무엇을 들고 갔는지 써 봐. (5단어 이상)",
     "I carried ___ to ___. 처럼! 자음 + y → ied.", "I carried the heavy box to my room.", "40. 규칙동사 자음 + y → ied"),
 ],
))

# ---------------------------------------------------------------- 41
LESSONS.append(dict(
 n=41, part=6, part_title="시제", title="미래를 나타내는 will", src=f"{SRC6} · 41. 미래를 나타내는 will, 세부 내용 확인 문제",
 objectives=["will + 동사원형으로 미래의 일·예측·그 자리에서 정한 일을 말할 수 있어", "won't 부정문과 Will 의문문, 짧은 대답을 만들 수 있어", "will 뒤에는 주어와 상관없이 동사원형(be 포함)을 쓴다는 걸 알아"],
 cartoon=CART(41),
 cartoon_note="\"내일 비가 **올 거야**.\" It **will rain** tomorrow.\n\"내가 도와**줄게**!\" I **will help** you.\nwill 뒤에는 언제나 **동사원형**!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("현재, 과거를 배웠으니 이제 **미래**야! 미래를 말하는 첫 번째 방법은 **will**이야. 주어가 누구든 will은 모양이 안 바뀌어서 쉬워."),
  ]),
  sec("core", "핵심 개념: will + 동사원형", [
   table(["쓰임", "예문", "뜻"], [["미래의 일", "I will visit my aunt tomorrow.", "나는 내일 이모 댁에 갈 것이다."], ["예측", "It will rain tomorrow.", "내일 비가 올 것이다."], ["그 자리에서 정한 일·약속", "I will help you.", "내가 너를 도와줄게."]]),
   rule("주어 + will + 동사원형 (will은 안 바뀌고, 뒤는 원형!)"),
   card("be동사는 be로", "She will **be** a doctor. (그녀는 의사가 될 것이다)\nwill is ✕ / will are ✕ → will **be**", "amber"),
  ]),
  sec("structure", "부정문·의문문·대답", [
   table(["종류", "모양", "예문"], [["부정문", "will not(won't) + 원형", "She **won't come** today."], ["의문문", "Will + 주어 + 원형 ~?", "**Will** you **join** us?"], ["대답", "Yes, 주어 + will. / No, 주어 + won't.", "Yes, I will. / No, he won't."]]),
   card("미래 신호", "tomorrow(내일), next week(다음 주), next year(내년), soon(곧), later(나중에), in the future(미래에)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I will call you tomorrow.", "내일 너에게 전화할게.", "will + call"),
   ex("They won't forget you.", "그들은 너를 잊지 않을 것이다.", "won't = will not"),
   ex("Will he be here? — No, he won't.", "그가 여기 올까? — 아니, 안 올 거야.", "Will 질문 → won't", level="apply"),
   ex("I think it will be sunny tomorrow.", "내일은 맑을 것 같아.", "예측, will + be", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She will goes to school.", "She will go to school.", "will 뒤는 원형."),
   cmp("I will to help you.", "I will help you.", "will 뒤에 to ✕."),
   cmp("It will is cold.", "It will be cold.", "be동사는 원형 be."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["will + 동사원형 = ~할 것이다, ~할게", "주어가 누구든 will 모양은 같아", "부정 won't, 의문 Will + 주어 + 원형?", "will be (will is ✕)"]),
   motto("미래는 will, 뒤는 언제나 원형!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 말을 써 봐.  I ______ call you tomorrow.", ["will"],
     "tomorrow(내일) → 미래 will.", "will"),
  short("basic", "부정문으로 바꿔 써 봐.  He will come. → ______", ["He will not come.", "He won't come."],
     "will 뒤에 not. won't로 줄여도 돼.", "won't"),
  short("basic", "의문문으로 바꿔 써 봐.  They will win. → ______", ["Will they win?"],
     "Will을 주어 앞으로.", "Will 의문문"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  She will goes to school.", ["She will go to school."],
     "will 뒤에는 원형 go.", "will + 원형 고치기"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  I think it will ______ sunny tomorrow.", ["be"],
     "will 뒤 be동사는 원형 be.", "will be"),
  classify("apply", "will이 어떤 뜻으로 쓰였는지 나눠 봐.", ["It will snow tomorrow.", "Wait! I will open the door.", "You will like this movie.", "Don't worry. I will help you."],
     {"It will snow tomorrow.": "예측", "You will like this movie.": "예측", "Wait! I will open the door.": "그 자리에서 정한 일·약속", "Don't worry. I will help you.": "그 자리에서 정한 일·약속"},
     ["예측", "그 자리에서 정한 일·약속"],
     "눈이 올 것·영화를 좋아할 것은 예측, 문을 열어 줄게·도와줄게는 말하는 순간 정한 일·약속.", "will의 쓰임"),
  err("think", "다음 중 **틀린** 문장은?", ["We will go home soon.", "Will you join us?", "He will be a teacher.", "I will to visit Jeju next year."], 3,
     "will 뒤에 to를 쓰지 않아. I will visit Jeju next year.", "will to 오류"),
  match("think", "질문과 알맞은 대답을 이어 봐.", ["Will you come to my party?", "Will it rain today?", "Will your parents be home?"],
     {"Will you come to my party?": "Yes, I will.", "Will it rain today?": "No, it won't.", "Will your parents be home?": "Yes, they will."},
     ["Yes, I will.", "No, it won't.", "Yes, they will."],
     "you → I will, it → it won't, your parents → they will.", "Will 짧은 대답"),
  mc("think", "시간 표현과 동사가 **어울리지 않는** 문장은?", ["I visited Busan last year.", "I will visit Busan next year.", "I will visit Busan last year.", "I visit Busan every summer."], 2,
     "last year(작년)는 과거라 will과 어울리지 않아. I visited Busan last year.", "시제와 시간 표현"),
 ],
 writing=[
  wr("future", "명사", "", "", "", "", "", ""),  # 자리표시(이미 쓴 단어) → 아래에서 바꿈
  wr("promise", "동사", "약속하다", "I promise ~, keep a promise", "'promise'를 넣어 **I will ~**로 가족에게 하는 약속을 써 봐. (6단어 이상)",
     "I promise I will ___. 처럼! will 뒤는 원형.", "I promise I will clean my room every day.", "41. will = 약속·의지"),
 ],
))
LESSONS[-1]["writing"][0] = wr("someday", "부사", "언젠가", "someday I will ~", "'someday'를 넣어 **언젠가 내가 될 것·할 것**을 will로 써 봐. (5단어 이상)",
     "Someday I will be a ___. / Someday I will visit ___.", "Someday I will build a flying car.", "41. will + 동사원형(미래)")

# ---------------------------------------------------------------- 42
LESSONS.append(dict(
 n=42, part=6, part_title="시제", title="미래를 나타내는 be going to", src=f"{SRC6} · 42. 미래를 나타내는 be going to, 세부 내용 확인 문제",
 objectives=["am/is/are going to + 동사원형으로 미리 세운 계획과 보이는 근거로 하는 예상을 말할 수 있어", "be going to의 부정문·의문문·짧은 대답을 만들 수 있어", "will(그 자리에서 정함)과 be going to(미리 계획함)의 차이를 구별할 수 있어"],
 cartoon=CART(42),
 cartoon_note="\"이번 주말에 박물관 **갈 예정이야**.\" (이미 정해 둔 계획) → We **are going to** visit the museum.\n\"저 먹구름 봐! 비가 **오겠다**.\" (보이는 근거) → It **is going to** rain.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("미래를 말하는 두 번째 방법은 **be going to**야. 이건 '가다(go)'라는 뜻이 아니라 '**~할 예정이다**'라는 하나의 덩어리야. 6부 시제의 마지막 주제야!"),
  ]),
  sec("core", "핵심 개념: am/is/are going to + 동사원형", [
   pat([("She", "주어"), ("is going to", "~할 예정이다"), ("buy", "동사원형"), ("a book.", "목적어")], ko="그녀는 책을 살 예정이다."),
   table(["주어", "모양"], [["I", "am going to"], ["he / she / it / 단수", "is going to"], ["you / we / they / 복수", "are going to"]]),
   rule("be동사 + going to + 동사원형 (be동사를 빼먹지 마!)"),
  ]),
  sec("structure", "부정·의문, 그리고 will과 비교", [
   table(["종류", "예문"], [["부정문", "He **is not going to** play today."], ["의문문", "**Are** you **going to** cook dinner?"], ["대답", "Is she going to join us? — Yes, she **is**."]], note="be동사가 들어 있어서 be동사 규칙 그대로!"),
   table(["will", "be going to"], [["말하는 순간 정한 일: The phone is ringing. I'll get it! (전화 왔네. 내가 받을게!)", "미리 정해 둔 계획: I'm going to visit Grandma this Saturday. (토요일에 할머니 댁 가기로 했어)"], ["막연한 예측: I think it will rain.", "보이는 근거가 있는 예상: Look at the clouds! It's going to rain."]], title="will과 be going to"),
   card("둘 다 맞는 경우도 많아", "기초 단계에서는 '**미리 계획했거나 눈앞에 근거가 있으면 be going to**, 그 자리에서 정하거나 약속하면 will'만 기억하면 돼.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I am going to study tonight.", "나는 오늘 밤 공부할 예정이다.", "I → am going to"),
   ex("We are going to visit the museum.", "우리는 박물관을 방문할 예정이다.", "미리 세운 계획"),
   ex("Look at those clouds. It is going to rain.", "저 구름들 봐. 비가 오겠어.", "보이는 근거로 하는 예상", level="apply"),
   ex("Are you going to cook dinner? — No, I'm not.", "저녁 요리할 거니? — 아니.", "be동사로 대답", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She going to buy a book.", "She is going to buy a book.", "be동사를 꼭 넣어."),
   cmp("I am going to visits Grandma.", "I am going to visit Grandma.", "going to 뒤는 원형."),
   cmp("Do you going to come?", "Are you going to come?", "be동사로 질문."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["am/is/are going to + 동사원형 = ~할 예정이다", "미리 세운 계획, 눈앞의 근거로 하는 예상", "부정: be동사 + not going to / 의문: Am/Is/Are + 주어 + going to ~?", "will = 그 자리에서 정함·약속 / be going to = 미리 계획함"]),
   motto("계획은 be going to, 즉석 결정은 will!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  She ______ going to buy a book.", ["am", "is", "are", "do"], 1,
     "She → is going to.", "is going to"),
  short("basic", "빈칸에 알맞은 말을 써 봐.  We are going to ______ the museum. (visit)", ["visit"],
     "going to 뒤에는 동사원형 visit.", "going to + 원형"),
  short("basic", "의문문으로 바꿔 써 봐.  You are going to cook dinner. → ______", ["Are you going to cook dinner?"],
     "be동사 Are를 주어 앞으로.", "be going to 의문문"),
  err("apply", "다음 중 **틀린** 문장은?", ["I am going to study tonight.", "They are going to play soccer.", "He going to visit his uncle.", "It is going to rain."], 2,
     "be동사가 빠졌어. He is going to visit his uncle.", "be동사 빠뜨림"),
  short("apply", "부정문으로 바꿔 써 봐.  He is going to play today. → ______", ["He is not going to play today.", "He isn't going to play today.", "He's not going to play today."],
     "is 뒤에 not.", "be going to 부정문"),
  ox("apply", "\"I am going to the park.\"와 \"I am going to play.\"에서 going to의 뜻은 둘 다 '~할 예정이다'이다.", False,
     "첫 문장은 '공원에 가고 있다'(go의 진행형, to + 장소), 둘째 문장은 '놀 예정이다'(going to + 동사원형). 뒤에 동사원형이 오는지 봐.", "going to + 장소 vs + 원형"),
  classify("think", "알맞은 미래 표현을 골라 나눠 봐.", ["(전화가 울린다) 내가 받을게!", "(하늘에 먹구름) 비가 오겠다.", "(지난주에 정함) 이번 토요일에 할머니 댁에 간다.", "(친구가 무거운 짐을 들었다) 내가 도와줄게!"],
     {"(전화가 울린다) 내가 받을게!": "will", "(친구가 무거운 짐을 들었다) 내가 도와줄게!": "will", "(하늘에 먹구름) 비가 오겠다.": "be going to", "(지난주에 정함) 이번 토요일에 할머니 댁에 간다.": "be going to"},
     ["will", "be going to"],
     "그 자리에서 정한 일 → will. 눈앞의 근거·미리 세운 계획 → be going to.", "will vs be going to"),
  short("think", "짧게 대답해 봐.  Is she going to join us? — Yes, ______.", ["she is"],
     "be동사 질문 → Yes, she is.", "be going to 짧은 대답"),
  short("think", "'**우리는 이번 주말에 캠핑을 갈 예정이다.**'를 영어로 써 봐. (go camping, this weekend를 써)", ["We are going to go camping this weekend.", "We're going to go camping this weekend."],
     "We → are going to + 원형 go + camping + this weekend.", "be going to 문장 만들기", tiles=["We", "are", "going", "to", "go", "camping", "this", "weekend."]),
 ],
 writing=[
  wr("vacation", "명사", "방학, 휴가", "summer vacation, during vacation", "'vacation'을 넣어 **방학 계획**을 be going to로 써 봐. (7단어 이상)",
     "I am going to ___ during the vacation. 처럼!", "I am going to learn swimming during the vacation.", "42. be going to = 미리 세운 계획"),
  wr("cloud", "명사", "구름", "dark clouds, a white cloud", "'cloud(s)'를 넣어 **눈앞의 근거로 하는 예상**을 써 봐. (두 문장: 근거 + going to 예상)",
     "Look at the dark clouds. It is going to ___.", "Look at the dark clouds. It is going to rain soon.", "42. be going to = 근거 있는 예상"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
