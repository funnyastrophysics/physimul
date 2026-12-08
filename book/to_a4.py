"""B5(182×257) PDF를 A4(210×297)로 똑같이 키운다(배율 약 1.154). 쪽 배치는 그대로, 글자·그림만 커진다.
  python3 book/to_a4.py 입력.pdf 출력.pdf"""
import sys
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.generic import RectangleObject
MM = 72 / 25.4
src, dst = sys.argv[1], sys.argv[2]
w = PdfWriter()
for p in PdfReader(src).pages:
    pw, ph = float(p.mediabox.width), float(p.mediabox.height)
    s = min(210 * MM / pw, 297 * MM / ph)
    p.add_transformation(Transformation().scale(s, s))
    nw, nh = pw * s, ph * s
    dx, dy = (210 * MM - nw) / 2, (297 * MM - nh) / 2
    p.add_transformation(Transformation().translate(dx, dy))
    p.mediabox = RectangleObject([0, 0, 210 * MM, 297 * MM]); p.cropbox = p.mediabox
    w.add_page(p)
w.write(dst)
