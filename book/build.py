"""교재 PDF 만들기. python3 book/build.py <원고.typ> [출력 이름] [--png] [--print]
학생용·교사용 두 가지를 book-src/out/에 만든다. 글꼴은 book-src/fonts/."""
import sys, os, typst
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else os.path.splitext(os.path.basename(src))[0]
out = os.path.join(ROOT, 'book-src', 'out'); os.makedirs(out, exist_ok=True)
def run(*a, **k):
    try: typst.compile(*a, **k)
    except typst.TypstError as e:
        print(e.args[1] if len(e.args) > 1 else e); sys.exit(1)

# --print: 인쇄소용(재단 여유 3mm, 쪽수 4의 배수)을 book-src/out/인쇄용/에 만든다
PRINT = '--print' in sys.argv
if PRINT: out = os.path.join(out, '인쇄용'); os.makedirs(out, exist_ok=True)
for mode, label in (('student', '학생용'), ('teacher', '교사용')):
    kw = dict(root=ROOT, font_paths=[os.path.join(ROOT, 'book-src', 'fonts')], sys_inputs={'mode': mode, 'paper': os.environ.get('PAPER', 'a4'), 'print': 'on' if PRINT else 'off'})
    run(src, output=os.path.join(out, f'{name}_{label}' + ('_인쇄용' if PRINT else '') + '.pdf'), **kw)
    if '--png' in sys.argv:
        run(src, output=os.path.join(out, f'{name}_{label}-{{p}}.png'), format='png', ppi=int(os.environ.get('PPI', 80)), **kw)
    print(mode, 'ok')
