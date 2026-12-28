# 공통 테마 조각(src/theme.html)을 직접 고치는 화면들에 넣거나 새것으로 바꿉니다.  python3 src/theme.py
# .src로 만드는 시뮬레이션은 build.py가 넣으므로 여기서는 건너뜁니다(다시 만들면 됨).
import os, re, glob
here = os.path.dirname(os.path.abspath(__file__)); site = os.path.join(here, '..', 'site')
block = open(os.path.join(here, 'theme.html')).read().strip()
srcs = {os.path.basename(p)[:-4] for p in glob.glob(os.path.join(here, '*.src'))}
pages = [p for p in glob.glob(os.path.join(site, 'sim', '*', 'index.html')) if os.path.basename(os.path.dirname(p)) not in srcs]
pages += glob.glob(os.path.join(site, 'tools', '*', 'index.html')) + [os.path.join(site, 'practice', f) for f in ('index.html', 'exam.html', 'map.html')] + [os.path.join(site, 'admission', 'index.html'), os.path.join(site, 'ipkyul', 'index.html'), os.path.join(site, 'medical', 'index.html')]
dark = open(os.path.join(here, 'dark.html')).read()
dark_head = re.search(r'<!--JET-DARK-HEAD.*?<!--/JET-DARK-HEAD-->', dark, re.S).group(0)
dark_body = re.search(r'<!--JET-DARK .*?<!--/JET-DARK-->', dark, re.S).group(0)
def put_dark(s):
    s = re.sub(r'\n?<!--JET-DARK-HEAD.*?<!--/JET-DARK-HEAD-->', '', s, flags=re.S)
    s = re.sub(r'\n?<!--JET-DARK .*?<!--/JET-DARK-->', '', s, flags=re.S)
    s = s.replace('</head>', dark_head + '\n</head>', 1)
    return s.replace('</body>', dark_body + '\n</body>', 1)
home = os.path.join(site, 'index.html'); hs = put_dark(open(home).read()); open(home, 'w').write(hs)   # 먼저 읽고 나서 씀
for p in pages:
    s = open(p).read()
    s = re.sub(r'\n?<!--JET-THEME.*?<!--/JET-THEME-->', '', s, flags=re.S)
    s = s.replace('</body>', block + '\n</body>', 1)
    s = put_dark(s)
    open(p, 'w').write(s)
print(len(pages), 'pages + 첫 화면')
