# 수업 원고 hwpx 만들기 (2026-12)

「역학과 에너지」 시뮬레이션 8개로 만든 수업 원고(한 차시 한 쪽)를 한글 파일(hwpx)로 만드는 도구.

| 파일 | 내용 |
|---|---|
| `lessons.py` | 표 양식판 내용(목표, 탐구 질문·예시 답, 오개념 등) |
| `prose.py` | 줄글판 내용 |
| `eqs.py` | 줄글판 '정리'의 핵심 식(한글 수식 편집기 문법) |
| `build_hwpx.py` | 표 양식판 → hwpx |
| `build_prose.py` | 줄글판 → hwpx |
| `build_eq.py` | 줄글판 + 한글 수식 → hwpx (최신) |

빈 hwpx 틀(Skeleton.hwpx)은 저장소에 없다. `pip download python-hwpx --no-deps`로 받은 wheel 안의
`hwpx/data/Skeleton.hwpx`를 풀어서 쓴다(설치는 하지 않아도 됨).

```bash
python3 -I -m zipfile -e <wheel> whl && python3 -I -m zipfile -e whl/hwpx/data/Skeleton.hwpx skel
BODY=1100 LINE=165 python3 src/lesson-docs/build_eq.py skel 원고.hwpx
```

- 작업 공간에 한글 프로그램이 없어 실제로 열어 보지 못했다(XML 형식만 확인). 선생님 확인 결과를 반영할 것.
- 수식은 `hp:equation`(script = 한글 수식 문법). 크기(sz)는 어림값이라 한글에서 수식을 한 번 열었다 닫으면 다시 맞춰진다.
- 같은 내용의 Claude 문서: https://claude.ai/artifact/PXnjhdvEkutfnVw8TwZJYH
