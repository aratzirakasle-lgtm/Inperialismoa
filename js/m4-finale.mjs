import {authorizeMission4,readMission4Completions,loadMission4ClassProgress,mission4Route,M4_HOME} from './m4-access.mjs';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {M4_EXERCISES,readMission4Progress,mountMission4Header} from './m4-mission-header.mjs?v=30';
const $=id=>document.getElementById(id);
let userId,header,identity,db;
export function finaleState(done){return {count:[1,2,3,4,5,6].filter(n=>done.has(n)).length,complete:[1,2,3,4,5,6].every(n=>done.has(n))}}
function render(){
 const done=identity?.preview?readMission4Progress(sessionStorage,userId):identity?.completed||new Set(),state=finaleState(done);
 $('collection').replaceChildren(...M4_EXERCISES.map(e=>{const a=document.createElement('a');a.href=identity?.preview?e.href:mission4Route(e.number);a.className='exhibit '+(done.has(e.number)?'earned':'');const im=document.createElement('img');im.src='./assets/m4-finale-emblems/'+e.number+'.svg';im.alt='';const b=document.createElement('strong');b.textContent=e.title;const s=document.createElement('span');s.textContent=done.has(e.number)?'✓ Gaindituta':'Egiteko';a.append(im,b,s);return a}));
 $('medal').classList.toggle('locked',!state.complete);$('ribbon').textContent=state.complete?'✓ 4. MISIOA GAINDITUTA':'KONDEKORAZIOA · BLOKEATUTA';
 $('heading').textContent=state.complete?'INPERIOEN ITZALAK · HISTORIAREN LEKUKOAK':'Sei erronka, helburu bakarra';
 $('message').textContent=state.complete?'Inperialismoaren boterea, ustiapena, ondorioak eta erresistentziak aztertu dituzue. Historiaren itzalak argitara ekarri dituzue.':'Osatu museoko sei ariketak azken kondekorazioa eskuratzeko. Hautatu egiteke dagoen erakusketa.';
 $('count').textContent=state.count+' / 6 ariketa gaindituta';$('room').classList.toggle('complete',state.complete);
}
function deny(){header?.destroy();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Irakaslearen saioa behar da. ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';$('gate').append(a)}
async function init(){try{if(!window.supabase)throw Error('session');db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);identity=await authorizeMission4(db,{preview:new URLSearchParams(location.search).get('preview')==='1',exercise:7});userId=identity.userId;header=mountMission4Header($('m4-header-host'),0,userId,{preview:identity.preview,completed:identity.completed,teamId:identity.teamId,loadRows:()=>loadMission4ClassProgress(db),loadCompleted:()=>readMission4Completions(db,identity.teamId)});if(!identity.preview){document.querySelector('.note').textContent='Taldearen aurrerapen ofiziala · 6 / 6';for(const a of document.querySelectorAll('a[href*="teacherpanel"]'))a.href=M4_HOME}render();$('room').hidden=false;$('room').inert=false;$('gate').hidden=true;db.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')deny()});window.addEventListener('pageshow',async()=>{if(!identity.preview)try{identity.completed=await readMission4Completions(db,identity.teamId);if(identity.completed.size!==6){deny();return}}catch{deny();return}render()});$('teams').onclick=()=>document.querySelector('.m4-mission-header .m3-class-toggle')?.click()}catch(e){console.error(e);deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
