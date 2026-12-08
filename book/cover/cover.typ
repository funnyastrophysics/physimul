// 물리 느낌 표지 D·E·F. 무늬는 art.py가 만든 SVG. 글꼴: 나눔고딕 ExtraBold(제목), 카카오 작은글씨(나머지)
#let THEMES = (
  phys: (main: rgb("#38A3EC"), deep: rgb("#0E62AD"), soft: rgb("#E8F5FE"),
         title: ("PHYSICS",), en: "PHYSICS", units: "힘과 에너지 · 전기와 자기 · 빛과 물질"),
  mech: (main: rgb("#1565C0"), deep: rgb("#0B3F80"), soft: rgb("#E6EFFA"),
         title: ("MECHANICS", "& ENERGY"), en: "MECHANICS & ENERGY", units: "시공간과 운동 · 열과 에너지 · 탄성파와 소리"),
  emq:  (main: rgb("#0D2B5E"), deep: rgb("#0D2B5E"), soft: rgb("#E5EAF3"),
         title: ("ELECTROMAGNETISM", "& QUANTUM"), en: "ELECTROMAGNETISM & QUANTUM", units: "전자기적 상호작용 · 빛과 정보통신 · 양자와 미시세계"),
)
#let head = "NanumGothic"
#let body = "Kakao Small Sans"
#let author = "이정태 지음"

// 판형 B5(182×257mm). 그림은 A4(210×297) 좌표로 그리고 86.67%로 줄인다(B5 ≈ A4 × 0.8667).
#set page(width: 182mm, height: 257mm, margin: 0pt)
#set text(font: body, lang: "ko")

#let at(x, y, c) = place(top + left, dx: x * 1mm, dy: y * 1mm, c)

#let titleblock(t, y: 22) = {
  at(20.5, y, text(font: head, size: 16pt, fill: t.main, tracking: 4pt)[HIGH SCHOOL])
  let one = t.title.len() == 1
  let sz = if one { 68pt } else { 44pt }
  for (i, line) in t.title.enumerate() {
    at(19, y + 9 + i * 17, text(font: head, size: sz, fill: t.deep, tracking: if one { 1pt } else { 0pt })[#line])
  }
}

#let footer(t, y: 262, color: white) = at(20, y, block(width: 170mm)[
  #text(size: 8.5pt, fill: color.transparentize(25%))[#t.units]
  #v(3mm)
  #text(size: 12.5pt, fill: color, weight: "bold")[#author] #h(1fr) #text(size: 9pt, fill: color.transparentize(30%))[2026]
])

#let eq(t, e) = place(top + right, dx: -14mm, dy: 104mm, text(size: 9.5pt, fill: t.main, e))

// 과목마다 그림: 물리학 = 뉴턴의 요람(I), 역학과 에너지 = 포물선 운동(D), 전자기와 양자 = 슈뢰딩거의 고양이(J)
#let DESIGN = (phys: "I", mech: "D", emq: "J")

#let cover-a4(design, key) = {
  let t = THEMES.at(key)
  at(0, 0, image("art/" + design + "-" + key + ".svg", width: 210mm))
  if design == "D" {
    titleblock(t)
    let m(s, c) = text(size: 10pt, fill: c, s)
    at(60, 148, m($arrow(v)$, t.deep))
    at(57, 184, m($v_x$, t.main))
    at(35, 166, m($v_y$, t.main))
    at(110, 136, m($m g$, rgb("#E0533D")))
    eq(t, $y = (tan theta) x - g / (2 v_0^2 cos^2 theta) x^2$)
    footer(t)
  } else if design == "E" {
    titleblock(t)
    eq(t, $arrow(E) = k q / r^2 hat(r)$)
    footer(t)
  } else if design == "G" {
    titleblock(t)
    let m(s) = text(size: 9.5pt, fill: t.deep, s)
    at(69.5, 174.5, m($F$)); at(137.5, 174.5, m($F'$))
    eq(t, $1 / a + 1 / b = 1 / f$)
    footer(t)
  } else if design == "H" {
    titleblock(t)
    let m(s) = text(size: 8.5pt, fill: t.deep, s)
    at(171, 219.6, m($n = 1$)); at(171, 137.1, m($n = 2$)); at(171, 121.4, m($n = 3$)); at(171, 108.8, m($n = infinity$))
    place(top + right, dx: -14mm, dy: 150mm, text(size: 9.5pt, fill: t.main, $E_n = - 13.6 / n^2 "eV"$))
    footer(t)
  } else if design == "I" {
    titleblock(t)
    at(154, 185, text(size: 10pt, fill: t.deep, $arrow(v)$))
    eq(t, $m_1 v_1 + m_2 v_2 = m_1 v'_1 + m_2 v'_2$)
    footer(t)
  } else if design == "J" {
    titleblock(t)
    eq(t, $|psi chevron.r = 1 / sqrt(2) (|"살아 있음" chevron.r + |"죽음" chevron.r)$)
    footer(t)
  } else {
    titleblock(t)
    eq(t, $d sin theta = m lambda$)
    footer(t)
  }
}

#let cover(design, key) = place(top + left, scale(86.667%, origin: top + left, reflow: false,
  box(width: 210mm, height: 297mm, clip: true, cover-a4(design, key))))

#for k in ("phys", "mech", "emq") { cover(DESIGN.at(k), k); pagebreak(weak: true) }
