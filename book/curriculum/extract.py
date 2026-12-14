"""2022 개정 「과학과 선택과목 성취수준」 hwpx에서 물리학·역학과 에너지·전자기와 양자의
성취기준, 성취기준별 성취수준(A~E), 영역별 성취수준을 뽑아 standards.json과 성취기준_성취수준.md를 만든다.

  python3 -m zipfile -e 성취수준.hwpx x && python3 book/curriculum/extract.py x/Contents/section0.xml
"""
import xml.etree.ElementTree as ET,re,json
HP='{http://www.hancom.co.kr/hwpml/2011/paragraph}'
import sys
t=ET.parse(sys.argv[1]).getroot()  # 풀어 놓은 hwpx의 Contents/section0.xml
def txt(e):
    out=[]
    for x in e.iter():
        if x.tag==HP+'t': out.append(x.text or ''); out.extend((c.tail or '') for c in x)
        elif x.tag==HP+'equation':
            sc=x.find(HP+'script'); out.append('`'+(sc.text or '').strip()+'`')
    return re.sub(r'\s+',' ',''.join(out)).strip()
SUBJ={'물리':'물리학','역학':'역학과 에너지','전자':'전자기와 양자'}
stds={}; areas=[]
cur=None
for tb in t.iter(HP+'tbl'):
    rows=[[txt(tc) for tc in tr.findall(HP+'tc')] for tr in tb.findall(HP+'tr')]
    if rows and rows[0][:2]==['교육과정 성취기준','성취기준별 성취수준']:
        for r in rows[1:]:
            if r and r[0].startswith('[12'):
                m=re.match(r'\[(12(\S\S)(\d\d)-(\d\d))\]\s*(.*)',r[0])
                code=m.group(1); body=m.group(5)
                act=None
                if '<탐구 활동>' in body:
                    body,act=body.split('<탐구 활동>',1); act=[a.strip() for a in act.split('•') if a.strip()]
                cur=stds.setdefault(code,{'code':code,'subject':SUBJ[m.group(2)],'area':int(m.group(3)),'text':body.strip(),'activities':act,'levels':{}})
                r=r[1:]
            if len(r)>=2 and r[0] in 'ABCDE' and cur: cur['levels'][r[0]]=r[1]
    elif rows and rows[0] and rows[0][0]=='영역' :
        areas.append(rows)
assert len(stds)==51 and all(len(v['levels'])==5 for v in stds.values())

# area-level achievement
subj_order=['물리학','역학과 에너지','전자기와 양자']
area_out=[]
for i,a in enumerate(areas):
    name=a[1][0]; lv=None; d={}
    for r in a[1:]:
        if r[0]==name: r=r[1:]
        if r[0] in 'ABCDE' and len(r[0])==1: lv=r[0]; r=r[1:]
        d.setdefault(lv,{})[r[0].replace('･','·')]=r[1]
    # 원본 문서의 물리학 (3) 영역별 표 첫 칸이 '탄성파와 소리'로 잘못 적혀 있다(제목은 '빛과 물질').
    if i==2 and name=='탄성파와 소리': name='빛과 물질'
    area_out.append({'subject':subj_order[i//3],'area':i%3+1,'name':name,'levels':d})
for s in stds.values():
    for a in area_out:
        if a['subject']==s['subject'] and a['area']==s['area']: s['area_name']=a['name']
import os
OUT=os.path.dirname(os.path.abspath(__file__))
json.dump({'source':'2022 개정 교육과정에 따른 고등학교 과학과 선택과목 성취수준(물리학·역학과 에너지·전자기와 양자)','standards':list(stds.values()),'areas':area_out},
  open(os.path.join(OUT,'standards.json'),'w'),ensure_ascii=False,indent=1)
L=['# 2022 개정 교육과정 성취기준과 성취수준','','출처: 「2022 개정 교육과정에 따른 고등학교 과학과 선택과목 성취수준」의 물리학, 역학과 에너지, 전자기와 양자 부분.',
   '원본 hwpx에서 프로그램으로 뽑았다(`book/curriculum/extract.py`). 같은 내용이 `standards.json`에도 있다. 예시 평가 도구는 옮기지 않았다.','']
for sj in subj_order:
    L+=['',f'## {sj}','']
    for a in [x for x in area_out if x['subject']==sj]:
        L+=[f'### ({a["area"]}) {a["name"]}','']
        for s in [x for x in stds.values() if x['subject']==sj and x['area']==a['area']]:
            L+=[f'**[{s["code"]}]** {s["text"]}','']
            if s['activities']: L+=['- 탐구 활동: '+' / '.join(s['activities']),'']
            L+=['| 수준 | 성취수준 |','|---|---|']+[f'| {k} | {v} |' for k,v in s['levels'].items()]+['']
        L+=[f'#### 영역별 성취수준: {a["name"]}','','| 수준 | 지식·이해 | 과정·기능 | 가치·태도 |','|---|---|---|---|']
        for k,v in a['levels'].items(): L.append(f'| {k} | {v.get("지식·이해","")} | {v.get("과정·기능","")} | {v.get("가치·태도","")} |')
        L.append('')
open(os.path.join(OUT,'성취기준_성취수준.md'),'w').write('\n'.join(L)+'\n')
