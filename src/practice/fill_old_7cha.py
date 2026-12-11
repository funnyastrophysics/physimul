# 7차(2008~2013학년도) 문항의 '출제 당시 성취기준'(old)을 채웁니다. 2026-12-11.
# 사용: python3 src/practice/fill_old_7cha.py [--dry]
#   기준: std_7cha.json(7차 물리Ⅰ·Ⅱ 영역별 성취 기준). 문항의 주제(topic)와 해설 제목(title)의 낱말로 고른다.
#   old가 비어 있는 7차 문항만 채운다(사람이 적어 둔 값은 건드리지 않음).
#   codes_detail.json(수능), codes_mock.json(모평·학평), codes.json 세 곳을 함께 고친다.
import json, os, re, sys
from collections import Counter
D = os.path.dirname(os.path.abspath(__file__))
STD = json.load(open(os.path.join(D, 'std_7cha.json'), encoding='utf-8'))

def pick(sub, topic, title):
    s = re.sub(r'\s+', '', title or '')
    has = lambda *w: any(x in s for x in w)
    if sub == 'p1':
        A, B, C = '물리Ⅰ(1)', '물리Ⅰ(2)', '물리Ⅰ(3)'
        r = {
            '운동의 기술·그래프(직선)': A + ('(나)' if has('등가속') else '(가)'),
            '등가속도 직선 운동': A + '(나)', '상대 속도': A + '(가)', '평면 운동·힘의 합성': A + '(다)',
            '힘의 평형·작용 반작용': A + ('(마)' if has('관성') else '(바)' if has('탄성', '마찰', '용수철') else '(다)'),
            '뉴턴 운동 법칙(직선)': A + ('(바)' if has('마찰', '빗면', '경사') else '(가)' if has('타점', '종이테이프', '시간기록계') else '(라)'),
            '단진동·진자': A + '(바)',
            '운동량·충격량(직선 충돌)': A + ('(사)' if has('충격량') and not has('보존') else '(아)'),
            '일률': A + '(자)',
            '일과 에너지·역학적 에너지 보존': A + ('(자)' if has('일률') else '(타)' if has('역학적', '보존', '감소') else
                                         '(카)' if has('위치에너지', '탄성') else '(차)' if has('일과', '한일', '운동에너지', '일계산') else '(타)'),
            '저항의 연결·소비 전력': B + ('(라)' if has('소비', '전력', '열', '발열') else
                                  '(나)' if has('비저항', '온도', '단면적', '굵기', '길이', '연결', '합성') else '(가)' if has('옴', '음법칙') else '(나)'),
            '교류·RLC·전자기 진동·전자기파 송수신': B + '(다)',
            '전류에 의한 자기장': B + '(마)', '자성체': B + '(마)', '자기력·로런츠 힘': B + '(바)',
            '전자기 유도': B + '(사)', '여러 가지 발전 방식': B + '(사)',
            '파동의 요소·진행': C + ('(나)' if has('반사') else '(가)'),
            '파동의 반사·굴절(물결파 등)': C + ('(자)' if has('회절', '호이겐스') else '(다)' if has('굴절') else '(나)'),
            '빛의 굴절·전반사': C + ('(마)' if has('분산', '무지개', '파장에따른') else '(라)' if has('전반사', '임계각', '광섬유') else
                                 '(마)' if has('프리즘') else '(나)' if has('반사') and not has('굴절') else '(다)'),
            '렌즈·거울에 의한 상(결상)': C + '(다)',
            '파동의 중첩·간섭(물결파·소리)': C + ('(사)' if has('간섭') else '(아)' if has('정상파', '마디') else '(바)'),
            '정상파·공명': C + '(아)',
            '이중 슬릿 간섭·회절': C + ('(차)' if has('회절') and not has('간섭') else '(사)'),
            '편광': C + '(카)', '광전 효과': C + '(타)', '물질파·전자 회절': C + '(파)',
        }
    else:
        A, B, C = '물리Ⅱ(1)', '물리Ⅱ(2)', '물리Ⅱ(3)'
        heat = A + '(차)'
        r = {
            '평면 운동·힘의 합성': A + ('(가)' if has('합성', '분해', '벡터', '평형', '변위', '이동거리', '수직항력') else '(나)'),
            '운동의 기술·그래프(직선)': A + '(나)', '등가속도 직선 운동': A + '(나)', '상대 속도': A + '(나)', '뉴턴 운동 법칙(직선)': A + '(나)',
            '평면 충돌(2차원 운동량 보존)': A + '(다)', '운동량·충격량(직선 충돌)': A + '(다)',
            '포물선 운동': A + '(라)', '일과 에너지·역학적 에너지 보존': A + '(라)',
            '등속 원운동': A + '(마)', '가속 좌표계·관성력': A + '(마)', '단진동·진자': A + '(바)',
            '케플러 법칙·만유인력': A + ('(사)' if has('케플러', '커플러', '타원', '행성의운동') and not has('에너지') else '(자)'),
            '열역학 과정·제1법칙': heat, '열기관·열효율': heat, '기체 분자 운동·이상 기체': heat, '비열·열량': heat, '열의 전달': heat,
            '정전기 유도·유전 분극': B + '(가)',
            '전기력·전기장·전위': (C + '(나)') if has('밀리컨', '비전하') else B + ('(나)' if has('쿨롱') else '(라)' if has('전위', '등전위') else '(다)'),
            '축전기(전기 용량·연결)': B + '(바)', '축전기의 활용(입력 장치)': B + '(바)',
            '저항의 연결·소비 전력': B + ('(사)' if has('기전력', '내부저항', '전지') else '(아)'),
            '자기력·로런츠 힘': (C + '(사)') if has('질량분석', '동위원소') else (C + '(나)') if has('비전하') else B + '(자)',
            '전자기 유도': B + '(카)',
            '교류·RLC·전자기 진동·전자기파 송수신': B + ('(파)' if has('전기진동', '전자기파', 'LC', '수신') else '(카)' if has('변압', '자체', '상호') else '(타)'),
            '전자기파의 종류·이용': B + '(하)',
            '원자 모형의 발전(톰슨·러더퍼드)': C + ('(가)' if has('음극선') else '(다)' if has('산란', 'α') else '(라)'),
            '에너지 준위·선 스펙트럼(보어 모형)': C + ('(바)' if has('프랑크', '헤르츠') else '(마)'),
            '방사선·원자핵 붕괴': C + ('(자)' if has('반감기', '붕괴') else '(차)'),
            '핵반응·질량-에너지 등가': C + ('(파)' if has('핵융합') else '(타)' if has('핵분열') else '(아)' if has('구성입자', '결합에너지') else '(카)'),
            '표준 모형·기본 상호 작용': C + '(아)',
        }
    return r.get(topic, '')

def main():
    dry = '--dry' in sys.argv
    files = {f: json.load(open(os.path.join(D, f), encoding='utf-8')) for f in ('codes_detail.json', 'codes_mock.json', 'codes.json')}
    codes = files['codes.json']; src = {**files['codes_mock.json'], **files['codes_detail.json']}
    done, miss = Counter(), []
    for k, v in codes.items():
        if k.startswith('_') or v.get('era') != '7차' or v.get('old'): continue
        o = pick(k[:2], v.get('topic', ''), (src.get(k) or {}).get('title', ''))
        if not o or o not in STD: miss.append((k, v.get('topic'))); continue
        done[o] += 1
        for f in files.values():
            if k in f and not f[k].get('old'): f[k]['old'] = o
    print('채움', sum(done.values()), '못 채움', len(miss), miss[:20])
    for o, n in sorted(done.items()): print(f'  {o} {n}  {STD[o][:40]}')
    if dry: return
    for f, ind in (('codes_detail.json', None), ('codes_mock.json', 1), ('codes.json', 0)):
        s = open(os.path.join(D, f), encoding='utf-8').read()
        if ind is None: ind = 1 if s.startswith('{\n "') else 2 if s.startswith('{\n  "') else 0
        json.dump(files[f], open(os.path.join(D, f), 'w', encoding='utf-8'), ensure_ascii=False, indent=ind)

main()
