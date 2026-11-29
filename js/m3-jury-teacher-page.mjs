import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {createJurySession} from './m3-jury-session.mjs?v=iturri-bakarra1';
import {attachJury,detachJury,renderJuryCeremonyPreview} from './m3-jury-ui.mjs?v=hirugarren-zigilua1';
import {itineraryHeaderMarkup} from './m3-itinerary.mjs?v=jury-nav6';
import {mountMission3ClassProgress} from './m3-classroom-progress.mjs?v=m3-taldeak1';
async function init(){
 const gate=document.querySelector('#jury-gate'),station=document.querySelector('#station'),root=document.querySelector('#station-body');
 try{
  if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('Preview only');
  const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)throw Error('No user');
  const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();
  if(pe||profile?.role!=='teacher')throw Error('Teacher only');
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
 }catch{gate.textContent='Irakaslearen saioa behar da. ';const link=document.createElement('a');link.href='./index.html?teacherpanel=1';link.textContent='Museora itzuli';gate.append(link);}
}
window.addEventListener('load',init,{once:true});
