# 영어 문법 1~4번(1부 영어 문장의 기초) 학습 콘텐츠 초안: 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_1부_영어_문장의_기초_세부파트별_문제추가.docx (지향 제공)
# 만화(12/11 교체): D:\study\영어\학습만화 N_1.png(도입)·N_2.png(핵심) → public/grammar/NN_1.webp·NN_2.webp
# 실행: python3 content/grammar_w1_2.py → supabase/migrations/20261211000032_grammar_1_4.sql
# 그 뒤 주제는 2주치(4개)씩 이 파일 형식으로 이어서 만든다(grammar_w3_4.py …).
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

# ---------------------------------------------------------------- 1
LESSONS.append(dict(
 n=1, part=1, part_title="영어 문장의 기초", title="단어와 문장의 구성", src=f"{SRC1} · 1. 단어와 문장의 구성(1-1~1-4), 세부 확인 문제 1-1",
 objectives=["단어·구·문장이 어떻게 다른지 말할 수 있어", "완전한 문장에는 주어와 동사가 있다는 걸 알아", "문장을 대문자로 시작하고 문장부호로 끝낼 수 있어"],
 cartoon=[{"src": "/grammar/01_1.webp", "caption": "도입 만화"}, {"src": "/grammar/01_2.webp", "caption": "핵심 만화"}],
 cartoon_note="단어(book) → 구(a big book) → 문장(I read a book.)! 단어나 구는 뜻은 있지만 **누가 무엇을 하는지**까지 말해야 완전한 문장이 돼.\nI read a book.에서 **I는 주어**, **read는 동사**, **a book은 목적어**야. 목적어 없이 Birds fly.처럼 주어 + 동사만으로도 문장이 될 수 있어.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("영어 문장은 단어를 아무렇게나 모아 놓은 게 아니야. 단어가 **어떤 순서로**, **어떤 역할로** 놓였는지에 따라 뜻이 달라져."),
   ex("The dog follows the boy.", "그 개가 그 소년을 따라간다."),
   ex("The boy follows the dog.", "그 소년이 그 개를 따라간다.", "단어는 거의 같은데 자리만 바뀌었어. 그런데 누가 따라가는지가 완전히 달라졌지?"),
   card("그래서 오늘은", "단어 → 구 → 문장이 어떻게 다른지 알아보고, 문장을 만들 때 꼭 필요한 **주어**와 **동사**를 찾는 연습을 시작할 거야.", "indigo"),
   card("문장을 볼 때 던지는 두 가지 질문", "① **누가** 또는 **무엇이?** (주어)\n② 그 주어가 **무엇을 하거나 어떤 상태야?** (동사)", "amber"),
  ]),
  sec("core", "핵심 개념: 단어 · 구 · 문장", [
   t("**단어(word)**는 뜻을 가진 말의 가장 작은 단위야. cat(고양이), happy(행복한), like(좋아하다) 모두 단어야."),
   table(["단어", "뜻", "문장에서 하는 일"], [["I", "나는", "주어가 될 수 있어"], ["like", "좋아하다", "주어의 행동·마음을 나타내는 동사"], ["music", "음악", "좋아하는 대상(목적어)"], ["happy", "행복한", "상태나 특징을 설명하는 말"]], title="단어마다 하는 일이 있어"),
   t("단어가 두 개 이상 모여 하나의 뜻 덩어리가 되면 **구(phrase)**야. 하지만 구는 아직 문장이 아니야."),
   table(["종류", "설명", "예", "문장일까?"], [["단어", "하나의 뜻을 가진 말", "book", "아니"], ["구", "단어가 모였지만 완전하지 않은 말", "a big book", "아니"], ["문장", "주어와 동사가 있어 뜻이 완전한 말", "I read a book.", "맞아"]]),
   card("왜 a big book은 문장이 아닐까?", "\"a big book\"은 **무엇**인지는 알려 주지만, 그 책이 **어떻게 됐는지**, **누가 무엇을 하는지**는 말하지 않아.\n\"I read a book.\"은 누가(I) 무엇을 하는지(read), 무엇을(a book)까지 알려 주니까 완전한 문장이야.", "sky"),
   rule("문장 = 주어 + 동사가 있어서 뜻이 완전한 말"),
  ]),
  sec("structure", "문장 구조와 쓰는 규칙", [
   pat([("I", "S"), ("read", "V"), ("a book.", "O")], ko="나는 책을 읽는다.", title="문장을 이루는 대표 요소"),
   table(["요소", "물어보는 질문", "예"], [["주어 (S)", "누가? 무엇이?", "I read a book. → I"], ["동사 (V)", "어떻다? 무엇을 하다?", "I read a book. → read"], ["목적어 (O)", "무엇을? 누구를?", "I read a book. → a book"], ["보어 (C)", "주어가 무엇인지, 어떤 상태인지", "She is kind. → kind"]]),
   fold("보어가 뭐야? (펼쳐 보기)", [t("보어는 주어가 **어떤 상태인지** 채워 주는 말이야. She is kind.에서 kind(친절한)가 She의 상태를 설명해. 보어는 뒤에서 더 자세히 배우니까 지금은 이런 게 있다는 것만 알면 돼."), pat([("She", "S"), ("is", "V"), ("kind.", "C")], ko="그녀는 친절하다.")]),
   card("지금은 주어와 동사부터!", "처음부터 모든 요소를 외울 필요는 없어. 오늘은 **주어와 동사**를 먼저 찾는 연습에 집중하자.", "emerald"),
   pts(["문장의 **첫 글자는 대문자**로 써.", "보통 문장 끝에는 **마침표(.)**를 찍어.", "묻는 문장 끝에는 **물음표(?)**를 써.", "강한 느낌을 나타내는 문장 끝에는 **느낌표(!)**를 쓸 수 있어.", "**I(나)**는 문장 어디에 있든 항상 대문자야."], title="문장을 쓸 때 지킬 약속"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("My sister likes cats.", "내 여동생은 고양이를 좋아한다.", "첫 글자 M은 대문자, 끝은 마침표. 누가? My sister / 무엇을 해? likes", parts=[("My sister", "S"), ("likes", "V"), ("cats.", "O")]),
   ex("Birds sing.", "새들이 노래한다.", "두 단어뿐이지만 주어(Birds)와 동사(sing)가 있어서 완전한 문장이야.", parts=[("Birds", "S"), ("sing.", "V")]),
   ex("Do you like cats?", "너는 고양이를 좋아하니?", "묻는 문장이라서 끝에 물음표를 썼어.", level="apply"),
   ex("My friend and I play soccer after school.", "내 친구와 나는 방과 후에 축구를 한다.", "I는 문장 가운데 있어도 대문자! 주어는 My friend and I 덩어리 전체야.", level="apply", parts=[("My friend and I", "S"), ("play", "V"), ("soccer", "O"), ("after school.", "M")]),
  ]),
  sec("compare", "헷갈리는 것 · 자주 하는 실수", [
   cmp("a funny monkey.", "The monkey is funny.", "a funny monkey는 구라서 마침표를 찍어도 문장이 아니야. 주어(The monkey)와 동사(is)가 있어야 해."),
   cmp("my name is tom.", "My name is Tom.", "문장 첫 글자와 사람 이름(Tom)은 대문자로 써."),
   cmp("My friend and i like dogs.", "My friend and I like dogs.", "I는 어디에 있든 항상 대문자야."),
   cmp("The little boy.", "The little boy runs.", "누구인지만 말하고 무엇을 하는지(동사)가 없으면 문장이 완성되지 않아."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["단어는 뜻을 가진 가장 작은 말이야.", "구는 단어가 모인 뜻 덩어리지만 아직 문장이 아니야.", "문장은 **주어 + 동사**가 있어서 뜻이 완전한 말이야.", "문장은 대문자로 시작하고 . ? ! 로 끝내."]),
   motto("단어 → 구 → 문장! 문장에는 주어와 동사가 꼭 있어."),
  ]),
 ],
 questions=[
  mc("basic", "다음 중 **단어(word)** 하나인 것은?", ["in the room", "beautiful", "a small dog", "The dog runs."], 1,
     "beautiful은 '아름다운'이라는 뜻을 가진 단어 하나야. in the room, a small dog는 단어가 모인 구이고, The dog runs.는 문장이야.", "단어·구·문장 구분"),
  mc("basic", "다음 중 **완전한 문장**은?", ["a red apple", "under the table", "My brother laughs.", "very tall"], 2,
     "My brother laughs.에는 주어(My brother)와 동사(laughs)가 있어서 뜻이 완전해. 나머지는 모두 구야.", "완전한 문장 = 주어 + 동사"),
  classify("basic", "각 표현을 **단어 / 구 / 문장**으로 나누어 봐.", ["pencil", "a blue bag", "Birds sing.", "in the garden"],
     {"pencil": "단어", "a blue bag": "구", "Birds sing.": "문장", "in the garden": "구"}, ["단어", "구", "문장"],
     "pencil은 단어, a blue bag과 in the garden은 단어가 모인 구, Birds sing.은 주어와 동사가 있는 문장이야.", "단어·구·문장 구분"),
  short("apply", "낱말 조각을 순서대로 눌러 **'미나는 음악을 좋아한다.'**를 완성해 봐.", ["Mina likes music"],
     "누가(Mina) → 무엇을 해(likes) → 무엇을(music) 순서야. Mina likes music.", "영어 어순(주어+동사+목적어)", tiles=["music", "Mina", "likes"]),
  mc("apply", "대문자와 문장부호를 **바르게** 쓴 문장은?", ["my name is Tom.", "My name is tom.", "My name is Tom.", "My name is Tom"], 2,
     "문장 첫 글자 M과 이름 Tom은 대문자로 쓰고, 끝에는 마침표를 찍어야 해. 4번은 마침표가 없어.", "대문자·문장부호"),
  mc("apply", "\"a funny monkey\"가 **문장이 아닌 이유**로 가장 알맞은 것은?", ["단어가 하나도 없어서", "누가 무엇을 하는지, 어떤 상태인지 완전하게 말하지 않아서", "영어 단어가 아니어서", "문장부호가 있어서"], 1,
     "a funny monkey(웃긴 원숭이)는 뜻 덩어리(구)일 뿐, 원숭이가 무엇을 하는지·어떤지 말하는 동사가 없어.", "구와 문장의 차이"),
  mc("think", "다음 중 **바르게 쓴 문장**은?", ["My friend and i play soccer.", "My friend and I play soccer.", "my friend and I play soccer.", "My friend and I play soccer"], 1,
     "I는 문장 가운데 있어도 항상 대문자, 문장 첫 글자도 대문자, 끝에는 마침표. 세 가지를 다 지킨 건 2번뿐이야.", "대문자·문장부호"),
  short("think", "낱말 조각을 순서대로 눌러 **'우리 선생님은 친절하다.'**를 완성해 봐.", ["My teacher is kind"],
     "누가(My teacher) → 어떤 상태야(is kind) 순서야. is가 '~이다'라는 동사 역할을 해.", "완전한 문장 = 주어 + 동사", tiles=["kind", "is", "My teacher"]),
  mc("think", "빈칸에 넣으면 **완전한 문장**이 되는 것은?  \"The little boy ______.\"", ["very happy", "runs", "a ball", "in the park"], 1,
     "The little boy는 주어야. 문장이 되려면 무엇을 하는지 알려 주는 동사가 필요해. runs(달린다)를 넣으면 The little boy runs.로 완전한 문장이 돼. very happy는 앞에 is가 있어야 해.", "완전한 문장 = 주어 + 동사"),
 ],
 writing=[
  wr("important", "형용사", "중요한", "an important test, ~ is important", "'important'를 넣어서 **주어와 동사가 있는 완전한 문장**을 써 봐. 대문자로 시작하고 마침표로 끝내기! (5단어 이상)",
     "먼저 '누가/무엇이(주어)'와 '어떻다(동사)'를 정하고 important를 붙여 봐.", "Sleep is important for children.", "1. 단어와 문장의 구성: 완전한 문장(주어+동사), 대문자·마침표"),
  wr("practice", "동사", "연습하다", "practice the piano, practice every day", "'practice'를 동사로 써서 **누가 무엇을 연습하는지** 완전한 문장을 써 봐. (5단어 이상)",
     "주어가 he, she, 내 동생처럼 한 사람이면 practices처럼 -s를 붙여.", "My brother practices the piano every day.", "1. 단어와 문장의 구성: 완전한 문장(주어+동사), 대문자·마침표"),
 ],
))

# ---------------------------------------------------------------- 2
LESSONS.append(dict(
 n=2, part=1, part_title="영어 문장의 기초", title="영어 문장의 기본 어순", src=f"{SRC1} · 2. 영어 문장의 기본 어순(2-1~2-6), 세부 확인 문제 1-2",
 objectives=["영어 문장의 기본 순서(주어 + 동사 + 목적어)를 알아", "목적어가 필요 없는 문장(주어 + 동사)도 있다는 걸 알아", "우리말을 영어 순서로 바꿔 말할 수 있어"],
 cartoon=[{"src": "/grammar/02_1.webp", "caption": "도입 만화"}, {"src": "/grammar/02_2.webp", "caption": "핵심 만화"}],
 cartoon_note="The dog follows the boy.와 The boy follows the dog.는 단어는 같은데 뜻이 완전히 달라. 영어는 **순서**가 뜻을 정해!\n기본 순서는 **주어(S) + 동사(V) (+ 목적어(O))**. I like apples. / She reads books. / They have a dog. 그리고 I run.이나 The baby sleeps.처럼 목적어가 없는 문장도 있어.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("**어순**은 문장 안에서 단어가 놓이는 **순서**야."),
   card("우리말은 조사가 역할을 알려 줘", "\"나는 사과를 좋아한다\"를 \"사과를 나는 좋아한다\"로 바꿔도 뜻이 통하지? '는', '를' 같은 조사가 누가 주어이고 무엇이 목적어인지 알려 주기 때문이야.", "sky"),
   card("영어는 자리가 역할을 알려 줘", "영어에는 조사가 없어. 그래서 **어느 자리에 있느냐**가 주어인지 목적어인지를 정해. 순서를 지키지 않으면 뜻이 바뀌거나 틀린 문장이 돼.", "amber"),
   table(["우리말", "영어"], [["나는 사과를 좋아한다.", "I like apples."], ["나는(I) 사과를(apples) 좋아한다(like).", "I(주어) + like(동사) + apples(목적어)"]]),
  ]),
  sec("core", "핵심 개념: 주어 + 동사 (+ 목적어)", [
   t("영어 문장의 중심에는 **주어(누가/무엇이)**와 **동사(무엇을 한다/어떻다)**가 있어. 동사에 따라 뒤에 **목적어**가 필요하기도 하고, 필요 없기도 해."),
   table(["구조", "뜻", "예문"], [["S + V", "주어 + 동사", "Birds fly. (새들은 난다.)"], ["S + V + O", "주어 + 동사 + 목적어", "I like apples. (나는 사과를 좋아한다.)"]]),
   card("목적어가 뭐야?", "목적어는 동사의 행동이 **향하는 대상**이야. '무엇을?', '누구를?'에 대한 답이 목적어야.", "indigo"),
   rule("영어는 주어 다음에 바로 동사! 목적어는 동사 뒤에 와."),
  ]),
  sec("structure", "문장 구조 살펴보기", [
   pat([("I", "S"), ("like", "V"), ("apples.", "O")], ko="나는 사과를 좋아한다.", title="S + V + O", note="누가(I) + 무엇을 해(like) + 무엇을(apples)"),
   pat([("She", "S"), ("reads", "V"), ("books.", "O")], ko="그녀는 책을 읽는다."),
   pat([("The baby", "S"), ("sleeps.", "V")], ko="아기가 잔다.", title="S + V (목적어 없음)", note="sleeps만으로 뜻이 충분해서 목적어가 필요 없어."),
   card("무조건 세 덩어리로 나누지 마!", "모든 문장이 S+V+O는 아니야. 동사가 무엇인지 보고, 그 동사에 '무엇을?'이 필요한지 생각해 봐.", "rose"),
   pts(["맨 앞에서 **주어**(누가/무엇이)를 찾아.", "주어 뒤에서 **동사**를 찾아.", "동사 뒤에 **목적어**(무엇을/누구를)가 있는지 봐.", "나머지는 장소·시간·방법 같은 **덧붙인 정보**인지 살펴봐."], title="문장을 읽는 순서"),
   pat([("The children", "S"), ("play", "V"), ("soccer", "O"), ("in the park.", "M")], ko="아이들은 공원에서 축구를 한다.", note="in the park는 장소를 더해 주는 꾸밈말이야."),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("They have a dog.", "그들은 개 한 마리를 키운다.", "They=주어, have=동사, a dog=목적어", parts=[("They", "S"), ("have", "V"), ("a dog.", "O")]),
   ex("I run.", "나는 달린다.", "run 뒤에 목적어가 없어도 완전한 문장이야.", parts=[("I", "S"), ("run.", "V")]),
   ex("He plays soccer.", "그는 축구를 한다.", "우리말은 '축구를 한다'지만 영어는 동사 plays가 먼저, 목적어 soccer가 뒤에 와."),
   ex("Dad made a cake for us.", "아빠가 우리를 위해 케이크를 만들었다.", "주어(Dad) + 동사(made) + 목적어(a cake) 다음에 덧붙인 정보(for us)가 와.", level="apply", parts=[("Dad", "S"), ("made", "V"), ("a cake", "O"), ("for us.", "M")]),
  ]),
  sec("compare", "헷갈리는 것 · 자주 하는 실수", [
   cmp("I apples like.", "I like apples.", "우리말 순서(나는 사과를 좋아한다)대로 쓰면 안 돼. 주어 다음에 바로 동사!"),
   cmp("The boy a ball kicks.", "The boy kicks a ball.", "목적어(a ball)는 동사(kicks) 뒤에 와."),
   card("자리가 바뀌면 뜻이 바뀐다", "The dog follows the boy. → 개가 소년을 따라감\nThe boy follows the dog. → 소년이 개를 따라감\n같은 단어라도 주어 자리에 있는 쪽이 행동을 하는 거야.", "amber"),
  ]),
  sec("summary", "핵심 정리", [
   pts(["영어는 **자리(순서)**가 역할을 정해.", "기본 순서는 **주어 + 동사 (+ 목적어)**.", "목적어는 '무엇을/누구를'에 답하고 동사 뒤에 와.", "목적어가 필요 없는 S+V 문장도 있어(Birds fly.)."]),
   motto("누가 → 한다 → 무엇을! 영어는 순서가 생명!"),
  ]),
 ],
 questions=[
  mc("basic", "영어의 대표적인 **기본 어순**은?", ["동사 + 주어 + 목적어", "주어 + 동사 + 목적어", "목적어 + 동사 + 주어", "주어 + 목적어 + 동사"], 1,
     "영어는 주어 다음에 바로 동사가 오고, 목적어가 있으면 그 뒤에 와(S+V+O). 4번은 우리말 순서야.", "영어 어순(주어+동사+목적어)"),
  short("basic", "낱말 조각을 순서대로 눌러 **'지나는 축구를 한다.'**를 완성해 봐.", ["Jina plays soccer"],
     "누가(Jina) → 무엇을 해(plays) → 무엇을(soccer). 우리말과 달리 동사가 목적어보다 먼저 와.", "영어 어순(주어+동사+목적어)", tiles=["soccer", "plays", "Jina"]),
  mc("basic", "\"I drink water.\"에서 **목적어**는?", ["I", "drink", "water", "없음"], 2,
     "'무엇을 마셔?' → water. 동사 drink의 대상인 water가 목적어야.", "목적어 찾기"),
  mc("apply", "\"The baby sleeps.\"에서 **목적어**는?", ["The baby", "sleeps", "baby", "없음"], 3,
     "sleeps(잔다)는 '무엇을?'이 필요 없는 동사야. 이 문장은 주어+동사(S+V)만으로 완전해서 목적어가 없어.", "목적어가 없는 문장(S+V)"),
  mc("apply", "어순이 **바른** 문장은?", ["She apples likes.", "She likes apples.", "Likes she apples.", "Apples she likes."], 1,
     "주어(She) → 동사(likes) → 목적어(apples) 순서인 2번이 맞아.", "영어 어순(주어+동사+목적어)"),
  mc("apply", "우리말에 맞게 빈칸에 알맞은 말은?  나는 책을 읽는다. → I ______ a book.", ["read", "book", "a", "reading"], 0,
     "주어 I 다음 자리는 동사 자리야. '읽는다'는 동사 read. 목적어 a book은 이미 뒤에 있어.", "동사 자리"),
  mc("think", "\"The dog follows the boy.\"의 뜻으로 알맞은 것은?", ["그 개가 그 소년을 따라간다.", "그 소년이 그 개를 따라간다.", "그 개와 소년이 함께 간다.", "그 소년은 개를 좋아한다."], 0,
     "맨 앞 주어 자리에 The dog가 있으니 따라가는 쪽은 개야. 영어는 자리가 역할을 정해.", "자리가 바뀌면 뜻이 바뀜"),
  short("think", "낱말 조각을 순서대로 눌러 **'아이들은 공원에서 축구를 한다.'**를 완성해 봐.", ["The children play soccer in the park"],
     "주어(The children) → 동사(play) → 목적어(soccer) → 장소 정보(in the park). 덧붙인 정보는 보통 맨 뒤에 와.", "덧붙인 정보의 자리", tiles=["in the park", "soccer", "The children", "play"]),
  classify("think", "\"We watch movies.\"의 각 부분이 무엇인지 골라 봐.", ["We", "watch", "movies"],
     {"We": "주어", "watch": "동사", "movies": "목적어"}, ["주어", "동사", "목적어"],
     "누가? We(주어) / 무엇을 해? watch(동사) / 무엇을? movies(목적어).", "문장 성분 찾기"),
 ],
 writing=[
  wr("borrow", "동사", "빌리다", "borrow a book, borrow ~ from 사람/장소", "'borrow'를 써서 **누가 무엇을 빌리는지** 주어 + 동사 + 목적어 순서로 문장을 써 봐. (5단어 이상)",
     "목적어(무엇을?)가 borrow 바로 뒤에 와야 해. 어디서 빌리는지도 덧붙여 봐.", "I borrow books from the library.", "2. 영어 문장의 기본 어순: 주어 + 동사 + 목적어"),
  wr("collect", "동사", "모으다, 수집하다", "collect stickers, collect coins", "'collect'를 써서 **I가 아닌 다른 주어**가 무엇을 모으는지 주어 + 동사 + 목적어 문장을 써 봐. (4단어 이상)",
     "주어가 한 사람(he, she, my cousin)이면 collects처럼 -s를 붙여.", "My cousin collects stickers.", "2. 영어 문장의 기본 어순: 주어 + 동사 + 목적어"),
 ],
))

# ---------------------------------------------------------------- 3
LESSONS.append(dict(
 n=3, part=1, part_title="영어 문장의 기초", title="주어와 동사 이해하기", src=f"{SRC1} · 3. 주어와 동사 이해하기(3-1~3-5), 세부 확인 문제 1-3",
 objectives=["문장에서 주어(누가/무엇이)를 찾을 수 있어", "동사가 행동뿐 아니라 상태도 나타낸다는 걸 알아", "주어가 여러 단어 덩어리일 수도 있다는 걸 알아"],
 cartoon=[{"src": "/grammar/03_1.webp", "caption": "도입 만화"}, {"src": "/grammar/03_2.webp", "caption": "핵심 만화"}],
 cartoon_note="주어는 **누가**, 동사는 **무엇을 해 / 어때**! The thief runs away.에서 **The thief 전체가 주어**, **runs가 동사**야. away는 '멀리'라는 뜻을 더해 주는 말이야.\nThe cat sleeps.도 The cat이 주어, sleeps가 동사. 💡 He is happy.의 **is**처럼 행동이 아니라 **상태**를 나타내는 동사도 있어.",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("영어 문장의 중심은 **주어**와 **동사**야. 문장을 읽거나 만들 때 이 둘을 가장 먼저 찾는 습관이 중요해."),
   card("왜 둘 다 있어야 해?", "주어만 있으면 무엇을 하는지 몰라. 동사만 있으면 누가 하는지 몰라. 둘이 만나야 문장이 완성돼.\n(명령문처럼 주어를 빼는 특별한 경우는 다음 시간에 배울 거야.)", "sky"),
  ]),
  sec("core", "핵심 개념: 주어와 동사", [
   card("주어 (Subject)", "동작을 하거나 어떤 상태에 있는 **사람·동물·사물**이야. \"**누가?**\" 또는 \"**무엇이?**\"라고 물으면 찾을 수 있어.", "sky"),
   ex("Tom runs fast.", "Tom은 빨리 달린다.", "누가 달려? → Tom"),
   ex("The dog is cute.", "그 개는 귀엽다.", "무엇이 귀여워? → The dog"),
   card("주어는 덩어리일 수 있어", "\"The little girl\" 전체가 주어야. 그중 중심이 되는 말은 girl이지만, 주어를 물으면 **The little girl**까지 다 말해야 해.", "amber"),
   card("동사 (Verb)", "주어의 **행동**이나 **상태**를 나타내는 말이야. \"**무엇을 해?**\" 또는 \"**어떤 상태야?**\"라고 물어봐.", "rose"),
   table(["동사 종류", "설명", "예문"], [["행동을 나타내는 동사", "걷다, 읽다, 먹다, 달리다", "She reads. (그녀는 읽는다.)"], ["상태를 나타내는 동사", "~이다, 좋아하다, 알다, 가지다", "He is kind. (그는 친절하다.)"]]),
   rule("동사는 눈에 보이는 행동만이 아니야! am·are·is, like, know, have도 동사야."),
  ]),
  sec("structure", "주어와 동사 찾기", [
   table(["문장", "주어(S)", "동사(V)"], [["Birds sing.", "Birds", "sing"], ["My mother cooks dinner.", "My mother", "cooks"], ["The sky is blue.", "The sky", "is"], ["We are students.", "We", "are"], ["The children play outside.", "The children", "play"]]),
   table(["표현", "완전한 문장일까?", "이유"], [["The little boy", "아니", "누구인지만 있고 무엇을 하는지 없어"], ["runs very fast", "아니", "누가 달리는지(주어)가 없어"], ["The little boy runs.", "맞아", "주어와 동사가 다 있어"]], title="주어와 동사는 짝꿍"),
   fold("주어에 따라 동사 모양이 바뀌기도 해 (펼쳐 보기)", [
    t("주어가 he, she, it처럼 **한 명/하나**이면, 지금 일어나는 일을 말할 때 일반동사에 **-s**나 **-es**가 붙어. 자세한 규칙은 일반동사 단원에서 배울 거야."),
    pat([("I", "S"), ("like", "V"), ("apples.", "O")], ko="나는 사과를 좋아한다."),
    pat([("She", "S"), ("likes", "V"), ("apples.", "O")], ko="그녀는 사과를 좋아한다.", note="주어가 She라서 like → likes"),
   ]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("My friends study English.", "내 친구들은 영어를 공부한다.", "누가 공부해? My friends 덩어리 전체가 주어야.", parts=[("My friends", "S"), ("study", "V"), ("English.", "O")]),
   ex("I am tired.", "나는 피곤하다.", "am은 행동이 아니라 I의 **상태**를 나타내는 동사야.", parts=[("I", "S"), ("am", "V"), ("tired.", "C")]),
   ex("She likes music.", "그녀는 음악을 좋아한다.", "likes는 좋아하는 **마음(상태)**을 나타내는 동사야."),
   ex("The old tree in our school is very tall.", "우리 학교에 있는 그 오래된 나무는 아주 크다.", "주어가 길어도 '무엇이 커?' 하고 물으면 The old tree in our school 덩어리 전체가 나와. 동사는 is!", level="apply", parts=[("The old tree in our school", "S"), ("is", "V"), ("very tall.", "C")]),
  ]),
  sec("compare", "헷갈리는 것 · 자주 하는 실수", [
   cmp("You happy.", "You are happy.", "'행복하다'라는 상태를 말할 때도 동사(are)가 꼭 필요해."),
   cmp("The young boy.", "The young boy plays tennis.", "주어만 있고 동사가 없으면 문장이 아니야."),
   card("주어를 한 단어만 고르면 안 돼", "\"The young boy plays tennis.\"의 주어는 boy만이 아니라 **The young boy** 전체야.", "amber"),
  ]),
  sec("summary", "핵심 정리", [
   pts(["주어는 \"누가/무엇이?\"의 답이야.", "동사는 \"무엇을 해/어떤 상태야?\"의 답이야.", "주어는 여러 단어 덩어리일 수 있어.", "is, am, are, like, know도 상태를 나타내는 동사야."]),
   motto("문장을 보면 먼저 주어와 동사부터 찾자!"),
  ]),
 ],
 questions=[
  mc("basic", "\"The little girl smiles.\"에서 **주어**는?", ["The", "little", "The little girl", "smiles"], 2,
     "누가 웃어? → The little girl. 주어는 한 단어만이 아니라 덩어리 전체야.", "주어는 덩어리일 수 있음"),
  mc("basic", "\"They know the answer.\"에서 **동사**는?", ["They", "know", "the", "answer"], 1,
     "know(알다)는 눈에 보이는 행동은 아니지만 '아는 상태'를 나타내는 동사야.", "동사 찾기"),
  classify("basic", "동사가 **행동**을 나타내는지, **상태·생각·마음**을 나타내는지 나누어 봐.", ["I jump high.", "He knows my name.", "We are hungry.", "They play outside."],
     {"I jump high.": "행동", "He knows my name.": "상태·생각·마음", "We are hungry.": "상태·생각·마음", "They play outside.": "행동"}, ["행동", "상태·생각·마음"],
     "jump(뛰다), play(놀다)는 행동이고, know(알다), are(~이다)는 상태나 생각을 나타내.", "행동 동사와 상태 동사"),
  mc("apply", "다음 중 **옳은** 설명은?", ["주어는 항상 한 단어다.", "동사는 행동만 나타낸다.", "The young boy 전체가 하나의 주어가 될 수 있다.", "is는 동사가 아니다."], 2,
     "주어는 여러 단어 덩어리일 수 있고, 동사는 상태도 나타내며, is도 동사야. 그래서 3번만 맞아.", "주어와 동사의 성질"),
  short("apply", "\"My sister likes music.\"에서 **동사**를 그대로 써 봐.", ["likes"],
     "누가? My sister / 무엇을 해? likes(좋아한다). 좋아하는 마음을 나타내는 동사야.", "동사 찾기"),
  mc("apply", "\"A bird sits on the branch.\"에서 주어와 동사를 **바르게 짝지은** 것은?", ["bird – branch", "A bird – sits", "sits – on", "A – bird"], 1,
     "누가 앉아 있어? A bird(주어) / 무엇을 해? sits(동사). on the branch는 장소 정보야.", "주어와 동사 찾기"),
  mc("think", "빈칸에 알맞은 말은?  She ______ apples. (그녀는 사과를 좋아한다.)", ["like", "likes"], 1,
     "주어가 She(한 사람)이고 지금의 일을 말하니까 like에 -s가 붙어 likes가 돼. (I like apples.와 비교해 봐.)", "주어에 따라 동사 모양이 바뀜"),
  short("think", "낱말 조각을 순서대로 눌러 **'우리 선생님은 친절하다.'**를 완성해 봐. (주어와 동사가 모두 들어가야 해)", ["Our teacher is kind"],
     "주어 Our teacher + 동사 is + 상태 kind. '친절하다'는 상태라서 is가 꼭 필요해.", "상태를 나타내는 동사 is", tiles=["kind", "Our teacher", "is"]),
  mc("think", "다음 중 **완전한 문장**인 것은?", ["The old tree", "is very tall", "The old tree is very tall.", "very tall tree"], 2,
     "주어(The old tree)와 동사(is)가 모두 있는 3번만 완전한 문장이야. 2번은 주어가, 1·4번은 동사가 없어.", "완전한 문장 = 주어 + 동사"),
 ],
 writing=[
  wr("different", "형용사", "다른, 서로 다른", "be different, different from ~", "'different'를 넣어서 **상태를 나타내는 동사(am / are / is)**가 들어간 문장을 써 봐. 주어와 동사가 무엇인지 생각하면서! (5단어 이상)",
     "'무엇이 달라?'를 주어로 정하고, 주어에 맞는 are나 is를 넣어 봐.", "My shoes are different from yours.", "3. 주어와 동사: 상태를 나타내는 동사(be동사)"),
  wr("arrive", "동사", "도착하다", "arrive at ~, arrive early", "'arrive'를 동사로 써서 **목적어 없이도 완전한 문장**(주어 + 동사 + 시간이나 장소)을 써 봐. (4단어 이상)",
     "arrive는 '무엇을?'이 필요 없는 동사야. 언제나 어디에 도착하는지 덧붙여 봐.", "The school bus arrives at eight.", "3. 주어와 동사: 행동을 나타내는 동사, 주어 + 동사"),
 ],
))

# ---------------------------------------------------------------- 4
LESSONS.append(dict(
 n=4, part=1, part_title="영어 문장의 기초", title="문장의 종류", src=f"{SRC1} · 4. 문장의 종류(4-1~4-7), 세부 확인 문제 1-4, 마무리 종합 연습",
 objectives=["평서문·의문문·부정문·명령문·감탄문이 무엇을 하려는 문장인지 알아", "문장 끝의 . ? ! 를 알맞게 쓸 수 있어", "간단한 문장을 다른 종류로 바꿔 볼 수 있어"],
 cartoon=[{"src": "/grammar/04_1.webp", "caption": "도입 만화"}, {"src": "/grammar/04_2.webp", "caption": "핵심 만화"}],
 cartoon_note="평서문은 **사실·생각**을, 의문문은 **질문**을, 부정문은 **아니라고**, 명령문은 **시키거나 부탁**을, 감탄문은 **놀람·기쁨**을 말해.\nI like cats. / Do you like cats? / I don't like cats. / Be quiet! / What a cute cat!\n\n🔎 **만화 바로잡기**: 의문문 Do you like cats?의 뜻은 '**너는** 고양이를 좋아하니?'야(만화에는 '나는'이라고 잘못 써 있어). 그리고 Wow!는 놀람을 나타내는 말이지만 그 자체로는 문장이 아니야. 감탄문은 **What a cute cat!**, **How cute!**처럼 What이나 How로 만들어. 오늘 개념에서 자세히 배워 보자!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("같은 내용이라도 **말하는 목적**에 따라 문장 모양과 끝에 쓰는 부호가 달라져."),
   table(["종류", "말하는 목적", "끝 부호"], [["평서문", "사실이나 생각을 말해", "."], ["의문문", "질문해", "?"], ["부정문", "아니라고 말해", "."], ["명령문", "시키거나 부탁·조언해", ". 또는 !"], ["감탄문", "놀람·기쁨 같은 강한 느낌", "!"]]),
   card("오늘 목표", "다섯 가지 문장의 **목적**을 구분하고, 기본 모양을 익히는 거야. 의문문·부정문의 자세한 규칙은 be동사·일반동사 단원에서 또 배워.", "indigo"),
  ]),
  sec("core", "핵심 개념: 다섯 가지 문장", [
   card("① 평서문", "사실·생각·상태를 평범하게 말하는 문장. 주어 + 동사로 쓰고 마침표(.)로 끝나.\nI like books. / She is my sister.", "sky"),
   card("② 의문문", "상대에게 묻는 문장. 물음표(?)로 끝나.\n· be동사 문장: be동사를 주어 앞으로 → You are happy. → **Are you** happy?\n· 일반동사 문장: 앞에 Do/Does → You like music. → **Do you** like music?", "emerald"),
   card("③ 부정문", "그렇지 않다고 말하는 문장.\n· be동사 뒤에 not → I am **not** tired.\n· 일반동사 앞에 do not / does not → I **do not** like milk. He **does not** like milk.", "amber"),
   card("④ 명령문", "상대에게 하라고 말하는 문장(부탁·안내·조언도 돼). 듣는 사람 you를 빼고 **동사원형**으로 시작해.\nOpen the door. / Please sit down. / Be careful.\n하지 말라고 할 때는 **Don't + 동사원형** → Don't run.", "rose"),
   card("⑤ 감탄문", "놀람·기쁨·감동 같은 강한 느낌을 나타내고 느낌표(!)로 끝나.\nWow! It's amazing! / What a beautiful flower! / How beautiful the flower is!", "indigo"),
   rule("문장 종류는 끝 부호만이 아니라 '무엇을 하려는 문장인지(목적)'로 판단해!"),
  ]),
  sec("structure", "문장 모양 비교", [
   table(["종류", "예문", "뜻"], [["평서문", "You are kind.", "너는 친절하다."], ["의문문", "Are you kind?", "너는 친절하니?"], ["부정문", "You are not kind.", "너는 친절하지 않다."], ["명령문", "Be kind.", "친절하게 행동해."], ["감탄문", "How kind you are!", "너는 정말 친절하구나!"]], title="같은 단어 kind로 다섯 가지 문장", note="모두 kind를 썼지만 목적이 달라서 모양이 달라져."),
   fold("Do와 Does는 언제 써? (펼쳐 보기)", [t("주어가 he, she, it처럼 한 명/하나이면 **Does**, 나머지(I, you, we, they)는 **Do**를 써. Does를 쓰면 뒤의 동사는 -s 없이 원래 모양(동사원형)으로 써."), cmp("Does he likes music?", "Does he like music?", "Does에 이미 -s의 의미가 들어 있어서 like로 써.")]),
   fold("What 감탄문과 How 감탄문 (펼쳐 보기)", [t("**What**은 명사(꽃, 날, 자동차)를 중심으로, **How**는 형용사·부사(아름다운, 빠르게)를 강조해."), ex("What a big cake!", "정말 큰 케이크구나!"), ex("How fast!", "정말 빠르다!")]),
   card("명령문과 평서문 구별", "You open the door. → 평서문(너는 문을 연다)\nOpen the door. → 명령문(문을 열어)\n주어 You가 없고 동사로 시작하면 명령문이야.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("They play soccer after school.", "그들은 방과 후에 축구를 한다.", "사실을 말하는 평서문"),
   ex("Does he play the piano?", "그는 피아노를 치니?", "주어가 he라서 Does, 뒤에는 play(원형)", level="apply"),
   ex("He doesn't like milk.", "그는 우유를 좋아하지 않는다.", "does not을 줄이면 doesn't. 뒤 동사는 like(원형)", level="apply"),
   ex("Please close the window.", "창문을 닫아 주세요.", "please를 붙이면 부드러운 부탁이 돼. 동사 close로 시작하는 명령문"),
   ex("What a wonderful day!", "정말 멋진 날이구나!", "명사 day를 중심으로 감탄하는 What 감탄문"),
  ]),
  sec("compare", "헷갈리는 것 · 자주 하는 실수", [
   cmp("Are like apples?", "Do you like apples?", "일반동사 like로 물을 때는 Do you ~?를 써."),
   cmp("He doesn't likes milk.", "He doesn't like milk.", "doesn't 뒤에는 동사원형!"),
   cmp("To the door! (문을 열라는 뜻)", "Open the door!", "명령문은 동사원형으로 시작해."),
   cmp("What beautiful!", "How beautiful!", "형용사(beautiful)만 강조할 때는 How를 써."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["평서문: 사실을 말해 ( . )", "의문문: 질문해 ( ? ) – be동사를 앞으로 / Do·Does", "부정문: 아니라고 해 – be동사 + not / do·does not + 동사원형", "명령문: 동사원형으로 시작 – 하지 말라면 Don't", "감탄문: What / How로 강한 느낌 ( ! )"]),
   motto("말하는 목적이 바뀌면 문장 모양도 바뀐다!"),
  ]),
 ],
 questions=[
  mc("basic", "**평서문**에 대한 설명으로 알맞은 것은?", ["질문하는 문장이다.", "사실이나 생각을 말하는 문장이다.", "하지 말라고 말하는 문장이다.", "강한 감정을 나타내는 문장이다."], 1,
     "평서문은 사실·생각·상태를 평범하게 말하는 문장이야.", "평서문의 목적"),
  classify("basic", "각 문장의 **종류**를 골라 봐.", ["Please help me.", "Is your brother at home?", "I do not eat meat.", "The sky is blue.", "What a big cake!"],
     {"Please help me.": "명령문", "Is your brother at home?": "의문문", "I do not eat meat.": "부정문", "The sky is blue.": "평서문", "What a big cake!": "감탄문"}, ["평서문", "의문문", "부정문", "명령문", "감탄문"],
     "도와 달라는 부탁(명령문), 묻기(의문문), do not(부정문), 사실(평서문), What a ~!(감탄문).", "다섯 가지 문장 구분"),
  mc("basic", "**명령문**에 대한 설명으로 옳은 것은?", ["항상 주어 you를 쓴다.", "보통 동사원형으로 시작한다.", "항상 물음표로 끝난다.", "반드시 What으로 시작한다."], 1,
     "명령문은 듣는 사람 you를 빼고 동사원형으로 시작하는 게 기본이야.", "명령문 만들기"),
  mc("apply", "\"You are ready.\"를 **의문문**으로 바르게 바꾼 것은?", ["You are ready?", "Are you ready?", "Is you ready?", "Do you ready?"], 1,
     "be동사(are)가 있는 문장은 be동사를 주어 앞으로 옮기고 물음표를 붙여. you에는 is가 아니라 are를 써.", "be동사 의문문"),
  mc("apply", "**바르게 쓴** 부정문은?", ["She does not likes milk.", "She does not like milk.", "She not likes milk.", "She do not like milk."], 1,
     "주어 She에는 does not을 쓰고, 그 뒤 동사는 원형 like를 써.", "일반동사 부정문(does not + 동사원형)"),
  mc("apply", "빈칸에 알맞은 말은?  ______ she play the piano?", ["Do", "Does", "Is", "Are"], 1,
     "주어가 she(한 사람)이고 일반동사 play로 묻는 문장이니까 Does를 써.", "Do와 Does"),
  mc("think", "\"You touch the wet paint.\"를 **만지지 말라는** 문장으로 바르게 바꾼 것은?", ["Not touch the wet paint.", "Don't touch the wet paint.", "You don't touch the wet paint?", "Doesn't touch the wet paint."], 1,
     "하지 말라는 명령문은 Don't + 동사원형으로 시작해. 3번은 묻는 문장이 되어 버렸어.", "부정 명령문(Don't + 동사원형)"),
  mc("think", "동생에게 **천천히 걸으라고** 말할 때 알맞은 문장은?", ["Do you walk slowly?", "Walk slowly.", "You walk slowly.", "What a slow walk!"], 1,
     "시키는 말이니까 명령문. 주어 없이 동사 Walk로 시작해. 3번은 '너는 천천히 걷는다'는 평서문이야.", "명령문과 평서문 구별"),
  mc("think", "다음 중 **감탄문을 모두** 골라 봐.", ["What a nice day!", "Are you okay?", "How beautiful!", "Please come in."], [0, 2],
     "What a nice day!(정말 좋은 날이구나!)와 How beautiful!(정말 아름답다!)은 강한 느낌을 나타내는 감탄문이야. Are you okay?는 의문문, Please come in.은 명령문.", "감탄문(What / How)", ),
 ],
 writing=[
  wr("surprise", "명사", "놀라운 일, 깜짝 선물", "a big surprise, What a surprise!", "'surprise'를 넣어서 **What으로 시작하는 감탄문**을 써 봐. 끝에는 느낌표! (4단어 이상)",
     "What a + (어떤) + surprise! 모양을 떠올려 봐. 어떤 놀라운 일인지 형용사를 하나 넣어 봐.", "What a big surprise!", "4. 문장의 종류: 감탄문(What a + 형용사 + 명사!)"),
  wr("hurry", "동사", "서두르다", "hurry up, Don't hurry.", "'hurry'를 써서 **명령문**을 만들어 봐. 하라는 명령도, 하지 말라는 명령(Don't)도 좋아. (4단어 이상)",
     "명령문은 주어 You 없이 동사로 시작해. Please를 붙이면 부드러워져.", "Please hurry to the bus stop.", "4. 문장의 종류: 명령문(동사원형으로 시작 / Don't + 동사원형)"),
 ],
))


# ---------------------------------------------------------------- SQL
def q(s): return "'" + str(s).replace("'", "''") + "'"
def j(o): return q(json.dumps(o, ensure_ascii=False)) + "::jsonb"

out = ["-- 영어 문법 1~4번(1부 영어 문장의 기초) 콘텐츠 초안 (content/grammar_w1_2.py로 생성). 지향 승인 전 draft",
       "-- 85개 주제 이름도 함께 넣어 두고(내용 없는 draft), 내용은 2주치씩 채운다."]
TITLES = """1|1|영어 문장의 기초|단어와 문장의 구성
2|1|영어 문장의 기초|영어 문장의 기본 어순
3|1|영어 문장의 기초|주어와 동사 이해하기
4|1|영어 문장의 기초|문장의 종류
5|2|명사와 관사|명사란 무엇인가?
6|2|명사와 관사|셀 수 있는 명사와 셀 수 없는 명사
7|2|명사와 관사|명사의 단수와 복수
8|2|명사와 관사|복수형 만드는 규칙
9|2|명사와 관사|불규칙 복수형
10|2|명사와 관사|관사 a와 an
11|2|명사와 관사|정관사 the
12|2|명사와 관사|관사를 사용하지 않는 경우
13|3|대명사|인칭대명사
14|3|대명사|주격과 목적격
15|3|대명사|소유격과 소유대명사
16|3|대명사|지시대명사 this, that, these, those
17|3|대명사|비인칭 주어 it
18|3|대명사|의문대명사 who, what, which
19|4|be동사|be동사의 의미와 역할
20|4|be동사|am, are, is의 구분
21|4|be동사|be동사의 긍정문
22|4|be동사|be동사의 부정문
23|4|be동사|be동사의 의문문
24|4|be동사|의문문에 대한 대답
25|4|be동사|There is / There are
26|5|일반동사|일반동사의 개념
27|5|일반동사|일반동사의 현재형
28|5|일반동사|주어에 따른 동사 변화
29|5|일반동사|3인칭 단수 현재형
30|5|일반동사|일반동사의 부정문
31|5|일반동사|일반동사의 의문문
32|5|일반동사|Do와 Does의 활용
33|5|일반동사|일반동사와 be동사의 차이
34|6|시제|현재시제
35|6|시제|현재진행형
36|6|시제|현재진행형의 긍정문·부정문·의문문
37|6|시제|과거시제의 개념
38|6|시제|be동사의 과거형
39|6|시제|일반동사의 과거형
40|6|시제|규칙동사와 불규칙동사
41|6|시제|미래를 나타내는 will
42|6|시제|미래를 나타내는 be going to
43|7|형용사와 부사|형용사의 개념
44|7|형용사와 부사|형용사의 위치와 역할
45|7|형용사와 부사|소유형용사
46|7|형용사와 부사|부사의 개념
47|7|형용사와 부사|빈도부사
48|7|형용사와 부사|형용사와 부사의 차이
49|7|형용사와 부사|정도를 나타내는 부사
50|8|전치사|장소를 나타내는 전치사
51|8|전치사|시간을 나타내는 전치사
52|8|전치사|방향과 이동을 나타내는 전치사
53|8|전치사|기타 자주 쓰이는 전치사
54|9|조동사|조동사의 개념
55|9|조동사|can / cannot
56|9|조동사|may
57|9|조동사|must
58|9|조동사|should
59|9|조동사|have to
60|9|조동사|조동사의 부정문과 의문문
61|10|의문문과 의문사|Yes / No 의문문
62|10|의문문과 의문사|What
63|10|의문문과 의문사|Who
64|10|의문문과 의문사|When
65|10|의문문과 의문사|Where
66|10|의문문과 의문사|Why
67|10|의문문과 의문사|How
68|10|의문문과 의문사|How many / How much
69|10|의문문과 의문사|How often / How long
70|10|의문문과 의문사|의문사 의문문의 어순
71|11|문장 확장|명령문과 Let's
72|11|문장 확장|감탄문
73|11|문장 확장|접속사 and, but, or
74|11|문장 확장|접속사 because, so
75|11|문장 확장|시간 접속사 when
76|11|문장 확장|There is / There are 활용
77|11|문장 확장|목적어가 있는 문장
78|11|문장 확장|문장 성분 구분하기
79|12|비교 표현과 기타 문법|원급 비교
80|12|비교 표현과 기타 문법|비교급
81|12|비교 표현과 기타 문법|최상급
82|12|비교 표현과 기타 문법|동명사의 기초
83|12|비교 표현과 기타 문법|to부정사의 기초
84|12|비교 표현과 기타 문법|현재완료의 기초 개념
85|12|비교 표현과 기타 문법|문장 5형식 기초 이해"""
vals = []
for line in TITLES.splitlines():
    n, p, pt, ti = line.split("|")
    vals.append(f"({n},{p},{q(pt)},{q(ti)})")
out.append("insert into grammar_lessons(lesson_number,part_no,part_title,title) values\n" + ",\n".join(vals) + "\non conflict (lesson_number) do nothing;")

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

open("supabase/migrations/20261211000032_grammar_1_4.sql", "w").write("\n".join(out) + "\n")
print("ok", len(LESSONS), "lessons")
