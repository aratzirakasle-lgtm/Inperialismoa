import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header} from './m4-mission-header.mjs?v=24';
let missionHeader=null,completionObserver=null;
const gate=document.getElementById('m4-gate');
const room=document.getElementById('viewport');
const footer=document.querySelector('footer.toolbar');
function closeRoom(){
 completionObserver?.disconnect();missionHeader?.destroy();missionHeader=null;
 room.hidden=true;room.inert=true;footer.hidden=true;footer.inert=true;
 gate.hidden=false;gate.textContent='Irakaslearen saioa behar da. ';
 const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';gate.append(a);
}
async function init(){
 try{
  if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('Preview only');
  const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)throw Error('No session');
  const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();
  if(pe||profile?.role!=='teacher')throw Error('Teacher only');
  db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')closeRoom()});
  room.hidden=false;room.inert=false;footer.hidden=false;footer.inert=false;gate.hidden=true;
  const host=document.createElement('div');room.before(host);
  missionHeader=mountMission4Header(host,1,user.id);
  const dots=document.getElementById('dots');
  const syncCompletion=()=>{if(dots.querySelectorAll('i.done').length===12)missionHeader?.setComplete(true)};
  completionObserver=new MutationObserver(syncCompletion);completionObserver.observe(dots,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});syncCompletion();
  for(const id of ['reset','again'])document.getElementById(id).addEventListener('click',()=>missionHeader?.setComplete(false));
  const back=footer.querySelector('a');if(back)back.href='./index.html?teacherpanel=1#mission4';
 }catch{closeRoom()}
}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
