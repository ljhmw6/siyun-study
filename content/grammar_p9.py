# 영어 문법 54~60번 학습 콘텐츠 초안(9부 조동사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_9부_조동사_설명과_파트별문제.docx (지향 제공)
# 보완: 조동사 강도 막대(may < should < have to/must), must not vs don't have to 표, 조동사 의문문·대답 한 장 정리.
# 만화: 54~60번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p9
from grammar_lib import *

SRC9 = "9부 조동사(설명과 파트별문제).docx"
LESSONS = []

MODAL_MAP = table(["조동사", "뜻", "예문"], [["can", "~할 수 있다(능력) / ~해도 된다(허락)", "I **can** swim. / You **can** sit here."], ["may", "~해도 될까요(정중한 허락) / ~일지도 모른다", "**May** I come in? / It **may** rain."], ["must", "반드시 ~해야 한다", "You **must** wear a seat belt."], ["should", "~하는 게 좋겠다(조언)", "You **should** rest."], ["have to", "~해야 한다(규칙·상황)", "I **have to** do my homework."]], title="9부 조동사 한눈에 보기")

# ---------------------------------------------------------------- 54
LESSONS.append(dict(
 n=54, part=9, part_title="조동사", title="조동사의 개념", src=f"{SRC9} · 54. 조동사의 개념, 확인 문제",
 objectives=["조동사는 동사 앞에서 능력·허락·의무·조언 같은 뜻을 더해 주는 '도우미 동사'라는 걸 알아", "주어 + 조동사 + 동사원형 순서를 지킬 수 있어", "조동사에도, 뒤 동사에도 -s를 붙이지 않는다는 걸 알아"],
 cartoon=CART(54),
 cartoon_note="I swim. (나는 수영한다) → I **can** swim. (나는 수영**할 수 있다**)\n동사 앞에 붙어서 뜻을 도와주는 말이 **조동사**야. 뒤에는 늘 **동사원형**!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("41번에서 will 뒤에는 동사원형이 온다고 배웠지? will도 사실 **조동사**야! 오늘부터 can, may, must, should 같은 조동사를 배울 거야."),
   MODAL_MAP,
  ]),
  sec("core", "핵심 개념: 주어 + 조동사 + 동사원형", [
   pat([("She", "주어"), ("can", "조동사"), ("dance.", "동사원형")], ko="그녀는 춤출 수 있다."),
   rule("조동사 뒤에는 무조건 동사원형!"),
   table(["규칙", "바른 예", "틀린 예"], [["조동사에 -s ✕", "She **can** dance.", "She cans dance."], ["뒤 동사에 -s ✕", "He should **study**.", "He should studies."], ["to ✕", "I can **swim**.", "I can to swim."]]),
  ]),
  sec("structure", "일반동사 문장과 비교", [
   table(["", "일반동사 문장", "조동사 문장"], [["긍정", "She likes music.", "She can sing."], ["부정", "She does not like music. (do 필요)", "She cannot sing. (조동사 + not)"], ["의문", "Does she like music?", "Can she sing? (조동사를 앞으로)"]]),
   card("조동사는 혼자서도 척척", "be동사처럼 조동사도 부정은 **뒤에 not**, 질문은 **앞으로 점프**! do/does가 필요 없어.\n(단, have to는 예외 — 59번)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I can play the piano.", "나는 피아노를 칠 수 있다.", "can = 능력"),
   ex("You should rest.", "너는 쉬는 게 좋겠다.", "should = 조언"),
   ex("They must finish the work.", "그들은 그 일을 반드시 끝내야 한다.", "must = 강한 의무", level="apply"),
   ex("He can play tennis.", "그는 테니스를 칠 수 있다.", "He여도 can, play 그대로", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Mina should studies harder.", "Mina should study harder.", "조동사 뒤는 원형."),
   cmp("She cans swim.", "She can swim.", "조동사에 -s ✕."),
   cmp("I must to go.", "I must go.", "조동사 뒤에 to ✕."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["조동사 = 동사 앞에서 뜻을 더해 주는 도우미", "주어 + 조동사 + 동사원형", "조동사·뒤 동사 모두 -s ✕, to ✕", "부정은 조동사 + not, 의문은 조동사를 앞으로"]),
   motto("조동사 다음엔 언제나 원형!"),
  ]),
 ],
 questions=[
  mc("basic", "조동사가 들어 있는 문장은?", ["She likes cats.", "She can swim.", "She is happy.", "She swims."], 1,
     "can이 swim을 도와주는 조동사야.", "조동사 찾기"),
  mc("basic", "빈칸에 알맞은 형태는?  He can ______ tennis.", ["play", "plays", "to play", "played"], 0,
     "조동사 뒤에는 동사원형 play.", "조동사 + 원형"),
  short("basic", "빈칸에 알맞은 조동사를 써 봐. (나는 피아노를 칠 **수 있다**.)  I ______ play the piano.", ["can"],
     "~할 수 있다 = can.", "can"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Mina should studies harder.", ["Mina should study harder."],
     "should 뒤에는 원형 study.", "조동사 뒤 원형 고치기"),
  match("apply", "조동사와 뜻을 이어 봐.", ["can", "must", "should", "may"],
     {"can": "~할 수 있다", "must": "반드시 ~해야 한다", "should": "~하는 게 좋겠다", "may": "~일지도 모른다"},
     ["~할 수 있다", "반드시 ~해야 한다", "~하는 게 좋겠다", "~일지도 모른다"],
     "can 능력, must 강한 의무, should 조언, may 가능성(허락도).", "조동사 뜻"),
  err("apply", "조동사의 특징으로 **틀린** 것은?", ["뒤에 동사원형이 온다.", "주어가 3인칭 단수면 조동사에 -s를 붙인다.", "부정문은 조동사 뒤에 not을 붙인다.", "의문문은 조동사를 주어 앞으로 보낸다."], 1,
     "조동사는 주어가 누구든 모양이 같아. She can (cans ✕).", "조동사 특징"),
  ox("think", "\"She can dances well.\"은 주어가 She라서 dances를 쓴 바른 문장이다.", False,
     "조동사 뒤에는 원형. She can dance well.", "조동사 뒤 -s ✕"),
  classify("think", "바른 문장과 틀린 문장으로 나눠 봐.", ["We must leave now.", "He cans ride a bike.", "You should rest.", "I can to swim.", "It will be sunny."],
     {"We must leave now.": "바른 문장", "You should rest.": "바른 문장", "It will be sunny.": "바른 문장", "He cans ride a bike.": "틀린 문장", "I can to swim.": "틀린 문장"},
     ["바른 문장", "틀린 문장"],
     "cans(-s ✕), can to(to ✕)가 틀렸어. will도 조동사라 will be가 맞아.", "조동사 문장 판단"),
  short("think", "'**그들은 그 일을 반드시 끝내야 한다.**'를 영어로 써 봐. (must, finish, the work를 써)", ["They must finish the work."],
     "They + must + 원형 finish + the work.", "조동사 문장 만들기", tiles=["They", "must", "finish", "the", "work."]),
 ],
 writing=[
  wr("ride", "동사", "타다", "ride a bike, ride a horse", "'ride'와 조동사 하나(can, should, must 등)를 넣어 문장을 써 봐. (5단어 이상)",
     "I can ride a ___. / We should ride ___ carefully.", "I can ride a bike without training wheels.", "54. 조동사 + 동사원형"),
  wr("rest", "동사", "쉬다", "take a rest, You should rest.", "'rest'를 넣어 피곤한 가족에게 하는 말을 **조동사**로 써 봐. (4단어 이상)",
     "You should rest ___. 처럼!", "Dad, you should rest on the sofa.", "54. 조동사(should) + 원형"),
 ],
))

# ---------------------------------------------------------------- 55
LESSONS.append(dict(
 n=55, part=9, part_title="조동사", title="can / cannot", src=f"{SRC9} · 55. can / cannot, 확인 문제",
 objectives=["can으로 능력(~할 수 있다)·가능·허락(~해도 된다)을 말할 수 있어", "cannot(can't)으로 '할 수 없다·하면 안 된다'를 말할 수 있어", "Can + 주어 + 동사원형 ~? 질문과 Yes, ~ can. / No, ~ can't. 대답을 할 수 있어"],
 cartoon=CART(55),
 cartoon_note="\"나 자전거 **탈 수 있어**!\" I **can** ride a bike.\n\"수영은 **못 해**.\" I **can't** swim.\n\"네 연필 **써도 돼**?\" **Can** I use your pencil?",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("조동사 중 가장 많이 쓰는 **can**! '할 수 있다'는 능력뿐 아니라 '해도 돼'라는 허락에도 써."),
  ]),
  sec("core", "핵심 개념: can의 세 가지 뜻", [
   table(["뜻", "예문", "해석"], [["능력", "I **can** ride a bike. / Birds **can** fly.", "자전거를 탈 수 있다. / 새는 날 수 있다."], ["가능", "It **can** be cold here in winter.", "여기는 겨울에 추울 수 있다."], ["허락", "**Can** I use your pencil? / You **can** sit here.", "연필 써도 돼? / 여기 앉아도 돼."]]),
   rule("can + 동사원형, 부정은 cannot / can't (붙여 써!)"),
  ]),
  sec("structure", "부정문·의문문·대답", [
   table(["종류", "모양", "예문"], [["부정문", "cannot(can't) + 원형", "I **can't** swim. / You **can't** park here."], ["의문문", "Can + 주어 + 원형 ~?", "**Can** you help me?"], ["대답", "Yes, 주어 + can. / No, 주어 + can't.", "Yes, I can. / No, he can't."]]),
   card("cannot은 한 단어", "cannot (O) / can not (기본형으로 안 써)\n줄이면 can't [캔트]", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("She can speak English.", "그녀는 영어를 말할 수 있다.", "능력"),
   ex("We can't see the stars tonight.", "오늘 밤에는 별을 볼 수 없다.", "불가능"),
   ex("Can Mina play the piano? — Yes, she can.", "미나는 피아노를 칠 수 있니? — 응.", "Mina → she", level="apply"),
   ex("You can't run in the library.", "도서관에서 뛰면 안 돼.", "can't = 하면 안 된다", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Can she sings?", "Can she sing?", "Can 뒤는 원형."),
   cmp("My sister can draws well.", "My sister can draw well.", "can 뒤는 원형."),
   cmp("Can you swim? — Yes, I do.", "— Yes, I can.", "can으로 묻면 can으로 대답."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["can = 능력·가능·허락", "cannot / can't = 할 수 없다, 하면 안 된다", "Can + 주어 + 원형 ~?", "Yes, ~ can. / No, ~ can't."]),
   motto("할 수 있으면 can, 못 하면 can't!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  My sister can (draw / draws) well.", ["draw", "draws"], 0,
     "can 뒤에는 원형 draw.", "can + 원형"),
  short("basic", "부정문으로 바꿔 써 봐.  He can run fast. → ______", ["He cannot run fast.", "He can't run fast."],
     "can → cannot(can't).", "cannot"),
  short("basic", "의문문으로 바꿔 써 봐.  You can speak French. → ______", ["Can you speak French?"],
     "Can을 주어 앞으로.", "Can 의문문"),
  short("apply", "긍정으로 짧게 대답해 봐.  Can Mina play the piano? — Yes, ______.", ["she can"],
     "Mina → she, can으로 대답.", "Yes, she can."),
  classify("apply", "can이 어떤 뜻으로 쓰였는지 나눠 봐.", ["Birds can fly.", "Can I use your eraser?", "I can speak two languages.", "You can go out now.", "Penguins can't fly."],
     {"Birds can fly.": "능력", "I can speak two languages.": "능력", "Penguins can't fly.": "능력", "Can I use your eraser?": "허락", "You can go out now.": "허락"},
     ["능력", "허락"],
     "날 수 있다·말할 수 있다·날 수 없다는 능력, 써도 돼?·나가도 돼는 허락.", "can의 뜻 구분"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Can she sings?", ["Can she sing?"],
     "Can 뒤에는 원형 sing.", "Can + 원형 고치기"),
  err("think", "질문과 대답이 **어울리지 않는** 것은?", ["Can you swim? — Yes, I can.", "Can he cook? — No, he can't.", "Can they come? — Yes, they do.", "Can I sit here? — Sure, you can."], 2,
     "can 질문에는 can으로. Yes, they can.", "can 대답"),
  ox("think", "\"You can't park here.\"는 '여기에 주차할 수 없다(주차하면 안 된다)'는 뜻이다.", True,
     "can't는 '할 수 없다' 또는 '하면 안 된다(금지)'로 쓰여.", "can't = 금지"),
  short("think", "'**나를 도와줄 수 있니?**'를 영어로 써 봐. (help를 써)", ["Can you help me?"],
     "Can + you + 원형 help + me(목적격)?", "Can 의문문 만들기", tiles=["Can", "you", "help", "me?"]),
 ],
 writing=[
  wr("whistle", "동사", "휘파람을 불다", "whistle a song, can whistle", "'whistle'을 넣어 **할 수 있는지·없는지**를 can 또는 can't로 써 봐. (4단어 이상)",
     "I can't whistle yet. / My dad can whistle ___.", "My dad can whistle very loudly.", "55. can / can't = 능력"),
  wr("borrow", "동사", "", "", "", "", "", ""),  # 자리표시(이미 쓴 단어) → 아래에서 바꿈
 ],
))
LESSONS[-1]["writing"][1] = wr("eraser", "명사", "지우개", "use your eraser, a pink eraser", "'eraser'를 넣어 친구에게 **허락을 구하는 Can I ~?** 질문을 써 봐. (5단어 이상)",
     "Can I use your eraser? 처럼!", "Can I use your eraser for a minute?", "55. Can I ~? = 허락 구하기")

# ---------------------------------------------------------------- 56
LESSONS.append(dict(
 n=56, part=9, part_title="조동사", title="may", src=f"{SRC9} · 56. may, 확인 문제",
 objectives=["May I ~?로 정중하게 허락을 구할 수 있어", "may로 '~일지도 모른다'(확실하지 않은 가능성)를 말할 수 있어", "may not의 두 가지 뜻(하면 안 된다 / 아닐지도 모른다)을 문맥으로 구별할 수 있어"],
 cartoon=CART(56),
 cartoon_note="선생님께: \"**May** I come in?\" (들어가도 될까요? — 정중하게)\n하늘을 보며: \"It **may** rain.\" (비가 올지도 몰라 — 확실하지 않음)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제 Can I ~?로 허락을 구했지? 선생님이나 어른께는 **May I ~?**가 더 공손해. may는 그 밖에 '**~일지도 몰라**'라는 뜻도 있어."),
  ]),
  sec("core", "핵심 개념: may의 두 가지 뜻", [
   table(["뜻", "예문", "해석"], [["정중한 허락", "**May** I come in? / **May** I ask a question?", "들어가도 될까요? / 질문해도 될까요?"], ["가능성(확실하지 않음)", "It **may** rain this afternoon. / She **may** be at home.", "오후에 비가 올지도 모른다. / 그녀는 집에 있을지도 모른다."]]),
   rule("may + 동사원형 (be동사도 be로: may be)"),
  ]),
  sec("structure", "부정문·의문문·can과 비교", [
   table(["종류", "예문", "해석"], [["부정(금지)", "You **may not** enter this room.", "이 방에 들어가면 안 됩니다."], ["부정(가능성)", "He **may not** come today.", "그는 오늘 안 올지도 모른다."], ["의문(허락)", "**May** I use your phone?", "전화기를 써도 될까요?"], ["대답", "Yes, you may. / Of course. / Sorry, you can't.", ""]]),
   table(["Can I ~?", "May I ~?"], [["친구·가족에게 편하게", "선생님·어른·처음 보는 사람에게 공손하게"]], title="허락 구할 때"),
   card("maybe와 may be", "**maybe** = 아마(부사, 한 단어): Maybe it will rain.\n**may be** = ~일지도 모른다(조동사 + be): She may be tired.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("May I go out?", "밖에 나가도 될까요?", "정중한 허락"),
   ex("We may visit the museum tomorrow.", "우리는 내일 박물관에 갈지도 모른다.", "가능성"),
   ex("She may be busy now.", "그녀는 지금 바쁠지도 모른다.", "may + be", level="apply"),
   ex("You may not use phones in class.", "수업 중에는 휴대폰을 쓰면 안 됩니다.", "may not = 금지", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She may is busy.", "She may be busy.", "may 뒤 be동사는 be."),
   cmp("May I to come in?", "May I come in?", "may 뒤에 to ✕."),
   cmp("He mays come later.", "He may come later.", "조동사에 -s ✕."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["May I ~? = 정중하게 허락 구하기", "may = ~일지도 모른다(확실하지 않음)", "may not = 하면 안 된다 / 아닐지도 모른다", "maybe(아마) ≠ may be(~일지도 모른다)"]),
   motto("공손한 부탁과 '아마도'는 may!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 말을 써 봐.  ______ I come in? (들어가도 될까요?)", ["May", "Can"],
     "정중한 허락 May I ~? (Can I ~?도 맞지만 May가 더 공손해)", "May I ~?"),
  mc("basic", "알맞은 것은?  It (may / must) rain later. (비가 **올지도** 모른다.)", ["may", "must"], 0,
     "확실하지 않은 가능성 → may. must는 '틀림없이'.", "may = 가능성"),
  mc("basic", "\"She may be busy now.\"의 뜻은?", ["그녀는 지금 바빠야 한다.", "그녀는 지금 바쁠지도 모른다.", "그녀는 지금 바쁘지 않다.", "그녀는 지금 바빠도 된다."], 1,
     "may be = ~일지도 모른다.", "may 해석"),
  short("apply", "부정문으로 바꿔 써 봐.  He may come today. → ______", ["He may not come today."],
     "may 뒤에 not. (may not은 줄여 쓰지 않아)", "may not"),
  classify("apply", "may가 어떤 뜻인지 나눠 봐.", ["May I ask a question?", "It may snow tonight.", "May I open the window?", "He may be at the library."],
     {"May I ask a question?": "허락", "May I open the window?": "허락", "It may snow tonight.": "가능성", "He may be at the library.": "가능성"},
     ["허락", "가능성"],
     "May I ~?는 허락, 눈이 올지도·도서관에 있을지도는 가능성.", "may 뜻 구분"),
  err("apply", "다음 중 **틀린** 문장은?", ["May I use your phone?", "We may visit Busan.", "She may is tired.", "You may not enter."], 2,
     "may 뒤 be동사는 원형 be. She may be tired.", "may + be"),
  ox("think", "\"May I ~?\"는 \"Can I ~?\"보다 더 공손하게 허락을 구하는 말이다.", True,
     "선생님이나 어른께 May I ~?를 쓰면 더 예의 바르게 들려.", "May vs Can"),
  mc("think", "선생님께 **공손하게** 화장실에 가도 되는지 물을 때 가장 알맞은 말은?", ["I go to the restroom.", "May I go to the restroom?", "You may go to the restroom.", "I must go to the restroom?"], 1,
     "정중하게 허락을 구할 땐 May I ~?", "상황에 맞는 may"),
  short("think", "'**오늘 오후에 비가 올지도 모른다.**'를 영어로 써 봐. (rain, this afternoon을 써)", ["It may rain this afternoon."],
     "날씨 It + may + 원형 rain.", "may 문장 만들기", tiles=["It", "may", "rain", "this", "afternoon."]),
 ],
 writing=[
  wr("open", "동사", "열다", "open the window, open the door", "'open'을 넣어 선생님께 **May I ~?**로 공손하게 묻는 문장을 써 봐. (4단어 이상)",
     "May I open the ___? 처럼!", "May I open the window, please?", "56. May I ~? = 공손한 허락"),
  wr("snow", "동사", "눈이 오다", "It may snow., snow a lot", "'snow'를 넣어 **~일지도 모른다**는 문장을 may로 써 봐. (4단어 이상)",
     "It may snow ___. 처럼!", "It may snow on Christmas Day.", "56. may = 가능성"),
 ],
))

# ---------------------------------------------------------------- 57
LESSONS.append(dict(
 n=57, part=9, part_title="조동사", title="must", src=f"{SRC9} · 57. must, 확인 문제",
 objectives=["must로 '반드시 ~해야 한다'(강한 의무)를 말할 수 있어", "must not(mustn't) = '~하면 안 된다'(금지)를 쓸 수 있어", "must not(금지)과 don't have to(할 필요 없다)의 차이를 구별하고, must의 '틀림없이 ~일 것이다'도 알아"],
 cartoon=CART(57),
 cartoon_note="\"안전벨트 **꼭 매야 해**!\" You **must** wear a seat belt.\n\"복도에서 **뛰면 안 돼**!\" You **must not** run in the hallway.\nmust not은 '안 해도 돼'가 아니라 '**하면 안 돼**'야!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("must는 아주 **강한** 조동사야. '꼭, 반드시 해야 해!'라고 말할 때 써. 그리고 not이 붙으면 '**절대 하면 안 돼!**'가 돼."),
  ]),
  sec("core", "핵심 개념: must와 must not", [
   table(["모양", "뜻", "예문"], [["must + 원형", "반드시 ~해야 한다(강한 의무)", "You **must** wear a seat belt. / We **must** keep the classroom clean."], ["must not(mustn't) + 원형", "~하면 안 된다(금지)", "You **must not** run in the hallway."], ["must be ~", "틀림없이 ~일 것이다(강한 추측)", "He is very tired. He **must be** sleepy."]]),
   rule("must = 꼭 해! / must not = 절대 하지 마!"),
  ]),
  sec("structure", "must not ≠ don't have to", [
   table(["표현", "뜻", "예문"], [["must not", "하면 안 된다(금지)", "You **must not** touch the hot pan. (만지면 안 돼)"], ["don't have to", "할 필요 없다(해도 되고 안 해도 됨)", "You **don't have to** bring lunch. (안 가져와도 돼)"]]),
   card("Must I ~?에 '아니'라고 할 때", "Must I finish this today?\n— Yes, you must. (응, 꼭 해야 해)\n— No, you **don't have to**. (아니, 안 해도 돼)\n※ No, you mustn't.라고 하면 '하면 안 돼'가 돼서 뜻이 달라져!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I must finish my homework today.", "나는 오늘 숙제를 반드시 끝내야 한다.", "강한 의무"),
   ex("Students mustn't use phones during the test.", "학생들은 시험 중 휴대폰을 쓰면 안 된다.", "mustn't = 금지"),
   ex("You must stop at a red light.", "빨간불에서는 반드시 멈춰야 한다.", "규칙", level="apply"),
   ex("The lights are on. Someone must be home.", "불이 켜져 있어. 누군가 집에 있는 게 틀림없어.", "강한 추측", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("You must not bring lunch. (안 가져와도 된다는 뜻)", "You don't have to bring lunch.", "'안 해도 돼'는 don't have to."),
   cmp("He musts go.", "He must go.", "조동사에 -s ✕."),
   cmp("You must to wear a helmet.", "You must wear a helmet.", "must 뒤에 to ✕."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["must + 원형 = 반드시 ~해야 한다", "must not / mustn't = ~하면 안 된다(금지)", "don't have to = 할 필요 없다(금지 아님)", "must be ~ = 틀림없이 ~일 것이다"]),
   motto("must not은 금지, don't have to는 자유!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 말을 써 봐. (너는 **반드시** 최선을 다해야 한다.)  You ______ do your best.", ["must"],
     "반드시 ~해야 한다 = must.", "must"),
  mc("basic", "알맞은 것은?  You (must / may) stop at a red light. (반드시 멈춰야 한다)", ["must", "may"], 0,
     "꼭 지켜야 하는 규칙 → must.", "must = 강한 의무"),
  short("basic", "must not을 써서 금지 문장으로 바꿔 써 봐.  You use your phone here. → ______", ["You must not use your phone here.", "You mustn't use your phone here."],
     "must not + 원형 use.", "must not = 금지"),
  match("apply", "표현과 뜻을 이어 봐.", ["must", "must not", "don't have to"],
     {"must": "반드시 해야 한다", "must not": "하면 안 된다", "don't have to": "할 필요 없다"}, ["반드시 해야 한다", "하면 안 된다", "할 필요 없다"],
     "must 의무, must not 금지, don't have to 필요 없음.", "의무·금지·불필요"),
  classify("apply", "빈칸에 must not과 don't have to 중 무엇이 알맞은지 나눠 봐.", ["You ___ touch the hot pan. It's dangerous.", "Tomorrow is Sunday. You ___ get up early.", "You ___ cross the street at a red light.", "It's free. You ___ pay."],
     {"You ___ touch the hot pan. It's dangerous.": "must not", "You ___ cross the street at a red light.": "must not", "Tomorrow is Sunday. You ___ get up early.": "don't have to", "It's free. You ___ pay.": "don't have to"},
     ["must not", "don't have to"],
     "위험하거나 규칙 위반이면 금지(must not), 안 해도 괜찮으면 don't have to.", "must not vs don't have to"),
  err("apply", "다음 중 **틀린** 문장은?", ["We must keep the library quiet.", "You must not run here.", "He musts finish it today.", "You mustn't be late."], 2,
     "조동사에 -s를 붙이지 않아. He must finish it today.", "must에 -s ✕"),
  mc("think", "\"Must I bring my notebook?\"에 '**그럴 필요 없어**'라고 대답하려면?", ["No, you mustn't.", "No, you don't have to.", "Yes, you must.", "No, I can't."], 1,
     "필요 없다 = don't have to. mustn't는 '가져오면 안 돼'가 돼.", "Must 질문에 부정 대답"),
  ox("think", "\"She ate three bowls of rice. She must be full.\"에서 must는 '반드시 배불러야 한다'는 의무를 나타낸다.", False,
     "단서(밥 세 그릇)로 하는 강한 추측. '틀림없이 배부를 거야.'", "must = 강한 추측"),
  short("think", "'**우리는 교실을 깨끗하게 유지해야 한다.**'를 영어로 써 봐. (must, keep, the classroom, clean을 써)", ["We must keep the classroom clean."],
     "We + must + keep + the classroom + clean.", "must 문장 만들기", tiles=["We", "must", "keep", "the", "classroom", "clean."]),
 ],
 writing=[
  wr("helmet", "명사", "헬멧, 안전모", "wear a helmet", "'helmet'을 넣어 **must**로 꼭 지켜야 할 안전 규칙을 써 봐. (6단어 이상)",
     "You must wear a helmet when you ___.", "You must wear a helmet when you ride a bike.", "58. must = 강한 의무"),
  wr("hallway", "명사", "복도", "in the hallway, run in the hallway", "'hallway'를 넣어 **must not**으로 학교 금지 규칙을 써 봐. (6단어 이상)",
     "We must not ___ in the hallway.", "We must not shout in the hallway.", "57. must not = 금지"),
 ],
))
LESSONS[-1]["writing"][0]["grammar"] = "57. must = 강한 의무"

# ---------------------------------------------------------------- 58
LESSONS.append(dict(
 n=58, part=9, part_title="조동사", title="should", src=f"{SRC9} · 58. should, 확인 문제",
 objectives=["should로 '~하는 게 좋겠다'(조언·권유)를 말할 수 있어", "shouldn't로 '~하지 않는 게 좋겠다'를, Should I ~?로 조언을 구할 수 있어", "must(꼭 해야 함)와 should(하는 게 좋음)의 강도 차이를 구별할 수 있어"],
 cartoon=CART(58),
 cartoon_note="친구가 감기에 걸렸어. \"너 물을 더 **마시는 게 좋겠어**.\" You **should** drink more water.\nshould는 **부드러운 조언**! must보다 덜 강해.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제 must는 '꼭 해야 해!'였지? 오늘 배울 **should**는 '~하는 게 **좋겠어**'라고 **조언**할 때 쓰는 부드러운 조동사야."),
  ]),
  sec("core", "핵심 개념: should = 조언", [
   table(["모양", "뜻", "예문"], [["should + 원형", "~하는 게 좋겠다", "You **should** get some rest."], ["shouldn't + 원형", "~하지 않는 게 좋겠다", "You **shouldn't** eat too much candy."], ["Should I ~?", "내가 ~하는 게 좋을까?", "**Should** I call her? — Yes, you should."]]),
   rule("조언은 should, 강한 규칙은 must!"),
  ]),
  sec("structure", "강도 비교", [
   table(["약함 ←", "", "→ 강함"], [["may (해도 된다)", "should (하는 게 좋다)", "must / have to (반드시 해야 한다)"]], title="조동사 강도 막대"),
   table(["must", "should"], [["You **must** wear a helmet. (규칙, 꼭!)", "You **should** wear a warm coat. (조언, 그러는 게 좋아)"], ["You **must** study. (공부 꼭 해야 해 — 강하게)", "You **should** study. (공부하는 게 좋겠어 — 부드럽게)"]]),
   card("의문사와 함께", "What **should** we do? (우리 뭘 해야 할까?)\nWhere **should** I put this? (이거 어디에 두는 게 좋을까?)", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("We should help our friends.", "우리는 친구들을 도와주는 게 좋겠다.", "조언"),
   ex("He shouldn't stay up late.", "그는 늦게까지 깨어 있지 않는 게 좋겠다.", "shouldn't"),
   ex("Should he go now? — No, he shouldn't.", "그가 지금 가는 게 좋을까? — 아니.", "Should 질문·대답", level="apply"),
   ex("You should study a little every day.", "너는 매일 조금씩 공부하는 게 좋겠다.", "습관 조언", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("We should helps our neighbors.", "We should help our neighbors.", "should 뒤는 원형."),
   cmp("You don't should worry.", "You shouldn't worry.", "조동사 부정은 should + not."),
   cmp("Do I should call her?", "Should I call her?", "조동사를 앞으로."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["should + 원형 = ~하는 게 좋겠다(조언)", "shouldn't = ~하지 않는 게 좋겠다", "Should I ~? = 조언 구하기", "강도: may < should < must"]),
   motto("친구에게 조언할 땐 should!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 알맞은 조동사를 써 봐. (너는 좀 **쉬는 게 좋겠다**.)  You ______ get some rest.", ["should"],
     "조언 = should.", "should"),
  mc("basic", "알맞은 것은?  We should (help / helps) our neighbors.", ["help", "helps"], 0,
     "should 뒤에는 원형 help.", "should + 원형"),
  short("basic", "부정문으로 바꿔 써 봐.  She should eat breakfast. → ______", ["She should not eat breakfast.", "She shouldn't eat breakfast."],
     "should + not.", "shouldn't"),
  short("apply", "의문문으로 바꿔 써 봐.  I should tell the truth. → ______", ["Should I tell the truth?"],
     "Should를 주어 앞으로.", "Should 의문문"),
  short("apply", "부정으로 짧게 대답해 봐.  Should he go now? — No, ______.", ["he shouldn't", "he should not"],
     "Should 질문 → No, he shouldn't.", "Should 대답"),
  classify("apply", "규칙(must)과 조언(should) 중 더 알맞은 것으로 나눠 봐.", ["시험 중에는 휴대폰을 꺼야 한다(학교 규칙)", "감기 걸린 친구에게: 일찍 자는 게 좋겠어", "운전할 때는 안전벨트를 매야 한다(법)", "책을 더 많이 읽는 게 좋겠어"],
     {"시험 중에는 휴대폰을 꺼야 한다(학교 규칙)": "must", "운전할 때는 안전벨트를 매야 한다(법)": "must", "감기 걸린 친구에게: 일찍 자는 게 좋겠어": "should", "책을 더 많이 읽는 게 좋겠어": "should"},
     ["must", "should"],
     "규칙·법처럼 꼭 지켜야 하면 must, 부드러운 조언은 should.", "must vs should"),
  err("think", "다음 중 **틀린** 문장은?", ["You should drink more water.", "You don't should worry.", "What should we do?", "He shouldn't stay up late."], 1,
     "조동사 부정은 should not(shouldn't). You shouldn't worry.", "should 부정 오류"),
  ox("think", "\"You must study.\"는 \"You should study.\"보다 더 강하게 말하는 느낌이다.", True,
     "must는 꼭 해야 하는 강한 의무, should는 부드러운 조언.", "강도 비교"),
  short("think", "'**너는 늦게 자지 않는 게 좋겠다.**'를 영어로 써 봐. (shouldn't, go to bed late를 써)", ["You shouldn't go to bed late.", "You should not go to bed late."],
     "You + shouldn't + 원형 go to bed + late.", "should 부정 문장", tiles=["You", "shouldn't", "go", "to", "bed", "late."]),
 ],
 writing=[
  wr("advice", "명사", "", "", "", "", "", ""),  # 자리표시(이미 쓴 단어) → 아래에서 바꿈
  wr("worry", "동사", "걱정하다", "Don't worry., worry about", "'worry'를 넣어 걱정하는 친구에게 **shouldn't**로 조언해 봐. (5단어 이상)",
     "You shouldn't worry about ___. 처럼!", "You shouldn't worry about the test too much.", "58. shouldn't = ~하지 않는 게 좋겠다"),
 ],
))
LESSONS[-1]["writing"][0] = wr("cold", "명사", "감기", "have a cold, catch a cold", "'have a cold'(감기에 걸리다)를 넣어 감기 걸린 친구에게 **should**로 조언해 봐. (두 문장)",
     "You have a cold. You should ___.", "You have a cold. You should drink warm tea.", "58. should = 조언")

# ---------------------------------------------------------------- 59
LESSONS.append(dict(
 n=59, part=9, part_title="조동사", title="have to", src=f"{SRC9} · 59. have to, 확인 문제",
 objectives=["have to / has to + 동사원형으로 '~해야 한다'(규칙·상황 때문의 의무)를 말할 수 있어", "don't / doesn't have to(~할 필요 없다)를 쓸 수 있어", "Do/Does ~ have to ~? 질문을 만들고, doesn't/Does 뒤에는 has가 아닌 have를 쓴다는 걸 알아"],
 cartoon=CART(59),
 cartoon_note="학교 규칙 때문에 \"교복을 **입어야 해**.\" I **have to** wear a uniform.\n동생은? She **has to** get up early. (he/she/it이면 **has to**)\n안 해도 되면? I **don't have to** go today.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("have to도 must처럼 '~해야 한다'는 뜻이야. 그런데 **have**가 일반동사라서 부정문·의문문에 **do/does**가 필요해. 5부 일반동사 규칙을 떠올려 봐!"),
  ]),
  sec("core", "핵심 개념: have to / has to", [
   table(["주어", "모양", "예문"], [["I / you / we / they / 복수", "have to + 원형", "I **have to** clean my room."], ["he / she / it / 단수", "has to + 원형", "She **has to** get up early."]]),
   rule("have to + 동사원형 (he·she·it이면 has to)"),
  ]),
  sec("structure", "부정문·의문문 (do/does 필요!)", [
   table(["종류", "모양", "예문"], [["부정문", "don't / doesn't have to + 원형", "I **don't have to** go today. / He **doesn't have to** cook."], ["의문문", "Do / Does + 주어 + have to + 원형 ~?", "**Do** you **have to** leave now? / **Does** she **have to** wear a uniform?"], ["대답", "Yes, ~ do/does. / No, ~ don't/doesn't.", "Yes, I do. / No, she doesn't."]]),
   card("doesn't·Does 뒤엔 have", "does가 -s를 가져가니까 has가 아니라 **have**!\nHe doesn't **has** to ✕ → He doesn't **have** to ○\nDoes Tom **has** to ✕ → Does Tom **have** to ○", "rose"),
   table(["must", "have to"], [["말하는 사람이 꼭 필요하다고 느낄 때: I must remember her birthday.", "규칙·일정·상황 때문에: I have to wear a uniform at school."], ["부정 must not = 하면 안 된다", "부정 don't have to = 할 필요 없다"]], title="must vs have to"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("They have to wear uniforms.", "그들은 교복을 입어야 한다.", "규칙"),
   ex("My brother has to study.", "내 남동생은 공부해야 한다.", "3인칭 단수 → has to"),
   ex("He doesn't have to cook dinner.", "그는 저녁을 요리할 필요가 없다.", "doesn't have to", level="apply"),
   ex("Do you have to leave now? — Yes, I do.", "너 지금 가야 해? — 응.", "Do ~ have to?", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Does Tom has to study today?", "Does Tom have to study today?", "Does 뒤 have."),
   cmp("She have to get up early.", "She has to get up early.", "she → has to."),
   cmp("I haven't to go.", "I don't have to go.", "have to 부정은 don't."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["have to / has to + 원형 = ~해야 한다(규칙·상황)", "부정: don't / doesn't have to = 할 필요 없다", "의문: Do / Does + 주어 + have to ~?", "doesn't·Does 뒤엔 has가 아니라 have"]),
   motto("have to는 do/does와 함께 다닌다!"),
  ]),
 ],
 questions=[
  classify("basic", "have to와 has to 중 알맞은 것으로 주어를 나눠 봐.", ["I", "Mina", "we", "my dad", "they", "it"],
     {"I": "have to", "we": "have to", "they": "have to", "Mina": "has to", "my dad": "has to", "it": "has to"}, ["have to", "has to"],
     "3인칭 단수(Mina, my dad, it) → has to, 나머지 → have to.", "have to / has to"),
  short("basic", "빈칸에 have to 또는 has to를 써 봐.  Mina ______ get up early.", ["has to"],
     "Mina(3인칭 단수) → has to.", "has to"),
  short("basic", "부정문으로 바꿔 써 봐.  We have to hurry. → ______", ["We don't have to hurry.", "We do not have to hurry."],
     "don't + have to.", "don't have to"),
  short("apply", "부정문으로 바꿔 써 봐.  He has to wash the dishes. → ______", ["He doesn't have to wash the dishes.", "He does not have to wash the dishes."],
     "doesn't 뒤에는 have. He doesn't have to wash the dishes.", "doesn't have to"),
  short("apply", "의문문으로 바꿔 써 봐.  She has to take a bus. → ______", ["Does she have to take a bus?"],
     "Does + she + have to + 원형.", "Does ~ have to?"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Does Tom has to study today?", ["Does Tom have to study today?"],
     "Does 뒤에는 has가 아니라 have.", "Does + have to"),
  err("think", "다음 중 **틀린** 문장은?", ["I have to clean my room.", "Do they have to wear uniforms?", "She doesn't has to cook.", "We don't have to go today."], 2,
     "doesn't 뒤에는 have. She doesn't have to cook.", "doesn't has 오류"),
  ox("think", "\"You don't have to come.\"은 '너는 오면 안 된다'는 금지의 뜻이다.", False,
     "don't have to = 할 필요 없다(와도 되고 안 와도 됨). 금지는 must not.", "don't have to ≠ 금지"),
  short("think", "'**나는 오늘 학교에 갈 필요가 없다.**'를 영어로 써 봐. (don't have to, go to school, today를 써)", ["I don't have to go to school today."],
     "I + don't have to + go to school + today.", "don't have to 문장", tiles=["I", "don't", "have", "to", "go", "to", "school", "today."]),
 ],
 writing=[
  wr("uniform", "명사", "교복, 유니폼", "wear a uniform, a soccer uniform", "'uniform'을 넣어 **have to / has to**로 규칙 때문에 해야 하는 일을 써 봐. (6단어 이상)",
     "Soccer players have to wear ___. / My cousin has to wear a uniform at ___.", "My cousin has to wear a uniform at school.", "59. have to / has to"),
  wr("weekend", "명사", "주말", "on weekends, this weekend", "'weekend'를 넣어 주말에 **안 해도 되는 일**을 don't have to로 써 봐. (7단어 이상)",
     "I don't have to ___ on weekends.", "I don't have to wake up early on weekends.", "59. don't have to = 할 필요 없다"),
 ],
))

# ---------------------------------------------------------------- 60
LESSONS.append(dict(
 n=60, part=9, part_title="조동사", title="조동사의 부정문과 의문문", src=f"{SRC9} · 60. 조동사의 부정문과 의문문, 확인 문제",
 objectives=["can, may, must, should, will의 부정형(cannot, may not, mustn't, shouldn't, won't)을 쓸 수 있어", "조동사를 주어 앞으로 보내 의문문을 만들고 같은 조동사로 대답할 수 있어", "have to만 do/does를 쓴다는 걸 구별할 수 있어"],
 cartoon=CART(60),
 cartoon_note="조동사 친구들의 규칙은 똑같아!\n부정: 조동사 + **not** (can't, shouldn't, mustn't, won't)\n의문: 조동사가 **앞으로 점프** (Can you ~? Should I ~?)\n단, **have to**만 do/does를 불러와!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("9부에서 배운 조동사들을 **한 장으로 정리**하는 시간이야. 부정문·의문문 규칙이 모두 같아서 한 번에 익힐 수 있어. 예외는 have to 하나뿐!"),
  ]),
  sec("core", "핵심 개념: 부정형 모음", [
   table(["조동사", "부정", "줄임말", "예문"], [["can", "cannot", "can't", "She **can't** swim."], ["may", "may not", "(없음)", "You **may not** enter."], ["must", "must not", "mustn't", "We **mustn't** be late."], ["should", "should not", "shouldn't", "You **shouldn't** worry."], ["will", "will not", "won't", "He **won't** come."]]),
   rule("부정 = 주어 + 조동사 + not + 동사원형"),
  ]),
  sec("structure", "의문문과 대답, have to 예외", [
   table(["평서문", "의문문", "대답"], [["You can drive.", "**Can** you drive?", "Yes, I can. / No, I can't."], ["He should go.", "**Should** he go?", "Yes, he should. / No, he shouldn't."], ["They will come.", "**Will** they come?", "Yes, they will. / No, they won't."], ["She has to study.", "**Does** she **have to** study?", "Yes, she does. / No, she doesn't."]]),
   rule("의문 = 조동사 + 주어 + 동사원형 ~? / 대답도 같은 조동사로!"),
   card("have to만 달라", "긍정: She has to study.\n부정: She **doesn't have to** study.\n의문: **Does** she **have to** study?", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("You should not worry.", "너는 걱정하지 않는 게 좋겠다.", "should + not"),
   ex("We must not be late.", "우리는 늦으면 안 된다.", "must + not + be"),
   ex("May they come in? — Yes, they may.", "그들이 들어와도 되나요? — 네.", "May 의문문", level="apply"),
   ex("Can she sing? — No, she can't.", "그녀는 노래할 수 있니? — 아니.", "can으로 대답", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Do you can swim?", "Can you swim?", "조동사 의문문에 do ✕."),
   cmp("She doesn't can dance.", "She can't dance.", "조동사 부정에 doesn't ✕."),
   cmp("Should I go? — Yes, you do.", "— Yes, you should.", "같은 조동사로 대답."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["can't · may not · mustn't · shouldn't · won't", "의문: 조동사 + 주어 + 원형 ~?", "대답은 질문과 같은 조동사로", "have to만 don't/doesn't, Do/Does 사용"]),
   motto("조동사는 스스로 not, 스스로 점프!"),
  ]),
 ],
 questions=[
  match("basic", "조동사와 부정 줄임말을 이어 봐.", ["can", "must", "should", "will"],
     {"can": "can't", "must": "mustn't", "should": "shouldn't", "will": "won't"}, ["can't", "mustn't", "shouldn't", "won't"],
     "will not의 줄임말은 won't(willn't ✕).", "부정 줄임말"),
  short("basic", "의문문으로 바꿔 써 봐.  He should go. → ______", ["Should he go?"],
     "Should를 주어 앞으로.", "조동사 의문문"),
  short("basic", "부정문으로 바꿔 써 봐.  She can swim. → ______", ["She cannot swim.", "She can't swim."],
     "can → cannot(can't).", "조동사 부정문"),
  classify("apply", "의문문을 만들 때 조동사를 앞으로 보내는 것과 Do/Does가 필요한 것으로 나눠 봐.", ["You can drive.", "She has to study.", "They will come.", "He likes math.", "I should go."],
     {"You can drive.": "조동사를 앞으로", "They will come.": "조동사를 앞으로", "I should go.": "조동사를 앞으로", "She has to study.": "Do/Does 필요", "He likes math.": "Do/Does 필요"},
     ["조동사를 앞으로", "Do/Does 필요"],
     "can, will, should는 앞으로 점프. have to와 일반동사(likes)는 Do/Does가 필요해.", "의문문 만드는 방법"),
  err("apply", "다음 중 **틀린** 문장은?", ["Can you swim?", "Do you can dance?", "Will they come?", "Does she have to go?"], 1,
     "조동사 can 의문문에는 do를 쓰지 않아. Can you dance?", "조동사 의문문 + do ✕"),
  short("apply", "짧게 대답해 봐.  Will they come? — No, ______.", ["they won't", "they will not"],
     "Will 질문 → won't. No, they won't.", "will 대답"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  She doesn't can dance.", ["She can't dance.", "She cannot dance."],
     "조동사 부정은 can + not. doesn't 필요 없어.", "조동사 부정 고치기"),
  ox("think", "\"Should I go? — Yes, you do.\"는 바른 대답이다.", False,
     "같은 조동사로 대답해. Yes, you should.", "같은 조동사로 대답"),
  order("think", "조각을 순서대로 놓아 '**우리는 늦으면 안 된다.**'를 만들어 봐.", ["We", "must not", "be", "late."], ["be", "late.", "must not", "We"],
     "주어 + must not + 원형 be + late.", "조동사 부정문 어순"),
 ],
 writing=[
  wr("feed", "동사", "먹이를 주다", "feed the fish, feed the dog", "'feed'를 넣어 **조동사 의문문(Can/Should/Will ~?)**과 짧은 대답을 써 봐.",
     "Can I feed the ___? — Yes, you can.", "Should I feed the fish today? Yes, you should.", "60. 조동사 의문문과 대답"),
  wr("touch", "동사", "만지다", "touch the screen, Don't touch.", "'touch'를 넣어 **조동사 부정문(can't, mustn't, shouldn't)**을 써 봐. (5단어 이상)",
     "You mustn't touch the ___. / We can't touch ___.", "You mustn't touch the paintings in the museum.", "60. 조동사 + not"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
