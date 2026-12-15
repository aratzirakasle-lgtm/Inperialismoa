import {episodes,stages,keys} from './ww1-m4-data.mjs'
import {pages} from './ww1-m4-pages.mjs'
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const asset=n=>'assets/ww1-m4/'+n+'.webp'
const old=n=>'assets/ww1-m3/'+n+'.webp'
const img=(n,c='',alt='')=>`<img class="${c}" src="${n[0]==='~'?old(n.slice(1)):asset(n)}" alt="${alt}">`
const button=(act,html,c='',attr='')=>`<button data-a="${act}" class="${c}" ${attr}>${html}</button>`
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const embedded=window!==parent,roman=['I','II','III','IV','V','VI']
let teacher=false,started=false,key,done=0,confirmed=0,stamp=false,seq=0,busy=false,stored=true,letter='',position=0
let answers=keys.map(k=>k.map(()=>null)),i=0,j=0,view=0,roll=50,ink=0,flash='',openCall=false,painting=false
const screen=n=>4+4*Math.floor(n/3)+n%3, chapter=n=>3+4*n
const names=['Isiltasuna','Geltokian','Etxerako bidea']
episodes.forEach((e,n)=>names.push('4.'+(n+1)+' · '+e[0],...stages.slice(3*n,3*n+3).map((s,k)=>'4.'+(n+1)+'.'+(k+1)+' · '+s[0])))
names.push('Epilogoa · Leihoak zabalik')
const valid=n=>JSON.stringify(answers[n])===JSON.stringify(keys[n])
function post(action,extra={}){if(embedded)parent.postMessage({type:'ww1-m4',action,...extra},location.origin)}
function save(){
 if(key)try{localStorage.setItem(key,JSON.stringify({done,answers,letter,position,captures}));stored=true}catch{stored=false}
 statusBar()
}
function statusBar(){
 $('#status').textContent=teacher?'Irakaslearen aurrebista':!stored?'Ezin izan da gailuan gorde':!embedded?'Praktika · Gailuan gordeta':stamp?'IV · Zigilua baieztatuta':!key?'Saioa ez dago erabilgarri':busy?'Bidaltzen…':confirmed+' / 18 atal baieztatuta'
 $('#retry').hidden=teacher||!key||busy||!embedded||(!done||confirmed===done&&(done!==18||stamp))
}
function sync(){
 if(!embedded||teacher||!key||!done)return
 const id=++seq
 busy=true;statusBar()
 post('sync',{answers:answers.slice(0,done),id})
 setTimeout(()=>{if(seq===id&&busy){busy=false;statusBar()}},12000)
}
window.addEventListener('message',e=>{
 if(!embedded||e.origin!==location.origin||e.source!==parent)return
 const m=e.data||{}
 if(m.type==='ww1-m4-init')init(m.scope,!!m.preview)
 if(m.type==='ww1-m4-result'&&m.id===seq&&!teacher&&key){
  busy=false
  if(m.ok&&m.count===done){confirmed=done;stamp=done===18&&!!m.stamp}
  statusBar();if(view===27)ending()
 }
})
function init(scope,preview){
 if(started)return
 started=true;teacher=preview;key=!teacher&&scope?'ww1:m4:v1:'+scope:null
 if(key)try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v?.answers?.length===18&&keys.every((k,n)=>Array.isArray(v.answers[n])&&v.answers[n].length===k.length&&v.answers[n].every((x,r)=>x===null||Number.isInteger(x)&&x>=0&&x<stages[n][3][r][1].split('|').length))){
   answers=v.answers;if(Array.isArray(v.captures)&&v.captures.length===6)captures=v.captures
   while(done<18&&done<v.done&&valid(done))done++
   if(typeof v.letter==='string')letter=v.letter.slice(0,2000)
   if(Number.isInteger(v.position)&&v.position>=0)position=Math.min(v.position,done===18?27:screen(done))
  }
 }catch{stored=false}
 if(teacher){
  $('aside').hidden=false
  names.forEach((name,n)=>$('#jump').add(new Option(name,n)))
  $('#jump').onchange=()=>go($('#jump').selectedIndex)
  $('#prev').onclick=()=>go(view-1);$('#next').onclick=()=>go(view+1)
 }
 go(position);sync()
}
const locked=n=>!teacher&&n>done?'disabled':''
const intro=[
 ['1918ko azaroaren 11 · Frantzia','Isiltasuna','«Gerra amaitu da. Orain, bakea eraiki behar dugu.»','Jeanen egunkaria · Azken orrialdea','~s7','Jaso gutuna'],
 ['Geltokia · 1919','Itzulera','Etxera joateko agiria iritsi da. Maletan sartu ditut egunkaria, soldadu-fitxa eta Éliseren gutuna.','Jean Moreau','s8','Igo trenera'],
 ['Reimserako trena · 1919','Etxerako bidea','Lau urte baino gehiago igaro dira etxetik alde egin nuenetik. Leihotik begira, nekez ezagutzen dut paisaia.','Jean Moreau','s0','Jaitsi Reimsen']
]
function scene(a,desc){main.innerHTML=img(a,'backdrop',desc)}
function go(n){
 if(!started||n<0||n>27||(!teacher&&n>(done===18?27:screen(done))))return
 dialog.close();window.speechSynthesis?.cancel()
 view=n;j=0;ink=0;roll=50;openCall=false;flash=''
 if(teacher){$('#jump').selectedIndex=n;$('#prev').disabled=!n;$('#next').disabled=n===27}
 const c=Math.floor((n-3)/4)
 i=n<3?0:n===27?17:c*3+Math.max(0,(n-3)%4-1)
 if(!teacher&&n>=position)position=n
 $('nav').innerHTML=episodes.map((e,k)=>button('go:'+chapter(k),roman[k],c===k?'now':done>=k*3+3?'passed':'',locked(k*3)+' title="'+e[0]+'" aria-label="4.'+(k+1)+' · '+e[0]+'"')).join('')
 main.className='scene v'+n
 if(n<3){
  const [date,t,q,s,a,l]=intro[n];scene(a,t)
  main.innerHTML+=`<article class="story"><small>${date}</small><h1>${t}</h1><p>${q}</p><i>${s}</i>${button('go:'+(n+1),l+' &nbsp; →','gold')}${done?button('resume','Jarraitu','quiet'):''}</article>`
 }else if(n===27)ending()
 else if(n===chapter(c)){
  let [title,date,q]=episodes[c];scene('s'+(c+1),title)
  main.innerHTML+=`<article class="opening"><small>4.${c+1} &nbsp; ✦ &nbsp; ${date}</small><h1>${title}</h1><p>${q}</p></article><div class="strip">${img('o'+c,'prop')}${[0,1,2].map(k=>button('go:'+screen(i+k),'<small>0'+(k+1)+' &nbsp; '+(done>i+k?'✦':locked(i+k)?'Itxita':'Atala')+'</small>'+stages[i+k][0],done===i+k?'now':'',locked(i+k))).join('')}</div>`
 }else{
  main.className='task t'+i
  const s=stages[i]
  main.innerHTML=img('s'+(c+1),'backdrop',episodes[c][0])+`<div class="lead">${button('go:'+chapter(c),'‹ &nbsp; 4.'+(c+1))}<h1>${s[0]}</h1><p>${s[1]}</p>${button('read',s[2][0]+'. or. ↗','page')}</div><div id="work"></div><div class="bar"><span id="count"></span><span role="status" id="feedback"></span><span id="actions"></span></div>`
  draw()
 }
 main.focus({preventScroll:true});window.scrollTo(0,0);save()
}
function ending(){
 scene('s7','Jean eta Élise tailerrean, maleta irekita')
 main.innerHTML+=`<article class="story"><small>Reims · Epilogoa</small><h1>Leihoak zabalik</h1><p>Uniformea kutxan gorde dut. Élisek leihoak ireki ditu. Kalean, berriro entzuten dira tailerreko hotsak.</p><i>Bakea egunero eraiki behar dugu.</i>${stamp?'<strong class="stamp">IV ✦ Zigilua</strong>':''}${button('case','Ireki artxiboa','gold')}${button('letter','Etorkizunari gutuna','quiet')}</article>`
}
function modal(title,body,cls=''){
 dialog.className=cls
 $('dialog section').innerHTML='<h2 id="modalHeading">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function reader(page){
 const list=Object.keys(pages).map(Number), idx=list.indexOf(page)
 const links=stages[i][2].map(n=>button('page:'+n,n,n===page?'now':'')).join('')
 modal('Ikasmateriala · '+page+'. orrialdea',`<div class="tools">${button('page:'+list[idx-1],'‹','',idx?'':'disabled')}${links}<select aria-label="Orrialde guztiak" id="allpages">${list.map(n=>'<option '+(page===n?'selected':'')+'>'+n+'</option>').join('')}</select>${button('page:'+list[idx+1],'›','',idx<list.length-1?'':'disabled')}<label>Lupa <input type="range" min="100" max="300" step="10" value="100" id="zoom"></label></div><div class="paperView">${img('p'+page,'','Ikasliburua · '+page)}</div><details><summary>Testua · PDFa</summary><p>${escapeText(pages[page]||'Bake-itunak sinatu ziren lekuen mapa.')}</p></details>`,'reader')
 $('#allpages').onchange=e=>reader(+e.target.value)
 $('#zoom').oninput=e=>$('.paperView img').style.width=e.target.value+'%'
}
function galleryView(){
 const data=stages[16][3],a=answers[16]
 // Photographs are indexed by the order of the testimonies in 4.6.1.
 // Find the matching exhibit independently using the student's confirmed placement.
 return '<div class="exhibit">'+[1,2,0].map((photo,k)=>{
  const doc=a.slice(0,3).indexOf(k)
  return '<article>'+photos[photo]()+'<strong>'+data[doc][1].split('|')[k]+'</strong><p>'+data[doc][0]+'</p>'+data[k+3][1].split('|')[a[k+3]]+'</article>'
 }).join('')+'</div>'
}
function archive(){
 modal('Jeanen artxiboa',`<div class="collection">${episodes.map((e,k)=>button('relic:'+k,img('o'+k)+'<small>4.'+(k+1)+'</small>'+(teacher||done>=3*k+3?e[3]:'Itxita'),'paper',(!teacher&&done<3*k+3)?'disabled':'')).join('')}</div>${button('elise','Éliseren gutuna')}${done>=17?button('museum','Bakearen museoa'):''}${teacher||done===18?button('go:27','Epilogoa →'):''}`)
}

const rows=()=>stages[i][3], choices=r=>rows()[r][1].split('|')
const value=r=>choices(r)[answers[i][r]]
const off=()=>done>i&&!teacher?'disabled':''
const stagePics=[[16,28],[78,79],[31,49],[70,63],[71,27],[92,36]]
const aims=[[16,28],[31,49],[71,27],[78,79]]
const label=r=>rows()[r][0]
function options(r=j){
 return '<div class="options">'+choices(r).map((t,k)=>button('set:'+r+':'+k,t,answers[i][r]===k?'now':'',off()+' aria-pressed="'+(answers[i][r]===k)+'"')).join('')+'</div>'
}
function tabs(labels,cls=''){
 return '<div class="tabs '+cls+'">'+labels.map((t,r)=>button('pick:'+r,t,(r===j?'now ':'')+(answers[i][r]!=null?'marked':''),'aria-label="'+label(r)+'"')).join('')+'</div>'
}
function wheel(r,placeholder='···'){
 return button('turn:'+r,value(r)||placeholder,'wheel '+(value(r)?'set':''),off()+' aria-label="'+label(r)+' · '+(value(r)||'Aldatu')+'"')
}
function panorama(){
 const pts=i?aims:stagePics
 const [x,y]=pts[j]
 return `<div class="city"><div class="panorama">${img('s1','','Reims · Irudikapena')}${pts.map(([u,v],r)=>button('pick:'+r,r+1,'spot '+(j===r?'now ':'')+((i?value(r):captures[r]!=null&&captures[r]===answers[0][r])?'marked':''),`style="left:${u}%;top:${v}%" aria-label="${label(r)}"`)).join('')}</div>
 <div class="console"><div class="lens" style="background-image:url(${asset('s1')});background-position:${x}% ${y}%"></div><small>${i?'Lan-eremua':'Kamera'} · 0${j+1}</small><h2>${label(j)}</h2>${options()}${i?'':button('capture',img('o0')+' Atera argazkia','capture',off()+(value(j)?'':' disabled'))}</div></div>`
}
const cut=(n,x,y,w,h,alt='')=>`<span class="cut" style="aspect-ratio:${w}/${h}">${img('p'+n,'',alt).replace('<img','<img style="width:'+100*425/w+'%;left:'+(-x*100/w)+'%;top:'+(-y*100/h)+'%"')}</span>`
const photos=[()=>cut(100,35,57,139,71),()=>cut(98,35,65,108,94),()=>cut(99,262,19,131,102)]
const printPic=k=>k===0?cut(96,164,76,80,54):cut(97,310,25,72,108)
function cinema(){
 if(i===5)return '<div class="twin">'+['Wilson · 1918','Paris · 1919'].map((t,k)=>'<div class="film"><small>'+t+'</small>'+ (k?cut(88,38,38,213,181):img('face1'))+[k,k+2,k+4].map(r=>'<div class="line"><b>'+label(r).split(' · ')[1]+'</b>'+wheel(r,'↻ Hautatu')+'</div>').join('')+'</div>').join('')+'</div>'
 const frame=k=>'<span class="still" style="background-image:url('+asset('frames')+');background-position:'+((k%4)*100/3)+'% '+(Math.floor(k/4)*100/3)+'%"></span>'
 const frames=rows().map((r,k)=>i===4?frame(k):k<4?img('face'+k):String(k+1).padStart(2,'0'))
 return `<div class="project"><div class="film"><small>${i===3?'Paris · 1919':'Wilson · 1918'} &nbsp; ◆ &nbsp; ${j+1} / ${frames.length}</small>
 <div class="projection">${i===3?j<4?img('face'+j):cut(88,36,38,215,179):frame(j)}<h2>${label(j)}</h2></div>${options()}</div>
 <div class="reel">${button('scroll:-1','‹')}${tabs(frames)}${button('scroll:1','›')}</div></div>`
}
function atlasDesk(){
 if(i===6)return '<div class="machine">'+rows().map((r,k)=>`<div><small>${r[0]}</small><div class="dial" style="--spin:${(answers[i][k]??-1)*72}deg">${wheel(k,'↻')}</div></div>`).join('')+'</div>'
 const map=i===7?`<div class="mapWindow">${cut(92,81,59,142,174)}<div id="overlay" style="clip-path:inset(0 ${100-roll}% 0 0)">${cut(92,230,59,142,174)}</div></div><div class="slide">Lehen <input aria-label="Mapak alderatu" type="range" id="roll" value="${roll}"> Gero</div>`:j===0?cut(93,293,46,100,84):j===1?cut(94,291,18,98,110):cut(93,287,136,104,75)
 return `<div class="atlas"><figure>${map}<figcaption>Ikasmateriala · ${i===7?92:j===1?94:93}. or.</figcaption></figure><div>${tabs(rows().map((r,k)=>i===7?['Alsazia','Polonia','Inperioa','Transilvania','Turkia','Printzipioa'][k]:r[0].split(' · ')[0]))}<h2>${label(j)}</h2>${options()}${button('page:'+(i===7?92:j===1?94:93),'⤢ Mapa handitu','more')}</div></div>`
}
function central(){
 if(i===9)return `<div class="exchange"><div>${choices(0).map((t,k)=>button('set:'+j+':'+k,t+'<em></em>','jack',off())).join('')}</div>
 <svg viewBox="0 0 300 94" preserveAspectRatio="none" aria-hidden="true">${answers[i].map((v,k)=>v==null?'':`<path d="M ${50+k*100} 93 C ${50+k*100} 0 ${50+v*100} 100 ${50+v*100} 1" stroke="${['#f5bc50','#7ac3cd','#ed7456'][k]}"/>`).join('')}</svg>
 <div>${rows().map((r,k)=>button('pick:'+k,'<em></em>'+r[0],'source '+(k===j?'now':''),'aria-label="'+r[0]+' · '+(value(k)||'Konektatu')+'"')).join('')}</div></div>`
 if(i===10)return `<div class="phone">${tabs(['01','02','03'])}${img('o3')}${openCall?'<p>«'+label(j)+'»</p>'+button('speak','▷ Entzun','more')+options():button('answer','Hartu deia','gold')}</div>`
 return `<div class="assembly"><div class="chairs">${rows().slice(0,6).map((r,k)=>button('turn:'+k,'<span></span><b>'+r[0]+'</b><small>'+(value(k)||'···')+'</small>','seat s'+answers[i][k],off())).join('')}</div>${[6,7].map(k=>'<div class="line">'+label(k)+wheel(k,'↻ Hautatu')+'</div>').join('')}</div>`
}
const proof=[0,2,0,1,0]
function press(){
 if(i===12)return `<div class="gazette"><small>Inprimatzeko proba &nbsp; ◆ &nbsp; Versailles</small><h2>La Gazette de Reims</h2>${rows().map((r,k)=>'<p>'+r[0]+' '+wheel(k,r[1].split('|')[proof[k]])+'</p>').join('')}<small>Jean Moreau &nbsp; • &nbsp; 1919</small></div>`
 if(i===13)return '<div class="editions">'+['Berliner Blatt','Il Giornale'].map((t,k)=>`<div class="gazette"><small>${k?'Erroma':'Berlin'} · 1919</small><h2>${t}</h2>${wheel(k,'↻ Izenburua')}${button('turn:'+(k+2),value(k+2)?printPic(answers[i][k+2]):img('o4','blankPress')+' Irudia ↻','picture',off())}${wheel(k+4,'↻ Azpititulua')}</div>`).join('')+'</div>'
 return `<div class="gazette redaction"><small>Atzera begira · Gerraosteko interpretazioak</small><div class="inks">${choices(0).map((t,k)=>button('ink:'+k,t,'pen p'+k+(ink===k?' now':''))).join('')}</div>${rows().slice(0,5).map((r,k)=>button('set:'+k+':'+ink,r[0]+(value(k)?' · '+value(k):''),'passage p'+answers[i][k],off())).join('')}<div class="line">${label(5)}${wheel(5,'↻ Ondorioa')}</div></div>`
}
function exhibit(){
 if(i===15)return `<div class="gallery">${tabs(photos.map(f=>f()))}<div class="paper"><small>Paris · 1919 &nbsp; ✦ &nbsp; Birsorkuntza</small><p>«${label(j)}»</p>${options()}</div>${button('elise','Éliseren gutuna ↗','more')}</div>`
 if(i===16)return `<div class="museum"><div class="cases">${[1,2,0].map((n,k)=>button('place:'+k,photos[n]()+'<strong>'+choices(0)[k]+'</strong><span>'+answers[i].slice(0,3).map((v,m)=>v===k?roman[m]:'').join(' ')+'</span>','glass',off())).join('')}</div><div class="pieces">${rows().slice(0,3).map((r,k)=>button('pick:'+k,roman[k]+' · '+r[0],(j===k?'now ':'')+(value(k)?'marked':''),'draggable="true"')).join('')}</div>${[3,4,5].map(k=>'<div class="line">'+label(k)+wheel(k,'↻ Azalpena')+'</div>').join('')}</div>`
 return `<div class="capsule">${tabs(['I','II','III','IV','A','B','C'])}${j<4?img(['o4','~d13','~d16','o8'][j],'relic'):img('o7','relic')}<h2>${label(j)}</h2>${options()}${button('letter','✎ &nbsp; Idatzi gutuna · Aukerakoa','more')}</div>`
}
function draw(focus){
 const work=$('#work'),a=answers[i],num=a.filter((v,r)=>v!=null&&(i!==0||captures[r]===v)).length
 const inner=i<2?panorama():i===2?`<div class="ledger">${tabs(['Giza galerak','Kalte materialak','Maileguak','Zorra'])}${img(['~d13','s1','o6','o8'][j])}<h2>${label(j)}</h2>${options()}</div>`:i<6?cinema():i<9?atlasDesk():i<12?central():i<15?press():exhibit()
 work.innerHTML=inner
 if($('#roll'))$('#roll').oninput=e=>{roll=+e.target.value;$('#overlay').style.clipPath='inset(0 '+(100-roll)+'% 0 0)'}
 $('#count').textContent=names[view].split(' ')[0]+'　◆　'+num+' / '+a.length
 $('#feedback').textContent=flash
 $('#actions').innerHTML=off()?button('advance','Jarraitu →','gold'):button('check',({1:'Hasi lanak',6:'Eragin mekanismoari',12:'Inprimatu',13:'Inprimatu',16:'Ireki erakusketa',17:'Itxi kutxa'})[i]||'Egiaztatu','gold')
 if(focus)document.querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true})
 if($('.reel .now')){const t=$('.reel .tabs'),b=$('.reel .now');t.scrollLeft=b.offsetLeft-t.offsetLeft-t.clientWidth/2+b.clientWidth/2}
}


function speak(){
 const voice=window.speechSynthesis?.getVoices().find(v=>v.lang.startsWith('eu')&&v.localService)
 if(!voice){$('#feedback').textContent='Ez dago euskarazko ahotsik gailuan. Irakurri transkripzioa.';return}
 window.speechSynthesis.cancel()
 const line=new SpeechSynthesisUtterance(label(j));line.voice=voice;line.lang=voice.lang;window.speechSynthesis.speak(line)
}
function assign(r,k,focus){
 if(off()||!choices(r)[k])return
 answers[i][r]=k;flash=''
 if(i===9||i===16)j=(r+1)%3
 if([3,4,10,15].includes(i)){j=answers[i].findIndex(x=>x==null);if(j<0)j=r;openCall=false}
 if(i===10)window.speechSynthesis?.cancel()
 save();draw(focus)
}
function check(){
 if(off())return
 if(answers[i].includes(null)||i===0&&captures.some((v,r)=>v!==answers[0][r])){flash='Osatu eremu guztiak';draw('check');return}
 if(!valid(i)){
  if(embedded&&!teacher&&key)post('attempt',{answers:answers.slice(0,i+1)})
  flash='Berrikusi erantzun guztiak eta saiatu berriro';draw('check');return
 }
 if(!teacher){done=i+1;position=done===18?27:done%3?screen(done):chapter(done/3);save();sync()}
 flash='Atala gaindituta';draw('advance')
 const c=Math.floor(i/3)
 let art=i===1?img('s9','reward','Reims berreraikitzen · Birsorkuntza'):i===16?galleryView():i===13?$('.editions').outerHTML:i===0?'<div class="negatives">'+stagePics.map(([x,y])=>'<span style="background-image:url('+asset('s1')+');background-position:'+x+'% '+y+'%"></span>').join('')+'</div>':img('o'+c,'prize')
 modal('Atala gaindituta',art+'<p>'+(i%3===2?episodes[c][4]:i===1?'Reims · Urte batzuk geroago. Berreraikuntzaren irudikapena.':stages[i][0])+'</p>'+button('advance',i===17?'Ireki kutxa →':'Jarraitu →','gold'),'success')
 if(i===13)dialog.querySelectorAll('.editions button').forEach(b=>b.disabled=true)
}
function showLetter(){
 modal('Etorkizunari gutuna','<p>Zer babestu beharko genuke beste gerra bat saihesteko?</p><textarea maxlength="2000" aria-label="Gutuna" placeholder="Etorkizuneko lagun hori…"></textarea><p>Aukerakoa · Ez da ebaluatzen. Gailu honetan soilik.</p>'+button('close','Itzuli','gold'))
 $('textarea').value=letter
 $('textarea').oninput=e=>{letter=e.target.value;save()}
}
let captures=keys[0].map(()=>null)
$('#back').onclick=()=>embedded?post('exit'):go(0)
$('#home').onclick=()=>go(0)
$('#case').onclick=archive
$('#read').onclick=()=>reader(view<3?80:stages[i][2][0])
$('#retry').onclick=sync
$('#x').onclick=()=>dialog.close()
let dragged=null
document.addEventListener('dragstart',e=>{
 let b=e.target.closest('.pieces button')
 if(b){dragged=+b.dataset.a.split(':')[1];e.dataTransfer.setData('text/plain',label(dragged))}
})
document.addEventListener('dragover',e=>{if(e.target.closest('.glass')&&dragged!==null)e.preventDefault()})
document.addEventListener('drop',e=>{
 let b=e.target.closest('.glass');if(!b||dragged===null)return
 e.preventDefault();assign(dragged,+b.dataset.a.split(':')[1]);dragged=null
})
document.addEventListener('dragend',()=>dragged=null)
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return
 const act=b.dataset.a,[type,p,q]=act.split(':'),r=+p
 switch(type){
 case 'go':return go(r)
 case 'resume':return go(done===18?27:screen(done))
 case 'pick':j=r;openCall=false;window.speechSynthesis?.cancel();break
 case 'turn':return assign(r,((answers[i][r]??(i===12?proof[r]:-1))+1)%choices(r).length,act)
 case 'set':return assign(r,+q,act)
 case 'place':return assign(j,r,act)
 case 'capture':captures[j]=answers[0][j];save();j=(j+1)%6;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#work').animate([{opacity:.25},{opacity:1}],220);break
 case 'answer':openCall=true;break
 case 'speak':return speak()
 case 'ink':ink=r;break
 case 'scroll':j=(j+r+rows().length)%rows().length;break
 case 'check':return check()
 case 'advance':return go(view+1)
 case 'read':return reader(stages[i][2][0])
 case 'page':return reader(r)
 case 'close':return dialog.close()
 case 'letter':return showLetter()
 case 'case':return archive()
 case 'museum':return modal('Bakearen museoa',galleryView(),'success')
 case 'elise':return modal('Éliseren gutuna · 1918',img('~d8','prize')+'<p>«Uniformeak garaiz bidali ditugu. Baina zergatik kobratzen dugu gutxiago? Bihar arduradunarekin hitz egingo dugu denok batera. Gerra amaitzean neure tailerra ireki nahi dut.»</p><p>3. misioa · Birsorkuntza</p>'+button('page:79','79. orrialdea'))
 case 'relic':return modal(episodes[r][0],img('o'+r,'prize')+'<p>'+episodes[r][4]+'</p>'+button('go:'+chapter(r),'Ireki','gold'))
 default:return
 }
 flash='';draw(act)
})
if(!embedded)init('practice',false)

