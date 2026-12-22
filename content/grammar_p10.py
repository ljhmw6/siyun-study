# 영어 문법 61~70번 학습 콘텐츠 초안(10부 의문문과 의문사): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_10부_의문문과_의문사.docx (지향 제공)
# 시윤 12월 테스트에서 의문사·시제 문항을 틀려서(test_results) 이 부는 does/did + 원형, 주어 Who/What, 짧은 대답을 문제마다 반복 확인.
# 보완: '질문 만드는 3단계' 그림표, 대답 단서로 의문사 고르기 표, How + 형용사 모음.
# 만화: 61~70번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p10
from grammar_lib import *

SRC10 = "10부 의문문과 의문사.docx"
LESSONS = []

THREE = table(["문장의 동사", "질문 만드는 법", "예"], [["be동사(am/is/are/was/were)", "be동사를 주어 앞으로", "You are ready. → **Are** you ready?"], ["조동사(can/will/should…)", "조동사를 주어 앞으로", "You can swim. → **Can** you swim?"], ["일반동사", "do/does/did를 맨 앞에 + 동사원형", "She likes music. → **Does** she **like** music?"]], title="질문을 만들기 전에: 동사부터 확인!")
WH = table(["의문사", "묻는 것", "대답 예"], [["What", "무엇·어떤 정보", "a book / pizza"], ["Who", "누구", "my friend / Jina"], ["When", "언제", "on Monday / in May"], ["Where", "어디", "at school / in Seoul"], ["Why", "왜", "Because I was tired."], ["How", "어떻게·어떤 상태", "by bus / fine"]], title="의문사 한눈에 보기")

# ---------------------------------------------------------------- 61
LESSONS.append(dict(
 n=61, part=10, part_title="의문문과 의문사", title="Yes / No 의문문", src=f"{SRC10} · 61. Yes / No 의문문, 직접 풀어 보기",
 objectives=["문장의 동사가 be동사·조동사·일반동사 중 무엇인지 보고 알맞은 의문문을 만들 수 있어", "Do/Does/Did 뒤에는 동사원형을 쓸 수 있어", "질문에 쓴 동사(am/is/are, can, do/does/did)로 짧게 대답할 수 있어"],
 cartoon=CART(61),
 cartoon_note="\"**Are** you hungry?\" — \"Yes, I **am**.\"\n\"**Do** you like robots?\" — \"Yes, I **do**.\"\n\"**Can** you swim?\" — \"No, I **can't**.\"\n질문에 쓴 동사로 대답해!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("10부는 **질문 만들기**야! 지금까지 be동사·일반동사·조동사 의문문을 하나씩 배웠지? 오늘은 그걸 한 장에 모아서, '네/아니요'로 답하는 **Yes/No 의문문**을 완벽하게 만들어 보자."),
   THREE,
  ]),
  sec("core", "핵심 개념: 동사를 보고 질문 만들기", [
   pat([("Does", "do/does/did"), ("Mina", "주어"), ("play", "동사원형"), ("the piano?", "나머지")], ko="미나는 피아노를 치니?"),
   rule("Do / Does / Did 뒤에는 무조건 동사원형!"),
   table(["평서문", "의문문"], [["Your brother is at home.", "**Is** your brother at home?"], ["They will come tomorrow.", "**Will** they come tomorrow?"], ["You like robots.", "**Do** you like robots?"], ["Mina plays the piano.", "**Does** Mina **play** the piano?"], ["He saw the sign.", "**Did** he **see** the sign?"]]),
  ]),
  sec("structure", "짧은 대답은 질문의 동사로", [
   table(["질문", "Yes", "No"], [["Are you tired?", "Yes, I am.", "No, I'm not."], ["Is she your sister?", "Yes, she is.", "No, she isn't."], ["Can she cook?", "Yes, she can.", "No, she can't."], ["Do they live here?", "Yes, they do.", "No, they don't."], ["Does he walk to school?", "Yes, he does.", "No, he doesn't."], ["Did you finish?", "Yes, I did.", "No, I didn't."]]),
   card("대답할 때 주어 바꾸기", "you로 물으면 I로, 사람 이름은 he/she로, 여러 명은 they로!\nAre **you** ready? — Yes, **I** am.\nDoes **Tom** like it? — Yes, **he** does.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Are your friends hungry? — Yes, they are.", "네 친구들은 배고프니? — 응.", "be동사 → are로 대답"),
   ex("Does Jisu watch cartoons? — No, she doesn't.", "지수는 만화를 보니? — 아니.", "watches → Does ~ watch"),
   ex("Did they visit the museum? — Yes, they did.", "그들은 박물관에 갔니? — 응.", "visited → Did ~ visit", level="apply"),
   ex("Does she have to leave? — Yes, she does.", "그녀는 떠나야 하니? — 응.", "have to는 does", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Does he likes soccer?", "Does he like soccer?", "Does 뒤는 원형."),
   cmp("Did you went there?", "Did you go there?", "Did 뒤는 원형."),
   cmp("Are you like pizza?", "Do you like pizza?", "like는 일반동사 → Do."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["be동사·조동사 → 주어 앞으로", "일반동사 → Do/Does/Did + 주어 + 원형", "대답은 질문의 동사로: Yes, I am. / No, he doesn't.", "have to 의문문은 do/does"]),
   motto("질문하기 전에 동사부터 확인!"),
  ]),
 ],
 questions=[
  short("basic", "Yes/No 의문문으로 바꿔 써 봐.  You are busy. → ______", ["Are you busy?"],
     "be동사 are를 주어 앞으로.", "be동사 의문문"),
  short("basic", "의문문으로 바꿔 써 봐.  He plays baseball. → ______", ["Does he play baseball?"],
     "3인칭 단수 → Does, plays → 원형 play.", "Does + 원형"),
  short("basic", "의문문으로 바꿔 써 봐.  They visited the museum. → ______", ["Did they visit the museum?"],
     "과거 → Did, visited → 원형 visit.", "Did + 원형"),
  classify("apply", "질문을 만들 때 맨 앞에 올 말로 나눠 봐.", ["You are ready.", "She likes cats.", "They watched a movie.", "He can swim.", "We like pizza."],
     {"You are ready.": "Are", "She likes cats.": "Does", "They watched a movie.": "Did", "He can swim.": "Can", "We like pizza.": "Do"},
     ["Are", "Do", "Does", "Did", "Can"],
     "be동사·조동사는 그대로 앞으로, 일반동사는 주어와 시제에 따라 Do/Does/Did.", "동사 보고 의문문 시작하기"),
  short("apply", "짧은 대답을 완성해 봐.  Can you ride a bike? — Yes, I ______.", ["can"],
     "Can으로 물었으니 can으로 대답.", "짧은 대답"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Does Tom has a dog?", ["Does Tom have a dog?"],
     "Does 뒤에는 원형 have.", "Does + 원형 고치기"),
  err("think", "질문과 대답이 **어울리지 않는** 것은?", ["Are you tired? — No, I'm not.", "Does he walk to school? — Yes, he does.", "Did you finish? — Yes, I do.", "Can she cook? — No, she can't."], 2,
     "Did로 물었으면 did로. Yes, I did.", "시제 맞춰 대답하기"),
  ox("think", "\"Are you like pizza?\"는 바른 질문이다.", False,
     "like는 일반동사라 Do를 써. Do you like pizza?", "be동사 vs 일반동사"),
  mc("think", "\"Did Mina call you?\"에 '아니'라고 짧게 대답한 것으로 알맞은 것은?", ["No, she doesn't.", "No, she didn't.", "No, she isn't.", "No, I didn't."], 1,
     "Did → didn't, Mina → she. No, she didn't.", "Did 질문 대답"),
 ],
 writing=[
  wr("hungry", "형용사", "배고픈", "be hungry, feel hungry", "'hungry'를 넣어 가족에게 묻는 **Yes/No 질문**과 짧은 대답을 써 봐.",
     "Are you hungry? — Yes, I am. 처럼!", "Are you hungry, Mom? Yes, I am.", "61. be동사 Yes/No 의문문 + 짧은 대답"),
  wr("robot", "명사", "로봇", "build a robot, a toy robot", "'robot'을 넣어 **Do/Does/Did**로 시작하는 질문을 써 봐. (5단어 이상)",
     "Does your brother like ___? / Did you build ___?", "Did you build this robot yourself?", "61. Do/Does/Did + 동사원형"),
 ],
))

# ---------------------------------------------------------------- 62
LESSONS.append(dict(
 n=62, part=10, part_title="의문문과 의문사", title="What", src=f"{SRC10} · 62. What, 직접 풀어 보기",
 objectives=["What으로 무엇·어떤 정보를 묻는 질문을 만들 수 있어", "What + be동사 / What + do·does·did + 주어 + 원형 / What + be + 주어 + -ing 어순을 구별해", "What time, What color, What subject처럼 What + 명사로 구체적으로 물을 수 있어"],
 cartoon=CART(62),
 cartoon_note="\"**What** is this?\" — \"It's a rainbow!\"\n\"**What** do you want?\" — \"I want ice cream.\"\n\"**What color** is it?\" — \"It's blue.\"",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("Yes/No 질문 앞에 **의문사**를 붙이면 '무엇, 누구, 언제…'처럼 구체적인 정보를 물을 수 있어. 첫 번째 의문사는 **What(무엇)**!"),
   WH,
  ]),
  sec("core", "핵심 개념: What + 의문문 어순", [
   rule("What + (Yes/No 의문문 어순)?"),
   table(["구조", "예문", "대답"], [["What + be동사 + 주어?", "**What is** this?", "It is a book."], ["What + do/does + 주어 + 원형?", "**What does** Mina **like**?", "She likes drawing."], ["What + be동사 + 주어 + -ing?", "**What are** you **doing**?", "I am studying."], ["What + did + 주어 + 원형?", "**What did** you **see**?", "I saw a rainbow."], ["What + will + 주어 + 원형?", "**What will** you **do** tomorrow?", "I will visit my aunt."]]),
  ]),
  sec("structure", "What + 명사로 구체적으로", [
   table(["표현", "예문", "대답"], [["What time", "What time is it?", "It is seven o'clock."], ["What color", "What color is your bag?", "It is blue."], ["What subject", "What subject do you like?", "I like science."], ["What day", "What day is it today?", "It's Monday."]]),
   card("What vs What + 명사", "What is this? = 이것은 **무엇**이니?\nWhat color is this? = 이것은 **무슨 색**이니?", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("What is your name? — My name is Siyun.", "네 이름은 뭐니? — 내 이름은 시윤이야.", "What + is"),
   ex("What do you want? — I want pizza.", "너는 무엇을 원하니? — 피자를 원해.", "What + do + 원형"),
   ex("What are you reading now?", "너는 지금 무엇을 읽고 있니?", "진행형 질문", level="apply"),
   ex("What will you do this weekend?", "이번 주말에 무엇을 할 거니?", "미래 질문", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("What does he wants?", "What does he want?", "does 뒤는 원형."),
   cmp("What you are doing?", "What are you doing?", "be동사를 주어 앞으로."),
   cmp("What did you saw?", "What did you see?", "did 뒤는 원형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["What = 무엇", "What + be + 주어? / What + do·does·did + 주어 + 원형?", "What + be + 주어 + -ing? (지금 하는 일)", "What time·color·subject = 몇 시·무슨 색·무슨 과목"]),
   motto("What 뒤에도 질문 어순 그대로!"),
  ]),
 ],
 questions=[
  short("basic", "질문을 완성해 봐.  ______ is your name?", ["What"],
     "이름(무엇)을 물을 땐 What.", "What"),
  short("basic", "'**너는 무엇을 원하니?**'를 영어로 써 봐.", ["What do you want?"],
     "What + do + you + 원형 want.", "What + do", tiles=["What", "do", "you", "want?"]),
  mc("basic", "\"What time is it?\"에 알맞은 대답은? (8시)", ["It is blue.", "It is eight o'clock.", "It is a clock.", "I am eight."], 1,
     "What time은 시각을 물어. It is eight o'clock.", "What time"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  What does he wants?", ["What does he want?"],
     "does 뒤에는 원형 want.", "What + does + 원형"),
  short("apply", "'**너는 지금 무엇을 읽고 있니?**'를 영어로 써 봐. (now를 끝에)", ["What are you reading now?"],
     "진행형 → What + are + you + reading.", "What + 진행형", tiles=["What", "are", "you", "reading", "now?"]),
  match("apply", "질문과 알맞은 대답을 이어 봐.", ["What color is your bag?", "What subject do you like?", "What did you see?", "What are you doing?"],
     {"What color is your bag?": "It is blue.", "What subject do you like?": "I like science.", "What did you see?": "I saw a rainbow.", "What are you doing?": "I am studying."},
     ["It is blue.", "I like science.", "I saw a rainbow.", "I am studying."],
     "색→blue, 과목→science, 과거(did)→saw, 진행형→am studying.", "What 질문과 대답"),
  err("think", "다음 중 **틀린** 질문은?", ["What is this?", "What do you like?", "What you are doing?", "What will you do?"], 2,
     "be동사를 주어 앞으로. What are you doing?", "What 어순 오류"),
  ox("think", "\"What did you eat?\"에는 \"I eat rice.\"라고 대답하는 게 알맞다.", False,
     "did(과거)로 물었으니 과거로: I ate rice.", "시제 맞춰 대답"),
  classify("think", "What 뒤 두 번째 말로 알맞은 것끼리 나눠 봐. (What ___ ...?)", ["___ you doing now?", "___ you want?", "___ your favorite color?", "___ she like?"],
     {"___ you doing now?": "are / is", "___ your favorite color?": "are / is", "___ you want?": "do / does", "___ she like?": "do / does"},
     ["are / is", "do / does"],
     "-ing나 명사(색)가 있으면 be동사, 일반동사(want, like)는 do/does.", "What 뒤 동사 고르기"),
 ],
 writing=[
  wr("rainbow", "명사", "무지개", "see a rainbow, after the rain", "'rainbow'를 넣어 **What + did**로 묻는 질문과 대답을 써 봐.",
     "What did you see? — I saw a ___.", "What did you see in the sky? I saw a rainbow.", "62. What + did + 원형 / 과거로 대답"),
  wr("subject", "명사", "과목", "my favorite subject, What subject ~?", "'subject'를 넣어 **What + 명사** 질문을 써 봐. (5단어 이상)",
     "What subject do you ___? 처럼!", "What subject do you like the most?", "62. What + 명사 질문"),
 ],
))

# ---------------------------------------------------------------- 63
LESSONS.append(dict(
 n=63, part=10, part_title="의문문과 의문사", title="Who", src=f"{SRC10} · 63. Who, 직접 풀어 보기",
 objectives=["Who로 사람을 묻는 질문을 만들 수 있어", "Who가 주어일 때(Who called you?)와 목적어일 때(Who did you call?)의 어순·뜻 차이를 구별해", "Who(누구)와 Whose(누구의)를 구별할 수 있어"],
 cartoon=CART(63),
 cartoon_note="\"**Who** called you?\" (누가 너한테 전화했어?) → Who가 **전화한 사람**\n\"**Who did** you call?\" (너는 누구한테 전화했어?) → you가 전화한 사람\ndid가 있고 없고에 따라 뜻이 바뀌어!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**Who**는 '누구'를 묻는 말이야. 그런데 Who 뒤에 did가 오느냐, 동사가 바로 오느냐에 따라 뜻이 완전히 달라져. 오늘은 그 비밀을 풀어 보자!"),
  ]),
  sec("core", "핵심 개념: Who가 주어 vs 목적어", [
   table(["", "Who가 주어(누가 ~했니?)", "Who가 목적어(누구를 ~했니?)"], [["어순", "Who + 동사 ~?", "Who + do/does/did + 주어 + 원형?"], ["예", "**Who called** you?\n누가 너에게 전화했니?", "**Who did** you **call**?\n너는 누구에게 전화했니?"], ["대답", "Jina did. / Jina called me.", "I called Jina."]]),
   rule("Who가 '하는 사람'이면 do/does/did 없이 동사가 바로!"),
   card("Who가 주어일 때 현재형", "Who **likes** chocolate? — Tom does.\n현재형이면 동사에 -s를 붙여(3인칭 단수처럼).", "sky"),
  ]),
  sec("structure", "Who와 Whose", [
   table(["의문사", "뜻", "예문"], [["Who", "누구", "**Who** is your teacher? (너의 선생님은 누구니?)"], ["Whose", "누구의", "**Whose** pencil is this? (이것은 누구의 연필이니?)"]]),
   table(["질문", "뜻"], [["Who is that girl?", "저 여자아이는 누구니?"], ["Who do you meet after school?", "방과 후에 누구를 만나니?"], ["Who teaches you English?", "누가 너에게 영어를 가르치니?"]]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Who is that man? — He is my uncle.", "저 남자는 누구니? — 우리 삼촌이야.", "Who + be"),
   ex("Who opened the door? — Minho did.", "누가 문을 열었니? — 민호가.", "Who가 주어 → did ✕"),
   ex("Who did Mina see? — She saw Jisu.", "미나는 누구를 봤니? — 지수를 봤어.", "Who가 목적어 → did", level="apply"),
   ex("Whose bag is this? — It's mine.", "이건 누구의 가방이니? — 내 거야.", "Whose = 누구의", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Who did opened the door?", "Who opened the door?", "Who가 주어면 did ✕."),
   cmp("Who like chocolate?", "Who likes chocolate?", "Who가 주어인 현재형 → likes."),
   cmp("Who bag is this?", "Whose bag is this?", "'누구의'는 Whose."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Who = 누구", "Who + 동사 ~? = 누가 ~하니/했니? (주어)", "Who + did + 주어 + 원형? = 누구를 ~했니? (목적어)", "Whose + 명사 = 누구의 ~"]),
   motto("did가 있으면 '누구를', 없으면 '누가'!"),
  ]),
 ],
 questions=[
  short("basic", "'**저 남자는 누구니?**'를 영어로 써 봐.", ["Who is that man?"],
     "Who + is + that man?", "Who + be", tiles=["Who", "is", "that", "man?"]),
  mc("basic", "빈칸에 알맞은 말은?  ______ teaches you English?", ["Who", "What", "Whose", "Where"], 0,
     "가르치는 사람을 물으니 Who.", "Who가 주어"),
  short("basic", "빈칸에 Who 또는 Whose를 써 봐.  ______ bag is this?", ["Whose"],
     "가방의 주인 → Whose(누구의).", "Whose"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Who did opened the door?", ["Who opened the door?"],
     "Who가 문을 연 사람(주어)이니까 did 없이 opened.", "Who 주어 고치기"),
  match("apply", "질문과 뜻을 이어 봐.", ["Who saw Mina?", "Who did Mina see?"],
     {"Who saw Mina?": "누가 미나를 봤니?", "Who did Mina see?": "미나는 누구를 봤니?"},
     ["누가 미나를 봤니?", "미나는 누구를 봤니?"],
     "did가 없으면 Who가 본 사람, did가 있으면 Mina가 본 사람.", "Who 주어/목적어 뜻"),
  classify("apply", "Who가 '하는 사람(주어)'인지 '당하는 사람(목적어)'인지 나눠 봐.", ["Who made this cake?", "Who did you call?", "Who likes this song?", "Who do you meet after school?"],
     {"Who made this cake?": "주어", "Who likes this song?": "주어", "Who did you call?": "목적어", "Who do you meet after school?": "목적어"},
     ["주어", "목적어"],
     "Who 뒤에 동사가 바로 오면 주어, do/did + 다른 주어가 있으면 목적어.", "Who 역할 분류"),
  err("think", "다음 중 **틀린** 질문은?", ["Who is your teacher?", "Who called you?", "Who like chocolate?", "Who did you invite?"], 2,
     "Who가 주어인 현재형은 likes. Who likes chocolate?", "Who 주어 + 현재형"),
  ox("think", "\"Who did you call?\"에 \"Jina called me.\"라고 대답하는 게 알맞다.", False,
     "'너는 누구에게 전화했니?'니까 I called Jina. 가 맞아.", "Who 목적어 대답"),
  short("think", "'**너는 방과 후에 누구를 만나니?**'를 영어로 써 봐. (after school을 끝에)", ["Who do you meet after school?"],
     "Who가 목적어 → Who + do + you + meet + after school?", "Who + do + 원형", tiles=["Who", "do", "you", "meet", "after", "school?"]),
 ],
 writing=[
  wr("painting", "명사", "그림(물감으로 그린)", "draw a painting, a beautiful painting", "'painting'을 넣어 **Who가 주어인 질문**(누가 ~했니?)과 대답을 써 봐.",
     "Who drew this ___? — My sister did.", "Who painted this painting? My sister did.", "63. Who + 동사(주어 질문)"),
  wr("call", "동사", "전화하다, 부르다", "call a friend, call me", "'call'을 넣어 **Who did ~?**(누구에게 ~했니?) 질문과 대답을 써 봐.",
     "Who did you call ___? — I called ___.", "Who did you call last night? I called my grandpa.", "63. Who + did + 주어 + 원형(목적어 질문)"),
 ],
))

# ---------------------------------------------------------------- 64
LESSONS.append(dict(
 n=64, part=10, part_title="의문문과 의문사", title="When", src=f"{SRC10} · 64. When, 직접 풀어 보기",
 objectives=["When으로 날짜·요일·때를 묻는 질문을 만들 수 있어", "When + be / do·does·did / will 어순과 동사원형 규칙을 지킬 수 있어", "When(넓은 시점)과 What time(정확한 시각)을 구별해 쓸 수 있어"],
 cartoon=CART(64),
 cartoon_note="\"축제 **언제**야?\" **When** is the festival? — Next Friday.\n\"**몇 시에** 시작해?\" **What time** does it start? — At 10 a.m.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**When**은 '언제'를 묻는 말이야. 날짜·요일·달·'저녁 먹고 나서'처럼 때를 물을 때 쓰고, 정확한 '몇 시'는 **What time**으로 물어."),
  ]),
  sec("core", "핵심 개념: When + 의문문 어순", [
   table(["구조", "예문", "대답"], [["When + be + 주어?", "**When is** your birthday?", "It is in October."], ["When + do/does + 주어 + 원형?", "**When does** the movie **start**?", "At six."], ["When + did + 주어 + 원형?", "**When did** they **arrive**?", "They arrived yesterday."], ["When + will + 주어 + 원형?", "**When will** you **visit** us?", "Next week."]]),
   rule("When + (Yes/No 의문문 어순)?"),
  ]),
  sec("structure", "When vs What time", [
   table(["When", "What time"], [["날짜·요일·달·때(넓게)", "정확한 시각(몇 시)"], ["When is the school festival? — Next Friday.", "What time does the festival start? — At 10 a.m."]]),
   card("대답에 쓰는 전치사(50번 복습)", "**at** + 시각: at six\n**on** + 요일·날짜: on Monday\n**in** + 달·계절: in October", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("When do you get up? — At seven.", "너는 언제 일어나니? — 7시에.", "do + 원형"),
   ex("When did she come home?", "그녀는 언제 집에 왔니?", "did + 원형 come"),
   ex("When will they leave? — Tomorrow morning.", "그들은 언제 출발할 거니? — 내일 아침에.", "will + 원형", level="apply"),
   ex("What time does the train leave? — At 9:15.", "기차는 몇 시에 떠나니? — 9시 15분에.", "정확한 시각 → What time", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("When did she came home?", "When did she come home?", "did 뒤는 원형."),
   cmp("When your birthday is?", "When is your birthday?", "be동사를 주어 앞으로."),
   cmp("When does the movie starts?", "When does the movie start?", "does 뒤는 원형."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["When = 언제", "When + be / do·does·did / will + 주어 (+ 원형)?", "정확한 시각은 What time", "대답: at 시각, on 요일, in 달"]),
   motto("언제는 When, 몇 시는 What time!"),
  ]),
 ],
 questions=[
  short("basic", "'**너는 언제 일어나니?**'를 영어로 써 봐. (get up을 써)", ["When do you get up?"],
     "When + do + you + get up?", "When + do", tiles=["When", "do", "you", "get", "up?"]),
  mc("basic", "빈칸에 알맞은 말은?  ______ is your birthday? — It's in May.", ["Who", "When", "Where", "What color"], 1,
     "날짜·달을 물으니 When.", "When"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  When did she came home?", ["When did she come home?"],
     "did 뒤에는 원형 come.", "When + did + 원형"),
  classify("apply", "대답을 보고 When과 What time 중 더 알맞은 질문으로 나눠 봐.", ["At 9:15 a.m.", "Next Friday.", "In October.", "At seven o'clock.", "After dinner."],
     {"At 9:15 a.m.": "What time", "At seven o'clock.": "What time", "Next Friday.": "When", "In October.": "When", "After dinner.": "When"},
     ["When", "What time"],
     "정확한 시각이면 What time, 요일·달·때면 When.", "When vs What time"),
  short("apply", "'**그들은 언제 출발할 거니?**'를 영어로 써 봐. (leave를 써)", ["When will they leave?"],
     "미래 → When + will + they + leave?", "When + will", tiles=["When", "will", "they", "leave?"]),
  err("think", "다음 중 **틀린** 질문은?", ["When is the festival?", "When does the movie starts?", "When did they arrive?", "When will you visit us?"], 1,
     "does 뒤에는 원형 start.", "When 어순 오류"),
  ox("think", "\"When did you finish your homework?\"에 \"I finish it after dinner.\"라고 대답하는 게 알맞다.", False,
     "did(과거)로 물었으니 I finished it after dinner.", "시제 맞춰 대답"),
  match("think", "질문과 알맞은 대답을 이어 봐.", ["When is your birthday?", "What time is it?", "When did you arrive?", "When will you come back?"],
     {"When is your birthday?": "It's on May 5th.", "What time is it?": "It's three o'clock.", "When did you arrive?": "I arrived yesterday.", "When will you come back?": "I'll come back next week."},
     ["It's on May 5th.", "It's three o'clock.", "I arrived yesterday.", "I'll come back next week."],
     "생일 날짜, 시각, 과거 도착, 미래 돌아옴 — 시제를 맞춰 봐.", "When 질문과 시제"),
  mc("think", "\"When does your mom go to work?\"의 뜻으로 알맞은 것은?", ["엄마는 어디로 출근하시니?", "엄마는 언제 출근하시니?", "엄마는 언제 출근하셨니?", "엄마는 왜 출근하시니?"], 1,
     "When = 언제, does = 현재(늘 하는 일).", "When 해석"),
 ],
 writing=[
  wr("start", "동사", "시작하다", "start at six, start the game", "'start'를 넣어 **What time** 또는 **When**으로 묻는 질문을 써 봐. (5단어 이상)",
     "What time does the ___ start? 처럼!", "What time does the soccer game start?", "64. What time/When + does + 원형"),
  wr("train", "명사", "기차", "take a train, by train", "'train'을 넣어 **When did ~?** 또는 **When will ~?** 질문과 대답을 써 봐.",
     "When did the train ___? — It ___ at ___.", "When will the train arrive? It will arrive at noon.", "64. When + did/will + 원형"),
 ],
))

# ---------------------------------------------------------------- 65
LESSONS.append(dict(
 n=65, part=10, part_title="의문문과 의문사", title="Where", src=f"{SRC10} · 65. Where, 직접 풀어 보기",
 objectives=["Where로 장소·위치·가는 곳·출신을 묻는 질문을 만들 수 있어", "Where + be / do·does·did / be + -ing 어순을 지킬 수 있어", "대답에 in·on·under·at·to·from을 알맞게 쓰고, go home에는 to를 쓰지 않는다는 걸 알아"],
 cartoon=CART(65),
 cartoon_note="\"내 공책 **어디** 있어?\" **Where** is my notebook? — It's **on** the desk.\n\"**어디** 가?\" **Where** are you going? — I'm going **home**. (to home ✕)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**Where**는 '어디'를 묻는 말이야. 물건이 어디 있는지, 어디에 사는지, 어디로 가는지, 어디 출신인지 모두 Where로 물어. 대답에는 8부에서 배운 **전치사**가 필요해!"),
  ]),
  sec("core", "핵심 개념: Where + 의문문 어순", [
   table(["구조", "예문", "대답"], [["Where + be + 주어?", "**Where is** my notebook?", "It is on the desk."], ["Where + do/does + 주어 + 원형?", "**Where does** your uncle **work**?", "He works at a hospital."], ["Where + be + 주어 + -ing?", "**Where are** you **going**?", "I am going to the library."], ["Where + did + 주어 + 원형?", "**Where did** you **put** the key?", "I put it in the drawer."]]),
   rule("Where + (Yes/No 의문문 어순)?"),
  ]),
  sec("structure", "대답에 쓰는 전치사", [
   table(["질문", "대답", "전치사"], [["Where is the cat?", "Under the chair.", "under = 아래"], ["Where is the ball?", "In the box.", "in = 안"], ["Where do you live?", "I live in Seoul.", "in + 도시"], ["Where are you from?", "I am from Korea.", "from = 출신"], ["Where are you going?", "I'm going to school. / I'm going home.", "to + 장소, home은 to ✕"]]),
   card("go home, go to school", "home 앞에는 to를 쓰지 않아!\nI go **home** after school. ○\nI go **to home** after school. ✕", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Where is your school? — It's near the park.", "너의 학교는 어디에 있니? — 공원 근처야.", "Where + is"),
   ex("Where does your mother work?", "너의 엄마는 어디에서 일하시니?", "does + 원형"),
   ex("Where are you going now?", "너는 지금 어디에 가고 있니?", "진행형 질문", level="apply"),
   ex("Where did you buy that cap?", "그 모자 어디서 샀니?", "did + 원형", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Where do your mother work?", "Where does your mother work?", "your mother = 3인칭 단수 → does."),
   cmp("I go to home after school.", "I go home after school.", "home 앞에 to ✕."),
   cmp("Where you live?", "Where do you live?", "일반동사 질문엔 do."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Where = 어디", "Where + be / do·does·did + 주어 (+ 원형)?", "대답: in·on·under·at + 장소, from + 출신", "go home (to ✕)"]),
   motto("어디냐고 물으면 전치사로 대답!"),
  ]),
 ],
 questions=[
  short("basic", "'**너의 학교는 어디에 있니?**'를 영어로 써 봐.", ["Where is your school?"],
     "Where + is + your school?", "Where + be", tiles=["Where", "is", "your", "school?"]),
  mc("basic", "빈칸에 알맞은 전치사는?  The ball is ______ the box. (상자 **안**)", ["in", "on", "under", "from"], 0,
     "안 = in.", "장소 전치사"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Where do your mother work?", ["Where does your mother work?"],
     "your mother는 3인칭 단수 → does.", "Where + does"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  I go to home after school.", ["I go home after school."],
     "home 앞에는 to를 쓰지 않아.", "go home"),
  match("apply", "질문과 알맞은 대답을 이어 봐.", ["Where is the cat?", "Where are you from?", "Where do you live?", "Where are you going?"],
     {"Where is the cat?": "Under the chair.", "Where are you from?": "I am from Korea.", "Where do you live?": "I live in Seoul.", "Where are you going?": "I'm going to the library."},
     ["Under the chair.", "I am from Korea.", "I live in Seoul.", "I'm going to the library."],
     "위치는 under, 출신은 from, 사는 곳은 in, 가는 곳은 to.", "Where 질문과 대답"),
  short("apply", "'**너는 지금 어디에 가고 있니?**'를 영어로 써 봐. (now를 끝에)", ["Where are you going now?"],
     "진행형 → Where + are + you + going + now?", "Where + 진행형", tiles=["Where", "are", "you", "going", "now?"]),
  err("think", "다음 중 **틀린** 문장은?", ["Where did you put the key?", "I'm going home.", "Where does he works?", "Where are you from?"], 2,
     "does 뒤에는 원형 work.", "Where 어순 오류"),
  ox("think", "\"Where did you go yesterday?\"에 \"I go to the zoo.\"라고 대답하는 게 알맞다.", False,
     "yesterday, did → 과거로: I went to the zoo.", "시제 맞춰 대답"),
  classify("think", "Where 질문에 알맞은 대답과 아닌 대답으로 나눠 봐.", ["On the desk.", "At seven.", "In the kitchen.", "Because I'm tired.", "Near the park."],
     {"On the desk.": "장소 대답(○)", "In the kitchen.": "장소 대답(○)", "Near the park.": "장소 대답(○)", "At seven.": "장소가 아님(✕)", "Because I'm tired.": "장소가 아님(✕)"},
     ["장소 대답(○)", "장소가 아님(✕)"],
     "At seven은 시각(When), Because는 이유(Why)에 대한 대답이야.", "Where 대답 고르기"),
 ],
 writing=[
  wr("drawer", "명사", "서랍", "in the drawer, open the drawer", "'drawer'를 넣어 **Where ~?** 질문과 전치사가 들어간 대답을 써 봐.",
     "Where is my ___? — It's in the drawer.", "Where are my socks? They are in the drawer.", "65. Where + be / 장소 전치사 대답"),
  wr("station", "명사", "역", "a subway station, the train station", "'station'을 넣어 **Where is ~?** 또는 **Where are you going?** 질문과 대답을 써 봐.",
     "Where is the ___ station? — It's near ___.", "Where are you going? I'm going to the station.", "65. Where 질문과 대답"),
 ],
))

# ---------------------------------------------------------------- 66
LESSONS.append(dict(
 n=66, part=10, part_title="의문문과 의문사", title="Why", src=f"{SRC10} · 66. Why, 직접 풀어 보기",
 objectives=["Why로 이유를 묻는 질문을 만들 수 있어", "Because + 주어 + 동사로 이유를 대답할 수 있어", "because(+ 문장)와 because of(+ 명사)를 구별할 수 있어"],
 cartoon=CART(66),
 cartoon_note="\"**왜** 슬퍼?\" **Why** are you sad?\n\"장난감을 잃어버렸**기 때문이야**.\" **Because** I lost my toy.\n\"비 **때문에** 소풍이 취소됐어.\" ... **because of** the rain.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**Why**는 '왜'를 묻는 말이야. 이유를 물으면 보통 **Because(~때문에)**로 대답해. 이유를 말할 수 있으면 생각을 더 잘 설명할 수 있어!"),
  ]),
  sec("core", "핵심 개념: Why + 의문문 어순", [
   table(["구조", "예문", "대답"], [["Why + be + 주어?", "**Why are** you sad?", "Because I lost my toy."], ["Why + do/does + 주어 + 원형?", "**Why does** he **get** up early?", "Because he has practice."], ["Why + did + 주어 + 원형?", "**Why did** she **leave** early?", "Because she felt sick."]]),
   rule("Why ~? → Because + 주어 + 동사."),
  ]),
  sec("structure", "because vs because of", [
   table(["", "뒤에 오는 말", "예문"], [["because", "주어 + 동사(문장)", "We stayed inside **because it was raining**."], ["because of", "명사", "We stayed inside **because of the rain**."]]),
   card("Because 없이 대답해도 돼", "Why are you smiling? — I heard good news.\n이유가 잘 드러나면 완전한 문장으로 답해도 좋아.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Why are you tired? — Because I didn't sleep well.", "너는 왜 피곤하니? — 잠을 잘 못 잤기 때문이야.", "Why + are"),
   ex("Why do you study English? — Because I enjoy it.", "왜 영어를 공부하니? — 재미있기 때문이야.", "Why + do + 원형"),
   ex("Why did he go home? — Because he was sick.", "그는 왜 집에 갔니? — 아팠기 때문이야.", "did + 원형 go", level="apply"),
   ex("We canceled the picnic because of the rain.", "비 때문에 우리는 소풍을 취소했다.", "because of + 명사", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Why did he went home?", "Why did he go home?", "did 뒤는 원형."),
   cmp("I stayed home because of I was sick.", "I stayed home because I was sick.", "문장 앞에는 because."),
   cmp("We stayed inside because the rain.", "We stayed inside because of the rain.", "명사 앞에는 because of."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["Why = 왜", "Why + be / do·does·did + 주어 (+ 원형)?", "Because + 주어 + 동사", "because of + 명사"]),
   motto("왜냐고 물으면 Because로 이유를!"),
  ]),
 ],
 questions=[
  short("basic", "'**너는 왜 피곤하니?**'를 영어로 써 봐.", ["Why are you tired?"],
     "Why + are + you + tired?", "Why + be", tiles=["Why", "are", "you", "tired?"]),
  short("basic", "빈칸에 because 또는 because of를 써 봐.  We canceled the picnic ______ the rain.", ["because of"],
     "the rain(명사) 앞 → because of.", "because of"),
  short("basic", "빈칸에 because 또는 because of를 써 봐.  I stayed home ______ I was sick.", ["because"],
     "I was sick(문장) 앞 → because.", "because"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Why did he went home?", ["Why did he go home?"],
     "did 뒤에는 원형 go.", "Why + did + 원형"),
  classify("apply", "빈칸에 because와 because of 중 무엇이 알맞은지 나눠 봐.", ["I was late ___ the traffic.", "She is happy ___ she got a gift.", "The game stopped ___ the snow.", "He drank water ___ he was thirsty."],
     {"I was late ___ the traffic.": "because of", "The game stopped ___ the snow.": "because of", "She is happy ___ she got a gift.": "because", "He drank water ___ he was thirsty.": "because"},
     ["because", "because of"],
     "뒤에 명사만 있으면 because of, 주어+동사가 있으면 because.", "because vs because of"),
  mc("apply", "\"Why are you smiling?\"에 알맞은 대답은?", ["At three o'clock.", "In the classroom.", "Because I heard good news.", "By bus."], 2,
     "Why는 이유 → Because로 대답.", "Why 대답"),
  err("think", "다음 중 **틀린** 문장은?", ["Why does he get up early?", "We stayed inside because it was raining.", "Why she is crying?", "Why did you call me?"], 2,
     "be동사를 주어 앞으로. Why is she crying?", "Why 어순 오류"),
  ox("think", "\"Why did you leave early?\"에 \"Because I feel sick.\"이라고 대답하는 게 가장 자연스럽다.", False,
     "과거 일이니까 Because I felt sick. 이 자연스러워.", "시제 맞춰 이유 말하기"),
  short("think", "'**그는 왜 매일 달리니?**'를 영어로 써 봐. (run, every day를 써)", ["Why does he run every day?"],
     "he는 3인칭 단수 → Why + does + he + 원형 run.", "Why + does + 원형", tiles=["Why", "does", "he", "run", "every", "day?"]),
 ],
 writing=[
  wr("because", "접속사", "~때문에", "because I was tired", "'because'를 넣어 **Why 질문과 이유 대답**을 써 봐. (두 문장)",
     "Why do you like ___? — Because ___.", "Why do you like winter? Because I can make a snowman.", "66. Why ~? / Because + 주어 + 동사"),
  wr("sad", "형용사", "슬픈", "feel sad, look sad", "'sad'를 넣어 친구에게 **Why**로 이유를 묻고, 친구가 **because**로 대답하는 대화를 써 봐.",
     "Why are you sad? — Because I ___.", "Why are you sad? Because my best friend moved away.", "66. Why + be / because"),
 ],
))

# ---------------------------------------------------------------- 67
LESSONS.append(dict(
 n=67, part=10, part_title="의문문과 의문사", title="How", src=f"{SRC10} · 67. How, 직접 풀어 보기",
 objectives=["How로 방법·수단(어떻게)과 상태·느낌(어때)을 물을 수 있어", "How old·tall·far·fast처럼 How + 형용사/부사로 나이·키·거리·속도를 물을 수 있어", "How was ~?로 지난 일이 어땠는지 묻고 과거로 대답할 수 있어"],
 cartoon=CART(67),
 cartoon_note="\"학교 **어떻게** 가?\" **How** do you go to school? — **By** bus.\n\"여행 **어땠어**?\" **How was** your trip? — It was exciting!\n\"**몇 살**이야?\" **How old** are you? — I'm ten.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**How**는 '어떻게'를 묻는 말이야. 그런데 뒤에 old, tall 같은 말이 붙으면 '몇 살', '얼마나 큰'처럼 뜻이 바뀌어. 뒤에 오는 단어까지 같이 읽는 게 핵심!"),
  ]),
  sec("core", "핵심 개념: How의 두 가지 쓰임", [
   table(["쓰임", "예문", "대답"], [["방법·수단(어떻게)", "**How** do you go to school?", "I go by bus."], ["방법(만드는 법)", "**How** do you make a sandwich?", "I put cheese between two slices of bread."], ["상태(어떻게 지내)", "**How** are you?", "I am fine."], ["지난 일의 느낌(어땠니)", "**How was** your trip?", "It was exciting."]]),
   rule("How + 동사? = 어떻게·어때?"),
  ]),
  sec("structure", "How + 형용사/부사", [
   table(["표현", "묻는 것", "예문", "대답"], [["How old", "나이", "How old are you?", "I'm ten (years old)."], ["How tall", "키", "How tall is your brother?", "He is 140 cm tall."], ["How far", "거리", "How far is the station?", "It's about 1 km."], ["How fast", "속도", "How fast can this train go?", "It can go 300 km an hour."]]),
   card("by + 교통수단", "by bus, by car, by subway, by bike (a/the 없이)\n걸어서는 **on foot** 또는 I walk to school.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("How old is your sister? — She is seven.", "네 여동생은 몇 살이니? — 일곱 살이야.", "How old"),
   ex("How was the movie? — It was fun.", "영화는 어땠니? — 재미있었어.", "How was = 어땠니"),
   ex("How far is the station from here?", "여기서 역은 얼마나 머니?", "How far", level="apply"),
   ex("How fast can you run?", "너는 얼마나 빨리 달릴 수 있니?", "How fast + can", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("How do you go to school? — By the bus.", "— By bus.", "by + 교통수단엔 the ✕."),
   cmp("How old you are?", "How old are you?", "be동사를 주어 앞으로."),
   cmp("How was your trip? — It is exciting.", "— It was exciting.", "was로 물으면 과거로 대답."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["How = 어떻게(방법) / 어때(상태)", "How was ~? = ~는 어땠니?", "How old·tall·far·fast = 나이·키·거리·속도", "by + 교통수단(the ✕)"]),
   motto("How 뒤의 단어까지 함께 읽자!"),
  ]),
 ],
 questions=[
  short("basic", "'**너는 학교에 어떻게 가니?**'를 영어로 써 봐.", ["How do you go to school?"],
     "How + do + you + go to school?", "How + do", tiles=["How", "do", "you", "go", "to", "school?"]),
  short("basic", "'**네 동생은 몇 살이니?**'를 영어로 써 봐. (your brother를 써)", ["How old is your brother?"],
     "How old + is + your brother?", "How old", tiles=["How", "old", "is", "your", "brother?"]),
  mc("basic", "빈칸에 알맞은 말은?  ______ is the station from here? (얼마나 **먼**)", ["How old", "How far", "How tall", "How fast"], 1,
     "거리 = How far.", "How far"),
  match("apply", "표현과 묻는 것을 이어 봐.", ["How old", "How tall", "How far", "How fast"],
     {"How old": "나이", "How tall": "키", "How far": "거리", "How fast": "속도"}, ["나이", "키", "거리", "속도"],
     "old 나이, tall 키, far 거리, fast 속도.", "How + 형용사"),
  mc("apply", "\"How was the movie?\"에 알맞은 대답은?", ["It is a movie.", "It was fun.", "At six.", "By bus."], 1,
     "How was = 어땠니 → 느낌을 과거로: It was fun.", "How was"),
  classify("apply", "How 질문이 묻는 것으로 나눠 봐.", ["How do you go to school?", "How are you today?", "How do you make pancakes?", "How was your weekend?"],
     {"How do you go to school?": "방법", "How do you make pancakes?": "방법", "How are you today?": "상태·느낌", "How was your weekend?": "상태·느낌"},
     ["방법", "상태·느낌"],
     "가는 법·만드는 법은 방법, 지내는지·어땠는지는 상태·느낌.", "How 쓰임 구분"),
  err("think", "다음 중 **틀린** 문장은?", ["How old are you?", "I go to school by bus.", "How tall your brother is?", "How was your trip?"], 2,
     "be동사를 주어 앞으로. How tall is your brother?", "How + 형용사 어순"),
  ox("think", "\"How fast can you run?\"은 '너는 어떻게 달릴 수 있니?'라는 뜻이다.", False,
     "How fast = 얼마나 빨리. '너는 얼마나 빨리 달릴 수 있니?'", "How fast 해석"),
  fix("think", "틀린 곳을 고쳐 대답을 다시 써 봐.  How was your trip? — It is exciting.", ["It was exciting."],
     "was(과거)로 물었으니 It was exciting.", "How was 대답 시제"),
 ],
 writing=[
  wr("trip", "명사", "여행", "a school trip, How was your trip?", "'trip'을 넣어 **How was ~?** 질문과 **과거형** 대답을 써 봐.",
     "How was your ___ trip? — It was ___.", "How was your school trip? It was really exciting.", "67. How was ~? / 과거로 대답"),
  wr("far", "형용사·부사", "먼, 멀리", "How far ~?, far from here", "'far'를 넣어 **How far ~?** 질문과 대답을 써 봐.",
     "How far is the ___ from here? — It's about ___.", "How far is the beach from your house? It's about ten kilometers.", "67. How far"),
 ],
))

# ---------------------------------------------------------------- 68
LESSONS.append(dict(
 n=68, part=10, part_title="의문문과 의문사", title="How many / How much", src=f"{SRC10} · 68. How many / How much, 직접 풀어 보기",
 objectives=["셀 수 있는 명사(복수형)에는 How many, 셀 수 없는 명사에는 How much를 쓸 수 있어", "How much is/are ~?로 가격을 물을 수 있어", "bottles of water처럼 단위를 붙이면 How many로 셀 수 있다는 걸 알아"],
 cartoon=CART(68),
 cartoon_note="사과 **몇 개**? **How many** apples? (하나, 둘… 셀 수 있음)\n우유 **얼마나**? **How much** milk? (셀 수 없음)\n이거 **얼마예요**? **How much** is this?",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("2부에서 셀 수 있는 명사와 셀 수 없는 명사를 배웠지? 그걸 질문에 써먹을 시간이야. 개수는 **How many**, 양과 가격은 **How much**!"),
  ]),
  sec("core", "핵심 개념: How many vs How much", [
   table(["", "How many", "How much"], [["뒤에 오는 명사", "셀 수 있는 명사 **복수형**", "셀 수 없는 명사(단수)"], ["예", "How many **books** do you have?", "How much **water** do you drink?"], ["대답", "I have five books.", "I drink two glasses."]]),
   rule("셀 수 있으면 many + 복수, 셀 수 없으면 much!"),
   table(["How many와 함께", "How much와 함께"], [["apples, students, pencils, chairs", "water, milk, sugar, time, money"]]),
  ]),
  sec("structure", "가격 묻기와 단위 붙이기", [
   table(["질문", "대답", "포인트"], [["How much is this T-shirt?", "It is twenty dollars.", "한 개 → is"], ["How much are these shoes?", "They are fifty dollars.", "복수 → are"], ["How many bottles of water do you need?", "Three bottles.", "단위 bottles는 셀 수 있음"], ["How many cups of rice do we need?", "Two cups.", "rice ✕, cups ○"]]),
   card("비교", "How much water? = 물의 **양**\nHow many bottles of water? = 물병의 **개수**", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("How many students are in your class? — There are twenty.", "네 반에는 학생이 몇 명이니? — 스무 명이야.", "How many + 복수"),
   ex("How much sugar do we need? — A little.", "설탕이 얼마나 필요하니? — 조금.", "sugar = 셀 수 없음"),
   ex("How much is this bag? — It's 30,000 won.", "이 가방은 얼마예요? — 3만 원이에요.", "가격", level="apply"),
   ex("How many glasses of juice do you want?", "주스 몇 잔 원하니?", "단위 glasses", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("How much books do you read?", "How many books do you read?", "books는 셀 수 있음 → many."),
   cmp("How many apple do you need?", "How many apples do you need?", "How many 뒤는 복수형."),
   cmp("How many milk is in the glass?", "How much milk is in the glass?", "milk는 셀 수 없음 → much."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["How many + 셀 수 있는 명사 복수 = 몇 개", "How much + 셀 수 없는 명사 = 얼마나(양)", "How much is/are ~? = 얼마예요(가격)", "단위(bottles, cups, glasses)를 붙이면 How many"]),
   motto("셀 수 있으면 many, 없으면 much!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  (How many / How much) apples do you need?", ["How many", "How much"], 0,
     "apples는 셀 수 있는 복수 → How many.", "How many"),
  mc("basic", "알맞은 것은?  (How many / How much) milk is in the glass?", ["How many", "How much"], 1,
     "milk는 셀 수 없음 → How much.", "How much"),
  short("basic", "'**너는 연필을 몇 자루 가지고 있니?**'를 영어로 써 봐.", ["How many pencils do you have?"],
     "How many + pencils(복수) + do you have?", "How many + 복수", tiles=["How", "many", "pencils", "do", "you", "have?"]),
  short("apply", "'**이 가방은 얼마인가요?**'를 영어로 써 봐.", ["How much is this bag?"],
     "가격 → How much + is + this bag?", "가격 묻기", tiles=["How", "much", "is", "this", "bag?"]),
  classify("apply", "How many와 How much 중 무엇과 쓰는지 명사를 나눠 봐.", ["chairs", "water", "students", "time", "cups of rice", "sugar"],
     {"chairs": "How many", "students": "How many", "cups of rice": "How many", "water": "How much", "time": "How much", "sugar": "How much"},
     ["How many", "How much"],
     "chairs·students·cups(단위)는 셀 수 있고, water·time·sugar는 셀 수 없어.", "셀 수 있는/없는 명사"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  How much books do you read?", ["How many books do you read?"],
     "books는 셀 수 있는 복수 → How many.", "How much → How many"),
  err("think", "다음 중 **틀린** 문장은?", ["How many students are there?", "How much is this T-shirt?", "How many apple do you want?", "How much water do you drink?"], 2,
     "How many 뒤에는 복수형. How many apples do you want?", "How many + 복수"),
  ox("think", "\"How much are these shoes?\"는 신발의 개수를 묻는 질문이다.", False,
     "How much are ~?는 가격을 묻는 질문이야. 개수는 How many shoes.", "How much = 가격"),
  short("think", "빈칸을 채워 봐. (주스 몇 **잔**?)  How many ______ of juice do you want?", ["glasses", "cups"],
     "잔 = glasses(또는 cups). 단위를 붙이면 How many로 셀 수 있어.", "단위 + How many"),
 ],
 writing=[
  wr("milk", "명사", "우유", "a glass of milk, drink milk", "'milk'를 넣어 **How much**로 묻는 질문과 대답을 써 봐.",
     "How much milk do you drink ___? — I drink ___ glasses.", "How much milk do you drink every day? I drink two glasses.", "68. How much + 셀 수 없는 명사"),
  wr("price", "명사", "가격", "the price of ~, a good price", "가게에서 물건 **가격**을 묻는 질문(How much is/are ~?)과 대답을 써 봐. 'price'는 대답에 넣어도 좋아.",
     "How much is this ___? — The price is ___ won.", "How much are these socks? The price is 3,000 won.", "68. How much is/are ~? = 가격"),
 ],
))

# ---------------------------------------------------------------- 69
LESSONS.append(dict(
 n=69, part=10, part_title="의문문과 의문사", title="How often / How long", src=f"{SRC10} · 69. How often / How long, 직접 풀어 보기",
 objectives=["How often으로 얼마나 자주(빈도)를 묻고 once a week·every day로 대답할 수 있어", "How long으로 얼마나 오래(기간)·얼마나 긴(길이)을 묻고 for two hours로 대답할 수 있어", "How long does it take to ~?(~하는 데 얼마나 걸려?)를 쓸 수 있어"],
 cartoon=CART(69),
 cartoon_note="\"**얼마나 자주** 수영해?\" **How often** do you swim? — **Twice a week**.\n\"**얼마나 오래** 했어?\" **How long** did you swim? — **For an hour**.\n횟수는 often, 시간 길이는 long!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("둘 다 How로 시작하지만 묻는 게 달라. **How often**은 '몇 번이나(빈도)', **How long**은 '얼마 동안(기간)'! 대답에 나온 단서로 구별하는 연습을 해 보자. (6부 빈도부사와 연결돼!)"),
  ]),
  sec("core", "핵심 개념: often vs long", [
   table(["", "How often", "How long"], [["묻는 것", "얼마나 자주(횟수·빈도)", "얼마나 오래(기간)·얼마나 긴(길이)"], ["예문", "How often do you exercise?", "How long did you stay there?"], ["대답", "Three times a week.", "For three days."]]),
   rule("횟수는 How often, 시간 길이는 How long!"),
  ]),
  sec("structure", "대답의 단서로 구분하기", [
   table(["How often 대답(빈도)", "How long 대답(기간)"], [["once a day (하루에 한 번)", "for two hours (두 시간 동안)"], ["twice a week (일주일에 두 번)", "about a week (약 일주일)"], ["three times a month (한 달에 세 번)", "30 minutes (30분)"], ["every Sunday / almost every day", "a long time (오랫동안)"]]),
   table(["표현", "뜻"], [["How long does it take to get to school? — About 15 minutes.", "학교까지 가는 데 얼마나 걸리니? — 약 15분."], ["How long is this rope? — It's 3 meters long.", "이 밧줄은 얼마나 기니? — 3미터야."]], title="How long의 다른 쓰임"),
   card("횟수 세는 법", "1번 once, 2번 twice, 3번부터 three times, four times…\n+ a day / a week / a month", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("How often does she visit her grandma? — Every Sunday.", "그녀는 얼마나 자주 할머니 댁에 가니? — 매주 일요일.", "does + 원형"),
   ex("How long did you wait? — For twenty minutes.", "너는 얼마나 오래 기다렸니? — 20분 동안.", "did + 원형"),
   ex("How long does the movie last? — About two hours.", "영화는 얼마나 오래 하니? — 약 두 시간.", "지속 시간", level="apply"),
   ex("How long does it take to walk there?", "거기까지 걸어가는 데 얼마나 걸리니?", "it take to ~", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("How often do you clean your room? — For two hours.", "— Once a week.", "How often엔 빈도로 대답."),
   cmp("How long does she practices?", "How long does she practice?", "does 뒤는 원형."),
   cmp("How often did the meeting last? — An hour.", "How long did the meeting last?", "기간은 How long."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["How often = 얼마나 자주 → once a week, every day", "How long = 얼마나 오래 → for two hours, 30 minutes", "How long does it take to ~? = ~하는 데 얼마나 걸려?", "1번 once, 2번 twice, 3번~ three times"]),
   motto("몇 번이면 often, 얼마 동안이면 long!"),
  ]),
 ],
 questions=[
  short("basic", "빈칸에 How often 또는 How long을 써 봐.  ______ do you practice the piano? — Twice a week.", ["How often"],
     "twice a week = 빈도 → How often.", "How often"),
  short("basic", "빈칸에 How often 또는 How long을 써 봐.  ______ did the meeting last? — One hour.", ["How long"],
     "한 시간 = 기간 → How long.", "How long"),
  short("basic", "'**너는 얼마나 자주 수영하니?**'를 영어로 써 봐.", ["How often do you swim?"],
     "How often + do + you + swim?", "How often + do", tiles=["How", "often", "do", "you", "swim?"]),
  classify("apply", "대답을 보고 How often과 How long 중 어떤 질문의 대답인지 나눠 봐.", ["Once a day.", "For two hours.", "Every Sunday.", "About 15 minutes.", "Three times a month.", "A long time."],
     {"Once a day.": "How often", "Every Sunday.": "How often", "Three times a month.": "How often", "For two hours.": "How long", "About 15 minutes.": "How long", "A long time.": "How long"},
     ["How often", "How long"],
     "횟수(once, every, times)는 How often, 시간 길이(for, minutes, a long time)는 How long.", "대답 단서로 구분"),
  mc("apply", "\"How often do you clean your room?\"에 알맞은 대답은?", ["For two hours.", "Once a week.", "In my room.", "Because it's dirty."], 1,
     "How often = 빈도 → Once a week.", "How often 대답"),
  short("apply", "'**너는 얼마나 오래 기다렸니?**'를 영어로 써 봐.", ["How long did you wait?"],
     "과거 → How long + did + you + wait?", "How long + did", tiles=["How", "long", "did", "you", "wait?"]),
  err("think", "질문과 대답이 **어울리지 않는** 것은?", ["How often do you read books? — Almost every day.", "How long did you stay there? — For three days.", "How often does he exercise? — For an hour.", "How long is the class? — 40 minutes."], 2,
     "How often엔 빈도로. For an hour는 How long의 대답이야.", "질문-대답 짝"),
  ox("think", "\"How long does it take to get to school?\"은 학교까지 가는 데 걸리는 시간을 묻는 말이다.", True,
     "How long does it take to ~? = ~하는 데 얼마나 걸리니?", "How long does it take"),
  fix("think", "틀린 곳을 고쳐 문장을 다시 써 봐.  How long does she practices every day?", ["How long does she practice every day?"],
     "does 뒤에는 원형 practice.", "How long + does + 원형"),
 ],
 writing=[
  wr("twice", "부사", "두 번", "twice a week, twice a day", "'twice'를 넣어 **How often** 질문과 대답을 써 봐.",
     "How often do you ___? — Twice a ___.", "How often do you go swimming? Twice a week.", "69. How often / 빈도 대답"),
  wr("minute", "명사", "(시간의) 분", "ten minutes, for a minute", "'minute'을 넣어 **How long does it take to ~?** 질문과 대답을 써 봐.",
     "How long does it take to get to ___? — About ___ minutes.", "How long does it take to get to the library? About ten minutes.", "69. How long does it take to ~?"),
 ],
))

# ---------------------------------------------------------------- 70
LESSONS.append(dict(
 n=70, part=10, part_title="의문문과 의문사", title="의문사 의문문의 어순", src=f"{SRC10} · 70. 의문사 의문문의 어순, 단원 종합 확인",
 objectives=["의문사 + be동사 / 조동사 / do·does·did + 주어 (+ 원형) 어순을 정확히 만들 수 있어", "Who·What이 주어일 때는 do/does/did 없이 동사가 바로 온다는 걸 알아", "Where are you from?처럼 전치사가 질문 끝에 올 수 있다는 걸 알아"],
 cartoon=CART(70),
 cartoon_note="질문 만들기 5단계!\n① 무엇을 물을지 → 의문사 고르기\n② 동사 확인(be? 조동사? 일반동사?)\n③ 동사에 맞게 어순 만들기\n④ 의문사를 맨 앞에\n⑤ does/did 뒤 원형인지 확인!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("10부 마지막! 지금까지 배운 의문사 질문을 **하나의 공식**으로 정리하자. 의문사만 맨 앞에 붙이고, 뒤는 Yes/No 의문문 어순 그대로야."),
   WH,
  ]),
  sec("core", "핵심 개념: 기본 어순 공식 3가지", [
   table(["공식", "예문"], [["의문사 + be동사 + 주어 ~?", "Where **are you**? / What **is your name**?"], ["의문사 + 조동사 + 주어 + 원형 ~?", "Why **can she sing** so well?"], ["의문사 + do/does/did + 주어 + 원형 ~?", "What **do you like**? / Where **does he work**? / When **did they arrive**?"]]),
   rule("의문사 + (Yes/No 의문문)?"),
  ]),
  sec("structure", "특별한 경우 두 가지", [
   table(["의문사가 주어(누가/무엇이)", "의문사가 목적어(누구를/무엇을)"], [["**Who opened** the window? (누가 창문을 열었니?)", "**Who did** you **invite**? (너는 누구를 초대했니?)"], ["**What happened**? (무슨 일이 일어났니?)", "**What did** you **eat**? (너는 무엇을 먹었니?)"]], title="① 의문사가 주어일 때는 did ✕"),
   table(["질문", "뜻"], [["Where are you **from**?", "너는 어디 출신이니?"], ["Who are you talking **to**?", "너는 누구와 이야기하고 있니?"], ["What are you looking **for**?", "너는 무엇을 찾고 있니?"]], title="② 전치사가 질문 끝에 올 수 있어"),
   fold("질문 만들기 5단계 다시 보기", [pts(["① 무엇을 물을지 정해 의문사 고르기", "② 동사 확인: be동사? 조동사? 일반동사?", "③ be·조동사는 주어 앞으로, 일반동사는 do/does/did", "④ 의문사를 맨 앞에 (Who/What이 주어면 do/does/did 없이)", "⑤ does/did 뒤에 원형인지 확인"])]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Where do you live?", "너는 어디에 사니?", "의문사 + do + 원형"),
   ex("When did she arrive?", "그녀는 언제 도착했니?", "의문사 + did + 원형"),
   ex("Who drew this picture?", "누가 이 그림을 그렸니?", "Who가 주어 → did ✕", level="apply"),
   ex("What are you looking for?", "너는 무엇을 찾고 있니?", "전치사 for가 끝에", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("Why does he likes pizza?", "Why does he like pizza?", "does 뒤는 원형."),
   cmp("What did happen yesterday?", "What happened yesterday?", "What이 주어면 did ✕."),
   cmp("Where you are from?", "Where are you from?", "be동사를 주어 앞으로."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["의문사 + be + 주어 ~?", "의문사 + 조동사 / do·does·did + 주어 + 원형 ~?", "Who·What이 주어면 동사가 바로 (did ✕)", "전치사는 끝에 남아도 돼: Where are you from?"]),
   motto("의문사 + 질문 어순, 그리고 원형 확인!"),
  ]),
 ],
 questions=[
  order("basic", "조각을 순서대로 놓아 '**너는 어디에 사니?**'를 만들어 봐.", ["Where", "do", "you", "live?"], ["you", "live?", "Where", "do"],
     "의문사 + do + 주어 + 원형.", "의문사 + do 어순"),
  short("basic", "단어를 바르게 배열해 써 봐.  (did / when / she / arrive)", ["When did she arrive?"],
     "의문사 When + did + she + 원형 arrive.", "의문사 + did 어순", tiles=["When", "did", "she", "arrive?"]),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  Why does he likes pizza?", ["Why does he like pizza?"],
     "does 뒤에는 원형 like.", "does + 원형"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  What did happen yesterday?", ["What happened yesterday?"],
     "What이 일어난 일(주어)이니까 did 없이 happened.", "What 주어"),
  classify("apply", "의문사가 주어인 질문과 아닌 질문으로 나눠 봐.", ["Who made this cake?", "What happened?", "Who did you call?", "What do you want?", "Who likes this song?"],
     {"Who made this cake?": "의문사가 주어", "What happened?": "의문사가 주어", "Who likes this song?": "의문사가 주어", "Who did you call?": "주어가 따로 있음", "What do you want?": "주어가 따로 있음"},
     ["의문사가 주어", "주어가 따로 있음"],
     "의문사 뒤에 동사가 바로 오면 의문사가 주어, do/did + you가 있으면 you가 주어.", "의문사 역할 구분"),
  short("apply", "'**너는 누구와 이야기하고 있니?**'를 영어로 써 봐. (talking to를 써)", ["Who are you talking to?"],
     "Who + are + you + talking + to? (to가 끝에)", "전치사가 끝에", tiles=["Who", "are", "you", "talking", "to?"]),
  err("think", "다음 중 **틀린** 질문은?", ["Where are you from?", "Who drew this picture?", "When did they saw the movie?", "What are you looking for?"], 2,
     "did 뒤에는 원형 see. When did they see the movie?", "의문사 + did + 원형"),
  ox("think", "\"Who called Sam?\"과 \"Who did Sam call?\"은 같은 뜻이다.", False,
     "앞은 '누가 샘에게 전화했니?'(Who 주어), 뒤는 '샘은 누구에게 전화했니?'(Who 목적어).", "주어/목적어 의문문 뜻"),
  mc("think", "\"What does your brother like?\"에 알맞은 대답은?", ["Yes, he does.", "He likes soccer.", "He like soccer.", "He liked soccer."], 1,
     "의문사 질문엔 Yes/No 대신 정보로. does(현재·3인칭 단수) → He likes soccer.", "의문사 질문 대답"),
 ],
 writing=[
  wr("happen", "동사", "(일이) 일어나다", "What happened?, happen to ~", "'happen'을 넣어 **What happened ~?**(무슨 일이 있었니?) 질문과 대답을 써 봐.",
     "What happened to your ___? — I ___.", "What happened to your knee? I fell off my bike.", "70. What이 주어인 질문(did ✕)"),
  wr("talk", "동사", "이야기하다", "talk to ~, talk about ~", "'talk'를 넣어 **전치사가 끝에 오는 질문**(Who are you talking to? / What are you talking about?)과 대답을 써 봐.",
     "Who are you talking to? — I'm talking to ___.", "What are you talking about? We are talking about the field trip.", "70. 의문사 의문문 + 전치사 끝"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
