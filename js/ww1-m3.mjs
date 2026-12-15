import {chapters,phases,valid,photos,scenes,prints,places,relics} from './ww1-m3-data.mjs?v=2'
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const asset=n=>'assets/ww1-m3/'+n+'.webp'
const img=(n,alt,cls='')=>'<img class="'+cls+'" src="'+asset(n)+'" alt="'+alt+'">'
const photo=n=>'<button class="print" data-photo="'+n+'">'+img('p'+n,photos[n])+'<span>Handitu ⤢</span></button>'
const btn=(a,t,c='',extra='')=>'<button class="'+c+'" data-act="'+a+'" '+extra+'>'+t+'</button>'
const blank=()=>({a:phases.map(p=>p[4].map(()=>null)),done:0,notes:{},opened:false})
let state=blank(),key,teacher=false,official=false,confirmed=0,busy=false,idx=0,selected=null,layer=0,started=false,storageOK=true
let seq=0,pendingCount=0,syncFailed=false,sessionOnly=false,replay=null,teacherPassed=false
const embedded=parent!==window
function send(action,data={}){if(embedded)parent.postMessage({type:'ww1-m3',action,...data},location.origin)}
const answers=()=>replay?replay.a:state.a[idx]
const phaseLocked=()=>replay?replay.passed:teacher?teacherPassed:idx<state.done
function status(){
 const el=$('#status')
 const storage=!storageOK?'Ezin izan da gailuan gorde.':sessionOnly?'Saio honetan gordeta':key?'Gailuan gordeta':'Saio honetan bakarrik'
 el.textContent=teacher?'Irakaslearen aurrebista':storage+(embedded?' · '+(official?'Zerbitzariak baieztatuta':busy?'Bidaltzen…':confirmed+'/18 atal baieztatuta'):' · Praktika')
 if(syncFailed&&!teacher&&!official)el.insertAdjacentHTML('beforeend',' · Zerbitzariaren baieztapenik gabe. '+btn('retry','Saiatu berriro'))
}
function save(){
 if(key){
  const serialized=JSON.stringify(state)
  try{
   localStorage.setItem(key,serialized);storageOK=true;sessionOnly=false
   try{sessionStorage.removeItem(key)}catch{}
  }catch{
   try{sessionStorage.setItem(key,serialized);storageOK=true;sessionOnly=true}catch{storageOK=false;sessionOnly=false}
  }
 }
 status()
}
function init(scope,preview){
 if(started)return
 started=true;teacher=preview===true
 if(teacher)setupTeacher()
 key=!teacher&&scope?'ww1:m3:v1:'+scope:null
 if(key)try{
  let raw=null
  try{raw=sessionStorage.getItem(key)}catch{}
  if(raw===null)try{raw=localStorage.getItem(key)}catch{}
  const d=JSON.parse(raw)
  if(Array.isArray(d?.a)&&d.a.length===18&&phases.every((p,i)=>Array.isArray(d.a[i])&&d.a[i].length===p[4].length&&d.a[i].every(v=>v===null||Number.isInteger(v)&&v>=0&&v<(p[1]==='write'?2:(p[5]||p[3]).length)))){
   state.a=d.a;state.opened=!!d.opened
   for(const i of [8,17])if(typeof d.notes?.[i]==='string')state.notes[i]=d.notes[i].slice(0,2000)
   const completed=Number.isInteger(d.done)?Math.max(0,Math.min(18,d.done)):0
   while(state.done<completed&&valid(state.done,state.a[state.done]))state.done++
   if(state.done)state.opened=true
  }
 }catch{}
 save()
 if(!state.opened)cover()
 else if(state.done===18)end()
 else scene(state.done,state.a[state.done].some(v=>v!==null))
}
// The same normalized picture coordinates drive mouse, touch and keyboard.
const objects=[
 [[43,70,25,24],[68,65,21,17],[87,49,20,23],[16,81,22,18]],
 [[50,68,34,25],[89,34,19,29],[79,83,20,15],[51,26,19,14]],
 [[73,65,19,25],[38,52,15,21],[88,83,17,14],[54,76,7,13]],
 [[79,66,11,13],[47,73,45,24],[92,73,13,22],[65,53,9,10]],
 [[53,76,28,26],[80,80,20,21],[31,73,15,20],[81,53,13,14]],
 [[59,45,15,12],[88,65,15,19],[85,85,19,12],[54,77,20,16]]
]
const props=[0,7,4,3,1,0,4,2,7,0,3,7,3,4,0,5,4,7]
const obj=i=>img('o'+i,'','obj')
const numeral=['I','II','III','IV','V','VI']
const loc=(x,y,w,h)=>'style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"'
const chapter=()=>Math.floor(idx/3)
const off=flag=>flag?'disabled':''
const choose=i=>selected===i?' chosen':''
const photoset=[[0],[1],[2,3,0],[4],[7,5],[6,8]]
let pageNo=0,sourcePage=0,cut=50,drag=null,mode='cover'
let audio,noise,ambience
// Locally synthesized wind, paper, telegraph and stamp. Silent by default.
function fx(kind){
 if(!audio||audio.state!=='running')return
 const t=audio.currentTime
 const clicks=kind==='telegram'?[0,.09,.18,.39,.62]:kind==='turn'?[0,.055,.14]:kind==='pin'?[0,.03]:[0]
 for(const delay of clicks){
  const at=t+delay,g=audio.createGain(),f=audio.createBiquadFilter()
  const b=audio.createBufferSource();b.buffer=noise
  f.type='bandpass';f.frequency.value=kind==='telegram'?1450:kind==='seal'?190:kind==='turn'?850:kind==='pin'?1800:2900
  const length=kind==='telegram'?.046:kind==='seal'?.15:kind==='pin'?.08:.25
  g.gain.setValueAtTime(['paper','turn'].includes(kind)?.045:.22,at)
  g.gain.exponentialRampToValueAtTime(.0001,at+length)
  b.connect(f).connect(g).connect(audio.destination);b.start(at);b.stop(at+length)
 }
}
$('#sound').onclick=async()=>{
 if(!window.AudioContext)return pop('Giroko soinua','Ezin da soinua aktibatu.')
 if(!audio){
  audio=new AudioContext()
  noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const wind=audio.createBufferSource(),filter=audio.createBiquadFilter()
  wind.buffer=noise;wind.loop=true;filter.frequency.value=430
  ambience=audio.createGain();ambience.gain.value=.055
  wind.connect(filter).connect(ambience).connect(audio.destination);wind.start()
 }
 const on=$('#sound').getAttribute('aria-pressed')!=='true'
 if(on)await audio.resume();else await audio.suspend()
 $('#sound').setAttribute('aria-pressed',String(on))
 if(on)fx('paper')
}
function nav(c=-1){
 $('nav').innerHTML=chapters.map((v,i)=>{
  const earned=state.done>=i*3+3,locked=i*3>state.done&&!teacher
  const label='3.'+(i+1)+' · '+v.title+(earned?' · Osatuta':locked?' · Itxita':'')
  return btn('go'+i,'<span>'+numeral[i]+'</span>',(c===i?'current ':'')+(earned?'earned':''),'title="'+label+'" aria-label="'+label+'" '+(c===i?'aria-current="step" ':'')+off(locked))
 }).join('')
}
function pop(title,body,cls=''){
 dialog.className=cls
 $('#inside').innerHTML='<h2 id="modalTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#dismiss').focus()
 fx('paper')
}
$('#dismiss').onclick=()=>dialog.close()
$('#leave').onclick=()=>embedded?send('exit'):cover()
$('#book').onclick=()=>diary(chapter())
// Resolve URLs at the document, including when variables are used by an external sheet.
function texture(name){
 const path=asset(name)
 return 'url("'+(path.startsWith('data:')?path:new URL(path,document.baseURI).href)+'")'
}
function setMode(m,n){
 mode=m;main.className=m
 if(teacher)updateViews(m==='intro'?0:m==='final'?25:1+4*chapter()+(m==='room'?0:1+idx%3));main.style.setProperty('--art',texture('s'+n))
 if(m==='workspace')for(let i=0;i<6;i++)main.style.setProperty('--paper'+i,texture('paper'+i))
 main.scrollTop=0;window.scrollTo(0,0)
 if(ambience)ambience.gain.setTargetAtTime(m==='final'?0:.055,audio.currentTime,.45)
}
function cover(){
 setMode('intro',0);nav()
 main.innerHTML='<section class="cinema">'+img('s0',scenes[0],'backdrop')+
 '<article><small>Reims · 1917ko urtarrila</small><h1>Urte <br>erabakigarria</h1><p>Gerra laburra izango zela uste genuen. Bi negu igaro dira, eta hirugarrena ere hemen dugu. Etxetik beste gutun bat iritsi zait.</p><i>Jean Moreau</i>'+
 btn('open',obj(2)+' Ireki gutun-azala','primary')+'</article>'+
 btn('open','','wax','aria-label="Ireki Éliseren gutun-azala"')+'</section>'
}
function diary(n){
 fx('turn')
 pageNo=n
 const c=chapters[n],earned=teacher||state.done>=3*n+3,available=state.done>=3*n||teacher
 const contents=chapters.map((v,i)=>btn('leaf'+i,obj(i)+'<span>'+numeral[i]+' · '+(teacher||state.done>=3*i+3?v.sources[v.memory][0]:v.title)+'</span>',(i===n?'chosen ':'')+(!teacher&&state.done<3*i+3?'muted':''))).join('')
 pop('Jeanen egunkaria','<div class="pages"><section><small>Oroigarriak · '+(teacher?6:Math.floor(state.done/3))+' / 6</small>'+contents+'</section><section class="turn"><small>'+c.date+'</small><h3>'+c.title+'</h3>'+img('t'+(n+1),scenes[n+1],'thumb')+
 (earned?'<p class="hand">'+c.close+'</p>'+btn('read'+n,'Aztertu oroigarria','primary'):available?'<p>'+c.voice+'</p>':'<p>Oraindik itxita</p>')+
 (available?btn('go'+n,'Ireki ariketa →'):'')+'</section></div><div class="pager">'+btn('leaf'+(n-1),'← Aurrekoa','',off(!n))+(teacher||state.done===18?btn('end','Azken orrialdea'):'')+btn('leaf'+(n+1),'Hurrengoa →','',off(n===5))+'</div>','album')
}
function read(n){
 if(!teacher&&state.done<n*3+3)return
 const c=chapters[n],p=3*n+2
 pop(c.sources[c.memory][0],'<div class="turn">'+obj(n)+'<p>'+c.sources[c.memory][1]+'</p>'+(n===1?'<p>'+c.sources[1][1]+'</p>':'')+'<blockquote>'+c.close+'</blockquote>'+(phases[p][1]==='write'&&state.done>p?'<p>'+state.a[p].map((v,j)=>phases[p][3][j][v+1]).join(' ')+'</p>':'')+'<p id="myNote"></p></div>'+btn('leaf'+n,'← Itzuli egunkarira'),'memory')
 $('#myNote').textContent=state.notes[p]||''
}
function scene(i,open=false){
 if(i<0||i>17||(!teacher&&i>state.done))return
 idx=i;selected=null;layer=0;cut=50;drag=null;replay=null;teacherPassed=false
 const n=chapter(),c=chapters[n]
 nav(n);setMode('room',n+1)
 if(open)return work()
 const hotspot=objects[n].map((coords,j)=>{
  const k=3*n+j,extra=j===3,title=extra?relics[n][0]:c.objects[j][0]
  return btn(extra?'explore':'phase'+k,'<span>'+title+'</span>',extra?'pin extra':'pin '+(i===k?'active':k<state.done?'used':''),loc(...coords)+' aria-label="'+title+'" '+off(!extra&&k>state.done&&!teacher))
 }).join('')
 const dock=c.objects.map(([title],j)=>{
  const k=3*n+j
  return btn('phase'+k,obj(props[k])+'<span><small>'+ (k<state.done?'Gordeta':(j+1)+'. atala')+'</small>'+title+'</span>',k===i?'here':'',off(k>state.done&&!teacher))
 }).join('')
 main.innerHTML='<section class="roomImage"><div class="picture">'+img('s'+(n+1),scenes[n+1],'panorama')+'<div class="air"></div>'+hotspot+'</div>'+
 '<div class="caption"><small>3.'+(n+1)+' &nbsp; ◆ &nbsp; '+c.date+'</small><h1 tabindex="-1">'+c.title+'</h1></div></section>'+
 '<div class="dock"><div class="voice"><small>'+places[n]+' · Jean Moreau</small><p>«'+(i%3?prints[i][2]:c.voice)+'»</p></div><div class="tools">'+dock+btn('explore',obj(8),'bonus','title="'+relics[n][0]+'" aria-label="'+relics[n][0]+'"')+'</div></div>'
 $('h1').focus({preventScroll:true})
}
function sources(j=0){
 fx('turn')
 const n=chapter(),c=chapters[n];sourcePage=j
 const [title,t]=c.sources[j]
 pop('Agiriak · '+c.date,'<div class="tabs">'+c.sources.map(([label],k)=>btn('source'+k,label,j===k?'chosen':'')).join('')+'</div><article class="news turn"><small>3.'+(n+1)+' &nbsp; ◆ &nbsp; Berreraikuntza didaktikoa</small><h3>'+title+'</h3>'+photo(photoset[n][j%photoset[n].length])+'<p>'+t+'</p></article>'+
 ([1,3].includes(n)?btn('read0',obj(0)+' 1917ko telegrama','old'):'')+btn('resume','Itzuli mahaira','primary'),'papers')
}
function inspect(id,back=false){
 const n=Number(id.slice(1)),isDoc=id[0]==='d',label=isDoc?prints[n][0]:'Artxiboko irudia'
 const description=isDoc?prints[n][1]:photos[n]
 pop(label,'<div class="flip '+(back?'verso':'')+'">'+(back?'<blockquote>'+description+'</blockquote><p class="hand">'+(isDoc?prints[n][2]:'Irudi birsortua · '+chapters[chapter()].date)+'</p>':img(id,description,'zoom'))+'</div><div class="pager">'+btn('flip',back?'Aurreko aldea':'Irauli argazkia')+(back?'':'<label>Lupa <input type="range" min="1" max="3" step=".1" value="1" id="magnify"></label>')+btn('resume','Itxi')+'</div>','viewer')
 $('[data-act=flip]').onclick=e=>{e.stopPropagation();inspect(id,!back)}
 if(!back){
  const el=$('.zoom')
  $('#magnify').oninput=e=>el.style.transform='scale('+e.target.value+')'
  $('.flip').onpointermove=e=>{
   const r=e.currentTarget.getBoundingClientRect()
   el.style.transformOrigin=100*(e.clientX-r.left)/r.width+'% '+100*(e.clientY-r.top)/r.height+'%'
  }
 }
}
// The filing marks identify documents, never the order of the solution.
// Objects on the illustrated tables lead to the relevant document, with a reading prompt.
const evidence=[
 [0,'Egunkaria','Zer gertatu zen ogi eske kalera atera zirenean?'],
 [2,'Telegrafoa','Tsarrak agintea galdu ondoren, zer gertatu zen frontean?'],
 [1,'Betaurrekoak','Nola azalduko zenioke Éliseri zergatik ageri diren bi data?'],
 [3,'Itsas mapa','Zein hiri dago Atlantikoaren mendebaldean?'],
 [2,'Kutxa','Zer erakusten du zama-zerrendak? Eta zer ez?'],
 [1,'Katalejoa','Gerra deklaratu zuten egunean bertan iritsi al ziren soldadu guztiak?'],
 [1,'Hari gorria','Nori zegokion legeak ezarritako gutxieneko ordainsaria?'],
 [2,'Artilea','Zer lotura dago lantegiko lanaren eta kaleko protesten artean?'],
 [0,'Gutun-azala','Zer kontatu dizu Élisek bere lanari buruz? Zein xehetasun aipatuko zenuke erantzunean?'],
 [0,'Kandela','Nork sinatu zuen ituna? Bereizi sinatzaileak eta haien helburuak.'],
 [1,'Iparrorratza','Zer aldatu da bi mapen artean? Begiratu hirien kokapenari eta aginteari.'],
 [2,'Koadernoa','Zer aukera eman zion Alemaniari ekialdeko borrokak eteteak?'],
 [1,'Mapa','Nork hartu zuen ekimena udaberrian? Eta udan?'],
 [0,'Prismatikoak','Zer alde dago 1916ko frontearen eta 1918koaren artean?'],
 [2,'Mapa','Zer ondorio atera dezakezu Amiensko iruditik? Zer baieztatu behar duzu beste iturri batean?'],
 [0,'Erlojua','Sinadura eta indarrean sartzea egun berean gertatu al ziren beti?'],
 [1,'Telegrafoa','Zer agindu jaso zuten soldaduek?'],
 [2,'Mitxoleta','Zer geratzen da erabakitzeko borrokak amaitutakoan?']
]
// Percentages in the full 2:1 desk art. Narrow layouts use the equivalent Aztertu control.
function trace(){
 const [x,y]=[[95,49],[5,46],[95,83],[95,29],[5,17],[95,47],[5,47],[6,72],[95,12],[6,19],[95,22],[5,88],[95,79],[5,54],[94,79],[94,28],[5,18],[95,63]][idx]
 const name=evidence[idx][1]
 return btn('inspectObject','<span>'+name+'</span>','trace '+(x<50?'left':'right'),'aria-label="Aztertu: '+name+'" style="--px:'+x+'%;--py:'+y+'%"')
}
// The ink, paper stock and layout are editorial choices, independent of validation.
const documentForms=['gazette','inquiry','wire','crossing','manifest','logbook','albumPage','voices','correspondence','treaty','boundaries','rail','campaign','contactSheet','fieldNotes','telegraph','signatures','lastPage']
function onDesk(){
 const left=[1,3,6,9,10,12,16,17].includes(idx),right=[2,5,14,17].includes(idx)
 return '<div class="sleeves" aria-hidden="true">'+(left?img('hand0','','resting'):'')+(right?img('hand1','','withPen'):'')+'</div>'
}
function study(){
 const [j,item,question]=evidence[idx],n=chapter(),c=chapters[n]
 const [title,body]=c.sources[j]
 pop(item,onDesk()+'<div class="field"><article><small>'+c.date+' · Berreraikuntza didaktikoa</small><h3>'+title+'</h3><p>'+body+'</p></article><aside>'+img('d'+idx,prints[idx][1],'detailPhoto')+'<p class="hand">'+question+'</p></aside></div><div class="pager">'+btn('resume','Itzuli mahaira','primary')+'</div>','reading')
 dialog.style.setProperty('--wood',texture('wood'+n))
 dialog.style.setProperty('--leaf',texture('stock'+n))
 dialog.style.setProperty('--seal',texture('tool3'))
 dialog.style.setProperty('--note',texture('paper4'))
 if([1,16].includes(idx))fx('telegram')
}
function dispatch(n,p){
 const kind=['Petrogrado','Atlantikoa','Reims','Brest-Litovsk','Amiens','Compiègne'][n]
 const prop=[4,5,7,3,1,6,0,2,2,7,6,7,3,4,7,5,5,2][idx]
 return '<div class="dispatch">'+btn('study',obj(prop)+'<span>Aztertu</span>','study','aria-label="Aztertu: '+evidence[idx][1]+'"')+'<div><small>'+kind+' &nbsp; ◆ &nbsp; '+chapters[n].date+'</small><p class="instruction">'+p[2]+'</p></div><div class="tally" aria-hidden="true"></div></div>'
}
function work(){
 const n=chapter(),p=phases[idx]
 setMode('workspace',n+1)
 main.style.setProperty('--wood',texture('wood'+n))
 main.style.setProperty('--memo',texture('stock4'))
 main.style.setProperty('--seal',texture('tool3'))
 main.style.setProperty('--stock',texture('stock'+n))
 main.style.setProperty('--folio',texture('stock'+[0,0,5,1,1,4,2,2,2,3,3,4,4,4,4,5,3,4][idx]))
 main.innerHTML='<section id="desk" class="task phase'+idx+' '+documentForms[idx]+'"><div class="taskhead">'+btn('close','← Mahaira')+'<div><small>3.'+(n+1)+' · '+(idx%3+1)+'. atala</small><h2 tabindex="-1">'+p[0]+'</h2></div>'+btn('source0',img('tool1','','caseIcon')+' Agiriak','sources')+'</div>'+
 '<div class="table wood'+n+'">'+onDesk()+trace()+'<div class="brief">'+btn('doc',img('d'+idx,prints[idx][1])+'<span>'+prints[idx][0]+' ⤢</span>','polaroid')+
 '<section><small>'+(idx===7?'Élise':'Jean Moreau')+'</small><p class="hand">'+prints[idx][2]+'</p>'+
 ([3,9].includes(idx)?btn('read0',obj(0)+' 1917ko telegrama','old'):'')+
 (idx===17?btn('read2',obj(2)+' Éliseren gutuna','old'):'')+'</section></div>'+
 '<div class="activity">'+dispatch(n,p)+'<div id="board"></div>'+

 '</div></div><div class="bar">'+btn('reset',!teacher&&idx<state.done?'↺ Errepikatu':'↺ Berriro hasi','resetTask')+'<span class="help"></span><strong id="feedback" role="status"></strong>'+btn('check',img('tool0','','deskSeal')+'Egiaztatu erantzunak','primary')+'</div></section>'
 
 board()
 if(phaseLocked())passed()
 $('.task h2').focus({preventScroll:true})
 if([0,15].includes(idx))fx('telegram');else fx('paper')
}
const mapNames={ocean:'Atlantikoa',east:'Ekialdeko Europa',west:'Mendebaldeko frontea'}
function atlas(type,full=false){
 const east=type==='east',west=type==='west'
 const labels=east?['1914 · Inperioa','1918 · Ituna']:west?['Negua','Udaberria','Uda']:[]
 const caption=['Ekialdetik mendebaldera','Alemaniaren erasoaldia Frantziako iparraldean','Aliatuen erantzuna Amiens inguruan']
 const points=east?[[35.06,61.55],[55.6,39.21],[67.84,46.36]]:[[19.46,66.9],[84.64,34.60],[86.74,41.39]]
 const names=west?[]:phases[idx][3].slice(0,3)
 const tags=points.map(([x,y],j)=>{
  const label=names[j]
  return '<span class="pinAnchor pa'+j+'" style="left:'+x+'%;top:'+y+'%">'+(full?'<b>'+label+'</b>':btn('pick'+j,'ABC'[j],'point'+choose(j),'aria-label="'+label+'" '+off(phaseLocked())))+'</span>'
 }).join('')
 const paths=['M660 75 Q520 30 380 107','M430 114 Q355 122 285 185','M277 192 Q328 181 369 146']
 const line=west?'<svg class="route" viewBox="0 0 720 360" aria-hidden="true"><defs><marker id="tip'+(full?1:0)+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5 0 10 2 5Z" fill="'+(layer===2?"#275770":"#9a301c")+'" stroke="none"/></marker></defs><path marker-end="url(#tip'+(full?1:0)+')" class="stroke'+layer+'" d="'+paths[layer]+'"/><circle cx="281" cy="188" r="13"/></svg>':''
 const comparison=east?'<div class="tissue"></div><div class="crease"></div>':''
 const legend=west?caption[layer]:names.map((v,j)=>'ABC'[j]+' · '+v).join(' &nbsp; ')
 const note=east?comparisonText():west?'Geziek norabide orokorra erakusten dute.':'Itsasbidearen irudikapen eskematikoa.'
 const tabs=labels.map((v,j)=>btn((full?'folioLayer':'layer')+j,v,(east&&cut>=35&&cut<=65?false:layer===j)?'chosen':'','aria-pressed="'+(layer===j&&!(east&&cut>=35&&cut<=65))+'"')).join('')
 const scale=full?'':'<button class="unroll" data-act="unroll" aria-label="Handitu mapa">⤢ Handitu</button>'
 const slider=east?'<div class="mapSlider">1914<input id="'+(full?'bigCompare':'compare')+'" type="range" min="0" max="100" value="'+cut+'" aria-label="Bi mapak gainjarri">1918</div>':''
 return '<div class="mapcase"><div class="layers">'+(tabs||'<strong>'+mapNames[type]+'</strong>')+scale+'</div><div class="mapWindow" tabindex="0" aria-label="'+mapNames[type]+'"><div class="atlas '+type+'" style="--cut:'+cut+'%">'+comparison+(west?line:tags)+img('tool2','','rose')+'</div></div>'+slider+'<p class="legend">'+legend+'</p><p class="mapNote">'+note+'</p></div>'
}
function comparisonText(){
 return cut<35?'1914 · Hiru hiriak Errusiar Inperioaren barruan zeuden.':cut>65?'1918 · Errusiak hiru hirien gaineko kontrola galdu zuen.':'Mugitu irristagailua bi garaiak alderatzeko.'
}
function adjustCut(e){
 cut=Number(e.target.value)
 layer=cut>65?1:cut<35?0:-1
 for(const map of document.querySelectorAll('.mapcase:has(.east)')){
  map.querySelector('.mapNote').textContent=comparisonText()
  map.querySelectorAll('.layers button:not(.unroll)').forEach((tab,i)=>{
   tab.classList.toggle('chosen',i===layer)
   tab.setAttribute('aria-pressed',String(i===layer))
  })
 }
 document.querySelectorAll('.atlas.east').forEach(el=>el.style.setProperty('--cut',cut+'%'))
 for(const id of ['#compare','#bigCompare'])if($(id))$(id).value=cut
}
function unfoldMap(){
 fx('turn')
 const kind=idx===3?'ocean':idx===10?'east':'west'
 pop(mapNames[kind],'<div id="spread">'+atlas(kind,true)+'</div><div class="pager"><label>Lupa <input type="range" min="100" max="300" step="10" value="100" id="mapZoom"></label>'+btn('resume','Itzuli mahaira','primary')+'</div>','cartography')
 function wire(){
  const view=$('#spread .mapWindow'),sheet=$('#spread .atlas'),zoom=$('#mapZoom')
  if($('#bigCompare'))$('#bigCompare').oninput=adjustCut
  zoom.oninput=()=>{
   const x=(view.scrollLeft+view.clientWidth/2)/sheet.clientWidth,y=(view.scrollTop+view.clientHeight/2)/sheet.clientHeight
   sheet.style.width=zoom.value+'%'
   view.scrollLeft=sheet.clientWidth*x-view.clientWidth/2
   view.scrollTop=sheet.clientHeight*y-view.clientHeight/2
  }
  sheet.style.width=zoom.value+'%'
  let held=null
  view.onpointerdown=e=>{
   if(e.pointerType!=='mouse'||e.button!==0)return
   view.setPointerCapture(e.pointerId)
   held=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop]
  }
  view.onpointermove=e=>{if(held){view.scrollLeft=held[0]-e.clientX;view.scrollTop=held[1]-e.clientY}}
  view.onlostpointercapture=()=>{held=null}
  for(const tab of document.querySelectorAll('#spread .layers button'))tab.onclick=e=>{
   e.stopPropagation()
   layer=Number(tab.dataset.act.slice(-1));cut=layer?100:0
   board()
   $('#spread').innerHTML=atlas(kind,true);wire()
   document.querySelectorAll('#spread .layers button')[layer].focus({preventScroll:true})
  }
 }
 wire()
}
function orderDesk(rows,a,locked){
 const bank=rows.map((s,i)=>btn('order'+i,'<small>'+(['Albistea','Agiria','Partea','Telegrama'][[0,9,12,15].indexOf(idx)])+' · '+String.fromCharCode(65+i)+'</small>'+s,'slip',off(a.includes(i)||!a.includes(null)||locked)+' draggable="'+(!locked&&!a.includes(i))+'"')).join('')
 const file=a.map((v,i)=>'<li data-slot="'+i+'">'+btn('remove'+i,'<b>'+numeral[i]+'</b><span>'+(v===null?'···':rows[v]+' ↶')+'</span>',v===null?'empty':'filed',off(v===null||locked))+'</li>').join('')
 return '<div class="archive">'+(idx===12?atlas('west'):'')+'<div class="tickets">'+bank+'</div><ol class="file">'+file+'</ol></div>'
}
function writeDesk(rows,a,locked){
 const lines=rows.map(([t,...opts],j)=>'<div data-line="'+j+'"><small>'+t+'</small>'+btn('pick'+j,a[j]===null?'＋ Erantsi pasartea':opts[a[j]],'line'+choose(j),off(locked))+'</div>').join('')
 const note=[8,17].includes(idx)?'<details class="diaryNote"><summary>Gogoeta pertsonala · aukerakoa</summary><label>Gailu honetan bakarrik<textarea maxlength="2000" rows="3" placeholder="Idatzi hemen…"></textarea></label></details>':''
 return '<div class="writing"><div class="letter"><div class="folio">'+({2:'Telegrama',5:'Atlantikoa',8:'Élise · Reims',14:'Amiens',17:'Jeanen egunkaria'}[idx]+' · '+chapters[chapter()].date)+'</div>'+lines+'<i>Jean Moreau</i></div><div class="pocket"><div class="fragments">'+obj(idx===8?2:7)+(selected===null?'<p>Hautatu lerro bat.</p>':rows[selected].slice(1).map((s,k)=>btn('set'+k,s,'slip','draggable="true"')).join(''))+'</div>'+note+'</div></div>'
}
function relationDesk(rows,a,options,type,locked){
 const isMap=['east','ocean'].includes(type),sort=type==='sort'
 const pics=idx===13?[7,5]:idx===16?[6,8]:[]
 const viewer=pics.length?'<div class="comparison">'+pics.map((v,j)=>'<div>'+photo(v)+'<small>'+(idx===13?['1916 · Lubakiak','1918 · Amiens'][j]:['Compiègne','Reims'][j])+'</small></div>').join('')+'</div>':''
 const cards=rows.map((v,j)=>{
  const photoID=[2,null,0,3,null][j]
  const mini=idx===6&&photoID!=null?img('p'+photoID,photos[photoID],'tiny'):''
  const mark=isMap?'':'<span class="folioNo" aria-hidden="true">'+String.fromCharCode(65+j)+'</span>'
  return btn('pick'+j,mini+mark+(isMap&&j<3?'ABC'[j]+' · ':'')+v+(a[j]!==null?'<em> ↳ '+options[a[j]]+'</em>':''),'slip'+choose(j),'draggable="'+!locked+'" aria-pressed="'+(selected===j)+'" '+off(locked))
 }).join('')
 const targets=options.map((v,k)=>{
  const blocked=isMap&&selected!==null&&(selected<3)!==(k<3)
  const icon=idx===4?obj(k===0?1:0):idx===6?obj([4,0,2][k]):idx===16?obj([7,5,2][k]):''
  const stack=sort?'<span class="fileCount" aria-hidden="true">'+a.filter(value=>value===k).length+'</span>':''
  return btn('set'+k,icon+v+stack,sort?'folder':'target','data-target="'+k+'" '+off(locked||blocked))
 }).join('')
 return '<div class="evidenceBoard">'+viewer+'<div class="assign '+type+'">'+(isMap?atlas(type):'')+'<div class="links"><div class="cards">'+cards+'</div><div class="targets">'+targets+'</div></div></div></div>'
}
function threads(){
 const root=$('.link .links')
 if(!root)return
 root.querySelector('svg')?.remove()
 if(innerWidth<761)return
 const box=root.getBoundingClientRect(),lines=[]
 answers().forEach((v,j)=>{
  if(v===null)return
  const from=root.querySelectorAll('.slip')[j].getBoundingClientRect(),to=root.querySelectorAll('.target')[v].getBoundingClientRect()
  const x=from.right-box.left-9,y=from.top+from.height/2-box.top,X=to.left-box.left+9,Y=to.top+to.height/2-box.top
  lines.push('<path pathLength="1" d="M'+x+' '+y+' Q'+(x+X)/2+' '+((y+Y)/2+14)+' '+X+' '+Y+'"/>')
 })
 root.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="100%" height="100%">'+lines.join('')+'</svg>')
}
window.addEventListener('resize',threads)
function board(focus){
 const [,type,,rows,,options]=phases[idx],a=answers(),locked=phaseLocked()
 const hints={order:'Sakatu agiriak hurrenkeran. Sakatu berriro ateratzeko.',write:'Hautatu lerroa eta dagokion pasartea.',link:'Lotu bi oharrak hariz.',sort:'Eraman agiria karpetara edo sakatu biak.'}
 $('.help').textContent=hints[type]||'Hautatu puntua edo oharra eta lotu izenarekin.'
 const keepOpen=$('.diaryNote')?.open
 $('#board').innerHTML=type==='order'?orderDesk(rows,a,locked):type==='write'?writeDesk(rows,a,locked):relationDesk(rows,a,options,type,locked)
 const note=$('.diaryNote textarea')
 if(note){
  note.value=state.notes[idx]||''
  $('.diaryNote').open=!!keepOpen
  note.readOnly=!!replay;note.oninput=()=>{if(!replay){state.notes[idx]=note.value;save()}}
 }
 const count=a.filter(v=>v!==null).length
 $('.tally').innerHTML='<span>'+count+' / '+a.length+'</span><span class="ledger">'+a.map(v=>'<i class="'+(v===null?'pending':'inked')+'"></i>').join('')+'</span>'
 if($('#compare'))$('#compare').oninput=adjustCut
 if(type==='link')requestAnimationFrame(threads)
 if(focus){
  const next=$('#board .links [data-act="'+focus+'"]:enabled')||$('[data-act="'+focus+'"]:enabled')
  next?.focus({preventScroll:true})
  if(innerWidth<761)next?.scrollIntoView({block:'nearest'})
 }
}
function passed(){
 const c=chapters[chapter()]
 $('.tally').textContent='✓'
 $('#feedback').textContent='Atala gaindituta.'
 $('.help').textContent=idx%3===2?c.close:''
 const check=$('[data-act=check]');check.dataset.act='next';check.innerHTML=img('tool3','','deskSeal')+(idx%3===2?'Gorde egunkarian →':'Jarraitu →')
 check.focus({preventScroll:true})
}
function sync(){
 if(teacher||!embedded||!key||busy||official||!state.done)return
 busy=true;syncFailed=false;pendingCount=state.done;const id=++seq
 status()
 send('sync',{id,answers:state.a.slice(0,pendingCount)})
 setTimeout(()=>{if(busy&&seq===id)result(false)},15000)
}
function result(ok){
 busy=false;syncFailed=!ok
 status()
 if(ok&&official&&$('.ending'))end()
}
function check(){
 const a=answers()
 if(a.includes(null)){$('#feedback').textContent='Osatu eremu guztiak.';return}
 if(!valid(idx,a)){
  $('#feedback').textContent='Berrikusi erantzun guztiak eta saiatu berriro.'
  if(!teacher&&!replay&&key&&embedded)send('attempt',{answers:state.a.slice(0,idx+1)})
  return
 }
 if(teacher||replay){
  if(replay)replay.passed=true;else teacherPassed=true
  selected=null;board();fx('seal');passed()
  if(replay)$('#feedback').textContent='Praktika osatuta. Aurrerapena mantendu da.'
  return
 }
 state.done=Math.max(state.done,idx+1);selected=null;save();board();fx('seal');passed();nav(Math.floor(idx/3));sync()
}
function end(){
 replay=null;teacherPassed=false
 setMode('final',7);nav()
 main.innerHTML='<section class="cinema ending">'+img('s7',scenes[7],'backdrop')+'<article><small>1918ko azaroaren 11</small><h1>Isiltasuna</h1><p>Urte luzeak igaro dira. Gaur, azkenean, borrokak amaitu dira.</p><p>Ez dakit zer aurkituko dudan etxera itzultzean. Ez dakit nolakoa izango den bakea.</p><p>Gerra amaitu da. Orain, bakea eraiki behar dugu.</p><i>Jean Moreau</i>'+btn('read2',obj(2)+' Éliseren gutuna','keepsake')+'</article></section><div class="epilogue">'+(official?'<b class="stamp" aria-label="3. zigilua">III</b><h2>3. misioa gaindituta</h2>':'<h2>'+(teacher?'Azken orrialdea':'Egunkaria osatuta')+'</h2>'+(embedded&&!teacher?btn('retry','Eskatu zerbitzariaren baieztapena'):'<p>'+(teacher?'Irakaslearen aurrebista':'Praktika · zigilu ofizialik gabe')+'</p>'))+'<p>Hurrengo misioa: Bakearen antolaketa</p>'+btn('diary','Itzuli egunkarira','primary')+btn('leave',embedded?'Operazio gelara':'Hasierara')+'</div><section class="finalArchive"><h2>Jeanen oroigarriak · '+(teacher?6:Math.floor(state.done/3))+'/6</h2><div class="finalMemories">'+chapters.map((c,n)=>btn('read'+n,img('t'+(n+1),scenes[n+1])+'<span>'+c.sources[c.memory][0]+'</span>','finalMemory',off(!teacher&&state.done<3*n+3))).join('')+'</div></section>'
 if(official)fx('seal')
}
function put(j,k){
 const p=phases[idx],a=answers()
 if(phaseLocked()||j===null||j<0||j>=a.length)return
 if(['east','ocean'].includes(p[1])&&(j<3)!==(k<3))return
 a[j]=k;selected=null;changed()
}
function changed(){
 $('#feedback').textContent=''
 fx(phases[idx][1]==='link'?'pin':'paper');if(!replay)save()
 const a=answers(),next=a.indexOf(null)
 board(next===-1?'check':phases[idx][1]==='order'?'order'+phases[idx][3].findIndex((_,j)=>!a.includes(j)):'pick'+next)
}
function order(k,slot){
 const a=answers(),free=a.indexOf(null)
 if(free<0||a.includes(k))return
 const pos=slot===undefined?free:Math.min(free,slot)
 a.splice(pos,0,k);a.pop();changed()
}
document.addEventListener('dragstart',e=>{
 const b=e.target.closest('#board button[draggable=true]')
 if(!b||phaseLocked())return
 drag=b.dataset.act;e.dataTransfer.setData('text/plain',drag)
})
document.addEventListener('dragover',e=>{
 if(drag&&e.target.closest('[data-target],[data-slot],[data-line]'))e.preventDefault()
})
function unmark(){document.querySelectorAll('.dropHere').forEach(el=>el.classList.remove('dropHere'))}
document.addEventListener('dragenter',e=>{
 if(!drag)return
 const dest=e.target.closest('[data-target],[data-slot],[data-line]')
 unmark()
 if(!dest||dest.disabled)return
 if(drag.startsWith('order')&&dest.hasAttribute('data-slot')||
    drag.startsWith('pick')&&dest.hasAttribute('data-target')&&
    (!['ocean','east'].includes(phases[idx][1])||(+drag.slice(4)<3)===(+dest.dataset.target<3))||
    drag.startsWith('set')&&+dest.dataset.line===selected)dest.classList.add('dropHere')
})
document.addEventListener('dragend',()=>{unmark();drag=null})
document.addEventListener('drop',e=>{
 unmark()
 const dest=e.target.closest('[data-target],[data-slot],[data-line]')
 if(!drag||!dest||phaseLocked())return
 e.preventDefault()
 const k=Number(drag.match(/\d+$/)[0]),d=dest.dataset
 if(drag.startsWith('order')&&d.slot!=null)order(k,+d.slot)
 if(drag.startsWith('pick')&&d.target!=null)put(k,+d.target)
 if(drag.startsWith('set')&&+d.line===selected)put(selected,k)
 drag=null
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.photo!==undefined)return inspect('p'+b.dataset.photo)
 const act=b.dataset.act;if(!act)return
 const k=Number(act.match(/\d+$/)?.[0]),a=answers()
 if(act==='study'||act==='inspectObject')return study()
 if(act==='unroll')return unfoldMap()
 if(act==='doc')return inspect('d'+idx)
 if(act.startsWith('source'))return sources(k)
 if(act.startsWith('leaf'))return diary(k)
 if(act.startsWith('read'))return read(k)
 if(dialog.open)dialog.close()
 if(act==='resume')return
 if(act==='open')return pop('Reims · 1917ko urtarrila',img('d8',prints[8][1],'elise')+'<div class="hand"><p>Jean maitea,</p><p>Gaur tailerreko giltza eman didate. Gogoan al duzu nola egiten zuen kirrinka ateak? Barruan, makina guztiak martxan daude orain. Hurrengo gutunean kontatuko dizut zertan ari garen.</p><i>Élise</i></div>'+btn('start','Ireki Jeanen egunkaria →','primary'),'envelope')
 if(act==='start'){state.opened=true;save();return state.done===18?end():scene(state.done)}
 if(act==='diary')return diary(chapter())
 if(act==='end')return end()
 if(act==='retry')return sync()
 if(act==='leave')return embedded?send('exit'):cover()
 if(act==='reset'){
  if(!teacher&&!window.confirm(idx<state.done?'Atal hau praktikan errepikatu? Lortutako aurrerapena mantenduko da.':'Atal honetako erantzunak ezabatu?'))return
  const empty=phases[idx][4].map(()=>null)
  if(!teacher&&idx<state.done)replay={a:empty,passed:false}
  else{state.a[idx]=empty;teacherPassed=false;save()}
  selected=null;drag=null;work();$('#feedback').textContent=replay?'Praktika · aurrerapen ofiziala mantenduta':''
  return
 }
 if(act==='explore'){
  const n=chapter(),[title,body]=relics[n]
  pop(title,photo(chapters[n].pic)+'<p class="hand">'+body+'</p>'+([0,5].includes(n)?btn('listen','Entzun telegrafoa'):'')+btn('resume','Itzuli mahaira'),'memory')
  return
 }
 if(act==='listen'){if($('#sound').getAttribute('aria-pressed')==='false')$('#sound').click();fx('telegram');return}
 if(act.startsWith('go')){state.opened=true;save();return scene(Math.max(3*k,Math.min(state.done,3*k+2)))}
 if(act.startsWith('phase'))return scene(k,true)
 if(act==='close'){scene(idx);($('.pin.active')||$('.tools button:enabled'))?.focus({preventScroll:true});return}
 if(act==='next')return idx===17?(teacher||state.done===18?end():diary(5)):scene(idx+1)
 if(act.startsWith('layer')){fx('turn');layer=k;cut=k?100:0;return board(act)}
 if(phaseLocked()||!$('#board'))return
 if(act==='check')return check()
 $('#feedback').textContent=''
 if(act.startsWith('pick')){
  selected=k
  board('set'+(k>=3&&['east','ocean'].includes(phases[idx][1])?3:0))
  return
 }
 if(act.startsWith('set')){
  if(selected===null){$('#feedback').textContent='Hautatu lehenik agiria.';return}
  return put(selected,k)
 }
 if(act.startsWith('order'))return order(k)
 if(act.startsWith('remove')){a.splice(k,1);a.push(null);changed()}
})
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||!embedded)return
 const m=e.data
 if(m?.type==='ww1-m3-init'&&!started){init(m.scope,m.preview);if(state.done)sync()}
 if(m?.type==='ww1-m3-result'&&busy&&m.id===seq){
  const ok=m.ok===true&&m.count===pendingCount&&(pendingCount!==18||!!m.stamp)
  if(ok){confirmed=Math.max(confirmed,m.count);official=confirmed===18&&state.done===18&&!!m.stamp}
  result(ok)
  if(ok&&confirmed<state.done)sync()
 }
})
window.addEventListener('online',()=>{if(state.done>confirmed||state.done===18&&!official)sync()})
document.addEventListener('error',e=>{
 const image=e.target
 if(image.tagName!=='IMG'||image.nextElementSibling?.classList.contains('recover'))return
 const again=document.createElement('button')
 again.className='recover';again.textContent='Kargatu irudia berriro'
 again.onclick=event=>{event.stopPropagation();again.remove();image.src=image.src}
 image.after(again)
},true)
const views=$('#views'),prevView=$('#prevView'),nextView=$('#nextView')
const screens=[['Hasiera',cover]]
chapters.forEach((c,n)=>{
 screens.push(['3.'+(n+1)+' · '+c.title,()=>scene(3*n)])
 for(let j=0;j<3;j++){
  const i=3*n+j
  screens.push(['3.'+(n+1)+'.'+(j+1)+' · '+phases[i][0],()=>scene(i,true)])
 }
})
screens.push(['Amaiera · Isiltasuna',end])
function updateViews(i){
 views.selectedIndex=i
 prevView.disabled=i===0
 nextView.disabled=i===screens.length-1
}
function jump(i){if(screens[i]){if(dialog.open)dialog.close();screens[i][1]()}}
function setupTeacher(){
 $('#teacherBar').hidden=false
 document.body.classList.add('teacherMode')
 screens.forEach(([label],i)=>views.add(new Option(label,String(i))))
 views.onchange=()=>jump(views.selectedIndex)
 prevView.onclick=()=>jump(views.selectedIndex-1)
 nextView.onclick=()=>jump(views.selectedIndex+1)
}
if(!embedded)init('practice',false)
