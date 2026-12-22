# 정보 9~10주차 4회차(17~20회차, 2/16~2/25). 25주 계획안(12/18 지향 승인).
#  - 9주차 = 원자료 8주차(조합 / 함수·조합 탐색). D:\study\정보\시윤_정보_7-8주차_상세학습자료_및_예시문제.docx
#  - 10주차(19·20회차) = 복습·통과 2(새로 만듦): 경우의 수 / 함수로 경우 만들기.
# 고친 점: r! 기호 대신 3×2×1처럼 곱으로. 재귀·itertools는 쓰지 않음.
from info_w1_2 import mc, short, classify, ox, match, order

LESSONS = []

# ───────────────────────── 9주차 1회차(17회차): 조합 ─────────────────────────
LESSONS.append(dict(
    n=17, week=9, kind="math", part_title="조합", title="순서는 상관없이 누가 뽑혔나",
    src="7~8주차 자료 8주차 1회차",
    objectives=["순서를 바꿔도 같은 결과인 '조합'을 순열과 구별할 수 있어", "순서 있게 센 다음 같은 팀이 몇 번 겹쳤는지로 나눠서 조합을 셀 수 있어", "'A를 넣은 팀 / 안 넣은 팀'으로 나눠서 빠짐없이 나열할 수 있어"],
    sections=[
        dict(key="concept", title="1. 팀은 순서가 없어", blocks=[
            dict(t="story", body="A, B, C 중 두 명이 **같이 청소 당번**을 해. A와 B가 뽑힌 거나 B와 A가 뽑힌 거나 **같은 당번**이지?\n이렇게 **누가 뽑혔는지만** 보고 순서는 상관없는 걸 **조합**이라고 해."),
            dict(t="table", head=["", "순열", "조합"], rows=[
                ["보는 것", "누가 **어느 자리**에", "누가 **뽑혔나**"], ["AB와 BA", "다른 결과", "**같은 결과**"], ["예", "회장·부회장, 1·2등", "대표 2명, 모둠, 당번"],
            ]),
            dict(t="rule", body="\"뽑는다\"는 말만 보고 정하면 안 돼. **역할이나 순서가 있는지**를 봐!"),
        ]),
        dict(key="concept", title="2. 순서 있게 센 다음 나누기", blocks=[
            dict(t="img", src="/info/17_comb.svg", caption="A~D 중 2명: 순서 있게 세면 12가지인데, 같은 팀이 두 번씩(AB·BA) 들어 있어서 12 ÷ 2 = 6팀"),
            dict(t="text", body="A, B, C, D, E 중 **2명 팀**: 순서 있게 5×4 = 20, 같은 팀이 2번씩 → 20 ÷ 2 = **10팀**\n**3명 팀**은? 순서 있게 5×4×3 = 60. 같은 세 명(A, B, C)을 줄 세우는 방법이 3×2×1 = 6가지라 6번씩 겹쳐 → 60 ÷ 6 = **10팀**"),
            dict(t="rule", body="조합 = 순서 있게 센 수 ÷ (뽑힌 사람끼리 줄 세우는 수)\n2명이면 ÷2, 3명이면 ÷(3×2×1)"),
        ]),
        dict(key="concept", title="3. 빠짐없이 나열하기", blocks=[
            dict(t="text", body="A, B, C, D, E 중 3명 팀을 다 써 보자. **A가 들어간 팀 / 안 들어간 팀**으로 나누면 빠뜨리지 않아.\n· A 포함: ABC ABD ABE ACD ACE ADE (6팀)\n· A 없음: BCD BCE BDE CDE (4팀)\n→ 10팀 ⭕ 계산과 같아!"),
            dict(t="card", tone="sky", title="나열 규칙", body="팀 안 글자를 **알파벳 순서**로만 쓰면 BA 같은 중복이 안 생겨. (다음 시간 코드에서 쓰는 비밀!)"),
            dict(t="card", tone="amber", title="조건이 있으면 빼기", body="A~F 6명 중 3명 팀, 단 **A와 B가 같이 있으면 안 돼**.\n전체: 6×5×4 ÷ 6 = 20팀 → A, B가 같이 있는 팀: 나머지 한 명만 C~F에서 → 4팀 → 20 - 4 = **16팀**"),
        ]),
        dict(key="example", title="같이 풀어 보기", blocks=[
            dict(t="steps", q="A, B, C, D, E 중 2명을 뽑는데 **A 또는 B 중 적어도 한 명**은 꼭 들어가야 해. 몇 팀?", steps=[
                "바로 세면 헷갈려. **전체에서 빼기**로 가자.",
                "전체 2명 팀: 5×4 ÷ 2 = 10팀",
                "A도 B도 없는 팀: C, D, E 중 2명 → 3×2 ÷ 2 = 3팀 (CD, CE, DE)",
                "10 - 3 = **7팀**",
                "나열로 검산: AB AC AD AE BC BD BE → 7팀 ⭕",
            ], answer="7팀"),
        ]),
    ],
    questions=[
        classify("순열(순서·역할 있음)인지 조합(누가 뽑혔나만)인지 나눠 봐.", ["학급 대표 2명 뽑기", "학급 대표와 부대표 한 명씩 뽑기", "책 3권을 책꽂이에 꽂는 순서", "과학 모둠에 들어갈 4명 정하기", "달리기 1·2·3위 정하기"],
                 ["순열", "조합"], {"학급 대표 2명 뽑기": "조합", "학급 대표와 부대표 한 명씩 뽑기": "순열", "책 3권을 책꽂이에 꽂는 순서": "순열", "과학 모둠에 들어갈 4명 정하기": "조합", "달리기 1·2·3위 정하기": "순열"},
                 "역할(대표·부대표), 순서(꽂는 순서, 순위)가 있으면 순열. 대표 2명·모둠처럼 같은 사람들이면 같은 결과인 건 조합.", "사례 분류: 순열·조합"),
        short("A, B, C, D, E 중 **2명 팀**은 몇 팀?", ["10"], "순서 있게 5×4 = 20, 같은 팀이 2번씩 → 20 ÷ 2 = 10.", "조합 세기"),
        short("A, B, C, D, E 중 **3명 팀**은 몇 팀?", ["10"], "순서 있게 5×4×3 = 60, 같은 세 명을 줄 세우는 6가지로 나눠 → 10. 'A 포함 6 + A 없음 4'로도 검산돼.", "조합 세기", level="apply"),
        mc("A, B, C, D 중 2명을 뽑을 때 ① 회장·부회장으로 뽑는 방법 ② 역할 없는 2명 팀으로 뽑는 방법은 각각 몇 가지?", ["① 12 ② 12", "① 12 ② 6", "① 6 ② 12", "① 16 ② 8"], 1,
           "① 4×3 = 12(AB와 BA가 달라). ② 같은 두 사람이면 같은 팀이라 12 ÷ 2 = 6.", "순열과 조합 비교", level="apply"),
        ox("A~E 중 3명 팀의 수는 5×4×3 = 60팀이다.", False, "60은 순서까지 센 수야. 같은 세 명이 3×2×1 = 6번씩 겹쳐 있어서 60 ÷ 6 = 10팀. 그래서 X.", "나누는 이유"),
        mc("지아가 A, B, C, D 중 2명 팀을 이렇게 나열했어. **무엇이 잘못됐을까?**\n\nAB, AC, AD, BA, BC, BD, CD → 7팀", ["AB는 A가 앞에 있어서 빼야 해. 6팀이야", "BA는 AB와 같은 팀이라 두 번 셌어. 6팀이야", "CA, DA도 써야 빠짐이 없어. 9팀이야", "팀을 하나씩 다 적었으니 잘못된 게 없어. 7팀이야"], 1,
           "팀은 순서가 없어서 BA = AB야. 글자를 알파벳 순서로만 쓰면 중복이 안 생겨: AB AC AD BC BD CD → 6팀.", "오류 찾기: 중복 나열"),
        short("A~F 6명 중 3명 팀을 만드는데, **A와 B가 같은 팀이면 안 돼**. 가능한 팀은 몇 팀?", ["16"], "전체 6×5×4 ÷ 6 = 20팀. A, B가 같이 있는 팀은 나머지 한 명만 C~F 중 고르니 4팀. 20 - 4 = 16.", "전체에서 빼기", level="think"),
        match("상황과 알맞은 식을 이어 봐.", ["5명 중 2명 팀", "5명 중 회장·부회장", "5명 중 3명 팀", "5명 모두 한 줄로"], ["5×4×3÷(3×2×1)", "5×4×3×2×1", "5×4÷2", "5×4"],
              {"5명 중 2명 팀": "5×4÷2", "5명 중 회장·부회장": "5×4", "5명 중 3명 팀": "5×4×3÷(3×2×1)", "5명 모두 한 줄로": "5×4×3×2×1"},
              "역할·순서 있으면 곱하기만, 팀이면 같은 사람끼리 줄 세우는 수로 나누기.", "식 고르기", level="apply"),
        mc("AI에게 'A~E에서 2명을 뽑는데 A 또는 B가 적어도 한 명 들어가는 팀 수'를 물었더니 \"A가 들어간 팀 4개 + B가 들어간 팀 4개 = 8팀\"이라고 했어. 무엇이 잘못됐을까?", ["A가 들어간 팀은 5개야", "AB 팀을 두 번 셌어. 7팀이 맞아", "B가 들어간 팀은 3개라서 7팀이야", "AI 말이 맞아"], 1,
           "A 팀 {AB, AC, AD, AE}와 B 팀 {AB, BC, BD, BE}에 **AB가 둘 다** 들어 있어. 겹친 1개를 빼면 7팀. 합집합 세기에서 배운 '겹치면 빼기'야!\nAI 풀이도 **직접 나열해 검산**하면 실수가 보여.", "AI 답 확인: 겹침", level="think"),
    ],
    writing=[
        dict(kind="think", prompt="\"네 명 중 두 명을 뽑아 발표한다.\" 이 문장만 보고 순열인지 조합인지 **정할 수 있을까?** 발표 **순서를 정하는 경우**와 **정하지 않는 경우**로 나눠서, 각각 몇 가지인지와 이유를 설명해 봐.",
             rubric="① 문장만으로는 정할 수 없다(순서가 있는지 정보가 없다) ② 순서를 정하면 순열 4×3 = 12 ③ 둘이 함께 발표(순서 없음)면 조합 12 ÷ 2 = 6 ④ 왜 다른지(AB와 BA가 같은가) 설명. 숨은 조건을 찾는 문제라 ①이 핵심.",
             example="문장만으로는 정할 수 없어. 첫 번째·두 번째 발표 순서를 정하면 AB와 BA가 달라서 4×3 = 12가지야. 그냥 두 명이 같이 발표하면 AB와 BA가 같은 팀이라 12 ÷ 2 = 6가지야."),
    ],
))

# ───────────────────────── 9주차 2회차(18회차): 함수와 조합 만들기 ─────────────────────────
LESSONS.append(dict(
    n=18, week=9, kind="python", part_title="함수", title="함수로 묶고, 겹치지 않게 팀 만들기",
    src="7~8주차 자료 8주차 2회차",
    objectives=["def로 함수를 만들고 return으로 결과를 돌려받을 수 있어", "print와 return의 차이(None이 나오는 이유)를 설명할 수 있어", "j를 i+1부터 시작해서 겹치지 않는 팀(조합)을 모두 만들 수 있어"],
    sections=[
        dict(key="concept", title="1. 함수: 이름 붙인 일꾼", blocks=[
            dict(t="story", body="라면 끓이기를 매번 \"물 붓고, 끓이고, 면 넣고…\"라고 말하면 힘들지? \"라면 끓여 줘!\" 한마디면 되게 **이름을 붙여 두는 것**이 함수야."),
            dict(t="code", code="def add(a, b):\n    result = a + b\n    return result\n\nanswer = add(3, 5)\nprint(answer)\nprint(add(10, 20) * 2)", run=True),
            dict(t="table", head=["말", "뜻", "위 코드에서"], rows=[
                ["def", "함수를 만든다", "def add(a, b):"], ["매개변수", "함수가 받을 값의 **이름**", "a, b"], ["인수", "부를 때 실제로 넣는 **값**", "3, 5"], ["return", "결과를 부른 곳으로 **돌려준다**", "return result"],
            ]),
        ]),
        dict(key="concept", title="2. print와 return은 달라", blocks=[
            dict(t="code", code="def show_total(a, b):\n    print(a + b)\n\ndef get_total(a, b):\n    return a + b\n\nx = show_total(2, 5)\ny = get_total(2, 5)\nprint(x)\nprint(y)", run=True, note="x에는 뭐가 들어갔을까?"),
            dict(t="card", tone="amber", title="None이 나오는 이유", body="show_total은 화면에 7을 **보여 주기만** 하고 아무것도 돌려주지 않아. 돌려준 게 없으면 파이썬은 **None**(없음)을 줘.\n결과를 다음 계산에 쓰려면 꼭 **return**!"),
        ]),
        dict(key="concept", title="3. 겹치지 않게 팀 만들기: j는 i+1부터", blocks=[
            dict(t="text", body="지난 시간 '알파벳 순서로만 쓰면 중복이 안 생긴다'를 기억해? 코드로는 **앞에서 고른 것보다 뒤에 있는 것만** 고르면 돼. 칸 번호로 말하면 j는 **i+1부터**!"),
            dict(t="code", code="items = ['A', 'B', 'C', 'D']\npairs = []\nfor i in range(len(items)):\n    for j in range(i + 1, len(items)):\n        pairs.append(items[i] + items[j])\nprint(pairs)\nprint(len(pairs))", run=True),
            dict(t="img", src="/info/18_ij.svg", caption="i가 A(0)일 때 j는 1~3, i가 B(1)일 때 j는 2~3 … 뒤쪽만 보니까 BA가 안 생겨."),
            dict(t="code", title="함수로 묶기", code="def make_pairs(items):\n    result = []\n    for i in range(len(items)):\n        for j in range(i + 1, len(items)):\n            result.append(items[i] + items[j])\n    return result\n\nprint(make_pairs(['A', 'B', 'C']))\nprint(len(make_pairs(['A', 'B', 'C', 'D', 'E'])))", run=True, note="함수 하나로 사람 수가 달라도 다시 쓸 수 있어. 5명이면 10팀!"),
        ]),
        dict(key="example", title="같이 풀어 보기", blocks=[
            dict(t="steps", q="A~E 중 2명 팀을 만들되 **A와 D는 같은 팀이 될 수 없어**. 함수로 만들어 보자.", steps=[
                "먼저 조건 없이 모든 팀을 만들어(make_pairs와 같아): 10팀",
                "팀마다 A와 D가 **둘 다** 들어 있는지 확인: `'A' in team and 'D' in team`",
                "그런 팀이 **아닐 때만** 담기: `if not ('A' in team and 'D' in team):`",
                "AD 한 팀만 빠져서 **9팀**",
            ], answer="9팀"),
            dict(t="code", code="def valid_pairs(items):\n    result = []\n    for i in range(len(items)):\n        for j in range(i + 1, len(items)):\n            team = items[i] + items[j]\n            if not ('A' in team and 'D' in team):\n                result.append(team)\n    return result\n\nteams = valid_pairs(['A', 'B', 'C', 'D', 'E'])\nprint(teams)\nprint(len(teams))", run=True),
        ]),
    ],
    questions=[
        short("이 코드는 무엇을 출력할까? (숫자만)\n\ndef twice(number):\n    return number * 2\n\nx = twice(6)\nprint(x + 1)", ["13"], "twice(6)은 12를 돌려줘. 12 + 1 = 13.", "return"),
        mc("이 코드가 출력하는 것을 **순서대로** 고르면?\n\ndef show_total(a, b):\n    print(a + b)\n\ndef get_total(a, b):\n    return a + b\n\nx = show_total(2, 5)\ny = get_total(2, 5)\nprint(x)\nprint(y)", ["7 / None / 7", "7 / 7", "None / 7", "7 / 7 / 7"], 0,
           "show_total을 부를 때 화면에 7이 먼저 나와. x에는 돌려준 게 없어서 None, y에는 7. 그래서 7, None, 7.", "print와 return", level="apply"),
        match("def add(a, b): return a + b 를 add(3, 5)로 불렀어. 알맞게 이어 봐.", ["a, b", "3, 5", "return a + b", "def"], ["함수를 만든다", "결과 8을 돌려준다", "매개변수(받을 값의 이름)", "인수(실제로 넣는 값)"],
              {"a, b": "매개변수(받을 값의 이름)", "3, 5": "인수(실제로 넣는 값)", "return a + b": "결과 8을 돌려준다", "def": "함수를 만든다"}, "이름(매개변수)과 값(인수)을 구별해 봐.", "함수 용어"),
        ox("return이 없는 함수의 결과를 변수에 담으면 그 변수에는 None이 들어간다.", True, "돌려준 게 없으면 None(없음). 그래서 O.", "None"),
        short("items = ['A', 'B', 'C', 'D']일 때 `for j in range(i + 1, len(items))`로 만든 팀은 몇 개? (숫자만)", ["6"], "AB AC AD BC BD CD → 6팀. 4×3 ÷ 2 = 6과 같아.", "i+1부터", level="apply"),
        classify("items = ['A', 'B', 'C']로 i, j 두 for를 돌려 짝을 만들 때, j의 범위(와 조건)에 따라 **짝이 몇 개** 나오는지 나눠 봐.", ["range(i + 1, 3)", "range(3) (조건 없음)", "range(i, 3)", "range(3) + if i != j"],
                 ["3개", "6개", "9개"], {"range(i + 1, 3)": "3개", "range(3) (조건 없음)": "9개", "range(i, 3)": "6개", "range(3) + if i != j": "6개"},
                 "i+1부터 → AB AC BC 3개(조합). 0부터 조건 없이 → AA까지 9개. i부터 → AA BB CC가 끼어 6개. i != j → AB와 BA가 둘 다 있어 6개(순열).", "사례 분류: j 범위", level="think"),
        mc("팀 목록을 만들어 개수를 세려는데 오류가 나. **이유는?**\n\ndef make_pairs(items):\n    for i in range(len(items)):\n        for j in range(i + 1, len(items)):\n            print(items[i], items[j])\n\nteams = make_pairs(['A', 'B', 'C'])\nprint(len(teams))",
           ["range(i + 1, ...) 때문에 짝이 하나도 안 만들어져", "함수가 print만 하고 return을 안 해서 teams가 None이야", "items에 글자를 넣으면 for가 돌지 않아서 멈춰", "len은 숫자에만 쓰는데 teams는 글자라서 안 돼"], 1,
           "화면에는 팀이 보이지만 돌려준 게 없어서 teams는 None이고, None의 길이는 셀 수 없어. result 리스트에 담아 return해야 해.", "오류 찾기: return 빠짐"),
        order("겹치지 않는 2명 팀을 만들어 돌려주는 함수야. 줄을 순서대로 놓아 봐.",
              ["def make_pairs(items):", "result = []", "for i in range(len(items)):", "for j in range(i + 1, len(items)):", "result.append(items[i] + items[j])", "return result"],
              ["return result", "for j in range(i + 1, len(items)):", "def make_pairs(items):", "result.append(items[i] + items[j])", "result = []", "for i in range(len(items)):"],
              "함수 만들기 → 빈 리스트 → 첫 사람 → 뒤쪽 사람만 → 담기 → 다 끝나고 돌려주기. return이 for 안에 있으면 한 팀만 담고 끝나 버려!", "함수 코드 순서"),
        mc("AI가 2명 팀을 만드는 함수를 짰는데 j를 `range(i, len(items))`로 썼어. ['A', 'B', 'C']를 넣었을 때 **잘못 끼어든 팀**은?", ["AB", "AC", "AA", "BC"], 2,
           "j가 i부터 시작하면 자기 자신과 짝이 돼서 AA, BB, CC가 끼어들어. i+1부터여야 해.\n결과 개수(6개)를 예상(3×2÷2 = 3개)과 비교하면 AI 코드가 틀린 걸 바로 알 수 있어!", "AI 코드 확인: 범위", level="think"),
    ],
    writing=[
        dict(kind="code", prompt="정수 n을 입력받아, 1~n에서 **서로 다른 두 수를 순서 없이**(조합) 골랐을 때 **합이 짝수**인 짝의 개수를 돌려주는 함수 `count_even(n)`을 만들고, 그 결과를 출력해 봐. n=6이면 6개야((1,3) (1,5) (3,5) (2,4) (2,6) (4,6)).",
             starter="def count_even(n):\n    count = 0\n    # 여기를 채워 봐\n    return count\n\nn = int(input())\nprint(count_even(n))\n",
             tests=[dict(input="6", output="6"), dict(input="4", output="2"), dict(input="5", output="4"), dict(input="1", output="0")],
             example="def count_even(n):\n    count = 0\n    for a in range(1, n + 1):\n        for b in range(a + 1, n + 1):\n            if (a + b) % 2 == 0:\n                count += 1\n    return count\n\nn = int(input())\nprint(count_even(n))",
             rubric="테스트 4개 통과 = 정답. b를 a + 1부터 시작해 순서만 다른 짝을 안 셌는지(순서 있게 세면 n=6에서 12가 나옴). return으로 돌려줬는지."),
        dict(kind="code", prompt="정수 n을 입력받아, 사람 n명 중 **3명 팀(순서 없음)**이 몇 팀인지 for 세 개로 직접 세서 출력해 봐. n=5면 10팀이야. (i < j < k가 되게 범위를 정하는 게 비밀!)",
             starter="n = int(input())\ncount = 0\n",
             tests=[dict(input="5", output="10"), dict(input="3", output="1"), dict(input="6", output="20"), dict(input="2", output="0")],
             example="n = int(input())\ncount = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        for k in range(j + 1, n):\n            count += 1\nprint(count)",
             rubric="테스트 4개 통과 = 정답. j는 i + 1부터, k는 j + 1부터인지. 계산식(n×(n-1)×(n-2)÷6)으로 해도 답은 맞지만, 이번 목표는 반복으로 직접 만들기라 반복 풀이도 해 보게 하기."),
    ],
))

# ───────────────────────── 10주차 1회차(19회차): 복습·통과 2 — 경우의 수 ─────────────────────────
LESSONS.append(dict(
    n=19, week=10, kind="math", part_title="복습·통과 2", title="경우의 수 한 번에 정리",
    src="새로 만듦(25주안 10주차 복습·통과 2: 11·13·15·17회차 누적)",
    objectives=["더하기·곱하기·순열·조합·빼기 중 알맞은 방법을 골라 셀 수 있어", "작은 경우를 나열해서 계산을 검산할 수 있어", "틀린 풀이의 이유를 한 문장으로 말할 수 있어"],
    sections=[
        dict(key="concept", title="1. 세기 전에 묻는 질문 4개", blocks=[
            dict(t="story", body="경우의 수는 공식을 고르는 게 아니라 **질문을 던지는 것**이야. 이번 주는 6~9주차에 배운 걸 한 번에 꿰는 **통과 주**! 💪"),
            dict(t="points", items=["**한 갈래만** 골라? 아니면 **차례로 다** 골라? → 더하기 / 곱하기", "앞에서 고른 걸 **또 쓸 수** 있어? → 없으면 하나씩 줄어", "**순서(자리·역할)**가 바뀌면 다른 결과야? → 순열 / 아니면 조합(나누기)", "**겹치거나 '~하면 안 돼'**가 있어? → 빼기"]),
            dict(t="table", head=["도구", "예", "회차"], rows=[
                ["겹치면 빼기", "2의 배수 또는 3의 배수: 10 + 6 - 3", "11·13"], ["곱의 법칙", "상의 2 × 하의 3", "13"], ["순열", "4명 중 회장·부회장: 4×3", "15"], ["조합", "5명 중 2명 팀: 5×4÷2", "17"], ["전체에서 빼기", "붙지 않게 줄 세우기: 24 - 12", "15·17"],
            ]),
        ]),
        dict(key="concept", title="2. 통과 조건", blocks=[
            dict(t="points", items=["**작은 경우를 나열해서 검산**한다(계산과 나열이 같아야 해)", "틀린 풀이에서 **왜 틀렸는지 한 문장**으로 말한다", "\"항상 그렇다\"는 말에 **반례**를 만든다"]),
        ]),
        dict(key="example", title="같이 풀어 보기", blocks=[
            dict(t="steps", q="남학생 3명, 여학생 2명 중 2명을 대표로 뽑아(역할 없음). **여학생이 적어도 한 명** 들어가는 경우는?", steps=[
                "질문 ③: 역할이 없으니 **조합**. 전체 5×4÷2 = **10가지**",
                "'적어도 한 명'은 반대(여학생 0명 = 남학생끼리)가 세기 쉬워 → 빼기!",
                "남학생끼리: 3×2÷2 = **3가지**",
                "10 - 3 = **7가지**",
                "검산(남 a b c, 여 X Y): aX aY bX bY cX cY XY → 7 ⭕",
            ], answer="7가지"),
        ]),
    ],
    questions=[
        classify("순서가 있는지(순열) 없는지(조합) 나눠 봐.", ["반장·부반장 뽑기", "청소 당번 3명 정하기", "서로 다른 숫자로 세 자리 비밀번호 만들기", "피자 토핑 2가지 고르기", "그림 대회 1·2·3등 정하기"],
                 ["순열", "조합"], {"반장·부반장 뽑기": "순열", "청소 당번 3명 정하기": "조합", "서로 다른 숫자로 세 자리 비밀번호 만들기": "순열", "피자 토핑 2가지 고르기": "조합", "그림 대회 1·2·3등 정하기": "순열"},
                 "역할·자리·순위가 있으면 순열. 당번과 토핑은 같은 것들을 고르면 같은 결과라 조합.", "사례 분류: 순열·조합"),
        short("숫자 0, 1, 2, 3, 4 중 서로 다른 두 개로 **두 자리 수**를 만들어. 몇 개?", ["16"], "십의 자리는 0을 빼고 4가지, 일의 자리는 남은 4가지(0 포함). 4×4 = 16. 01은 두 자리 수가 아니야!", "숨은 조건", level="apply"),
        short("6명 중 **대표 2명**(역할 없음)을 뽑는 방법은?", ["15"], "6×5 = 30을 2로 나눠 15.", "조합"),
        short("1부터 30까지 중 **3의 배수 또는 5의 배수**는 몇 개?", ["14"], "3의 배수 10개 + 5의 배수 6개 - 둘 다(15, 30) 2개 = 14개.", "겹치면 빼기", level="apply"),
        mc("남학생 3명, 여학생 2명 중 2명을 뽑을 때(역할 없음) **여학생이 적어도 한 명** 들어가는 경우는?", ["4", "6", "7", "10"], 2, "전체 10 - 남학생끼리 3 = 7. 남학생을 a, b, c, 여학생을 X, Y라고 하면 aX aY bX bY cX cY XY로 나열해도 7.", "전체에서 빼기", level="think"),
        mc("도윤이가 '5명 중 3명 팀' 수를 이렇게 구했어. **틀린 이유로 알맞은 것은?**\n\n5×4×3 = 60팀", ["5명 중 3명이니까 4부터 곱해 4×3×2 = 24팀이야", "60은 순서까지 센 수야. 같은 3명이 6번씩 있어서 60 ÷ 6 = 10팀", "팀은 순서가 없으니 곱하지 말고 더해. 5+4+3 = 12팀이야", "5명, 4명, 3명 차례로 뽑았으니 틀리지 않았어. 60팀이야"], 1,
           "팀은 순서가 없어. 같은 3명(ABC)을 줄 세우는 3×2×1 = 6가지가 다 따로 세어졌으니 6으로 나눠야 해.", "오류 찾기: 순서 중복"),
        ox("같은 5명에서 2명을 뽑을 때, 역할(회장·부회장)이 있으면 역할이 없을 때보다 경우의 수가 2배다.", True, "역할 있음 5×4 = 20, 역할 없음 20 ÷ 2 = 10. 2명은 순서가 2가지라 딱 2배. 그래서 O.", "순열과 조합 관계"),
        order("경우의 수 문제를 풀 때 점검하는 순서대로 놓아 봐.",
              ["순서(역할)가 바뀌면 다른 결과인지 본다", "같은 것을 또 고를 수 있는지 본다", "식을 세워 계산한다", "작은 경우를 나열해 검산한다"],
              ["작은 경우를 나열해 검산한다", "식을 세워 계산한다", "순서(역할)가 바뀌면 다른 결과인지 본다", "같은 것을 또 고를 수 있는지 본다"],
              "조건부터 읽고(순서? 또 고르기?) → 식 → 검산. 검산을 빼먹으면 순서 중복 같은 실수를 못 잡아.", "푸는 순서"),
        mc("AI에게 '서로 다른 주사위 두 개를 던져 눈의 합이 7이 되는 경우'를 물었더니 \"(1,6) (2,5) (3,4)로 3가지\"라고 했어. 무엇을 놓쳤을까?", ["합이 7인 건 가운데 짝 (3,4) 하나뿐이야. 1가지가 맞아", "두 주사위가 서로 달라 (6,1) (5,2) (4,3)도 따로 세. 6가지야", "(0,7)과 (7,0)도 빠졌어. 3 + 2 = 5가지가 맞아", "(1,6)과 (6,1)은 같은 짝이라 AI 말이 맞아. 3가지야"], 1,
           "첫째 주사위 6, 둘째 주사위 1은 (1,6)과 다른 결과야. 서로 다른 주사위는 **순서가 있는 것처럼** 세야 해 → 6가지.\nAI가 깔끔하게 정리해 줘도 **순서가 있는지** 다시 묻는 습관!", "AI 답 확인: 순서", level="think"),
    ],
    writing=[
        dict(kind="think", prompt="친구가 \"A, B, C, D 중 **2명 팀**은 4×3 = 12팀이야.\"라고 했어. **팀을 직접 다 나열해서** 친구 답이 틀렸다는 걸 보여 주고, 왜 틀렸는지 **한 문장**으로 써 봐. 맞는 답도 써 줘.",
             rubric="통과 조건 확인용. ① 6팀을 빠짐없이 나열(AB AC AD BC BD CD) ② 틀린 이유 한 문장: 순서만 다른 같은 팀(AB와 BA)을 두 번 셌다 ③ 맞는 답 6 = 12 ÷ 2. 나열에서 중복·누락이 있으면 'A 포함/미포함'으로 다시 나열해 보게 하기.",
             example="AB, AC, AD, BC, BD, CD로 6팀뿐이야. 친구는 AB와 BA처럼 순서만 다른 같은 팀을 두 번 셌기 때문에 틀렸어. 맞는 답은 12 ÷ 2 = 6팀이야."),
    ],
))

# ───────────────────────── 10주차 2회차(20회차): 복습·통과 2 — 함수로 경우 만들기 ─────────────────────────
LESSONS.append(dict(
    n=20, week=10, kind="python", part_title="복습·통과 2", title="함수로 경우 만들고 고치기",
    src="새로 만듦(25주안 10주차 복습·통과 2: 12·14·16·18회차 누적)",
    objectives=["중첩 반복·조건·함수 코드를 돌리기 전에 손으로 따라갈 수 있어", "들여쓰기·범위·return 실수를 찾아 고치고 이유를 한 문장으로 말할 수 있어"],
    sections=[
        dict(key="concept", title="1. 6~9주차 파이썬 한눈에", blocks=[
            dict(t="table", head=["배운 것", "꼭 기억할 점", "회차"], rows=[
                ["not in · 챔피언 바꾸기", "겹친 것 빼기 · 챔피언은 첫 값으로 시작", "12"],
                ["중첩 반복", "바깥 한 번마다 안쪽은 끝까지. 실행 수 = 바깥 × 안쪽", "14"],
                ["count += 1 위치", "조건에 맞을 때만 → **if 안**", "14"],
                ["!= 로 순열", "세 개면 a≠b, a≠c, b≠c **모두**", "16"],
                ["sorted · sort", "새 리스트 · 원래 것을 바꿈", "16"],
                ["i+1부터로 조합", "뒤쪽만 보면 순서 중복 없음", "18"],
                ["return", "없으면 None. **for 안에 두면** 한 번 돌고 끝나", "18"],
            ]),
        ]),
        dict(key="concept", title="2. 개수로 검산하기", blocks=[
            dict(t="text", body="코드가 만든 **개수**를 수학 시간의 식과 비교하면 실수를 빨리 찾아."),
            dict(t="table", head=["만든 것", "예상 개수(n = 4)"], rows=[["순서 있는 두 수(같은 수 OK)", "4×4 = 16"], ["순서 있는 서로 다른 두 수", "4×3 = 12"], ["순서 없는 두 수(조합)", "4×3 ÷ 2 = 6"]]),
            dict(t="rule", body="코드 개수 ≠ 예상 개수 → 범위(range)나 조건(!=, i+1)을 의심해!"),
        ]),
        dict(key="example", title="같이 풀어 보기", blocks=[
            dict(t="steps", q="n명 중 2명 팀 수를 돌려주는 함수인데, n=4에서 6이 아니라 3이 나와. 손으로 따라가 보자.", code="def count_pairs(n):\n    count = 0\n    for i in range(n):\n        for j in range(i + 1, n):\n            count += 1\n        return count\n\nprint(count_pairs(4))", steps=[
                "i = 0일 때 안쪽 for가 j = 1, 2, 3으로 돌아 count = 3. 여기까진 좋아.",
                "그런데 `return count`가 **바깥 for 안**에 있어서 i = 0이 끝나자마자 3을 돌려주고 끝나 버려. (예상과 달라!)",
                "return을 for 밖(함수 맨 끝)으로 빼면 i = 1, 2, 3도 다 돌아 3 + 2 + 1 + 0 = 6 ⭕",
                "틀린 이유 한 문장: \"return이 for 안에 있어서 첫 바퀴만 돌고 끝났다.\"",
            ], answer="return을 for 밖으로"),
        ]),
    ],
    questions=[
        short("이 코드는 무엇을 출력할까? (숫자만)\n\ndef f(n):\n    return n * n + 1\n\nprint(f(3) + f(1))", ["12"], "f(3) = 10, f(1) = 2. 10 + 2 = 12.", "함수 따라가기"),
        short("이 코드는 무엇을 출력할까? (숫자만)\n\ncount = 0\nfor a in range(3):\n    for b in range(a):\n        count += 1\nprint(count)", ["3"], "a = 0이면 안쪽 0번, a = 1이면 1번, a = 2면 2번. 0 + 1 + 2 = 3.", "손으로 따라가기", level="apply"),
        mc("`for i in range(4): for j in range(i+1, 4): for k in range(j+1, 4):` 안에서 count를 1씩 늘리면 결과는?", ["4", "6", "24", "64"], 0, "0~3 네 개에서 순서 없이 셋을 고르는 수 = 4×3×2 ÷ 6 = 4. (012, 013, 023, 123)", "조합 개수 검산", level="apply"),
        ox("x = data.sort() 하면 x에 정렬된 리스트가 들어간다.", False, ".sort()는 data 자체를 바꾸고 아무것도 돌려주지 않아서 x는 None이야. 정렬된 새 리스트가 필요하면 x = sorted(data). 그래서 X.", "sort는 None"),
        classify("실수와 그 결과를 알맞게 나눠 봐.", ["count += 1이 if 밖에 있음", "조합 코드에서 j를 0부터 시작", "함수에서 return 대신 print", "1~n을 range(1, n)으로 돌림"],
                 ["조건과 상관없이 세어 버림", "순서만 다른 짝·자기 자신 짝이 생김", "결과가 None", "마지막 수 n이 빠짐"],
                 {"count += 1이 if 밖에 있음": "조건과 상관없이 세어 버림", "조합 코드에서 j를 0부터 시작": "순서만 다른 짝·자기 자신 짝이 생김", "함수에서 return 대신 print": "결과가 None", "1~n을 range(1, n)으로 돌림": "마지막 수 n이 빠짐"},
                 "실수에 이름을 붙여 두면 다음에 결과만 보고도 원인을 짐작할 수 있어.", "사례 분류: 실수와 결과", level="think"),
        mc("1~n의 짝수만 모아 돌려주는 함수인데, n=6을 넣으면 [2, 4, 6]이 아니라 []가 나와. **잘못된 곳은?**\n\ndef evens(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % 2 == 0:\n            result.append(i)\n        return result",
           ["range(1, n + 1)이 1부터 시작해서 짝수를 못 찾아", "i % 2 == 0은 홀수를 찾는 식이라서 비어 있어", "return result가 for 안에 있어서 i = 1만 보고 끝나", "result = []가 for 밖에 있어서 값이 안 쌓여"], 2,
           "i = 1은 홀수라 아무것도 안 담고, 바로 return이 실행돼서 빈 리스트로 끝나. return을 for 밖으로 빼야 해.", "오류 찾기: return 위치"),
        order("1~n에서 합이 k인 **순서 없는** 두 수 짝의 개수를 돌려주는 함수야. 줄을 순서대로 놓아 봐.",
              ["def count_sum(n, k):", "count = 0", "for a in range(1, n + 1):", "for b in range(a + 1, n + 1):", "if a + b == k:", "count += 1", "return count"],
              ["if a + b == k:", "def count_sum(n, k):", "return count", "for b in range(a + 1, n + 1):", "count = 0", "count += 1", "for a in range(1, n + 1):"],
              "함수 → 세는 상자 → 첫 수 → 뒤쪽 수만 → 조건 → 세기 → 다 끝나고 돌려주기.", "함수 코드 순서"),
        short("위 count_sum(6, 7)은 얼마를 돌려줄까? (숫자만)", ["3"], "1~6에서 합이 7인 순서 없는 짝: (1,6) (2,5) (3,4) → 3개.", "손으로 따라가기", level="apply"),
        mc("AI가 'n명 중 2명 팀 수'를 `return n * (n - 1)`로 계산하는 함수를 줬어. 이 함수가 틀렸다는 걸 **가장 빨리** 보여 주는 n은?", ["n = 2", "n = 0", "n = 100", "틀리지 않았어"], 0,
           "2명(A, B)이면 팀은 AB 하나뿐인데 2×1 = 2가 나와. 순서까지 센 거라 ÷2가 빠졌어. 맞는 식은 n×(n-1)÷2.\n**아주 작은 입력**을 넣어 손으로 센 답과 비교하는 게 제일 빠른 검사야!", "AI 코드 확인: 작은 입력", level="think"),
    ],
    writing=[
        dict(kind="code", prompt="아래 시작 코드는 'n명 중 2명 팀 수'를 돌려주려는 함수인데 **실수가 2개** 있어. n=4로 손 추적해서 고치고 테스트를 통과시켜 봐. 다 고치면 맨 아래에 `# 틀린 이유: ...`로 한 문장을 남겨 줘.",
             starter="def count_pairs(n):\n    count = 0\n    for i in range(n):\n        for j in range(n):\n            count += 1\n        return count\n\nprint(count_pairs(int(input())))\n",
             tests=[dict(input="4", output="6"), dict(input="5", output="10"), dict(input="1", output="0"), dict(input="2", output="1")],
             example="def count_pairs(n):\n    count = 0\n    for i in range(n):\n        for j in range(i + 1, n):\n            count += 1\n    return count\n\nprint(count_pairs(int(input())))\n# 틀린 이유: j가 0부터라 순서만 다른 짝과 자기 자신까지 세었고, return이 for 안에 있어서 첫 바퀴만 돌았다.",
             rubric="테스트 4개 통과 + '틀린 이유' 한 문장 = 통과. 두 실수(j 범위 i + 1, return 위치)를 모두 찾았는지. 한 문장이 없으면 말로라도 설명하게 하기."),
    ],
))
