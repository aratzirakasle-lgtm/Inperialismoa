import {chapters,phases,valid,photos,scenes} from './ww1-m3-data.mjs'
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const asset=n=>'assets/ww1-m3/'+n+'.webp'
const img=(n,alt,cls='')=>'<img class="'+cls+'" src="'+asset(n)+'" alt="'+alt+'">'
const photo=n=>'<button class="print" data-photo="'+n+'">'+img('p'+n,photos[n])+'<span>Handitu ⤢</span></button>'
const btn=(a,t,c='',extra='')=>'<button class="'+c+'" data-act="'+a+'" '+extra+'>'+t+'</button>'
const blank=()=>({a:phases.map(p=>p[4].map(()=>null)),done:0,notes:{},opened:false})
let state=blank(),key,teacher=false,official=false,confirmed=0,busy=false,idx=0,selected=null,layer=0,started=false,storageOK=true
let seq=0
const embedded=parent!==window
function send(action,data={}){if(embedded)parent.postMessage({type:'ww1-m3',action,...data},location.origin)}
function save(){
 if(key)try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch{storageOK=false}
 $('#status').textContent=teacher?'Irakaslearen aurrebista':!storageOK?'Ezin izan da gailuan gorde.':official?'Zerbitzariak baieztatuta':(key?'Gailuan gordeta':'Saio honetan bakarrik')+(embedded?' · '+confirmed+'/18 atal baieztatuta':' · Praktika')
}
function init(scope,preview){
 if(started)return
 started=true;teacher=preview
 key=!teacher&&scope?'ww1:m3:v1:'+scope:null
 if(key)try{
  const d=JSON.parse(localStorage.getItem(key))
  if(d?.a?.length===18&&phases.every((p,i)=>Array.isArray(d.a[i])&&d.a[i].length===p[4].length&&d.a[i].every(v=>v===null||Number.isInteger(v)&&v>=0&&v<(p[1]==='write'?2:(p[5]||p[3]).length)))){
   state.a=d.a;state.opened=!!d.opened
   for(const i of [8,17])if(typeof d.notes?.[i]==='string')state.notes[i]=d.notes[i].slice(0,2000)
   while(state.done<18&&state.done<d.done&&valid(state.done,state.a[state.done]))state.done++
  }
 }catch{}
 save()
 if(!state.opened)cover()
 else if(state.done===18)end()
 else scene(state.done,state.a[state.done].some(v=>v!==null))
}
function nav(c=-1){
 $('nav').innerHTML=chapters.map((v,i)=>btn('go'+i,i+1,i===c?'current':'','aria-label="3.'+(i+1)+' · '+v.title+'" '+(i*3>state.done&&!teacher?'disabled':''))).join('')
}
function pop(title,body){
 $('#inside').innerHTML='<h2 id="modalTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#dismiss').focus()
}
$('#dismiss').onclick=()=>dialog.close()
$('#leave').onclick=()=>embedded?send('exit'):cover()
$('#book').onclick=diary
function cover(){
 nav();main.innerHTML='<section class="cover">'+img('s0',scenes[0])+'<div><small>1917KO URTARRILA · REIMS</small><h1>Urte erabakigarria</h1><p>Gerra laburra izango zela uste genuen. Bi negu igaro dira, eta hirugarrena ere hemen dugu. Etxetik beste gutun bat iritsi zait.</p><i>Jean Moreau</i></div>'+btn('open','Ireki gutun-azala','wax')+'</section>'
}
function diary(){
 pop('Jeanen egunkaria', '<p>1917–1918 · '+Math.floor(state.done/3)+' / 6 oroigarri</p>'+chapters.map((v,i)=>'<article class="entry">'+img('t'+(i+1),scenes[i+1])+'<div><small>3.'+(i+1)+' · '+v.date+'</small><h3>'+v.title+'</h3>'+(state.done>=i*3+3?btn('read'+i,v.sources[v.memory][0],'ink'):'')+(teacher||state.done>=i*3?btn('go'+i,'Ireki →'):'Oraindik itxita')+'</div></article>').join('')+(state.done===18?btn('end','Azken orrialdea','primary'):''))
}
function read(i){
 const c=chapters[i],p=i*3+2
 pop(c.sources[c.memory][0],photo(c.pic)+'<p>'+c.sources[c.memory][1]+'</p>'+(i===1?'<p>'+c.sources[1][1]+'</p>':'')+'<blockquote>'+c.close+'</blockquote>'+(phases[p][1]==='write'?'<p>'+state.a[p].map((n,j)=>phases[p][3][j][n+1]).join(' ')+'</p>':'')+'<p id="myNote"></p>'+btn('diary','← Itzuli egunkarira'))
 $('#myNote').textContent=state.notes[p]||''
}
function scene(i,open=false){
 if(i<0||i>17||(!teacher&&i>state.done))return
 idx=i;selected=null;layer=0
 const n=Math.floor(i/3),c=chapters[n]
 nav(n)
 main.innerHTML='<div class="heading"><div><small>3.'+(n+1)+' · '+c.date+'</small><h1 tabindex="-1">'+c.title+'</h1></div><blockquote>«'+c.voice+'»</blockquote></div>'+
 '<section class="pan '+(n>3?'tall':'')+'">'+img('s'+(n+1),scenes[n+1])+c.objects.map(([title,x,y],j)=>{
 const k=n*3+j
 return btn('phase'+k,'<b>'+(j+1)+'</b><span>'+title+'</span>', 'pin '+(i===k?'active':''),'style="--x:'+x+'%;left:'+x+'%;top:'+y+'%" aria-label="'+(j+1)+'. atala · '+title+'" '+(k>state.done&&!teacher?'disabled':''))
 }).join('')+'</section><div id="desk"></div>'
 window.scrollTo(0,0);$('h1').focus({preventScroll:true})
 if(open)work()
 else $('#desk').innerHTML='<div class="prompt"><small>'+(i%3+1)+'. ATALA</small><h2>'+phases[i][0]+'</h2>'+btn('phase'+i,'Ireki · '+c.objects[i%3][0]+' →','primary')+'</div>'
}
function documents(n){
 const c=chapters[n],pics=idx===13||idx===16?[]:n===2?[2,3,0]:n===4?[7,5]:n===5?[6,8]:[c.pic]
 return '<aside><small>AGIRIAK · BERRERAIKUNTZAK</small><div class="prints">'+pics.map(photo).join('')+'</div>'+
 (n===3?btn('old','1917 · Lehengo telegrama','ink'):'')+
 c.sources.map(([title,t],j)=>'<details '+(j===0?'open':'')+'><summary>'+title+'</summary><p>'+t+'</p></details>').join('')+
 (n===1?btn('old','Ekialdeko telegrama','ink'):'')+'</aside>'
}
function work(){
 const n=Math.floor(idx/3),p=phases[idx]
 $('#desk').innerHTML='<section class="spread">'+documents(n)+'<article class="task"><small>3.'+(n+1)+' &nbsp; / &nbsp; '+(idx%3+1)+'. ATALA</small><h2 tabindex="-1">'+p[0]+'</h2><p>'+p[2]+'</p><div id="board"></div>'+
 ([8,17].includes(idx)?'<label>Gogoeta pertsonala (aukerakoa, gailu honetan bakarrik)<textarea maxlength="2000" rows="2"></textarea></label>':'')+
 '<div class="bar">'+btn('close','↑ Mahaira')+'<strong id="feedback" role="status"></strong>'+btn('check','Egiaztatu erantzunak','primary')+'</div></article></section>'
 const note=$('textarea')
 if(note){note.value=state.notes[idx]||'';note.oninput=()=>{state.notes[idx]=note.value;save()}}
 board()
 if(idx<state.done)passed()
 $('.task h2').focus({preventScroll:true})
 $('#desk').scrollIntoView({block:'start'})
}
function atlas(type){
 const east=type==='east',west=idx===12
 const labels=east?['1914 · Inperioa','1918 · Ituna']:west?['Negua','Udaberria','Uda']:[]
 const caption=east?['Hiru hiriak Errusiar Inperioaren barruan.','Errusiaren agintea murriztu da mendebaldean. Koloreak ukitutako eskualdeak adierazten ditu, ez muga zehatzak.']:['Ekialdetik mendebaldera','Alemaniaren erasoaldia Frantziako iparraldean','Aliatuen erantzuna Amiens inguruan']
 const points=east?[[35,62],[56,39],[68,46]]:[[19.5,67],[84.6,34.6],[86.7,41.4]]
 return '<div class="layers">'+labels.map((v,j)=>btn('layer'+j,v,layer===j?'chosen':'')).join('')+'</div><div class="atlas '+type+' l'+layer+'">'+(east?'<span class="mapname">Baltikoa</span><span class="zone">'+(layer?'Aginte aldaketa':'Errusiar Inperioa')+'</span>':'')+(west?'<b class="place" style="left:'+ [70,45,38][layer]+'%;top:'+ [39,51,46][layer]+'%">'+['←','Frantzia','Amiens'][layer]+'</b>':points.map(([x,y],j)=>btn('pick'+j,'ABC'[j], 'point '+(selected===j?'chosen':''),'aria-label="'+phases[idx][3][j]+'" style="--x:'+x+'%;left:'+x+'%;top:'+y+'%"')).join(''))+'</div><p class="legend">'+(west?caption[layer]:phases[idx][3].slice(0,3).map((v,j)=>'ABC'[j]+' · '+v).join(' &nbsp; ')+(east?'<br>'+caption[layer]:''))+'</p>'
}
function board(focus){
 const [,type,,rows,solution,options]=phases[idx],a=state.a[idx],locked=idx<state.done
 let h=''
 if(['ocean','east'].includes(type)||idx===12)h+=atlas(idx===12?'west':type)
 if(idx===13||idx===16){
  const pair=idx===13?[7,5]:[6,8]
  h+='<div class="viewer">'+pair.map((v,j)=>'<figure>'+photo(v)+'<figcaption>'+(idx===13?['1916 · Lubakiak','1918 · Amiens'][j]:['Compiègne · Sinadura','Reims · Itzulera'][j])+'</figcaption></figure>').join('')+'</div>'
 }
 if(type==='order'){
  h+='<p class="guide">Sakatu agiriak hurrenkeran. Agiri bat ateratzeko, sakatu berriro zerrendan.</p><div class="tickets">'+rows.map((s,i)=>btn('order'+i,s,'slip',a.includes(i)||!a.includes(null)||locked?'disabled':'')).join('')+'</div><ol class="file">'+a.map((v,i)=>'<li>'+btn('remove'+i,v===null?'···':rows[v]+' ↶','',v===null||locked?'disabled':'')+'</li>').join('')+'</ol>'
 }else if(type==='write'){
  h+='<div class="letter">'+rows.map(([t,...opts],j)=>'<div><small>'+t+'</small>'+btn('pick'+j,a[j]===null?'＋ Erantsi pasartea':opts[a[j]],'line '+(selected===j?'chosen':''),locked?'disabled':'')+(selected===j&&!locked?'<div class="tickets">'+opts.map((v,k)=>btn('set'+k,v,'slip')).join('')+'</div>':'')+'</div>').join('')+'<i>Jean Moreau</i></div>'
 }else{
  h+='<p class="guide">Hautatu agiria eta, ondoren, dagokion '+(type==='sort'?'karpeta.':'lotura.')+'</p><div class="links"><div>'+rows.map((v,j)=>btn('pick'+j, (idx===6&&[0,2,3].includes(j)?img('p'+[2,0,0,3][j],photos[[2,0,0,3][j]],'tiny'):'')+(['east','ocean'].includes(type)&&j<3?'ABC'[j]+' · ':'')+v+(a[j]!==null?'<em> ↳ '+options[a[j]]+'</em>':''),'slip '+(selected===j?'chosen':''),'aria-pressed="'+(selected===j)+'" '+(locked?'disabled':''))).join('')+'</div><div class="targets">'+options.map((v,k)=>btn('set'+k,v,type==='sort'?'folder':'target',locked||selected===null||(type==='ocean'||type==='east')&&(selected<3)!==(k<3)?'disabled':'')).join('')+'</div></div>'
 }
 $('#board').innerHTML=h
 if(focus){
  const next=$('#board .links [data-act="'+focus+'"]:enabled')||$('#board [data-act="'+focus+'"]:enabled')
  next?.focus({preventScroll:true})
 }
}
function passed(){
 const c=chapters[Math.floor(idx/3)]
 $('#feedback').textContent='Atala gaindituta.'
 const check=$('[data-act="check"]');check.dataset.act='next';check.textContent=idx%3===2?'Gorde egunkarian →':'Jarraitu →'
 if(idx%3===2)$('.bar').insertAdjacentHTML('beforebegin','<blockquote>'+c.close+'</blockquote>')
}
function sync(){
 if(teacher||!embedded||!key||busy||official)return
 busy=true;const id=++seq
 send('sync',{id,answers:state.a.slice(0,state.done)})
 setTimeout(()=>{if(busy&&seq===id)result(false)},15000)
}
function result(ok){
 busy=false
 if(!ok){$('#status').innerHTML='Zerbitzariaren baieztapenik gabe. '+btn('retry','Saiatu berriro');return}
 save()
 if(official&&$('.ending'))end()
}
function check(){
 const a=state.a[idx]
 if(a.includes(null)){$('#feedback').textContent='Osatu eremu guztiak.';return}
 if(!valid(idx,a)){
  $('#feedback').textContent='Berrikusi erantzun guztiak eta saiatu berriro.'
  if(!teacher&&key&&embedded)send('attempt',{answers:state.a.slice(0,idx+1)})
  return
 }
 if(teacher&&idx>state.done){selected=null;passed();$('#board').inert=true;return}
 state.done=Math.max(state.done,idx+1);selected=null;save();board();passed();nav(Math.floor(idx/3));sync()
}
function end(){
 nav()
 main.innerHTML='<section class="ending">'+img('s7',scenes[7])+'<article><small>1918ko azaroaren 11</small><h1>Isiltasuna</h1><p>Urte luzeak igaro dira. Gaur, azkenean, borrokak amaitu dira.</p><p>Ez dakit zer aurkituko dudan etxera itzultzean. Ez dakit nolakoa izango den bakea.</p><p>Gerra amaitu da. Orain, bakea eraiki behar dugu.</p><i>Jean Moreau</i></article></section><div class="prompt">'+(official?'<b class="stamp" aria-label="3. zigilua">III</b><h2>3. misioa gaindituta</h2>':'<h2>Egunkaria osatuta</h2>'+(embedded&&!teacher?btn('retry','Eskatu zerbitzariaren baieztapena'):'<p>Praktika · zigilu ofizialik gabe</p>'))+'<p>Hurrengo misioa: Bakearen antolaketa</p>'+btn('diary','Itzuli egunkarira','primary')+'</div>'
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.photo!==undefined){
  const n=+b.dataset.photo
  pop('Irudi birsortua',img('p'+n,photos[n],'zoom')+'<p>'+photos[n]+'</p>');return
 }
 const act=b.dataset.act;if(!act)return
 const k=Number(act.match(/\d+$/)?.[0]),a=state.a[idx]
 if(dialog.open)dialog.close()
 if(act==='open')return pop('Reims · 1917ko urtarrila','<p>Jean maitea,</p><p>Gaur tailerreko giltza eman didate. Gogoan al duzu nola egiten zuen kirrinka ateak? Barruan, makina guztiak martxan daude orain. Hurrengo gutunean kontatuko dizut zertan ari garen.</p><i>Élise</i><p>'+btn('start','Ireki Jeanen egunkaria →','primary')+'</p>')
 if(act==='start'){state.opened=true;save();return state.done===18?end():scene(state.done)}
 if(act==='diary')return diary()
 if(act==='end')return end()
 if(act==='retry')return sync()
 if(act==='old')return pop(chapters[0].sources[2][0],'<p>'+chapters[0].sources[2][1]+'</p>')
 if(act.startsWith('read'))return read(k)
 if(act.startsWith('go')){state.opened=true;save();return scene(Math.max(3*k,Math.min(state.done,3*k+2)))}
 if(act.startsWith('phase')){
  if(k===idx && $('#board')){$('#desk').scrollIntoView();$('.task h2').focus({preventScroll:true});return}
  return scene(k,true)
 }
 if(act==='close'){window.scrollTo(0,0);$('.pin.active').focus({preventScroll:true});return}
 if(act==='next')return idx===17?(state.done===18?end():diary()):scene(idx+1)
 if(act.startsWith('layer')){layer=k;return board(act)}
 if(idx<state.done)return
 if(act==='check')return check()
 $('#feedback').textContent=''
 if(act.startsWith('pick')){selected=k;board('set'+(k>=3&&['east','ocean'].includes(phases[idx][1])?3:0))
  if(innerWidth<=760&&$('.targets'))$('.targets').scrollIntoView({block:'nearest'})
  return
}
 if(act.startsWith('set')&&selected!==null){a[selected]=k;selected=null}
 if(act.startsWith('order')){
  if(!a.includes(null))return
  a[a.indexOf(null)]=k
 }
 if(act.startsWith('remove')){a.splice(k,1);a.push(null)}
 save()
 const next=a.indexOf(null)
 board(next===-1?'check':phases[idx][1]==='order'?'order'+phases[idx][3].findIndex((_,j)=>!a.includes(j)):'pick'+next)
 if(next===-1)$('[data-act=check]').focus({preventScroll:true})
})
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||!embedded)return
 const m=e.data
 if(m?.type==='ww1-m3-init'){init(m.scope,m.preview);if(state.done)sync()}
 if(m?.type==='ww1-m3-result'&&m.id===seq){
  if(m.ok){confirmed=m.count;official=m.count===18&&!!m.stamp&&state.done===18}
  result(m.ok)
  if(m.ok&&confirmed<state.done)sync()
 }
})
window.addEventListener('online',()=>{if(state.done>confirmed)sync()})
document.addEventListener('error',e=>{
 const image=e.target
 if(image.tagName!=='IMG'||image.nextElementSibling?.classList.contains('recover'))return
 const again=document.createElement('button')
 again.className='recover';again.textContent='Kargatu irudia berriro'
 again.onclick=event=>{event.stopPropagation();again.remove();image.src=image.src}
 image.after(again)
},true)
if(!embedded)init('practice',false)
