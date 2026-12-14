// 인쇄소용 펼침 표지: 뒤표지 + 책등 + 앞표지, 사방 재단 여유(도련) 3mm.
// 폭 = 3 + 210 + 책등 + 210 + 3 mm, 높이 = 303mm. 책등 두께는 --input spine=4.5 (mm, 인쇄소가 알려 준 값)
// 과목은 --input key=phys|mech|emq. 아래 색 띠(재단선 기준 214mm부터)는 뒤표지·책등·앞표지를 한 줄로 잇는다.
#import "cover.typ": cover-a4, DESIGN, THEMES
#let B = 3mm
#let key = sys.inputs.at("key", default: "phys")
#let S = float(sys.inputs.at("spine", default: "4.5")) * 1mm
#let GUIDE = sys.inputs.at("guide", default: "off") == "on"   // 미리보기용 재단선·접는 선(인쇄 파일에는 끔)
#let t = THEMES.at(key)
#let F = B + 210mm + S        // 앞표지 왼쪽 끝
#let BAND = 214mm
#set page(width: 2 * B + 420mm + S, height: 297mm + 2 * B, margin: 0pt)
#set text(font: "Kakao Small Sans", lang: "ko")
#let at(x, y, c) = place(top + left, dx: x, dy: y, c)

// 바탕: 흰색, 아래 색 띠는 처음부터 끝까지
#at(0mm, 0mm, rect(width: 100%, height: 100%, fill: white))
#at(0mm, B + BAND, rect(width: 100%, height: 297mm - BAND + B, fill: t.main))

// ── 앞표지(오른쪽): 원래 표지를 얹고, 위·아래·오른쪽 재단 여유는 가장자리를 거울처럼 비춰 채운다
#let c = box(width: 210mm, height: 297mm, clip: true, cover-a4(DESIGN.at(key), key))
#for (i, j) in ((0, -1), (1, -1), (1, 0), (0, 1), (1, 1), (0, 0)) {
  at(F + i * 210mm, B + j * 297mm,
    scale(x: if i == 0 { 100% } else { -100% }, y: if j == 0 { 100% } else { -100% }, origin: center + horizon, reflow: false, c))
}

// ── 뒤표지(왼쪽): 한마디와 안내만 두어 깔끔하게
#let X = B + 20mm
#at(X, B + 24mm, text(size: 10pt, fill: t.main, weight: "bold", tracking: 2.5pt)[#t.en])
#at(X - 2mm, B + 58mm, text(font: "NanumGothic", size: 54pt, fill: t.soft)[“])
#at(X, B + 76mm, block(width: 150mm, {
  set par(leading: 1.05em)
  text(size: 15pt, fill: t.deep)[세상에 대해 가장 이해할 수 없는 것은,]
  linebreak()
  text(size: 15pt, fill: t.deep)[세상이 #text(font: "NanumGothic", fill: t.main)[이해할 수 있다]는 사실이다.]
  v(6mm)
  text(size: 9.5pt, fill: t.main)[— 알베르트 아인슈타인]
}))
// 색 띠 안: 저작권과 안내
#at(X, B + 226mm, block(width: 170mm, {
  set par(leading: 0.9em)
  text(size: 10pt, fill: white, weight: "bold")[수업용 자료 · 비매품]
  linebreak()
  text(size: 9pt, fill: white.transparentize(25%))[지은이의 허락 없이 복제하거나 배포할 수 없습니다.]
}))
#at(X, B + 274mm, block(width: 170mm)[
  #text(size: 9pt, fill: white.transparentize(25%))[© 2026 이정태. All Rights Reserved.]
])

// ── 책등: 위에서 아래로 읽는 방향(시계 방향 90도)
// 글자 상자를 실제 글자 모양에 맞춰야(bounds) 좁은 책등 한가운데에 놓인다
#show rotate: set text(top-edge: "bounds", bottom-edge: "bounds")
#at(B + 210mm, B + 22mm, box(width: S, height: 60mm, align(center + top,
  rotate(90deg, reflow: true, text(font: "NanumGothic", size: 9pt, fill: t.deep)[#t.title #h(2.5mm) #text(font: "Kakao Small Sans", size: 6.5pt, fill: t.main, weight: "bold", tracking: 1pt)[#t.en]]))))
#at(B + 210mm, B + BAND + 50mm, box(width: S, height: 30mm, align(center + top,
  rotate(90deg, reflow: true, text(size: 7.5pt, fill: white, weight: "bold")[이정태]))))

// 미리보기용 선
#if GUIDE {
  let red = 0.4pt + red
  at(B, B, rect(width: 420mm + S, height: 297mm, stroke: red))
  for x in (B + 210mm, F) { at(x, 0mm, line(length: 303mm, angle: 90deg, stroke: (paint: rgb("#E0533D"), thickness: 0.4pt, dash: "dashed"))) }
}
