"""글자 겹침 검사: python3 book/check_overlap.py <학생용.pdf> ... → 쪽마다 한글 낱말 상자가 30% 넘게 겹치는 곳(0이어야 함)."""
import subprocess,re,sys
def check(f):
    x=subprocess.run(['pdftotext','-bbox',f,'-'],capture_output=True,text=True).stdout
    out=[]
    for pn,pg in enumerate(x.split('<page ')[1:],1):
        ws=[(float(a),float(b),float(c),float(d),w) for a,b,c,d,w in re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<',pg)]
        ws=[w for w in ws if re.search('[가-힣]',w[4])]
        hits=[]
        for i in range(len(ws)):
            a=ws[i]
            for j in range(i+1,len(ws)):
                b=ws[j]
                ix=min(a[2],b[2])-max(a[0],b[0]); iy=min(a[3],b[3])-max(a[1],b[1])
                if ix>1 and iy>2:
                    ar=min((a[2]-a[0])*(a[3]-a[1]),(b[2]-b[0])*(b[3]-b[1]))
                    if ix*iy>0.3*ar: hits.append((a[4],b[4],round(a[1])))
        if hits: out.append((pn,hits[:3]))
    return out
for f in sys.argv[1:]:
    r=check(f); print(f.split('/')[-1], len(r), r[:8])
