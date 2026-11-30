import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header} from './m4-mission-header.mjs?v=27';
import {STATIONS,FINAL_OPTIONS,createState,toggle,ready,checkStation,allStations,chooseFinal,checkFinal,clearStation} from './m4-natura-logic.mjs?v=3';
const $=id=>document.getElementById(id);
let s=createState(),authorized=false,header=null,zoomTrigger=null;
const stationNotes={a:null,b:null,c:null};
function stationMessage(id,txt,kind=''){stationNotes[id]={txt,kind};const n=document.querySelector('[data-lab="'+id+'"] .lab-feedback');if(n){n.textContent=txt;n.className='lab-feedback '+kind}}
function selectionNote(t){stationMessage(t.id,s.choices[t.id].length+' / '+t.key.length+' hautatuta.');}
function showScene(t,trigger){if(!authorized)return;zoomTrigger=trigger;const lab=document.querySelector('[data-lab="'+t.id+'"]');const frame=el('div','scene-zoom lab-'+t.id);const sc=lab.querySelector('.scene').cloneNode(true);sc.querySelector('.scene-open')?.remove();sc.removeAttribute('tabindex');sc.removeAttribute('role');sc.removeAttribute('aria-label');frame.style.cssText=lab.style.cssText;frame.classList.toggle('passed',s.passed[t.id]);frame.append(sc);$('scene-dialog-title').textContent=t.title;$('scene-enlarged').replaceChildren(frame);$('scene-dialog').showModal();$('close-scene').focus()}

const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const btn=(cls,txt)=>{const b=el('button',cls,txt);b.type='button';return b};
const message=(txt,kind='')=>{$('status').textContent=txt;$('status').className=kind};
function build(){
 $('labs').replaceChildren();
 for(const t of STATIONS){
  const lab=el('section','lab lab-'+t.id);lab.dataset.lab=t.id;lab.setAttribute('aria-labelledby','title-'+t.id);
  const h=el('h2','lab-title',t.letter+' · '+t.title);h.id='title-'+t.id;
  const task=el('p','lab-task',t.task);
  const scene=el('div','scene');scene.setAttribute('role','img');scene.setAttribute('aria-label',t.title+' · Simulazio didaktikoa');scene.append(el('div','scene-effect'));const zoom=btn('scene-open','⌕ Handitu');zoom.setAttribute('aria-label',t.title+' · Handitu irudia');zoom.onclick=()=>showScene(t,zoom);scene.append(zoom);
  const instr=el('p','lab-instruction',t.instruction);
  const choices=el('div','choices');choices.setAttribute('role','group');choices.setAttribute('aria-label',t.task);
  for(const [id,label,art] of t.choices){
   const b=btn('choice');b.dataset.option=id;b.setAttribute('aria-pressed','false');
   const icon=el('span','specimen');icon.style.setProperty('--icon',art);icon.setAttribute('aria-hidden','true');
   b.append(icon,el('span','choice-label',label),el('span','toggle-mark','○'));
   b.onclick=()=>{if(!authorized)return;if(!toggle(s,t.id,id)){stationMessage(t.id,'Aukera bat kendu behar duzu beste bat hautatu aurretik.','bad');return}render();selectionNote(t)};
   if(t.ordered){b.draggable=true;b.ondragstart=e=>{if(authorized&&!s.passed[t.id]){e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='copy'}else e.preventDefault()}}
   choices.append(b)
  }
  if(t.ordered){scene.ondragover=e=>{if(authorized&&!s.passed[t.id]){e.preventDefault();e.dataTransfer.dropEffect='copy'}};scene.ondrop=e=>{e.preventDefault();if(!authorized||s.passed[t.id])return;const id=e.dataTransfer.getData('text/plain');if(!s.choices[t.id].includes(id)&&toggle(s,t.id,id)){render();selectionNote(t)}}}
  const check=btn('lab-check','Egiaztatu '+t.letter);check.dataset.check=t.id;
  check.onclick=()=>{if(!authorized||s.passed[t.id]||!ready(s,t.id))return;const ok=checkStation(s,t.id);if(ok){stationMessage(t.id,'✓ Gaindituta','good');message(allStations(s)?'✓ Hiru simulazioak gaindituta. Amaierako erronka prest.':'✓ '+t.letter+' · '+t.result,'good')}else{stationMessage(t.id,'Berrikusi PDFa (28. diap.).','bad');message(t.letter+' · Berrikusi PDFeko 28. diapositiba eta saiatu berriro.','bad')}render()};
  const tools=el('div','lab-tools'),feedback=el('span','lab-feedback','0 / '+t.key.length+' hautatuta.');feedback.setAttribute('role','status');const clear=btn('lab-clear','↻ Garbitu');clear.dataset.clear=t.id;clear.setAttribute('aria-label',t.title+' · Garbitu aukerak');clear.onclick=()=>{if(authorized&&clearStation(s,t.id)){render();selectionNote(t);choices.querySelector('button').focus({preventScroll:true})}};tools.append(feedback,clear);
  lab.append(h,task,scene,instr,choices,check,tools);$('labs').append(lab);
 }
 $('final-options').replaceChildren();
 for(const [id,label] of FINAL_OPTIONS){const b=btn('final-option',label);b.dataset.final=id;b.setAttribute('aria-pressed','false');b.onclick=()=>{if(chooseFinal(s,id)){render();$('final-feedback').textContent=''}};$('final-options').append(b)}
}
function render(){
 for(const t of STATIONS){
  const lab=document.querySelector('[data-lab="'+t.id+'"]'),chosen=s.choices[t.id],pass=s.passed[t.id];
  lab.classList.toggle('passed',pass);lab.dataset.selection=String(chosen.length);
  for(const b of lab.querySelectorAll('.choice')){const i=chosen.indexOf(b.dataset.option);b.setAttribute('aria-pressed',String(i!==-1));b.setAttribute('aria-label',b.querySelector('.choice-label').textContent+(t.ordered&&i!==-1?' · '+(i+1)+'. urratsa':''));b.classList.toggle('selected',i!==-1);b.disabled=pass;b.querySelector('.toggle-mark').textContent=pass&&i!==-1?'✓':i!==-1?(t.ordered?String(i+1):'●'):'○';if(t.ordered)b.draggable=!pass}
  const check=lab.querySelector('.lab-check');check.disabled=pass||!ready(s,t.id);check.textContent=pass?'✓ '+t.result:'Egiaztatu '+t.letter;
  lab.querySelector('.lab-clear').disabled=pass||!chosen.length;const n=stationNotes[t.id];if(n)stationMessage(t.id,n.txt,n.kind);else stationMessage(t.id,chosen.length+' / '+t.key.length+' hautatuta.');document.querySelector('[data-progress="'+t.id+'"]').classList.toggle('passed',pass);
  // Qualitative animations, never numeric environmental claims.
  if(t.id==='a')lab.style.setProperty('--forest-reveal',pass?'100%':'0%');
  if(t.id==='b')lab.style.setProperty('--water-tint',pass?'1':'0');
  if(t.id==='c')lab.style.setProperty('--prairie-dim',pass?'.48':'0');
 }
 $('lab-count').textContent=Object.values(s.passed).filter(Boolean).length+' / 3';
 for(const b of $('final-options').querySelectorAll('button')){b.setAttribute('aria-pressed',String(s.final===b.dataset.final));b.disabled=s.complete}
 $('verify-final').disabled=!s.final||s.complete;$('check-all').disabled=s.complete;$('check-all').classList.toggle('ready',allStations(s)&&!s.complete);
 $('final-progress').classList.toggle('passed',s.complete);
 $('ceremony').hidden=!s.complete;
}
$('check-all').onclick=()=>{if(!authorized||s.complete)return;if(!allStations(s)){const next=STATIONS.find(t=>!s.passed[t.id]);message('Lehenik, egiaztatu hiru simulazioak (A, B eta C).','bad');stationMessage(next.id,'Osatu simulazio hau eta sakatu Egiaztatu.','bad');document.querySelector('[data-lab="'+next.id+'"] .choice:not(:disabled)')?.focus();return}$('final-feedback').textContent='';$('final-dialog').showModal();$('final-options').querySelector('[aria-pressed=true], button').focus()};
$('close-final').onclick=()=>$('final-dialog').close();
$('close-scene').onclick=()=>$('scene-dialog').close();$('scene-dialog').addEventListener('close',()=>{$('scene-enlarged').replaceChildren();if(authorized)zoomTrigger?.focus({preventScroll:true});zoomTrigger=null});
$('verify-final').onclick=()=>{if(!authorized)return;if(!checkFinal(s)){$('final-feedback').textContent='Berrikusi 28. diapositiba eta hautatu beste interpretazio bat.';return}header?.setComplete(true);$('final-dialog').close();render();message('✓ V. ariketa gaindituta!','good');$('ceremony').scrollIntoView({block:'nearest',behavior:'smooth'})};
$('reset').onclick=()=>{if(!authorized||!window.confirm('Ariketa berrabiarazi?'))return;s=createState();for(const t of STATIONS)stationNotes[t.id]=null;header?.setComplete(false);render();message('Aztertu hiru maketak eta egiaztatu loturak.')};
function deny(){authorized=false;header?.destroy();header=null;$('room').hidden=true;$('room').inert=true;if($('final-dialog').open)$('final-dialog').close();if($('scene-dialog').open)$('scene-dialog').close();$('gate').hidden=false;$('gate').textContent='Irakaslearen saioa behar da. ';const a=el('a','', 'Museora itzuli');a.href='./index.html?teacherpanel=1#mission4';$('gate').append(a)}
async function init(){try{if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('preview only');const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('session');const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();if(pe||profile?.role!=='teacher')throw Error('role');db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')deny()});authorized=true;build();$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;header=mountMission4Header($('m4-header-host'),5,user.id);render()}catch{deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
