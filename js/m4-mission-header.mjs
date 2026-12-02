import {mission4Route,mission4Itinerary,M4_HOME} from './m4-access.mjs';
import {mountMission3ClassProgress} from './m3-classroom-progress.mjs?v=m4-taldeak1';
// Shared mission 4 teacher-preview header. No official student progress is written.
export const M4_EXERCISES=Object.freeze([
 {number:1,roman:'I',title:'Boterearen makina',href:'./boterearen-makina.html?preview=1&v=ahotsak1'},
 {number:2,roman:'II',title:'Inperioaren balantza',href:'./inperioaren-balantza.html?preview=1&v=ahotsak1'},
 {number:3,roman:'III',title:'Itxuraren atzean',href:'./itxuraren-atzean.html?preview=1&v=ahotsak1'},
 {number:4,roman:'IV',title:'Mugen ebakuntza',href:'./mugen-ebakuntza.html?preview=1&v=ahotsak1'},
 {number:5,roman:'V',title:'Naturaren orbainak',href:'./naturaren-orbainak.html?preview=1&v=ahotsak1'},
 {number:6,roman:'VI',title:'Isilarazi gabeko ahotsak',href:'./isilarazi-gabeko-ahotsak.html?preview=1&v=8'}
]);
export const M4_PHASES=Object.freeze([
 ['Makina konfiguratu','Makina konpondu','Sistema eraldatu'],
 ['Aberastasunaren ibilbidea','Balantza desorekatua','Museoko gezurrak'],
 ['Aztarnak bilatu','Loturak egin','Amaierako interpretazioa'],
 ['Mugen laborategia','Hausturaren aztarnak','Bakearen haustura','Amaiera · Laburpena'],
 ['Oihana','Ibaia','Bisontea','Amaierako erronka'],
 ['Boxerren matxinada','Little Big Horneko gudua','Alderaketa-murala']
]);
export function previewPhaseRoute(exercise,phase){if(!M4_PHASES[exercise-1]?.[phase-1]||!Number.isInteger(phase)||!Number.isInteger(exercise))throw Error('Fase baliogabea');return mission4Route(exercise,{preview:true})+'&phase='+phase+'&v=docente-fases1'}
export function readMission4Progress(storage,userId){
 try{const values=JSON.parse(storage.getItem('m4-preview-completion-v1:'+userId)||'[]');
 return new Set(Array.isArray(values)?values.filter(n=>[1,2,3,4,5,6].includes(n)):[])}catch{return new Set()}
}
export function changeMission4Progress(storage,userId,number,complete){
 const done=readMission4Progress(storage,userId);
 if([1,2,3,4,5,6].includes(number)){if(complete)done.add(number);else done.delete(number)}
 try{storage.setItem('m4-preview-completion-v1:'+userId,JSON.stringify([...done]))}catch{}
 return done;
}
export function mission4State(number,current,done){return {complete:done.has(number),current:number===current}}
let mounted=null;
function ensureStyle(){
 const sheets=[['m4-mission-header-style','./assets/m4-mission-header.css?v=33'],['m4-classroom-base-style','./assets/m1-classroom-progress.css?v=20261125-emblems2'],['m4-classroom-dialog-style','./assets/m3-classroom-progress.css?v=m4-taldeak1']];
 for(const [id,href] of sheets){if(document.getElementById(id)||document.querySelector('link[href="'+href+'"]'))continue;const link=document.createElement('link');link.id=id;link.rel='stylesheet';link.href=href;document.head.append(link)}
}
function element(tag,cls,content){const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node}
export function mountMission4Header(host,current,userId,{preview=true,loadRows,teamId=null,classId=null,completed=[],loadCompleted}={}){
 if(!host||!userId)return null;
 mounted?.destroy();ensureStyle();
 let done=preview?readMission4Progress(sessionStorage,userId):new Set(completed);
 const root=element('header','m4-mission-header'),mast=element('div','m4-mission-mast'),title=element('div','m4-mission-heading');
 title.append(element('span','m4-mission-kicker','4. MISIOA'),element('strong','m4-mission-title','Inperioen itzalak'));
 const count=element('span','m4-mission-count');count.setAttribute('aria-live','polite');mast.append(title,count);
 if(current){const back=element('a','m4-mission-back','← Misioa');back.href=preview?'./index.html?teacherpanel=1#mission4':M4_HOME;mast.prepend(back)}
 const nav=element('nav','m4-mission-track');nav.setAttribute('aria-label','4. misioa · Sei erronka');
 const cards=M4_EXERCISES.map(e=>{
  const a=element(e.href?'a':'span','m4-mission-plaque');if(e.href)a.href=e.href;else{a.classList.add('is-unavailable');a.setAttribute('aria-disabled','true')}
  const medallion=element('span','m4-mission-medallion',e.roman);medallion.setAttribute('aria-hidden','true');
  const copy=element('span','m4-mission-copy'),name=element('strong','m4-mission-name',e.title),state=element('span','m4-mission-state');copy.append(name,state);a.append(medallion,copy);nav.append(a);return {a,medallion,state,e}
 });
 const finale=element('a','m4-finale-link','IV · Amaierako zeremonia');finale.href='./inperioen-itzalak-amaiera.html?preview=1&v=1';mast.append(finale);
 root.append(mast,nav);
 if(preview){const tools=element('div','m4-teacher-phase-tools');const label=element('label','','Irakaslearen aurrebista · Fase guztietara sarbidea');label.htmlFor='m4-teacher-phase-select';const select=element('select');select.id='m4-teacher-phase-select';const placeholder=element('option','','Hautatu ariketa eta fasea…');placeholder.value='';select.append(placeholder);for(const exercise of M4_EXERCISES){const group=element('optgroup');group.label=exercise.number+'. '+exercise.title;for(const [i,name] of M4_PHASES[exercise.number-1].entries()){const option=element('option','',String(i+1)+'. '+name);option.value=previewPhaseRoute(exercise.number,i+1);group.append(option)}select.append(group)}const open=element('button','','Ireki fasea →');open.type='button';open.disabled=true;select.onchange=()=>{open.disabled=!select.value};open.onclick=()=>{if(select.value)location.assign(select.value)};tools.append(label,select,open);root.append(tools)}
 host.replaceChildren(root);
 const disposeClassProgress=mountMission3ClassProgress(mast,{missionId:4,preview,loadRows,teamId,classId});
 function paint(){
  finale.classList.toggle('is-ready',done.size===6);finale.textContent=done.size===6?'✓ Amaierako zeremonia':'IV · Amaierako aretoa';
  if(!preview){if(done.size===6){finale.href=mission4Route(7);finale.removeAttribute('aria-disabled')}else{finale.removeAttribute('href');finale.setAttribute('aria-disabled','true')}}
  count.textContent=done.size+' / 6';count.setAttribute('aria-label',done.size+' / 6 ariketa gaindituta');
  for(const {a,medallion,state,e} of cards){
   const flags=mission4State(e.number,current,done),available=mission4Itinerary(done,preview)[e.number-1].available;
   if(available){a.href=preview?e.href:mission4Route(e.number);a.removeAttribute('aria-disabled');a.classList.remove('is-unavailable')}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.classList.add('is-unavailable')}
   a.classList.toggle('is-current',flags.current);a.classList.toggle('is-complete',flags.complete);
   if(flags.current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   medallion.textContent=flags.complete?'✓':e.roman;
   state.textContent=flags.complete?(flags.current?'Unekoa · Gaindituta':'Gaindituta'):!e.href?'Prestatzen':e.concept?'Diseinuaren aurrebista':!available?'Blokeatuta':flags.current?'Uneko erronka':'Egiteko';
   a.setAttribute('aria-label',e.number+'. ariketa · '+e.title+' · '+state.textContent);a.title=e.title+' · '+state.textContent
  }
 }
 let destroyed=false;const refresh=async()=>{if(preview){done=readMission4Progress(sessionStorage,userId);paint();return}if(loadCompleted)try{const next=await loadCompleted();if(!destroyed){done=new Set(next);paint()}}catch{}};
 window.addEventListener('pageshow',refresh);paint();
 if(current&&!preview){requestAnimationFrame(()=>{if(destroyed)return;const card=cards.find(x=>x.e.number===current)?.a;if(card&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=Math.max(0,card.offsetLeft-nav.offsetLeft-(nav.clientWidth-card.offsetWidth)/2)})}
 const controller={refreshConfirmed:refresh,setComplete(value=true){if(!preview)return;if(!M4_EXERCISES.some(e=>e.number===current&&e.href&&!e.concept))return;done=changeMission4Progress(sessionStorage,userId,current,value);paint()},destroy(){destroyed=true;disposeClassProgress?.();window.removeEventListener('pageshow',refresh);root.remove();if(mounted===controller)mounted=null}};
 mounted=controller;return controller
}
