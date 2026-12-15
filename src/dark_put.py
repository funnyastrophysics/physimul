# 다크 모드 조각(src/dark.html)을 다른 저장소의 화면(jetphysics.kr 첫 화면·교재·학과정보·교사용, 탐구 주제 탐색기)에 넣거나 새것으로 바꿈
#   python3 src/dark_put.py src/dark.html <화면.html> ...
import re, sys
dark = open(sys.argv[1]).read()
head = re.search(r'<!--JET-DARK-HEAD.*?<!--/JET-DARK-HEAD-->', dark, re.S).group(0)
body = re.search(r'<!--JET-DARK .*?<!--/JET-DARK-->', dark, re.S).group(0)
for p in sys.argv[2:]:
    s = open(p).read()
    s = re.sub(r'\n?<!--JET-DARK-HEAD.*?<!--/JET-DARK-HEAD-->', '', s, flags=re.S)
    s = re.sub(r'\n?<!--JET-DARK .*?<!--/JET-DARK-->', '', s, flags=re.S)
    assert s.count('</head>') == 1 and s.count('</body>') == 1, p
    s = s.replace('</head>', head + '\n</head>', 1).replace('</body>', body + '\n</body>', 1)
    open(p, 'w').write(s); print('넣음', p)
