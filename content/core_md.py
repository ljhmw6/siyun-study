# 핵심 문제 목록(.md) 만들기: python3 content/core_md.py 5-1 5-2
import sys
src = open('/home/user/siyun-study/content/math_core.py').read()
ns = {}; exec(src.split('def parse')[0], ns); P = ns['PICKS']
TITLE = {'M4-1-1':'큰 수','M4-1-2':'각도','M4-1-3':'곱셈과 나눗셈','M4-1-4':'평면도형의 이동','M4-1-5':'막대그래프','M4-1-6':'규칙 찾기',
'M4-2-1':'분수의 덧셈과 뺄셈','M4-2-2':'삼각형','M4-2-3':'소수의 덧셈과 뺄셈','M4-2-4':'사각형','M4-2-5':'꺾은선그래프','M4-2-6':'다각형',
'M5-1-1':'자연수의 혼합 계산','M5-1-2':'약수와 배수','M5-1-3':'규칙과 대응','M5-1-4':'약분과 통분','M5-1-5':'분수의 덧셈과 뺄셈','M5-1-6':'다각형의 둘레와 넓이',
'M5-2-1':'수의 범위와 어림하기','M5-2-2':'분수의 곱셈','M5-2-3':'합동과 대칭','M5-2-4':'소수의 곱셈','M5-2-5':'직육면체와 정육면체','M5-2-6':'평균과 가능성'}
NOTE = {
'M4-2-3':'대표3(잘못 계산한 식)은 1단원 대표1과 같은 유형이라 변형을 뺐습니다.',
'M4-2-4':'대표5(종이 접기)는 2단원 대표3과, 대표6(크고 작은 도형 세기)은 2단원 대표5와 겹쳐서 변형을 뺐습니다.',
'M4-2-5':'꺾은선그래프는 개념이 쉬워 개념 문제를 3개로 줄였고, 대표1 변형도 뺐습니다.',
'M5-1-5':'대표4(잘못 계산한 식)는 4-2에서 여러 번 나온 유형이라 변형을 뺐습니다. 같은 분모 덧셈 개념 문제도 줄였습니다.',
'M5-1-6':'PDF에 158쪽(대표7)이 빠져 있어 159쪽 7-1, 7-3만 넣었습니다. 책에서 158쪽이 있는지 확인해 주세요.',
'M5-2-4':'대표3(색 테이프 겹쳐 붙이기)은 3·4학년에서 이미 푼 유형이라 변형을 뺐습니다.',
}
def items(s):
    out = []
    for part in s.split(';'):
        p, n = part.strip().split(':'); out.append((int(p), [x.strip() for x in n.split(',')]))
    return out
def fmt(lst):
    d = {}
    for p, n in lst: d.setdefault(p, []).append(n)
    return ', '.join(f"p.{p} " + '·'.join(v) for p, v in d.items())
for book in sys.argv[1:]:
    lines = [f"# {book} 핵심 문제 (최상위S)", "기준: 개념 쪽은 5문제 안팎, 대표문제는 모두, 변형은 대표문제마다 1개(가장 많이 비튼 것), MATH MASTER는 6문제 안팎. 앞 단원·앞 학년에서 이미 푼 유형은 변형을 뺍니다.", ""]
    tot = 0
    for code, (b, main, mm) in P.items():
        if b != book: continue
        c = []; m = []
        for p, ns_ in items(main):
            for n in ns_: (m if ('대표' in n or '-' in n) else c).append((p, n))
        mmi = [(p, n) for p, ns_ in items(mm) for n in ns_]
        k = len(c) + len(m) + len(mmi); tot += k
        lines += [f"## {code.split('-')[-1]}단원 {TITLE[code]} · {k}문제", f"- 개념: {fmt(c)}", f"- 대표·변형: {fmt(m)}", f"- MATH MASTER: {fmt(mmi)}"]
        if code in NOTE: lines.append(f"- 참고: {NOTE[code]}")
        lines.append("")
    lines.insert(2, f"합계 {tot}문제.")
    open(f'/mnt/project-files/siyun/핵심문제/{book}.md', 'w').write('\n'.join(lines))
    print(book, tot)
