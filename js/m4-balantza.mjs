import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
const $=id=>document.getElementById(id);
const phases=['Aberastasunaren ibilbidea','Balantza desorekatua','Museoko gezurrak'];
// Fictional museum prompts; every assessed claim is supported by slide 26.
const tasks=[
{title:'Plantazioaren ibilbidea',prompt:'Lurrak tokiko biztanleei kendu zaizkie; plantazio berriak eta portua antolatu dituzte. Osatu azalpen ekonomikoa.',choices:['Plantazioen ustiapena','Garraio-azpiegituren garapena','Kapitalismoaren garapena','Bertako industriak sustatzea'],answer:[0,1,2],order:true},
{title:'Meategiaren ibilbidea',prompt:'Meategi bat ustiatzen hasi dira eta portu bat garatu dute. Lotu jarduera, bitartekoa eta ondorio ekonomikoa.',choices:['Kapitalismoaren garapena','Bertako industria babestea','Meategien ustiapena','Garraio-azpiegiturak'],answer:[2,3,0],order:true},
{title:'Lanaren eta kapitalaren lotura',prompt:'Koloniako ekoizpena bertako eskulan merkean eta plantazioen ustiapenean oinarritzen da. Hautatu sistema azaltzen duten hiru elementuak.',choices:['Eskulan merkea','Plantazioen ustiapena','Tokiko industria garatzeko interesa','Kapitalismoaren garapena'],answer:[0,1,3]},
{title:'Lurraren bi aurpegiak',prompt:'Lurra tokiko biztanleei kendu eta plantazioak ustiatzeko erabili da. Hautatu egoerarekin bat datozen bi ondorioak.',choices:['Tokiko biztanleek lurrak galdu zituzten','Bertako industriak garatzeko interesa handitu zen','Plantazioen ustiapena indartu zen','Tokiko biztanleek baliabideen kontrola berreskuratu zuten'],answer:[0,2]},
{title:'Eskulanaren prezioa',prompt:'Museoko cartela batek langile indigenen egoera eta sistema ekonomikoaren emaitza azaldu behar ditu. Hautatu bi baieztapen bateragarriak.',choices:['Indigenak eskulan merke bihurtu ziren','Kapitalismoaren garapena ahalbidetu zen','Tokiko industria izan zen lehentasuna','Eskulan merkea desagertu zen'],answer:[0,1]},
{title:'Portua ez da fabrika',prompt:'Portu berria eraikitzeak ez du berez esan nahi tokiko industria sustatu zenik. Hautatu apunteek bereizten dituzten bi ezaugarriak.',choices:['Bertako industriak garatzeko interesik eza','Garraio-azpiegituren garapena','Plantazioen ustiapena amaitzea','Bertako industria lehentasun bihurtzea'],answer:[0,1]},
{title:'Museoko lehen baieztapena',prompt:'«Portuak garatu zirenez, bertako industria garatzea izan zen inperialismoaren lehentasuna». Hautatu zuzenketa eta hura babesten duen beste ondorio bat.',choices:['Bertako industriak garatzeko interesik ez zegoen','Plantazioak eta meategiak ustiatu zituzten','Tokiko industria zen helburu nagusia','Garraio-azpiegiturak ez ziren garatu'],answer:[0,1]},
{title:'Museoko bigarren baieztapena',prompt:'«Kolonialismoak tokiko biztanleen lurrak eta lan-baldintzak babestu zituen». Hautatu baieztapena gezurtatzen duten bi datu.',choices:['Indigenak eskulan merke bihurtu ziren','Lurrak tokiko biztanleei kendu zizkieten','Tokiko industriak lehentasuna izan zuen','Tokiko biztanleen lurrak babestu zituzten'],answer:[0,1]},
{title:'Museoko azken baieztapena',prompt:'«Inperialismoak kapitalismoaren garapena eragotzi eta garraio-azpiegiturak baztertu zituen». Hautatu bi zuzenketak.',choices:['Kapitalismoaren garapena ahalbidetu zuen','Garraio-azpiegiturak garatu ziren','Meategiak ustiatzeari utzi zioten','Kapitalismoaren garapena eragotzi zuen'],answer:[0,1]}
];
let current=0,done=new Set(),selected=[],passed=false,authenticated=false,localUrl=null;
const names=['Kotoia','Mineralak','Kakaoa','Kafea','Zura','Espeziak','Bolia'];

/* Every resource represents one symbolic weight unit, not a historical quantity. */
const resourceSlots=names.map((_,i)=>({x:9.5+i*12.25,y:60.5,w:11.8,h:15.8}));
let placement=names.map(()=>null),picked=null,drag=null;
const sideNames={left:'Metropolia',right:'Kolonia'};
const panEls={left:$('pan-left'),right:$('pan-right')};
function totals(){return {left:placement.filter(s=>s==='left').length,right:placement.filter(s=>s==='right').length}}
function crop(el,i){const r=resourceSlots[i];el.style.backgroundImage='url('+JSON.stringify($('art').currentSrc||$('art').src)+')';el.style.backgroundSize=(10000/r.w)+'% '+(10000/r.h)+'%';el.style.backgroundPosition=(r.x/(100-r.w)*100)+'% '+(r.y/(100-r.h)*100)+'%'}
function selectResource(i){picked=i;syncSelection()}
function syncSelection(){
 document.querySelectorAll('[data-resource]').forEach(el=>{const i=Number(el.dataset.resource);el.setAttribute('aria-pressed',String(picked===i));if(el.classList.contains('resource')){el.classList.toggle('on-scale',placement[i]!==null);el.setAttribute('aria-label',names[i]+(placement[i]?' · '+sideNames[placement[i]]+' · itzultzeko hautatu':' · arrastatu edo hautatu'))}});
 Object.values(panEls).forEach(el=>el.classList.toggle('drop-ready',picked!==null));
}
function renderBalance(){
 const t=totals(),angle=(t.right-t.left)*1.6,rad=angle*Math.PI/180;
 $('scale-beam').style.transform='rotate('+angle+'deg)';
 for(const side of ['left','right']){
  const x=side==='left'?-310:310,dx=x*(Math.cos(rad)-1),dy=x*Math.sin(rad),pan=panEls[side];
  $('scale-'+side).style.transform='translate('+dx+'px,'+dy+'px)';
  pan.style.left=((450+x+dx)/900*100)+'%';pan.style.top=((320+dy)/440*100)+'%';
  const items=pan.querySelector('.pan-items');items.replaceChildren();
  placement.forEach((s,i)=>{if(s!==side)return;const item=document.createElement('button');item.type='button';item.className='scale-item';item.dataset.resource=i;item.title=names[i];item.setAttribute('aria-label',names[i]+' · '+sideNames[side]);item.style.setProperty('--item-tilt',((i%2?1:-1)*(4+i%3*3))+'deg');crop(item,i);wireResource(item,i,false);items.append(item)});
 }
 $('scale-status').textContent='Metropolia: '+t.left+' · Kolonia: '+t.right+' · '+(t.left===t.right?'Orekatuta':t.left>t.right?'Metropolia astunagoa':'Kolonia astunagoa');
 syncSelection();
}
function place(i,side){if(!authenticated||!Number.isInteger(i)||i<0||i>=names.length||![null,'left','right'].includes(side))return;placement[i]=side;picked=null;renderBalance()}
function resetBalance(){placement=names.map(()=>null);picked=null;cancelDrag();renderBalance()}
function activateResource(i,fromSource){if(!authenticated)return;if(fromSource&&placement[i]!==null&&picked===i)place(i,null);else selectResource(i)}
function wireResource(el,i,fromSource){
 el.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)activateResource(i,fromSource)});
 el.addEventListener('pointerdown',e=>{if(!authenticated||!e.isPrimary||e.button!==0||drag)return;e.stopPropagation();drag={i,fromSource,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null,el};try{el.setPointerCapture(e.pointerId)}catch{}});
}
function cancelDrag(){if(!drag)return;const d=drag;drag=null;d.ghost?.remove();try{if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)}catch{}}
document.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){const ghost=document.createElement('div');ghost.className='scale-ghost';crop(ghost,drag.i);document.body.append(ghost);drag.ghost=ghost;selectResource(drag.i)}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';if(e.cancelable)e.preventDefault()}},{passive:false});
document.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,target=document.elementFromPoint(e.clientX,e.clientY);cancelDrag();if(!d.ghost){activateResource(d.i,d.fromSource);return}const pan=target?.closest('.scale-pan'),source=target?.closest('.hotspot.resource');if(pan)place(d.i,pan.dataset.side);else if(source)place(d.i,null);else{const rect=$('stage').getBoundingClientRect();if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top+rect.height*.59&&e.clientY<=rect.top+rect.height*.79)place(d.i,null)}});
document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('challenge').open){picked=null;cancelDrag();syncSelection()}if((e.key==='Delete'||e.key==='Backspace')&&picked!==null&&!$('challenge').open){e.preventDefault();place(picked,null)}});
for(const side of ['left','right'])panEls[side].querySelector('.pan-target').addEventListener('click',()=>{if(picked!==null)place(picked,side)});
$('scale-reset').onclick=()=>{if(authenticated)resetBalance()};

function makeHotspots(){const el=$('hotspots');el.replaceChildren();const add=(label,x,y,w,h,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className='hotspot '+cls;b.setAttribute('aria-label',label);b.title=label;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=fn;el.append(b)};
 names.forEach((n,i)=>{const r=resourceSlots[i];add(n,r.x,r.y,r.w,r.h,null,'resource');const b=el.lastElementChild;b.dataset.resource=i;wireResource(b,i,true)});
 phases.forEach((p,i)=>add(p,80.7,15.5+i*12.7,18.6,11,()=>openTask(tasks.findIndex((_,j)=>Math.floor(j/3)===i&&!done.has(j))<0?i*3:tasks.findIndex((_,j)=>Math.floor(j/3)===i&&!done.has(j))),[0,1,2].every(j=>done.has(i*3+j))?'done':Math.floor(current/3)===i?'current':''));
}
function update(){ $('progress').textContent=done.size+' / '+tasks.length;makeHotspots();renderBalance(); }
function openTask(i){if(!authenticated)return;current=Math.max(0,Math.min(tasks.length-1,i));selected=[];passed=false;const t=tasks[current];$('phase-name').textContent=(Math.floor(current/3)+1)+'. FASEA · '+phases[Math.floor(current/3)]+' · '+(current+1)+'/9';$('task-title').textContent=t.title;$('instruction').textContent=t.order?'Hautatu hiru elementu, hurrenkera logikoan.':'Hautatu '+t.answer.length+' erantzun zuzen.';$('prompt').textContent=t.prompt;$('feedback').textContent='';$('feedback').className='';$('next').hidden=true;$('clear').disabled=false;draw();update();if(!$('challenge').open)$('challenge').showModal();}
function draw(){const t=tasks[current];$('choices').replaceChildren();t.choices.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed',String(selected.includes(i)));b.disabled=passed;b.onclick=()=>{if(selected.includes(i))selected=selected.filter(j=>j!==i);else if(selected.length<t.answer.length)selected.push(i);draw()};$('choices').append(b)});$('selection').textContent=selected.map(i=>t.choices[i]).join(t.order?' → ':' · ');$('check').disabled=passed||selected.length!==t.answer.length;}
function check(){if(passed)return;const t=tasks[current],valid=t.order?selected.join(',')===t.answer.join(','):selected.slice().sort().join(',')===t.answer.slice().sort().join(',');$('feedback').className=valid?'ok':'bad';$('feedback').textContent=valid?'✓ Erronka gaindituta.':'Ez da zuzena. Berrikusi apunteak eta saiatu berriro.';if(!valid)return;passed=true;done.add(current);$('clear').disabled=true;$('next').hidden=false;$('next').textContent=done.size===tasks.length?'Amaitu ✓':'Jarraitu →';draw();update();}
function next(){if(done.size===tasks.length){$('challenge').close();$('progress').textContent='9 / 9 · Ariketa gaindituta ✓';return}const i=tasks.findIndex((_,j)=>j>current&&!done.has(j));openTask(i<0?tasks.findIndex((_,j)=>!done.has(j)):i)}
function assetState(){const ok=$('art').complete&&$('art').naturalWidth>0;$('missing').hidden=ok;$('stage').hidden=!ok;if(ok)renderBalance()}
$('art').addEventListener('load',assetState);$('art').addEventListener('error',assetState);$('local-art').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f);$('art').src=localUrl});
$('start').onclick=()=>openTask(current);$('reset').onclick=()=>{done.clear();current=0;resetBalance();update();openTask(0)};$('close').onclick=()=>$('challenge').close();$('check').onclick=check;$('next').onclick=next;$('clear').onclick=()=>{selected=[];draw();$('feedback').textContent=''};
function deny(){cancelDrag();authenticated=false;if($('challenge').open)$('challenge').close();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Irakaslearen saioa behar da. ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';$('gate').append(a)}
async function init(){try{if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('Preview only');const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('Session');const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();if(pe||profile?.role!=='teacher')throw Error('Role');authenticated=true;db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')deny()});$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;assetState();update()}catch{deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});