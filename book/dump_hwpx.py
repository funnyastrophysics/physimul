"""hwpx(풀어 놓은 폴더)의 section0.xml을 문서 순서대로 읽기 쉬운 글로 바꾼다.
글은 그대로, 수식은 {$ 한글수식 $}, 그림은 [그림 imageN 가로x세로mm], 표는 ┃칸┃칸 으로.
  python3 book/dump_hwpx.py <풀어 놓은 hwpx 폴더> > 결과.txt
"""
import sys, re, xml.etree.ElementTree as ET
HP = '{http://www.hancom.co.kr/hwpml/2011/paragraph}'
HC = '{http://www.hancom.co.kr/hwpml/2011/core}'
root = sys.argv[1]
t = ET.parse(f'{root}/Contents/section0.xml').getroot()

def run_text(e, out):
    for x in e:
        tag = x.tag.replace(HP, '')
        if tag == 't':
            out.append(x.text or '')
            for c in x:
                ct = c.tag.replace(HP, '')
                if ct == 'tab': out.append('\t')
                elif ct == 'lineBreak': out.append('\n')
                out.append(c.tail or '')
        elif tag == 'equation':
            sc = x.find(HP + 'script'); out.append('{$ ' + (sc.text or '').strip() + ' $}')
        elif tag == 'pic':
            img = x.find('.//' + HC + 'img')
            sz = x.find(HP + 'sz')
            w = int(sz.get('width', 0)) / 7200 * 25.4 if sz is not None else 0
            h = int(sz.get('height', 0)) / 7200 * 25.4 if sz is not None else 0
            out.append(f'[그림 {img.get("binaryItemIDRef") if img is not None else "?"} {w:.0f}x{h:.0f}mm]')
        elif tag == 'tbl':
            out.append('\n' + table(x) + '\n')
        elif tag in ('rect', 'ellipse', 'line', 'container', 'polygon', 'curve', 'arc', 'connectLine'):
            inner = []
            for p in x.iter(HP + 'p'):
                s = []; run_text_p(p, s); inner.append(''.join(s))
            out.append(f'[도형 {tag}' + (': ' + ' / '.join(i for i in inner if i.strip()) if any(i.strip() for i in inner) else '') + ']')
        elif tag in ('run', 'ctrl', 'subList', 'drawText'):
            run_text(x, out)

def run_text_p(p, out):
    for r in p.findall(HP + 'run'):
        run_text(r, out)

def cell_text(tc):
    s = []
    for sl in tc.findall(HP + 'subList'):
        for p in sl.findall(HP + 'p'):
            q = []; run_text_p(p, q); s.append(''.join(q))
    return ' / '.join(x.strip() for x in s if x.strip())

def table(tb):
    rows = []
    for tr in tb.findall(HP + 'tr'):
        rows.append('┃ ' + ' ┃ '.join(cell_text(tc) for tc in tr.findall(HP + 'tc')) + ' ┃')
    return '\n'.join(rows)

for p in t.findall(HP + 'p'):
    out = []; run_text_p(p, out)
    s = ''.join(out)
    s = re.sub(r'[ 　]{3,}', '   ', s)
    if s.strip(): print(s.rstrip())
