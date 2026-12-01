import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header,readMission4Progress} from './m4-mission-header.mjs?v=29';
import {FIELDS,CASES,COLUMNS,CARDS,BANK,fresh,restore,verifyWheels,cycle,findCard,putCard,removeCard,verifyMural,exerciseComplete} from './m4-ahotsak.mjs?v=1';
const $=id=>document.getElementById(id);
let s=fresh(),authorized=false,userId=null,header=null,screen='intro',phase=0,selected=null,dragged=null,feedback='',kind='';
const requested=Number(new URLSearchParams(location.search).get('phase'));
const direct=[1,2,3].includes(requested)?requested-1:null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(){try{return restore(JSON.parse(sessionStorage.getItem('m4-ahotsak-v1:'+userId)||'null'))}catch{return fresh()}}
function save(){try{sessionStorage.setItem('m4-ahotsak-v1:'+userId,JSON.stringify(s))}catch{}}
function button(label,command,extra=''){return '<button type="button" class="action '+extra+'" data-command="'+command+'">'+label+'</button>'}
function art(type,caption=''){
 const china=type==='china',source=china?'m4-ahotsak-china-ref.avif':'m4-ahotsak-america-ref.avif';
 return '<div class="frame historical-frame"><img class="art '+type+'" src="./assets/'+source+'" width="'+(china?203:195)+'" height="'+252+'" alt="'+esc(china?'Boxerren matxinadaren irudikapen didaktikoa':'Ipar Amerikako herri indigenen erresistentziaren irudikapen didaktikoa')+'" decoding="async">'+caption+'</div>'
}
function setNote(text='',type=''){feedback=text;kind=type;const node=$('feedback');if(node){node.textContent=text;node.className='feedback '+type}}
function allowed(p){return p===0||direct===p||(p===1&&s.passed[0])||(p===2&&s.passed[0]&&s.passed[1])}
function go(next,p=phase){
 if(!authorized)return;if(['context','machine','mural'].includes(next)&&!allowed(p))return;
 screen=next;phase=p;selected=null;dragged=null;feedback='';kind='';render();window.scrollTo({top:0,behavior:'instant'})
}
function paintNav(){
 const visible=['gallery','context','machine','mural','finish'].includes(screen);$('phase-nav').hidden=!visible;
 $('preview-note').hidden=direct===null||!visible||direct===0||s.passed.slice(0,direct).every(Boolean);
 for(const b of $('phase-nav').querySelectorAll('button')){
  const p=+b.dataset.phase,current=visible&&screen!=='gallery'&&p===phase;
  b.classList.toggle('active',current);b.classList.toggle('passed',s.passed[p]);b.disabled=!allowed(p);b.querySelector('i').textContent=s.passed[p]?'✓':!allowed(p)?'🔒':'';
  if(current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
}
function noteMarkup(){return '<p id="feedback" role="status" aria-live="polite" class="feedback '+kind+'">'+esc(feedback)+'</p>'}
function intro(){
 return '<section class="panel intro-layout scene"><div class="opening"><div class="opening-kicker">4. MISIOA<br><span>INPERIALISMOAREN AURKAKO ERRESISTENTZIAK</span></div><article class="paper intro-card"><h2>6. ISILARAZI GABEKO<br> AHOTSAK</h2><p class="ornament">❧ ─── ❦ ─── ❧</p><p>Bi herri, borroka bat:<br>menderatzearen aurkako erresistentzia.</p></article><div class="actions">'+button('HASI ›','instructions')+'</div></div></section>'
}
function instructions(){
 return '<section class="panel instruction-scene scene"><article class="paper instructions"><div class="ornament">❦ ─── ❦</div><h2>ERRONKA</h2><p>Inperialismoaren aurkako bi erresistentzia ikertu eta haien historia berreraiki memoriaren makinarekin.</p><div class="mission-ribbon">ZURE MISIOA</div><ol><li>Boxerren matxinada berreraiki (Txina, 1900).</li><li>Little Big Horneko gudua aztertu (Ipar Amerika, 1876).</li><li>Bi erresistentzien alderaketa-murala osatu.</li></ol></article><div class="metadata"><span>◷ Iraupena<br><b>25 min</b></span><span>Zailtasuna<br><b>★★★★★</b></span><span>Faseak<br><b>3</b></span><span>Apunteak<br><b>29–30. diap.</b></span></div><div class="actions">'+button('HASI ›','gallery','gold')+'</div></section>'
}
function gallery(){
 return '<section class="panel gallery-scene scene"><h2 class="gallery-title">6. ISILARAZI GABEKO AHOTSAK<small>Erresistentziaren bi agertoki</small></h2><div class="gallery">'+CASES.map((c,p)=>(p===1?'<div class="gallery-machine"><img src="./assets/m4-ahotsak-disc.svg" alt="" width="900" height="1000"><div>MEMORIAREN<br> MAKINA</div></div>':'')+'<button type="button" class="frame historical-frame '+(s.passed[p]?'passed':'')+'" data-context="'+p+'" '+(!allowed(p)?'disabled':'')+'><span class="caption">'+esc(c.title.toUpperCase())+'<small>'+ (p===0?'Txina, 1900':'Ipar Amerika, 1876')+(s.passed[p]?' ✓':'')+'</small></span><img class="art '+c.art+'" src="./assets/'+(p===0?'m4-ahotsak-china-ref.avif':'m4-ahotsak-america-ref.avif')+'" alt="" decoding="async"></button>').join('')+'</div><div class="actions">'+button('JARRAITU ›','resume','gold')+'</div></section>'
}
function context(){
 const c=CASES[phase];return '<section class="panel context-layout scene">'+art(c.art)+'<article class="paper context-copy"><b>'+String(phase+1)+'. FASEA</b><h2>'+esc(c.title)+'<small>('+(phase===0?'1900':'1876')+')</small></h2><p>'+esc(c.context)+'</p><div class="context-task"><strong>ZURE ERRONKA</strong><p>'+esc(c.task)+'</p></div><div class="actions">'+button('MAKINARA ›','machine','gold')+'</div><a class="slide-illustration" href="./assets/'+(phase===0?'m4-ahotsak-boxerrak.avif':'m4-ahotsak-littlehorn.avif')+'" target="_blank" rel="noopener">'+(phase===0?'29.':'30.')+' diapositibako irudia ↗</a></article></section>'
}
function machine(){
 const c=CASES[phase],passed=s.passed[phase],w=s.wheels[phase];
 return '<section class="machine-screen scene '+c.art+(passed?' success':'')+'"><div class="machine-title"><span class="title-flourish" aria-hidden="true">❦</span><h2>MEMORIAREN MAKINA</h2><p>'+esc(c.title)+' ('+(phase===0?'1900':'1876')+')</p></div><div class="machine-layout"><aside class="machine-side '+(passed?'good':'')+'">'+(passed?'<div class="success-medallion" aria-hidden="true">✓</div>':'')+'<strong>'+(passed?'ZUZENA!':'ZURE ERRONKA')+'</strong><p>'+(passed?'Gertakaria behar bezala berreraiki duzu.':'Doitu gurpil bakoitza aukera zuzenarekin eta sakatu EGIAZTATU.')+'</p><small>'+ (phase===0?'29. diapositiba':'30. diapositiba')+'</small></aside><div class="machine-body"><div class="wheel-stack">'+FIELDS.map((field,i)=>'<div class="wheel wheel-'+i+' '+(w[i]<0?'empty ':'')+(passed?'verified':'')+'"><button type="button" data-wheel="'+i+'" data-delta="-1" aria-label="'+esc(field+' · Aurreko aukera')+'" '+(passed?'disabled':'')+'><span aria-hidden="true">◀</span></button><div class="wheel-value" aria-live="polite">'+(w[i]<0?'<strong>'+esc(field.toUpperCase())+'</strong>':'<span class="wheel-label">'+esc(field)+'</span><strong>'+esc(c.choices[i][w[i]])+'</strong>')+'</div>'+(passed?'<span class="wheel-tick" aria-label="Zuzena">✓</span>':'<button type="button" data-wheel="'+i+'" data-delta="1" aria-label="'+esc(field+' · Hurrengo aukera')+'"><span aria-hidden="true">▶</span></button>')+'</div>').join('')+'</div><div class="machine-base">'+button(passed?'JARRAITU ›':'EGIAZTATU',passed?'next':'check-wheel',passed?'gold':'')+'</div></div></div>'+noteMarkup()+'</section>'
}
function mural(){
 const verified=s.passed[2],placed=s.slots.flat().filter(Boolean).length;
 const marks=['I','II','III'];
 const artSources=['m4-ahotsak-boxerrak.avif','m4-ahotsak-connection.svg','m4-ahotsak-littlehorn.avif'];
 const icons={
  pekin:'<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.4"/>',
  year:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3m-10 3h3"/>',
  expel:'<path d="M10 4H4v16h6M10 12h11m-5-5 5 5-5 5"/>',
  resist:'<path d="M12 3 3.5 6v6c0 4 3.4 7 8.5 9 5.1-2 8.5-5 8.5-9V6Z"/><path d="M8 12l3 3 5-6"/>',
  organise:'<circle cx="12" cy="6" r="3"/><circle cx="5" cy="11" r="2.4"/><circle cx="19" cy="11" r="2.4"/><path d="M7 21v-3a5 5 0 0 1 10 0v3M2 19v-2a3 3 0 0 1 3-3m17 5v-2a3 3 0 0 0-3-3"/>',
  coalition:'<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m-2-8a6 6 0 0 1 10 5v3"/>',
  land:'<path d="m2 19 7-12 5 8 3-5 5 9ZM9 7l2 3M3 21h18"/><circle cx="18" cy="5" r="2"/>',
  result:'<path d="M4 21h16M8 21v-6m8 6v-6M5 3h14v5a7 7 0 0 1-14 0ZM5 5H2v2a4 4 0 0 0 4 4m13-6h3v2a4 4 0 0 1-4 4"/>'
 };
 const cardIcon=card=>'<span class="artifact-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+icons[card.id]+'</svg></span>';

 const grip='<span class="card-grip" aria-hidden="true">⠿</span>';
 const columnMarkup=COLUMNS.map((c,ci)=>{
  const occupied=s.slots[ci].filter(Boolean).length;
  return '<article class="mural-column '+c.id+'"><header class="mural-column-heading"><img class="mural-illustration" src="./assets/'+artSources[ci]+'" alt="" decoding="async" draggable="false"><span class="mural-engraving" aria-hidden="true"></span><span class="column-index" aria-hidden="true">'+marks[ci]+'</span><h3>'+esc(c.title)+'<small>'+esc(c.subtitle)+'</small></h3><span class="column-count" aria-label="'+occupied+' / '+c.capacity+' kartel">'+(verified?'✓':occupied+' / '+c.capacity)+'</span></header><div class="mural-slots">'+s.slots[ci].map((id,si)=>{
   const card=CARDS.find(x=>x.id===id);
   return '<button type="button" class="mural-slot '+(card?'filled':'empty')+(verified?' verified':'')+(!card&&selected?' drop-ready':'')+'" data-column="'+ci+'" data-slot="'+si+'" '+(card?'data-card="'+id+'" draggable="'+String(!verified)+'"':'')+' aria-label="'+esc(c.title+' · '+(si+1)+'. tokia · '+(card?card.text:'Hutsik'))+'" aria-pressed="'+String(!!card&&selected===id)+'" '+(verified?'disabled':'')+'>'+(card?cardIcon(card)+'<span class="plaque-text">'+esc(card.text)+'</span>'+(verified?'<span class="slot-tick" aria-hidden="true">✓</span>':grip):'<span class="slot-plus" aria-hidden="true">+</span><span class="slot-label">Jarri kartela</span>')+'</button>'
  }).join('')+'</div></article>'
 }).join('');
 const bank='<div class="mural-tray" '+(verified?'hidden':'')+'><div class="tray-heading"><div><strong>ERAKUSKETAKO KARTELAK</strong><small>Arrastatu edo hautatu kartel bat eta sakatu dagokion hutsunea.</small></div><span class="tray-remaining">'+(8-placed)+' / 8 gelditzen dira</span></div><div class="card-bank">'+BANK.map(id=>{const card=CARDS.find(c=>c.id===id),used=!!findCard(s,id);return '<button type="button" class="cartela '+(used?'used':'')+'" data-bank="'+id+'" data-card="'+id+'" draggable="'+String(!used)+'" aria-pressed="'+String(selected===id)+'" '+(used?'disabled aria-hidden="true"':'')+'>'+cardIcon(card)+'<span class="plaque-text">'+esc(card.text)+'</span>'+grip+'</button>'}).join('')+'</div></div>';
 return '<section class="mural scene mural-modern mural-gallery '+(verified?'mural-complete':'')+'"><div class="mural-heading"><span class="kicker">3. FASEA · ALDERAKETA</span><h2>Erresistentziarako bultzada bera</h2><p>Osatu alderaketa-murala, kartel bakoitza dagokion lekura arrastatuz.</p></div><div class="mural-progress"><span><strong>'+placed+' / 8</strong> '+(verified?'kartel egiaztatuta':'kartel kokatuta')+'</span><div class="mural-progress-track" role="progressbar" aria-label="Kokatutako kartelak" aria-valuemin="0" aria-valuemax="8" aria-valuenow="'+placed+'"><span style="width:'+(placed/8*100)+'%"></span></div></div><div class="mural-columns">'+columnMarkup+'</div>'+bank+(verified?'<div class="mural-confirmation">'+noteMarkup()+'<div class="actions">'+button('AMAITU ›','finish','gold')+'</div></div>':noteMarkup()+'<div class="actions">'+button('GARBITU','clear-mural','gold')+button('EGIAZTATU ✓','check-mural')+'</div>')+'</section>'
}
function finish(){
 const count=readMission4Progress(sessionStorage,userId).size,all=count===6&&exerciseComplete(s);
 return '<section class="panel finish-stage scene"><div class="award-layout"><h2 class="award-heading">6. ISILARAZI GABEKO AHOTSAK</h2><img class="award-medal" src="./assets/m4-ahotsak-award.svg" alt="" width="800" height="800"><div class="award-banner">✓ ARIKETA GAINDITUTA</div><article class="paper award-paper"><p>Inperialismoaren menpeko herriek ez zuten menderatzea erresistentziarik gabe onartu. Antolatu eta aurre egin zioten. Haien ahotsak ez ziren isilarazi.</p><div class="mission-ribbon">'+(all?'4. MISIOA GAINDITUTA':'4. MISIOA')+'</div><p class="count">'+count+' / 6 ariketa gaindituta</p></article><div class="actions award-actions"><a class="action gold" href="./index.html?teacherpanel=1#mission4">NIRE AURRERAPENA</a>'+button('TALDEEN AURRERAPENA','team-progress','gold')+'<a class="action" href="./index.html?teacherpanel=1#mission4">MUSEORA ITZULI ›</a></div></div></section>'
}
function render(){
 paintNav();const map={intro,instructions,gallery,context,machine,mural,finish};
 $('screen').dataset.screen=screen;$('screen').innerHTML=map[screen]();
 if(screen==='mural'&&s.passed[2]){setNote('✓ ERRONKA GAINDITUTA! Bi erresistentzien antzekotasunak eta desberdintasunak identifikatu dituzu.','good');if(!exerciseComplete(s))setNote('✓ Murala osatuta. Ariketa osoa gainditzeko, aurreko bi faseak ere osatu.','good')}
}
function checkWheel(){
 if(s.passed[phase])return;
 if(s.wheels[phase].some(v=>v<0)){setNote('Bost gurpilak doitu behar dituzu.','bad');return}
 if(!verifyWheels(phase,s.wheels[phase])){setNote('Daturen bat ez da zuzena. Berrikusi '+(phase===0?'29.':'30.')+' diapositiba.','bad');return}
 s.passed[phase]=true;save();if(exerciseComplete(s))header?.setComplete(true);
 feedback='';kind='';render()
}
function checkMural(){
 if(s.passed[2])return;if(s.slots.flat().some(v=>v===null)){setNote('Jarri zortzi kartelak dagokien tokian.','bad');return}
 if(!verifyMural(s.slots)){setNote('Kartelen bat ez dago dagokion zutabean. Berrikusi bi diapositibak.','bad');return}
 s.passed[2]=true;selected=null;save();if(exerciseComplete(s))header?.setComplete(true);render()
}
function place(id,c,i){
 if(!authorized||screen!=='mural'||!allowed(2))return;if(putCard(s,id,c,i)){selected=null;dragged=null;feedback='';kind='';save();render()}
}
function resume(){const p=s.passed.findIndex(x=>!x);if(p<0&&exerciseComplete(s))go('finish',2);else if(p===2)go('mural',2);else go('context',Math.max(0,p))}
$('phase-nav').addEventListener('click',e=>{const b=e.target.closest('button[data-phase]');if(!b||b.disabled)return;const p=+b.dataset.phase;go(p===2?'mural':'context',p)});
$('screen').addEventListener('click',e=>{
 if(!authorized)return;
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.context!==undefined){go('context',+b.dataset.context);return}
 if(b.dataset.wheel!==undefined&&screen==='machine'){if(cycle(s,phase,+b.dataset.wheel,+b.dataset.delta)){save();feedback='';kind='';render();$('screen').querySelector('[data-wheel="'+b.dataset.wheel+'"][data-delta="'+b.dataset.delta+'"]')?.focus({preventScroll:true})}return}
 if(screen==='mural'&&!s.passed[2]){
  if(b.dataset.bank){selected=selected===b.dataset.bank?null:b.dataset.bank;render();return}
  if(b.dataset.column!==undefined){const c=+b.dataset.column,i=+b.dataset.slot,id=s.slots[c][i];if(selected){if(selected===id){selected=null;render()}else place(selected,c,i)}else if(id){selected=id;render()}else setNote('Lehenik, hautatu beheko kartel bat.');return}
 }
 switch(b.dataset.command){
  case 'instructions':go('instructions');break;case 'gallery':go('gallery');break;case 'resume':resume();break;case 'machine':go('machine');break;
  case 'check-wheel':checkWheel();break;case 'next':if(phase===0)go('context',1);else if(s.passed[0]&&s.passed[1])go('mural',2);else go('context',0);break;
  case 'clear-mural':s.slots=fresh().slots;selected=null;save();feedback='';kind='';render();break;case 'check-mural':checkMural();break;
  case 'finish':if(exerciseComplete(s))go('finish',2);else resume();break;
  case 'team-progress':document.querySelector('.m4-mission-header .m3-class-toggle')?.click();break;
 }
});
$('screen').addEventListener('dragstart',e=>{const el=e.target.closest('[data-card]');if(!authorized||screen!=='mural'||s.passed[2]||!el||el.disabled)return;dragged=el.dataset.card;e.dataTransfer.setData('text/plain',dragged);e.dataTransfer.effectAllowed='move'});
$('screen').addEventListener('dragover',e=>{const slot=e.target.closest('[data-slot]'),bank=e.target.closest('.card-bank');if(!dragged||s.passed[2]||(!slot&&!bank))return;e.preventDefault();e.dataTransfer.dropEffect='move';slot?.classList.add('drag-over')});
$('screen').addEventListener('dragleave',e=>e.target.closest('[data-slot]')?.classList.remove('drag-over'));
$('screen').addEventListener('drop',e=>{if(!dragged||s.passed[2])return;const slot=e.target.closest('[data-slot]'),bank=e.target.closest('.card-bank');if(!slot&&!bank)return;e.preventDefault();const id=dragged;dragged=null;if(slot)place(id,+slot.dataset.column,+slot.dataset.slot);else if(removeCard(s,id)){selected=null;save();render()}});
$('screen').addEventListener('dragend',()=>{dragged=null;for(const el of $('screen').querySelectorAll('.drag-over'))el.classList.remove('drag-over')});
$('screen').addEventListener('keydown',e=>{if(e.key==='Delete'&&screen==='mural'&&!s.passed[2]){const id=e.target.closest('[data-slot]')?.dataset.card;if(id&&removeCard(s,id)){e.preventDefault();selected=null;save();render()}}});
$('restart').addEventListener('click',()=>{if(!authorized||!window.confirm('Ariketa berrabiarazi?'))return;s=fresh();save();header?.setComplete(false);go('intro',0)});
function deny(message='Irakaslearen saioa behar da.'){authorized=false;header?.destroy();header=null;$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent=message+' ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli · Saioa hasi';$('gate').append(a)}
async function init(){
 try{
 if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('preview only');
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('session');
 const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();if(pe||profile?.role!=='teacher')throw Error('role');
 userId=user.id;s=read();authorized=true;db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')deny()});
 header=mountMission4Header($('m4-header-host'),6,userId);if(exerciseComplete(s))header?.setComplete(true);
 $('gate').hidden=true;$('room').hidden=false;$('room').inert=false;
 if(direct!==null)go(direct===2?'mural':'context',direct);else if(s.passed.some(Boolean)||s.wheels.some(w=>w.some(v=>v>=0))||s.slots.flat().some(Boolean))go('gallery');else render();
 }catch(e){console.error('Ahotsak preview:',e);deny('Ezin izan da ariketa ireki. Egiaztatu irakaslearen saioa.')}
}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
