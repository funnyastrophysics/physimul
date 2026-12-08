import re, sys, os, zipfile
BODY = int(os.environ.get('BODY', 1000)); LINE = int(os.environ.get('LINE', 160))
from xml.sax.saxutils import escape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prose import P as L, BASE
from eqs import EQ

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
chars = [charpr(7, BODY), charpr(8, BODY, True, '#1F3A68', 0), charpr(9, 1500, True, '#1F3A68', 0), charpr(10, 900, False, '#4A5160'),
         charpr(11, 850, False, '#6B7280', 0), charpr(12, 950, True, '#1F3A68', 0), charpr(13, 1000, True, '#000000', 0)]
P = dict(left=20, center=21, right=22, sub=23, title=24, gap=25)
paras = [parapr(20, 'JUSTIFY', line=LINE, indent=0, nxt=200), parapr(21, 'CENTER', line=LINE, prev=100, nxt=200), parapr(22, 'RIGHT', line=120), parapr(23, line=LINE, prev=300, nxt=60), parapr(24, line=120, nxt=200), parapr(25, line=100)]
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
def runs(parts):
    return ''.join(f'<hp:run charPrIDRef="{C[k]}"><hp:t>{escape(t)}</hp:t></hp:run>' for t, k in parts)
def para(parts, pk='left', brk=False):
    if isinstance(parts, str): parts = [(parts, 'body')]
    return f'<hp:p id="{nid()}" paraPrIDRef="{P[pk]}" styleIDRef="0" pageBreak="{1 if brk else 0}" columnBreak="0" merged="0">{runs(parts)}</hp:p>'
def eqpara(script, n, frac, after):
    u = 1200; w = int(n * u * 0.55); h = int(u * (2.6 if frac else 1.3))
    eq = (f'<hp:equation id="{nid()}" zOrder="0" numberingType="EQUATION" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" '
          f'version="Equation Version 60" baseLine="{66 if frac else 86}" textColor="#000000" baseUnit="{u}" lineMode="CHAR" font="HYhwpEQ">'
          f'<hp:sz width="{w}" widthRelTo="ABSOLUTE" height="{h}" heightRelTo="ABSOLUTE" protect="0"/>'
          '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
          '<hp:outMargin left="56" right="56" top="0" bottom="0"/><hp:shapeComment>수식입니다.</hp:shapeComment>'
          f'<hp:script>{escape(script)}</hp:script></hp:equation>')
    tail = f'<hp:t>{escape(after)}</hp:t>' if after else '<hp:t/>'
    return f'<hp:p id="{nid()}" paraPrIDRef="{P["center"]}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="{C["body"]}">{eq}{tail}</hp:run></hp:p>'
body = []
for i, x in enumerate(L, 1):
    body.append(para([('「역학과 에너지」 시뮬레이션 수업 원고  ·  ' + f'{i} / {len(L)}', 'head')], 'right', brk=i > 1))
    body.append(para([(f'{i}차시. ' + x['t'], 'title')], 'title'))
    body.append(para([(x['meta'], 'ans')], 'gap'))
    body.append(para([('시뮬레이션: ' + x['sim'] + '  (' + BASE + x['path'] + '/)', 'ans')], 'gap'))
    for lab, txt in x['ps']:
        if lab: body.append(para([(lab, 'bold')], 'sub'))
        body.append(para('  ' + txt))
        if lab.startswith('정리'): body.append(eqpara(*EQ[i - 1]))
    body.append(para([('기출 확인 (5분)', 'bold')], 'sub'))
    body.append(para('  ' + x['past']))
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
