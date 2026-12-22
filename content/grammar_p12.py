# 영어 문법 79~85번 학습 콘텐츠 초안(12부 비교 표현과 기타 문법): 개념·예문·확인 9문제·영작 2문장
# 원본: D:\study\영어\초등_기초_영문법_12부_비교표현과_기타문법.docx (지향 제공)
# 보완: 비교급·최상급 만드는 규칙 한 장 표(같은 단어로 원급→비교급→최상급), 동명사/현재분사·동명사/to부정사 구별표,
#       현재완료는 시제 주의 주제(test_results)라 과거와 비교, 과거분사 표, yesterday ✕ 규칙을 문제로 반복. 5형식은 78번 성분 기호 그대로.
# 만화: 79~85번 아직 없음(이미지목록/영어문법.md).
# 넣기: python3 scripts/push_grammar.py <keys.txt> grammar_p12
from grammar_lib import *

SRC12 = "12부 비교 표현과 기타 문법.docx"
LESSONS = []

CMP_RULE = table(["규칙", "원급", "비교급(더 ~한)", "최상급(가장 ~한)"], [["짧은 단어 + er / est", "tall", "taller", "the tallest"], ["e로 끝나면 + r / st", "large", "larger", "the largest"], ["자음 + y → i + er / est", "happy", "happier", "the happiest"], ["짧은 모음 + 자음 → 자음 한 번 더", "big", "bigger", "the biggest"], ["긴 단어 → more / most", "beautiful", "more beautiful", "the most beautiful"], ["불규칙", "good / well", "better", "the best"], ["불규칙", "bad", "worse", "the worst"], ["불규칙", "many / much", "more", "the most"]], title="비교급·최상급 만드는 법 한눈에")

# ---------------------------------------------------------------- 79
LESSONS.append(dict(
 n=79, part=12, part_title="비교 표현과 기타 문법", title="원급 비교", src=f"{SRC12} · 79. 원급 비교, 확인 문제",
 objectives=["as + 원급 + as(~만큼 …한)로 두 대상이 같은 정도라고 말할 수 있어", "not as ~ as(~만큼 …하지 않은)의 뜻을 정확히 알아", "as와 as 사이에 비교급이 아닌 원급을 쓰고, twice as ~ as(두 배)도 쓸 수 있어"],
 cartoon=CART(79),
 cartoon_note="Tom is **as tall as** Mike. (톰은 마이크**만큼** 키가 커 → 둘이 같아!)\nThis bag is **not as heavy as** that one. (이 가방은 저것**만큼 무겁지 않아** → 이게 더 가벼워)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("12부는 **비교**로 시작해! 첫 번째는 두 사람이나 물건이 '**똑같이** ~하다'고 말하는 **원급 비교**야. 7부에서 배운 형용사·부사를 as와 as 사이에 끼우면 돼."),
  ]),
  sec("core", "핵심 개념: as + 원급 + as", [
   pat([("Tom", "주어"), ("is", "동사"), ("as tall as", "as + 원급 + as"), ("Mike.", "비교 대상")], ko="톰은 마이크만큼 키가 크다."),
   rule("as와 as 사이에는 원급(기본형)!"),
   table(["품사", "예문", "뜻"], [["형용사(상태)", "My room is **as large as** yours.", "내 방은 네 방만큼 넓다."], ["부사(동작 방식)", "Mina runs **as fast as** her brother.", "미나는 오빠만큼 빨리 달린다."]]),
  ]),
  sec("structure", "not as ~ as와 배수", [
   table(["표현", "뜻", "예문"], [["not as + 원급 + as", "~만큼 …하지 않다(앞이 더 약함)", "This box is **not as big as** that one. → 이 상자가 더 작아"], ["twice as + 원급 + as", "~의 두 배만큼 …한", "My pencil is **twice as long as** yours."], ["three times as + 원급 + as", "~의 세 배만큼 …한", "This river is **three times as long as** that one."]]),
   card("not as ~ as는 '더 ~하다'가 아니야", "This book is not as interesting as that one.\n= 이 책은 저 책**만큼 재미있지 않다** (저 책이 더 재미있어)", "rose"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("He runs as fast as me.", "그는 나만큼 빨리 달린다.", "as + 부사 + as"),
   ex("This bag is not as heavy as that one.", "이 가방은 저것만큼 무겁지 않다.", "not as ~ as"),
   ex("This box is as heavy as that box.", "이 상자는 저 상자만큼 무겁다.", "같은 정도", level="apply"),
   ex("This river is twice as long as that one.", "이 강은 저 강보다 두 배 길다.", "배수 표현", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She is as younger as her sister.", "She is as young as her sister.", "as와 as 사이는 원급."),
   cmp("He runs as quick as me. (동작)", "He runs as quickly as me.", "동작을 꾸미면 부사."),
   cmp("not as tall as = 더 크다", "not as tall as = 만큼 크지 않다", "뜻 주의."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["as + 원급 + as = ~만큼 …한(같은 정도)", "not as + 원급 + as = ~만큼 …하지 않은", "twice / three times as ~ as = 두 배 / 세 배", "as와 as 사이엔 비교급 ✕"]),
   motto("as와 as 사이엔 기본형!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  My room is as (large / larger) as yours.", ["large", "larger"], 0,
     "as와 as 사이에는 원급 large.", "as + 원급 + as"),
  short("basic", "빈칸을 채워 봐. (그는 나**만큼** 빨리 달린다.)  He runs ______ fast ______ me.  (두 칸을 띄어 써)", ["as as"],
     "as fast as me.", "as ~ as 빈칸"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  She is as younger as her sister.", ["She is as young as her sister."],
     "as와 as 사이는 원급 young.", "원급 고치기"),
  mc("apply", "\"This book is not as interesting as that one.\"의 뜻은?", ["이 책은 저 책보다 더 재미있다.", "이 책은 저 책만큼 재미있지 않다.", "이 책과 저 책은 똑같이 재미있다.", "이 책은 저 책만큼 재미있다."], 1,
     "not as ~ as = ~만큼 …하지 않다.", "not as ~ as 해석"),
  short("apply", "'**이 상자는 저 상자만큼 무겁다.**'를 영어로 써 봐.", ["This box is as heavy as that box.", "This box is as heavy as that one."],
     "This box + is + as heavy as + that box.", "원급 비교 문장", tiles=["This", "box", "is", "as", "heavy", "as", "that", "box."]),
  order("apply", "조각을 순서대로 놓아 '**이 강은 저 강보다 두 배 길다.**'를 만들어 봐.", ["This river is", "twice", "as long as", "that one."], ["as long as", "that one.", "twice", "This river is"],
     "twice + as + 원급 + as.", "배수 표현 어순"),
  classify("think", "두 대상의 관계로 나눠 봐.", ["Tom is as tall as Mike.", "Jin is not as tall as Mike.", "My bag is as heavy as yours.", "This box is not as big as that one."],
     {"Tom is as tall as Mike.": "똑같다", "My bag is as heavy as yours.": "똑같다", "Jin is not as tall as Mike.": "앞이 덜하다", "This box is not as big as that one.": "앞이 덜하다"},
     ["똑같다", "앞이 덜하다"],
     "as ~ as는 같은 정도, not as ~ as는 앞이 덜해(진은 마이크보다 작아).", "원급 비교 뜻"),
  err("think", "다음 중 **틀린** 문장은?", ["Mina runs as fast as her brother.", "This bag is not as heavy as that one.", "My room is as bigger as yours.", "My pencil is twice as long as yours."], 2,
     "as와 as 사이는 원급 big.", "as + 원급 + as"),
  ox("think", "\"Jin is not as tall as Mike.\"이면 Mike가 Jin보다 키가 크다.", True,
     "진은 마이크만큼 크지 않아 → 마이크가 더 커.", "not as ~ as 추론"),
 ],
 writing=[
  wr("heavy", "형용사", "무거운", "a heavy bag, as heavy as", "'heavy'를 넣어 **as ~ as** 또는 **not as ~ as** 문장을 써 봐. (7단어 이상)",
     "My backpack is not as heavy as ___.", "My backpack is not as heavy as my brother's.", "79. not as + 원급 + as"),
  wr("strong", "형용사", "힘센, 강한", "a strong wind, as strong as", "'strong'을 넣어 두 사람(또는 동물)을 **as ~ as**로 비교해 봐.",
     "My ___ is as strong as ___.", "My little cousin is as strong as a bear!", "79. as + 원급 + as"),
 ],
))

# ---------------------------------------------------------------- 80
LESSONS.append(dict(
 n=80, part=12, part_title="비교 표현과 기타 문법", title="비교급", src=f"{SRC12} · 80. 비교급, 확인 문제",
 objectives=["비교급 + than(~보다 더 …한)으로 두 대상을 비교할 수 있어", "-er, -r, y→ier, 자음 겹치기, more 규칙과 불규칙(better, worse)으로 비교급을 만들 수 있어", "more와 -er를 함께 쓰지 않고, much/far로 비교급을 강조할 수 있어"],
 cartoon=CART(80),
 cartoon_note="Tom is **taller than** Mike. (톰이 마이크**보다 더** 커)\nThis movie is **more interesting than** that one. (긴 단어는 more)\nmore taller ✕ → 둘 중 하나만!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제는 '똑같이'였지? 오늘은 '**~보다 더**'를 말하는 **비교급**이야. 단어 끝을 바꾸거나 앞에 more를 붙이고, 뒤에 **than(~보다)**을 쓰면 돼."),
  ]),
  sec("core", "핵심 개념: 비교급 + than", [
   pat([("Tom", "주어"), ("is", "동사"), ("taller", "비교급"), ("than Mike.", "than + 비교 대상")], ko="톰은 마이크보다 키가 크다."),
   rule("두 개를 비교할 때 = 비교급 + than"),
   CMP_RULE,
  ]),
  sec("structure", "주의할 점", [
   table(["규칙", "바른 예", "틀린 예"], [["more와 -er 중 하나만", "heavier / more useful", "more heavier / usefuller"], ["than 뒤엔 비교 대상", "taller **than me** / taller **than I am**", "taller **then** me (then ✕)"], ["강조는 much/far/a lot", "**much** colder / **far** better", "very colder ✕"]]),
   card("불규칙 비교급 4개는 꼭 외우기", "good/well → **better**\nbad → **worse**\nmany/much → **more**\nlittle → **less**", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This test is easier than the last one.", "이번 시험은 지난번보다 쉽다.", "easy → easier"),
   ex("Today is much colder than yesterday.", "오늘은 어제보다 훨씬 춥다.", "much + 비교급"),
   ex("She sings better than I do.", "그녀는 나보다 노래를 잘한다.", "well → better", level="apply"),
   ex("This book is more useful than that one.", "이 책이 저 책보다 더 유용하다.", "긴 단어 → more", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("This bag is more heavier than mine.", "This bag is heavier than mine.", "more와 -er 중복 ✕."),
   cmp("He is biger than me.", "He is bigger than me.", "big → 자음 g 겹치기."),
   cmp("My result is gooder than before.", "My result is better than before.", "good → better."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["비교급 + than = ~보다 더 …한", "짧은 단어 -er, 긴 단어 more", "good→better, bad→worse, many→more", "much/far + 비교급 = 훨씬 더"]),
   motto("더 ~하면 비교급 + than!"),
  ]),
 ],
 questions=[
  match("basic", "원급과 비교급을 이어 봐.", ["hot", "happy", "good", "beautiful"],
     {"hot": "hotter", "happy": "happier", "good": "better", "beautiful": "more beautiful"},
     ["hotter", "happier", "better", "more beautiful"],
     "hot 자음 겹치기, happy y→ier, good 불규칙, beautiful 긴 단어 more.", "비교급 만들기"),
  mc("basic", "알맞은 것은?  This book is (more useful / usefuller) than that one.", ["more useful", "usefuller"], 0,
     "useful은 more를 써.", "more + 원급"),
  short("basic", "괄호 안 단어를 알맞게 바꿔 써 봐.  My result is ______ (good) than before.", ["better"],
     "good의 비교급 = better.", "불규칙 비교급"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  This bag is more heavier than mine.", ["This bag is heavier than mine."],
     "more와 -er를 함께 쓰지 않아.", "비교급 중복 고치기"),
  classify("apply", "비교급을 -er로 만드는 것과 more로 만드는 것으로 나눠 봐.", ["tall", "interesting", "small", "expensive", "fast", "carefully"],
     {"tall": "-er", "small": "-er", "fast": "-er", "interesting": "more", "expensive": "more", "carefully": "more"},
     ["-er", "more"],
     "짧은 단어는 -er, 긴 단어(interesting, expensive, carefully)는 more.", "-er vs more"),
  short("apply", "빈칸을 채워 봐. (그는 나보다 **훨씬** 빠르다.)  He is ______ faster than me.", ["much", "far", "a lot"],
     "비교급 강조 = much / far / a lot.", "비교급 강조"),
  err("think", "다음 중 **틀린** 문장은?", ["Tom is taller than Mike.", "Today is much colder than yesterday.", "He is biger than his brother.", "She sings better than I do."], 2,
     "big은 g를 겹쳐 bigger.", "자음 겹치기"),
  ox("think", "\"Today is very colder than yesterday.\"는 바른 문장이다.", False,
     "비교급 강조는 very가 아니라 much / far: much colder.", "very vs much"),
  short("think", "'**이 영화는 저 영화보다 더 재미있다.**'를 영어로 써 봐. (that one을 써)", ["This movie is more interesting than that one."],
     "긴 단어 interesting → more interesting + than.", "more 비교급 문장", tiles=["This", "movie", "is", "more", "interesting", "than", "that", "one."]),
 ],
 writing=[
  wr("expensive", "형용사", "비싼", "an expensive toy, more expensive", "'expensive'를 넣어 두 물건을 **비교급 + than**으로 비교해 봐. (more 기억!)",
     "A ___ is more expensive than a ___.", "A laptop is more expensive than a tablet.", "80. more + 긴 단어 + than"),
  wr("cheap", "형용사", "값싼", "cheap snacks, cheaper", "'cheap'을 넣어 **-er 비교급**으로 문장을 써 봐. (much를 넣어 강조해도 좋아)",
     "This ___ is much cheaper than ___.", "This pencil is much cheaper than that pen.", "80. -er + than / much 강조"),
 ],
))

# ---------------------------------------------------------------- 81
LESSONS.append(dict(
 n=81, part=12, part_title="비교 표현과 기타 문법", title="최상급", src=f"{SRC12} · 81. 최상급, 확인 문제",
 objectives=["the + 최상급(가장 ~한)으로 셋 이상 중 최고를 말할 수 있어", "-est, most, 불규칙(best, worst)으로 최상급을 만들 수 있어", "in + 장소·집단, of + 복수로 범위를 말하고, 둘이면 비교급·셋 이상이면 최상급을 골라"],
 cartoon=CART(81),
 cartoon_note="세 친구 키 재기! 📏\nJin is **the tallest** of the three. (진이 셋 중 **가장** 커)\n최상급 앞엔 **the**!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("비교 마지막은 '**가장** ~한'을 말하는 **최상급**이야. 셋 이상, 또는 반·팀 같은 무리에서 1등을 말할 때 써. 앞에 꼭 **the**를 붙여!"),
  ]),
  sec("core", "핵심 개념: the + 최상급", [
   pat([("Jin", "주어"), ("is", "동사"), ("the tallest student", "the + 최상급 + 명사"), ("in the class.", "범위")], ko="진은 반에서 가장 키가 큰 학생이다."),
   rule("가장 ~한 = the + -est / the most + 긴 단어"),
   CMP_RULE,
  ]),
  sec("structure", "범위와 비교급·최상급 고르기", [
   table(["범위", "예"], [["in + 장소·집단", "the tallest **in the class** / the best **in our team**"], ["of + 복수·숫자", "the tallest **of the three** / the best **of all the students**"]]),
   table(["상황", "쓰는 것", "예"], [["둘을 비교", "비교급 + than", "Jin is taller than Mina."], ["셋 이상·무리에서 최고", "the + 최상급", "Jin is the tallest of the three."]]),
   card("the 대신 소유격", "my **best** friend (나의 가장 친한 친구) — my가 the 자리를 대신해.", "sky"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("This is the most beautiful picture.", "이것은 가장 아름다운 그림이다.", "most + 긴 단어"),
   ex("She is the best player of the three.", "그녀는 셋 중 가장 뛰어난 선수다.", "good → best"),
   ex("He runs the fastest on our team.", "그는 우리 팀에서 가장 빨리 달린다.", "부사 최상급", level="apply"),
   ex("This is the best day of my life.", "오늘은 내 인생 최고의 날이다.", "the best", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("He is tallest boy in the class.", "He is the tallest boy in the class.", "최상급 앞에 the."),
   cmp("This is the most easiest question.", "This is the easiest question.", "most와 -est 중복 ✕."),
   cmp("Of all the students, Mina is the taller.", "Of all the students, Mina is the tallest.", "무리에서 최고 → 최상급."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["the + 최상급 = 가장 ~한", "짧은 단어 -est, 긴 단어 most", "good→best, bad→worst, many→most", "in + 집단 / of + 복수로 범위"]),
   motto("1등은 the + 최상급!"),
  ]),
 ],
 questions=[
  match("basic", "원급과 최상급을 이어 봐.", ["small", "easy", "good", "popular"],
     {"small": "the smallest", "easy": "the easiest", "good": "the best", "popular": "the most popular"},
     ["the smallest", "the easiest", "the best", "the most popular"],
     "small -est, easy y→iest, good 불규칙 best, popular 긴 단어 most.", "최상급 만들기"),
  mc("basic", "알맞은 것은?  She is (the most popular / the popularest) singer.", ["the most popular", "the popularest"], 0,
     "popular는 긴 단어 → the most popular.", "most + 긴 단어"),
  short("basic", "괄호 안 단어를 알맞게 바꿔 써 봐.  This is the ______ (good) day of my life.", ["best"],
     "good의 최상급 = best.", "불규칙 최상급"),
  mc("apply", "알맞은 것은?  Of all the students, Mina is the (taller / tallest).", ["taller", "tallest"], 1,
     "모든 학생 중(셋 이상) → 최상급 tallest.", "비교급 vs 최상급"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  He is tallest boy in the class.", ["He is the tallest boy in the class."],
     "최상급 앞에는 the.", "the + 최상급"),
  classify("apply", "빈칸에 비교급과 최상급 중 무엇이 알맞은지 나눠 봐.", ["Jin is ___ than Mina. (tall)", "Jin is the ___ in the class. (tall)", "This box is ___ than that one. (big)", "It is the ___ of the three. (big)"],
     {"Jin is ___ than Mina. (tall)": "비교급", "This box is ___ than that one. (big)": "비교급", "Jin is the ___ in the class. (tall)": "최상급", "It is the ___ of the three. (big)": "최상급"},
     ["비교급", "최상급"],
     "than이 있으면 비교급, the + in/of 범위가 있으면 최상급.", "비교급·최상급 고르기"),
  err("think", "다음 중 **틀린** 문장은?", ["This is the most beautiful picture.", "She is the best player of the three.", "This is the most easiest question.", "He runs the fastest on our team."], 2,
     "most와 -est를 함께 쓰지 않아. the easiest question.", "최상급 중복"),
  ox("think", "두 사람만 비교할 때는 \"the tallest\"보다 \"taller than\"을 쓰는 게 기본이다.", True,
     "둘이면 비교급 + than, 셋 이상이면 the + 최상급.", "둘 vs 셋 이상"),
  short("think", "'**진은 반에서 가장 키가 큰 학생이다.**'를 영어로 써 봐.", ["Jin is the tallest student in the class."],
     "the tallest student + in the class.", "최상급 문장 만들기", tiles=["Jin", "is", "the", "tallest", "student", "in", "the", "class."]),
 ],
 writing=[
  wr("popular", "형용사", "인기 있는", "a popular game, the most popular", "'popular'를 넣어 **the most ~** 최상급 문장을 써 봐. (범위 in/of도 넣어 봐)",
     "___ is the most popular ___ in my class.", "Soccer is the most popular sport in my class.", "81. the most + 긴 단어 + 범위"),
  wr("smart", "형용사", "똑똑한", "a smart robot, the smartest", "'smart'를 넣어 **비교급 문장 하나**와 **최상급 문장 하나**를 써 봐.",
     "My robot is smarter than ___. It is the smartest ___.", "My dog is smarter than my cat. She is the smartest dog in our town.", "80·81. 비교급 + than / the + 최상급"),
 ],
))

# ---------------------------------------------------------------- 82
LESSONS.append(dict(
 n=82, part=12, part_title="비교 표현과 기타 문법", title="동명사의 기초", src=f"{SRC12} · 82. 동명사의 기초, 확인 문제",
 objectives=["동사원형 + -ing가 '~하는 것, ~하기'라는 명사로 쓰이는 동명사를 알아", "동명사가 주어(Reading is fun.), 목적어(I enjoy drawing.), 전치사 뒤(good at singing)에 쓰이는 걸 구별해", "be + -ing(진행형)의 -ing와 동명사를 구별할 수 있어"],
 cartoon=CART(82),
 cartoon_note="**Swimming** is fun! (수영**하는 것**은 재밌어 → 동명사, 주어)\nHe **is swimming**. (그는 수영**하고 있어** → 진행형)\n모양은 같아도 하는 일이 달라!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("35번에서 동사에 -ing를 붙여 **진행형**을 만들었지? 오늘은 -ing가 붙어서 '**~하는 것**'이라는 **명사**가 되는 **동명사**를 배워. 동사 + 명사 = 동명사!"),
  ]),
  sec("core", "핵심 개념: 동명사의 세 자리", [
   table(["자리", "예문", "뜻"], [["주어", "**Reading** is fun.", "책 읽는 것은 재미있다."], ["동사의 목적어", "I enjoy **drawing**.", "나는 그림 그리는 것을 즐긴다."], ["전치사 뒤", "She is good at **singing**.", "그녀는 노래하는 것을 잘한다."]]),
   rule("동명사 = 동사원형 + -ing = ~하는 것, ~하기"),
   card("-ing 만들기 (35번 복습)", "보통 + ing: play → playing\ne 빼고 + ing: make → making, write → writing\n자음 겹치기: run → running, swim → swimming\nie → y: lie → lying", "sky"),
  ]),
  sec("structure", "동명사가 잘 어울리는 말, 진행형과 구별", [
   table(["동명사와 자주 쓰는 말", "예"], [["enjoy + -ing", "I enjoy **reading** books."], ["finish + -ing", "She finished **cleaning** her room."], ["practice + -ing", "He practices **dancing** every day."], ["be good at + -ing", "I'm good at **swimming**."], ["be interested in + -ing", "He is interested in **learning** English."]]),
   table(["동명사(명사 역할)", "진행형(be + -ing)"], [["**Swimming** is fun. (수영하는 것)", "He **is swimming**. (수영하고 있다)"], ["I like **dancing**. (춤추는 것)", "They **are dancing**. (춤추고 있다)"]], title="모양은 같고 역할은 달라"),
   card("동명사 주어는 단수", "Reading books **is** fun. (are ✕) — 하나의 활동으로 봐.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("Swimming is good exercise.", "수영하는 것은 좋은 운동이다.", "주어"),
   ex("I enjoy reading books.", "나는 책 읽는 것을 즐긴다.", "enjoy의 목적어"),
   ex("He is interested in learning English.", "그는 영어 배우는 데 관심이 있다.", "전치사 in 뒤", level="apply"),
   ex("The baby is sleeping.", "아기가 자고 있다.", "진행형(동명사 ✕)", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She is good at sing.", "She is good at singing.", "전치사 뒤엔 동명사."),
   cmp("Swim is fun.", "Swimming is fun.", "주어 자리 동사 → 동명사."),
   cmp("I enjoy play soccer.", "I enjoy playing soccer.", "enjoy 뒤 동명사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["동명사 = 동사원형 + -ing = ~하는 것", "주어 / enjoy·finish·practice 뒤 / 전치사 뒤", "동명사 주어는 단수 취급", "be + -ing는 진행형(동명사 아님)"]),
   motto("-ing가 명사 자리에 있으면 동명사!"),
  ]),
 ],
 questions=[
  short("basic", "-ing형을 써 봐.  make → ______", ["making"],
     "e를 빼고 -ing.", "-ing 만들기"),
  mc("basic", "알맞은 것은?  (Swim / Swimming) is fun.", ["Swim", "Swimming"], 1,
     "주어 자리 → 동명사 Swimming.", "동명사 주어"),
  short("basic", "괄호 안 단어를 알맞게 바꿔 써 봐.  I enjoy ______ (play) soccer.", ["playing"],
     "enjoy 뒤에는 동명사.", "enjoy + -ing"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  She is good at sing.", ["She is good at singing."],
     "전치사 at 뒤에는 동명사 singing.", "전치사 + 동명사"),
  classify("apply", "-ing가 동명사인지 진행형인지 나눠 봐.", ["Reading helps me learn.", "They are dancing.", "I enjoy drawing.", "The baby is sleeping.", "He is good at swimming."],
     {"Reading helps me learn.": "동명사(~하는 것)", "I enjoy drawing.": "동명사(~하는 것)", "He is good at swimming.": "동명사(~하는 것)", "They are dancing.": "진행형(~하고 있다)", "The baby is sleeping.": "진행형(~하고 있다)"},
     ["동명사(~하는 것)", "진행형(~하고 있다)"],
     "be동사 + -ing면 진행형, 주어·목적어·전치사 뒤면 동명사.", "동명사 vs 진행형"),
  match("apply", "밑줄(대문자) 동명사의 역할을 이어 봐.", ["READING helps me learn.", "I finished CLEANING my room.", "He is interested in LEARNING English."],
     {"READING helps me learn.": "주어", "I finished CLEANING my room.": "동사의 목적어", "He is interested in LEARNING English.": "전치사 뒤"},
     ["주어", "동사의 목적어", "전치사 뒤"],
     "문장 맨 앞 주어, finish의 목적어, 전치사 in 뒤.", "동명사 역할"),
  err("think", "다음 중 **틀린** 문장은?", ["I enjoy reading books.", "Swimming is good exercise.", "Reading books are fun.", "She finished cleaning her room."], 2,
     "동명사 주어는 단수 → Reading books is fun.", "동명사 주어 단수"),
  ox("think", "\"They are dancing.\"의 dancing은 동명사다.", False,
     "are + dancing은 '춤추고 있다'는 현재진행형이야.", "진행형 구별"),
  short("think", "'**나는 그림 그리는 것을 즐긴다.**'를 영어로 써 봐. (enjoy, draw를 써)", ["I enjoy drawing."],
     "enjoy + 동명사 drawing.", "동명사 문장 만들기", tiles=["I", "enjoy", "drawing."]),
 ],
 writing=[
  wr("skate", "동사", "스케이트를 타다", "go skating, skate on ice", "'skate'를 동명사(skating)로 바꿔 **주어 자리**에 넣은 문장을 써 봐.",
     "Skating is ___ / Skating on ice is ___.", "Skating on ice is exciting but a little scary.", "82. 동명사 주어(단수)"),
  wr("dance", "동사", "춤추다", "dance to music, good at dancing", "'dance'를 넣어 **enjoy / good at + 동명사** 문장을 써 봐. (5단어 이상)",
     "My sister is good at ___. / I enjoy ___ to K-pop.", "My sister is really good at dancing.", "82. good at + 동명사"),
 ],
))

# ---------------------------------------------------------------- 83
LESSONS.append(dict(
 n=83, part=12, part_title="비교 표현과 기타 문법", title="to부정사의 기초", src=f"{SRC12} · 83. to부정사의 기초, 확인 문제",
 objectives=["to + 동사원형 모양을 알고 to 뒤에 원형을 쓸 수 있어", "to부정사의 세 가지 뜻(~하는 것 / ~할 / ~하기 위해)을 문장에서 구별해", "enjoy + -ing, want + to부정사처럼 동사에 따라 뒤에 오는 모양이 다르다는 걸 알아"],
 cartoon=CART(83),
 cartoon_note="I want **to be** a scientist. (과학자가 **되는 것**을 원해 → 되고 싶어)\nI have a book **to read**. (**읽을** 책)\nI went to the library **to study**. (공부**하기 위해**)",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("어제 동명사(-ing)를 배웠지? 오늘은 또 다른 친구 **to부정사(to + 동사원형)**야. 하나의 모양인데 문장에 따라 '~하는 것', '~할', '~하기 위해' 세 가지 뜻이 돼!"),
  ]),
  sec("core", "핵심 개념: to + 동사원형의 세 가지 뜻", [
   table(["뜻", "예문", "해석"], [["~하는 것(명사)", "I want **to travel**. / **To learn** a language takes time.", "여행하는 것을 원한다(여행하고 싶다). / 언어를 배우는 것은 시간이 걸린다."], ["~할(앞 명사 꾸밈)", "I have homework **to do**. / I need something **to drink**.", "해야 할 숙제 / 마실 것"], ["~하기 위해(목적)", "We use a map **to find** the way.", "길을 찾기 위해 지도를 쓴다."]]),
   rule("to 뒤에는 무조건 동사원형!"),
   card("It is ~ to ...", "It is fun **to learn** English. (영어를 배우는 것은 재미있다)\nIt이 앞에서 자리를 잡고, 진짜 주어 to부정사는 뒤로!", "sky"),
  ]),
  sec("structure", "동명사 vs to부정사, 조동사와 구별", [
   table(["동명사를 쓰는 동사", "to부정사를 쓰는 동사"], [["enjoy, finish, practice", "want, decide, need, hope, plan"], ["I enjoy **swimming**.", "I want **to swim**."], ["She finished **reading**.", "We decided **to leave** early."]], title="동사마다 짝꿍이 달라"),
   table(["조동사 + 원형(to ✕)", "want + to + 원형"], [["I **can go**.", "I **want to go**."], ["You **should rest**.", "You **need to rest**."]], title="to가 있다? 없다?"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I want to be a scientist.", "나는 과학자가 되고 싶다.", "~하는 것(목적어)"),
   ex("I have a book to read.", "나는 읽을 책이 있다.", "~할(book 꾸밈)"),
   ex("I went outside to play soccer.", "나는 축구하러 밖에 나갔다.", "~하기 위해(목적)", level="apply"),
   ex("She studies hard to pass the test.", "그녀는 시험에 합격하기 위해 열심히 공부한다.", "목적", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("He wants to playing the piano.", "He wants to play the piano.", "to 뒤는 원형."),
   cmp("I want eating lunch.", "I want to eat lunch.", "want 뒤엔 to부정사."),
   cmp("I can to swim.", "I can swim.", "조동사 뒤엔 to ✕."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["to부정사 = to + 동사원형", "~하는 것 / ~할 / ~하기 위해", "enjoy·finish + -ing, want·decide·need + to부정사", "조동사 뒤엔 to ✕"]),
   motto("to 다음엔 언제나 원형!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  I want (to eat / eating) lunch.", ["to eat", "eating"], 0,
     "want 뒤에는 to부정사.", "want + to부정사"),
  short("basic", "괄호 안 단어를 알맞게 바꿔 써 봐.  I went outside ______ (play) soccer.  (축구하**기 위해**)", ["to play"],
     "목적 = to + 원형 play.", "목적의 to부정사"),
  fix("basic", "틀린 곳을 고쳐 문장을 다시 써 봐.  He wants to playing the piano.", ["He wants to play the piano."],
     "to 뒤에는 원형 play.", "to + 원형"),
  match("apply", "밑줄(대문자) to부정사의 뜻을 이어 봐.", ["I want TO TRAVEL.", "I need something TO DRINK.", "We use a map TO FIND the way."],
     {"I want TO TRAVEL.": "~하는 것", "I need something TO DRINK.": "~할", "We use a map TO FIND the way.": "~하기 위해"},
     ["~하는 것", "~할", "~하기 위해"],
     "여행하는 것(want의 목적어), 마실(것을 꾸밈), 찾기 위해(목적).", "to부정사 세 가지 뜻"),
  classify("apply", "빈칸에 동명사와 to부정사 중 무엇이 알맞은지 나눠 봐.", ["I enjoy ___ (swim).", "We decided ___ (leave) early.", "She finished ___ (read).", "I want ___ (travel).", "He practices ___ (dance)."],
     {"I enjoy ___ (swim).": "동명사(-ing)", "She finished ___ (read).": "동명사(-ing)", "He practices ___ (dance).": "동명사(-ing)", "We decided ___ (leave) early.": "to부정사", "I want ___ (travel).": "to부정사"},
     ["동명사(-ing)", "to부정사"],
     "enjoy·finish·practice는 -ing, decide·want는 to부정사.", "동명사 vs to부정사"),
  mc("apply", "\"She studies hard to pass the test.\"에서 to pass의 뜻은?", ["합격하는 것", "합격할", "합격하기 위해", "합격했던"], 2,
     "왜 공부해? → 합격하기 위해(목적).", "목적의 to부정사"),
  err("think", "다음 중 **틀린** 문장은?", ["I want to be a scientist.", "I have homework to do.", "I can to ride a bike.", "It is fun to learn English."], 2,
     "조동사 can 뒤엔 to ✕. I can ride a bike.", "조동사 vs to부정사"),
  ox("think", "\"I have a book to read.\"에서 to read는 book을 꾸며 '읽을 책'이라는 뜻이다.", True,
     "명사 뒤에서 꾸미는 to부정사 = ~할.", "~할(형용사 역할)"),
  short("think", "'**나는 과학자가 되고 싶다.**'를 영어로 써 봐.", ["I want to be a scientist."],
     "want + to be + a scientist.", "want to 문장", tiles=["I", "want", "to", "be", "a", "scientist."]),
 ],
 writing=[
  wr("scientist", "명사", "과학자", "a great scientist, become a scientist", "'scientist'를 넣어 **want to / hope to** 문장으로 꿈을 써 봐.",
     "I want to be a ___ scientist. / I hope to ___.", "I want to be a scientist and study the ocean.", "83. want to + 원형(~하는 것)"),
  wr("map", "명사", "지도", "look at a map, use a map", "'map'을 넣어 **to + 원형(~하기 위해)** 문장을 써 봐. (6단어 이상)",
     "We used a map to ___.", "We used a map to find the treasure.", "83. to부정사 = 목적(~하기 위해)"),
 ],
))

# ---------------------------------------------------------------- 84
LESSONS.append(dict(
 n=84, part=12, part_title="비교 표현과 기타 문법", title="현재완료의 기초 개념", src=f"{SRC12} · 84. 현재완료의 기초 개념, 확인 문제",
 objectives=["have/has + 과거분사(p.p.) 모양을 알고 주어에 맞게 have/has를 고를 수 있어", "현재완료가 과거 일을 지금과 연결한다는 걸 알고 경험(ever·never)·완료(just)·계속(for·since) 뜻을 구별해", "yesterday·ago처럼 끝난 과거 시점과는 과거시제를 쓰고, Have you ever ~? 질문과 대답을 할 수 있어"],
 cartoon=CART(84),
 cartoon_note="\"제주도 **가 본 적 있어**?\" **Have** you ever **visited** Jeju? — Yes, I **have**.\n\"어제 갔어.\" I **visited** Jeju **yesterday**. (yesterday엔 과거!)\n현재완료 = 과거 일이 **지금까지** 이어지는 느낌",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("6부에서 과거시제를 배웠지? 오늘은 중학교 문법으로 이어지는 **현재완료**를 처음 만나 보자. 과거에 한 일이 **지금과 연결**될 때 쓰는 시제야. 한 번에 다 외우지 말고 큰 그림만!"),
  ]),
  sec("core", "핵심 개념: have/has + 과거분사", [
   pat([("She", "주어"), ("has", "have/has"), ("finished", "과거분사(p.p.)"), ("her homework.", "나머지")], ko="그녀는 숙제를 끝냈다(지금 다 해 놓은 상태)."),
   rule("I·you·we·they → have / he·she·it → has + 과거분사"),
   table(["동사", "과거", "과거분사(p.p.)"], [["clean", "cleaned", "cleaned"], ["visit", "visited", "visited"], ["go", "went", "**gone**"], ["see", "saw", "**seen**"], ["eat", "ate", "**eaten**"], ["read", "read", "read"], ["do", "did", "**done**"], ["lose", "lost", "lost"]], title="과거분사 모음(규칙은 -ed, 불규칙은 외우기)"),
  ]),
  sec("structure", "세 가지 뜻, 과거시제와 차이", [
   table(["뜻", "자주 쓰는 말", "예문"], [["경험(~해 본 적 있다)", "ever, never, before", "I **have visited** Jeju. / Have you **ever** eaten sushi?"], ["완료·결과(막 ~했다)", "just, already", "She **has just arrived**. / I **have lost** my key. (지금 없음)"], ["계속(~해 왔다)", "for + 기간, since + 시작점", "We **have lived** here **for** five years. / He has known her **since** 2020."]]),
   table(["과거시제", "현재완료"], [["I **visited** Busan **yesterday**. (어제라는 지난 때)", "I **have visited** Busan. (가 본 경험이 지금 있음)"], ["yesterday, last year, ago ○", "yesterday, last year, ago ✕"]], title="과거 vs 현재완료"),
   table(["종류", "모양", "예"], [["부정", "have/has + not + p.p.", "He **has not finished** his work."], ["의문", "Have/Has + 주어 + p.p. ~?", "**Have** they **finished** lunch?"], ["대답", "Yes, 주어 + have/has. / No, 주어 + haven't/hasn't.", "Yes, they have."]]),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("I have seen that movie.", "나는 그 영화를 본 적이 있다.", "경험"),
   ex("She has just arrived.", "그녀는 방금 도착했다.", "완료(just)"),
   ex("We have lived here for five years.", "우리는 여기서 5년 동안 살아 왔다.", "계속(for)", level="apply"),
   ex("Have you ever eaten sushi? — No, I haven't.", "초밥 먹어 본 적 있니? — 아니.", "의문·대답", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("I have seen him yesterday.", "I saw him yesterday.", "yesterday엔 과거시제."),
   cmp("She have finished her homework.", "She has finished her homework.", "she → has."),
   cmp("I have went there.", "I have been there.", "have 뒤엔 과거분사(go의 '가 본 적 있다'는 have been)."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["현재완료 = have/has + 과거분사", "경험(ever·never) / 완료(just) / 계속(for·since)", "yesterday·ago·last ~ 와는 과거시제", "Have/Has + 주어 + p.p.? — Yes, I have. / No, I haven't."]),
   motto("과거가 지금까지 이어지면 have + p.p.!"),
  ]),
 ],
 questions=[
  mc("basic", "알맞은 것은?  She (have / has) finished her homework.", ["have", "has"], 1,
     "She(3인칭 단수) → has.", "have / has"),
  short("basic", "과거분사를 써 봐.  go → ______", ["gone"],
     "go - went - gone.", "과거분사"),
  short("basic", "빈칸을 채워 봐. (나는 그 책을 읽어 **본 적이 있다**.)  I ______ that book.  (두 단어)", ["have read"],
     "경험 = have + 과거분사 read.", "현재완료 경험"),
  classify("apply", "현재완료의 뜻으로 나눠 봐.", ["I have visited Jeju before.", "She has just finished lunch.", "We have lived here for three years.", "Have you ever seen a whale?", "He has known her since 2020."],
     {"I have visited Jeju before.": "경험", "Have you ever seen a whale?": "경험", "She has just finished lunch.": "완료", "We have lived here for three years.": "계속", "He has known her since 2020.": "계속"},
     ["경험", "완료", "계속"],
     "before·ever는 경험, just는 완료, for·since는 계속.", "현재완료 뜻 구별"),
  mc("apply", "현재완료(계속)와 어울리는 말은?  We have lived here (     ) two years.", ["for", "yesterday", "ago", "last"], 0,
     "two years(기간) → for.", "for + 기간"),
  fix("apply", "틀린 곳을 고쳐 문장을 다시 써 봐.  I have seen him yesterday.", ["I saw him yesterday."],
     "yesterday(끝난 과거)엔 과거시제 saw.", "yesterday → 과거시제"),
  short("think", "의문문으로 바꿔 써 봐.  They have finished lunch. → ______", ["Have they finished lunch?"],
     "Have를 주어 앞으로.", "현재완료 의문문", tiles=["Have", "they", "finished", "lunch?"]),
  err("think", "다음 중 **틀린** 문장은?", ["I have seen that movie.", "She has just arrived.", "We have visited Busan last year.", "He has not finished his work."], 2,
     "last year(끝난 과거)엔 과거시제: We visited Busan last year.", "현재완료 + 과거 시점 ✕"),
  ox("think", "\"I have lost my key.\"는 열쇠를 잃어버려서 지금도 없다는 느낌을 준다.", True,
     "현재완료 결과: 과거에 잃어버린 일이 지금(없음)과 연결돼.", "현재완료 결과"),
 ],
 writing=[
  wr("ever", "부사", "(지금까지) 한 번이라도", "Have you ever ~?", "'ever'를 넣어 **Have you ever + 과거분사 ~?** 질문과 짧은 대답을 써 봐.",
     "Have you ever ___ a ___? — Yes, I have. / No, I haven't.", "Have you ever seen a shooting star? No, I haven't.", "84. 현재완료 경험(Have you ever ~?)"),
  wr("since", "전치사", "~부터, ~이래로", "since 2020, since last year", "'since'를 넣어 **have/has + 과거분사** 계속 문장을 써 봐.",
     "I have ___ since I was ___. / We have lived here since ___.", "I have known my best friend since I was five.", "84. 현재완료 계속(since)"),
 ],
))

# ---------------------------------------------------------------- 85
LESSONS.append(dict(
 n=85, part=12, part_title="비교 표현과 기타 문법", title="문장 5형식 기초 이해", src=f"{SRC12} · 85. 문장 5형식 기초 이해, 단원 종합 확인",
 objectives=["S·V·O·C 배열로 1~5형식을 구별할 수 있어", "4형식(누구에게 + 무엇을)과 5형식(목적어 + 목적어를 설명하는 보어)을 알아", "수식어(M)는 형식에 넣지 않는다는 걸 알고 마지막 정리를 할 수 있어"],
 cartoon=CART(85),
 cartoon_note="1형식 Birds fly. (S V)\n2형식 She is happy. (S V C)\n3형식 I like apples. (S V O)\n4형식 He gave me a book. (S V IO DO)\n5형식 They made me captain. (S V O C)\n🎉 85주제 완주!",
 sections=[
  sec("intro", "오늘 배울 내용", [
   t("드디어 **85번째 마지막 주제**야! 78번에서 문장을 S·V·O·C·M 블록으로 나눴지? 영어 문장은 이 블록이 놓이는 모양에 따라 **다섯 가지 형식**으로 나눌 수 있어."),
  ]),
  sec("core", "핵심 개념: 다섯 형식 한눈에", [
   table(["형식", "뼈대", "예문", "포인트"], [["1형식", "S + V", "Birds fly. / The sun rises.", "주어와 동사만으로 완성"], ["2형식", "S + V + C", "She is kind. / He became a doctor. / The soup smells good.", "C가 주어를 설명"], ["3형식", "S + V + O", "I like music. / I read a story.", "O = 무엇을/누구를"], ["4형식", "S + V + IO + DO", "Mom gave me a present.", "누구에게(IO) + 무엇을(DO)"], ["5형식", "S + V + O + C", "We call him Tom. / The news made me happy.", "C가 목적어를 설명"]]),
   rule("수식어(M)는 형식을 바꾸지 않아!"),
  ]),
  sec("structure", "헷갈리는 것 구별하기", [
   table(["문장", "형식", "이유"], [["Birds fly **in the sky**.", "1형식", "in the sky는 수식어"], ["She **is** kind.", "2형식", "kind = She의 상태(주격 보어)"], ["She **likes** him.", "3형식", "him = 좋아하는 대상(목적어)"], ["Dad bought **me** **a bike**.", "4형식", "나에게(IO) + 자전거를(DO)"], ["They painted **the door** **blue**.", "5형식", "the door = blue 상태(목적격 보어)"]]),
   card("4형식 ↔ 3형식", "Mom gave **me** a present. (4형식)\n= Mom gave a present **to me**. (3형식, to me는 수식어)", "sky"),
   card("2형식 동사", "be, become, look, feel, smell, seem 뒤에는 형용사(보어)!\nThe soup smells **good**. (goodly ✕) / You look **happy**.", "amber"),
  ]),
  sec("examples", "예문으로 확인하기", [
   ex("My baby sleeps.", "우리 아기는 잔다.", "1형식 S V"),
   ex("The sky became dark.", "하늘이 어두워졌다.", "2형식 S V C"),
   ex("My uncle sent me a letter.", "삼촌은 나에게 편지를 보내셨다.", "4형식 S V IO DO", level="apply"),
   ex("We found the movie interesting.", "우리는 그 영화가 재미있다는 걸 알았다.", "5형식 S V O C", level="apply"),
  ]),
  sec("compare", "자주 하는 실수", [
   cmp("She reads books in the library. → 수식어까지 넣어 다른 형식", "She reads books. = 3형식", "in the library는 수식어."),
   cmp("He is a teacher. → a teacher = 목적어", "a teacher = 주격 보어(2형식)", "be동사 뒤는 보어."),
   cmp("The soup smells well.", "The soup smells good.", "2형식 보어는 형용사."),
  ]),
  sec("summary", "핵심 정리", [
   pts(["1형식 S V / 2형식 S V C / 3형식 S V O", "4형식 S V IO DO (누구에게 무엇을)", "5형식 S V O C (C가 목적어를 설명)", "수식어(M)는 형식에 넣지 않아"]),
   motto("블록 모양만 보면 형식이 보인다! 85주제 완주 축하해!"),
  ]),
 ],
 questions=[
  match("basic", "문장과 형식을 이어 봐.", ["Birds fly.", "She is happy.", "I like apples.", "He gave me a book.", "They made me captain."],
     {"Birds fly.": "1형식", "She is happy.": "2형식", "I like apples.": "3형식", "He gave me a book.": "4형식", "They made me captain.": "5형식"},
     ["1형식", "2형식", "3형식", "4형식", "5형식"],
     "S V / S V C / S V O / S V IO DO / S V O C.", "5형식 구별"),
  mc("basic", "\"The sky became dark.\"에서 보어는?", ["The sky", "became", "dark", "없음"], 2,
     "dark가 하늘의 상태를 설명하는 주격 보어(2형식).", "주격 보어"),
  short("basic", "\"Kevin opened the window.\"에서 목적어를 찾아 써 봐.", ["the window"],
     "무엇을 열었어? → the window (3형식).", "목적어 찾기"),
  classify("apply", "\"Dad bought me a bike.\"의 블록을 나눠 봐.", ["Dad", "bought", "me", "a bike"],
     {"Dad": "S 주어", "bought": "V 동사", "me": "IO 누구에게", "a bike": "DO 무엇을"},
     ["S 주어", "V 동사", "IO 누구에게", "DO 무엇을", "C 보어"],
     "누구에게(me) + 무엇을(a bike) 사 줬는지 → 4형식.", "4형식 분석"),
  mc("apply", "\"They painted the door blue.\"에서 목적격 보어는?", ["They", "painted", "the door", "blue"], 3,
     "blue가 목적어 the door의 상태를 설명 → 5형식.", "목적격 보어"),
  mc("apply", "\"She reads books in the library.\"는 몇 형식일까?", ["1형식", "2형식", "3형식", "4형식"], 2,
     "She(S) reads(V) books(O) + 수식어 in the library → 3형식.", "수식어 빼고 형식 보기"),
  err("think", "설명이 **틀린** 것은?", ["\"He is a teacher.\"의 a teacher는 주격 보어다.", "\"The teacher gave the class homework.\"는 4형식이다.", "\"We found the movie interesting.\"는 3형식이다.", "\"My baby sleeps.\"는 1형식이다."], 2,
     "the movie(O) + interesting(C, 목적어를 설명) → 5형식.", "5형식 판단"),
  ox("think", "\"The soup smells good.\"에서 good은 수프의 상태를 설명하는 보어라서 2형식이다.", True,
     "smell 뒤 형용사 good = 주격 보어 → 2형식.", "2형식 동사"),
  short("think", "4형식 문장을 to를 써서 3형식으로 바꿔 써 봐.  Mom gave me a present. → Mom gave a present ______.", ["to me"],
     "누구에게를 뒤로 보내면 to me.", "4형식 → 3형식"),
 ],
 writing=[
  wr("smell", "동사", "냄새가 나다, 냄새를 맡다", "smell good, smell sweet", "'smell'을 넣어 **2형식(S + V + 형용사 보어)** 문장을 써 봐.",
     "The ___ smells ___.", "The fresh bread smells sweet and warm.", "85. 2형식 S + V + C"),
  wr("message", "명사", "메시지, 전하는 말", "send a message, a text message", "'message'를 넣어 **4형식(누구에게 + 무엇을)** 문장을 써 봐.",
     "I sent my ___ a message.", "I sent my grandma a thank-you message.", "85. 4형식 S + V + IO + DO"),
 ],
))

if __name__ == "__main__":
    seen = set()
    import grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9, grammar_p10, grammar_p11
    for M in (grammar_p2b_p3, grammar_p4, grammar_p5, grammar_p6, grammar_p7, grammar_p8, grammar_p9, grammar_p10, grammar_p11):
        for L in M.LESSONS: check_lesson(L, seen)
    for L in LESSONS: check_lesson(L, seen)
    print("ok", [L["n"] for L in LESSONS])
