# 선생님이 모은 수시 입결 엑셀(전체데이터 시트)을 정리해서 대학별 JSON으로 만듭니다.
# 사용:  python3 -I src/admission/results.py <입결.xlsx> <출력 폴더>
#   출력 폴더(작업 공간, GitHub에 올리지 않음)에 index.json, u/<번호>.json, fixes.txt 를 만듭니다.
#   그다음 PRACTICE_CODE=수업코드 node src/admission/encrypt.js <출력 폴더> 로 암호화합니다.
# 원본 엑셀은 저장소에 올리지 않습니다(선생님 수집 자료, 수업 코드로만 제공).
import sys, os, re, json, collections, openpyxl

src, out = sys.argv[1], sys.argv[2]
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
univ = collections.OrderedDict(); dropped = 0
for r in it:
    if not any(r): continue
    if bad_row(r): dropped += 1; log('삭제', r, '원본 각주·저작권 문구 줄이라 뺌'); continue
    notes = set()
    unit = s(r[ix['모집단위']])
    yagan = None
    rec = {
        'g': s(r[ix['구분']]), 'c': s(r[ix['캠퍼스']]), 'y': int(r[ix['학년도']]),
        't': TYPES.index(s(r[ix['전형유형']])) if s(r[ix['전형유형']]) in TYPES else 4,
        'n': s(r[ix['전형명']]), 'd': s(r[ix['단과대학']]),
        'a': count(r[ix['모집인원']], r, '모집인원', notes), 'b': count(r[ix['지원인원']], r, '지원인원', notes),
        'k': count(r[ix['경쟁률']], r, '경쟁률', notes), 'e': count(r[ix['등록인원']], r, '등록인원', notes),
        'f': s(r[ix['충원']]),
        'p': grade(r[ix['등급평균']], r, '등급평균', notes), 'h': grade(r[ix['등급50컷']], r, '등급50컷', notes),
        's': grade(r[ix['등급70컷']], r, '등급70컷', notes),
        'x': s(r[ix['기타컷']]), 'q': s(r[ix['성적기준']]), 'o': s(r[ix['출처']]),
    }
    if '야간' in notes:   # 안양대: 원본 표가 갈라져 '(야' 가 모집단위 끝에 붙은 경우
        unit = re.sub(r'\s*\(\s*(야)?\s*$', '', unit).strip() + ' (야간)'; notes.discard('야간')
    rec['m'] = unit
    if notes: rec['x'] = '; '.join([rec['x']] * bool(rec['x']) + sorted(notes))
    univ.setdefault(s(r[ix['대학']]), []).append(rec)

# 대학별 파일: 자주 반복되는 글(전형명·성적기준·출처·단과대학·캠퍼스)은 표로 빼서 크기를 줄임
F = ['y', 'c', 't', 'n', 'd', 'm', 'a', 'b', 'k', 'e', 'f', 'p', 'h', 's', 'x', 'q', 'o']
TAB = ['c', 'n', 'd', 'q', 'o']
index = {'v': 1, 'fields': F, 'univ': []}
for i, (name, rows) in enumerate(univ.items(), 1):
    tabs = {k: [] for k in TAB}; pos = {k: {} for k in TAB}
    def tid(k, v):
        if v not in pos[k]: pos[k][v] = len(tabs[k]); tabs[k].append(v)
        return pos[k][v]
    rows.sort(key=lambda x: (x['m'], x['t'], x['n'], -x['y']))
    data = [[tid(f, x[f]) if f in TAB else x[f] for f in F] for x in rows]
    fid = f'{i:02d}'
    json.dump({'name': name, 'tabs': tabs, 'rows': data}, open(os.path.join(out, 'u', fid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    years = collections.Counter(x['y'] for x in rows)
    index['univ'].append({'id': fid, 'n': name, 'g': sorted({x['g'] for x in rows}), 'rows': len(rows),
                          'years': {str(y): years[y] for y in sorted(years)}, 'units': sorted({x['m'] for x in rows})})
json.dump(index, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(out, 'fixes.txt'), 'w').write('\n'.join(fixes) + '\n')
print(f'대학 {len(univ)}곳, 행 {sum(len(v) for v in univ.values())} (뺀 줄 {dropped}), 바로잡음 {len(fixes)}건')
