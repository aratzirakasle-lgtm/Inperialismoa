// Student lifecycle for the six existing rooms; preview never writes official data.
import {openMission4Room,readMission4Completions,loadMission4ClassProgress,M4_HOME,mission4Route} from './m4-access.mjs';
import {mountMission4Header} from './m4-mission-header.mjs?v=33';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
const $=id=>document.getElementById(id);
const copy=x=>JSON.parse(JSON.stringify(x));
export const isTeacherPreview=()=>new URLSearchParams(location.search).get('preview')==='1';
export async function connectMission4Room(exercise,{project,restore,onDeny,host=$('m4-header-host'),room=$('room')}){
 if(!window.supabase)throw Error('Supabase ez dago erabilgarri');
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 let storage;try{storage=window.localStorage}catch{}
 let status,identity,disposed=false,applying=false,busy=false,polling=false,timer,authSubscription,warningBound=false;
 const closeDialogs=()=>{for(const dialog of document.querySelectorAll('dialog[open]')){dialog.returnValue='';dialog.close()}};
 const warnNavigation=e=>{e.preventDefault();e.returnValue=''};
 function syncWarning(){const needed=!!store?.needsNavigationWarning();if(needed===warningBound)return;warningBound=needed;if(needed)window.addEventListener('beforeunload',warnNavigation);else window.removeEventListener('beforeunload',warnNavigation)}
 const paint=state=>{
  if(!status||disposed)return;
  const wasConflict=status.root.dataset.state==='conflict';syncWarning();
  status.root.dataset.state=state.completedAt?'completed':state.checking?'pending':state.conflicts.length?'conflict':state.status;
  status.text.textContent=state.completedAt?'✓ Ariketa gaindituta':state.checking?'Erantzunak egiaztatzen…':state.conflicts.length?'Taldekide batek aldaketak egin ditu. Aukeratu zein bertsio mantendu.':state.status==='error'?((!storage||state.storageError)?'Errorea · ezin izan dira aldaketak gailuan gorde.':'Konexio-arazoa · aldaketak gailuan gordeta.') :state.status==='confirmed'?'✓ Taldearen lana gordeta.':store.needsNavigationWarning()?'Gordetzen… Gailuko kopiarik ez. Ez itxi orria.':'Taldearen lana gordetzen…';
  if(state.conflicts.length)closeDialogs();
  status.local.hidden=status.remote.hidden=!state.conflicts.length;
  if(state.conflicts.length&&!wasConflict)status.remote.focus({preventScroll:true});
  status.next.hidden=!state.completedAt;status.next.style.display=state.completedAt?'inline-flex':'none';
  status.retry.hidden=state.status!=='error'||state.conflicts.length>0;
 };
 identity=await openMission4Room(db,{preview:isTeacherPreview(),exercise,storage,notify:paint});
 if(host)host.hidden=false;
 const header=mountMission4Header(host,exercise,identity.userId,{preview:identity.preview,teamId:identity.teamId,completed:identity.completed,loadCompleted:()=>readMission4Completions(db,identity.teamId),loadRows:()=>loadMission4ClassProgress(db)});
 const store=identity.store;
 // Formative observations are optional, never block saving, awarding or preview.
 let observationQueue=Promise.resolve();
 function observeCheck(correct=null){if(!store||disposed||store.state.completedAt||typeof correct!=='boolean'&&correct!==null)return;observationQueue=observationQueue.then(()=>db.rpc('mission4_observe',{p_exercise:exercise,p_correct:correct})).catch(()=>{});}
 if(store)observeCheck();
 const home=identity.preview?'./index.html?teacherpanel=1#mission4':M4_HOME;
 function apply(){if(!store||disposed)return;applying=true;try{restore(copy(store.state.draft),!!store.state.completedAt)}finally{applying=false}}
 function save(){if(!store||disposed||applying||store.state.completedAt||store.state.checking||store.state.conflicts.length)return false;return store.edit(project())}
 async function submit(){
  if(!store||disposed||busy)return 'unavailable';
  if(store.state.completedAt)return 'completed';
  if(store.state.conflicts.length)return 'conflict';
  if(!save())return 'save-error';
  busy=true;
  try{const result=await store.submit();if(result==='completed')await header?.refreshConfirmed();return result}
  finally{busy=false}
 }
 async function refresh(){
  if(!store||disposed||busy||polling||document.hidden)return;
  polling=true;
  try{const before=JSON.stringify(store.state.draft),seal=store.state.completedAt;
   if(store.state.conflicts.length||!await store.flush()||!await store.load()){try{const access=await db.rpc('mission4_access_status',{});if(!access.error&&access.data===false){dispose();onDeny?.()}}catch{}return}
   if(!store.state.conflicts.length&&(before!==JSON.stringify(store.state.draft)||seal!==store.state.completedAt)){if(store.state.completedAt&&!seal)closeDialogs();apply()}
   if(store.state.completedAt)await header?.refreshConfirmed();
  }finally{polling=false}
 }
 function guard(e){
  if(!store||(!busy&&!store.state.conflicts.length))return;
  if(status?.root.contains(e.target)||status?.next.contains(e.target)||e.type==='keydown'&&['Tab','Escape'].includes(e.key))return;
  if(room?.contains(e.target)||e.target.closest?.('dialog')){e.preventDefault();e.stopImmediatePropagation()}
 }
 function dispose(){if(disposed)return;disposed=true;clearInterval(timer);window.removeEventListener('online',refresh);window.removeEventListener('pageshow',resumeVisible);document.removeEventListener('visibilitychange',resumeVisible);window.removeEventListener('beforeunload',warnNavigation);window.removeEventListener('pagehide',hide);for(const type of ['click','keydown','pointerdown','drop','dragstart'])document.removeEventListener(type,guard,true);authSubscription?.unsubscribe?.();store?.dispose();header?.destroy();status?.root.remove();status?.next.remove()}
 function hide(e){if(!e.persisted)dispose()}
 function resumeVisible(){if(!document.hidden)void refresh()}
 const auth=db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){dispose();onDeny?.()}});
 authSubscription=auth?.data?.subscription;
 if(store){
  const root=document.createElement('div');root.className='m4-save-status';root.setAttribute('role','status');root.setAttribute('aria-live','polite');
  const text=document.createElement('span');root.append(text);
  function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;root.append(b);return b}
  const local=button('Nire aldaketak mantendu',()=>{if(store.resolve('local')){apply();void store.flush()}});
  const remote=button('Taldearen bertsioa hartu',()=>{if(store.resolve('remote')){apply();void store.flush()}});
  const retry=button('Saiatu berriro',()=>void refresh());
  const next=document.createElement('a');next.className='m4-continue';next.href=mission4Route(exercise+1);next.textContent=exercise===6?'IV. ZIGILUA ETA DOMINA ›':'HURRENGO ARIKETA · '+(exercise+1)+'. ARIKETA ›';next.setAttribute('aria-label',exercise===6?'Ikusi laugarren zigilua eta domina':'Jarraitu '+(exercise+1)+'. ariketara');next.hidden=true;
  // Keep the continuation outside the panorama, award overlay and scrolling room.
  // The server-confirmed completion remains its only visibility condition.
  next.style.cssText='position:fixed;z-index:10000;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));box-sizing:border-box;max-width:calc(100vw - 24px);min-height:48px;padding:13px 20px;border:2px solid #d5d69c;border-radius:8px;background:linear-gradient(#456f42,#234b35);color:#fff3cb;font:700 15px/1.3 Georgia,serif;text-decoration:none;text-align:center;box-shadow:0 3px 14px #0009;white-space:normal';
  document.body.append(next);
  if(exercise===1||exercise===4){const hint=document.createElement('span');hint.className='m4-pan-hint';hint.textContent='↔ Mugitu aretoa alboetara kontrol guztiak ikusteko.';root.append(hint);const viewport=exercise===1?document.getElementById('viewport'):room?.querySelector('.viewport');if(viewport){viewport.tabIndex=0;viewport.setAttribute('aria-label','Erakusketa panoramikoa; mugitu alboetara')}}
  status={root,text,local,remote,retry,next};host.append(root);paint(store.state);
  for(const type of ['click','keydown','pointerdown','drop','dragstart'])document.addEventListener(type,guard,true);
  window.addEventListener('online',refresh);window.addEventListener('pageshow',resumeVisible);document.addEventListener('visibilitychange',resumeVisible);timer=setInterval(refresh,5000);
 }
 window.addEventListener('pagehide',hide);
 if(!identity.preview){for(const a of document.querySelectorAll('a[href*="teacherpanel"]'))a.href=M4_HOME;for(const note of document.querySelectorAll('[data-m4-student-note]'))note.textContent=note.dataset.m4StudentNote;}
 return {preview:identity.preview,userId:identity.userId,header,store,home,route:n=>mission4Route(n,{preview:identity.preview}),apply,save,submit,observeCheck,dispose,get confirmed(){return !!store?.state.completedAt}};
}
export function mission4SubmitMessage(status){return status==='rejected'?'Erantzunen bat ez da zuzena. Berrikusi eta saiatu berriro.':status==='conflict'?'Taldearen aldaketak sinkronizatu behar dira.':'Ezin izan da egiaztatu. Saiatu berriro konexioa berreskuratzean.'}

// A failed authorization or connection always offers a safe route back and retry.
export function mission4GateActions(gate){
 if(!gate)return;
 const link=gate.querySelector('a');
 if(link)link.href=isTeacherPreview()?'./index.html?teacherpanel=1#mission4':M4_HOME;
 if(gate.querySelector('button'))return;
 const retry=document.createElement('button');retry.type='button';retry.textContent='Saiatu berriro';retry.style.cssText='display:inline-block;margin:12px;padding:8px 14px;min-height:44px;cursor:pointer;font:inherit';retry.onclick=()=>location.reload();gate.append(retry);
}
