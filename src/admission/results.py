# 선생님이 모은 수시 입결 엑셀(전체데이터 시트)을 정리해서 대학별 JSON으로 만듭니다.
# 사용:  python3 -I src/admission/results.py <입결.xlsx> <출력 폴더> [지거국 캠퍼스 보충.xlsx]
#   출력 폴더(작업 공간, GitHub에 올리지 않음)에 index.json, u/<번호>.json, fixes.txt 를 만듭니다.
#   그다음 PRACTICE_CODE=수업코드 node src/admission/encrypt.js <출력 폴더> 로 암호화합니다.
# 원본 엑셀은 저장소에 올리지 않습니다(선생님 수집 자료, 수업 코드로만 제공).
import sys, os, re, json, collections, openpyxl

src, out = sys.argv[1], sys.argv[2]
extra = sys.argv[3] if len(sys.argv) > 3 else None   # 지거국_캠퍼스_전수조사.xlsx (2026-12-16, 강원대 강릉·원주, 부산교대 연제, 캠퍼스 안내)
os.makedirs(os.path.join(out, 'u'), exist_ok=True)
wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
ws = wb['전체데이터']; it = ws.iter_rows(values_only=True)
H = next(it); ix = {h: i for i, h in enumerate(H)}
need = ['구분', '대학', '캠퍼스', '학년도', '전형유형', '전형명', '단과대학', '모집단위', '모집인원', '지원인원', '경쟁률',
        '등록인원', '충원', '등급평균', '등급50컷', '등급70컷', '기타컷', '성적기준', '출처']
for h in need:
    if h not in ix: sys.exit('칸이 없습니다: ' + h)

fixes = []   # 바로잡은 내용 기록(선생님 확인용)
def log(kind, r, msg): fixes.append(f'[{kind}] {r[ix["대학"]]} {r[ix["학년도"]]} {r[ix["전형명"]]} / {r[ix["모집단위"]]}: {msg}')

def s(v):
    if v is None: return ''
    v = str(v).replace('_x000d_', ',')   # 엑셀 줄바꿈 기호가 글자로 남은 것
    return re.sub(r'\s*,(\s*,)+', ',', re.sub(r'\s+', ' ', v)).strip(' ,')

def count(v, r, col, notes):
    """인원·경쟁률 칸: 숫자로. 쉼표 숫자는 숫자로, '-'는 빈칸, 나머지 글자는 빈칸으로 두고 기록."""
    if v is None or isinstance(v, (int, float)): return v
    t = s(v)
    if t in ('', '-'): return None
    if re.fullmatch(r'[\d,]+(\.\d+)?', t): return float(t.replace(',', '')) if '.' in t else int(t.replace(',', ''))
    if '폐지' in t: notes.add(t); return None
    m = re.fullmatch(r'\(?\s*야?\s*\)?\s*(\d+)', t.replace('( 야 )', '').replace('야 )', '').replace(')', ''))
    if m: log('인원', r, f'{col} "{t}" → {m.group(1)} (야간)'); notes.add('야간'); return int(m.group(1))
    log('인원', r, f'{col} "{t}" → 빈칸'); return None

GRADE_TXT = re.compile(r'(명\s*(이하|미만)|^0명$|비공개|미등록|없음|폐지|^\d등급$)')
def grade(v, r, col, notes):
    """등급 칸: 1~9 숫자는 그대로. '1명 이하' 같은 공개 안 함 표시는 글자 그대로. 9보다 큰 숫자(환산점수)와 잘못 들어간 글자는 뺌."""
    if v is None: return None
    if isinstance(v, (int, float)):
        if 0 < v <= 9: return round(float(v), 3)
        if v == 0: log('등급', r, f'{col} 0 → 빈칸(공개 안 됨)'); return None
        log('등급', r, f'{col} {v} → 빈칸(등급이 아니라 환산점수)'); notes.add(f'{col}칸의 {v}는 환산점수'); return None
    t = s(v)
    if GRADE_TXT.search(t): return t
    if t: log('등급', r, f'{col} "{t}" → 빈칸(표 밖 글자가 들어감)')
    return None

def bad_row(r):
    """원본의 각주·저작권 문구가 한 줄로 들어간 경우."""
    t = ' '.join(s(r[ix[c]]) for c in ('모집인원', '모집단위'))
    unit = s(r[ix['모집단위']])
    return (any(k in t for k in ('저작권', '복제 및 배포', '수능최저중족률')) or s(r[ix['모집인원']]) in ('지원자', '지원자의')
            or unit == '전형명' or bool(re.match(r'^\d+\.\s*학생부', unit)))   # 원본 표 머리글이 한 줄로 들어간 경우

TYPES = ['학생부교과', '학생부종합', '논술', '실기/실적', '기타']
TYPE_ALIAS = {'실기': '실기/실적', '실적': '실기/실적'}
univ = collections.OrderedDict(); dropped = 0
def read(it, uname=None, camp=None):
  global dropped
  for r in it:
      if not any(r): continue
      if bad_row(r): dropped += 1; log('삭제', r, '원본 각주·저작권 문구 줄이라 뺌'); continue
      notes = set()
      unit = s(r[ix['모집단위']])
      yagan = None
      rec = {
          'g': s(r[ix['구분']]), 'c': s(r[ix['캠퍼스']]), 'y': int(r[ix['학년도']]),
          't': TYPES.index(TYPE_ALIAS.get(s(r[ix['전형유형']]), s(r[ix['전형유형']]))) if TYPE_ALIAS.get(s(r[ix['전형유형']]), s(r[ix['전형유형']])) in TYPES else 4,
          'n': s(r[ix['전형명']]), 'd': s(r[ix['단과대학']]),
          'a': count(r[ix['모집인원']], r, '모집인원', notes), 'b': count(r[ix['지원인원']], r, '지원인원', notes),
          'k': count(r[ix['경쟁률']], r, '경쟁률', notes), 'e': count(r[ix['등록인원']], r, '등록인원', notes),
          'f': s(r[ix['충원']]),
          'p': grade(r[ix['등급평균']], r, '등급평균', notes), 'h': grade(r[ix['등급50컷']], r, '등급50컷', notes),
          's': grade(r[ix['등급70컷']], r, '등급70컷', notes),
          'x': s(r[ix['기타컷']]), 'q': s(r[ix['성적기준']]),
          'o': re.sub(r'\(경남대입정보센터[^)]*\)|경남대입정보센터\s*', '', s(r[ix['출처']])).strip(),   # 출처는 각 대학 자료(선생님 말씀): 받은 곳 이름은 뺌
      }
      if '야간' in notes:   # 안양대: 원본 표가 갈라져 '(야' 가 모집단위 끝에 붙은 경우
          unit = re.sub(r'\s*\(\s*(야)?\s*$', '', unit).strip() + ' (야간)'; notes.discard('야간')
      rec['m'] = unit
      if notes: rec['x'] = '; '.join([rec['x']] * bool(rec['x']) + sorted(notes))
      if camp: rec['c'] = camp
      univ.setdefault(uname or s(r[ix['대학']]), []).append(rec)
read(it)

# ── 보충 자료: 통합된 캠퍼스 입결(강원대 강릉·원주 = 구 강릉원주대, 부산대 연제 = 구 부산교대, 2027 편입 예정) ──
campus_info = {}; history = {}
if extra:
    wx = openpyxl.load_workbook(extra, read_only=True, data_only=True)
    for sheet, uname, camp in (('강원대_강릉원주캠_입결', '강원대학교', None), ('부산교대_연제캠_입결', '부산대학교', '연제(구 부산교대)')):
        it2 = wx[sheet].iter_rows(values_only=True); h2 = next(it2)
        if list(h2[:len(H)]) != list(H): sys.exit('보충 자료의 칸 순서가 다릅니다: ' + sheet)
        read(it2, uname, camp)
    # 캠퍼스 안내: [캠퍼스, 소재지, 유래, 신입생 모집, 비고] / 통합·편입 연혁: [상대 대학, 구분, 주요 일자, 내용]
    it2 = wx['캠퍼스목록'].iter_rows(values_only=True); h2 = {h: k for k, h in enumerate(next(it2))}
    for r in it2:
        if r and r[0]: campus_info.setdefault(s(r[0]), []).append([s(r[h2['캠퍼스']]), s(r[h2['소재지']]), s(r[h2['유래']]), s(r[h2['신입생 모집']]), s(r[h2['비고']])])
    it2 = wx['통합·편입 연혁'].iter_rows(values_only=True); h2 = {h: k for k, h in enumerate(next(it2))}
    for r in it2:
        if r and r[0]: history.setdefault(s(r[0]), []).append([s(r[h2['상대 대학']]), s(r[h2['구분']]), s(r[h2['주요 일자']]), s(r[h2['내용 요약']])])

# ── 캠퍼스 칸이 빈 지거국: 단과대학으로 캠퍼스를 정함(보충 자료의 '캠퍼스추정규칙'과 같음) ──
CAMPUS_RULES = {
    '부산대학교': ([('생명자원과학대학', '나노과학기술대학'), '밀양'], [('의과대학', '치과대학', '한의학', '치의학', '간호대학'), '양산'], [(), '장전']),
    '경북대학교': ([('생태환경대학', '과학기술대학', '자율미래인재'), '상주'], [(), '대구']),
    '전북대학교': ([('수의과대학', '환경생명자원대학'), '익산'], [(), '전주']),
    '제주대학교': ([('교육대학',), '사라'], [(), '아라']),
    '경상국립대학교': ([('해양과학대학',), '통영'], [('의과대학', '간호대학', '건설환경공과대학'), '칠암'], [(), '가좌']),
    '충남대학교': ([(), '대전'],),
}
for u, rules in CAMPUS_RULES.items():
    for x in univ.get(u, []):
        if x['c']: continue
        for keys, c in rules:
            if not keys or any(k in x['d'] for k in keys): x['c'] = c; break

# ── 전형 이름 묶기: 해마다 표기만 다른 같은 전형을 한 이름(j)으로 ──
# 1) 규칙: 띄어쓰기·기호, '전형'·'선발'·'수시'·'특별'·'유형' 글자, 유형 이름으로 감싼 것('학생부교과(KU지역균형)'),
#    뒤에 붙은 유형 꼬리표('(학생부교과)', '(실기)' 등)와 앞 이름을 되풀이한 꼬리표('면접(면접)')를 무시
# 2) 선생님 확인 전 Claude가 전수 검사(2026-12-15)로 찾은, 이름이 바뀐 같은 전형(ALIAS)
# 3) 안전장치: 묶은 이름들이 같은 해·같은 모집단위에 함께 나오면(서로 다른 전형이라는 뜻) 그 이름들은 묶지 않음
TAGS = {'학생부교과', '학생부종합', '교과', '종합', '논술', '실기', '실기/실적', '실기실적', '실적'}
def core(name):
    x = re.sub(r'[\s·・\-_,]', '', name).replace('전형', '')
    m = re.match(r'^(?:학생부)?(?:교과|종합|논술|실기|실적|실기실적|실기/실적)?(?:위주)?[(\[](.+)[)\]]$', x)
    if m: x = m.group(1)
    m = re.match(r'^(.+?)\(([^()]+)\)$', x)
    if m and (m.group(2) in TAGS or m.group(2) in m.group(1) or m.group(1).endswith(m.group(2))): x = m.group(1)
    x = re.sub(r'^수시', '', x)
    x = re.sub(r'^학생부(교과|종합)(?=.)', '', x)
    x = re.sub(r'(선발|특별)$', '', x).replace('유형', '')
    x = x.replace('II', 'Ⅱ').replace('I', 'Ⅰ') if re.search(r'[가-힣](II|I)(\(|$)', x) else x
    return x.replace('우수자', '우수')
ALIAS = {   # 대학: {바뀐 이름의 core: 묶을 core}
    '강원대학교': {'일반교과': '일반', '지역교과': '지역인재'},
    '서강대학교': {'고교장추천': '지역균형'},
    '한양대학교': {'지역균형발전': '추천형'},
    '세종대학교': {'창의인재(면접형)': '세종창의인재(면접형)', '창의인재(서류형)': '세종창의인재(서류형)'},
    '숙명여자대학교': {'숙명인재Ⅱ(면접형)': '숙명인재(면접형)', '숙명인재Ⅰ(서류형)': '숙명인재(서류형)'},
    '서울시립대학교': {'학생부종합Ⅰ(면접형)': '학생부종합Ⅰ', 'Ⅰ(면접형)': 'Ⅰ', 'Ⅱ(서류형)': 'Ⅱ', '학생부종합Ⅱ(서류형)': '학생부종합Ⅱ'},
    '홍익대학교': {'학교생활우수종합인문자연': '학교생활우수'},
    '숭실대학교': {'학생부우수': '교과우수', '학생부우수(학교장추천)': '교과우수'},
    '대진대학교': {'우수': '학생부우수'},          # '학생부교과우수자'는 규칙에서 '우수'가 됨
    '한세대학교': {'학생부우수': '우수'},
    '가톨릭대학교': {'잠재능력우수(서류형)': '잠재능력우수서류'},
    '덕성여자대학교': {'덕성인재Ⅱ(면접형)': '덕성인재Ⅱ(서류및면접형)'},
    '동국대학교': {'DoDream/DoDream(소프트웨어)': 'DoDream'},
    '수원대학교': {'고운사회통합': '고운사회'},
    '을지대학교': {'지역균형(학교장추천)': '지역균형'},
    '경북대학교': {'학생부교과사회통합': '사회통합', '논술(AAT)': 'AAT'},
    '전북대학교': {'지역인재1(호남권)': '지역인재1', '지역인재2(전북권)': '지역인재2'},
    '충남대학교': {'학생부종합Ⅰ일반': '종합Ⅰ일반', '학생부종합Ⅰ서류': '종합Ⅰ서류', '학생부종합Ⅱ국가안보': '종합Ⅱ국가안보', 'Ⅰ일반': '종합Ⅰ일반', 'Ⅰ서류': '종합Ⅰ서류', 'Ⅱ국가안보': '종합Ⅱ국가안보',
                 'Ⅱ영농창업': '종합Ⅱ영농창업', '학생부종합Ⅱ영농창업': '종합Ⅱ영농창업', 'ⅡSW': '종합Ⅱ소프트웨어', '학생부종합ⅡSW': '종합Ⅱ소프트웨어', 'Ⅱ소프트웨어': '종합Ⅱ소프트웨어'},
}
def canon(u, name):
    c = core(name); a = ALIAS.get(u, {})
    return a.get(c, a.get(core(c), c))
merged_log = []
for u, rows in univ.items():
    for x in rows: x['j'] = canon(u, x['n'])
    # 안전장치
    seen = collections.defaultdict(set)
    for x in rows: seen[(x['t'], x['j'], x['m'], x['c'], x['y'])].add(x['n'])
    bad = {(t, j) for (t, j, m, c, y), ns in seen.items() if len(ns) > 1}
    for x in rows:
        if (x['t'], x['j']) in bad: x['j'] = '#' + x['n']   # 묶지 않음
    # 이름은 다른데 유형이 '기타'로만 따로 들어간 해(예: 홍익대 2026 학교장추천자)는 같은 이름이 있는 다른 유형으로
    home = {}
    for x in rows:
        if x['t'] != 4: home.setdefault(x['j'], x['t'])
    for x in rows:
        if x['t'] == 4 and x['j'] in home: x['t'] = home[x['j']]
    names = collections.defaultdict(set)
    for x in rows: names[(x['t'], x['j'])].add(x['n'])
    for (t, j), ns in sorted(names.items()):
        if len(ns) > 1: merged_log.append(f'{u} [{"교과 종합 논술 실기 기타".split()[t]}] ' + ' = '.join(sorted(ns)))
    if bad: merged_log.extend(f'{u} 묶지 않음(같은 해에 함께 나옴): {t}/{j}' for t, j in sorted(bad))
open(os.path.join(out, 'merged.txt'), 'w').write('\n'.join(merged_log) + '\n')

# ── 학과(모집단위) 이름이 바뀐 곳 잇기 ──
# 같은 대학·캠퍼스에서 어느 해까지만 있던 모집단위(옛)와 그 뒤에 처음 나온 모집단위(새)를 이름이 비슷하면 잇는다.
# 숫자를 섞지 않고, 화면에서 새 학과 카드 안에 '예전 모집단위'로 따로 보여 준다(자동이라 틀린 짝이 있을 수 있음).
#   비슷함: 학과·학부·전공 같은 끝말을 뺀 이름이 서로를 품거나, 두 글자 묶음이 1/3 넘게 겹치거나, 앞 두 글자와 단과대학이 같음.
#   제외: 둘 다 괄호 속 세부 전공이 있는데 다름(관현악 비올라↔오보에 등), 초등·중등·유아가 엇갈림, 단과대학이 다른데 덜 비슷함
SPECIAL = re.compile(r'농어촌|기회균형|기초|차상위|수급|특성화|특수교육|장애|재직|위탁|북한|이탈|서해|만학|보훈|사회배려|고른기회|저소득|다문화|군인|정원외|평생|선취업|조기취업|계약학과|재외|외국인|특기자|한부모|다자녀|자립|순직|소년소녀|아동복지|성인학습|자녀')
LINK_SKIP = set()   # 잘못 이어진 짝: (대학, 옛 이름, 새 이름)
def ukey(m): return re.sub(r'[\s·ㆍ․]', '', m)   # 띄어쓰기·가운뎃점만 다른 이름은 같은 학과
def paren(m): return ''.join(re.findall(r'[(\[]([^)\]]*)[)\]]', ukey(m)))
def ustem(m):
    x = re.sub(r'\(.*?\)|\[.*?\]', '', m); x = re.sub(r'[\s·ㆍ․,/\-.]', '', x)
    x = re.sub(r'(학과|학부|전공|계열|트랙|과)$', '', x)
    return re.sub(r'(공학|과학|학)$', '', x) or x
def bg(x): return {x[i:i+2] for i in range(len(x)-1)} or {x}
LEVEL = ('초등', '중등', '유아')
links = {}; link_log = []
for u, rows in univ.items():
    Y = collections.defaultdict(set); D = {}; NM = {}
    for x in sorted(rows, key=lambda x: x['y']):
        if x['t'] > 2 or SPECIAL.search(x['n']) or ',' in x['m'] or '모집단위군' in x['m']: continue
        k = (x['c'], ukey(x['m'])); Y[k].add(x['y']); D.setdefault(k, x['d']); NM[k] = x['m']
    out_l = []
    for a in Y:
        if max(Y[a]) >= 2026: continue
        best = []
        for b in Y:
            if b == a or b[0] != a[0] or min(Y[b]) <= max(Y[a]): continue
            if (u, NM[a], NM[b]) in LINK_SKIP: continue
            pa, pb = paren(NM[a]), paren(NM[b])
            if pa and pb and pa != pb: continue
            la = {w for w in LEVEL if w in NM[a]}; lb = {w for w in LEVEL if w in NM[b]}
            if la and lb and la != lb: continue
            sa, sb = ustem(NM[a]), ustem(NM[b])
            j = len(bg(sa) & bg(sb)) / len(bg(sa) | bg(sb)); cont = sa in sb or sb in sa
            lead = len(sa) >= 2 and len(sb) >= 2 and sa[:2] == sb[:2]
            sd = bool(D[a] and D[b] and D[a] == D[b]); dd = bool(D[a] and D[b] and D[a] != D[b])
            if dd and not cont and j < 0.6: continue
            if not (cont or j >= 0.34 or (lead and sd)): continue
            best.append((j + 0.3 * cont + 0.2 * lead + 0.1 * sd, b))
        if best:
            top = max(sc for sc, _ in best)
            for sc, b in best:
                if sc >= top - 0.05:
                    out_l.append([a[0], NM[a], NM[b]])
                    link_log.append(f"{u} ({a[0] or '-'}) {NM[a]} ['{min(Y[a])%100}~'{max(Y[a])%100}] → {NM[b]} ['{min(Y[b])%100}~'{max(Y[b])%100}]")
    links[u] = out_l
open(os.path.join(out, 'links.txt'), 'w').write('\n'.join(link_log) + '\n')

# 대학별 파일: 자주 반복되는 글(전형명·성적기준·출처·단과대학·캠퍼스)은 표로 빼서 크기를 줄임
F = ['y', 'c', 't', 'n', 'd', 'm', 'a', 'b', 'k', 'e', 'f', 'p', 'h', 's', 'x', 'q', 'o', 'j']
TAB = ['c', 'n', 'd', 'q', 'o', 'j']
index = {'v': 1, 'fields': F, 'univ': [], 'campus': campus_info, 'history': history}
for i, (name, rows) in enumerate(univ.items(), 1):
    tabs = {k: [] for k in TAB}; pos = {k: {} for k in TAB}
    def tid(k, v):
        if v not in pos[k]: pos[k][v] = len(tabs[k]); tabs[k].append(v)
        return pos[k][v]
    rows.sort(key=lambda x: (x['m'], x['t'], x['n'], -x['y']))
    data = [[tid(f, x[f]) if f in TAB else x[f] for f in F] for x in rows]
    fid = f'{i:02d}'
    json.dump({'name': name, 'tabs': tabs, 'rows': data, 'links': links.get(name, [])}, open(os.path.join(out, 'u', fid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    years = collections.Counter(x['y'] for x in rows)
    index['univ'].append({'id': fid, 'n': name, 'g': sorted({x['g'] for x in rows}), 'rows': len(rows),
                          'years': {str(y): years[y] for y in sorted(years)}, 'units': sorted({x['m'] for x in rows})})
json.dump(index, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# '내 등급으로 찾기'용: 대학·모집단위·캠퍼스·전형(묶음 j)마다 등급 숫자가 있는 가장 최근 해의 컷 하나
#   표본 수(2026-12-16): 등록인원, 없으면 모집인원+충원, 없으면 모집인원 → 줄 끝(10번째 칸). 원본 없이 붙일 때는 add_sizes.js
#   기준 순서: 70%컷 → 50%컷 → 평균. cuts.json = { u: [대학 이름], g: [구분], l: [전형 이름], rows: [[대학, 구분, 유형, 전형이름, 모집단위, 캠퍼스, 학년도, 기준(0=70,1=50,2=평균), 값]] }
cut = {'u': [], 'g': ['서울', '경기인천', '지거국'], 'l': [], 'rows': []}; lpos = {}
def num(v): return v if isinstance(v, (int, float)) else (int(v.strip()) if isinstance(v, str) and v.strip().isdigit() else None)
def size(x): e, a, f = num(x['e']), num(x['a']), num(x['f']); return e if e and e > 0 else (a + (f or 0) if a and a > 0 else None)
for ui, (name, rows) in enumerate(univ.items()):
    cut['u'].append(name); best = {}; old = {(c, ukey(m)) for c, m, _ in links.get(name, [])}
    for x in rows:
        if x['t'] > 2 or SPECIAL.search(x['n']) or (x['c'], ukey(x['m'])) in old: continue   # 교과·종합·논술의 일반 전형만, 이름이 바뀐 예전 학과는 빼기
        for b, f in enumerate(('s', 'h', 'p')):
            v = x[f]
            if isinstance(v, float) and 1 <= v <= 9: break
        else: continue
        k = (x['t'], x['j'], x['m'], x['c'])
        if k not in best or (x['y'], -b) > (best[k][0]['y'], -best[k][1]): best[k] = (x, b, v)
    for (t, j, m, c), (x, b, v) in best.items():
        if x['n'] not in lpos: lpos[x['n']] = len(cut['l']); cut['l'].append(x['n'])
        cut['rows'].append([ui, cut['g'].index(x['g']) if x['g'] in cut['g'] else 0, t, lpos[x['n']], m, c, x['y'], b, round(v, 2), size(x)])
json.dump(cut, open(os.path.join(out, 'cuts.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(out, 'fixes.txt'), 'w').write('\n'.join(fixes) + '\n')
print(f'대학 {len(univ)}곳, 행 {sum(len(v) for v in univ.values())} (뺀 줄 {dropped}), 바로잡음 {len(fixes)}건')
