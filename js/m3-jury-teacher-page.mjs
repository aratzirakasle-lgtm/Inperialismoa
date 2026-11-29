import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {createJurySession} from './m3-jury-session.mjs?v=iturri-bakarra1';
import {attachJury,detachJury} from './m3-jury-ui.mjs?v=iturri-kartelak2';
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
  const session=createJurySession({preview:true});
  attachJury(root,session,{museumUrl:'./index.html?teacherpanel=1'});
  station.hidden=false;gate.hidden=true;
  db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){detachJury(root);station.hidden=true;location.replace('./index.html?teacherpanel=1');}});
 }catch{gate.textContent='Irakaslearen saioa behar da. ';const link=document.createElement('a');link.href='./index.html?teacherpanel=1';link.textContent='Museora itzuli';gate.append(link);}
}
window.addEventListener('load',init,{once:true});
