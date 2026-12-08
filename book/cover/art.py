"""표지 무늬(SVG)를 만든다. 페이지 전체 크기(210x297mm) 좌표. python3 art.py"""
import math, os
W, H = 210, 297
BAND = 228  # 세 표지 공통: 아래 색 띠가 시작하는 높이(mm)
THEMES = {
    'phys': dict(main='#38A3EC', deep='#0E62AD', soft='#E8F5FE'),
    'mech': dict(main='#1565C0', deep='#0B3F80', soft='#E6EFFA'),
    'emq':  dict(main='#0D2B5E', deep='#071C3F', soft='#E5EAF3'),
}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art')
def svg(body, defs=''):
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

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, f in (('D', projectile), ('E', dipole), ('F', slit)):
        for tk, t in THEMES.items():
            open(os.path.join(OUT, f'{name}-{tk}.svg'), 'w').write(f(t))
    print('ok')
