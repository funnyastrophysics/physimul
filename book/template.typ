// 교재 틀 (B5). 본문 파일에서 #import "template.typ": * 후 #show: book.with(...)
// 학생용/교사용: typst compile --input mode=teacher ... (기본은 학생용)

#let MODE = sys.inputs.at("mode", default: "student")
// 판형: --input paper=a4 | b5 | tb(교과서 210×275) | ref(참고서 210×265). 기본 a4 (2026-12-08 A4로 정함)
#let PAPER = sys.inputs.at("paper", default: "a4")
// 쪽 아래 빈 곳에 메모 칸(쓰지 않음, --input memo=on 으로 켬)
#let MEMO = sys.inputs.at("memo", default: "off") == "on"
#let PAGE = (b5: (182mm, 257mm), a4: (210mm, 297mm), tb: (210mm, 275mm), ref: (210mm, 265mm)).at(PAPER)
#let TEACHER = MODE == "teacher"
// 인쇄소용: --input print=on 이면 쪽 바깥으로 재단 여유(도련) 3mm를 붙인다(쪽 크기 +6mm, 여백 +3mm)
#let PRINT = sys.inputs.at("print", default: "off") == "on"
#let BLEED = if PRINT { 3mm } else { 0mm }

// ── 색과 글꼴 ──
#let THEME = (
  phys: (main: rgb("#38A3EC"), deep: rgb("#0E62AD"), soft: rgb("#E8F5FE"), line: rgb("#B9DDF7")),
  mech: (main: rgb("#1565C0"), deep: rgb("#0B3F80"), soft: rgb("#E6EFFA"), line: rgb("#A9C3E8")),
  emq:  (main: rgb("#0D2B5E"), deep: rgb("#0D2B5E"), soft: rgb("#E5EAF3"), line: rgb("#A8B4CC")),
  adv:  (main: rgb("#33175F"), deep: rgb("#200C42"), soft: rgb("#EEE7F8"), line: rgb("#C9B8E6")),   // 고급 물리학: 짙은 보라
)
#let C = state("theme", THEME.phys)
#let ANS = rgb("#E0533D")            // 교사용 정답 색
#let GRAY = rgb("#6B7280")
#let HEAD = "NanumGothic"            // 제목: 나눔고딕 ExtraBold
#let BODY = "Kakao Small Sans"       // 본문: 카카오 작은글씨
#let HAND = "GangwonEduSaeeum"       // 선생님 한마디

#let unit-title = state("unit-title", "")
#let fresh-part = state("fresh-part", false)   // 중단원 제목 바로 뒤인지
#let sub-title = state("sub-title", "")
#let blank-no = counter("blank")
#let prob-no = counter("prob")

// ── 쪽 모양 ──
#let book(subject: "phys", body) = {
  C.update(THEME.at(subject))
  set page(
    width: PAGE.at(0) + 2 * BLEED, height: PAGE.at(1) + 2 * BLEED,
    margin: if PAPER == "b5" { (top: 20mm + BLEED, bottom: 20mm + BLEED, inside: 18mm + BLEED, outside: 16mm + BLEED) } else { (top: 22mm + BLEED, bottom: 22mm + BLEED, inside: 20mm + BLEED, outside: 18mm + BLEED) },
    // 머리글·바닥글 자리를 재단선 기준으로 고정(인쇄용에서 여백이 3mm 커져도 같은 자리)
    header-ascent: if PAPER == "b5" { 6mm } else { 6.6mm },
    footer-descent: if PAPER == "b5" { 6mm } else { 6.6mm },
    background: context {
      if not MEMO { return }
      let t = C.get()
      let p = here().page()
      let ends = query(<blk-end>).filter(m => m.location().page() == p)
      if ends.len() == 0 { return }
      let y = calc.max(..ends.map(m => m.location().position().y))
      let mt = if PAPER == "b5" { 20mm } else { 22mm }
      let mi = if PAPER == "b5" { 18mm } else { 20mm }
      let mo = if PAPER == "b5" { 16mm } else { 18mm }
      let lx = if calc.odd(p) { mi } else { mo }
      let w = PAGE.at(0) - mi - mo
      let y0 = y + 9mm
      let h = PAGE.at(1) - mt - y0
      if h < 38mm { return }
      place(top + left, dx: lx, dy: y0, block(width: w, height: h, radius: 3pt, stroke: 0.6pt + t.line, inset: (x: 4mm, y: 3mm), {
        text(font: HEAD, size: 8.5pt, fill: t.main, tracking: 1.5pt)[MEMO]
        let n = int((h - 12mm) / 8mm)
        for i in range(n) { place(top + left, dy: 9mm + i * 8mm, line(length: 100%, stroke: (paint: t.line, thickness: 0.4pt, dash: "dotted"))) }
      }))
    },
    header: context {
      let t = C.get()
      let p = counter(page).get().first()   // 책에 찍히는 쪽 번호
      let u = unit-title.get(); let s = sub-title.get()
      if u == "" { return }
      // 중단원이 시작하는 쪽에는 머리글을 쓰지 않는다(앞 중단원 이름이 남는 것 방지)
      if (query(<part-start>) + query(<extra-start>)).any(m => m.location().page() == here().page()) { return }
      set text(size: 7.5pt, fill: t.deep)
      let lab = [#u #h(2mm) #text(fill: t.main)[|] #h(2mm) #s]
      if calc.odd(p) { align(right, lab) } else { align(left, lab) }
      v(-2.2mm)
      line(length: 100%, stroke: 0.4pt + t.line)
    },
    footer: context {
      let t = C.get()
      let p = counter(page).get().first()   // 책에 찍히는 쪽 번호
      set text(size: 7pt, fill: GRAY)
      let num = box(fill: t.main, inset: (x: 2.2mm, y: 1.4mm), radius: 1pt, text(fill: white, weight: "bold", size: 8pt)[#p])
      let cr = [© 2026 이정태 · 수업용 자료, 무단 배포 금지]
      if calc.odd(p) { grid(columns: (1fr, auto), align: (left + horizon, right + horizon), cr, num) }
      else { grid(columns: (auto, 1fr), align: (left + horizon, right + horizon), num, cr) }
    },
  )
  set text(font: BODY, lang: "ko", size: if PAPER == "b5" { 9.4pt } else { 10.2pt })
  // 한글은 어절(띄어쓰기) 단위로만 줄을 바꾼다: "쌍/으로", "힘/을"처럼 낱말이 갈라지지 않게
  show regex("[가-힣]+"): it => box(it)
  set par(justify: true, leading: 0.82em, spacing: 1.5em)
  show math.equation: set text(font: "New Computer Modern Math")
  set table(stroke: 0.5pt + rgb("#C9D6E3"), inset: 2.2mm)
  show table.cell.where(y: 0): set text(weight: "bold")
  show table: set block(above: 4.5mm, below: 4.5mm)
  show table: set par(justify: false)
  show grid: set block(above: 4mm, below: 4mm)
  body
}

// ── 대단원 도입 쪽 ──
// links: 단원 연계 ((구분, 단원), ...). 구분은 "중학교 과학", "통합과학", "물리학", "이어서 배울 과목" 등
#let unit-opener(num, title, en, parts: (), standards: (), links: ()) = {
  pagebreak(weak: true, to: "odd")
  unit-title.update(""); sub-title.update("")
  [#metadata((num: num, title: title, en: en)) <unit-start>]
  context {
    let t = C.get()
    place(top + left, dx: (if PAPER == "b5" { -18mm } else { -20mm }) - BLEED, dy: (if PAPER == "b5" { -20mm } else { -22mm }) - BLEED, rect(width: PAGE.at(0) + 2 * BLEED, height: 100mm + BLEED, fill: t.main))
    place(top + left, dx: 0mm, dy: 2mm, text(font: HEAD, size: 80pt, fill: white.transparentize(15%))[#num])
    place(top + left, dx: 0mm, dy: 34mm, block[
      #text(size: 10pt, fill: white, tracking: 2pt, weight: "bold")[#upper(en)]
      #v(2mm)
      #text(font: HEAD, size: 30pt, fill: white)[#title]
    ])
    v(84mm)
    // 중단원과 소단원: 중단원 제목 바로 아래에 소단원을 붙이고, 중단원끼리는 넉넉히 띄운다
    let part-block(i, p, first) = {
      block(above: if first { 0mm } else { 8.5mm }, below: 0mm, {   // 다른 중단원끼리: 약 1줄
        // 절 표지(<sec-start>)의 값은 (num, title): 번호는 원고에 쓴 그대로(중단원마다 01부터든, 단원 전체로 이어 세든)
        let name-of(m) = if type(m.value) == dictionary { m.value.title } else { m.value }
        let pg(lbl, name) = {
          let ms = query(lbl).filter(m => name-of(m) == name)
          if ms.len() == 0 { [] } else { str(counter(page).at(ms.first().location()).first()) }
        }
        let sec-num(name, j) = {
          let ms = query(<sec-start>).filter(m => name-of(m) == name)
          if ms.len() == 0 { "0" + str(j + 1) } else { ms.first().value.num }
        }
        let leader = box(width: 1fr, inset: (x: 2mm), repeat(gap: 1.2mm, text(fill: t.line)[·]))
        grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
          text(font: HEAD, size: 13pt, fill: t.deep)[#(i + 1) #h(2mm) #p.at(0)], leader,
          text(font: HEAD, size: 11pt, fill: t.deep)[#pg(<part-start>, p.at(0))])
        set par(spacing: 0.7em)
        for (j, s) in p.at(1).enumerate() {
          // 중단원 제목과 첫 소단원 사이는 조금 더(약 0.8줄), 소단원끼리는 약 0.5줄
          block(above: if j == 0 { 4.5mm } else { 3mm }, below: 0mm, inset: (left: 7mm),
            grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
              text(size: 10pt)[#text(fill: t.main, weight: "bold")[#sec-num(s, j)] #h(2mm) #s], leader,
              text(size: 10pt, fill: GRAY)[#pg(<sec-start>, s)]))
        }
      })
        }
    // 중단원이 많거나(4개 이상) 절이 많으면(10개 이상) 두 단으로 나눠 한 쪽에 들어가게 한다(고급 물리학)
    let nsec = parts.map(p => p.at(1).len()).sum(default: 0)
    if parts.len() > 3 or nsec > 9 {
      // 절 수가 비슷해지도록 앞쪽 중단원들을 왼쪽 단에
      let acc = 0; let cut = parts.len()
      for (i, p) in parts.enumerate() {
        if acc + p.at(1).len() / 2 >= nsec / 2 and cut == parts.len() { cut = i }
        acc += p.at(1).len()
      }
      if cut == 0 { cut = 1 }
      set text(size: 0.94em)
      grid(columns: (1fr, 1fr), column-gutter: 9mm,
        { for (i, p) in parts.slice(0, cut).enumerate() { part-block(i, p, i == 0) } },
        { for (k, p) in parts.slice(cut).enumerate() { part-block(cut + k, p, k == 0) } })
    } else {
      for (i, p) in parts.enumerate() { part-block(i, p, i == 0) }
    }
    // 단원 연계: 이전 학년(중학교 과학·통합과학)과 앞뒤 과목에서 이어지는 단원
    // 차례가 두 단이 될 만큼 큰 단원(고급 물리학)은 연계 상자와 성취기준을 좁게 짠다
    let dense = parts.len() > 3 or nsec > 9
    if links.len() > 0 {
      v(if dense { 5mm } else { 7mm })
      block(width: 100%, stroke: 0.6pt + t.line, inset: (x: 4mm, y: if dense { 2.4mm } else { 3mm }), radius: 2pt, {
        text(font: HEAD, size: 10pt, fill: t.deep)[단원 연계]
        h(2mm)
        text(size: 7.5pt, fill: GRAY)[이전에 배운 단원과 이어서 배울 단원]
        v(if dense { 1.6mm } else { 2mm })
        set text(size: if dense { 8pt } else { 8.6pt })
        let cell((k, v)) = (box(fill: if k.starts-with("이어서") { t.main } else { t.deep.transparentize(15%) }, inset: (x: 1.6mm, y: 0.8mm), radius: 2pt, text(size: 7.5pt, fill: white, weight: "bold")[#k]), v)
        if links.len() >= 4 {
          // 항목이 많으면 두 단(구분·단원 짝 두 개씩)
          grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 2.5mm, row-gutter: 1.8mm, align: left + horizon, ..links.map(cell).flatten())
        } else {
          grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 2mm, align: left + horizon, ..links.map(cell).flatten())
        }
      })
      v(if dense { 4mm } else { 6mm })
    } else { v(9mm) }
    block(width: 100%, fill: t.soft, inset: 4mm, radius: 2pt, {
      text(font: HEAD, size: 10pt, fill: t.deep)[이 단원의 성취기준]
      v(1.5mm)
      set text(size: if dense { 8pt } else { 8.3pt })
      set par(leading: if dense { 0.85em } else { 0.95em })
      for s in standards {
        block(below: if dense { 2.4mm } else { 3.6mm }, grid(columns: (22mm, 1fr), gutter: 1mm, text(fill: t.deep, weight: "bold")[[#s.at(0)]], s.at(1)))
      }
    })
  }
  pagebreak()
}

// ── 중단원 시작 ──
#let part(num, title, unit: "") = {
  pagebreak(weak: true)
  unit-title.update(unit); sub-title.update([#num. #title])
  fresh-part.update(true)
  [#metadata(title) <part-start>]
  context {
    let t = C.get()
    block(width: 100%, below: 5mm, {
      grid(columns: (auto, 1fr), gutter: 3mm, align: horizon,
        box(fill: t.deep, inset: (x: 3mm, y: 2mm), radius: 2pt, text(font: HEAD, size: 17pt, fill: white)[#num]),
        text(font: HEAD, size: 20pt, fill: t.deep)[#title])
      v(1.5mm)
      line(length: 100%, stroke: 1.2pt + t.main)
    })
  }
}

// ── 절 제목: 파란 띠 ──
#let section(num, title) = {
  // 절은 새 쪽에서 시작(중단원 제목 바로 뒤는 그대로)
  context if not fresh-part.get() { pagebreak(weak: true) }
  fresh-part.update(false)
  [#metadata((num: num, title: title)) <sec-start>]
  blank-no.update(0)
  context {
    let t = C.get()
    block(width: 100%, above: 4mm, below: 4.5mm, breakable: false,
      rect(width: 100%, fill: t.main, inset: (x: 4mm, y: 2.6mm), radius: 1.5pt,
        text(font: HEAD, size: 13.5pt, fill: white)[#num #h(2.5mm) #title]))
  }
}

// 한 덩어리: 소제목 하나의 내용 전체를 한 쪽에 모은다(쪽이 넘어가면 통째로 다음 쪽으로)
// 덩어리 뒤에 같은 크기의 늘어나는 빈칸을 둔다: 쪽에 남는 공간이 덩어리 사이와 마지막 덩어리 아래에 똑같이 나뉜다
// (weak: 쪽 맨 위로 넘어간 빈칸은 사라진다)
#let keep(body) = {
  block(width: 100%, breakable: false, above: 10mm, { body; [#metadata("end") <blk-end>] })
  // 늘어나는 빈칸(weak)은 다음 덩어리의 위 간격(10mm)을 삼켜서, 쪽이 꽉 차면 덩어리끼리 붙는다.
  // 그래서 덩어리 아래에 줄지 않는 5mm를 먼저 둔다(쪽 끝에 걸리면 버려져 다음 쪽 맨 위는 비지 않는다).
  v(5mm)
  v(1fr, weak: true)
}

// 소제목 아래 단계(작은 제목): ▸ + 나눔고딕
#let subhead(body) = context {
  let t = C.get()
  // 아래 간격은 그림·표가 붙을 때(4mm)와 같게 맞춘다
  block(above: 7mm, below: 5mm, sticky: true,
    text(font: HEAD, size: 10.6pt, fill: t.deep)[#text(fill: t.main)[▸] #h(1mm)#body])
}

// 내용 표시 딱지: #tag[중학교 복습] (교육과정 밖은 #outside)
#let tag(body) = box(stroke: 0.6pt + GRAY, inset: (x: 1.4mm, y: 0.8mm), radius: 1.5pt, baseline: 0.8mm, text(size: 7pt, fill: GRAY, weight: "regular", body))

// 교육과정 밖 표시
#let outside = box(stroke: 0.6pt + GRAY, inset: (x: 1.4mm, y: 0.8mm), radius: 1.5pt, baseline: 0.8mm, text(size: 7pt, fill: GRAY, weight: "regular")[교육과정 밖])

// 소제목
#let topic(body) = context {
  let t = C.get()
  block(above: 5mm, below: 5.5mm, sticky: true,
    text(font: HEAD, size: 12pt, fill: t.deep)[#box(width: 2.2mm, height: 2.2mm, fill: t.main, baseline: -0.4mm) #h(1.5mm)#body])
}

// ── 빈칸 ──
// #bl[정답] : 학생용은 번호 붙은 밑줄, 교사용은 정답이 빨간 글씨로
#let bl(ans, w: auto) = {
  blank-no.step()
  context {
    let t = C.get()
    let n = blank-no.get().first()
    let num = text(size: 6pt, fill: t.main, weight: "bold", baseline: -0.6em)[#n]
    let width = if w == auto { calc.max(12mm, measure(ans).width + 6mm) } else { w }
    // 학생용도 정답을 보이지 않게(hide) 넣어 두어 두 판의 줄 높이·쪽 배치가 똑같게 한다
    let a = align(center, text(fill: ANS, weight: "bold")[#ans])
    box(width: width, stroke: (bottom: 0.5pt + t.main), inset: (bottom: 0.6mm), outset: (bottom: 0.3mm),
      if TEACHER { a } else { hide(a) })
    num
  }
}
// 고르기: #pick("변한다", "변하지 않는다", ok: 2)
#let pick(..opts, ok: 1) = {
  let items = opts.pos().enumerate().map(((i, o)) => {
    let mark = TEACHER and i + 1 == ok
    box(stroke: if mark { 0.7pt + ANS } else { none }, inset: (x: 0.6mm, y: 0.3mm), outset: (y: 0.5mm), radius: 40%,
      text(fill: if mark { ANS } else { black }, o))
  })
  [( #items.join[, ] )]
}

// ── 상자들 ──
#let concept(title: none, body) = context {
  let t = C.get()
  block(width: 100%, fill: t.soft, inset: (x: 4mm, y: 3mm), radius: 2pt, stroke: (left: 2.2pt + t.main), breakable: false, {
    if title != none { text(font: HEAD, size: 9.5pt, fill: t.deep)[#title]; v(1mm) }
    body
  })
}
#let eqbox(body, note: none) = context {
  let t = C.get()
  align(center, block(stroke: 0.8pt + t.main, inset: (x: 6mm, y: 3mm), radius: 2pt, {
    body
    if note != none { h(4mm); text(size: 8.5pt, fill: GRAY)[#note] }
  }))
}
#let tip(body) = context {
  let t = C.get()
  block(width: 100%, inset: (x: 4mm, y: 2.8mm), radius: 6pt, stroke: (paint: t.main, thickness: 0.6pt, dash: "dashed"), breakable: false,
    grid(columns: (auto, 1fr), gutter: 3mm, align: horizon,
      box(fill: t.main, inset: (x: 1.8mm, y: 1.2mm), radius: 3pt, text(fill: white, size: 7.5pt, weight: "bold")[선생님 한마디]),
      text(font: HAND, size: 12.5pt, fill: t.deep, body)))
}
#let more(title, body) = context {   // 더 알아보기, 교육과정 밖 내용 등
  let t = C.get()
  block(width: 100%, inset: (x: 4mm, y: 3mm), radius: 2pt, stroke: 0.6pt + t.line, breakable: false, {
    text(font: HEAD, size: 9pt, fill: t.main)[#title]
    v(1mm)
    set text(size: 8.8pt)
    body
  })
}

// 예제: 풀이는 교사용에만, 학생용에는 풀이 칸
#let example(body, sol: none, space: 22mm) = context {
  let t = C.get()
  block(width: 100%, inset: (x: 4mm, y: 3mm), radius: 2pt, stroke: 0.7pt + t.main, breakable: false, {
    box(fill: t.deep, inset: (x: 2mm, y: 1mm), radius: 1.5pt, text(fill: white, size: 8pt, weight: "bold")[예제])
    h(2mm)
    body
    // 학생용 풀이 칸과 같은 높이 안에 교사용 풀이를 넣어 두 판의 쪽 배치를 똑같이 한다
    v(1.5mm)
    // 풀이 칸은 space와 교사용 풀이 높이 중 큰 쪽(칸을 줄여도 풀이가 잘리지 않는다)
    layout(sz => {
      let solbox = block(width: 100%, fill: rgb("#FFF4F1"), inset: 3mm, radius: 2pt, text(size: 8.8pt)[#text(fill: ANS, weight: "bold")[풀이] #h(1.5mm) #sol])
      let need = if sol != none { measure(block(width: sz.width, solbox)).height + 1mm } else { 0mm }
      block(width: 100%, height: calc.max(space, need), if TEACHER and sol != none { solbox })
    })
  })
}

// 식 칸: 학생용은 빈 상자(직접 쓰기), 교사용은 상자 안에 식이 보인다. 두 판의 크기는 같다
#let fbox(body, w: 62mm, h: 13mm) = context {
  let t = C.get()
  let f = text(fill: ANS, size: 11pt, body)
  align(center, box(width: w, height: h, stroke: 0.8pt + t.main, radius: 2pt, align(center + horizon, if TEACHER { f } else { hide(f) })))
}

// 증명해 보기: 예제와 같은 모양, 풀이 칸에 직접 증명
#let proof(body, sol: none, space: 24mm) = context {
  let t = C.get()
  block(width: 100%, inset: (x: 4mm, y: 3mm), radius: 2pt, stroke: (paint: t.main, thickness: 0.7pt, dash: "dashed"), breakable: false, {
    box(fill: t.main, inset: (x: 2mm, y: 1mm), radius: 1.5pt, text(fill: white, size: 8pt, weight: "bold")[증명해 보기])
    h(2mm)
    body
    v(1.5mm)
    layout(sz => {
      let solbox = block(width: 100%, fill: rgb("#FFF4F1"), inset: 3mm, radius: 2pt, text(size: 8.8pt)[#text(fill: ANS, weight: "bold")[증명] #h(1.5mm) #sol])
      let need = if sol != none { measure(block(width: sz.width, solbox)).height + 1mm } else { 0mm }
      block(width: 100%, height: calc.max(space, need), if TEACHER and sol != none { solbox })
    })
  })
}

// 그림: 그림(내용)과 설명, 출처
#let fig(body, cap: none, src: none) = context {
  let t = C.get()
  figure(kind: "fig", supplement: none, numbering: none, gap: 1.5mm,
    body,
    caption: if cap != none or src != none {
      set text(size: 7.8pt, fill: GRAY)
      [#if cap != none { cap }#if src != none { h(2mm); text(size: 7pt)[(출처: #src)] }]
    })
}
// 사진 자리(맛보기에서 아직 넣지 않은 사진)
#let photo(desc, w: 40mm, h: 26mm) = context {
  let t = C.get()
  box(width: w, height: h, fill: t.soft, stroke: (paint: t.line, dash: "dashed"), radius: 2pt,
    align(center + horizon, text(size: 7.5pt, fill: t.deep)[사진 자리 \ #desc]))
}

// ── 확인 문제 ──
// 확인 문제 묶음: 문제끼리 붙어 다니고(한 쪽에), 문제 사이와 묶음 아래에 남는 공간을 고르게 나눈다
#let practice(body) = {
  body
  block(height: 0pt, above: 0pt, below: 0pt)   // 마지막 문제가 붙을 빈 덩어리(묶음의 끝)
  v(1fr, weak: true)
}
#let practice-head() = context {
  let t = C.get()
  prob-no.update(0)
  block(above: 10mm, below: 3mm, sticky: true, {
    box(fill: t.deep, inset: (x: 2.5mm, y: 1.4mm), radius: 1.5pt, text(font: HEAD, fill: white, size: 10pt)[확인 문제])
    h(2mm); box(width: 1fr, line(length: 100%, stroke: 0.6pt + t.deep))
  })
}
#let prob(body, ans: none, sol: none, space: 16mm) = {
  prob-no.step()
  context {
    let t = C.get()
    let n = prob-no.get().first()
    // sticky: 한 묶음의 문제들이 서로 붙어 다녀 한 쪽에 함께 놓인다
    block(width: 100%, below: 10mm, breakable: false, sticky: true, grid(columns: (7mm, 1fr), gutter: 0mm,
      text(font: HEAD, size: 11pt, fill: t.main)[#if n < 10 [0]#n],
      {
        body
        v(1mm)
        // 풀이 칸은 space와 교사용 정답 높이 중 큰 쪽
        layout(sz => {
          let abox = block(width: 100%, fill: rgb("#FFF4F1"), inset: (x: 3mm, y: 2mm), radius: 2pt, text(size: 8.6pt)[#text(fill: ANS, weight: "bold")[정답] #ans #if sol != none [#h(2mm) #text(fill: GRAY)[|] #h(2mm) #sol]])
          let need = if ans != none { measure(block(width: sz.width, abox)).height + 1mm } else { 0mm }
          block(width: 100%, height: calc.max(space, need), if TEACHER and ans != none { abox })
        })
      }))
  }
  // 문제 사이에도 남는 공간을 고르게 나눈다
  v(1fr, weak: true)
}
// 보기
#let bogi(..items) = context {
  let t = C.get()
  block(width: 100%, stroke: 0.5pt + GRAY, inset: (x: 3.5mm, y: 2.5mm), radius: 2pt, above: 2mm, below: 2mm, {
    set par(spacing: 0.8em)
    for (i, it) in items.pos().enumerate() { [#("ㄱ", "ㄴ", "ㄷ", "ㄹ").at(i). #it \ ] }
  })
}
#let choices(..cs) = {
  let circ = ("①", "②", "③", "④", "⑤")
  grid(columns: (1fr,) * calc.min(5, cs.pos().len()), gutter: 1mm, ..cs.pos().enumerate().map(((i, c)) => [#circ.at(i) #c]))
}

// ── 그림 도구 (mm 단위 좌표, 원점 왼쪽 위, y는 아래로) ──
#let canvas(w, h, ..items) = box(width: w * 1mm, height: h * 1mm, { for it in items.pos() { it } })
#let P(x, y, c) = place(top + left, dx: x * 1mm, dy: y * 1mm, c)
#let L(x1, y1, x2, y2, s: 0.6pt + black) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let A(x1, y1, x2, y2, col: black, w: 0.9pt, head: 2.2) = {
  let dx = x2 - x1; let dy = y2 - y1
  let len = calc.sqrt(dx * dx + dy * dy)
  let ux = dx / len; let uy = dy / len
  let bx = x2 - ux * head * 0.85; let by = y2 - uy * head * 0.85
  L(x1, y1, bx, by, s: w + col)
  place(top + left, polygon(fill: col, stroke: none,
    (x2 * 1mm, y2 * 1mm),
    ((x2 - ux * head - uy * head * 0.45) * 1mm, (y2 - uy * head + ux * head * 0.45) * 1mm),
    ((x2 - ux * head + uy * head * 0.45) * 1mm, (y2 - uy * head - ux * head * 0.45) * 1mm)))
}
#let T(x, y, body, anchor: center + horizon) = place(top + left, dx: x * 1mm, dy: y * 1mm,
  place(anchor, body))
#let R(x, y, w, h, fill: none, s: 0.6pt + black, r: 0pt) = P(x, y, rect(width: w * 1mm, height: h * 1mm, fill: fill, stroke: s, radius: r))
#let Circ(x, y, r, fill: none, s: 0.6pt + black) = P(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let Poly(..pts, fill: none, s: 0.6pt + black) = place(top + left, polygon(fill: fill, stroke: s, ..pts.pos().map(((x, y)) => (x * 1mm, y * 1mm))))
#let Path(..pts, s: 0.6pt + black) = place(top + left, curve(stroke: s, curve.move((pts.pos().first().at(0) * 1mm, pts.pos().first().at(1) * 1mm)), ..pts.pos().slice(1).map(((x, y)) => curve.line((x * 1mm, y * 1mm)))))
// 그래프 축
#let axes(x0, y0, w, h, xl: none, yl: none, col: black) = {
  A(x0, y0, x0 + w, y0, col: col, w: 0.6pt, head: 1.8)
  A(x0, y0, x0, y0 - h, col: col, w: 0.6pt, head: 1.8)
  T(x0 - 1.5, y0 + 1.8, text(size: 7pt)[0])
  if xl != none { T(x0 + w, y0 + 3.2, text(size: 7.5pt, xl), anchor: right + horizon) }
  if yl != none { T(x0 + 1.5, y0 - h - 1, text(size: 7.5pt, yl), anchor: left + bottom) }
}

// ── 부록 같은 대단원 밖의 장 ──
#let extra-chapter(title, en) = {
  pagebreak(weak: true, to: "odd")
  unit-title.update(title); sub-title.update(en)
  [#metadata((title: title, en: en)) <extra-start>]
  context {
    let t = C.get()
    block(width: 100%, below: 8mm, {
      text(size: 9pt, fill: t.main, weight: "bold", tracking: 2pt)[#upper(en)]
      v(1mm)
      text(font: HEAD, size: 24pt, fill: t.deep)[#title]
      v(1.5mm)
      line(length: 100%, stroke: 1.2pt + t.main)
    })
  }
}

// ── 책 전체 차례: 대단원·중단원·절과 쪽 번호 ──
#let book-toc() = context {
  let t = C.get()
  let marks = query(<unit-start>).map(m => (kind: "unit", m: m)) + query(<part-start>).map(m => (kind: "part", m: m)) + query(<sec-start>).map(m => (kind: "sec", m: m)) + query(<extra-start>).map(m => (kind: "extra", m: m))
  marks = marks.sorted(key: x => (x.m.location().page(), x.m.location().position().y))
  // 항목이 많으면(고급 물리학: 66개) 두 단으로 좁혀 한 쪽에 넣는다
  let two = marks.len() > 45
  let sp(a, b) = if two { b } else { a }
  let pg(m) = str(counter(page).at(m.location()).first())
  let leader = box(width: 1fr, inset: (x: 2mm), repeat(gap: 1.2mm, text(fill: t.line)[·]))
  text(font: HEAD, size: 26pt, fill: t.deep)[차례]
  v(sp(10mm, 6mm))
  let body = {
    let pi = 0; let si = 0; let first = true
    for x in marks {
      if x.kind == "unit" {
        pi = 0
        block(above: if first { 0mm } else { sp(9mm, 6.5mm) }, below: 0mm, sticky: true, grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
          box(fill: t.main, inset: (x: 3mm, y: sp(2mm, 1.6mm)), radius: 2pt, text(font: HEAD, size: sp(14pt, 12pt), fill: white)[#x.m.value.num #h(2mm) #x.m.value.title]),
          leader, text(font: HEAD, size: sp(12pt, 10.5pt), fill: t.deep)[#pg(x.m)]))
      } else if x.kind == "extra" {
        block(above: sp(9mm, 6.5mm), below: 0mm, grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
          box(stroke: 1pt + t.main, inset: (x: 3mm, y: sp(2mm, 1.6mm)), radius: 2pt, text(font: HEAD, size: sp(14pt, 12pt), fill: t.deep)[#x.m.value.title]),
          leader, text(font: HEAD, size: sp(12pt, 10.5pt), fill: t.deep)[#pg(x.m)]))
      } else if x.kind == "part" {
        pi += 1; si = 0
        block(above: sp(6mm, 4mm), below: 0mm, sticky: true, inset: (left: sp(4mm, 2mm)), grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
          text(font: HEAD, size: sp(12.5pt, 10.5pt), fill: t.deep)[#pi #h(2mm) #x.m.value], leader, text(font: HEAD, size: sp(11pt, 9.5pt), fill: t.deep)[#pg(x.m)]))
      } else {
        si += 1
        // 중단원 바로 아래 첫 절은 조금 더 띄운다(대단원 도입 쪽 차례와 같은 간격)
        block(above: if si == 1 { sp(4.5mm, 2.8mm) } else { sp(3mm, 1.9mm) }, below: 0mm, inset: (left: sp(11mm, 6mm)), grid(columns: (auto, 1fr, auto), align: (left + bottom, bottom, right + bottom),
          text(size: sp(10.2pt, 8.8pt))[#text(fill: t.main, weight: "bold")[#x.m.value.num] #h(sp(2mm, 1.5mm)) #x.m.value.title], leader, text(size: sp(10pt, 8.6pt), fill: GRAY)[#pg(x.m)]))
      }
      first = false
    }
  }
  if two { columns(2, gutter: 9mm, body) } else { body }
}
