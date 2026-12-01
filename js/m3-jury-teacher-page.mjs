import {mountMission3Hints} from './m3-hints.mjs?v=m3-hints1';
import {createRoomEntryRecorder} from './m3-observation-entry.mjs?v=phase7-2';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {createJuryTeamSession} from './m3-jury-team-session.mjs?v=m3-audit-sync1';
import {createJurySession} from './m3-jury-session.mjs?v=auditoria1';
import {attachJury,detachJury,renderJuryCeremonyPreview} from './m3-jury-ui.mjs?v=jury-persist2';
import {itineraryHeaderMarkup} from './m3-itinerary.mjs?v=jury-persist1';
import {mountMission3ClassProgress} from './m3-classroom-progress.mjs?v=m3-museoa1';
async function init(){
 const gate=document.querySelector('#jury-gate'),station=document.querySelector('#station'),root=document.querySelector('#station-body');
 try{
  const params=new URLSearchParams(location.search),preview=params.get('preview')==='1';
  if(!window.supabase)throw Error('Client unavailable');
  const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)throw Error('No user');
  const {data:profile,error:pe}=await db.from('profiles').select('role,team_id').eq('id',user.id).single();
  if(pe||!profile)throw Error('No profile');
  if(!preview&&profile.role==='student'&&profile.team_id){
   const access=await db.rpc('mission3_access_status');if(access.error||access.data!==true)throw Error('Closed');
   const teamId=profile.team_id;
   const [team,previous]=await Promise.all([db.from('teams').select('name,class_id').eq('id',teamId).single(),db.rpc('museum_own_mission_dates',{})]);
   if(team.error||previous.error||!team.data)throw Error('Team unavailable');
   const previousCompletedAt=Object.fromEntries((previous.data||[]).filter(x=>[1,2].includes(x.mission_id)).map(x=>[x.mission_id,x.completed_at]));
   let storage;try{storage=localStorage;}catch{}
   const session=createJuryTeamSession({db,teamId,userId:user.id,teamName:team.data.name,previousCompletedAt,storage});
   if(!await session.load()){session.dispose();throw Error('Room locked');}
   const header=document.querySelector('#m3-jury-header'),previewHeader=document.querySelector('#jury-preview-header');
   const updateHeader=()=>{const markup=itineraryHeaderMarkup(6,true,true,false,{atlasAvailable:true,atlasDone:true,enigmaAvailable:true,enigmaDone:true,cinemaAvailable:true,cinemaDone:true,juryAvailable:true,juryDone:!!session.state.receipt});if(header._markup!==markup){header.innerHTML=markup;header._markup=markup;}};
   updateHeader();const unsub=session.subscribe(updateHeader);
   previewHeader.querySelector('strong').textContent='3. misioa · 6. ariketa';previewHeader.querySelector('small').textContent='Taldeko erantzunak · Zerbitzariko egiaztapena';previewHeader.querySelector('a').href='./index.html';previewHeader.querySelector('.jury-finale-preview-link').remove();
   document.title='Historiaren epaimahaia · 6. ariketa';
   const stations={1:'',2:'fachoda',3:'atlas',4:'enigma',5:'cinema'};
   header.addEventListener('click',event=>{const button=event.target.closest('[data-m3-room]');if(!button||button.disabled)return;const room=Number(button.dataset.m3Room);if(Object.hasOwn(stations,room))location.assign('./berlingo-areto-sekretua.html'+(stations[room]?'?station='+stations[room]:''));});
   mountMission3ClassProgress(previewHeader,{preview:false,teamId,classId:team.data.class_id,loadRows:async()=>{const r=await db.rpc('mission3_class_progress_members',{});if(r.error)throw r.error;return r.data;}});
   attachJury(root,session,{museumUrl:'./index.html'});station.hidden=false;gate.hidden=true;if(!session.state.receipt)createRoomEntryRecorder(db)(6);
   const disposeHints=mountMission3Hints({db,context:()=>({exercise:6,stage:root.querySelector('.jury-case')?'case':'archive',host:document.querySelector('#jury-mission-bar'),completed:!!session.state.receipt||station.hidden})});
   const refresh=()=>{if(!document.hidden&&!session.state.checking)void session.load();};
   const timer=setInterval(refresh,10000);window.addEventListener('online',refresh);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
   const dispose=()=>{disposeHints();clearInterval(timer);unsub();detachJury(root);session.dispose();window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
   window.addEventListener('pagehide',dispose,{once:true});db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){dispose();station.hidden=true;location.replace('./index.html');}});return;
  }
  if(!preview||profile.role!=='teacher')throw Error('Unauthorized');
  // This published visual preview deliberately has no grading or persistence transport.
  const header=document.querySelector('#m3-jury-header');
  header.innerHTML=itineraryHeaderMarkup(6,false,false,true,{atlasAvailable:true,enigmaPreview:true,cinemaPreview:true,juryPreview:true});
  // The other rooms' preview state is held in memory on a different page, not verified here.
  const counter=header.querySelector('.m3-progress43');
  counter.textContent='— / 6';
  counter.setAttribute('aria-label','Misioko aurrerapena ez dago aurrebista honetan eskuragarri');
  counter.title='Irakaslearen aurrebista · Ez da misioko aurrerapenik gordetzen';
  const stations={1:'',2:'fachoda',3:'atlas',4:'enigma',5:'cinema'};
  header.addEventListener('click',event=>{
    const button=event.target.closest('[data-m3-room]');
    if(!button||button.disabled)return;
    const room=Number(button.dataset.m3Room);
    if(room===6||!Object.hasOwn(stations,room))return;
    location.assign('./berlingo-areto-sekretua.html?preview=1'+(stations[room]?'&station='+stations[room]:''));
  });
  mountMission3ClassProgress(document.querySelector('#jury-preview-header'));
  const session=createJurySession({preview:true});
  if(new URLSearchParams(location.search).get('finale')==='1'){
    renderJuryCeremonyPreview(root);
  }else{
    attachJury(root,session,{museumUrl:'./index.html?teacherpanel=1'});
  }
  station.hidden=false;gate.hidden=true;
  db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){detachJury(root);station.hidden=true;location.replace('./index.html?teacherpanel=1');}});
 }catch{gate.textContent='Saioa edo aurreko bost ariketen egiaztapena behar da. ';const link=document.createElement('a');link.href='./index.html';link.textContent='Museora itzuli';gate.append(link);}
}
window.addEventListener('load',init,{once:true});
