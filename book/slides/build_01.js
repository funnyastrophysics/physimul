// 「물리학」 Ⅰ-01 평형과 구조물의 안정성 — 빈칸 채우기 수업 슬라이드
// 책(book/template.typ)과 같은 색·글꼴·말투. 정답 칩은 클릭할 때마다 하나씩 나타난다(animate.py가 애니메이션을 넣음).
//   node book/slides/build_01.js <그림 폴더> <출력.pptx>
const pptxgen = require("pptxgenjs");
const path = require("path");
const IMG = process.argv[2];
const OUT = process.argv[3];

const COL = { main: "38A3EC", deep: "0E62AD", soft: "E8F5FE", line: "B9DDF7", ans: "E0533D", gray: "6B7280", ink: "1F2937", wood: "E9D5B0", pale: "FFF4F1" };
const HEAD = "NanumGothicExtraBold", BODY = "Kakao Small Sans", HAND = "GangwonEduSaeeum Medium";
const THEME = {
  name: "Physics Sky", headFontFace: HEAD, bodyFontFace: BODY,
  colors: { dk1: "1F2937", lt1: "FFFFFF", dk2: COL.deep, lt2: COL.soft, accent1: COL.main, accent2: COL.deep, accent3: COL.ans,
            accent4: "2E9E6A", accent5: "8E5BC9", accent6: "F4C77B", hlink: COL.deep, folHlink: COL.gray },
};
const W = 13.333, H = 7.5, MX = 0.6;
const LEFT_W = 7.9, PANEL_X = 8.95, PANEL_W = W - MX - 8.95;
const HEADER = "Ⅰ. 힘과 에너지   |   1. 힘과 운동   |   01 평형과 구조물의 안정성";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
pres.title = "물리학 Ⅰ-01 평형과 구조물의 안정성";
pres.author = "이정태";

// ── 레이아웃 ──
pres.defineSlideMaster({
  title: "CONTENT", background: { color: "FFFFFF" },
  objects: [
    { text: { text: HEADER, options: { x: MX, y: 0.25, w: W - 2 * MX, h: 0.3, fontFace: BODY, fontSize: 10, color: COL.deep, align: "right", margin: 0 } } },
    { line: { x: MX, y: 0.58, w: W - 2 * MX, h: 0, line: { color: COL.line, width: 0.75 } } },
    { text: { text: "© 2026 이정태 · 수업용 자료, 무단 배포 금지", options: { x: MX, y: H - 0.48, w: 5, h: 0.3, fontFace: BODY, fontSize: 9, color: COL.gray, margin: 0 } } },
    { rect: { x: W - MX - 0.45, y: H - 0.52, w: 0.45, h: 0.34, fill: { color: COL.main } } },
  ],
  slideNumber: { x: W - MX - 0.45, y: H - 0.52, w: 0.45, h: 0.34, fontFace: HEAD, fontSize: 11, color: "FFFFFF", align: "center", valign: "middle" },
});
pres.defineSlideMaster({ title: "COVER", background: { color: "FFFFFF" }, objects: [] });

// ── 그리기 도구 ──
let slideNo = 0;
let ansCount = 0;
function newSlide(master = "CONTENT") { slideNo++; ansCount = 0; return pres.addSlide({ masterName: master, sectionTitle: "Ⅰ-01" }); }

function title(slide, t) {
  slide.addShape(pres.shapes.RECTANGLE, { x: MX, y: 0.93, w: 0.2, h: 0.2, fill: { color: COL.main }, line: { type: "none" }, objectName: "title-mark" });
  slide.addText(t, { x: MX + 0.35, y: 0.76, w: W - 2 * MX - 0.35, h: 0.55, fontFace: HEAD, fontSize: 28, color: COL.deep, margin: 0, isTextBox: true, objectName: "title" });
}

// 숫자와 단위 사이는 줄바꿈하지 않는다
const nb = (t) => t.replace(/(\d) (N·m|N|m|kg|J|s)(?![가-힣A-Za-z])/g, "$1\u00A0$2");
// 글 조각: 문자열 또는 {b: 번호, w: 칸 길이} (빈칸), {p: [보기들]} (고르기), {bold: "..."}
function runs(parts, size = 18) {
  const out = [];
  for (const p of parts) {
    if (typeof p === "string") out.push({ text: nb(p), options: { fontSize: size, color: COL.ink } });
    else if (p.bold) out.push({ text: p.bold, options: { fontSize: size, color: COL.ink, bold: true } });
    else if (p.b) {
      out.push({ text: "　".repeat(p.w || 4), options: { fontSize: size, underline: { style: "sng", color: COL.main } } });
      out.push({ text: String(p.b), options: { fontSize: Math.round(size * 0.8), color: COL.main, bold: true, superscript: true } });
    } else if (p.p) out.push({ text: `( ${p.p.join(" ,  ")} )`, options: { fontSize: size, color: COL.ink } });
    else if (p.m) out.push({ text: p.m, options: { fontSize: size, color: COL.ink, fontFace: "Cambria Math", italic: true } });
  }
  return out;
}
function para(slide, parts, x, y, w, h, opt = {}) {
  slide.addText(runs(parts, opt.size || 18), { x, y, w, h, fontFace: BODY, valign: "top", margin: 0, lineSpacingMultiple: 1.45, paraSpaceAfter: 6, isTextBox: true, objectName: opt.name || "body" });
}
// 개념 상자 (책과 같은 왼쪽 띠 + 연한 바탕)
function concept(slide, head, parts, x, y, w, h) {
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: COL.soft }, line: { type: "none" }, objectName: "concept-bg" });
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h, fill: { color: COL.main }, line: { type: "none" }, objectName: "concept-bar" });
  const r = [];
  if (head) r.push({ text: head, options: { fontFace: HEAD, fontSize: 16, color: COL.deep, breakLine: true } });
  r.push(...runs(parts, 17));
  slide.addText(r, { x: x + 0.3, y: y + 0.12, w: w - 0.45, h: h - 0.24, fontFace: BODY, valign: "middle", margin: 0, lineSpacingMultiple: 1.4, isTextBox: true, objectName: "concept-text" });
}
// 선생님 한마디
function tip(slide, text, x, y, w, h = 0.75) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: "FFFFFF" }, line: { color: COL.main, width: 1, dashType: "dash" }, objectName: "tip-box" });
  slide.addText("선생님 한마디", { shape: pres.shapes.ROUNDED_RECTANGLE, x: x + 0.25, y: y + (h - 0.36) / 2, w: 1.45, h: 0.36, rectRadius: 0.08, fill: { color: COL.main }, fontFace: BODY, bold: true, fontSize: 11, color: "FFFFFF", align: "center", valign: "middle", margin: 0, objectName: "tip-label" });
  slide.addText(text, { x: x + 1.9, y, w: w - 2.1, h, fontFace: HAND, fontSize: 20, color: COL.deep, valign: "middle", margin: 0, isTextBox: true, objectName: "tip-text" });
}
// 오른쪽 정답 칸
function panel(slide, label = "정답") {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PANEL_X, y: 1.45, w: PANEL_W, h: H - 1.45 - 0.75, rectRadius: 0.08, fill: { color: "FAFCFE" }, line: { color: COL.line, width: 0.75 }, objectName: "panel" });
  slide.addText(label, { x: PANEL_X + 0.25, y: 1.6, w: PANEL_W - 0.5, h: 0.4, fontFace: HEAD, fontSize: 15, color: COL.deep, margin: 0, isTextBox: true, objectName: "panel-label" });
  slide.addText("클릭하면 하나씩 나타나요", { x: PANEL_X + 0.25, y: 1.95, w: PANEL_W - 0.5, h: 0.3, fontFace: BODY, fontSize: 10, color: COL.gray, margin: 0, isTextBox: true, objectName: "panel-hint" });
}
// 정답 칩: [번호, 답] 목록. 번호가 null이면 고르기·풀이처럼 번호 없는 답
function chips(slide, list, y0 = 2.4, hh = 0.52, gap = 0.14) {
  list.forEach(([n, a], i) => {
    ansCount++;
    const r = [];
    if (n !== null && n !== undefined) r.push({ text: `${n}  `, options: { fontFace: HEAD, fontSize: 15, color: COL.main } });
    r.push({ text: a, options: { fontFace: BODY, bold: true, fontSize: 18, color: COL.ans } });
    slide.addText(r, { shape: pres.shapes.ROUNDED_RECTANGLE, x: PANEL_X + 0.22, y: y0 + i * (hh + gap), w: PANEL_W - 0.44, h: hh, rectRadius: 0.08,
      fill: { color: COL.pale }, line: { color: "F5C6BC", width: 0.75 }, valign: "middle", margin: [0, 10, 0, 12], objectName: `ans-${String(ansCount).padStart(2, "0")}` });
  });
}
// 클릭하면 나타나는 긴 풀이(예제·확인 문제)
function reveal(slide, head, text, x, y, w, h) {
  ansCount++;
  const body = Array.isArray(text) ? text.map((t) => typeof t === "string" ? { text: t, options: { fontFace: BODY, fontSize: 17, color: COL.ink } } : { text: t.sub, options: { fontFace: BODY, fontSize: 17, color: COL.ink, subscript: true } })
                                   : [{ text, options: { fontFace: BODY, fontSize: 17, color: COL.ink } }];
  slide.addText([{ text: head + "   ", options: { fontFace: HEAD, fontSize: 15, color: COL.ans } }, ...body],
    { shape: pres.shapes.ROUNDED_RECTANGLE, x, y, w, h, rectRadius: 0.06, fill: { color: COL.pale }, line: { type: "none" }, valign: "middle", margin: [0, 14, 0, 16], lineSpacingMultiple: 1.3,
      objectName: `ans-${String(ansCount).padStart(2, "0")}` });
}
function img(slide, name, x, y, w, ratio, cap) {
  const h = w * ratio;
  slide.addImage({ path: path.join(IMG, name + ".png"), x, y, w, h, altText: cap || name, objectName: "fig-" + name });
  if (cap) slide.addText(cap, { x, y: y + h + 0.05, w, h: 0.3, fontFace: BODY, fontSize: 11, color: COL.gray, align: "center", margin: 0, isTextBox: true, objectName: "fig-cap" });
  return h;
}
const R = (name) => ({ net: 425 / 1024, same: 394 / 961, opp: 394 / 961, couple: 520 / 929, "torque-up": 520 / 1024, "torque-down": 520 / 1024,
  cg0: 551 / 1024, cg12: 551 / 1024, tip20: 677 / 992, tip45: 677 / 992, ex: 583 / 1150, lever: 520 / 992, beam: 583 / 1055 })[name];
function badge(slide, text, x, y) {
  slide.addText(text, { shape: pres.shapes.ROUNDED_RECTANGLE, x, y, w: 1.25, h: 0.42, rectRadius: 0.05, fill: { color: COL.deep }, fontFace: HEAD, fontSize: 14, color: "FFFFFF", align: "center", valign: "middle", margin: 0, objectName: "badge" });
}

// ════════════════ 슬라이드 ════════════════
pres.addSection({ title: "Ⅰ-01" });

// 1. 표지
{
  const s = newSlide("COVER");
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 4.3, fill: { color: COL.main }, line: { type: "none" }, objectName: "cover-band" });
  s.addText("Ⅰ", { x: MX, y: 0.35, w: 2, h: 1.5, fontFace: HEAD, fontSize: 88, color: "FFFFFF", transparency: 15, margin: 0, isTextBox: true, objectName: "cover-num" });
  s.addText("FORCE & ENERGY   ·   1. 힘과 운동", { x: MX, y: 2.05, w: 8, h: 0.4, fontFace: BODY, bold: true, fontSize: 14, color: "FFFFFF", charSpacing: 2, margin: 0, isTextBox: true, objectName: "cover-en" });
  s.addText("01  평형과 구조물의 안정성", { x: MX, y: 2.6, w: W - 2 * MX, h: 1.1, fontFace: HEAD, fontSize: 44, color: "FFFFFF", margin: 0, isTextBox: true, objectName: "title" });
  s.addText("오늘 배울 것", { x: MX, y: 4.75, w: 4, h: 0.4, fontFace: HEAD, fontSize: 16, color: COL.deep, margin: 0, isTextBox: true, objectName: "cover-sub" });
  const items = ["알짜힘", "힘의 평형과 관성 법칙", "돌림힘", "물체의 평형 조건", "무게 중심", "구조물의 안정성"];
  items.forEach((t, i) => {
    const cx = MX + (i % 3) * 4.1, cy = 5.3 + Math.floor(i / 3) * 0.62;
    s.addText([{ text: `0${i + 1}  `, options: { fontFace: HEAD, color: COL.main } }, { text: t, options: { fontFace: BODY, color: COL.ink } }],
      { x: cx, y: cy, w: 3.9, h: 0.45, fontSize: 17, margin: 0, isTextBox: true, objectName: "cover-item" });
  });
  s.addText("© 2026 이정태 · 수업용 자료, 무단 배포 금지", { x: MX, y: H - 0.48, w: 5, h: 0.3, fontFace: BODY, fontSize: 9, color: COL.gray, margin: 0, isTextBox: true, objectName: "cover-copy" });
}

// 2. 오늘의 질문
{
  const s = newSlide(); title(s, "오늘의 질문");
  s.addText("책상 하나를 두 사람이 같은 크기의 힘으로 반대 방향으로 민다.", { x: MX, y: 1.6, w: 12, h: 0.5, fontFace: BODY, fontSize: 20, color: COL.ink, margin: 0, isTextBox: true, objectName: "q" });
  // 두 경우 카드
  [[MX, "같은 줄 위에서 밀면?", "움직이지 않는다", "net-cards-a"], [MX + 6.2, "서로 엇갈린 위치에서 밀면?", "제자리에서 빙글 돈다!", "net-cards-b"]].forEach(([x, q, a, nm], i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.35, w: 5.9, h: 3.35, rectRadius: 0.1, fill: { color: COL.soft }, line: { type: "none" }, objectName: nm });
    s.addText(q, { x: x + 0.35, y: 2.55, w: 5.2, h: 0.45, fontFace: HEAD, fontSize: 18, color: COL.deep, margin: 0, isTextBox: true, objectName: nm + "-q" });
    if (i === 0) img(s, "opp", x + 1.1, 3.15, 3.6, R("opp"));
    else img(s, "couple", x + 1.4, 3.05, 3.1, R("couple"));
  });
  ansCount = 0;
  [[MX, "움직이지 않는다"], [MX + 6.2, "제자리에서 빙글 돈다!"]].forEach(([x, a]) => {
    ansCount++;
    s.addText(a, { shape: pres.shapes.ROUNDED_RECTANGLE, x: x + 0.35, y: 4.95, w: 5.2, h: 0.5, rectRadius: 0.08, fill: { color: COL.pale }, line: { color: "F5C6BC", width: 0.75 },
      fontFace: BODY, bold: true, fontSize: 18, color: COL.ans, align: "center", valign: "middle", margin: 0, objectName: `ans-0${ansCount}` });
  });
  tip(s, "알짜힘이 0인데 돈다고요? 오늘 수업이 끝나면 이유를 말할 수 있어요!", MX, 6.0, W - 2 * MX, 0.7);
}

// 3. 알짜힘
{
  const s = newSlide(); title(s, "알짜힘"); panel(s);
  concept(s, "알짜힘", ["한 물체에 여러 힘이 동시에 작용할 때, 이 힘들과 같은 효과를 내는 하나의 힘. 물체에 작용하는 모든 힘을 ", { b: 1 }, "하면 알짜힘을 구할 수 있다."], MX, 1.45, LEFT_W, 1.45);
  img(s, "net", MX + 2.0, 3.15, 3.6, R("net"));
  para(s, ["그림처럼 3 N과 2 N의 힘이 모두 오른쪽으로 작용하면, 물체에 작용하는 알짜힘은 ", { b: 2, w: 3 }, "쪽으로 ", { b: 3, w: 3 }, "이다.", "\n", "알짜힘은 두 힘을 ", { b: 4 }, "한 것이기 때문이다."], MX, 4.85, LEFT_W, 1.8);
  chips(s, [[1, "합성"], [2, "오른"], [3, "5 N"], [4, "합성"]]);
}

// 4. 두 힘의 합성
{
  const s = newSlide(); title(s, "두 힘의 합성"); panel(s);
  const rows = [
    [{ text: "", options: {} }, { text: runs(["두 힘이 ", { b: 5, w: 3 }, "으로"], 16), options: {} }, { text: runs(["두 힘이 ", { b: 6, w: 3 }, "으로"], 16), options: {} }],
    [{ text: "알짜힘의 크기" }, { text: runs([{ m: "F = F₁ + F₂" }, "  (두 힘의 ", { b: 7, w: 2 }, ")"], 16) }, { text: runs([{ m: "F = F₁ − F₂" }, "  (두 힘의 ", { b: 8, w: 2 }, ")"], 16) }],
    [{ text: "알짜힘의 방향" }, { text: "두 힘의 방향" }, { text: runs([{ b: 9, w: 4 }, " 힘의 방향"], 16) }],
    [{ text: "예시" }, { text: "" }, { text: "" }],
  ];
  s.addTable(rows, { x: MX, y: 1.5, w: LEFT_W, colW: [1.7, 3.1, 3.1], rowH: [0.6, 0.65, 0.6, 1.6], fontFace: BODY, fontSize: 16, color: COL.ink,
    border: { type: "solid", pt: 0.75, color: "C9D6E3" }, align: "center", valign: "middle", objectName: "table" });
  img(s, "same", MX + 1.95, 3.55, 2.6, R("same"));
  img(s, "opp", MX + 5.05, 3.55, 2.6, R("opp"));
  tip(s, "같은 방향이면 더하고, 반대 방향이면 빼요. 방향은 큰 쪽이 이겨요!", MX, 5.75, LEFT_W, 0.75);
  chips(s, [[5, "같은 방향"], [6, "반대 방향"], [7, "합"], [8, "차"], [9, "크기가 큰"]]);
}

// 5. 힘이 비기면
{
  const s = newSlide(); title(s, "두 힘이 비기면?"); panel(s);
  img(s, "opp", MX + 1.6, 1.55, 4.6, R("opp"));
  para(s, ["정지해 있는 물체에 두 힘이 반대 방향으로 작용할 때 ", { m: "F₁" }, "과 ", { m: "F₂" }, "의 크기가 같다면 알짜힘은 ", { b: 10, w: 2 }, "이다.", "\n",
    "이때 겉으로 보기에는 물체에 힘이 ", { b: 11, w: 5 }, " 것처럼 보이고, 물체는 ", { p: ["움직인다", "움직이지 않는다"] }, "."], MX, 3.7, LEFT_W, 2.6);
  chips(s, [[10, "0"], [11, "작용하지 않는"], ["고르기", "움직이지 않는다"]]);
}

// 6. 힘의 평형과 관성 법칙
{
  const s = newSlide(); title(s, "힘의 평형과 관성 법칙"); panel(s);
  para(s, ["물체에 작용하는 알짜힘이 0일 때 ", { bold: "힘의 평형" }, "을 이룬다고 한다.", "\n",
    "정지해 있는 물체 → ", { b: 12, w: 7 }, "\n",
    "운동하는 물체 → ", { b: 13, w: 7 }, "\n",
    "즉, 물체의 운동 상태는 ", { p: ["변한다", "변하지 않는다"] }, "."], MX, 1.5, LEFT_W, 2.7);
  concept(s, "관성 법칙 (뉴턴 제1법칙)", ["물체에 작용하는 알짜힘이 ", { b: 14, w: 2 }, "이면 물체의 운동 상태는 변하지 않는다. 이처럼 물체가 운동 상태를 유지하려는 성질을 ", { b: 15, w: 3 }, "이라고 한다."], MX, 4.35, LEFT_W, 1.5);
  tip(s, "버스가 급정거하면 몸이 앞으로 쏠리는 이유, 이제 설명할 수 있죠?", MX, 6.0, LEFT_W, 0.7);
  chips(s, [[12, "계속 정지해 있고"], [13, "등속 직선 운동을 한다"], ["고르기", "변하지 않는다"], [14, "0"], [15, "관성"]]);
}

// 7. 돌림힘
{
  const s = newSlide(); title(s, "돌림힘"); panel(s);
  img(s, "couple", MX + 4.6, 1.5, 3.2, R("couple"));
  para(s, ["오른쪽 그림처럼 크기가 같고 방향이 반대인 두 힘이 서로 다른 지점에 작용하면, 알짜힘은 0이지만 물체는 ", { b: 16, w: 4 }, "."], MX, 1.55, 4.4, 1.9);
  concept(s, "돌림힘", ["물체의 ", { b: 17, w: 4 }, " 상태를 변화시키는 물리량. 크기는 회전축에서 힘이 작용하는 지점까지의 거리 ", { m: "r" }, "과 그 거리에 수직으로 작용하는 힘의 크기 ", { m: "F" }, "의 곱이다."], MX, 3.5, LEFT_W, 1.45);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX + 1.3, y: 5.25, w: 5.3, h: 0.95, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { color: COL.main, width: 1.25 }, objectName: "eqbox" });
  s.addText([{ text: "τ = rF", options: { fontFace: "Cambria Math", italic: true, fontSize: 26, color: COL.ink } }, { text: "     단위 N·m", options: { fontFace: BODY, fontSize: 13, color: COL.gray } }],
    { x: MX + 1.3, y: 5.25, w: 5.3, h: 0.55, align: "center", valign: "bottom", margin: 0, isTextBox: true, objectName: "eq" });
  s.addText(runs([{ m: "r" }, " : ", { b: 18, w: 3 }, "에서 힘을 준 지점까지의 거리"], 14), { x: MX + 1.3, y: 5.8, w: 5.3, h: 0.35, fontFace: BODY, align: "center", margin: 0, isTextBox: true, objectName: "eq-note" });
  chips(s, [[16, "회전한다"], [17, "회전 운동"], [18, "회전축"]]);
}

// 8. 돌림힘의 방향
{
  const s = newSlide(); title(s, "돌림힘의 방향");
  [[MX, "torque-up", "시계 반대 방향 회전 (+)"], [MX + 6.2, "torque-down", "시계 방향 회전 (−)"]].forEach(([x, f, cap]) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.55, w: 5.9, h: 3.85, rectRadius: 0.1, fill: { color: COL.soft }, line: { type: "none" }, objectName: "dir-card" });
    s.addText(cap, { x: x + 0.3, y: 1.75, w: 5.3, h: 0.45, fontFace: HEAD, fontSize: 18, color: COL.deep, align: "center", margin: 0, isTextBox: true, objectName: "dir-cap" });
    img(s, f, x + 0.85, 2.4, 4.2, R(f));
  });
  tip(s, "시계 반대 방향을 (+)로 정하는 게 약속이에요. 문제에서 다르게 정하면 그걸 따르기!", MX, 5.75, W - 2 * MX, 0.75);
}

// 9. 예제
{
  const s = newSlide(); title(s, "예제");
  badge(s, "예제", MX, 1.5);
  s.addText(nb("길이 1 m인 가벼운 막대의 왼쪽 끝이 회전축에 고정되어 있다. 회전축에서 0.6 m 떨어진 지점에 위쪽으로 10 N, 막대의 오른쪽 끝에 아래쪽으로 5 N의 힘이 막대에 수직으로 작용할 때, 막대에 작용하는 돌림힘의 합의 크기와 방향을 구하시오."),
    { x: MX + 1.45, y: 1.45, w: 6.6, h: 2.0, fontFace: BODY, fontSize: 18, color: COL.ink, valign: "top", margin: 0, lineSpacingMultiple: 1.4, isTextBox: true, objectName: "ex-text" });
  img(s, "ex", MX + 8.4, 1.5, 3.7, R("ex"));
  reveal(s, "풀이 ①", "시계 반대 방향을 (+)로 하면, 위로 작용하는 10 N의 돌림힘은 +0.6 × 10 = +6 N·m", MX, 3.85, W - 2 * MX, 0.7);
  reveal(s, "풀이 ②", "끝에서 아래로 작용하는 5 N의 돌림힘은 −1.0 × 5 = −5 N·m", MX, 4.7, W - 2 * MX, 0.7);
  reveal(s, "정답", "돌림힘의 합 = +1 N·m → 시계 반대 방향으로 1 N·m. 막대는 시계 반대 방향으로 돌기 시작한다.", MX, 5.55, W - 2 * MX, 0.85);
}

// 10. 물체의 평형 조건
{
  const s = newSlide(); title(s, "물체의 평형 조건"); panel(s);
  para(s, ["물체가 이동하지도 회전하지도 않고 정지해 있으려면 ", { b: 19, w: 2 }, "의 평형과 ", { b: 20, w: 3 }, "의 평형을 모두 만족해야 한다."], MX, 1.5, LEFT_W, 1.1);
  [["힘의 평형", ["물체에 작용하는 알짜힘이 0이다.", "\n", "→ 물체가 ", { b: 21, w: 3 }, "하지 않는다."]],
   ["돌림힘의 평형", ["물체에 작용하는 돌림힘의 합이 ", { b: 22, w: 2 }, "이다.", "\n", "→ 물체가 ", { b: 23, w: 3 }, "하지 않는다."]]].forEach(([h, p], i) => {
    concept(s, h, p, MX + i * 4.05, 2.75, 3.85, 1.85);
  });
  tip(s, "평형 = 이동도 안 하고, 회전도 안 하고! 두 조건 모두 필요해요.", MX, 5.0, LEFT_W, 0.75);
  chips(s, [[19, "힘"], [20, "돌림힘"], [21, "이동"], [22, "0"], [23, "회전"]]);
}

// 11. 무게 중심
{
  const s = newSlide(); title(s, "무게 중심"); panel(s);
  para(s, ["물체의 모든 입자의 무게가 한 점에 모여 있는 것으로 볼 수 있는 점을 ", { bold: "무게 중심" }, "이라고 한다. 회전축과 무게 중심이 일치하지 않으면 ", { b: 24, w: 3 }, "에 의한 돌림힘이 생긴다."], MX, 1.5, LEFT_W, 1.3, { size: 17 });
  img(s, "cg0", MX + 0.1, 2.9, 3.6, R("cg0"), "무게 중심 = 회전축 → 돌림힘 0");
  img(s, "cg12", MX + 4.1, 2.9, 3.6, R("cg12"), "무게 중심이 벗어남 → 돌림힘 생김");
  concept(s, "무게와 질량", ["무게는 물체에 작용하는 ", { b: 25, w: 3 }, "의 크기로, 질량과 ", { b: 26, w: 5 }, "의 곱이다 (", { m: "w = mg" }, ").  질량은 장소에 따라 변하지 않는다."], MX, 5.2, LEFT_W, 1.3);
  chips(s, [[24, "중력"], [25, "중력"], [26, "중력 가속도"]]);
}

// 12. 구조물의 안정성
{
  const s = newSlide(); title(s, "구조물의 안정성"); panel(s);
  para(s, ["물체가 넘어지는지는 무게 중심을 지나는 연직선이 바닥면을 벗어나는지로 결정된다. 연직선이 바닥면 안에 있으면 중력에 의한 돌림힘이 물체를 ", { b: 27, w: 5 }, " 방향으로, 밖에 있으면 ", { b: 28, w: 5 }, " 방향으로 작용한다."], MX, 1.45, LEFT_W, 1.75, { size: 17 });
  img(s, "tip20", MX + 0.35, 3.25, 3.1, R("tip20"));
  img(s, "tip45", MX + 4.35, 3.25, 3.1, R("tip45"));
  s.addText(runs(["넘어지지 않는다: 연직선이 바닥면 ", { b: 29, w: 2 }], 15), { x: MX, y: 5.5, w: 3.9, h: 0.45, fontFace: BODY, align: "center", margin: 0, isTextBox: true, objectName: "tip-cap-a" });
  s.addText(runs(["넘어진다: 연직선이 바닥면 ", { b: 30, w: 2 }], 15), { x: MX + 4.0, y: 5.5, w: 3.9, h: 0.45, fontFace: BODY, align: "center", margin: 0, isTextBox: true, objectName: "tip-cap-b" });
  chips(s, [[27, "원래대로 되돌리는"], [28, "더 기울어지는"], [29, "안"], [30, "밖"]]);
}

// 13. 안정하게 만들려면
{
  const s = newSlide(); title(s, "구조물을 안정하게 만들려면"); panel(s);
  [["1", ["무게 중심을 ", { b: 31, w: 3 }, " 한다."], "예) 아래쪽을 무겁게 만든 입간판, 오뚝이"], ["2", ["바닥면을 ", { b: 32, w: 3 }, " 한다."], "예) 아래로 갈수록 넓어지는 초고층 건물, 삼각대"]].forEach(([n, p, ex], i) => {
    const y = 1.6 + i * 1.75;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y, w: LEFT_W, h: 1.5, rectRadius: 0.1, fill: { color: COL.soft }, line: { type: "none" }, objectName: "rule-card" });
    s.addText(n, { shape: pres.shapes.OVAL, x: MX + 0.3, y: y + 0.4, w: 0.7, h: 0.7, fill: { color: COL.main }, fontFace: HEAD, fontSize: 22, color: "FFFFFF", align: "center", valign: "middle", margin: 0, objectName: "rule-num" });
    s.addText(runs(p, 21), { x: MX + 1.3, y: y + 0.2, w: LEFT_W - 1.6, h: 0.6, fontFace: BODY, valign: "middle", margin: 0, isTextBox: true, objectName: "rule-text" });
    s.addText(ex, { x: MX + 1.3, y: y + 0.85, w: LEFT_W - 1.6, h: 0.45, fontFace: BODY, fontSize: 15, color: COL.gray, margin: 0, isTextBox: true, objectName: "rule-ex" });
  });
  tip(s, "힘의 평형만 생각하면 안 돼요! 넘어지는지 볼 때는 '돌림힘'과 '무게 중심'을 같이 보기!", MX, 5.3, LEFT_W, 0.95);
  chips(s, [[31, "낮게"], [32, "넓게"]]);
}

// 14~16. 확인 문제
function practiceSlide(no, text, fig, ans, sol, bogi) {
  const s = newSlide(); title(s, "확인 문제");
  s.addText(`0${no}`, { x: MX, y: 1.5, w: 0.8, h: 0.5, fontFace: HEAD, fontSize: 24, color: COL.main, margin: 0, isTextBox: true, objectName: "prob-no" });
  const tw = fig ? 6.9 : W - 2 * MX - 0.9;
  s.addText(nb(text), { x: MX + 0.9, y: 1.5, w: tw, h: 1.9, fontFace: BODY, fontSize: 19, color: COL.ink, valign: "top", margin: 0, lineSpacingMultiple: 1.45, isTextBox: true, objectName: "prob-text" });
  if (fig) img(s, fig, MX + 8.1, 1.55, 4.0, R(fig));
  if (bogi) {
    s.addShape(pres.shapes.RECTANGLE, { x: MX + 0.9, y: 2.6, w: W - 2 * MX - 0.9, h: 1.75, fill: { color: "FFFFFF" }, line: { color: COL.gray, width: 0.75 }, objectName: "bogi" });
    s.addText(bogi.map((b, i) => ({ text: `${"ㄱㄴㄷ"[i]}. ${b}`, options: { breakLine: i < bogi.length - 1 } })),
      { x: MX + 1.2, y: 2.7, w: W - 2 * MX - 1.5, h: 1.55, fontFace: BODY, fontSize: 18, color: COL.ink, valign: "middle", margin: 0, lineSpacingMultiple: 1.4, isTextBox: true, objectName: "bogi-text" });
    s.addText("①  ㄱ          ②  ㄴ          ③  ㄷ          ④  ㄱ, ㄷ          ⑤  ㄴ, ㄷ", { x: MX + 0.9, y: 4.5, w: W - 2 * MX - 0.9, h: 0.45, fontFace: BODY, fontSize: 18, color: COL.ink, margin: 0, isTextBox: true, objectName: "choices" });
  }
  reveal(s, "정답", ans, MX + 0.9, 5.15, W - 2 * MX - 0.9, 0.6);
  reveal(s, "풀이", sol, MX + 0.9, 5.85, W - 2 * MX - 0.9, 0.75);
}
practiceSlide(1, "가벼운 막대가 받침점 위에 놓여 있다. 받침점의 왼쪽 0.3 m 지점에 무게 20 N인 물체를 올려놓았을 때, 무게 15 N인 물체를 받침점의 오른쪽 몇 m 지점에 올려놓아야 막대가 수평을 유지하는지 구하시오.",
  "lever", "0.4 m", "돌림힘의 평형: 20 × 0.3 = 15 × x  →  x = 0.4 m");
practiceSlide(2, "길이 2 m, 무게 40 N인 균일한 막대의 양 끝 A, B를 받침대가 받치고 있다. A에서 0.5 m 떨어진 지점에 무게 60 N인 물체를 올려놓았을 때, 받침대가 A와 B를 떠받치는 힘의 크기를 각각 구하시오.",
  "beam", "A: 65 N,  B: 35 N", ["A를 회전축으로: N", { sub: "B" }, " × 2 = 40 × 1 + 60 × 0.5 → N", { sub: "B" }, " = 35 N,   힘의 평형: N", { sub: "A" }, " = 100 − 35 = 65 N"]);
practiceSlide(3, "구조물의 안정성에 대한 설명으로 옳은 것만을 보기에서 있는 대로 고른 것은?", null, "④  ㄱ, ㄷ",
  "ㄴ. 바닥면이 넓을수록 무게 중심의 연직선이 바닥면을 벗어나기 어려워 잘 넘어지지 않는다.",
  ["무게 중심이 낮을수록 잘 넘어지지 않는다.", "바닥면이 넓을수록 잘 넘어진다.", "무게 중심을 지나는 연직선이 바닥면을 벗어나면 넘어진다."]);

// 17. 오늘의 정리
{
  const s = newSlide(); title(s, "오늘의 정리");
  const cards = [["알짜힘", "모든 힘을 합성한 하나의 힘. 0이면 운동 상태가 변하지 않는다(관성 법칙)."], ["돌림힘  τ = rF", "회전 운동 상태를 바꾸는 물리량. 시계 반대 방향 (+)."],
    ["평형 조건", "힘의 평형 + 돌림힘의 평형 → 이동도 회전도 하지 않는다."], ["안정한 구조물", "무게 중심은 낮게, 바닥면은 넓게!"]];
  cards.forEach(([h, t], i) => {
    const x = MX + (i % 2) * 6.15, y = 1.55 + Math.floor(i / 2) * 2.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.95, h: 1.8, rectRadius: 0.1, fill: { color: COL.soft }, line: { type: "none" }, objectName: "sum-card" });
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: x + 0.3, y: y + 0.3, w: 0.55, h: 0.55, fill: { color: COL.main }, fontFace: HEAD, fontSize: 16, color: "FFFFFF", align: "center", valign: "middle", margin: 0, objectName: "sum-num" });
    s.addText(h, { x: x + 1.05, y: y + 0.28, w: 4.7, h: 0.55, fontFace: HEAD, fontSize: 19, color: COL.deep, valign: "middle", margin: 0, isTextBox: true, objectName: "sum-head" });
    s.addText(t, { x: x + 1.05, y: y + 0.85, w: 4.7, h: 0.8, fontFace: BODY, fontSize: 16, color: COL.ink, valign: "top", margin: 0, lineSpacingMultiple: 1.3, isTextBox: true, objectName: "sum-text" });
  });
  tip(s, "오늘의 질문 정답: 엇갈려 밀면 알짜힘은 0이어도 돌림힘이 0이 아니라서 돈다! 다음 시간엔 가속도 법칙으로~", MX, 5.85, W - 2 * MX, 0.85);
}

pres.writeFile({ fileName: OUT }).then(async () => {
  const { applyTheme } = require("/root/.claude/skills/synced/9dbfe69a-6c94-4c9b-8b6d-5c8829b91cc2_21277dfa-09a0-407f-ab98-890db5bfff06/pptx/scripts/apply_theme.js");
  await applyTheme(OUT, THEME);
  console.log("written", OUT, slideNo, "slides");
});
