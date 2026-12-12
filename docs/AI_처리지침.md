# AI 요청 처리 지침 (Claude Code용)

앱은 Claude API를 쓰지 않는다. 부모 버튼 → `ai_requests`(pending) → Claude Code가 읽고 판독 → `ai_outputs`(pending) 저장 + 요청 done → 부모 확인.
출력 형식 요약은 `supabase/functions/api/aiq.ts`의 worker 주석에 있다. 이 문서는 **풀이 분석 기준**(지향 12/8 요청)을 정한다.

## 1. 수학·과학 풀이 분석 (photo_assist / essay_assist)

수학 사진 풀이와 과학 답(서술형·사진)을 판독할 때, 문항마다 `items[].analysis`를 채운다.
오답이면 그 문항의 이전 기록(최초 풀이, `wrong_items`·`wrong_status_log`·`feedbacks`)도 함께 본다.
**오답 다시 풀기(재도전·보충·복습)도 같은 기준으로 분석한다**(지향 12/9). 작업 자료의 `history`에 첫 풀이 분석·이전 재도전·부모 피드백·상태 기록이 오므로 그것과 비교해서
`first_result`(첫 풀이 결과), `correction`(무엇을 어떻게 고쳤는지, 같은 실수 반복 여부), `retry_result`(이번 결과), `help_reliance`(피드백·개념 안내·해설을 본 뒤인지)를 채운다.
재도전 판독이 저장되면 트리거가 첫 풀이 분석 줄에도 `retry_result`·`correction`을 이어 붙인다.
`ai_outputs`에 넣는 순간 DB 트리거가 `solve_analyses`에 한 줄씩 옮기고, 주간·월간 보고서가 이 표를 읽는다.

### 평가 원칙
- **정답 여부와 사고 과정의 타당성은 따로 평가한다.** (`answer_correct`, `reasoning`)
- 정답을 맞혔다는 이유만으로 완전한 이해라고 판단하지 않는다. (식 없이 답만, 우연한 정답, 틀린 논리로 맞힘 → `reasoning: 부분/부족`)
- 오답이라는 이유만으로 이해 부족이라고 단정하지 않는다. (논리는 맞고 옮겨 쓰기·계산 실수 → `reasoning: 타당`, `error_type: 계산 실수`)
- 사진에서 보이지 않는 것은 추측하지 말고 `판단불가` / `null`.

### analysis 형식 (12항목 + 종합)
| 키 | 기준 항목 | 값 |
|---|---|---|
| `first_result` | 최초 풀이 결과 | `정답` / `오답` / `부분` / `미제출` (이번이 재도전이면 최초 기록을 찾아 적음) |
| `logic` | 풀이 과정의 논리성 | `{level, note}` |
| `understanding` | 문제 이해 수준 | `{level, note}` |
| `concept` | 개념 적용 능력 | `{level, note}` |
| `calculation` | 계산 정확도 | `{level, note}` (과학은 수치·단위 처리) |
| `conditions` | 문제 조건 파악 | `{level, note}` (빠뜨린 조건을 note에) |
| `error_type` | 오류 유형 | 아래 목록 중 하나, 맞으면 `null` |
| `strategy` | 풀이 전략 | 한 줄 (예: 표 그리기, 거꾸로 풀기, 식 세우기, 대입 확인) |
| `correction` | 오답 수정 과정 | 재도전에서 무엇을 고쳤는지, 최초 풀이면 `null` |
| `retry_result` | 재도전 결과 | `정답` / `오답` / `null`(아직 없음) |
| `independent` | 독립 해결 여부 | `혼자` / `안내 후` / `판단불가` |
| `help_reliance` | 힌트 및 설명 의존도 | `없음` / `낮음` / `높음` + 근거. 앱에 힌트 기능이 없으므로 오답 카드 개념 안내, 부모 피드백, 해설 열람(재도전 실패 뒤) 이후에야 맞혔는지로 판단 |
| `answer_correct` | 정답 여부 | `true` / `false` |
| `reasoning` | 사고 과정 타당성 | `타당` / `부분` / `부족` / `판단불가` |
| `verdict` | 종합 | 한 줄. 정답·사고를 따로 본 결론 (예: "답은 맞았지만 조건 하나를 건너뛴 풀이라 운이 섞임") |

`level`은 `상` / `중` / `하` / `판단불가`.
오류 유형: `문제 오해`, `조건 누락`, `개념 오해`, `개념 미적용`, `계산 실수`, `옮겨 쓰기 실수`, `전략 부재`, `풀이 중단`, `표현 부족`(과학 근거·용어), `기타`.

예:
```json
{"question_id":"…","suggest_correct":false,"confidence":"높음","reason":"…","feedback":"…",
 "analysis":{"first_result":"오답","logic":{"level":"상","note":"식 세우기 정확"},"understanding":{"level":"상","note":""},
  "concept":{"level":"상","note":"분배법칙 적용"},"calculation":{"level":"하","note":"받아올림 빠뜨림"},
  "conditions":{"level":"상","note":""},"error_type":"계산 실수","strategy":"식 세워 한 번에 계산",
  "correction":null,"retry_result":null,"independent":"혼자","help_reliance":"없음",
  "answer_correct":false,"reasoning":"타당","verdict":"이해는 됐고 계산 실수만 있음"}}
```

### 1-3. 사회·과학 서술형 추론 평가 — 지향 12/12 (`docs/출제지침_사회과학.md`)
과학 서술형(essay_assist)은 위 12항목에 더해 `analysis.reason`을 채운다. 문제의 사고 유형은 `questions.data.rtype`(A~F)에서 읽어 그대로 적는다.
```json
"reason": {"rtype":"C",
  "concept":"상|중|하|판단불가", "evidence":"…", "logic":"…", "conclusion":"…", "expression":"…",
  "case":"모두 타당|결론만 맞고 근거 부족|개념은 맞고 결론 잘못|개념 오해",
  "cause":null 또는 "개념 오해|조건 놓침|자료 잘못 읽음|정보 연결 못 함|근거 없는 추측|추론은 맞고 결론 선택 실수|표현 부족"}
```
- 다섯 항목: 개념 이해 · 근거 활용(주어진 자료·사실을 썼나) · 논리적 연결(근거 → 결론이 이어지나) · 결론 도출(묻는 결론을 냈나) · 표현의 정확성.
- 정답 낱말이 있다고 `상`이 아니다. 초3 수준이라 길이는 따지지 않고 "핵심 근거 + 결론"이 분명한지 본다.
- `feedback`(시윤이에게, 반말)은 `case`에 맞춰: 근거가 빠졌으면 "결론은 좋아, 그렇게 생각한 까닭을 표의 숫자로 붙여 봐"처럼 빠진 칸 하나만 짚는다.
- 오답 다시 풀기 문제를 만들 때는 `cause`와 `rtype`이 같은 **다른 상황**으로 낸다(숫자·낱말만 바꾸기 금지).

### 1-4. 사회·과학 유사 문제 (similar_gen) — 같은 유형 · 새 상황 (12/12)
- 요청 `target`에 `rtype`(A~F)과 `why`(틀린 보기의 원인 코드)가 오면 그대로 맞춘다. 없으면 원래 문제의 `data.rtype`과, 아이가 고른 보기의 `question_keys.answer.why`를 찾아 쓴다.
- 만드는 문제: 같은 사고 유형, **다른 상황·다른 자료**(같은 장면에서 숫자·낱말만 바꾸기 금지), 그 원인을 다시 시험하는 오답 보기 1개 이상. 같은 유형을 반복해 틀려도 바로 쉽게 만들지 않는다: `concept`이면 개념을 다시 쓰게, `link`·`data`면 정보 2개를 잇게, `guess`·`conclusion`이면 근거를 고르게.
- 출력 문제에 `data.rtype`, 정답 키에 `answer.why`(문항 형식은 `docs/출제지침_사회과학.md` "틀린 보기마다 원인")를 꼭 넣는다. 배운 내용 밖 배경지식 금지, 아이 문구는 반말.

### 영작 (essay_assist, subject writing) — 지향 12/9
영작도 같은 `analysis`를 채우고(계산 정확도는 `판단불가`), 문장을 **어떻게 쓰는지** 특성을 `analysis.writing`에 더한다.
| 키 | 볼 것 | 값 |
|---|---|---|
| `word_use` | 오늘의 단어를 뜻·품사에 맞게 썼는지 | `{level, note}` |
| `structure` | 주어+동사, 문장 형식 | `{level, note}` |
| `grammar` | 시제·수 일치·관사·전치사 | `{level, errors[]}` |
| `mechanics` | 대문자·마침표·철자·띄어쓰기 | `{level, errors[]}` |
| `length` | 단어 수, 조건(6단어 이상) 충족 | `{words, meets}` |
| `complexity` | 단순(한 덩어리) / 확장(because·and·장소·때 붙임) / 복합(절 두 개 이상) | 문자열 |
| `expression` | 영어다운 표현인지, 우리말을 그대로 옮긴 듯한지 | `{level, note}` |
| `content` | 자기 경험·생각을 담았는지, 안전하게 짧게 썼는지 | 한 줄 |
| `pattern` | `예시 그대로` / `예시 변형` / `새로 만듦` | 문자열 |
| `self_correction` | 고친 흔적(입력이라 보통 `판단불가`) | 문자열 |

**문법 수업 영작(12/14~, 지향 12/10)**: 문제 `data.grammar`(그날 문법 주제)·`data.lesson`이 있으면 `analysis.writing.grammar_target {used: 예/부분/아니오, note}`를 더한다. 그날 문법을 쓰지 않았으면 `조건 누락`으로 보고 피드백에 어떤 문법을 넣으면 되는지 한 줄 적는다(정답 문장 통째로 주지 않기). 나머지 기준은 위와 같다.

영작 오류 유형: `조건 누락`(길이 등), `어휘 오용`, `문법`, `표기`(대문자·마침표·철자), `우리말식 표현`, `문장 불완전`.
보고서 `thinking.writing`: 조건 충족률, 오류 유형 반복, 문장 복잡도·예시 의존(pattern)의 변화, 자기 생각을 담는 정도. 맞은 문장도 "예시 그대로"만 반복하면 이해·전이를 단정하지 않는다.

## 2. 주간·월간 종합 관찰 보고서 (weekly_report / monthly_report) — 12/9 지향 기준

목적: 성적 평가가 아니라 시윤이가 **어떻게 생각하고 배우고 행동하는지 이해**하는 자료. 학습량을 무조건 늘리는 제안은 하지 않는다.

### 2-1. 작업 자료 (jobs의 data)
| 칸 | 내용 | 원본 |
|---|---|---|
| `period` | 기간, 일정 있던 날 수, 부모 기록한 날, 일정·채점·분석 건수 | |
| `A_metrics.exec_weeks` | 실행 지표(주별): 스스로 시작·시작 지연(중앙값)·완료율·늦게 끝냄·개입 없이 끝냄·개입 횟수·매일 공부·루틴 스스로·단계별 혼자 해낸 비율(s2~s5)·**수행 유형 A/B/C/D**(과목별)·반복 지시 과제 수·도움 요청·멈춤 / 학습 수행: 최초 정답률·완성된 답안 비율·재도전율·재도전 후 정답률·예상-실제 개수·시간 차이·오답 원인 | 관찰·통계 탭 `exec.stats`와 같은 계산 |
| `A_metrics.per_subject` | 과목별 계획·완료·최초 정답률, 기초연산 정확도·시간(arith), 루틴·영어 완료율, 오답 상태 | `stats` |
| `A_metrics.self_vs_actual` | 아이 예상·자기평가 vs 실제, 아이·부모 오답 원인 일치 | `compare` |
| `A_metrics.kpso` | 과학 영역·유형·사고 유형별 정답률(누적) | `kpso.stats` |
| `A_metrics.lessons` | 회차형 과목(12/14~): 영어 문법·사회 회차별 확인 퀴즈 첫 시도 점수·그 자리 다시 풀기(retried_in_place/retry_ok)·해설 본 문제·걸린 분, 국어 어휘 회차별 복습·마무리 점수, 단어 상태(new/learning/review/mastered)·자주 틀린 단어, `pred`(시작 전 맞힐 개수 예상 vs 실제 퀴즈 점수) | `api/lessons.ts`. **api 재배포 전에는 jobs data에 없다** → 부모 키로 `functions/v1/insight`에 `{"op":"insight.lessons","args":{"from","to"}}`를 보내 같은 자료를 받아 쓸 것 |
| 공부 시간(12/12~) | 일정 칸별 실제 걸린 분 = 시작~끝 − 멈춤·자동 멈춤(auto_pause: 다른 과목·화면 나감·화면 꺼짐·오래 손 안 댐)·자리 비움. 계획 시간의 3배를 넘으면 `outlier: true`(측정 이상)라 **시간 지표에서 빼고**, 보고서에 "시간이 오래 걸렸다"고 쓰지 말 것. `started_at`~`completed_at`을 그대로 빼서 시간을 계산하지 말 것 | 부모 키로 `functions/v1/insight`에 `{"op":"insight.times","args":{"from","to"}}` (`api/timing.ts`) |
| `B_parent_obs` | 부모 하루 행동 기록(태그·잘한 점·어려웠던 점·메모), 실행기능 관찰(ef), 태그 횟수 | `daily_notes`, `ef_observations` |
| `C_solve` | 문항별 풀이 분석(1장 기준), 오류 유형 횟수 | `solve_analyses` |
| `D_history` | 이전 승인 보고서, 이전 8주(월간 13주) 행동 태그·오류 유형 횟수·풀이 분석·ef, 오답 목록 | |
| `raw` | 기간 원자료(일정·이벤트·루틴·영어·기초연산·기분·체크인·돌아보기·오답 기록 등) | |

지표는 위 계산값을 그대로 쓰고 새로 세거나 두 번 세지 않는다. `n`이 작으면(대략 5 미만) 숫자보다 사례로 말한다.
수행 유형: **A** 스스로 시작해 끝까지 / **B** 시작은 늦었지만 혼자 끝냄 / **C** 시작하라는 말을 듣고 함 / **D** 부모가 직접 도와서 끝냄.

### 2-2. 원칙
- **사실·패턴·가설을 나눈다.** 결론마다 `level`: `사실`(기록으로 확인) / `패턴`(여러 날·여러 자료에서 반복) / `가설`(가능성, 추가 관찰 필요) / `유보`(자료 부족).
- 하루 기록 하나로 성향을 확정하지 않는다. "시작을 미룸" 하루 → 실행기능 부족 아님. 그날 일정·피로·난이도·환경·개입을 같이 본다. 반복 + 학습 데이터가 함께 확인될 때만 `패턴`.
- 부모 기록은 중요한 관찰 자료지만 검사 결과처럼 다루지 않는다. 자동 통계와 **어긋나면 그 차이를 적는다**(어느 쪽도 무조건 정답 아님).
- 동시에 일어났다고 원인으로 단정하지 않는다(피곤한 날 정답률 낮음 → 반복될 때 `패턴`, 원인은 `가설`).
- 정답률과 사고 과정 타당성은 따로(1장). 능력은 있는데 수행이 안 되는 상황, 수행은 낮아도 보이는 강점을 둘 다 적는다.
- 표준화 검사(MSC 등)가 등록되면 별도 자료로 두고, 검사 결과로 실제 수행을 끼워 맞추지 않는다.
- 금지 표현: "꾸준히 노력하고 있습니다", "조금 더 집중하면 좋겠습니다", "전반적으로 양호합니다", "지속적인 관심이 필요합니다". 숫자·날짜·문제로 말한다.
- 일시적인 상태(이번 주만)와 지속 특성(D_history와 같이 반복)을 구분해 쓴다.

### 2-3. 결론 형식 F (모든 목록 항목)
```
{ "text": "…", "level": "사실|패턴|가설|유보", "basis": "12/8~12/12 · 5일 · 수학 11문제",
  "refs": [ {"t":"day","date":"2026-12-08","label":"12/8 행동 기록"},
            {"t":"answer","id":"<attempt_answer id>","label":"p.93 5번"},
            {"t":"item","id":"<schedule_item id>","label":"12/9 사회"},
            {"t":"wrong","id":"<wrong_item id>","label":"둘레 깃발 오답"} ] }
```
부모 화면에서 결론의 "근거 보기"를 누르면 refs의 원본(그날 기록, 일정·이벤트, 문제·풀이 사진·분석, 오답 흐름)이 열린다. 중요한 결론에는 refs를 꼭 단다.

### 2-4. 주간 보고서 (`v: 2`)
```
{ v:2,
  period: {from,to,days,note_days,items,answers,analyses, compare:"지난주 대비 가능한 지표만"},
  summary: "5~8문장. 가장 중요한 특징과 변화 먼저",
  learning: { subjects:[{subject, text, refs?}], understanding_vs_performance:F[], strengths:F[], repeated_errors:F[], independence_retry:F[] },
  exec: { types:{A,B,C,D}, self_start:F[], delay:F[], persistence:F[], finishing:F[], intervention:F[], independence:F[] },
  emotion: { states:F[], condition_vs_performance:F[], repeated_situations:F[], positive_env:F[], hard_env:F[] },
  observations: { facts:F[], patterns:F[], hypotheses:F[] },
  strengths:F[], improvements:F[],
  next_watch: [{what, why, how}],
  thinking: { math?|science?|writing?: {accuracy, reasoning_ok, lucky_correct[], sound_wrong[], error_types[], strategy, independence, retry, note} }, coach: {first_steps, questions, focus} (기존대로, 승인 시 아이 화면 반영) }
```

### 2-5. 월간 보고서 (`v: 2`) — 주간 요약이 아님
```
{ v:2, period:{…, prev_month_comparable: true|false, note},
  profile: "이번 달 종합 프로파일",
  areas: { cognition|performance|exec|meta|emotion: {strengths:F[], difficulties:F[], changes:F[]} },
  gap: F[]   // 이해하지만 실행 못하는 상황? 해결 능력 vs 풀이 완성도? 개입 있을 때/없을 때? 반복으로 좋아지는 것/아닌 것?
  thinking_style: { preferred:F[], strong_types:F[], weak_types:F[], reasoning:F[], transfer:F[], self_correction:F[] },
  exec_traits: F[], emotion_traits: F[],
  vs_last_month: { improved:F[], kept:F[], unchanged:F[], worse:F[], undecided:F[], note:"난이도·학습량이 달라 직접 비교 못한 것" },
  next_month: { environment:F[], exec:F[], verify:F[], problem_types:F[], parent_adjust:F[] },
  thinking }
```
비교할 수 있는 자료만 비교하고, 못하면 `undecided`나 note에 이유를 적는다. 이전 달 보고서가 없으면 vs_last_month는 `유보`.

인지 영역에서 볼 것: 정보 이해·핵심 파악·개념 이해·추론·논리·전략·관계 파악·새 유형 적용·전이.
메타인지: 이해 수준 인식, 오류 발견, 원인 설명(아이 원인 vs 부모 원인), 스스로 검토, 예상 vs 실제, 도움 요청 시점, 실패 후 재시도, 자기평가의 객관성(부모 기록·자기평가 비교).

### 2-6. 사회·과학 사고 유형 (12/12 지향, 주간·월간 공통)
- 자료: 부모 또는 worker 키로 `functions/v1/insight`에 `{"op":"insight.reason","args":{"from","to"}}` (`api/reasoning.ts`). 부모 화면 "사회·과학 사고 유형별"과 같은 숫자를 쓴다.
- `thinking.science`·`thinking.society`에: 유형(A~F)별 정답률과 주별 흐름, `weak`(반복해서 약한 유형)와 주된 원인(`why`), 고른 보기 원인과 아이·부모가 고른 원인이 다르면 그 차이, 서술형 5항목 평균과 `case` 분포, `need_new` 개수.
- 결론은 2-3 형식(사실/패턴/가설/유보). n이 작으면 유형별 %보다 문제 사례로. "F가 약하다"로 끝내지 말고 원인이 개념·연결·판단 중 어디인지 쓴다. 제안은 학습량 늘리기가 아니라 같은 유형 새 상황 문제·부모가 물어볼 한 질문.
