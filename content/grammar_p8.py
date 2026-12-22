# 영어 문법 50~53번 학습 콘텐츠 초안(8부 전치사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_8부_전치사_설명과_파트별문제.docx (지향 제공)
# 보완: 위치 그림 대신 '상자와 공' 표(그림 목록에 같이 올림), at/on/in 피라미드 표, in vs into, across vs through 비교.
#   원본 53번 by의 수동태(was painted by)는 아직 안 배운 문법이라 빼고 교통수단·옆(by)만 다룸.
#   원본 종합 3번 "My family visits us on Sunday"(어색한 문장)는 쓰지 않음.
# 만화: 50~53번 아직 없음. 50번은 '위치 그림'(상자와 공) 그림도 필요(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p8
from grammar_lib import *

SRC8 = "8부 전치사(설명과 파트별문제).docx"
LESSONS = []

# ---------------------------------------------------------------- 50
LESSONS.append(dict(
 n=50, part=8, part_title="전치사", title="장소를 나타내는 전치사", src=f"{SRC8} · 50. 장소를 나타내는 전치사, 확인 문제",
 objectives=["전치사는 명사 앞에 붙어 장소·시간·방향 등을 나타내고, 뒤에 명사나 목적격이 온다는 걸 알아", "in, on, under, above, in front of, behind, next to, between, near로 위치를 말할 수 있어", "in/on, on/above, between/among의 차이를 구별할 수 있어"],
 cartoon=CART(50),
 cartoon_note="고양이는 어디 있을까? 상자 **안**(in), 상자 **위**(on), 상자 **아래**(under), 상자 **앞**(in front of), 상자 **뒤**(behind), 상자 **옆**(next to)!\n이렇게 명사 **앞**에 붙어 위치를 알려 주는 말이 **전치사**야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("우리말은 '책상 **위에**'처럼 명사 **뒤**에 위치를 붙여. 영어는 반대로 **on** the desk처럼 명사 **앞**에 붙여. 그래서 '앞(前)에 두는(置) 말', **전치사**라고 불러."),
   pat([("The cat", "주어"), ("is", "be동사"), ("under", "전치사"), ("the table.", "전치사 뒤 명사")], ko="고양이는 탁자 아래에 있다."),
   card("전치사 뒤에는 목적격", "14번 기억나? with **me** (O) / with I (X), next to **him** (O)", "amber"),
  ]),
  sec("core", "핵심 개념: 위치 전치사", [
   table(["전치사", "뜻", "예문"], [["in", "~안에", "The fish is **in** the bowl."], ["on", "~위에(닿아서)", "The cat is **on** the chair. / a picture **on** the wall"], ["under", "~아래에", "The ball is **under** the table."], ["above", "~보다 위쪽에(안 닿음)", "The clock is **above** the door."], ["in front of", "~앞에", "a tree **in front of** my house"], ["behind", "~뒤에", "The garden is **behind** the house."], ["next to", "~바로 옆에", "The dog is **next to** me."], ["between A and B", "A와 B 사이에", "The bank is **between** the school **and** the park."], ["near", "~가까이에", "I live **near** the station."]]),
   rule("전치사 + 명사 = 위치를 알려 주는 한 덩어리!"),
  ]),
  sec("structure", "헷갈리는 짝", [
   table(["짝", "차이", "예"], [["in / on", "안쪽 / 표면에 닿음", "in the box(상자 안) / on the box(상자 위)"], ["on / above", "닿아 있음 / 떨어져 위쪽", "A lamp is on the desk. / The lamp is above the desk.(천장에 매달림)"], ["between / among", "둘 사이 / 셋 이상 무리 속", "between Mina and Jun / among her friends"]]),
   card("벽에 붙은 건 on", "벽은 세로지만 표면에 닿아 있으니까 a picture **on** the wall!", "sky"),
   card("질문과 대답", "Where is the cat? (고양이 어디 있어?)\n— It is **under** the bed. (침대 아래에 있어.)", "indigo"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("My books are in the bag.", "내 책들은 가방 안에 있다.", "in = 안"),
   ex("The keys are on the desk.", "열쇠들은 책상 위에 있다.", "on = 표면 위"),
   ex("The picture is above the sofa.", "그림은 소파 위쪽에 있다.", "above = 닿지 않은 위쪽", level="apply"),
   ex("The library is between the bank and the post office.", "도서관은 은행과 우체국 사이에 있다.", "between A and B", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("The dog is next I.", "The dog is next to me.", "next to + 목적격."),
   cmp("in front the house", "in front of the house", "in front of 세 단어 한 덩어리."),
   cmp("between the school or the park", "between the school and the park", "between A and B."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["전치사 + 명사(목적격) = 위치", "in 안 / on 위(닿음) / under 아래 / above 위쪽", "in front of 앞 / behind 뒤 / next to 옆 / near 근처", "between A and B 둘 사이 / among 여럿 속"]),
   motto("위치는 전치사로, 명사 앞에!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 전치사를 써 봐. (물고기는 어항 **안에** 있다.)  The fish is ______ the bowl.", ["in"],
     "안 = in.", "in"),
  match("basic", "전치사와 뜻을 이어 봐.", ["under", "behind", "next to", "above"],
     {"under": "~아래에", "behind": "~뒤에", "next to": "~바로 옆에", "above": "~보다 위쪽에"}, ["~아래에", "~뒤에", "~바로 옆에", "~보다 위쪽에"],
     "under 아래, behind 뒤, next to 옆, above 위쪽.", "위치 전치사 뜻"),
  short("basic", "빈칸에 알맞은 말을 써 봐. (우리 학교는 공원 **바로 옆에** 있다.)  Our school is ______ the park.", ["next to"],
     "바로 옆 = next to.", "next to"),
  mc("apply", "알맞은 것은?  The book is (in / on) the desk. (책이 책상 표면 위에 놓여 있다)", ["in", "on"], 1,
     "표면에 닿아 놓여 있으면 on.", "in vs on"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  The dog is next to I.", ["The dog is next to me."],
     "전치사 뒤에는 목적격 me.", "전치사 + 목적격"),
  classify("apply", "on과 above 중 무엇이 알맞은지 나눠 봐.", ["시계가 문 위쪽 벽에 걸려 있다(문에 닿지 않음)", "컵이 탁자 위에 놓여 있다", "새가 지붕 위 하늘을 날고 있다", "고양이가 의자 위에 앉아 있다"],
     {"시계가 문 위쪽 벽에 걸려 있다(문에 닿지 않음)": "above", "새가 지붕 위 하늘을 날고 있다": "above", "컵이 탁자 위에 놓여 있다": "on", "고양이가 의자 위에 앉아 있다": "on"},
     ["on", "above"],
     "표면에 닿아 있으면 on, 떨어져서 더 높은 곳이면 above.", "on vs above"),
  err("think", "다음 중 **틀린** 문장은?", ["There is a tree in front of my house.", "The bank is between the school and the park.", "The garden is behind of the house.", "I live near the station."], 2,
     "behind는 of 없이 혼자 써. The garden is behind the house.", "behind of 오류"),
  ox("think", "\"between\"은 보통 둘 사이, \"among\"은 셋 이상 무리 속을 말할 때 쓴다.", True,
     "between Mina and Jun(둘 사이), among her friends(여럿 속).", "between vs among"),
  short("think", "'**고양이는 의자 뒤에 있다.**'를 영어로 써 봐. (behind를 써)", ["The cat is behind the chair."],
     "The cat + is + behind + the chair.", "위치 문장 만들기", tiles=["The", "cat", "is", "behind", "the", "chair."]),
 ],
 writing=[
  wr("bookshelf", "명사", "책꽂이", "on the bookshelf, next to the bookshelf", "'bookshelf'와 **위치 전치사**를 넣어 내 방 물건이 어디 있는지 써 봐. (6단어 이상)",
     "My ___ is next to the bookshelf. / There are ___ on the bookshelf.", "My globe is on the top of the bookshelf.", "50. 위치 전치사 + 명사"),
  wr("between", "전치사", "~사이에", "between A and B", "'between A and B'를 넣어 우리 동네의 어떤 장소가 어디 있는지 써 봐. (8단어 이상)",
     "The ___ is between the ___ and the ___.", "The bakery is between the bank and the bookstore.", "50. between A and B"),
 ],
))

# ---------------------------------------------------------------- 51
LESSONS.append(dict(
 n=51, part=8, part_title="전치사", title="시간을 나타내는 전치사", src=f"{SRC8} · 51. 시간을 나타내는 전치사, 확인 문제",
 objectives=["at(정확한 시각), on(요일·날짜), in(월·계절·연도·하루의 때)을 구별할 수 있어", "on Monday morning처럼 특정한 날의 때는 on을 쓴다는 걸 알아", "today, tomorrow, yesterday, last/next ~ 앞에는 전치사를 쓰지 않는다는 걸 알아"],
 cartoon=CART(51),
 cartoon_note="**at** 7 o'clock (콕 찍은 시각) / **on** Monday (달력의 하루) / **in** July, **in** winter (넓은 기간)\n좁은 것부터 at → on → in!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 '어디에'를, 오늘은 '**언제**'를 말하는 전치사를 배워. 같은 at, on, in인데 시간에서는 쓰는 규칙이 따로 있어."),
  ]),
  sec("core", "핵심 개념: at · on · in", [
   table(["전치사", "언제?", "예"], [["at", "정확한 시각·시점 (점)", "at 7 o'clock, at 3:30, at noon, at midnight, at night"], ["on", "요일·날짜 (하루)", "on Monday, on May 3, on my birthday, on Monday morning"], ["in", "월·계절·연도·하루의 때 (기간)", "in July, in winter, in 2026, in the morning, in the evening"]]),
   rule("at은 점, on은 하루, in은 긴 기간!"),
  ]),
  sec("structure", "헷갈리는 것들", [
   table(["표현", "전치사", "까닭"], [["in the morning", "in", "하루 중 아침(기간)"], ["on Monday morning", "on", "'월요일'이라는 특정한 날"], ["at night", "at", "굳어진 표현(외우기)"], ["at noon", "at", "정오 = 시각"]]),
   card("전치사를 안 쓰는 말", "today, tomorrow, yesterday, tonight, this morning, last week, next year\nI will see you **tomorrow**. (in tomorrow ✕)", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I wake up at 7 o'clock.", "나는 7시에 일어난다.", "시각 → at"),
   ex("My birthday is on May 3.", "내 생일은 5월 3일이다.", "날짜 → on"),
   ex("It snows in winter.", "겨울에는 눈이 온다.", "계절 → in", level="apply"),
   ex("We have music class on Friday afternoon.", "우리는 금요일 오후에 음악 수업이 있다.", "특정한 날의 오후 → on", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I study on the evening.", "I study in the evening.", "하루 중 때는 in."),
   cmp("I will visit my grandma in tomorrow.", "I will visit my grandma tomorrow.", "tomorrow 앞엔 전치사 ✕."),
   cmp("in Sunday", "on Sunday", "요일은 on."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["at + 시각(at 9:10, at noon, at night)", "on + 요일·날짜(on Friday, on June 1, on Monday morning)", "in + 월·계절·연도·하루의 때(in April, in summer, in 2017, in the morning)", "today, tomorrow, yesterday, last/next ~ 앞엔 전치사 없음"]),
   motto("점은 at, 하루는 on, 기간은 in!"),
  ]),
 ],
 questions=[
  classify("basic", "at, on, in 중 알맞은 것에 따라 나눠 봐.", ["9 o'clock", "Friday", "summer", "noon", "May 8", "2017"],
     {"9 o'clock": "at", "noon": "at", "Friday": "on", "May 8": "on", "summer": "in", "2017": "in"}, ["at", "on", "in"],
     "시각(9 o'clock, noon) → at, 요일·날짜(Friday, May 8) → on, 계절·연도(summer, 2017) → in.", "at/on/in 분류"),
  short("basic", "빈칸에 알맞은 전치사를 써 봐.  I eat breakfast ______ the morning.", ["in"],
     "하루 중 아침 → in the morning.", "in the morning"),
  mc("basic", "알맞은 것은?  The party is (at / on / in) May 8.", ["at", "on", "in"], 1,
     "특정 날짜 → on.", "날짜 → on"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  I will visit my grandma in tomorrow.", ["I will visit my grandma tomorrow."],
     "tomorrow 앞에는 전치사를 쓰지 않아.", "전치사 없는 시간 표현"),
  err("apply", "다음 중 **틀린** 것은?", ["at midnight", "on my birthday", "in Monday", "in the evening"], 2,
     "요일 앞은 on. on Monday.", "요일 → on"),
  ox("apply", "\"Monday morning\"(월요일 아침)은 morning이 있으니 in을 써서 in Monday morning이라고 한다.", False,
     "특정한 날의 아침이라 on. on Monday morning.", "on + 특정한 날의 때"),
  match("think", "우리말과 영어를 이어 봐.", ["밤에", "정오에", "오후에", "토요일 밤에"],
     {"밤에": "at night", "정오에": "at noon", "오후에": "in the afternoon", "토요일 밤에": "on Saturday night"},
     ["at night", "at noon", "in the afternoon", "on Saturday night"],
     "at night·at noon은 at, 하루의 때는 in, 특정 요일의 밤은 on.", "헷갈리는 시간 표현"),
  mc("think", "빈칸에 들어갈 전치사가 **나머지와 다른** 하나는?", ["I was born ___ 2017.", "It's cold ___ December.", "School starts ___ March.", "We met ___ Christmas Day."], 3,
     "Christmas Day는 특정한 하루라 on, 나머지는 in.", "on vs in"),
  short("think", "'**나는 정오에 점심을 먹는다.**'를 영어로 써 봐. (have lunch, noon을 써)", ["I have lunch at noon."],
     "noon은 시각 → at noon.", "시간 전치사 문장", tiles=["I", "have", "lunch", "at", "noon."]),
 ],
 writing=[
  wr("birthday", "명사", "생일", "on my birthday, a birthday party", "'birthday'를 넣어 내 생일이 **언제인지**를 on 또는 in으로 써 봐. (4단어 이상)",
     "My birthday is on ___ ___. (날짜) / My birthday is in ___. (달)", "My birthday is on October 12.", "51. 날짜 on / 달 in"),
  wr("midnight", "명사", "자정, 밤 12시", "at midnight, before midnight", "'at midnight' 또는 'at night'를 넣어 문장을 써 봐. (5단어 이상)",
     "The stars shine at night. / I was asleep at midnight.", "My family watched fireworks at midnight.", "51. 시각 at"),
 ],
))

# ---------------------------------------------------------------- 52
LESSONS.append(dict(
 n=52, part=8, part_title="전치사", title="방향과 이동을 나타내는 전치사", src=f"{SRC8} · 52. 방향과 이동을 나타내는 전치사, 확인 문제",
 objectives=["to(~로)·from(~에서), into(안으로)·out of(밖으로)를 쓸 수 있어", "across(가로질러)와 through(안을 통과해), toward(~쪽으로)를 구별할 수 있어", "go home처럼 home 앞에는 to를 쓰지 않는다는 걸 알아"],
 cartoon=CART(52),
 cartoon_note="고양이가 상자 **안에 있다**(in) vs 상자 **안으로 뛰어든다**(into)!\n다리를 **건너**(across), 터널을 **통과해**(through), 엄마 **쪽으로**(toward) 달려가요.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("50번은 '**어디에 있는지**'(멈춘 위치), 오늘은 '**어디로 움직이는지**'(움직임)를 말하는 전치사야. go, come, walk, run, jump 같은 움직이는 동사와 자주 같이 다녀."),
  ]),
  sec("core", "핵심 개념: 움직임 전치사", [
   table(["전치사", "뜻", "예문"], [["to", "~로 (도착지)", "I go **to** school."], ["from", "~에서, ~로부터 (출발점)", "This letter is **from** my friend."], ["into", "~안으로", "The cat jumped **into** the box."], ["out of", "~밖으로", "The bird flew **out of** the cage."], ["across", "~을 가로질러 (이쪽 → 저쪽)", "Walk **across** the bridge."], ["through", "~을 통과해 (안을 지나)", "Go **through** the tunnel."], ["toward", "~쪽으로 (방향)", "The boy ran **toward** his mother."]]),
   rule("멈춰 있으면 in, 들어가는 움직임이면 into!"),
  ]),
  sec("structure", "비슷한 짝 구별하기", [
   table(["짝", "차이", "예"], [["in / into", "안에 있는 상태 / 안으로 들어가는 움직임", "The cat is in the box. / The cat jumps into the box."], ["across / through", "평평한 것을 가로지름 / 막힌 공간 안을 지나감", "across the road, across the river / through the tunnel, through the forest"], ["to / toward", "도착지 / 그쪽 방향(도착은 몰라)", "walk to the door / walk toward the door"]]),
   card("home은 to 없이", "go **home**, come **home** (to home ✕)\n하지만 go **to** school, go **to** the park ○", "rose"),
   card("from A to B", "I walk **from** my house **to** school. (집에서 학교까지)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She is walking to the library.", "그녀는 도서관으로 걸어가고 있다.", "to = 도착지"),
   ex("Get out of the room.", "방에서 나와.", "out of = 밖으로"),
   ex("We ran across the field.", "우리는 들판을 가로질러 달렸다.", "across = 가로질러", level="apply"),
   ex("The train goes through the mountain.", "기차가 산을 통과해 간다.", "through = 안을 지나", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I go to home after school.", "I go home after school.", "home 앞엔 to ✕."),
   cmp("The puppy ran in the house. (들어갔다는 뜻)", "The puppy ran into the house.", "들어가는 움직임은 into."),
   cmp("Get out the bus.", "Get out of the bus.", "out of 두 단어 한 덩어리."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["to 도착지 / from 출발점", "into 안으로 / out of 밖으로", "across 가로질러 / through 안을 통과해 / toward ~쪽으로", "go home (to ✕)"]),
   motto("움직이면 into, 건너면 across, 통과하면 through!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 전치사를 써 봐. (이 선물은 이모**에게서** 왔다.)  This gift is ______ my aunt.", ["from"],
     "출처·출발점 = from.", "from"),
  short("basic", "빈칸에 알맞은 전치사를 써 봐. (강아지가 집 **안으로** 달려 들어갔다.)  The puppy ran ______ the house.", ["into"],
     "안으로 들어가는 움직임 = into.", "into"),
  match("basic", "전치사와 뜻을 이어 봐.", ["across", "through", "toward", "out of"],
     {"across": "가로질러", "through": "안을 통과해", "toward": "~쪽으로", "out of": "~밖으로"}, ["가로질러", "안을 통과해", "~쪽으로", "~밖으로"],
     "across 가로질러, through 통과해, toward 쪽으로, out of 밖으로.", "이동 전치사 뜻"),
  classify("apply", "across와 through 중 무엇이 알맞은지 나눠 봐.", ["___ the bridge", "___ the tunnel", "___ the street", "___ the forest", "___ the river"],
     {"___ the bridge": "across", "___ the street": "across", "___ the river": "across", "___ the tunnel": "through", "___ the forest": "through"},
     ["across", "through"],
     "다리·길·강은 이쪽에서 저쪽으로 가로질러(across), 터널·숲은 안을 지나(through).", "across vs through"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  I go to home after school.", ["I go home after school."],
     "home 앞에는 to를 쓰지 않아.", "go home"),
  short("apply", "빈칸에 알맞은 말을 써 봐. (버스**에서 내리세요**.)  Please get ______ the bus.", ["out of"],
     "밖으로 = out of.", "out of"),
  mc("think", "\"The cat is in the box.\"와 \"The cat jumps into the box.\"의 차이로 알맞은 것은?", ["둘 다 상자 안에 있는 상태이다.", "첫 문장은 상자 안에 있는 상태, 둘째 문장은 상자 안으로 들어가는 움직임이다.", "첫 문장은 움직임, 둘째 문장은 상태이다.", "둘째 문장은 틀렸다."], 1,
     "in = 안에 있는 상태, into = 안으로 들어가는 움직임.", "in vs into"),
  err("think", "다음 중 **어색한** 문장은?", ["The boy ran toward his mother.", "We walked across the road.", "The car drove across the tunnel.", "I walk from my house to school."], 2,
     "터널은 안을 지나가니까 through. The car drove through the tunnel.", "through 써야 할 곳"),
  short("think", "'**새가 새장 밖으로 날아갔다.**'를 영어로 써 봐. (flew, out of, cage를 써)", ["The bird flew out of the cage."],
     "The bird + flew + out of + the cage.", "이동 문장 만들기", tiles=["The", "bird", "flew", "out", "of", "the", "cage."]),
 ],
 writing=[
  wr("bridge", "명사", "다리", "cross a bridge, across the bridge", "'across the bridge'를 넣어 문장을 써 봐. (5단어 이상)",
     "We walked across the bridge to ___. 처럼!", "We rode our bikes across the bridge.", "52. across = 가로질러"),
  wr("tunnel", "명사", "터널", "a long tunnel, through the tunnel", "'through the tunnel'을 넣어 문장을 써 봐. (5단어 이상)",
     "The train went through the ___ tunnel. 처럼!", "Our car went through a long tunnel.", "52. through = 안을 통과해"),
 ],
))

# ---------------------------------------------------------------- 53
LESSONS.append(dict(
 n=53, part=8, part_title="전치사", title="기타 자주 쓰이는 전치사", src=f"{SRC8} · 53. 기타 자주 쓰이는 전치사, 확인 문제 (수동태 by는 뺌)",
 objectives=["with(함께·도구), about(~에 대해), for(~을 위해·~동안), by(교통수단·옆), of(~의·~의 양)를 쓸 수 있어", "listen to, look at, wait for, talk about, be good at처럼 짝꿍 표현을 익혀", "by bus(관사 없음)와 on the bus의 차이를 알아"],
 cartoon=CART(53),
 cartoon_note="전치사는 장소·시간만이 아니야!\n친구**와 함께**(with), 로봇**에 대해**(about), 너**를 위해**(for), 버스**로**(by bus), 물 한 컵(a cup **of** water)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("8부의 마지막! 장소·시간·이동 말고도 **누구와, 무엇으로, 무엇에 대해, 누구를 위해**를 나타내는 전치사가 있어. 그리고 동사와 **짝꿍**처럼 붙어 다니는 전치사도 알아보자."),
  ]),
  sec("core", "핵심 개념: 여러 가지 전치사", [
   table(["전치사", "뜻", "예문"], [["with", "~와 함께 / ~을 가지고(도구)", "I play **with** my friend. / I write **with** a pencil."], ["about", "~에 대해", "This book is **about** animals."], ["for", "~을 위해, ~에게 / ~동안", "This gift is **for** you. / I waited **for** an hour."], ["by", "~로(교통수단) / ~옆에", "I go **by** bus. / Sit **by** me."], ["of", "~의 / ~의 양", "a photo **of** my family / a cup **of** water"]]),
   rule("누구와 with, 무엇에 대해 about, 누구를 위해 for, 무엇을 타고 by!"),
  ]),
  sec("structure", "짝꿍 표현", [
   table(["표현", "뜻", "예문"], [["listen to", "~을 듣다", "Please **listen to** the teacher."], ["look at", "~을 보다", "**Look at** the picture."], ["wait for", "~을 기다리다", "We are **waiting for** the bus."], ["talk about", "~에 대해 이야기하다", "Let's **talk about** robots."], ["be good at", "~을 잘하다", "She **is good at** math."]]),
   card("by bus vs on the bus", "**by bus** = 버스를 타고(수단, 관사 ✕): I go to school **by bus**.\n**on the bus** = 버스 안에서(장소): I read **on the bus**.\n걸어서는 **on foot**!", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This story is about a brave girl.", "이 이야기는 용감한 소녀에 관한 것이다.", "about = 주제"),
   ex("I made this card for my mom.", "나는 엄마를 위해 이 카드를 만들었다.", "for = 대상"),
   ex("We go to the beach by bus in summer.", "우리는 여름에 버스로 바다에 간다.", "by = 수단, in = 계절", level="apply"),
   ex("I talk about music with my friend.", "나는 친구와 음악에 대해 이야기한다.", "about = 주제, with = 함께", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Listen the teacher.", "Listen to the teacher.", "listen은 to와 짝."),
   cmp("I'm waiting the train.", "I'm waiting for the train.", "wait는 for와 짝."),
   cmp("I go to school by the bus.", "I go to school by bus.", "by + 교통수단은 관사 ✕."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["with 함께·도구 / about 주제 / for 대상·목적·기간 / by 교통수단·옆 / of ~의·양", "listen to, look at, wait for, talk about, be good at", "by bus(관사 ✕), on foot(걸어서)", "전치사 뒤 대명사는 목적격(with me)"]),
   motto("전치사는 짝꿍 표현으로 통째로 외우기!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 전치사를 써 봐. (나는 형**과 함께** 논다.)  I play ______ my brother.", ["with"],
     "함께 = with.", "with(함께)"),
  short("basic", "빈칸에 알맞은 전치사를 써 봐.  We go to the zoo ______ bus.", ["by"],
     "교통수단 = by, 관사 없이.", "by + 교통수단"),
  match("basic", "문장과 전치사의 뜻을 이어 봐.", ["She writes with a pen.", "This book is about space.", "This present is for you.", "I want a glass of water."],
     {"She writes with a pen.": "도구(~으로)", "This book is about space.": "주제(~에 대해)", "This present is for you.": "대상(~을 위해)", "I want a glass of water.": "양(~의)"},
     ["도구(~으로)", "주제(~에 대해)", "대상(~을 위해)", "양(~의)"],
     "with 도구, about 주제, for 대상, of 양.", "전치사의 뜻"),
  mc("apply", "알맞은 것은?  Please listen (to / about) the teacher.", ["to", "about"], 0,
     "listen은 to와 짝꿍. listen to.", "listen to"),
  mc("apply", "알맞은 것은?  We are waiting (to / for) the train.", ["to", "for"], 1,
     "wait는 for와 짝꿍. wait for.", "wait for"),
  err("apply", "다음 중 **틀린** 문장은?", ["Look at the picture.", "She is good at swimming.", "I go to school by the bus.", "Let's talk about robots."], 2,
     "by + 교통수단은 관사 없이. by bus.", "by bus"),
  ox("think", "\"I waited for an hour.\"의 for는 '~을 위해'라는 뜻이다.", False,
     "for + 시간 길이 = '~동안'. 한 시간 동안 기다렸다.", "for(기간)"),
  classify("think", "빈칸에 알맞은 전치사에 따라 나눠 봐.", ["I'm good ___ drawing.", "Look ___ the stars!", "Thank you ___ the gift.", "I walked ___ the dog. (개와 함께)", "We need a cup ___ sugar."],
     {"I'm good ___ drawing.": "at", "Look ___ the stars!": "at", "Thank you ___ the gift.": "for", "I walked ___ the dog. (개와 함께)": "with", "We need a cup ___ sugar.": "of"},
     ["at", "for", "with", "of"],
     "good at·look at, thank you for, with(함께), a cup of.", "짝꿍 표현"),
  short("think", "'**나는 친구와 함께 음악에 대해 이야기한다.**'를 영어로 써 봐. (talk about, with를 써)", ["I talk about music with my friend.", "I talk with my friend about music."],
     "talk about + 주제, with + 함께하는 사람.", "전치사 두 개 넣어 문장 만들기", tiles=["I", "talk", "about", "music", "with", "my", "friend."]),
 ],
 writing=[
  wr("subway", "명사", "지하철", "by subway, on the subway", "'by subway' 또는 'by bus'를 넣어 어디에 어떻게 가는지 써 봐. (6단어 이상)",
     "I go to ___ by subway. / My dad goes to work by ___.", "My mom goes to work by subway.", "53. by + 교통수단(관사 ✕)"),
  wr("good at", "표현", "~을 잘하다", "be good at math, good at singing", "'good at'을 넣어 나 또는 가족이 **잘하는 것**을 써 봐. (5단어 이상)",
     "I am good at ___. / My brother is good at ___.", "My older brother is good at solving puzzles.", "53. 짝꿍 표현 be good at"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
