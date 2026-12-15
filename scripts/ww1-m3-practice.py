"""Build an offline practice copy from the repository root, without a backend."""
import base64
import json
from pathlib import Path


def uri(path):
    kind = {'.svg':'image/svg+xml', '.webp':'image/webp', '.ttf':'font/ttf'}[path.suffix]
    return 'data:' + kind + ';base64,' + base64.b64encode(path.read_bytes()).decode()


art = Path('assets/ww1-m3')
css = Path('assets/ww1-m3.css').read_text()
for p in art.glob('*.svg'):
    css = css.replace('ww1-m3/' + p.name, uri(p))
css = css.replace('url(soldaduaren_fitxa_militarra.png)', 'none')
css = css.replace('MarckScript-Regular.ttf', uri(Path('assets/MarckScript-Regular.ttf')))
assets = {p.stem:uri(p) for p in art.glob('*.webp')}
data = Path('js/ww1-m3-data.mjs').read_text().replace('export ', '')
code = Path('js/ww1-m3.mjs').read_text().split('\n', 1)[1]
code = code.replace("const asset=n=>'assets/ww1-m3/'+n+'.webp'", "const images="+json.dumps(assets,sort_keys=True)+";const asset=n=>images[n]")
code = code.replace('const embedded=parent!==window', 'const embedded=false')
html = Path('urte-erabakigarria.html').read_text()
for name in ['jean','o7']:
    html = html.replace('assets/ww1-m3/'+name+'.webp', assets[name])
html = html.replace('<link rel="stylesheet" href="assets/ww1-m3.css?v=4">','<style>'+css+'</style>')
html = html.replace('<script type="module" src="js/ww1-m3.mjs?v=4"></script>', '<script>'+data+'\n'+code+'</script>')
assert 'assets/' not in html and 'url(ww1-' not in html and 'const embedded=false' in html
out = Path('test-output/ww1-m3/Jeanen-egunkaria-2.html')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(html)

# Offline teacher copy uses the same selector and behavior as the embedded classroom preview.
s=html.replace('Urte erabakigarria · Jean Moreau','Irakaslea · Urte erabakigarria · Jean Moreau')
assert "if(!embedded)init('practice',false)" in s
s=s.replace("if(!embedded)init('practice',false)","init(null,true)")
out.with_name('Moreau-Irakaslea.html').write_text(s)
