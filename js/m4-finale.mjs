import {authorizeMission4,readMission4Completions,loadMission4ClassProgress,mission4Route,M4_HOME} from './m4-access.mjs';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {M4_EXERCISES,readMission4Progress,mountMission4Header} from './m4-mission-header.mjs?v=33';
import {mission4GateActions} from './m4-room-session.mjs';
import {renderMuseumPassport,confirmedStamp} from './museum-passport.js?v=hirugarren-zigilua1';
const $=id=>document.getElementById(id);
let userId,header,identity,db,receipt=null,animated=false,denied=false,reading=false;
export function finaleState(done){return {count:[1,2,3,4,5,6].filter(n=>done.has(n)).length,complete:[1,2,3,4,5,6].every(n=>done.has(n))}}
function render(){
 const done=identity?.preview?readMission4Progress(sessionStorage,userId):identity?.completed||new Set(),state=finaleState(done);
 $('collection').replaceChildren(...M4_EXERCISES.map(e=>{const a=document.createElement('a');a.href=identity?.preview?e.href:mission4Route(e.number);a.className='exhibit '+(done.has(e.number)?'earned':'');const im=document.createElement('img');im.src='./assets/m4-finale-emblems/'+e.number+'.svg';im.alt='';const b=document.createElement('strong');b.textContent=e.title;const s=document.createElement('span');s.textContent=done.has(e.number)?'✓ Gaindituta':'Egiteko';a.append(im,b,s);return a}));
 const verified=state.complete&&(identity.preview||!!receipt),preview=identity.preview;
 $('medal').classList.toggle('locked',!verified);$('ribbon').textContent=verified?(preview?'✓ 4. MISIOA · SIMULAZIOA':'✓ 4. MISIOA GAINDITUTA'):state.complete?'ZIGILUA EGIAZTATZEN':'KONDEKORAZIOA · BLOKEATUTA';
 $('heading').textContent=verified?'Zorionak, ikertzaileak!':state.complete?'Sei erronkak gaindituta':'Sei erronka, helburu bakarra';
 $('message').textContent=verified?'Inperialismoaren boterea, ustiapena, ondorioak eta erresistentziak aztertu dituzue. Historiaren itzalak argitara ekarri dituzue.':'Osatu museoko sei ariketak azken kondekorazioa eskuratzeko.';
 $('count').textContent=state.count+' / 6 ariketa gaindituta';$('room').classList.toggle('complete',verified);
 $('passport-reward').hidden=!verified;
 if(verified){$('passport-title').textContent=preview?'LAUGARREN ZIGILUAREN AURREBISTA':'LAUGARREN MISIOAREN DOMINA ETA ZIGILUA';
  $('passport').innerHTML=renderMuseumPassport({teamName:preview?'Probako taldea':receipt.teamName,completedIds:preview?[4]:receipt.completedIds,completedAt:preview?{}:receipt.completedAt,preview,animate:!animated,animateMission:4,variant:'ceremony'});animated=true;
  $('passport-caption').textContent=preview?'Simulazioa · Ez da ikasleen aurrerapenik gordetzen.':'Zuen taldearen laugarren zigilua pasaportean gordeta dago.';
 }
}
function deny(){denied=true;header?.destroy();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Ezin izan da amaierako aretoa ireki. ';const a=document.createElement('a');a.href='./index.html';a.textContent='Museora itzuli';$('gate').append(a);mission4GateActions($('gate'))}
async function loadReceipt(){
 if(denied||reading||identity.preview)return;
 reading=true;receipt=null;$('receipt-status').hidden=false;$('receipt-status-text').textContent='Zigilu ofiziala egiaztatzen…';$('receipt-retry').hidden=true;render();
 try{
  const [dates,team,completed]=await Promise.all([db.rpc('museum_own_mission_dates',{}),db.from('teams').select('name').eq('id',identity.teamId).single(),readMission4Completions(db,identity.teamId)]);
  if(denied)return;
  identity.completed=completed;
  if(!finaleState(completed).complete){deny();return}
  if(dates.error||!Array.isArray(dates.data))throw Error('Missing mission receipt');
  const completedAt={};for(const row of dates.data){const id=Number(row.mission_id),stamp=confirmedStamp(row.completed_at);if([1,2,3,4].includes(id)&&stamp)completedAt[id]=stamp}
  if(!completedAt[4])throw Error('Missing fourth stamp');
  receipt={teamName:team.data?.name||'Taldea',completedIds:Object.keys(completedAt).map(Number),completedAt};
  $('receipt-status').hidden=true;render();
 }catch(e){if(!denied){$('receipt-status-text').textContent='Ezin izan da zigilua egiaztatu. Saiatu berriro.';$('receipt-retry').hidden=false}}finally{reading=false}
}
async function init(){
 try{
  if(!window.supabase)throw Error('session');db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  identity=await authorizeMission4(db,{preview:new URLSearchParams(location.search).get('preview')==='1',exercise:7});userId=identity.userId;
  header=mountMission4Header($('m4-header-host'),0,userId,{preview:identity.preview,completed:identity.completed,teamId:identity.teamId,loadRows:()=>loadMission4ClassProgress(db),loadCompleted:()=>readMission4Completions(db,identity.teamId)});
  if(!identity.preview){document.querySelector('.note').textContent='Taldearen aurrerapen ofiziala';for(const a of document.querySelectorAll('a[href*="teacherpanel"]'))a.href=M4_HOME}
  render();$('room').hidden=false;$('room').inert=false;$('gate').hidden=true;
  $('receipt-retry').onclick=loadReceipt;$('teams').onclick=()=>document.querySelector('.m4-mission-header .m3-class-toggle')?.click();
  db.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')deny()});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!denied){if(identity.preview)render();else void loadReceipt()}});
  if(!identity.preview)await loadReceipt();
 }catch(e){console.error(e);deny()}
}
if(typeof document!=='undefined'){if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true})}
