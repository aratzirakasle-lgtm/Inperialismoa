import {feedbackChoice,feedbackGuide} from './m4-feedback.mjs?v=1';
import {connectMission4Room,isTeacherPreview,mission4SubmitMessage,mission4GateActions} from './m4-room-session.mjs';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header,readMission4Progress} from './m4-mission-header.mjs?v=30';
import {FIELDS,CASES,COLUMNS,CARDS,BANK,fresh,restore,verifyWheels,cycle,findCard,putCard,removeCard,verifyMural,exerciseComplete} from './m4-ahotsak.mjs?v=1';
const $=id=>document.getElementById(id);
let session=null,s=fresh(),authorized=false,userId=null,header=null,screen='intro',phase=0,selected=null,dragged=null,feedback='',kind='';
const requested=Number(new URLSearchParams(location.search).get('phase'));
const direct=isTeacherPreview()&&[1,2,3].includes(requested)?requested-1:null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(){try{return restore(JSON.parse(sessionStorage.getItem('m4-ahotsak-v1:'+userId)||'null'))}catch{return fresh()}}
function project(){return {answers:{wheels:s.wheels.map(w=>[...w]),slots:s.slots.map(w=>[...w])},stage:{passed:[...s.passed],screen,phase}}}
function restoreDraft(d,confirmed){s=restore({...d.answers,passed:[!!d.stage?.passed?.[0]||confirmed,!!d.stage?.passed?.[1]||confirmed,confirmed]});selected=null;dragged=null;if(confirmed){go('finish',2);return}const view=d.stage?.screen,p=d.stage?.phase;if(['intro','instructions','gallery'].includes(view)){go(view,0);return}if(['context','machine','mural'].includes(view)&&Number.isInteger(p)&&p>=0&&p<=2&&allowed(p)){go(view,p);return}if(!d.answers){go('intro',0);return}resume()}
function save(){if(session&&!session.preview){session.save();return}try{sessionStorage.setItem('m4-ahotsak-v1:'+userId,JSON.stringify(s))}catch{}}
function button(label,command,extra=''){return '<button type="button" class="action '+extra+'" data-command="'+command+'">'+label+'</button>'}
function art(type,caption=''){
 const china=type==='china',source=china?'m4-ahotsak-china-ref.avif':'m4-ahotsak-america-ref.avif';
 return '<div class="frame historical-frame"><img class="art '+type+'" src="./assets/'+source+'" width="'+(china?203:195)+'" height="'+252+'" alt="'+esc(china?'Boxerren matxinadaren irudikapen didaktikoa':'Ipar Amerikako herri indigenen erresistentziaren irudikapen didaktikoa')+'" decoding="async">'+caption+'</div>'
}
function setNote(text='',type=''){feedback=text;kind=type;const node=$('feedback');if(node){node.textContent=text;node.className='feedback '+type}}
function allowed(p){return [0,1,2].includes(p)&&(session?.preview||p===0||(p===1&&s.passed[0])||(p===2&&s.passed[0]&&s.passed[1]))}
function go(next,p=phase){
 if(!authorized)return;if(['context','machine','mural'].includes(next)&&!allowed(p))return;
 screen=next;phase=p;selected=null;dragged=null;feedback='';kind='';if(session&&!session.preview)session.save();render();window.scrollTo({top:0,behavior:'instant'})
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
 return '<section class="machine-screen scene '+c.art+(passed?' success':'')+'"><div class="machine-title"><span class="title-flourish" aria-hidden="true">❦</span><h2>MEMORIAREN MAKINA</h2><p>'+esc(c.title)+' ('+(phase===0?'1900':'1876')+')</p></div><div class="machine-layout"><aside class="machine-side '+(passed?'good':'')+'">'+(passed?'<div class="success-medallion" aria-hidden="true">✓</div>':'')+'<strong>'+(passed?'ZUZENA!':'ZURE ERRONKA')+'</strong><p>'+(passed?'Gertakaria behar bezala berreraiki duzu.':'Sakatu ◀ edo ▶ gurpil bakoitzean. Bostak zuzen daudenean, sakatu EGIAZTATU.')+'</p><small>'+ (phase===0?'29. diapositiba':'30. diapositiba')+'</small><p class="m4-feedback-context">'+esc(c.context)+'</p><a class="slide-illustration" href="./assets/'+(phase===0?'m4-ahotsak-boxerrak.avif':'m4-ahotsak-littlehorn.avif')+'" target="_blank" rel="noopener">Irudia ikusi ↗</a></aside><div class="machine-body"><div class="wheel-stack">'+FIELDS.map((field,i)=>'<div class="wheel wheel-'+i+' '+(w[i]<0?'empty ':'')+(passed?'verified':'')+'"><button type="button" data-wheel="'+i+'" data-delta="-1" aria-label="'+esc(field+' · Aurreko aukera')+'" '+(passed?'disabled':'')+'><span aria-hidden="true">◀</span></button><div class="wheel-value" aria-live="polite">'+(w[i]<0?'<strong>'+esc(field.toUpperCase())+'</strong>':'<span class="wheel-label">'+esc(field)+'</span><strong>'+esc(c.choices[i][w[i]])+'</strong>')+'</div>'+(passed?'<span class="wheel-tick" aria-label="Zuzena">✓</span>':'<button type="button" data-wheel="'+i+'" data-delta="1" aria-label="'+esc(field+' · Hurrengo aukera')+'"><span aria-hidden="true">▶</span></button>')+'</div>').join('')+'</div><div class="machine-base">'+button(passed?'JARRAITU ›':'EGIAZTATU',passed?'next':'check-wheel',passed?'gold':'')+'</div></div></div>'+noteMarkup()+'</section>'
}
function mural(){
 const verified=s.passed[2],placed=s.slots.flat().filter(Boolean).length;
 const marks=['I','II','III'];
 const artSources=['m4-ahotsak-boxerrak.avif','m4-ahotsak-estampa-imperialista.avif','m4-ahotsak-littlehorn.avif'];
 const cardIcon=card=>'<span class="artifact-icon" aria-hidden="true"><img class="artifact-image" src="./assets/m4-ahotsak-cards/'+card.id+'.svg" width="640" height="480" alt="" draggable="false" decoding="async"></span>';

 const grip='<span class="card-grip" aria-hidden="true">⠿</span>';
 const columnMarkup=COLUMNS.map((c,ci)=>{
  const occupied=s.slots[ci].filter(Boolean).length;
  return '<article class="mural-column '+c.id+'"><header class="mural-column-heading"><img class="mural-illustration" src="./assets/'+artSources[ci]+'" alt="'+(ci===1?'Inperialismoaren botere politiko eta ekonomikoaren irudikapen didaktikoa, adimen artifizialez sortua':'')+'" decoding="async" draggable="false"><span class="mural-engraving" aria-hidden="true"></span><span class="column-index" aria-hidden="true">'+marks[ci]+'</span><h3>'+esc(c.title)+'<small>'+esc(c.subtitle)+'</small></h3><span class="column-count" aria-label="'+occupied+' / '+c.capacity+' kartel">'+(verified?'✓':occupied+' / '+c.capacity)+'</span></header><div class="mural-slots">'+s.slots[ci].map((id,si)=>{
   const card=CARDS.find(x=>x.id===id);
   return '<button type="button" class="mural-slot '+(card?'filled':'empty')+(verified?' verified':'')+(!card&&selected?' drop-ready':'')+'" data-column="'+ci+'" data-slot="'+si+'" '+(card?'data-card="'+id+'" draggable="'+String(!verified)+'"':'')+' aria-label="'+esc(c.title+' · '+(si+1)+'. tokia · '+(card?card.text:'Hutsik'))+'" aria-pressed="'+String(!!card&&selected===id)+'" '+(verified?'disabled':'')+'>'+(card?cardIcon(card)+'<span class="plaque-text">'+esc(card.text)+'</span>'+(verified?'<span class="slot-tick" aria-hidden="true">✓</span>':grip):'<span class="slot-plus" aria-hidden="true">+</span><span class="slot-label">Jarri kartela</span>')+'</button>'
  }).join('')+'</div></article>'
 }).join('');
 const bank='<div class="mural-tray" '+(verified?'hidden':'')+'><div class="tray-heading"><div><strong>ERAKUSKETAKO KARTELAK</strong><small>Arrastatu edo hautatu kartel bat eta sakatu dagokion hutsunea.</small></div><span class="tray-remaining">'+(8-placed)+' / 8 gelditzen dira</span></div><div class="card-bank">'+BANK.map(id=>{const card=CARDS.find(c=>c.id===id),used=!!findCard(s,id);return '<button type="button" class="cartela '+(used?'used':'')+'" data-bank="'+id+'" data-card="'+id+'" draggable="'+String(!used)+'" aria-pressed="'+String(selected===id)+'" '+(used?'disabled aria-hidden="true"':'')+'>'+cardIcon(card)+'<span class="plaque-text">'+esc(card.text)+'</span>'+grip+'</button>'}).join('')+'</div></div>';
 return '<section class="mural scene mural-modern mural-gallery '+(verified?'mural-complete':'')+'"><div class="mural-hero"><img class="mural-hero-art left" src="./assets/m4-ahotsak-china-ref.avif" alt="" draggable="false"><img class="mural-hero-art right" src="./assets/m4-ahotsak-america-ref.avif" alt="" draggable="false"><div class="mural-heading"><span class="kicker">3. FASEA · ALDERAKETA</span><h2>Erresistentziarako bultzada bera</h2><p>Hautatu kartel bat eta sakatu hutsunea (edo arrastatu). Oker badago, hautatu berriro kartela eta aldatu lekuz.</p></div></div><div class="mural-progress"><span><strong>'+placed+' / 8</strong> '+(verified?'kartel egiaztatuta':'kartel kokatuta')+'</span><div class="mural-progress-track" role="progressbar" aria-label="Kokatutako kartelak" aria-valuemin="0" aria-valuemax="8" aria-valuenow="'+placed+'"><span style="width:'+(placed/8*100)+'%"></span></div></div><div class="mural-columns">'+columnMarkup+'</div>'+bank+(verified?'<div class="mural-confirmation">'+noteMarkup()+'<div class="actions">'+button('AMAITU ›','finish','gold')+'</div></div>':noteMarkup()+'<div class="actions">'+button('GARBITU','clear-mural','gold')+button('EGIAZTATU ✓','check-mural')+'</div>')+'</section>'
}
function finish(){
 const count=session&&!session.preview?6:readMission4Progress(sessionStorage,userId).size,all=count===6&&exerciseComplete(s)&&(session?.preview||session?.confirmed);
 return '<section class="panel finish-stage scene"><div class="award-layout"><h2 class="award-heading">6. ISILARAZI GABEKO AHOTSAK</h2><img class="award-medal" src="./assets/m4-ahotsak-award.svg" alt="" width="800" height="800"><div class="award-banner">✓ ARIKETA GAINDITUTA</div><article class="paper award-paper"><p>Inperialismoaren menpeko herriek ez zuten menderatzea erresistentziarik gabe onartu. Antolatu eta aurre egin zioten. Haien ahotsak ez ziren isilarazi.</p><div class="mission-ribbon">'+(all?'4. MISIOA GAINDITUTA':'4. MISIOA')+'</div><p class="count">'+count+' / 6 ariketa gaindituta</p></article><div class="actions award-actions">'+(all?'<a class="action green" href="'+(session?.route(7)||'./inperioen-itzalak-amaiera.html?preview=1&v=1')+'">IV. ZIGILUA ETA DOMINA ›</a>':'')+'<a class="action gold" href="'+(session?.home||'./index.html?teacherpanel=1#mission4')+'">NIRE AURRERAPENA</a>'+button('TALDEEN AURRERAPENA','team-progress','gold')+'<a class="action" href="'+(session?.home||'./index.html?teacherpanel=1#mission4')+'">MUSEORA ITZULI ›</a></div></div></section>'
}
function render(){
 paintNav();const map={intro,instructions,gallery,context,machine,mural,finish};
 $('screen').dataset.screen=screen;$('screen').innerHTML=map[screen]();
 if(screen==='machine'){for(const [i,w] of s.wheels[phase].entries()){const node=$('screen').querySelector('.wheel-'+i+' .wheel-value');feedbackChoice(node,w<0?null:w===CASES[phase].answer[i],{label:FIELDS[i]+(w<0?'':' · '+CASES[phase].choices[i][w]),fill:true})}}
 if(screen==='mural'){for(const node of $('screen').querySelectorAll('.mural-slot[data-card]')){const card=CARDS.find(c=>c.id===node.dataset.card);feedbackChoice(node,card.column===COLUMNS[+node.dataset.column].id,{label:node.getAttribute('aria-label')})}}
 if(screen==='mural'&&s.passed[2]){setNote('✓ ERRONKA GAINDITUTA! Bi erresistentzien antzekotasunak eta desberdintasunak identifikatu dituzu.','good');if(!exerciseComplete(s))setNote('✓ Murala osatuta. Ariketa osoa gainditzeko, aurreko bi faseak ere osatu.','good')}
}
function checkWheel(){
 if(s.passed[phase])return;
 if(s.wheels[phase].some(v=>v<0)){setNote('Bost gurpilak doitu behar dituzu.','bad');return}
 const ok=verifyWheels(phase,s.wheels[phase]);session?.observeCheck?.(ok);
 if(!ok){setNote('Berrikusi gorriz dauden gurpilak. Berrikusi '+(phase===0?'29.':'30.')+' diapositiba.','bad');return}
 s.passed[phase]=true;save();if(exerciseComplete(s))header?.setComplete(true);
 feedback='';kind='';render()
}
async function checkMural(){
 if(s.passed[2])return;if(s.slots.flat().some(v=>v===null)){setNote('Jarri zortzi kartelak dagokien tokian.','bad');return}
 if(session&&!session.preview){const result=await session.submit();if(result!=='completed'){setNote(mission4SubmitMessage(result),'bad');return}}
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
  case 'check-wheel':checkWheel();break;case 'next':if(phase===0)go('context',1);else if(session?.preview||s.passed[0]&&s.passed[1])go('mural',2);else go('context',0);break;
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
$('restart').addEventListener('click',()=>{if(!authorized||session?.confirmed||!window.confirm('Ariketa berrabiarazi?'))return;s=fresh();save();header?.setComplete(false);go('intro',0)});
function deny(message='Ezin izan da ariketa ireki. Egiaztatu saioa eta baimena.'){session?.dispose();session=null;authorized=false;header?.destroy();header=null;$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent=message+' ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli · Saioa hasi';$('gate').append(a);mission4GateActions($('gate'))}
async function init(){try{session=await connectMission4Room(6,{project,restore:restoreDraft,onDeny:deny});userId=session.userId;header=session.header;authorized=true;$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;feedbackGuide($('m4-header-host'),'29–30. diapositibak · Doitu gurpilak geziekin. Muralean hautatu kartela eta sakatu dagokion hutsunea.');if(!session.preview){session.apply();return}s=read();if(exerciseComplete(s))header?.setComplete(true);if(direct!==null)go(direct===2?'mural':'machine',direct);else if(s.passed.some(Boolean)||s.wheels.some(w=>w.some(v=>v>=0))||s.slots.flat().some(Boolean))go('gallery');else render()}catch(e){console.error('Ahotsak:',e);deny('Ezin izan da ariketa ireki. Egiaztatu saioa.')}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
