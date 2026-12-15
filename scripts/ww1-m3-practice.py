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
html = html.replace('<link rel="stylesheet" href="assets/ww1-m3.css?v=2">','<style>'+css+'</style>')
html = html.replace('<script type="module" src="js/ww1-m3.mjs?v=2"></script>', '<script>'+data+'\n'+code+'</script>')
assert 'assets/' not in html and 'url(ww1-' not in html and 'const embedded=false' in html
out = Path('test-output/ww1-m3/Jeanen-egunkaria-2.html')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(html)

# Offline teacher copy with navigation independent of student progress.
s=html
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('</style>', '''.teacherBar{display:flex;align-items:center;justify-content:center;gap:8px;height:54px;background:#1a2934;border-bottom:1px solid #c09b60;padding:4px 2%}
.teacherBar select{min-width:0;width:min(51vw,570px);height:44px;background:#f8eaca;color:#392518;border-radius:4px;font:16px Georgia;padding:0 8px}
.teacherBar button{padding:4px 12px;color:#ffdfa3}.teacherBar button:disabled{opacity:.35}
main{--height:calc(100dvh - var(--head) - var(--foot) - 54px)}
@media(max-width:760px){.teacherBar small,.teacherBar span{display:none}.teacherBar select{flex:1}.teacherBar button{width:44px}}
</style>''')
sub('</header>', '''</header><div class="teacherBar"><small>Irakaslea</small><button id="prevView" aria-label="Aurrekoa">← <span>Aurrekoa</span></button><select id="views" aria-label="Aukeratu pantaila"></select><button id="nextView" aria-label="Hurrengoa"><span>Hurrengoa</span> →</button></div>''')
sub('Urte erabakigarria · Jean Moreau','Irakaslea · Urte erabakigarria · Jean Moreau')
sub('earned=state.done>=3*n+3','earned=true')
sub("+(state.done<3*i+3?'muted':'')","")
sub("Oroigarriak · '+Math.floor(state.done/3)+' / 6","Oroigarriak · 6")
sub("state.done===18?btn('end'","teacher?btn('end'")
sub('if(teacher&&idx>state.done)','if(teacher)')
sub("state.done===18?end():diary(5)","teacher?end():diary(5)")
sub('Egunkaria osatuta','Azken orrialdea')
sub('Praktika · zigilu ofizialik gabe','Irakaslearen aurrebista')
sub("mode=m;main.className=m","mode=m;updateViews(m==='intro'?0:m==='final'?25:1+4*chapter()+(m==='room'?0:1+idx%3));main.className=m")
sub("if(!embedded)init('practice',false)",'''const views=$('#views'),prevView=$('#prevView'),nextView=$('#nextView')
const screens=[['Hasiera',cover]]
chapters.forEach((c,n)=>{
 screens.push(['3.'+(n+1)+' · '+c.title,()=>scene(3*n)])
 for(let j=0;j<3;j++){
  const i=3*n+j
  screens.push(['3.'+(n+1)+'.'+(j+1)+' · '+phases[i][0],()=>scene(i,true)])
 }
})
screens.push(['Amaiera · Isiltasuna',end])
screens.forEach(([label],i)=>views.add(new Option(label,String(i))))
function updateViews(i){
 views.selectedIndex=i
 prevView.disabled=i===0
 nextView.disabled=i===screens.length-1
}
function jump(i){if(screens[i])screens[i][1]()}
views.onchange=()=>jump(views.selectedIndex)
prevView.onclick=()=>jump(views.selectedIndex-1)
nextView.onclick=()=>jump(views.selectedIndex+1)
init(null,true)''')
out.with_name('Moreau-Irakaslea.html').write_text(s)
