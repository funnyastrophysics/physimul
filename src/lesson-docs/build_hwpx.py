import re, sys, os, zipfile
from xml.sax.saxutils import escape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lessons import L, BASE

SK = sys.argv[1]; OUT = sys.argv[2]
hdr = open(os.path.join(SK, 'Contents/header.xml'), encoding='utf-8').read()
sec = open(os.path.join(SK, 'Contents/section0.xml'), encoding='utf-8').read()

# ── header: 글자 모양, 문단 모양, 테두리 추가 ──
cp0 = re.search(r'<hh:charPr id="0".*?</hh:charPr>', hdr, re.S).group(0)
pp0 = re.search(r'<hh:paraPr id="0".*?</hh:paraPr>', hdr, re.S).group(0)
def charpr(i, size, bold=False, color='#000000', font=1):
    s = cp0.replace('id="0"', f'id="{i}"', 1).replace('height="1000"', f'height="{size}"').replace('textColor="#000000"', f'textColor="{color}"', 1)
    s = re.sub(r'<hh:fontRef [^>]*/>', '<hh:fontRef hangul="%d" latin="%d" hanja="%d" japanese="%d" other="%d" symbol="%d" user="%d"/>' % ((font,) * 7), s)
    if bold: s = s.replace('<hh:underline', '<hh:bold/><hh:underline')
    return s
def parapr(i, align='LEFT', line=130, left=0, indent=0, prev=0, nxt=0):
    s = pp0.replace('id="0"', f'id="{i}"', 1).replace('horizontal="JUSTIFY"', f'horizontal="{align}"')
    s = s.replace('<hc:intent value="0"', f'<hc:intent value="{indent}"').replace('<hc:left value="0"', f'<hc:left value="{left}"')
    s = s.replace('<hc:prev value="0"', f'<hc:prev value="{prev}"').replace('<hc:next value="0"', f'<hc:next value="{nxt}"')
    return s.replace('value="160" unit="HWPUNIT"', f'value="{line}" unit="HWPUNIT"')
def border(i, fill=None, w='0.12 mm'):
    b = ''.join(f'<hh:{k}Border type="SOLID" width="{w}" color="#5A6270"/>' for k in ('left', 'right', 'top', 'bottom'))
    f = f'<hc:fillBrush><hc:winBrush faceColor="{fill}" hatchColor="#999999" alpha="0"/></hc:fillBrush>' if fill else ''
    return (f'<hh:borderFill id="{i}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/>'
            f'<hh:backSlash type="NONE" Crooked="0" isCounter="0"/>{b}<hh:diagonal type="NONE" width="0.1 mm" color="#000000"/>{f}</hh:borderFill>')

C = dict(body=7, bold=8, title=9, ans=10, head=11, label=12, formula=13)
chars = [charpr(7, 950), charpr(8, 950, True), charpr(9, 1500, True, '#1F3A68', 0), charpr(10, 870, False, '#4A5160'),
         charpr(11, 850, False, '#6B7280', 0), charpr(12, 950, True, '#1F3A68', 0), charpr(13, 1000, True, '#000000', 0)]
P = dict(left=20, center=21, right=22, ans=23, title=24, gap=25)
paras = [parapr(20, line=125), parapr(21, "CENTER", line=125), parapr(22, "RIGHT", line=125), parapr(23, left=1400, line=120), parapr(24, line=120, nxt=400), parapr(25, line=100)]
B = dict(cell=3, lab=4, th=5)
borders = [border(3), border(4, '#EEF2F8'), border(5, '#DCE4F0')]

def add(h, tag, items):
    m = re.search(rf'<hh:{tag} itemCnt="(\d+)">', h)
    n = int(m.group(1)) + len(items)
    h = h[:m.start()] + f'<hh:{tag} itemCnt="{n}">' + h[m.end():]
    end = h.index(f'</hh:{tag}>')
    return h[:end] + ''.join(items) + h[end:]
hdr = add(hdr, 'charProperties', chars)
hdr = add(hdr, 'paraProperties', paras)
hdr = add(hdr, 'borderFills', borders)

# ── 본문 ──
pid = [100]
def nid(): pid[0] += 1; return pid[0]
def runs(parts):   # parts: [(text, charKey)]
    return ''.join(f'<hp:run charPrIDRef="{C[k]}"><hp:t>{escape(t)}</hp:t></hp:run>' for t, k in parts)
def para(parts, pk='left', brk=False):
    if isinstance(parts, str): parts = [(parts, 'body')]
    return f'<hp:p id="{nid()}" paraPrIDRef="{P[pk]}" styleIDRef="0" pageBreak="{1 if brk else 0}" columnBreak="0" merged="0">{runs(parts)}</hp:p>'
W = 59528 - 2 * 4252
def table(rows, widths, brk=False):
    """rows: [[(paras_xml, colspan, borderKey, vAlign), ...], ...]"""
    tid = nid(); out = []
    for r, row in enumerate(rows):
        c = 0; cells = []
        for content, span, bk, va in row:
            w = sum(widths[c:c + span])
            cells.append(f'<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="{B[bk]}">'
                         f'<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="{va}" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">{content}</hp:subList>'
                         f'<hp:cellAddr colAddr="{c}" rowAddr="{r}"/><hp:cellSpan colSpan="{span}" rowSpan="1"/><hp:cellSz width="{w}" height="1200"/>'
                         f'<hp:cellMargin left="425" right="425" top="200" bottom="200"/></hp:tc>')
            c += span
        out.append('<hp:tr>' + ''.join(cells) + '</hp:tr>')
    tbl = (f'<hp:tbl id="{tid}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" '
           f'rowCnt="{len(rows)}" colCnt="{len(widths)}" cellSpacing="0" borderFillIDRef="{B["cell"]}" noAdjust="0">'
           f'<hp:sz width="{sum(widths)}" widthRelTo="ABSOLUTE" height="{1200 * len(rows)}" heightRelTo="ABSOLUTE" protect="0"/>'
           '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
           '<hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="425" right="425" top="200" bottom="200"/>' + ''.join(out) + '</hp:tbl>')
    return f'<hp:p id="{nid()}" paraPrIDRef="{P["left"]}" styleIDRef="0" pageBreak="{1 if brk else 0}" columnBreak="0" merged="0"><hp:run charPrIDRef="{C["body"]}">{tbl}<hp:t/></hp:run></hp:p>'
lab = lambda s: (para([(s, 'label')], 'center'), 1, 'lab', 'CENTER')
val = lambda xml, span=1: (xml, span, 'cell', 'CENTER')

body = []
for i, x in enumerate(L, 1):
    body.append(para([('「역학과 에너지」 시뮬레이션 수업 원고  ·  ' + f'{i} / {len(L)}', 'head')], 'right', brk=i > 1))
    body.append(para([(f'{i}차시. ' + x['t'], 'title')], 'title'))
    info = [[lab('영역'), val(para(x['area'])), lab('차시'), val(para(f'{i}차시 (50분)'))],
            [lab('성취기준'), val(para(x['std']), 3)],
            [lab('학습 목표'), val(para(x['goal']), 3)],
            [lab('시뮬레이션'), val(para([(x['sim'], 'bold'), ('  ' + BASE + x['path'] + '/', 'ans')]) + para([(x['feat'], 'ans')]), 3)],
            [lab('준비물'), val(para('학생 휴대폰(또는 태블릿), 교사 화면 공유, 사이트 QR 코드')), lab('연결 기출'), val(para(f"{x['n']}문항 (수업 코드 필요)"))]]
    body.append(table(info, [6600, 21312, 6600, 16512]))
    body.append(para([(' ', 'body')], 'gap'))
    th = lambda s: (para([(s, 'label')], 'center'), 1, 'th', 'CENTER')
    stg = lambda s, t: (para([(s, 'bold')], 'center') + para([(t, 'ans')], 'center'), 1, 'lab', 'CENTER')
    act = []
    for k, (q, a) in enumerate(x['qs'], 1):
        act.append(para([(f'{k}. ', 'bold'), (q, 'body')]))
        act.append(para([('→ 예시 답: ' + a, 'ans')], 'ans'))
    summ = para([(x['formula'], 'formula')], 'center') + ''.join(para('· ' + s) for s in x['sum'])
    flow = [[th('단계'), th('교수·학습 활동'), th('지도상 유의점')],
            [stg('도입', '5분'), val(para(x['intro'])), val(para([('정답을 말하지 않고 예상만 적게 한다.', 'ans')]))],
            [stg('전개(탐구)', '30분'), val(''.join(act)), val(para([('짝 활동으로 조작하며 답을 적는다.', 'ans')]) + para([(x['tip'], 'ans')]))],
            [stg('정리', '10분'), val(summ), val(para([('흔한 오개념', 'bold')]) + ''.join(para([('· ' + m, 'ans')]) for m in x['mis']))],
            [stg('기출 확인', '5분'), val(para(f"시뮬레이션 화면 아래 '연결된 기출문제'에서 {x['past']}을 골라 함께 푼다.")), val(para([('수업 코드를 미리 칠판에 적어 둔다.', 'ans')]))]]
    body.append(table(flow, [6600, 33024, 11400]))

# 첫 문단(secPr)의 여백을 줄이고 본문을 그 뒤에 붙인다
sec = re.sub(r'<hp:margin header="\d+" footer="\d+" gutter="0" left="\d+" right="\d+" top="\d+" bottom="\d+"/>',
             '<hp:margin header="1417" footer="1417" gutter="0" left="4252" right="4252" top="2835" bottom="2835"/>', sec)
sec = sec.replace('</hs:sec>', ''.join(body) + '</hs:sec>')

prv = '\n'.join(f'{i}차시. ' + x['t'] for i, x in enumerate(L, 1))
names = [n for n in zipfile.ZipFile(os.path.join(SK, '..', 'Skeleton.hwpx')).namelist()] if False else None
with zipfile.ZipFile(OUT, 'w') as z:
    z.writestr(zipfile.ZipInfo('mimetype'), open(os.path.join(SK, 'mimetype'), 'rb').read(), compress_type=zipfile.ZIP_STORED)
    for root, _, files in os.walk(SK):
        for f in sorted(files):
            p = os.path.join(root, f); a = os.path.relpath(p, SK).replace(os.sep, '/')
            if a == 'mimetype': continue
            data = open(p, 'rb').read()
            if a == 'Contents/header.xml': data = hdr.encode('utf-8')
            elif a == 'Contents/section0.xml': data = sec.encode('utf-8')
            elif a == 'Preview/PrvText.txt': data = prv.encode('utf-8')
            z.writestr(a, data, compress_type=zipfile.ZIP_DEFLATED)
print('ok', OUT)
