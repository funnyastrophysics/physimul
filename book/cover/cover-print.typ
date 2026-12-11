// 인쇄소용 앞표지: 재단 여유(도련) 3mm를 붙인 216×303mm(A4 기준).
// 재단 여유에는 표지 가장자리를 거울처럼 비춘 그림을 채운다(모눈·색 띠가 종이 끝까지 이어지도록).
// 뒤표지와 책등은 인쇄소가 정해 주는 책등 두께를 받은 뒤 만든다.
#import "cover.typ": cover-a4, DESIGN, THEMES
#let B = 3mm
#set page(width: 210mm + 2 * B, height: 297mm + 2 * B, margin: 0pt)
#set text(font: "Kakao Small Sans", lang: "ko")
#let keys = sys.inputs.at("keys", default: "phys,mech,emq").split(",")
#for (n, k) in keys.enumerate() {
  if n > 0 { pagebreak() }
  let c = box(width: 210mm, height: 297mm, clip: true, cover-a4(DESIGN.at(k), k))
  for (i, j) in ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1), (0, 0)) {
    place(top + left, dx: B + i * 210mm, dy: B + j * 297mm,
      scale(x: if i == 0 { 100% } else { -100% }, y: if j == 0 { 100% } else { -100% }, origin: center + horizon, reflow: false, c))
  }
}
