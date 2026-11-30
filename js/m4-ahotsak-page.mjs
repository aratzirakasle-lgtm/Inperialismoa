import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header,readMission4Progress} from './m4-mission-header.mjs?v=28';
import {FIELDS,CASES,COLUMNS,CARDS,BANK,fresh,restore,verifyWheels,cycle,findCard,putCard,removeCard,verifyMural,exerciseComplete} from './m4-ahotsak.mjs?v=1';
const $=id=>document.getElementById(id);
let s=fresh(),authorized=false,userId=null,header=null,screen='intro',phase=0,selected=null,dragged=null,feedback='',kind='';
const requested=Number(new URLSearchParams(location.search).get('phase'));
const direct=[1,2,3].includes(requested)?requested-1:null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(){try{return restore(JSON.parse(sessionStorage.getItem('m4-ahotsak-v1:'+userId)||'null'))}catch{return fresh()}}
function save(){try{sessionStorage.setItem('m4-ahotsak-v1:'+userId,JSON.stringify(s))}catch{}}
function button(label,command,extra=''){return '<button type="button" class="action '+extra+'" data-command="'+command+'">'+label+'</button>'}
function art(type,caption=''){return '<div class="frame"><div class="art '+type+'" role="img" aria-label="'+esc(type==='china'?'Boxerren matxinadaren irudikapena':'Ipar Amerikako herri indigenen erresistentziaren irudikapena')+'"></div>'+caption+'</div>'}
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
  b.classList.toggle('active',current);b.classList.toggle('passed',s.passed[p]);b.disabled=!allowed(p);b.querySelector('i').textContent=s.passed[p]?'✓':'';
  if(current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
}
function noteMarkup(){return '<p id="feedback" role="status" aria-live="polite" class="feedback '+kind+'">'+esc(feedback)+'</p>'}
function intro(){return '<section class="panel intro-layout">'+art('china')+'<article class="paper intro-card"><span class="kicker">INPERIALISMOAREN MUSEOA</span><h2>ISILARAZI GABEKO AHOTSAK</h2><p class="ornament">✦ ❦ ✦</p><p>Bi erresistentzia, bi testuinguru.<br>Inperialismoaren aurrean, herriek ez zuten isilik geratu nahi.</p><p class="small">29. eta 30. diapositibak · Hiru fase</p>'+button('HASI ›','instructions','gold')+'</article>'+art('america')+'</section>'}
function instructions(){return '<section class="panel"><article class="paper instructions"><div class="ornament">✦ ❦ ✦</div><h2>ERRONKA</h2><p>Inperialismoaren aurkako bi erresistentzia aztertuko dituzue. Erabili memoriaren makina eta osatu amaierako murala.</p><ol><li>Boxerren matxinadaren bost datuak berreraiki.</li><li>Little Big Horneko guduaren bost datuak berreraiki.</li><li>Bi erresistentzien antzekotasunak eta desberdintasunak alderatu, kartelak arrastatuz.</li></ol><div class="metadata"><span>◷ 25 min</span><span>★★★★★</span><span>3 fase</span><span>29–30. diapositibak</span></div><div class="actions">'+button('HASI ›','gallery','gold')+'</div></article></section>'}
function gallery(){return '<section class="panel"><h2 class="gallery-title">ERRESISTENTZIAREN BI AGERTOKI</h2><div class="gallery">'+CASES.map((c,p)=>(p===1?'<div class="machine-medal" aria-hidden="true"><span>✦</span></div>':'')+'<button type="button" class="frame '+(s.passed[p]?'passed':'')+'" data-context="'+p+'" '+(!allowed(p)?'disabled':'')+'><span class="art '+c.art+'" aria-hidden="true"></span><span class="caption">'+esc(c.title)+(s.passed[p]?' ✓':'')+'</span></button>').join('')+'</div><p class="gallery-note">MEMORIAREN MAKINA · Bi agertoki eta amaierako murala</p><div class="actions">'+button('JARRAITU ›','resume','gold')+'</div></section>'}
function context(){const c=CASES[phase];return '<section class="panel context-layout">'+art(c.art)+'<article class="paper context-copy"><b>'+String(phase+1)+'. FASEA</b><h2>'+esc(c.title)+'</h2><p>'+esc(c.context)+'</p><div class="context-task"><strong>ZURE ERRONKA</strong><p>'+esc(c.task)+'</p></div><div class="actions">'+button('MAKINARA ›','machine','gold')+'</div></article></section>'}
function machine(){const c=CASES[phase],passed=s.passed[phase],w=s.wheels[phase];return '<section class="machine-screen"><div class="machine-title"><h2>MEMORIAREN MAKINA</h2><p>'+esc(c.title)+'</p></div><div class="machine-layout"><aside class="paper machine-side"><strong>'+ (passed?'✓ ZUZENA!':'ZURE ERRONKA')+'</strong><p>'+(passed?'Gertakaria behar bezala berreraiki duzu.':'Doitu bost gurpilak eta sakatu EGIAZTATU. Erabili '+(phase===0?'29.':'30.')+' diapositiba.')+'</p></aside><div><div class="machine-body">'+FIELDS.map((field,i)=>'<div class="wheel '+(w[i]<0?'empty ':'')+(passed?'verified':'')+'"><button type="button" data-wheel="'+i+'" data-delta="-1" aria-label="'+esc(field+' · Aurreko aukera')+'" '+(passed?'disabled':'')+'>◀</button><div class="wheel-value" aria-live="polite"><span class="wheel-label">'+esc(field)+'</span><strong>'+esc(w[i]<0?'Aukeratu…':c.choices[i][w[i]])+(passed?' ✓':'')+'</strong></div><button type="button" data-wheel="'+i+'" data-delta="1" aria-label="'+esc(field+' · Hurrengo aukera')+'" '+(passed?'disabled':'')+'>▶</button></div>').join('')+'</div><div class="machine-base">'+button(passed?'JARRAITU ›':'EGIAZTATU ✓',passed?'next':'check-wheel',passed?'green':'')+'</div></div>'+art(c.art,'<small>'+esc(c.title)+'</small>')+'</div>'+noteMarkup()+'</section>'}
function mural(){
 const verified=s.passed[2];
 return '<section class="mural"><div class="mural-heading"><span class="kicker">3. FASEA</span><h2>Erresistentziarako bultzada bera</h2><p>Osatu alderaketa-murala, kartel bakoitza dagokion lekura arrastatuz.</p></div><div class="mural-columns">'+COLUMNS.map((c,ci)=>'<article class="mural-column '+c.id+'"><h3>'+esc(c.title)+'<small>('+esc(c.subtitle)+')</small></h3><div class="mural-slots">'+s.slots[ci].map((id,si)=>{const card=CARDS.find(x=>x.id===id);return '<button type="button" class="mural-slot '+(card?'filled':'empty')+(verified?' verified':'')+(!card&&selected?' drop-ready':'')+'" data-column="'+ci+'" data-slot="'+si+'" '+(card?'data-card="'+id+'" draggable="'+String(!verified)+'"':'')+' aria-label="'+esc(c.title+' · '+(si+1)+'. tokia · '+(card?card.text:'Hutsik'))+'" aria-pressed="'+String(!!card&&selected===id)+'" '+(verified?'disabled':'')+'><span>'+ (card?esc(card.text):'+')+'</span></button>'}).join('')+'</div></article>').join('')+'</div><div class="card-bank" '+(verified?'hidden':'')+'>'+BANK.map(id=>{const card=CARDS.find(c=>c.id===id),used=!!findCard(s,id);return '<button type="button" class="cartela '+(used?'used':'')+'" data-bank="'+id+'" data-card="'+id+'" draggable="'+String(!used)+'" aria-pressed="'+String(selected===id)+'" '+(used?'disabled aria-hidden="true"':'')+'>'+esc(card.text)+'</button>'}).join('')+'</div>'+noteMarkup()+'<div class="actions">'+(verified?button('AMAITU ›','finish','green'):button('GARBITU','clear-mural','gold')+button('EGIAZTATU ✓','check-mural'))+'</div></section>'
}
function finish(){
 const count=readMission4Progress(sessionStorage,userId).size,all=count===6&&exerciseComplete(s);
 return '<section class="panel"><div class="award-layout"><div><div class="award-coin" aria-hidden="true"><span>VI</span></div><div class="award-banner">✓ ARIKETA GAINDITUTA</div></div><article class="paper award-paper"><h2>ISILARAZI GABEKO AHOTSAK</h2><p>Inperialismoaren menpeko herriek ez zuten menderatzea erresistentziarik gabe onartu. Antolatu eta aurre egin zioten.</p><ul><li>Boxerren matxinada</li><li>Little Big Horneko gudua</li><li>Erresistentziaren murala</li></ul><p class="count">'+(all?'✓ 4. MISIOA GAINDITUTA':'4. MISIOA · '+count+' / 6 ariketa gaindituta')+'</p><div class="actions"><a class="action gold" href="./index.html?teacherpanel=1#mission4">MUSEORA ITZULI ›</a></div></article></div></section>'
}
function render(){
 paintNav();const map={intro,instructions,gallery,context,machine,mural,finish};
 $('screen').innerHTML=map[screen]();
 if(screen==='mural'&&s.passed[2]){setNote('✓ ERRONKA GAINDITUTA! Bi erresistentzien antzekotasunak eta desberdintasunak identifikatu dituzu.','good');if(!exerciseComplete(s))setNote('✓ Murala osatuta. Ariketa osoa gainditzeko, aurreko bi faseak ere osatu.','good')}
}
function checkWheel(){
 if(s.passed[phase])return;
 if(s.wheels[phase].some(v=>v<0)){setNote('Bost gurpilak doitu behar dituzu.','bad');return}
 if(!verifyWheels(phase,s.wheels[phase])){setNote('Daturen bat ez da zuzena. Berrikusi '+(phase===0?'29.':'30.')+' diapositiba.','bad');return}
 s.passed[phase]=true;save();if(exerciseComplete(s))header?.setComplete(true);
 feedback='✓ Gertakaria zuzen berreraiki duzu!';kind='good';render()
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
