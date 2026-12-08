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
- `textbook/`: 미래엔 「물리학」(230쪽)·「역학과 에너지」(140쪽) 교과서 PDF(권경필 외, 판형 210×275mm). 선생님 드라이브에서 받음(링크는 적지 않음). 같은 폴더의 완자·하이탑(참고서)은 허락받은 자료가 아니므로 다루는 내용의 범위·깊이·강조점을 참고하는 데에만 쓴다(선생님 뜻). 문장·그림·문제를 옮기거나 문제를 변형해 쓰지 않는다.

## 글꼴 (`book-src/fonts/`, GitHub에 올리지 않음)

선생님이 주신 파일. 카카오 작은글씨, 나눔휴먼, 나눔고딕 ExtraBold, 한컴 산뜻돋움, 강원교육새음은 KERIS 학교 안심 글꼴(copyright.keris.or.kr, 글꼴 내려받기)에서 받은 것으로 자유롭게 쓸 수 있음(선생님 확인, 2026-12-08). 맑은 고딕은 Windows 글꼴이라 파일 자체는 나눠 주지 않는다(PDF에 넣는 것은 허용). 그 밖에 Pretendard, Noto Serif KR(OFL, npm에서 받음).

Typst에서 쓰는 이름: `Kakao Small Sans`(얇게는 `카카오 작은글씨`), `NanumHuman TTF`, `NanumGothic`(ExtraBold 한 굵기), `Han Santteut Dotum`, `GangwonEduSaeeum`, `Malgun Gothic`.

## 정한 것 (2026-12-08)

- 조판: Typst. 판형 B5(182×257mm). 표지 시안은 A4로 만들어 두었으니 표지가 확정되면 B5로 옮긴다.
- 글꼴: 1순위 제목 나눔고딕 ExtraBold + 본문 카카오 작은글씨, 2순위 제목 나눔휴먼 ExtraBold + 본문 카카오 작은글씨. 선생님 한마디·말풍선은 강원교육새음.
- 표지: 화이트 + 과목 색 투 톤, 세 권이 같은 틀에 그림만 다름. 물리학 = 하늘색 #38A3EC + 뉴턴의 요람(I), 역학과 에너지 = 파랑 #1565C0 + 포물선 운동(D), 전자기와 양자 = 네이비 #0D2B5E + 슈뢰딩거의 고양이(J). 다른 후보(전기력선 E, 간섭 F, 렌즈 G, 에너지 준위 H)도 art.py에 남겨 둠. 판형 B5, 제목은 한글 과목명 + 위에 작은 영어 이름, 부제·교육과정 문구 없음, 아래 색 띠는 200mm(A4 좌표)부터이고 그 안에 단원 구분 번호 목록(물리학은 1. Force & Energy 2. Electricity & Magnetism 3. Light & Matter).
- QR은 책 앞쪽에 하나(사이트 첫 화면 주소).

## 새 대화에서 이어 할 때 (2026-12-08 정리)

대화 내용과 작업 공간(`book-src/`)은 사라진다. 남는 것은 GitHub의 `book` 브랜치(이 파일, `book/curriculum/`, `book/cover/`)뿐.

학습지·성취수준 hwpx, 글꼴, 표지 시안은 비공개 저장소 `funnyastrophysics/physimul-book-src`에 있다(add_repo로 붙여 내려받은 뒤 `book-src/`에 복사, 그 저장소 README 참고). 교과서·참고서 PDF만 드라이브 링크로 받는다.

(아래는 비공개 저장소가 없을 때 다시 받을 것)

- 2015 「물리학Ⅰ」 학습지 hwpx 5개, 2022 「물리학」 학습지 hwpx 5개, 「역학과 에너지」 학습지 hwpx 3개(새로 고친 것이 있으면 그것으로)
- 교과서 PDF(미래엔 물리학·역학과 에너지), 참고서 PDF(완자·하이탑) — 지금 드라이브 폴더에 있음
- 글꼴: 나눔고딕 ExtraBold, 카카오 작은글씨(zip), 나눔휴먼(zip), 강원교육새음, 한컴 산뜻돋움(2순위 이하라 없어도 됨)
- 성취수준 hwpx는 다시 안 받아도 됨(`book/curriculum/`에 정리됨)

작업 공간 준비: `pip install typst qrcode fonttools`. 드라이브 폴더 안 파일 목록은 `https://drive.google.com/embeddedfolderview?id=<폴더 id>`에서 읽고, 파일은 `https://drive.usercontent.google.com/download?id=<파일 id>&export=download&confirm=t`로 받는다(폴더는 "링크가 있는 모든 사용자"로 공유돼 있어야 함).

아직 정하지 않은 것

- 표지 확정(현재 시안: 물리학 뉴턴의 요람, 역학과 에너지 포물선 운동, 전자기와 양자 슈뢰딩거의 고양이 — 고양이 × 눈을 바꿀지), 책 제목·부제
- 견본으로 만들 첫 단원, 학생용·교사용·둘 다
- 출처 문구에 "미래엔, 권경필 외"로 쓸지
- '수업까지 같이' 하고 싶다는 것이 무엇인지(차시 원고, 발표 자료, 평가 자료 등)
- 2015 학습지 1-1단원이 "3. 물체에 힘이 작용하면…"부터 시작함(운동의 표현 부분이 따로 있는지), 「역학과 에너지」 Ⅱ 열과 에너지는 미완성, 「전자기와 양자」 학습지는 아직 없음
- 작업 시작은 선생님이 말씀하실 때
