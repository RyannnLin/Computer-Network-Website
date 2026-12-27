"""Build a single HTML reader. Add --slides only for a private handout."""
import argparse
import base64
import json
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('dest', type=Path, help='Output directory')
parser.add_argument('--slides', action='store_true', help='Also create a private ZIP with local PDFs')
args = parser.parse_args()
args.dest.mkdir(exist_ok=True, parents=True)


def read(name):
    return (root / name).read_text(encoding='utf-8')


def data(name):
    path = root / 'assets' / name
    mime = 'image/svg+xml' if name.endswith('.svg') else 'image/webp'
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


html = read('index.html')
css = read('style.css').replace('assets/stack.svg', data('stack.svg'))
html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>')
for script in ['course.js', 'exercises.js', 'app.js']:
    html = html.replace(f'<script defer src="{script}"></script>\n', '')
scripts = '\n'.join(read(file) for file in ['course.js', 'exercises.js', 'app.js'])
scripts = scripts.replace('assets/${i}.webp', '${embedded[i]}')
images = [None] + [data(f'{i}.webp') for i in range(1, 6)]
html = html.replace('</body>', f'<script>const embedded={json.dumps(images)};\n{scripts}\n</script></body>')
html = html.replace('assets/mark.svg', data('mark.svg')).replace('<html ', '<html data-offline ')
(args.dest / 'CS5222.html').write_text(html, encoding='utf-8')
if args.slides:
    paths = [root / 'slides' / f'{n}.pdf' for n in (1, 2, 3, 4, 5, 7, 8, 9, 10)]
    for path in paths:
        if not path.is_file():
            parser.error(f'Cannot include missing lecture {path}')
    with zipfile.ZipFile(args.dest / 'CS5222-offline.zip', 'w', zipfile.ZIP_DEFLATED) as bundle:
        bundle.writestr('index.html', html.replace('<html ', '<html data-slides '))
        for path in paths:
            bundle.write(path, 'slides/' + path.name)
