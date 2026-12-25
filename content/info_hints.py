"""정보 코드 실습마다 '💡 쓸 도구' 안내(data.text)를 만든다.
12/25 지향: 시윤이가 전에 배운 걸 많이 잊어서 실습에서 막힘 → 실습은 배운 것만으로 풀 수 있어야 한다.
예시 답(example)에서 시작 코드(starter)에 없는 줄만 보고, 거기 쓰인 도구를 '몇 회차에서 배웠는지'와 짧은 예로 알려 준다.
답 코드 자체는 보여 주지 않는다. 모의 평가(혼자 풀기) 회차는 넣지 않는다."""
import re

# (찾는 패턴, 이름표, 짧은 설명) — 보여 주는 순서대로
TOOLS = [
    ("input", r"\binput\(", "`int(input())`", "입력 한 줄을 받아 숫자로 바꿔"),
    ("split", r"\.split\(|\bmap\(", "`map(int, input().split())`", "한 줄에 띄어 쓴 수 여러 개를 한 번에 받아"),
    ("print", r"\bprint\(", "`print(값)`", "보여 주기. print 한 번에 한 줄씩 나와"),
    ("arith", r"\w\s*[-+*]\s*\w", "`+  -  *`", "더하기·빼기·곱하기. 곱하기는 × 대신 *"),
    ("//", r"//", "`//` 몫", "17 // 5 → 3"),
    ("%", r"\w\s*%\s*\w", "`%` 나머지", "17 % 5 → 2. 나머지가 0이면 나누어떨어져(배수야)"),
    ("==", r"==", "`==` 같은지 묻기", "`n % 2 == 0` → 짝수면 True, 아니면 False"),
    ("!=", r"!=", "`!=` 다른지 묻기", "`a != b` → 다르면 True"),
    ("and", r"\band\b", "`and` 그리고", "둘 다 맞아야 True. `n > 0 and n < 10`"),
    ("or", r"\bor\b", "`or` 또는", "하나만 맞아도 True"),
    ("notin", r"\bnot in\b", "`not in` 없는지 묻기", "`x not in 목록` → 목록에 x가 없으면 True"),
    ("not", r"\bnot\b(?! in)", "`not` 반대로", "True ↔ False를 바꿔"),
    ("if", r"^\s*if\b", "`if 조건:`", "조건이 맞을 때만 아래 들여쓴 줄을 실행해"),
    ("elif", r"^\s*elif\b", "`elif 조건:`", "앞 조건이 아니면 이걸 봐. 위에서부터 처음 맞는 곳 하나만 실행돼"),
    ("else", r"^\s*else\s*:", "`else:`", "위 조건이 다 아닐 때"),
    ("for", r"^\s*for\b.+\bin\b(?!\s*range)", "`for x in 목록:`", "목록에서 하나씩 꺼내 x에 넣고 반복해"),
    ("range", r"\brange\(", "`for i in range(1, n + 1):`", "1부터 n까지 반복. 끝 수는 안 들어가니까 n + 1까지 써"),
    ("while", r"^\s*while\b", "`while 조건:`", "조건이 맞는 동안 계속 반복해"),
    ("+=", r"\+=", "`count += 1`", "count를 1 늘려(= count = count + 1)"),
    ("newlist", r"=\s*\[\s*\]", "`목록 = []`", "빈 목록 만들기"),
    ("index", r"\w\[[^\]:]+\]", "`목록[0]`, `목록[-1]`", "0번부터 세. [0]은 첫째, [-1]은 마지막"),
    ("len", r"\blen\(", "`len(목록)`", "목록에 든 개수"),
    ("append", r"\.append\(", "`목록.append(x)`", "목록 맨 뒤에 x 넣기"),
    ("pop", r"\.pop\(\)", "`스택.pop()`", "마지막에 넣은 것을 꺼내"),
    ("deque", r"\bdeque\(|\.popleft\(", "`q = deque([처음])`", "q.append(x)는 뒤에 넣기, q.popleft()는 앞에서 꺼내기"),
    ("sorted", r"\bsorted\(", "`sorted(목록)`", "작은 것부터 줄 세운 새 목록"),
    ("sort", r"\.sort\(", "`목록.sort()`", "목록을 작은 것부터 줄 세워"),
    ("def", r"^\s*def\b", "`def 이름(값):`", "함수 만들기. 아래 들여쓴 줄이 함수 안이야"),
    ("return", r"\breturn\b", "`return 값`", "함수가 답을 돌려주고 바로 끝나"),
]


def _strs(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from _strs(v)
    elif isinstance(o, list):
        for v in o:
            yield from _strs(v)


def _code_lines(text):
    return [l for l in text.splitlines()]


def first_taught(lessons):
    """도구마다 학습 자료(sections)에 처음 나온 회차"""
    first = {}
    for L in sorted(lessons, key=lambda x: x["n"]):
        for s in _strs(L["sections"]):
            for key, pat, *_ in TOOLS:
                if key not in first and re.search(pat, s, re.M):
                    first[key] = L["n"]
    return first


EARLY_ONLY = {"print", "arith"}  # 처음 몇 회차만 알려 주는 아주 기본 도구
SKIP_LESSONS = {50}  # 모의 평가: 혼자 풀어 보는 회차


def hint(lessons, L, w, first=None):
    if w["kind"] != "code" or L["n"] in SKIP_LESSONS:
        return None
    first = first or first_taught(lessons)
    starter = set(l.strip() for l in (w.get("starter") or "").splitlines() if l.strip())
    body = "\n".join(l for l in w["example"].splitlines() if l.strip() and l.strip() not in starter)
    rows = []
    for key, pat, name, desc in TOOLS:
        if key == "for" and re.search(r"^\s*for\b", body, re.M) and not re.search(pat, body, re.M) and re.search(r"\brange\(", body):
            continue
        if key in EARLY_ONLY and L["n"] > 4:
            continue
        if not re.search(pat, body, re.M):
            continue
        n = first.get(key)
        when = "이번 시간" if n == L["n"] or n is None else f"{n}회차"
        rows.append(f"• {name} — {desc} ({when})")
    if not rows:
        return None
    return "💡 이 실습에 쓰는 도구 (기억 안 나면 이것만 봐)\n" + "\n".join(rows)
