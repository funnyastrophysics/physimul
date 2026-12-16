import sys, os, re
src_dir = os.path.dirname(os.path.abspath(__file__))
css = open(os.path.join(src_dir, 'common.css')).read()
js = open(os.path.join(src_dir, 'common.js')).read()
theme = open(os.path.join(src_dir, 'theme.html')).read().strip()
dark = open(os.path.join(src_dir, 'dark.html')).read()
dark_head = re.search(r'<!--JET-DARK-HEAD.*?<!--/JET-DARK-HEAD-->', dark, re.S).group(0)
dark_body = re.search(r'<!--JET-DARK .*?<!--/JET-DARK-->', dark, re.S).group(0)
def build(name):
    s = open(os.path.join(src_dir, name + '.src')).read()
    title, rest = s.split('\n', 1)
    body, script = rest.split('---SCRIPT---', 1)
    extra_css = ''
    if '---CSS---' in body:
        body, extra_css = body.split('---CSS---', 1)[0], body.split('---CSS---', 1)[1]
    html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title.strip()}</title>
<style>
{css}{extra_css}
</style>
{dark_head}
</head>
<body>
<div class="wrap">
  <a class="back" id="back" href="../../">← 목록으로</a>
{body.strip()}
  <p class="copy">© 2026 이정태. All Rights Reserved. 수업용 비영리 자료입니다.<br>본 사이트의 콘텐츠와 데이터(시뮬레이션, 문항, 교재, 자료 등)를 AI 에이전트, 크롤러 등 자동화된 수단으로 무단 수집·복제·재배포하는 행위를 금지하며, 위반 시 관련 법령에 따라 처벌받을 수 있습니다.</p>
</div>
<script>
(function(){{
{js}
{script.strip()}
}})();
</script>
<script src="../../practice/panel.js?v=202612161" defer></script>
{theme}
{dark_body}
</body>
</html>
'''
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site', 'sim', name)
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, 'index.html'), 'w').write(html)
    print('built', name)
for n in sys.argv[1:]: build(n)
