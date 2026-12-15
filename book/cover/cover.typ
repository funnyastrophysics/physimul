// 물리 느낌 표지 D·E·F. 무늬는 art.py가 만든 SVG. 글꼴: 나눔고딕 ExtraBold(제목), 카카오 작은글씨(나머지)
#let THEMES = (
  phys: (main: rgb("#38A3EC"), deep: rgb("#0E62AD"), soft: rgb("#E8F5FE"),
         title: "물리학", en: "PHYSICS", units: (("힘과 에너지", "Force & Energy"), ("전기와 자기", "Electricity & Magnetism"), ("빛과 물질", "Light & Matter"))),
  mech: (main: rgb("#1565C0"), deep: rgb("#0B3F80"), soft: rgb("#E6EFFA"),
         title: "역학과 에너지", en: "MECHANICS & ENERGY", units: (("시공간과 운동", "Space-Time & Motion"), ("열과 에너지", "Heat & Energy"), ("탄성파와 소리", "Elastic Waves & Sound"))),
  emq:  (main: rgb("#0D2B5E"), deep: rgb("#0D2B5E"), soft: rgb("#E5EAF3"),
         title: "전자기와 양자", en: "ELECTROMAGNETISM & QUANTUM", units: (("전자기적 상호작용", "Electromagnetic Interactions"), ("빛과 정보통신", "Light & Information"), ("양자와 미시세계", "Quantum & Microscopic World"))),
  // 고급 물리학 시안 세 가지(색만 다름, 단원 이름은 성취기준을 받은 뒤 넣는다)
  advN: (main: rgb("#0B1A3C"), deep: rgb("#050E26"), soft: rgb("#E3E7F0"), title: "고급 물리학", en: "ADVANCED PHYSICS", units: (("단원 이름", "성취기준을 받으면 넣습니다"), ("단원 이름", ""), ("단원 이름", ""))),
  advP: (main: rgb("#33175F"), deep: rgb("#200C42"), soft: rgb("#EEE7F8"), title: "고급 물리학", en: "ADVANCED PHYSICS", units: (("단원 이름", "성취기준을 받으면 넣습니다"), ("단원 이름", ""), ("단원 이름", ""))),
  advI: (main: rgb("#1F1650"), deep: rgb("#120C33"), soft: rgb("#E8E6F5"), title: "고급 물리학", en: "ADVANCED PHYSICS", units: (("단원 이름", "성취기준을 받으면 넣습니다"), ("단원 이름", ""), ("단원 이름", ""))),
  // 고급 물리학 확정: 시안 ②(짙은 보라 + 전자기파). 단원 4개
  adv: (main: rgb("#33175F"), deep: rgb("#200C42"), soft: rgb("#EEE7F8"), title: "고급 물리학", en: "ADVANCED PHYSICS", units: (("역학", "Mechanics"), ("전자기학", "Electromagnetism"), ("광학", "Optics"), ("현대 물리", "Modern Physics"))),
)
#let head = "NanumGothic"
#let body = "Kakao Small Sans"
#let author = "이정태 지음"

// 판형: 기본 A4(210×297). 그림은 A4 좌표로 그린다. --input paper=b5 이면 86.67%로 줄여 B5(182×257)로.
#let B5 = sys.inputs.at("paper", default: "a4") == "b5"
#set page(width: if B5 { 182mm } else { 210mm }, height: if B5 { 257mm } else { 297mm }, margin: 0pt)
#set text(font: body, lang: "ko")

#let at(x, y, c) = place(top + left, dx: x * 1mm, dy: y * 1mm, c)

#let titleblock(t, y: 24) = {
  at(20, y, text(size: 10pt, fill: t.main, weight: "bold", tracking: 2.5pt)[#t.en])
  // 학생 이름 쓰는 칸: 제목 오른쪽에 밑줄 두 개
  for (i, lab) in ("학번", "이름").enumerate() {
    at(146, y + 14 + i * 12, box(width: 44mm, {
      text(size: 9pt, fill: t.main)[#lab]
      h(2mm)
      box(width: 1fr, height: 0.9em, stroke: (bottom: 0.6pt + t.deep))
    }))
  }
  at(19, y + 9, text(font: head, size: if t.title.clusters().len() > 3 { 52pt } else { 64pt }, fill: t.deep)[#t.title])
}

#let footer(t, color: white) = {
  // 단원 구분: 색 띠 위쪽에 번호 목록
  at(20, 226, block(width: 170mm, {
    set par(leading: 0.9em)
    // 번호 · 한글 이름 · 영어 이름을 칸을 맞춰 쓴다
    grid(columns: (7mm, auto, auto), column-gutter: (0mm, 6mm), row-gutter: 3.2mm,
      ..t.units.enumerate().map(((i, u)) => (
        text(size: 11pt, fill: color, weight: "bold")[#(i + 1).],
        text(size: 11pt, fill: color, weight: "bold")[#u.at(0)],
        text(size: 10pt, fill: color.transparentize(25%))[#u.at(1)],
      )).flatten())
  }))
  at(20, 274, block(width: 170mm)[
    #text(size: 10pt, fill: color, weight: "bold")[2026] #h(1fr) #text(size: 12.5pt, fill: color, weight: "bold")[#author] #h(1.5mm) #text(size: 11pt, fill: color.transparentize(45%))[for YMK]
  ])
}

#let eq(t, e) = place(top + right, dx: -14mm, dy: 90mm, text(size: 9.5pt, fill: t.main, e))

// 과목마다 그림: 물리학 = 뉴턴의 요람(I), 역학과 에너지 = 포물선 운동(D), 전자기와 양자 = 슈뢰딩거의 고양이(J)
#let DESIGN = (phys: "I", mech: "D", emq: "J", adv: "L")

#let cover-a4(design, key) = {
  let t = THEMES.at(key)
  at(0, 0, image("art/" + design + "-" + key + ".svg", width: 210mm))
  if design == "D" {
    titleblock(t)
    let m(s, c) = text(size: 10pt, fill: c, s)
    at(60, 134, m($arrow(v)$, t.deep))
    at(57, 170, m($v_x$, t.main))
    at(35, 152, m($v_y$, t.main))
    at(110, 122, m($m g$, rgb("#E0533D")))
    eq(t, $y = (tan theta) x - g / (2 v_0^2 cos^2 theta) x^2$)
    footer(t)
  } else if design == "E" {
    titleblock(t)
    eq(t, $arrow(E) = k q / r^2 hat(r)$)
    footer(t)
  } else if design == "G" {
    titleblock(t)
    let m(s) = text(size: 9.5pt, fill: t.deep, s)
    at(69.5, 160.5, m($F$)); at(137.5, 160.5, m($F'$))
    eq(t, $1 / a + 1 / b = 1 / f$)
    footer(t)
  } else if design == "H" {
    titleblock(t)
    let m(s) = text(size: 8.5pt, fill: t.deep, s)
    at(171, 205.6, m($n = 1$)); at(171, 123.1, m($n = 2$)); at(171, 107.4, m($n = 3$)); at(171, 94.8, m($n = infinity$))
    place(top + right, dx: -14mm, dy: 136mm, text(size: 9.5pt, fill: t.main, $E_n = - 13.6 / n^2 "eV"$))
    footer(t)
  } else if design == "I" {
    titleblock(t)
    at(154, 171, text(size: 10pt, fill: t.deep, $arrow(v)$))
    eq(t, $m_1 v_1 + m_2 v_2 = m_1 v'_1 + m_2 v'_2$)
    footer(t)
  } else if design == "K" {
    titleblock(t)
    let m(x) = text(size: 10pt, fill: t.deep, x)
    at(157.6, 84, m($arrow(L)$)); at(121.8, 192, text(size: 10pt, fill: rgb("#E0533D"), $m g$)); at(145.4, 114, m($omega_p$))
    place(top + left, dx: 20mm, dy: 90mm, text(size: 9.5pt, fill: t.main, $arrow(tau) = (d arrow(L)) / (d t)$))
    footer(t)
  } else if design == "L" {
    titleblock(t)
    let m(x) = text(size: 10.5pt, fill: t.deep, x)
    at(42, 121, m($arrow(E)$)); at(77, 150, m($arrow(B)$)); at(189, 115, m($c$)); at(70, 105, text(size: 9pt, fill: t.deep, $lambda$))
    place(top + left, dx: 20mm, dy: 88mm, text(size: 9.5pt, fill: t.main, $nabla times arrow(E) = - (partial arrow(B)) / (partial t)$))
    footer(t)
  } else if design == "M" {
    titleblock(t)
    let m(x) = text(size: 8.5pt, fill: t.deep, x)
    for (n, y) in ((1, 196.5), (2, 162.0), (3, 104.5)) { at(162, y - 2.2, m($n = #n$)) }
    at(33, 95, text(size: 9pt, fill: t.deep, $E$))
    eq(t, $E_n = (n^2 pi^2 ħ^2) / (2 m L^2)$)
    footer(t)
  } else if design == "N" {
    titleblock(t)
    at(34, 85, text(size: 8.5pt, fill: t.deep)[빛])
    eq(t, $G_(mu nu) = (8 pi G) / c^4 T_(mu nu)$)
    footer(t)
  } else if design == "O" {
    titleblock(t)
    let m(x) = text(size: 10pt, fill: t.deep, x)
    at(186, 113, m($arrow(B)$)); at(167, 136, m($q$)); at(183, 137, text(size: 10pt, fill: rgb("#E0533D"), $arrow(v)$))
    place(top + left, dx: 20mm, dy: 90mm, text(size: 9.5pt, fill: t.main, $arrow(F) = q arrow(v) times arrow(B)$))
    footer(t)
  } else if design == "P" {
    titleblock(t)
    at(108, 72, text(size: 9pt, fill: t.deep, $z$))
    eq(t, $hat(H) psi = E psi$)
    footer(t)
  } else if design == "Q" {
    titleblock(t)
    // 맥스웰 방정식 네 줄을 크게
    place(top + left, dx: 0mm, dy: 96mm, box(width: 210mm, align(center, {
      set text(size: 21pt, fill: t.deep)
      grid(columns: (auto,), row-gutter: 9mm, align: center + horizon,
        $integral.cont arrow(E) dot d arrow(A) = q / epsilon_0$,
        $integral.cont arrow(B) dot d arrow(A) = 0$,
        $integral.cont arrow(E) dot d arrow(s) = - (d Phi_B) / (d t)$,
        $integral.cont arrow(B) dot d arrow(s) = mu_0 epsilon_0 (d Phi_E) / (d t) + mu_0 I$,
      )
      v(9mm)
      text(size: 9pt, fill: t.main, tracking: 2pt)[MAXWELL'S EQUATIONS]
    })))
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

#let cover(design, key) = place(top + left, scale(if B5 { 86.667% } else { 100% }, origin: top + left, reflow: false,
  box(width: 210mm, height: 297mm, clip: true, cover-a4(design, key))))

#for k in ("phys", "mech", "emq", "adv") { cover(DESIGN.at(k), k); pagebreak(weak: true) }
