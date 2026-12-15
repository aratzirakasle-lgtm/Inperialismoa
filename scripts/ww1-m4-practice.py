"""Generate offline editions without sending any data to the classroom."""
from pathlib import Path
import base64,json,re
def uri(p):
 p=Path(p)
 return 'data:'+('font/ttf' if p.suffix=='.ttf' else 'image/webp')+';base64,'+base64.b64encode(p.read_bytes()).decode()
out=Path('test-output/ww1-m4')
out.mkdir(parents=True,exist_ok=True)
css=Path('assets/ww1-m4.css').read_text()
css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+uri('assets/'+m[1])+')',css)
html=Path('bakearen-antolaketa.html').read_text()
html=re.sub('src="(assets/[^"]+)"',lambda m:'src="'+uri(m[1])+'"',html)
html=html.replace('<link rel="stylesheet" href="assets/ww1-m4.css">','<style>'+css+'</style>')
images={p.stem:uri(p) for p in sorted(Path('assets/ww1-m4').glob('*.webp'))}
for n in ['s7','d8','d13','d16']:
 images['~'+n]=uri('assets/ww1-m3/'+n+'.webp')
code='const images='+json.dumps(images)+';\n'
for part in ['-data','-pages','']:
 code+=re.sub('^import .*$', '',Path('js/ww1-m4'+part+'.mjs').read_text(),flags=re.M).replace('export const','const')+'\n'
code=code.replace("const asset=n=>'assets/ww1-m4/'+n+'.webp'","const asset=n=>images[n]").replace("const old=n=>'assets/ww1-m3/'+n+'.webp'","const old=n=>images['~'+n]").replace('const embedded=window!==parent','const embedded=false')
assert 'assets/' not in code
for user in ('Irakaslea','Praktika'):
 program=code.replace("init('practice',false)","init(null,true)") if user=='Irakaslea' else code
 (out/(user+'.html')).write_text(html.replace('<script type="module" src="js/ww1-m4.mjs"></script>','<script type="module">'+program+'</script>'))
