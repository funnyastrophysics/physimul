# 교재(책) 만들기

README 5절 ④ 참고. 교과서 내용이 든 원본(프린트 hwpx, 교과서 쪽)과 책 PDF는 `book-src/`(GitHub에 올리지 않음)에만 둔다.

| 폴더 | 내용 |
|---|---|
| `cover/` | 표지. `art.py`가 무늬 SVG(`art/`)를 만들고 `cover.typ`이 세 권 표지를 짠다. `cd book/cover && python3 art.py && python3 -c "import typst; typst.compile('cover.typ', output='표지.pdf', font_paths=['../../book-src/fonts'])"` |
| `curriculum/` | 2022 개정 성취기준·성취수준(물리학, 역학과 에너지, 전자기와 양자). `성취기준_성취수준.md`는 읽기용, `standards.json`은 프로그램용, `extract.py`는 원본 hwpx에서 뽑는 도구 |

작업 공간의 `book-src/` (2026-12-08 받은 것)

- `2015-print/`: 2025 「물리학Ⅰ」 학습지 5개 (2015 개정, 보충용)
- `2022-print/`: 2026 「물리학」 학습지 5개(Ⅰ-1, Ⅰ-2, Ⅱ-1, Ⅱ-2, Ⅲ-1), 「역학과 에너지」 학습지 3개(Ⅱ 열과 에너지는 미완성). 「전자기와 양자」는 아직 없음
- `curriculum/`: 「2022 개정 교육과정에 따른 고등학교 과학과 선택과목 성취수준」 물리학 편 hwpx
- `textbook/`: 미래엔 「물리학」(230쪽)·「역학과 에너지」(140쪽) 교과서 PDF(권경필 외, 판형 210×275mm). 선생님 드라이브에서 받음(링크는 적지 않음). 같은 폴더의 완자·하이탑(참고서)은 복사 금지 보호가 걸려 있고 허락받은 자료가 아니라 내용을 쓰지 않는다.

## 글꼴 (`book-src/fonts/`, GitHub에 올리지 않음)

선생님이 주신 파일. 카카오 작은글씨, 나눔휴먼, 나눔고딕 ExtraBold, 한컴 산뜻돋움, 강원교육새음은 KERIS 학교 안심 글꼴(copyright.keris.or.kr, 글꼴 내려받기)에서 받은 것으로 자유롭게 쓸 수 있음(선생님 확인, 2026-12-08). 맑은 고딕은 Windows 글꼴이라 파일 자체는 나눠 주지 않는다(PDF에 넣는 것은 허용). 그 밖에 Pretendard, Noto Serif KR(OFL, npm에서 받음).

Typst에서 쓰는 이름: `Kakao Small Sans`(얇게는 `카카오 작은글씨`), `NanumHuman TTF`, `NanumGothic`(ExtraBold 한 굵기), `Han Santteut Dotum`, `GangwonEduSaeeum`, `Malgun Gothic`.

## 정한 것 (2026-12-08)

- 조판: Typst. 판형은 아직(A4로 시안).
- 글꼴: 1순위 제목 나눔고딕 ExtraBold + 본문 카카오 작은글씨, 2순위 제목 나눔휴먼 ExtraBold + 본문 카카오 작은글씨. 선생님 한마디·말풍선은 강원교육새음.
- 표지: 화이트 + 과목 색 투 톤, 세 권이 같은 틀에 그림만 다름. 물리학 = 하늘색 #38A3EC + 뉴턴의 요람(I), 역학과 에너지 = 파랑 #1565C0 + 포물선 운동(D), 전자기와 양자 = 네이비 #0D2B5E + 슈뢰딩거의 고양이(J). 다른 후보(전기력선 E, 간섭 F, 렌즈 G, 에너지 준위 H)도 art.py에 남겨 둠. 부제("개념과 탐구로 읽는 물리")·책 제목은 임시.
- QR은 책 앞쪽에 하나(사이트 첫 화면 주소).
