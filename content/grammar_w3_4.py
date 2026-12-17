# 영어 문법 5~10번(2부 명사와 관사) 학습 콘텐츠 초안: 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_2부_명사와_관사_설명과_파트별문제.docx (지향 제공). 만화 5번은 5-1.png·5-2.png(12/18), 6~10번 만화는 지향이 올리면 public/grammar/NN_1·NN_2.webp로
# 만화(12/11 교체): D:\study\영어\학습만화 N_1.png(도입)·N_2.png(핵심) → public/grammar/NN_1.webp·NN_2.webp
# 실행: python3 content/grammar_w3_4.py → supabase/migrations/20261218000041_grammar_5_10.sql
# 12/21~ 영어 문법 월·수·금(주 3회). 다음은 11~16번(grammar_w5_6.py).
import json

SRC1 = "1부 영어 문장의 기초(세부파트별 문제추가).docx"

def t(body): return {"t": "text", "body": body}
def card(title, body, tone="slate"): return {"t": "card", "title": title, "body": body, "tone": tone}
def rule(body): return {"t": "rule", "body": body}
def pts(items, title=None): return {"t": "points", "items": items, **({"title": title} if title else {})}
def table(head, rows, title=None, note=None): return {"t": "table", "head": head, "rows": rows, **({"title": title} if title else {}), **({"note": note} if note else {})}
def pat(parts, ko=None, title=None, note=None):
    return {"t": "pattern", "parts": [{"w": w, "r": r} for w, r in parts], **({"ko": ko} if ko else {}), **({"title": title} if title else {}), **({"note": note} if note else {})}
def ex(en, ko, why=None, level="basic", parts=None):
    b = {"t": "example", "en": en, "ko": ko, "level": level}
    if why: b["why"] = why
    if parts: b["parts"] = [{"w": w, "r": r} for w, r in parts]
    return b
def cmp(wrong, right, why): return {"t": "compare", "wrong": wrong, "right": right, "why": why}
def fold(title, blocks): return {"t": "fold", "title": title, "blocks": blocks}
def motto(body): return {"t": "motto", "body": body}
def sec(key, title, blocks): return {"key": key, "title": title, "blocks": blocks}

# 문제: (level, qtype, prompt, choices, answer, explanation, concept, extra)
#  mc: answer = 보기 번호(0부터) 또는 [번호…](여러 개 고르기)
#  short: answer = 허용 답 목록(대소문자·띄어쓰기·문장부호는 채점에서 무시)
#  classify: choices = 항목, answer = {항목: 갈래}, extra.categories
#  tiles(문장 배열): qtype short + extra.tiles, answer = 허용 문장 목록
def mc(level, prompt, choices, answer, expl, concept, text=None):
    return dict(level=level, qtype="mc", prompt=prompt, choices=choices, answer=answer, expl=expl, concept=concept, text=text)
def short(level, prompt, accept, expl, concept, text=None, tiles=None):
    return dict(level=level, qtype="short", prompt=prompt, accept=accept, expl=expl, concept=concept, text=text, tiles=tiles)
def classify(level, prompt, items, mp, cats, expl, concept):
    return dict(level=level, qtype="classify", prompt=prompt, choices=items, map=mp, cats=cats, expl=expl, concept=concept)

# 영작: (word, pos, meaning, use, task, hint, example, grammar)
def wr(word, pos, meaning, use, task, hint, example, grammar):
    return dict(word=word, pos=pos, meaning=meaning, use=use, task=task, hint=hint, example=example, grammar=grammar)

LESSONS = []
SRC2 = "2부 명사와 관사(설명과 파트별문제).docx"
CART = lambda n: [{"src": f"/grammar/{n:02d}_1.webp", "caption": "도입 만화"}, {"src": f"/grammar/{n:02d}_2.webp", "caption": "핵심 만화"}]

# ---------------------------------------------------------------- 5
LESSONS.append(dict(
 n=5, part=2, part_title="명사와 관사", title="명사란 무엇인가?", src=f"{SRC2} · 5. 명사란 무엇인가?, 5번 확인 문제",
 objectives=["명사가 사람·동물·사물·장소·생각·감정의 이름이라는 걸 알아", "눈에 안 보이는 것(행복, 사랑)도 명사라는 걸 알아", "문장에서 명사가 주어·목적어·보어 자리에 오는 걸 찾을 수 있어"],
 cartoon=CART(5),
 cartoon_note="book, cat, key, castle의 공통점은? 모두 **무언가의 이름**이야. 이렇게 이름을 나타내는 말이 **명사(noun)**야.\n사람(teacher), 동물(dog), 사물(book), 장소(school)뿐 아니라 **love(사랑)**처럼 눈에 안 보이는 생각·감정도 명사야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("우리말에서 '선생님', '강아지', '연필', '학교', '행복'은 모두 **이름**을 나타내는 말이지? 영어에서는 이런 말을 **명사(noun)**라고 해."),
   card("오늘 목표", "① 명사를 찾을 수 있어 ② 명사가 문장에서 어느 자리에 오는지 알아", "indigo"),
  ]),
  sec("core", "핵심 개념: 명사가 나타내는 것", [
   table(["종류", "영어 명사", "뜻"], [["사람", "teacher, student, child", "선생님, 학생, 아이"], ["동물", "dog, bird, rabbit", "개, 새, 토끼"], ["사물", "book, pencil, computer", "책, 연필, 컴퓨터"], ["장소", "school, park, library", "학교, 공원, 도서관"], ["생각·감정·상태", "love, happiness, hope", "사랑, 행복, 희망"]]),
   rule("명사는 눈에 보이는 것만이 아니야. happiness(행복), idea(생각)처럼 만질 수 없는 것도 명사!"),
   card("명사 찾는 질문", "'이것의 **이름**인가?'라고 물어봐. quickly(빠르게), beautiful(아름다운), run(달리다)은 이름이 아니라서 명사가 아니야.", "amber"),
  ]),
  sec("structure", "문장에서 명사가 하는 일", [
   table(["자리", "예문", "설명"], [["주어", "The dog runs.", "누가 달리는지 → The dog"], ["목적어", "I read a book.", "무엇을 읽는지 → a book"], ["보어", "She is a teacher.", "주어가 누구인지 설명 → a teacher"]], note="오늘은 주어·목적어를 먼저 익히고, 보어는 '주어를 설명하는 말'로 알아 두자."),
   card("명사 앞에 오는 말", "a, an, the, my, this, two 같은 말이 명사 앞에 붙어서 '어떤 것인지, 몇 개인지'를 알려 줘.\na book / the cat / my friend / two dogs", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("The teacher has a book.", "그 선생님은 책 한 권을 가지고 있다.", "명사: teacher(사람), book(사물)", parts=[("The teacher", "주어"), ("has", "동사"), ("a book", "목적어")]),
   ex("Happiness is important.", "행복은 중요하다.", "Happiness(행복)는 감정의 이름이라 명사야. 문장 맨 앞 주어 자리에 왔어."),
   ex("My friends like music.", "내 친구들은 음악을 좋아한다.", "명사: friends(사람), music(무엇을 좋아하는지 → 목적어)", level="apply"),
   ex("Children play in the park.", "아이들이 공원에서 논다.", "명사: Children(사람), park(장소)", level="apply"),
  ]),
  sec("compare", "헷갈리는 것", [
   cmp("run(달리다)은 명사", "run은 동사, runner(달리는 사람)는 명사", "움직임을 나타내면 동사, 이름을 나타내면 명사야."),
   cmp("beautiful(아름다운)은 명사", "beautiful은 꾸며 주는 말(형용사), beauty(아름다움)는 명사", "뜻이 비슷해도 이름인지 꾸미는 말인지 봐."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["명사 = 사람·동물·사물·장소·생각·감정의 이름", "눈에 안 보이는 love, happiness, idea도 명사", "명사는 주어(누가), 목적어(무엇을), 보어(누구인지) 자리에 와", "명사 앞에는 a, an, the, my, this, two 같은 말이 올 수 있어"]),
   motto("이름이면 명사!"),
  ]),
 ],
 questions=[
  mc("basic", "다음 중 **명사를 모두** 골라 봐.", ["quickly", "school", "beautiful", "happiness", "run"], [1, 3],
     "school은 장소, happiness는 감정의 이름이라 명사야. quickly(빠르게), beautiful(아름다운), run(달리다)은 이름이 아니야.", "명사 찾기"),
  classify("basic", "각 명사가 무엇의 이름인지 골라 봐.", ["teacher", "cat", "desk", "hospital", "hope"],
     {"teacher": "사람", "cat": "동물", "desk": "사물", "hospital": "장소", "hope": "생각·감정"}, ["사람", "동물", "사물", "장소", "생각·감정"],
     "teacher(선생님)=사람, cat(고양이)=동물, desk(책상)=사물, hospital(병원)=장소, hope(희망)=생각·감정.", "명사의 종류"),
  mc("basic", "명사에 대한 설명으로 **틀린** 것은?", ["사람의 이름을 나타낼 수 있다.", "장소의 이름을 나타낼 수 있다.", "눈에 보이는 것만 명사가 될 수 있다.", "생각이나 감정의 이름도 명사이다."], 2,
     "love(사랑), happiness(행복)처럼 눈에 안 보이는 것도 명사야.", "보이지 않는 명사"),
  mc("apply", "\"My father works at a hospital.\"에서 **명사를 모두** 고른 것은?", ["My, works", "father, hospital", "works, hospital", "father, at"], 1,
     "father(아버지)는 사람, hospital(병원)은 장소의 이름이야. works는 동사, at은 장소 앞에 오는 말, My는 '나의'라는 뜻이야.", "문장에서 명사 찾기"),
  mc("apply", "\"I like **chocolate**.\"에서 chocolate은 문장에서 어떤 역할이야?", ["주어", "목적어", "보어", "동사"], 1,
     "무엇을 좋아하는지 나타내니까 목적어야.", "명사의 자리(목적어)"),
  mc("apply", "\"He is a **doctor**.\"에서 a doctor는 어떤 역할이야?", ["주어", "목적어", "보어", "동사"], 2,
     "a doctor는 주어 He가 누구인지 설명하는 말이라 보어야.", "명사의 자리(보어)"),
  short("think", "'**공원에서 아이들이 논다.**'를 영어로 써 봐. (park, children, play를 써)", ["Children play in the park.", "Children play in the park", "The children play in the park.", "Kids play in the park."],
     "Children play in the park. 명사는 Children(사람), park(장소)야.", "명사로 문장 만들기", tiles=["Children", "play", "in", "the", "park."]),
  mc("think", "\"**Love** is important.\"에 대한 설명으로 알맞은 것은?", ["Love는 동사라서 문장 맨 앞에 왔다.", "Love는 감정의 이름인 명사이고 주어 자리에 왔다.", "Love는 목적어이다.", "important가 명사이다."], 1,
     "Love(사랑)는 감정의 이름인 명사야. 문장 맨 앞에서 '무엇이 중요한지'를 나타내는 주어야.", "추상명사와 주어"),
  mc("think", "빈칸에 들어갈 수 **없는** 말은?  I see a ______.", ["bird", "library", "quickly", "rabbit"], 2,
     "a 뒤에는 명사가 와. quickly(빠르게)는 이름이 아니라서 a 뒤에 올 수 없어.", "명사 앞에 오는 말(a)"),
 ],
 writing=[
  wr("library", "명사", "도서관", "go to the library, a big library", "'library'를 넣어 **장소 명사가 들어간 문장**을 써 봐. (4단어 이상)",
     "누가 도서관에서 무엇을 하는지 써 봐. I ___ at the library. 모양도 좋아.", "I read books at the library.", "5. 명사: 장소의 이름(library)과 사물의 이름(books)"),
  wr("happiness", "명사", "행복", "Happiness is important., bring happiness", "'happiness'를 **주어**로 써서 문장을 만들어 봐. (3단어 이상)",
     "Happiness로 시작하고, 행복이 어떤지 말해 봐. Happiness is ___.", "Happiness is very important.", "5. 명사: 눈에 안 보이는 감정 명사가 주어 자리에"),
 ],
))

# ---------------------------------------------------------------- 6
LESSONS.append(dict(
 n=6, part=2, part_title="명사와 관사", title="셀 수 있는 명사와 셀 수 없는 명사", src=f"{SRC2} · 6. 셀 수 있는 명사와 셀 수 없는 명사, 6번 확인 문제",
 objectives=["셀 수 있는 명사와 셀 수 없는 명사를 구분할 수 있어", "셀 수 없는 명사에는 a/an을 바로 붙이지 않는다는 걸 알아", "a glass of water처럼 단위로 양을 말할 수 있어"],
 cartoon=CART(6),
 cartoon_note="사과·의자·달걀은 하나, 둘 셀 수 있어(**셀 수 있는 명사**). 물·우유·쌀은 낱개로 세지 않아(**셀 수 없는 명사**).\n셀 수 없는 것은 **a glass of water(물 한 잔)**처럼 그릇·단위로 세!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("사과는 '사과 한 개, 두 개' 하고 세지만, 물은 '물 한 개'라고 하지 않지? 영어도 **셀 수 있는지**에 따라 쓰는 법이 달라."),
   card("왜 중요해?", "셀 수 있는지가 **a/an을 붙일 수 있는지**, **-s를 붙일 수 있는지**를 정해 줘.", "indigo"),
  ]),
  sec("core", "핵심 개념", [
   card("셀 수 있는 명사", "하나, 둘, 셋 셀 수 있는 것. 하나면 a/an(또는 one), 둘 이상이면 복수형.\none apple / two apples, a chair / three chairs, an egg / six eggs", "emerald"),
   card("셀 수 없는 명사", "물질·재료·음식·생각처럼 낱개로 세지 않는 것. **a/an을 바로 붙이지 않고 -s도 붙이지 않아.**\nwater, milk, rice, sugar, bread, money, information, advice", "rose"),
   rule("셀 수 없는 명사는 a/an ✕, -s ✕ → 양은 '단위'로!"),
  ]),
  sec("structure", "단위로 양 말하기", [
   table(["표현", "뜻", "설명"], [["a glass of water", "물 한 잔", "glass(잔)를 세"], ["two bottles of milk", "우유 두 병", "bottle을 복수로"], ["a bowl of rice", "밥 한 그릇", "bowl이 단위"], ["two pieces of bread", "빵 두 조각", "piece를 복수로"], ["three pieces of advice", "조언 세 가지", "advice에는 -s ✕"]], note="숫자가 커지면 단위(glass, bottle, piece)에 -s를 붙여. 물·우유·조언에는 안 붙여."),
   card("some도 써", "양을 딱 정하지 않을 때는 some을 써.\nShe drinks some milk. / We need some information.", "sky"),
   fold("같은 단어인데 달라지는 경우 (펼쳐 보기)", [ex("I like chicken.", "나는 닭고기를 좋아한다.", "음식(고기)이라 셀 수 없음"), ex("There are three chickens.", "닭 세 마리가 있다.", "동물 한 마리씩이라 셀 수 있음")]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have an umbrella.", "나는 우산 하나를 가지고 있다.", "umbrella는 셀 수 있고 하나라서 an"),
   ex("She drinks some milk.", "그녀는 우유를 좀 마신다.", "milk는 셀 수 없어서 a ✕, some ○"),
   ex("I want a glass of water.", "나는 물 한 잔을 원한다.", "물은 잔(glass)으로 세", level="apply"),
   ex("He gave me two pieces of advice.", "그는 나에게 조언 두 가지를 해 줬다.", "advice는 -s ✕, piece에 -s", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("two waters", "two glasses of water", "물은 셀 수 없어서 단위(glass)를 세."),
   cmp("an information", "some information / a piece of information", "information은 a/an을 바로 붙이지 않아."),
   cmp("three breads", "three pieces of bread", "빵도 조각(piece)으로 세."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["셀 수 있는 명사: a/an ○, -s ○ (apple, chair, egg, pencil)", "셀 수 없는 명사: a/an ✕, -s ✕ (water, milk, rice, bread, information, advice)", "양은 단위로: a glass of, a bottle of, a bowl of, a piece of", "정하지 않은 양은 some"]),
   motto("셀 수 없으면 그릇으로 센다!"),
  ]),
 ],
 questions=[
  classify("basic", "**셀 수 있는 명사**와 **셀 수 없는 명사**로 나눠 봐.", ["apple", "water", "chair", "rice", "information", "pencil"],
     {"apple": "셀 수 있음", "water": "셀 수 없음", "chair": "셀 수 있음", "rice": "셀 수 없음", "information": "셀 수 없음", "pencil": "셀 수 있음"}, ["셀 수 있음", "셀 수 없음"],
     "사과·의자·연필은 하나, 둘 셀 수 있어. 물·쌀·정보는 낱개로 세지 않아.", "셀 수 있는/없는 명사 구분"),
  mc("basic", "빈칸에 알맞은 말은?  She drinks ______ milk.", ["a", "an", "some", "two"], 2,
     "milk는 셀 수 없어서 a/an이나 숫자를 바로 붙이지 않아. 정하지 않은 양은 some.", "셀 수 없는 명사 + some"),
  mc("basic", "빈칸에 알맞은 말은?  We need ______ chairs.", ["two", "much", "a", "an"], 0,
     "chairs는 셀 수 있는 명사의 복수형이라 숫자 two가 어울려.", "셀 수 있는 명사의 수"),
  mc("apply", "문법적으로 **바른 표현을 모두** 골라 봐.", ["two waters", "a piece of bread", "an information", "three bottles of juice"], [1, 3],
     "빵은 piece로, 주스는 bottle로 세. water와 information은 -s나 an을 바로 붙이지 않아.", "단위 표현"),
  short("apply", "우리말에 맞게 빈칸을 채워 봐.  **물 한 잔**: a glass of ______", ["water"],
     "물은 셀 수 없어서 water 그대로 써. 세는 건 glass(잔).", "a glass of + 셀 수 없는 명사"),
  short("apply", "우리말에 맞게 빈칸을 채워 봐.  **빵 두 조각**: two ______ of bread", ["pieces"],
     "two(둘)니까 단위 piece를 복수 pieces로. bread에는 -s를 안 붙여.", "단위의 복수형"),
  mc("think", "\"We need some information.\"에서 information 앞에 a를 쓰지 않은 까닭은?", ["information이 복수라서", "information이 셀 수 없는 명사라서", "information이 사람이라서", "some이 동사라서"], 1,
     "information은 셀 수 없는 명사라서 a/an을 바로 붙이지 않고 some이나 a piece of를 써.", "셀 수 없는 명사와 a/an"),
  short("think", "'**우유 한 병**'을 영어로 써 봐.", ["a bottle of milk", "one bottle of milk"],
     "우유는 셀 수 없으니 병(bottle)을 세: a bottle of milk.", "단위로 양 말하기", tiles=["a", "bottle", "of", "milk"]),
  mc("think", "다음 중 **틀린** 문장은?", ["I have three apples.", "Give me a glass of water.", "He needs an advice.", "She eats some rice."], 2,
     "advice는 셀 수 없는 명사라서 an을 붙이지 않아. some advice 또는 a piece of advice로 써.", "셀 수 없는 명사 실수 찾기"),
 ],
 writing=[
  wr("advice", "명사", "조언, 충고", "some advice, a piece of advice", "'advice'를 넣어 문장을 써 봐. advice는 **셀 수 없는 명사**라 a/an, -s를 붙이지 마! (4단어 이상)",
     "some advice나 a piece of advice를 써 봐. 누가 누구에게 조언을 했는지.", "My mom gave me some advice.", "6. 셀 수 없는 명사(advice)에는 a/an ✕ → some / a piece of"),
  wr("information", "명사", "정보", "some information, useful information", "'information'을 넣어 문장을 써 봐. 셀 수 없는 명사라는 걸 기억해! (4단어 이상)",
     "We need some information about ___. 모양을 써도 좋아.", "I found some information about whales.", "6. 셀 수 없는 명사(information) + some"),
 ],
))

# ---------------------------------------------------------------- 7
LESSONS.append(dict(
 n=7, part=2, part_title="명사와 관사", title="명사의 단수와 복수", src=f"{SRC2} · 7. 명사의 단수와 복수, 7번 확인 문제",
 objectives=["단수(하나)와 복수(둘 이상)를 구분할 수 있어", "하나면 a/an·one, 둘 이상이면 복수형을 써", "주어가 단수면 is, 복수면 are를 고를 수 있어"],
 cartoon=CART(7),
 cartoon_note="하나는 **단수(a cat)**, 둘 이상은 **복수(two cats)**! 복수는 보통 끝에 -s를 붙여.\n주어가 하나면 The cat **is** cute., 여럿이면 The cats **are** cute.처럼 동사도 달라져.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("우리말은 '고양이가 있어'라고 하면 한 마리인지 여러 마리인지 잘 몰라. 영어는 **하나인지 여럿인지**를 명사 모양으로 꼭 보여 줘."),
  ]),
  sec("core", "핵심 개념: 단수와 복수", [
   table(["구분", "뜻", "예"], [["단수(singular)", "하나", "a cat, an apple, one book"], ["복수(plural)", "둘 이상", "cats, apples, two books"]]),
   rule("셀 수 있는 명사가 하나면 a/an(one) + 명사, 둘 이상이면 명사 + -s!"),
   card("a/an은 복수와 함께 못 써", "a dogs ✕, an apples ✕ → a는 '하나'라는 뜻이라 복수와 안 어울려.", "rose"),
  ]),
  sec("structure", "단수·복수에 따라 동사도 달라져", [
   table(["주어", "be동사", "예문"], [["단수", "is", "The cat is cute."], ["복수", "are", "The cats are cute."]], note="be동사는 4부에서 자세히 배워. 오늘은 '하나면 is, 여럿이면 are'만 기억!"),
   card("복수형이 다 -s는 아니야", "bus → buses, child → children, mouse → mice, sheep → sheep\n다음 시간(8번·9번)에 규칙과 예외를 배울 거야.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have a pencil.", "나는 연필 한 자루를 가지고 있다.", "하나 → a pencil"),
   ex("I have two pencils.", "나는 연필 두 자루를 가지고 있다.", "둘 → pencils"),
   ex("The bird is small.", "그 새는 작다.", "새 한 마리 → is", level="apply"),
   ex("The birds are small.", "그 새들은 작다.", "새 여러 마리 → are", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("two book", "two books", "둘 이상이면 복수형!"),
   cmp("a dogs", "a dog / dogs", "a는 하나일 때만."),
   cmp("The cats is cute.", "The cats are cute.", "복수 주어에는 are."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["단수 = 하나: a/an/one + 명사", "복수 = 둘 이상: 명사 + -s (예외도 있어)", "a/an은 복수명사 앞에 ✕", "단수 주어 → is, 복수 주어 → are"]),
   motto("하나인지 여럿인지, 영어는 꼭 보여 준다!"),
  ]),
 ],
 questions=[
  classify("basic", "**단수**와 **복수**로 나눠 봐.", ["books", "child", "apples", "mouse", "chairs"],
     {"books": "복수", "child": "단수", "apples": "복수", "mouse": "단수", "chairs": "복수"}, ["단수", "복수"],
     "books·apples·chairs는 -s가 붙은 복수, child(아이 한 명)·mouse(쥐 한 마리)는 단수야.", "단수·복수 구분"),
  mc("basic", "바르게 쓴 표현은?", ["two book", "an apples", "three buses", "a dogs"], 2,
     "three(셋)이니까 복수 buses. two book → two books, an apples → an apple, a dogs → a dog.", "단수·복수 표현"),
  mc("basic", "'**연필 네 자루**'를 바르게 쓴 것은?", ["four pencil", "four pencils", "a four pencils", "four a pencil"], 1,
     "넷이니까 복수 pencils.", "숫자 + 복수형"),
  short("apply", "빈칸에 알맞은 말을 써 봐.  one dog, two ______", ["dogs"],
     "둘 이상이니까 dog에 -s를 붙여 dogs.", "복수형 -s"),
  mc("apply", "빈칸에 알맞은 말은?  The bird ______ small.", ["is", "are", "am", "be"], 0,
     "The bird는 새 한 마리(단수)라서 is.", "단수 주어 + is"),
  mc("apply", "빈칸에 알맞은 말은?  The birds ______ small.", ["is", "are", "am", "a"], 1,
     "The birds는 여러 마리(복수)라서 are.", "복수 주어 + are"),
  mc("think", "그림 속에 고양이가 **세 마리** 있어. 알맞은 문장은?", ["There is a cat.", "Three cat are cute.", "The cats are cute.", "The cats is cute."], 2,
     "세 마리니까 복수 cats, 복수 주어에는 are.", "복수 명사와 동사"),
  mc("think", "다음 중 **틀린** 문장은?", ["I have a pencil.", "She has two pencils.", "He has a pencils.", "We have three pencils."], 2,
     "a는 하나일 때만 쓰니까 a pencils는 틀렸어. a pencil 또는 two pencils.", "a/an과 복수"),
  short("think", "'**그 사과들은 빨갛다.**'를 영어로 써 봐. (apple, red를 써)", ["The apples are red.", "The apples are red"],
     "사과 여러 개 → The apples, 복수 주어 → are. The apples are red.", "복수 주어 문장 만들기", tiles=["The", "apples", "are", "red."]),
 ],
 writing=[
  wr("village", "명사", "마을", "a small village, two villages", "'village'를 **복수형(villages)**으로 써서 문장을 만들어 봐. (4단어 이상)",
     "There are 숫자 villages ___. 또는 I visited two villages. 모양을 떠올려 봐.", "We visited two small villages.", "7. 명사의 복수형(둘 이상 → -s)"),
  wr("neighbor", "명사", "이웃", "my neighbor, kind neighbors", "'neighbor'를 **단수**로 한 번 써서 문장을 만들고, 그 이웃이 어떤지 is로 말해 봐. (4단어 이상)",
     "My neighbor is ___. 하나니까 is!", "My neighbor is very kind.", "7. 단수 주어 + is"),
 ],
))

# ---------------------------------------------------------------- 8
LESSONS.append(dict(
 n=8, part=2, part_title="명사와 관사", title="복수형 만드는 규칙", src=f"{SRC2} · 8. 복수형 만드는 규칙, 8번 확인 문제",
 objectives=["대부분의 명사는 -s를 붙여 복수형을 만든다는 걸 알아", "-s, -sh, -ch, -x로 끝나면 -es를 붙일 수 있어", "자음+y는 y→ies, 모음+y는 -s만 붙일 수 있어"],
 cartoon=CART(8),
 cartoon_note="복수형은 **끝 글자**를 보고 만들어!\nbook → books / bus → bus**es** / baby → bab**ies** / toy → toy**s** / leaf → lea**ves**\n-o, -f로 끝나는 말은 예외가 있으니 자주 쓰는 단어로 익히자.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 둘 이상이면 -s를 붙인다고 했지? 그런데 bus에 -s만 붙이면 buss가 돼서 발음이 어려워. 그래서 **끝 글자에 따라** 규칙이 조금씩 달라."),
  ]),
  sec("core", "핵심 규칙", [
   table(["끝 글자", "규칙", "예"], [["대부분", "+ s", "book → books, cat → cats"], ["-s, -ss, -sh, -ch, -x", "+ es", "bus → buses, class → classes, dish → dishes, watch → watches, box → boxes"], ["자음 + y", "y → i + es", "baby → babies, city → cities, story → stories"], ["모음(a,e,i,o,u) + y", "+ s", "toy → toys, boy → boys, key → keys"], ["일부 -f / -fe", "→ ves", "leaf → leaves, knife → knives, wolf → wolves"]]),
   rule("y 앞 글자가 모음(a, e, i, o, u)인지 먼저 봐! 모음이면 -s만, 자음이면 y를 i로 바꾸고 -es."),
  ]),
  sec("structure", "예외가 있는 끝 글자", [
   card("-o로 끝나는 말", "tomato → tomatoes, potato → potatoes, hero → heroes\n하지만 photo → photos, piano → pianos, radio → radios\n→ 단어마다 달라서 자주 쓰는 걸 외워 두자.", "amber"),
   card("-f로 끝나도 -s만 붙는 말", "roof → roofs, chief → chiefs\n→ -f면 무조건 -ves가 아니야!", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("There are two buses.", "버스가 두 대 있다.", "bus는 -s로 끝나서 -es"),
   ex("The babies are sleeping.", "아기들이 자고 있다.", "baby: 자음 b + y → babies", level="apply"),
   ex("I have three keys.", "나는 열쇠 세 개를 가지고 있다.", "key: 모음 e + y → keys", level="apply"),
   ex("The leaves are red.", "잎들이 빨갛다.", "leaf → leaves"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("babys", "babies", "자음 + y → y를 i로 바꾸고 -es."),
   cmp("toies", "toys", "모음 + y → -s만."),
   cmp("boxs", "boxes", "-x로 끝나면 -es."),
   cmp("photoes", "photos", "photo는 -s만 붙는 말이야."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["대부분 + s", "-s, -sh, -ch, -x → + es", "자음 + y → ies / 모음 + y → s", "일부 -f, -fe → ves (roof는 roofs)", "-o는 단어마다: tomatoes, photos"]),
   motto("끝 글자를 보면 복수형이 보인다!"),
  ]),
 ],
 questions=[
  short("basic", "복수형을 써 봐.  dish → ______", ["dishes"], "-sh로 끝나니까 -es를 붙여 dishes.", "-es 붙이기"),
  short("basic", "복수형을 써 봐.  baby → ______", ["babies"], "자음 b + y라서 y를 i로 바꾸고 -es: babies.", "자음 + y → ies"),
  mc("basic", "복수형이 **바른** 것은?", ["toy → toies", "box → boxs", "city → cities", "watch → watchs"], 2,
     "city는 자음 t + y라서 cities. toy → toys, box → boxes, watch → watches.", "복수형 규칙"),
  mc("apply", "괄호 안에서 알맞은 것은?  four (boxes / boxs)", ["boxes", "boxs"], 0, "-x로 끝나면 -es: boxes.", "-x → es"),
  mc("apply", "괄호 안에서 알맞은 것은?  five (photos / photoes)", ["photos", "photoes"], 0, "photo는 -o로 끝나지만 -s만 붙여: photos.", "-o 예외"),
  short("apply", "복수형을 써 봐.  knife → ______", ["knives"], "knife는 -fe를 -ves로 바꿔: knives.", "-fe → ves"),
  mc("think", "설명이 **맞는** 것은?", ["모든 명사는 복수형에 -s만 붙인다.", "-f로 끝나는 명사는 모두 -ves로 바뀐다.", "모음 + y로 끝나는 명사는 보통 -s만 붙인다.", "-o로 끝나는 명사는 모두 -es를 붙인다."], 2,
     "toy → toys처럼 모음 + y는 -s만 붙여. roof → roofs, photo → photos 같은 예외가 있어서 나머지는 틀렸어.", "규칙과 예외"),
  classify("think", "복수형을 만들 때 **어떤 규칙**인지 골라 봐.", ["class", "story", "boy", "wolf", "pen"],
     {"class": "+es", "story": "y→ies", "boy": "+s", "wolf": "f→ves", "pen": "+s"}, ["+s", "+es", "y→ies", "f→ves"],
     "class → classes(-ss), story → stories(자음+y), boy → boys(모음+y), wolf → wolves, pen → pens.", "복수형 규칙 고르기"),
  mc("think", "다음 중 **틀린** 문장은?", ["I see two cities.", "She has three watchs.", "The boys are happy.", "We ate two tomatoes."], 1,
     "watch는 -ch로 끝나서 watches로 써야 해.", "복수형 실수 찾기"),
 ],
 writing=[
  wr("dictionary", "명사", "사전", "an English dictionary, two dictionaries", "'dictionary'를 **복수형**으로 바꿔 문장을 써 봐. 자음 + y 규칙을 기억해! (4단어 이상)",
     "dictionary는 r + y로 끝나. y를 i로 바꾸고 -es!", "There are two dictionaries on the desk.", "8. 복수형 규칙: 자음 + y → ies"),
  wr("brush", "명사", "솔, 붓", "a toothbrush, paint brushes", "'brush'를 **복수형**으로 써서 문장을 만들어 봐. (4단어 이상)",
     "-sh로 끝나는 말의 복수형은? I have three ___.", "I have three paint brushes.", "8. 복수형 규칙: -sh → es"),
 ],
))

# ---------------------------------------------------------------- 9
LESSONS.append(dict(
 n=9, part=2, part_title="명사와 관사", title="불규칙 복수형", src=f"{SRC2} · 9. 불규칙 복수형, 9번 확인 문제",
 objectives=["child → children처럼 모양이 바뀌는 복수형을 알아", "sheep, deer, fish처럼 단수·복수가 같은 명사를 알아", "불규칙 복수형 주어에 are를 쓸 수 있어"],
 cartoon=CART(9),
 cartoon_note="어떤 명사는 -s 규칙을 안 따라!\nchild → **children**, man → **men**, tooth → **teeth**, foot → **feet**, mouse → **mice**\nsheep, deer, fish는 여러 마리여도 **모양이 그대로**야.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("childs라는 말은 없어! 몇몇 명사는 복수가 될 때 **모양이 확 바뀌거나**, 아예 **그대로**야. 이런 걸 **불규칙 복수형**이라고 해."),
  ]),
  sec("core", "핵심 개념: 모양이 바뀌는 복수형", [
   table(["단수", "복수", "뜻"], [["child", "children", "아이"], ["man", "men", "남자"], ["woman", "women", "여자"], ["person", "people", "사람"], ["tooth", "teeth", "이, 치아"], ["foot", "feet", "발"], ["mouse", "mice", "쥐"], ["goose", "geese", "거위"]]),
   card("짝꿍처럼 외우기", "man–men, woman–women (a → e)\ntooth–teeth, foot–feet, goose–geese (oo → ee)", "amber"),
  ]),
  sec("structure", "단수와 복수가 같은 명사", [
   table(["단수", "복수"], [["one sheep", "two sheep"], ["one deer", "three deer"], ["one fish", "five fish"]], note="모양이 같으니 숫자나 동사(is/are)를 보고 하나인지 여럿인지 알아."),
   rule("불규칙 복수형도 복수! → 동사는 are"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("One child is playing.", "아이 한 명이 놀고 있다.", "단수 → is"),
   ex("Two children are playing.", "아이 두 명이 놀고 있다.", "children은 복수 → are"),
   ex("My feet are cold.", "내 발이 차갑다.", "feet(발 두 개)는 복수 → are", level="apply"),
   ex("I saw five sheep.", "나는 양 다섯 마리를 봤다.", "sheep은 복수도 sheep", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("three childs", "three children", "child의 복수는 children."),
   cmp("two foots", "two feet", "foot의 복수는 feet."),
   cmp("five sheeps", "five sheep", "sheep은 복수도 그대로."),
   cmp("My feet is cold.", "My feet are cold.", "feet는 복수라서 are."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["child–children, man–men, woman–women, person–people", "tooth–teeth, foot–feet, mouse–mice, goose–geese", "sheep, deer, fish는 단수·복수 같아", "불규칙 복수형 주어 → are"]),
   motto("규칙이 안 통하면 짝꿍으로 외운다!"),
  ]),
 ],
 questions=[
  short("basic", "복수형을 써 봐.  child → ______", ["children"], "child의 복수는 children.", "불규칙 복수형"),
  short("basic", "복수형을 써 봐.  tooth → ______", ["teeth"], "tooth의 복수는 teeth (oo → ee).", "불규칙 복수형"),
  mc("basic", "**불규칙 복수형이 아닌** 것은?", ["children", "books", "mice", "teeth"], 1,
     "books는 -s 규칙으로 만든 복수형이야.", "규칙과 불규칙 구분"),
  short("apply", "단수형을 써 봐.  people → ______", ["person"], "people의 단수는 person(사람 한 명).", "복수 → 단수"),
  short("apply", "빈칸을 채워 봐.  one sheep, two ______", ["sheep"], "sheep은 단수·복수가 같아.", "단수·복수가 같은 명사"),
  mc("apply", "알맞은 것은?  Three children (is / are) here.", ["is", "are"], 1, "children은 복수라서 are.", "불규칙 복수 + are"),
  mc("think", "알맞은 것은?  My feet (is / are) cold.", ["is", "are"], 1, "feet는 발 두 개, 복수라서 are.", "불규칙 복수 + are"),
  mc("think", "다음 중 **틀린** 문장은?", ["Two women are singing.", "I have two foots.", "The mice are small.", "Many people like pizza."], 1,
     "foot의 복수는 feet. I have two feet.", "불규칙 복수 실수 찾기"),
  short("think", "'**남자 세 명이 축구를 한다.**'를 영어로 써 봐. (man, play soccer를 써)", ["Three men play soccer.", "Three men play soccer", "Three men are playing soccer."],
     "man의 복수 men. Three men play soccer.", "불규칙 복수로 문장 만들기", tiles=["Three", "men", "play", "soccer."]),
 ],
 writing=[
  wr("person", "명사", "사람 (복수 people)", "a kind person, many people", "'person'의 **복수형 people**을 넣어 문장을 써 봐. (4단어 이상)",
     "Many people ___. 사람들이 무엇을 하는지 써 봐. people은 복수!", "Many people visit the museum.", "9. 불규칙 복수형(person → people)"),
  wr("tooth", "명사", "이, 치아 (복수 teeth)", "brush my teeth, a loose tooth", "'tooth'의 **복수형 teeth**를 넣어 문장을 써 봐. (4단어 이상)",
     "I brush my ___ every night. 처럼 써 봐.", "I brush my teeth after dinner.", "9. 불규칙 복수형(tooth → teeth)"),
 ],
))

# ---------------------------------------------------------------- 10
LESSONS.append(dict(
 n=10, part=2, part_title="명사와 관사", title="관사 a와 an", src=f"{SRC2} · 10. 관사 a와 an, 10번 확인 문제",
 objectives=["a/an은 셀 수 있는 명사 하나 앞에 쓴다는 걸 알아", "첫 '소리'가 모음이면 an, 자음이면 a를 골라", "복수명사·셀 수 없는 명사 앞에는 a/an을 안 쓴다는 걸 알아"],
 cartoon=CART(10),
 cartoon_note="a와 an은 '**하나의 ~**'라는 뜻이야. 고르는 기준은 **철자가 아니라 첫소리**!\na book, a dog / an apple, an egg / an **hour**(h 소리 안 남) / a **university**(첫소리 '유')",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("a와 an은 **셀 수 있는 명사가 하나**일 때, 정해지지 않은 '하나의 ~'를 말할 때 써. 둘 중 무엇을 쓸지는 뒤에 오는 단어의 **첫소리**가 정해."),
  ]),
  sec("core", "핵심 개념: 첫소리로 고르기", [
   table(["관사", "기준", "예"], [["a", "자음 소리로 시작", "a book, a dog, a cat, a university"], ["an", "모음 소리(아·에·이·오·어 등)로 시작", "an apple, an egg, an umbrella, an hour"]]),
   rule("글자 말고 소리를 들어! hour는 h가 소리 안 나서 an hour, university는 '유'로 시작해서 a university."),
   card("말하기로 확인", "an apple(언 애플)처럼 an 뒤에 모음 소리가 오면 이어 말하기 편해. 그래서 an을 써.", "sky"),
  ]),
  sec("structure", "a/an을 쓸 수 없는 경우", [
   table(["", "예", "왜"], [["○", "a cat, an orange", "셀 수 있는 명사 하나"], ["✕", "a cats, an books", "복수명사 앞엔 ✕"], ["✕", "a water, an information", "셀 수 없는 명사 앞엔 ✕"]]),
   card("처음 소개할 때 a/an", "I saw a dog. / She ate an apple.\n처음 말하는, 아직 정해지지 않은 하나에 a/an을 써.", "emerald"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have an umbrella.", "나는 우산이 하나 있다.", "umbrella는 '엄' 모음 소리 → an"),
   ex("She is a doctor.", "그녀는 의사다.", "doctor는 자음 소리 → a"),
   ex("Wait an hour.", "한 시간 기다려.", "hour는 h 소리가 안 나서 '아워' → an", level="apply"),
   ex("He is a university student.", "그는 대학생이다.", "university는 '유'로 시작(자음 소리) → a", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("an banana", "a banana", "b는 자음 소리."),
   cmp("a egg", "an egg", "e는 모음 소리."),
   cmp("an uniform", "a uniform", "uniform은 '유'니폼, 자음 소리."),
   cmp("a apples", "an apple / apples", "a/an은 하나일 때만."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["a/an = 셀 수 있는 명사 하나, '하나의 ~'", "첫소리가 자음 → a, 모음 → an", "an hour, a university처럼 소리로 판단", "복수명사·셀 수 없는 명사 앞엔 a/an ✕"]),
   motto("글자 말고 소리!"),
  ]),
 ],
 questions=[
  mc("basic", "빈칸에 알맞은 말은?  ______ egg", ["a", "an"], 1, "egg는 모음 소리 '에'로 시작해서 an.", "a와 an 고르기"),
  mc("basic", "빈칸에 알맞은 말은?  ______ book", ["a", "an"], 0, "book은 자음 소리로 시작해서 a.", "a와 an 고르기"),
  classify("basic", "a와 an 중 알맞은 것을 골라 봐.", ["apple", "dog", "umbrella", "cat", "orange"],
     {"apple": "an", "dog": "a", "umbrella": "an", "cat": "a", "orange": "an"}, ["a", "an"],
     "apple·umbrella·orange는 모음 소리 → an, dog·cat은 자음 소리 → a.", "첫소리로 고르기"),
  mc("apply", "알맞은 것은?  (a / an) hour", ["a", "an"], 1, "hour는 h가 소리 안 나서 모음 소리 '아워'로 시작 → an.", "소리로 판단(hour)"),
  mc("apply", "알맞은 것은?  (a / an) university", ["a", "an"], 0, "university는 첫소리가 '유'(자음 소리) → a.", "소리로 판단(university)"),
  mc("apply", "바른 표현을 **모두** 골라 봐.", ["an orange", "a apples", "a uniform", "an information"], [0, 2],
     "an orange ○, a uniform ○(첫소리 '유'). a apples는 복수, an information은 셀 수 없는 명사라 ✕.", "a/an을 쓸 수 없는 경우"),
  short("think", "틀린 표현을 바르게 고쳐 써 봐.  an school → ______", ["a school"], "school은 자음 소리 '스'로 시작 → a school.", "a/an 고치기"),
  short("think", "'**우산 하나**'를 영어로 써 봐.", ["an umbrella", "one umbrella"], "umbrella는 모음 소리로 시작 → an umbrella.", "a/an 쓰기"),
  mc("think", "a와 an을 고르는 **기준**으로 알맞은 것은?", ["단어의 첫 글자가 모음 글자인지", "단어의 실제 첫소리가 모음 소리인지", "단어가 길면 an", "단어가 사람이면 a"], 1,
     "철자가 아니라 실제로 나는 첫소리로 골라. 그래서 an hour, a university.", "a/an 기준 설명"),
 ],
 writing=[
  wr("hour", "명사", "시간, 한 시간", "an hour, two hours", "'an hour'를 넣어 문장을 써 봐. hour 앞에 왜 an인지 생각하며! (4단어 이상)",
     "I ___ for an hour. 무엇을 한 시간 동안 했는지 써 봐.", "I read a book for an hour.", "10. 관사 an: 첫소리가 모음(hour)"),
  wr("umbrella", "명사", "우산", "an umbrella, a yellow umbrella", "'umbrella'를 넣어 문장을 써 봐. a와 an 중 맞는 걸 골라! (4단어 이상)",
     "우산을 가지고 있거나 필요하다고 말해 봐. 앞에 형용사를 넣으면 a/an이 바뀔 수 있어(a yellow umbrella).", "I need an umbrella today.", "10. 관사 a/an: 첫소리로 고르기"),
 ],
))

# ---------------------------------------------------------------- SQL
# ---------------------------------------------------------------- SQL
def q(s): return "'" + str(s).replace("'", "''") + "'"
def j(o): return q(json.dumps(o, ensure_ascii=False)) + "::jsonb"

def build_sql():
    out = ["-- 영어 문법 5~10번(2부 명사와 관사) 콘텐츠 초안 (content/grammar_w3_4.py로 생성). 지향 승인 전 draft"]

    for L in LESSONS:
        n = L["n"]
        code = f"EG-{n:02d}"
        out.append(f"\n-- #{n} {L['title']}")
        out.append(f"insert into units(subject,seq,code,title,area,source,status) select 'grammar',{n},{q(code)},{q(f'{n}. ' + L['title'])},{q(L['part_title'])},'claude','draft' where not exists (select 1 from units where code={q(code)});")
        out.append(f"update grammar_lessons set objectives={j(L['objectives'])}, cartoon={j(L['cartoon'])}, cartoon_note={q(L['cartoon_note'])}, sections={j(L['sections'])}, source_ref={q(L['src'])}, unit_id=(select id from units where code={q(code)}), updated_at=now() where lesson_number={n};")
        assert len(L["questions"]) == 9, (n, len(L["questions"]))
        lv = [x["level"] for x in L["questions"]]
        assert lv.count("basic") == 3 and lv.count("apply") == 3 and lv.count("think") == 3, (n, lv)
        for i, x in enumerate(L["questions"], 1):
            data = {"lesson": n, "level": x["level"], "concept": x["concept"]}
            if x.get("text"): data["text"] = x["text"]
            if x.get("tiles"): data["tiles"] = x["tiles"]
            choices = x.get("choices")
            if x["qtype"] == "mc":
                if isinstance(x["answer"], list): data["multi"] = True
                ans = {"correct": x["answer"]}
                assert all(0 <= a < len(choices) for a in (x["answer"] if isinstance(x["answer"], list) else [x["answer"]]))
            elif x["qtype"] == "classify":
                data["categories"] = x["cats"]
                ans = {"map": x["map"]}
                assert set(x["map"]) == set(choices) and set(x["map"].values()) <= set(x["cats"])
            else:
                ans = {"accept": x["accept"]}
                if x.get("tiles"):
                    import re
                    norm = lambda s: re.sub(r"[\s.,!?']", "", s).lower()
                    assert norm(" ".join(x["tiles"])) and sorted(norm(w) for w in x["tiles"]) and all(norm(w) in norm(x["accept"][0]) for w in x["tiles"]), (n, i)
            stage = {"basic": "concept_check", "apply": "basic", "think": "applied"}[x["level"]]
            out.append(
                f"with qq as (insert into questions(subject,unit_id,stage,qtype,skill,prompt,choices,data,origin,review_status,seq,difficulty) "
                f"select 'grammar',(select id from units where code={q(code)}),{q(stage)},{q(x['qtype'])},{q(x['concept'])},{q(x['prompt'])},{j(choices) if choices else 'null'},{j(data)},'claude','draft',{i},{ {'basic':2,'apply':3,'think':4}[x['level']] } "
                f"where not exists (select 1 from questions where unit_id=(select id from units where code={q(code)}) and seq={i}) returning id) "
                f"insert into question_keys(question_id,answer,explanation,auto_gradable) select id,{j(ans)},{q(x['expl'])},true from qq;")
        assert len(L["writing"]) == 2
        for k, w in enumerate(L["writing"], 1):
            seq = 100 + k
            data = {"lesson": n, "word": w["word"], "pos": w["pos"], "meaning": w["meaning"], "use": w["use"], "hint": w["hint"], "grammar": w["grammar"]}
            rubric = f"채점 기준: ① '{w['word']}'를 뜻에 맞게 썼는지 ② 오늘 문법({w['grammar']})을 썼는지 ③ 주어와 동사가 있는 완전한 문장인지 ④ 철자·대문자·문장부호. 예시와 달라도 뜻과 문법이 맞으면 정답."
            out.append(
                f"with qq as (insert into questions(subject,unit_id,stage,qtype,skill,prompt,data,origin,review_status,seq,difficulty) "
                f"select 'writing',(select id from units where code={q(code)}),'basic','sentence','영작',{q(w['task'])},{j(data)},'claude','draft',{seq},3 "
                f"where not exists (select 1 from questions where unit_id=(select id from units where code={q(code)}) and seq={seq}) returning id) "
                f"insert into question_keys(question_id,answer,explanation,rubric,auto_gradable) select id,{j({'accept': ['(예시) ' + w['example']]})},{q(rubric)},{q(rubric)},false from qq;")
        out.append(f"update progress_plans set unit_ids = array_append(unit_ids,(select id from units where code={q(code)})) where subject='grammar' and not ((select id from units where code={q(code)}) = any(unit_ids));")

    open("supabase/migrations/20261218000041_grammar_5_10.sql", "w").write("\n".join(out) + "\n")
    print("ok", len(LESSONS), "lessons")


if __name__ == "__main__":
    build_sql()
