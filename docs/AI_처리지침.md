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

## 2. 주간·월간 보고서 (weekly_report / monthly_report)

작업 자료의 `solve_analyses`(그 기간 수학·과학 풀이 분석, 반려된 판독 제외)를 꼭 참고해 `thinking` 칸을 쓴다.
```
thinking: { math?: {...}, science?: {...} }  각 과목:
  accuracy        정답률 (n/m)
  reasoning_ok    사고 과정 타당 비율 (n/m) — 정답률과 따로
  lucky_correct[] 맞았지만 사고 과정이 부분/부족인 문항·이유
  sound_wrong[]   틀렸지만 사고 과정이 타당한 문항·이유
  error_types[]   많이 나온 오류 유형과 횟수
  strategy        자주 쓴 풀이 전략, 새로 쓴 전략
  independence    혼자 해결 비율, 안내·피드백 의존 정도
  retry           재도전 결과와 오답 수정 과정에서 보인 변화
  note            한두 줄 해석 (정답률만으로 이해를 판단하지 않기)
```
- 월간 보고서는 같은 칸에 주별 변화(정답률과 사고 타당 비율을 나란히)를 note에 적는다.
- `wrong_patterns`·`learning_change`도 이 분석 근거로 쓴다.
- 분석 자료가 없는 과목은 칸을 빼고, 없는 사실을 만들지 않는다.
