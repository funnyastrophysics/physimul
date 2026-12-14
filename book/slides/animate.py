"""pptx의 이름이 ans-NN인 도형에 '클릭하면 나타나기' 애니메이션을 번호 순서대로 넣는다.
  python3 book/slides/animate.py 입력.pptx 출력.pptx
"""
import re, sys, zipfile

src, dst = sys.argv[1], sys.argv[2]


def timing(spids):
    n = [2]  # cTn id 1, 2는 뿌리와 주 시퀀스

    def nid():
        n[0] += 1
        return n[0]

    clicks = []
    for sp in spids:
        a, b, c, d = nid(), nid(), nid(), nid()
        clicks.append(
            f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{c}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect">'
            f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'<p:set><p:cBhvr><p:cTn id="{d}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'<p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>'
            f'</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    bld = ''.join(f'<p:bldP spid="{sp}" grpId="0" animBg="1"/>' for sp in spids)
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            + ''.join(clicks) +
            '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>' + bld + '</p:bldLst></p:timing>')


zin = zipfile.ZipFile(src)
zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
total = 0
for item in zin.infolist():
    data = zin.read(item.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', item.filename):
        x = data.decode('utf-8')
        found = sorted((name, sid) for sid, name in re.findall(r'<p:cNvPr id="(\d+)" name="(ans-\d+)"', x))
        if found:
            assert '<p:timing>' not in x
            t = timing([sid for _, sid in found])
            # 순서: cSld, clrMapOvr, transition, timing, extLst
            if '<p:extLst>' in x.split('</p:clrMapOvr>')[-1]:
                x = x.replace('<p:extLst>', t + '<p:extLst>', 1) if x.count('<p:extLst>') == 1 else x.replace('</p:sld>', t + '</p:sld>')
            else:
                x = x.replace('</p:sld>', t + '</p:sld>')
            total += len(found)
        data = x.encode('utf-8')
    zout.writestr(item, data)
zout.close()
print('animated shapes:', total)
