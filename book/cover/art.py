"""표지 무늬(SVG)를 만든다. 페이지 전체 크기(210x297mm) 좌표. python3 art.py"""
import math, os, re
CUR = {}  # 지금 그리는 과목의 색
W, H = 210, 297
BAND = 228  # 그림을 그리는 좌표에서 아래 색 띠가 시작하는 높이(mm)
SHIFT = -14  # 다 그린 뒤 그림 전체를 위로 올리는 양 → 실제 색 띠는 BAND+SHIFT=214mm부터(표지 높이의 약 28%)
THEMES = {
    'phys': dict(main='#38A3EC', deep='#0E62AD', soft='#E8F5FE'),
    'mech': dict(main='#1565C0', deep='#0B3F80', soft='#E6EFFA'),
    'emq':  dict(main='#0D2B5E', deep='#071C3F', soft='#E5EAF3'),
    # 고급 물리학 시안(2026-12-14): 짙은 네이비 / 짙은 보라 / 한밤 남보라
    'advN': dict(main='#0B1A3C', deep='#050E26', soft='#E3E7F0', acc='#4F7BD9'),
    'advP': dict(main='#33175F', deep='#200C42', soft='#EEE7F8', acc='#9A6AE0'),
    'advI': dict(main='#1F1650', deep='#120C33', soft='#E8E6F5', acc='#6C63D9'),
    'adv':  dict(main='#33175F', deep='#200C42', soft='#EEE7F8', acc='#9A6AE0'),   # 고급 물리학 확정(시안 ② 보라 + 전자기파)
}
ADV = ('advN', 'advP', 'advI', 'adv')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art')
def svg(body, defs=''):
    # 흰 바탕을 깔고, 실제 색 띠(BAND+SHIFT~아래 끝)를 칠한 뒤, 그림 전체를 SHIFT만큼 올려 얹는다
    white = f'<rect width="{W}" height="{H}" fill="white"/>'
    body = body.replace(white, '', 1)
    m = re.search(r'fill="(#[0-9A-Fa-f]{6})"/>(?!.*<rect x="0" y="\d+(\.\d+)?" width="210" height="\d+(\.\d+)?" fill=)', '')
    col = CUR['main']
    body = (white + f'<rect x="0" y="{BAND+SHIFT}" width="{W}" height="{H-BAND-SHIFT}" fill="{col}"/>'
            + f'<g transform="translate(0,{SHIFT})">' + body + '</g>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{body}</svg>'
def pl(pts): return ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts)
def arrow(x1, y1, x2, y2, c, w=0.8, head=3.2, op=1):
    a = math.atan2(y2-y1, x2-x1); h = head
    p1 = (x2 - h*math.cos(a-0.4), y2 - h*math.sin(a-0.4)); p2 = (x2 - h*math.cos(a+0.4), y2 - h*math.sin(a+0.4))
    bx, by = x2 - 0.8*h*math.cos(a), y2 - 0.8*h*math.sin(a)
    return (f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{bx:.2f}" y2="{by:.2f}" stroke="{c}" stroke-width="{w}" opacity="{op}"/>'
            f'<polygon points="{pl([(x2,y2),p1,p2])}" fill="{c}" opacity="{op}"/>')

# D. 포물선 운동: 모눈, 같은 시간 간격의 공, 속도 벡터, 중력
def projectile(t):
    G = BAND; x0, x1, h = 22, 192, 105
    y = lambda x: G - 4*h*(x-x0)*(x1-x)/(x1-x0)**2
    dy = lambda x: -4*h*((x1-x)-(x-x0))/(x1-x0)**2
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    for gx in range(0, W+1, 10): b += f'<line x1="{gx}" y1="102" x2="{gx}" y2="{G}" stroke="{t["main"]}" stroke-width="0.18" opacity="0.35"/>'
    for gy in range(102, G+1, 10): b += f'<line x1="0" y1="{gy}" x2="{W}" y2="{gy}" stroke="{t["main"]}" stroke-width="0.18" opacity="0.35"/>'
    pts = [(x0 + (x1-x0)*i/200, y(x0 + (x1-x0)*i/200)) for i in range(201)]
    b += f'<polyline points="{pl(pts)}" fill="none" stroke="{t["main"]}" stroke-width="0.7" stroke-dasharray="2 1.6"/>'
    n = 9; vx = 15
    for i in range(n):
        x = x0 + (x1-x0)*i/(n-1); yy = y(x); op = 0.35 + 0.65*i/(n-1)
        if i in (1, 4, 7):
            vy = vx*dy(x)
            b += arrow(x, yy, x+vx, yy+vy, t['deep'], 0.75)
            if i == 1:
                b += arrow(x, yy, x+vx, yy, t['main'], 0.55, 2.4, 0.8) + arrow(x, yy, x, yy+vy, t['main'], 0.55, 2.4, 0.8)
                b += f'<line x1="{x+vx}" y1="{yy}" x2="{x+vx}" y2="{yy+vy}" stroke="{t["main"]}" stroke-width="0.3" stroke-dasharray="1 1"/>'
        b += f'<circle cx="{x:.2f}" cy="{yy:.2f}" r="3.1" fill="{t["main"]}" opacity="{op:.2f}"/>'
    xa = (x0+x1)/2; b += arrow(xa, y(xa)+4, xa, y(xa)+22, '#E0533D', 0.75)
    b += f'<rect x="0" y="{G}" width="{W}" height="{H-G}" fill="{t["main"]}"/>'
    return svg(b)

# E. 전기 쌍극자의 전기력선 (경계 위는 색 선, 아래 색 면에는 흰 선)
def dipole(t):
    q = [(+1, 62, 246), (-1, 148, 246)]; B = BAND
    def E(x, y):
        ex = ey = 0
        for s, cx, cy in q:
            dx, dy = x-cx, y-cy; r3 = (dx*dx+dy*dy)**1.5 + 1e-9
            ex += s*dx/r3; ey += s*dy/r3
        return ex, ey
    lines = []
    for k in range(22):
        a = 2*math.pi*(k+0.5)/22
        x, y = q[0][1] + 3*math.cos(a), q[0][2] + 3*math.sin(a); pts = [(x, y)]
        for _ in range(4000):
            ex, ey = E(x, y); m = math.hypot(ex, ey)
            x += 0.6*ex/m; y += 0.6*ey/m; pts.append((x, y))
            if math.hypot(x-q[1][1], y-q[1][2]) < 3 or not (-60 < x < W+60 and -120 < y < H+120): break
        lines.append(pts)
    defs = (f'<clipPath id="lo"><rect x="0" y="{B}" width="{W}" height="{H-B}"/></clipPath><clipPath id="hi"><rect x="0" y="98" width="{W}" height="{B-98}"/></clipPath>'
            f'<linearGradient id="fd" x1="0" y1="0" x2="0" y2="{H}" gradientUnits="userSpaceOnUse"><stop offset="{252/H:.3f}" stop-color="white"/><stop offset="{266/H:.3f}" stop-color="black"/></linearGradient>'
            f'<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="url(#fd)"/></mask>')
    b = f'<rect width="{W}" height="{H}" fill="white"/><g clip-path="url(#hi)">'
    b += ''.join(f'<polyline points="{pl(p)}" fill="none" stroke="{t["main"]}" stroke-width="0.45" opacity="0.55"/>' for p in lines)
    b += f'</g><rect x="0" y="{B}" width="{W}" height="{H-B}" fill="{t["main"]}"/><g clip-path="url(#lo)"><g mask="url(#fade)">'
    b += ''.join(f'<polyline points="{pl(p)}" fill="none" stroke="white" stroke-width="0.45" opacity="0.75"/>' for p in lines)
    b += '</g>'
    for s, cx, cy in q:
        b += f'<circle cx="{cx}" cy="{cy}" r="5" fill="white"/>'
        b += f'<line x1="{cx-2.4}" y1="{cy}" x2="{cx+2.4}" y2="{cy}" stroke="{t["deep"]}" stroke-width="0.9"/>'
        if s > 0: b += f'<line x1="{cx}" y1="{cy-2.4}" x2="{cx}" y2="{cy+2.4}" stroke="{t["deep"]}" stroke-width="0.9"/>'
    b = b.replace('opacity="0.75"/>', 'opacity="0.75"/>', 1)
    return svg(b + '</g>', defs)

# F. 이중 슬릿: 아래 색 면에 평면파, 위 흰 면에 두 슬릿에서 퍼지는 원형 파면
def slit(t):
    B = BAND; s1, s2 = 88, 122; lam = 7.5
    defs = f'<clipPath id="hi"><rect x="0" y="104" width="{W}" height="{B-104}"/></clipPath>'
    b = f'<rect width="{W}" height="{H}" fill="white"/><g clip-path="url(#hi)">'
    for sx in (s1, s2):
        for k in range(1, 34):
            r = k*lam; op = max(0.08, 0.75 - r/260)
            b += f'<circle cx="{sx}" cy="{B}" r="{r:.1f}" fill="none" stroke="{t["main"]}" stroke-width="0.5" opacity="{op:.2f}"/>'
    b += '</g>'
    b += f'<rect x="0" y="{B}" width="{W}" height="{H-B}" fill="{t["main"]}"/>'
    for k in range(1, 8):
        yy = B + k*lam
        b += f'<line x1="0" y1="{yy}" x2="{W}" y2="{yy}" stroke="white" stroke-width="0.5" opacity="{0.75 - k*0.06:.2f}"/>'
    # 슬릿 벽
    for x_a, x_b in ((0, s1-2.2), (s1+2.2, s2-2.2), (s2+2.2, W)):
        b += f'<rect x="{x_a}" y="{B-1.3}" width="{x_b-x_a}" height="2.6" fill="{t["deep"]}"/>'
    # 스크린의 간섭 무늬 (위쪽 오른편 세로 띠)
    sx0, L = W-9, None
    for i in range(160):
        yy = 106 + i*0.8
        theta = math.atan2(B-yy, 1)  # 장식용
        d = (s2-s1); Lp = B - 40
        ph = math.pi*d*((yy-150)/math.hypot(yy-150, Lp))/lam*0.9
        I = math.cos(ph)**2
        b += f'<rect x="{sx0}" y="{yy:.2f}" width="5" height="0.95" fill="{t["main"]}" opacity="{0.1+0.9*I:.2f}"/>'
    return svg(b, defs)


# K. 팽이(자이로스코프)의 세차 운동: 기울어진 팽이, 각운동량 L, 세차 원, 중력
def gyro(t):
    a = t.get('acc', t['main'])
    px, py = 105, 214; th = math.radians(24); Ltop = 92
    ux, uy = math.sin(th), -math.cos(th)          # 팽이 축 방향(위쪽)
    def P(d): return (px + ux*d, py + uy*d)
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    b += f'<line x1="40" y1="{py}" x2="170" y2="{py}" stroke="{t["deep"]}" stroke-width="0.5" opacity="0.5"/>'
    # 세차 원(축 끝이 그리는 원)
    cx, cy = px, py + uy*Ltop*1.0
    r = Ltop*math.sin(th)
    b += f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="{r:.2f}" ry="{r*0.22:.2f}" fill="none" stroke="{a}" stroke-width="0.6" stroke-dasharray="2 1.6"/>'
    b += arrow(cx - 6, cy + r*0.22 - 0.1, cx - 14, cy + r*0.215 - 0.6, a, 0.6, 2.6)
    # 팽이 몸통(축을 따라 돌려 그림)
    g = f'<g transform="rotate({math.degrees(th):.2f} {px} {py})">'
    g += f'<polygon points="{pl([(px, py), (px-30, py-48), (px+30, py-48)])}" fill="{t["main"]}"/>'
    g += f'<ellipse cx="{px}" cy="{py-48}" rx="30" ry="8" fill="{a}"/>'
    g += f'<ellipse cx="{px}" cy="{py-50.5}" rx="26" ry="6" fill="{t["soft"]}" opacity="0.35"/>'
    g += f'<rect x="{px-1.6}" y="{py-Ltop+4}" width="3.2" height="{Ltop-52}" rx="1.2" fill="{t["deep"]}"/>'
    # 도는 방향
    g += f'<path d="M {px-20},{py-34} A 22 6 0 0 0 {px+20},{py-34}" fill="none" stroke="white" stroke-width="0.7" opacity="0.9"/>'
    g += f'<polygon points="{pl([(px+20.5,py-34.6),(px+16.8,py-36.4),(px+17.6,py-32.6)])}" fill="white" opacity="0.9"/>'
    g += '</g>'
    b += g
    # 각운동량 L
    x1, y1 = P(Ltop + 2); x2, y2 = P(Ltop + 30)
    b += arrow(x1, y1, x2, y2, t['deep'], 1.0, 3.6)
    # 중력 mg
    gx, gy = P(34)
    b += arrow(gx, gy, gx, gy + 30, '#E0533D', 0.9, 3.2)
    b += f'<circle cx="{gx:.2f}" cy="{gy:.2f}" r="1.2" fill="#E0533D"/>'
    # 받침점
    b += f'<circle cx="{px}" cy="{py}" r="1.3" fill="{t["deep"]}"/>'
    return svg(b), dict(L=(x2 + 3, y2 - 2), mg=(gx + 3, gy + 26), w=(cx + r + 3, cy + 1))

# L. 전자기파: 서로 수직인 전기장 E와 자기장 B가 함께 나아간다(비스듬한 투시)
def emwave(t):
    a = t.get('acc', t['main'])
    ox, oy = 26, 182; L = 160
    dx, dy = math.cos(math.radians(-14)), math.sin(math.radians(-14))
    bx, by = -0.42, 0.40                 # 자기장 방향(앞쪽으로 비스듬히)
    A = 34; lam = 64
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    def ax(s): return (ox + dx*s, oy + dy*s)
    Es, Bs = [], []
    for i in range(0, 321):
        s_ = L*i/320; x, y = ax(s_); v = math.sin(2*math.pi*s_/lam)
        Es.append((x, y - A*v)); Bs.append((x + bx*A*0.8*v, y + by*A*0.8*v))
    for i in range(0, 321, 8):
        s_ = L*i/320; x, y = ax(s_)
        b += f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{Es[i][0]:.2f}" y2="{Es[i][1]:.2f}" stroke="{a}" stroke-width="0.35" opacity="0.55"/>'
        b += f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{Bs[i][0]:.2f}" y2="{Bs[i][1]:.2f}" stroke="{t["main"]}" stroke-width="0.35" opacity="0.45"/>'
    b += f'<polyline points="{pl(Bs)}" fill="none" stroke="{t["main"]}" stroke-width="0.9"/>'
    b += f'<polyline points="{pl(Es)}" fill="none" stroke="{a}" stroke-width="1.1"/>'
    x1, y1 = ax(-6); x2, y2 = ax(L + 12)
    b += arrow(x1, y1, x2, y2, t['deep'], 0.7, 3.4)
    # 파장 표시
    s0 = lam*0.25; s1 = s0 + lam
    p0 = ax(s0); p1 = ax(s1)
    yb = -A - 6
    b += f'<line x1="{p0[0]:.2f}" y1="{p0[1]+yb:.2f}" x2="{p1[0]:.2f}" y2="{p1[1]+yb:.2f}" stroke="{t["deep"]}" stroke-width="0.4"/>'
    for q in (p0, p1):
        b += f'<line x1="{q[0]:.2f}" y1="{q[1]+yb-1.6:.2f}" x2="{q[0]:.2f}" y2="{q[1]+yb+1.6:.2f}" stroke="{t["deep"]}" stroke-width="0.4"/>'
    e = Es[40]; bb = Bs[120]
    return svg(b), dict(E=(e[0] - 1, e[1] - 6), B=(bb[0] - 9, bb[1] + 2), c=(x2 - 2, y2 - 6), lam=((p0[0]+p1[0])/2 - 2, (p0[1]+p1[1])/2 + yb - 6))

# M. 무한 퍼텐셜 우물: 갇힌 입자의 에너지 준위와 파동 함수
def well(t):
    a = t.get('acc', t['main'])
    x0, x1, yb = 58, 152, 222
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    b += f'<rect x="{x0-7}" y="104" width="7" height="{yb-104+2}" fill="{t["main"]}"/>'
    b += f'<rect x="{x1}" y="104" width="7" height="{yb-104+2}" fill="{t["main"]}"/>'
    b += f'<rect x="{x0-7}" y="{yb}" width="{x1-x0+14}" height="2.2" fill="{t["main"]}"/>'
    levels = {}
    for n in (1, 2, 3):
        En = yb - 11.5*n*n
        levels[n] = En
        b += f'<line x1="{x0}" y1="{En:.2f}" x2="{x1}" y2="{En:.2f}" stroke="{t["deep"]}" stroke-width="0.35" stroke-dasharray="1.4 1.2" opacity="0.7"/>'
        amp = 9.5
        pts = [(x0 + (x1-x0)*i/200, En - amp*math.sin(n*math.pi*i/200)) for i in range(201)]
        prob = [(x0 + (x1-x0)*i/200, En - amp*0.9*math.sin(n*math.pi*i/200)**2) for i in range(201)]
        b += f'<polygon points="{pl([(x0, En)] + prob + [(x1, En)])}" fill="{a}" opacity="0.16"/>'
        b += f'<polyline points="{pl(pts)}" fill="none" stroke="{a if n != 2 else t["main"]}" stroke-width="1.0"/>'
    b += arrow(x0 - 16, yb, x0 - 16, 108, t['deep'], 0.6, 3)
    return svg(b), dict(levels=levels, x1=x1, E=(x0 - 21, 112))


# ── 고급 물리학 후보 2차(2026-12-15) ──
# N. 휘어진 시공간: 질량 주위로 움푹 꺼진 격자와 그 둘레를 도는 행성(일반 상대성 이론)
def spacetime(t):
    a = t.get('acc', t['main'])
    cx, cy = 105, 168
    def P(x, y):
        r = math.hypot(x, y)
        dip = 62 / math.sqrt(1 + (r / 0.2) ** 2)
        k = 1 + 0.25 * y                       # 앞(아래쪽)일수록 넓게
        return (cx + 70 * x * k, cy + 30 * y + dip - 16)
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    n = 16
    for i in range(n + 1):
        u = -1 + 2 * i / n
        pts1 = [P(u, -1 + 2 * j / 80) for j in range(81)]
        pts2 = [P(-1 + 2 * j / 80, u) for j in range(81)]
        op = 0.35 + 0.4 * (i % 4 == 0)
        b += f'<polyline points="{pl(pts1)}" fill="none" stroke="{a}" stroke-width="0.35" opacity="{op:.2f}"/>'
        b += f'<polyline points="{pl(pts2)}" fill="none" stroke="{a}" stroke-width="0.35" opacity="{op:.2f}"/>'
    # 가운데 별(질량)
    sx, sy = P(0, 0)
    b += f'<circle cx="{sx:.2f}" cy="{sy - 9:.2f}" r="9" fill="{t["main"]}"/>'
    b += f'<circle cx="{sx - 3:.2f}" cy="{sy - 12:.2f}" r="2.6" fill="white" opacity="0.35"/>'
    # 궤도(점선 타원)와 행성
    orb = [(sx + 40 * math.cos(q), sy - 9 + 11 * math.sin(q)) for q in [2 * math.pi * k / 120 for k in range(121)]]
    b += f'<polyline points="{pl(orb)}" fill="none" stroke="{t["deep"]}" stroke-width="0.5" stroke-dasharray="1.6 1.4"/>'
    q = math.radians(35); px, py = sx + 40 * math.cos(q), sy - 9 + 11 * math.sin(q)
    b += f'<circle cx="{px:.2f}" cy="{py:.2f}" r="3.4" fill="{a}"/>'
    b += arrow(px + 3, py + 1.6, px + 14, py - 3.5, t['deep'], 0.7, 2.8)
    # 휘어 지나가는 빛
    ray = [(30 + 150 * k / 100, 112 + 0.0 * k) for k in range(101)]
    ray = [(x, 112 + 10 * math.exp(-((x - sx) / 26) ** 2)) for x, _ in ray]
    b += f'<polyline points="{pl(ray)}" fill="none" stroke="{t["deep"]}" stroke-width="0.6"/>'
    b += arrow(ray[-2][0], ray[-2][1], 186, 112.2, t['deep'], 0.6, 3)
    return svg(b), dict(M=(sx - 3, sy - 26 + SHIFT), ray=(34, 104 + SHIFT))

# O. 자기장 속 나선 운동: 균일한 자기장을 따라 나선을 그리며 나아가는 대전 입자(로런츠 힘)
def helix(t):
    a = t.get('acc', t['main'])
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    ang = math.radians(-18); dx, dy = math.cos(ang), math.sin(ang)
    nx, ny = -dy, dx                           # 화면에서 축에 수직
    ox, oy = 28, 190
    for off in (-34, -17, 0, 17, 34):          # 자기장선
        x1, y1 = ox + nx * off - dx * 6, oy + ny * off - dy * 6
        x2, y2 = x1 + dx * 168, y1 + dy * 168
        b += f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2 - dx*4:.2f}" y2="{y2 - dy*4:.2f}" stroke="{t["main"]}" stroke-width="0.35" opacity="0.45"/>'
        b += arrow(x2 - dx * 10, y2 - dy * 10, x2, y2, t['main'], 0.35, 2.2, 0.6)
    R, pitch, turns = 18, 30, 5.0
    pts = []
    for k in range(0, 701):
        th = 2 * math.pi * turns * k / 700
        s_ = pitch * th / (2 * math.pi)
        c, sn = math.cos(th), math.sin(th)
        pts.append((ox + dx * s_ + nx * R * c + 0.0, oy + dy * s_ + ny * R * c - 0.55 * R * sn, sn))
    # 뒤쪽(sn>0)은 옅게, 앞쪽은 진하게
    seg = []; cur = None
    for x, y, sn in pts:
        front = sn <= 0
        if cur is None or front != cur:
            if seg: b += f'<polyline points="{pl(seg)}" fill="none" stroke="{a}" stroke-width="{1.1 if cur else 0.6}" opacity="{1 if cur else 0.35}"/>'
            seg = seg[-1:] if seg else []
            cur = front
        seg.append((x, y))
    if seg: b += f'<polyline points="{pl(seg)}" fill="none" stroke="{a}" stroke-width="{1.1 if cur else 0.6}" opacity="{1 if cur else 0.35}"/>'
    ex, ey, _ = pts[-1]
    b += f'<circle cx="{ex:.2f}" cy="{ey:.2f}" r="2.6" fill="{t["deep"]}"/>'
    px_, py_, _ = pts[-8]
    b += arrow(ex, ey, ex + (ex - px_) * 2.2, ey + (ey - py_) * 2.2, '#E0533D', 0.8, 3)
    return svg(b), dict(B=(ox + dx * 168 + 2, oy + dy * 168 - 4 + SHIFT), q=(ex - 7, ey - 7 + SHIFT), v=(ex + (ex - px_) * 2.2 + 2, ey + (ey - py_) * 2.2 - 3 + SHIFT))

# P. 수소 원자의 전자 구름: 2p 상태의 확률 분포를 점으로(현대 원자 모형)
def cloud(t):
    import random
    a = t.get('acc', t['main'])
    rnd = random.Random(7)
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    cx, cy = 105, 160
    dots = []
    while len(dots) < 4200:
        x, y = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
        r = math.hypot(x, y) * 9.0
        if r == 0: continue
        cosv = y * 9.0 / r
        w = (r ** 2) * math.exp(-r) * cosv ** 2          # |ψ_210|²에 비례(단면)
        if rnd.random() < w / 0.54: dots.append((cx + x * 62, cy + y * 62))
    for x, y in dots:
        b += f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.36" fill="{a}" opacity="0.75"/>'
    # 1s 구름 옅게(가운데)
    k = 0
    while k < 500:
        x, y = rnd.gauss(0, 0.07), rnd.gauss(0, 0.07)
        b += f'<circle cx="{cx + x*62:.2f}" cy="{cy + y*62:.2f}" r="0.35" fill="{t["main"]}" opacity="0.35"/>'; k += 1
    b += f'<circle cx="{cx}" cy="{cy}" r="1.6" fill="#E0533D"/>'
    # z축
    b += f'<line x1="{cx}" y1="{cy - 70}" x2="{cx}" y2="{cy + 66}" stroke="{t["deep"]}" stroke-width="0.35" stroke-dasharray="1.4 1.2" opacity="0.6"/>'
    return svg(b), dict(z=(cx + 2, cy - 72 + SHIFT))

# Q. 맥스웰 방정식 네 줄(글자 표지): 그림 없이 식만 크게. 무늬는 옅은 가는 선 몇 줄
def maxwell(t):
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    for k in range(9):
        y = 118 + k * 11
        pts = [(18 + 174 * i / 200, y + 2.2 * math.sin(2 * math.pi * i / 200 * 3 + k * 0.6)) for i in range(201)]
        b += f'<polyline points="{pl(pts)}" fill="none" stroke="{t.get("acc", t["main"])}" stroke-width="0.3" opacity="{0.12 + 0.03*k:.2f}"/>'
    return svg(b), {}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, f in (('D', projectile), ('E', dipole), ('F', slit)):
        for tk, t in THEMES.items():
            if tk in ADV: continue
            CUR.update(t); open(os.path.join(OUT, f'{name}-{tk}.svg'), 'w').write(f(t))
    print('ok')

# ── 물리학 후보 G·H·I ──
def band(t): return f'<rect x="0" y="{BAND}" width="{W}" height="{H-BAND}" fill="{t["main"]}"/>'

# G. 볼록 렌즈와 세 광선
def lens(t):
    ax = 172; L = 105; f = 34; a = 64; ho = 26
    b_ = a*f/(a-f); hi = -ho*b_/a
    ox, ix = L-a, L+b_
    tip_o = (ox, ax-ho); tip_i = (ix, ax-hi)
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    b += f'<line x1="0" y1="{ax}" x2="{W}" y2="{ax}" stroke="{t["main"]}" stroke-width="0.35" opacity="0.6"/>'
    b += f'<ellipse cx="{L}" cy="{ax}" rx="5" ry="52" fill="{t["soft"]}" stroke="{t["main"]}" stroke-width="0.6"/>'
    for fx in (L-f, L+f): b += f'<circle cx="{fx}" cy="{ax}" r="1.3" fill="{t["deep"]}"/>'
    rays = [[tip_o, (L, tip_o[1]), tip_i], [tip_o, tip_i], [tip_o, (L, tip_i[1]), tip_i]]
    for r in rays:
        b += f'<polyline points="{pl(r)}" fill="none" stroke="{t["main"]}" stroke-width="0.6"/>'
        # 이어서 조금 더 연장
        (x1, y1), (x2, y2) = r[-2], r[-1]; k = 18/(x2-x1)
        b += f'<line x1="{x2}" y1="{y2}" x2="{x2+18}" y2="{y2+(y2-y1)*k:.2f}" stroke="{t["main"]}" stroke-width="0.6" opacity="0.4"/>'
    b += arrow(ox, ax, *tip_o, t['deep'], 1.2, 4)
    b += arrow(ix, ax, *tip_i, t['main'], 1.2, 4, 0.7)
    return svg(b + band(t)), dict(F=(L-f, ax), F2=(L+f, ax))

# H. 수소 원자의 에너지 준위와 선 스펙트럼
def levels(t):
    yE = lambda n: 112 + (13.6/n**2)/13.6*110 if n else 112
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    for n in list(range(1, 8)) + [0]:
        y = yE(n); dash = ' stroke-dasharray="2 1.5"' if n == 0 else ''
        b += f'<line x1="22" y1="{y:.2f}" x2="168" y2="{y:.2f}" stroke="{t["deep"]}" stroke-width="{0.7 if n in (1,2) else 0.45}" opacity="{1 if n in (0,1,2,3) else 0.6}"{dash}/>'
    for i, n in enumerate(range(2, 6)): b += arrow(36 + i*9, yE(n), 36 + i*9, yE(1), t['deep'], 0.7, 3)
    for i, n in enumerate(range(3, 7)): b += arrow(96 + i*10, yE(n), 96 + i*10, yE(2), t['main'], 0.7, 3)
    b += band(t)
    for lam in (656.3, 486.1, 434.0, 410.2):
        x = 22 + (lam-380)/(700-380)*146
        b += f'<rect x="{x-0.5:.2f}" y="{BAND+6}" width="1" height="20" fill="white"/>'
    b += f'<line x1="22" y1="{BAND+28}" x2="168" y2="{BAND+28}" stroke="white" stroke-width="0.3" opacity="0.6"/>'
    return svg(b), {n: yE(n) for n in (1, 2, 3, 0)}

# I. 뉴턴의 요람 (운동량·에너지 보존)
def cradle(t):
    top = 130; Lr = 72; r = 7.6; n = 5; x0 = 105 - (n-1)*r
    b = f'<rect width="{W}" height="{H}" fill="white"/>'
    b += f'<rect x="{x0-22}" y="{top-3}" width="{(n-1)*2*r+44}" height="3" rx="1.5" fill="{t["deep"]}"/>'
    th = math.radians(38)
    for i in range(n):
        px = x0 + 2*r*i
        if i == 0:
            bx, by = px - Lr*math.sin(th), top + Lr*math.cos(th)
            # 지나온 자리(잔상)
            for k, a_ in enumerate((0.12, 0.22)):
                ang = th*(k+1)/3
                gx, gy = px - Lr*math.sin(ang), top + Lr*math.cos(ang)
                b += f'<circle cx="{gx:.2f}" cy="{gy:.2f}" r="{r}" fill="{t["main"]}" opacity="{a_}"/>'
            # 호
            pts = [(px - (Lr+r+5)*math.sin(th*j/40), top + (Lr+r+5)*math.cos(th*j/40)) for j in range(41)]
            b += f'<polyline points="{pl(pts)}" fill="none" stroke="{t["main"]}" stroke-width="0.5" stroke-dasharray="1.6 1.4"/>'
        else:
            bx, by = px, top + Lr
        b += f'<line x1="{px}" y1="{top}" x2="{bx:.2f}" y2="{by:.2f}" stroke="{t["deep"]}" stroke-width="0.4"/>'
        b += f'<circle cx="{bx:.2f}" cy="{by:.2f}" r="{r}" fill="{t["main"] if i else t["deep"]}"/>'
        b += f'<circle cx="{bx-2.4:.2f}" cy="{by-2.6:.2f}" r="{r*0.28:.2f}" fill="white" opacity="0.45"/>'
    xe = x0 + 2*r*(n-1)
    b += arrow(xe + r + 4, top + Lr, xe + r + 22, top + Lr, t['deep'], 0.8, 3.4)
    b += f'<line x1="{x0-30}" y1="{top+Lr+r+0.3}" x2="{xe+30}" y2="{top+Lr+r+0.3}" stroke="{t["main"]}" stroke-width="0.3" opacity="0.5"/>'
    return svg(b + band(t)), dict(v=(xe + r + 13, top + Lr - 6))

# J. 슈뢰딩거의 고양이: 상자 속 고양이, 왼쪽 반은 채움(살아 있음) 오른쪽 반은 점선(죽음) — 두 상태의 중첩
def cat(t):
    cx = 105
    head = f'<circle cx="{cx}" cy="170" r="13"/>'
    ears = f'<polygon points="94,162 91.5,148.5 102.5,158"/><polygon points="116,162 118.5,148.5 107.5,158"/>'
    body = f'<path d="M 97,181 C 86,188 81,205 83,226 L 127,226 C 129,205 124,188 113,181 Z"/>'
    tail = '<path d="M 125,202 C 141,204 147,190 139,180" fill="none" stroke-width="3.2" stroke-linecap="round"/>'
    shape = head + ears + body
    defs = (f'<clipPath id="L"><rect x="0" y="0" width="{cx}" height="{H}"/></clipPath>'
            f'<clipPath id="R"><rect x="{cx}" y="0" width="{W-cx}" height="{H}"/></clipPath>')
    g = f'<g transform="translate({cx},{BAND}) scale(1.38) translate({-cx},{-BAND})">'
    # 상자 뒤쪽 테두리
    g += f'<polyline points="60,196 72,186 162,186 150,196" fill="{t["soft"]}" stroke="{t["deep"]}" stroke-width="0.5"/>'
    # 고양이: 왼쪽 채움, 오른쪽 점선
    g += f'<g clip-path="url(#L)" fill="{t["deep"]}" stroke="{t["deep"]}">{shape}{tail}</g>'
    # 오른쪽: 굵은 점선 테두리를 그린 뒤 흰색으로 속을 덮으면 바깥 윤곽만 남는다
    tailp = '<path d="M 125,202 C 141,204 147,190 139,180" fill="none"/>'
    g += f'<g clip-path="url(#R)" fill="none" stroke="{t["main"]}" stroke-width="1.5" stroke-dasharray="1.8 1.3">{shape}{tailp}</g>'
    g += f'<g clip-path="url(#R)" fill="white" stroke="none">{shape}</g>'
    # 눈: 왼쪽 뜬 눈, 오른쪽 ×
    # 살아 있는 쪽: 눈동자와 반짝임, 웃는 입꼬리, 수염, 흔드는 앞발
    g += f'<ellipse cx="99.6" cy="168.6" rx="2.3" ry="2.9" fill="white"/>'
    g += f'<ellipse cx="100.1" cy="168.9" rx="1.0" ry="2.3" fill="{t["deep"]}"/>'
    g += f'<circle cx="99.2" cy="167.4" r="0.55" fill="white"/>'
    g += f'<path d="M 104.9,173.4 L 103.3,172.4 L 104.9,172.2 Z" fill="#F2A497"/>'
    g += f'<path d="M 104.9,174.0 Q 104.6,176.4 102.6,176.3 Q 101.3,176.1 100.9,174.9" fill="none" stroke="white" stroke-width="0.55" stroke-linecap="round"/>'
    g += f'<path d="M 98.5,173.6 L 92.5,172.0 M 98.5,174.8 L 92.8,175.4" stroke="white" stroke-width="0.35" stroke-linecap="round" opacity="0.9"/>'
    # 상자 테두리 위로 흔드는 앞발과 움직임 표시
    g += f'<ellipse cx="84.5" cy="180.5" rx="3.4" ry="2.6" transform="rotate(-55 84.5 180.5)" fill="{t["deep"]}"/>'
    g += f'<path d="M 92,196 Q 87.5,190 85.5,182.5" fill="none" stroke="{t["deep"]}" stroke-width="3.6" stroke-linecap="round"/>'
    g += f'<path d="M 79.5,176 Q 77.8,179.5 78.8,183 M 76.8,174.5 Q 74.3,179.5 75.9,184.5" fill="none" stroke="{t["main"]}" stroke-width="0.5" stroke-linecap="round" opacity="0.8"/>'
    # 죽은 쪽: 일자 입
    g += f'<path d="M 105.2,175.0 L 108.6,175.0" stroke="{t["main"]}" stroke-width="0.6" stroke-dasharray="1 0.8"/>'
    g += f'<path d="M 108.3,167.3 L 111.7,170.7 M 111.7,167.3 L 108.3,170.7" stroke="{t["main"]}" stroke-width="0.8"/>'
    g += f'<line x1="{cx}" y1="146" x2="{cx}" y2="196" stroke="{t["main"]}" stroke-width="0.3" opacity="0.6"/>'
    # 상자 앞면, 옆면, 열린 덮개
    g += f'<polygon points="150,196 162,186 162,218 150,228" fill="{t["soft"]}" stroke="{t["deep"]}" stroke-width="0.5"/>'
    g += f'<rect x="60" y="196" width="90" height="32" fill="white" stroke="{t["deep"]}" stroke-width="0.6"/>'
    g += f'<polygon points="60,196 72,186 58,172 46,182" fill="white" stroke="{t["deep"]}" stroke-width="0.5"/>'
    g += f'<polygon points="150,196 162,186 177,180 165,190" fill="white" stroke="{t["deep"]}" stroke-width="0.5"/>'
    # 앞면의 방사능 표시(작게)
    g += f'<circle cx="138" cy="212" r="5" fill="none" stroke="{t["main"]}" stroke-width="0.5"/><circle cx="138" cy="212" r="0.9" fill="{t["main"]}"/>'
    for k in range(3):
        a = math.radians(90 + 120*k)
        p0 = (138 + 1.6*math.cos(a-0.5), 212 - 1.6*math.sin(a-0.5)); p1 = (138 + 4.2*math.cos(a-0.5), 212 - 4.2*math.sin(a-0.5))
        p2 = (138 + 4.2*math.cos(a+0.5), 212 - 4.2*math.sin(a+0.5)); p3 = (138 + 1.6*math.cos(a+0.5), 212 - 1.6*math.sin(a+0.5))
        g += f'<polygon points="{pl([p0,p1,p2,p3])}" fill="{t["main"]}"/>'
    g += '</g>'
    return svg(f'<rect width="{W}" height="{H}" fill="white"/>' + g + band(t), defs), {}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, f in (('D', projectile), ('E', dipole), ('F', slit)):
        for tk, t in THEMES.items():
            if tk in ADV: continue
            CUR.update(t); open(os.path.join(OUT, f'{name}-{tk}.svg'), 'w').write(f(t))
    for name, f in (('G', lens), ('H', levels), ('I', cradle), ('J', cat)):
        for tk, t in THEMES.items():
            if tk in ADV: continue
            CUR.update(t); open(os.path.join(OUT, f'{name}-{tk}.svg'), 'w').write(f(t)[0])
    for name, f in (('K', gyro), ('L', emwave), ('M', well), ('N', spacetime), ('O', helix), ('P', cloud), ('Q', maxwell)):
        for tk in ADV:
            t = THEMES[tk]; CUR.update(t); sv, marks = f(t)
            open(os.path.join(OUT, f'{name}-{tk}.svg'), 'w').write(sv)
            print(name, tk, {k: (v if not isinstance(v, tuple) else tuple(round(c + (SHIFT if j else 0), 1) for j, c in enumerate(v))) for k, v in marks.items()})
    print('ok')
