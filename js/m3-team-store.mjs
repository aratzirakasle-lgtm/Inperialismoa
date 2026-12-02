/* Mission 3 shared room store. Not mounted in the teacher previews.
 * Room adapters must project each answer to a canonical top-level field.
 * The server—not this module—decides correct answers, access and completion.
 */
const copy=x=>JSON.parse(JSON.stringify(x));
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const canonical=x=>Array.isArray(x)?x.map(canonical):object(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const validDraft=x=>object(x)&&JSON.stringify(x).length<=32000;
const stamp=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x)&&/(Z|[+-]\d{2}:?\d{2})$/i.test(x)&&Number.isFinite(Date.parse(x));
export function mergeMission3Drafts(base,local,remote){
 const draft=copy(remote),conflicts=[];
 for(const k of new Set([...Object.keys(base),...Object.keys(local)])){
  if(same(base[k],local[k]))continue;
  if(!same(base[k],remote[k])&&!same(local[k],remote[k]))conflicts.push(k);
  if(Object.hasOwn(local,k))Object.defineProperty(draft,k,{value:copy(local[k]),enumerable:true,writable:true,configurable:true});
  else delete draft[k];
 }
 return {draft,conflicts};
}
export function createMission3Rpc(client,exercise){
 if(!Number.isInteger(exercise)||exercise<1||exercise>6)throw Error('Invalid exercise');
 async function call(name,extra={}){
  const {data,error}=await client.rpc(name,{p_exercise:exercise,...extra});
  if(error)throw error;
  if(!object(data)||!validDraft(data.draft)||!Number.isSafeInteger(data.revision)||data.revision<0||
    !['loaded','saved','conflict','completed','rejected','incomplete'].includes(data.status)||
    (data.status==='completed'&&!stamp(data.completedAt)))throw Error('Invalid server snapshot');
  return data;
 }
 return {load:()=>call('mission3_load_draft'),save:(revision,draft)=>call('mission3_save_draft',{p_revision:revision,p_draft:draft}),
 submit:revision=>call('mission3_submit_exercise',{p_revision:revision})};
}
export function createMission3RoomStore({transport,teamId,userId,exercise,storage,debounce=250,notify=()=>{}}){
 if(!teamId||!userId||!Number.isInteger(exercise)||exercise<1||exercise>6)throw Error('Missing authorized identity or room');
 const key='m3:pending:v1:'+encodeURIComponent(teamId)+':'+encodeURIComponent(userId)+':'+exercise;
 let base={},revision=0,loaded=false,cached=false,timer,writing,loading,submitting,disposed=false;
 const state={draft:{},status:'pending',conflicts:[],completedAt:null,missionCompletedAt:null,storageError:false,checking:false,feedback:{}};
 let checkedDraft={};
 function pruneFeedback(){for(const k of Object.keys(state.feedback))if(!same(state.draft[k],checkedDraft[k]))delete state.feedback[k]}
 const emit=()=>{if(!disposed)notify(state);};
 const dirty=()=>!same(base,state.draft);
 function persist(){
  if(!storage)return;
  try{
   if(!state.completedAt&&(dirty()||state.conflicts.length))storage.setItem(key,JSON.stringify({base,draft:state.draft,revision,conflicts:state.conflicts}));
   else storage.removeItem(key);
   state.storageError=false;
  }catch{state.storageError=true;}
 }
 try{
  const c=JSON.parse(storage?.getItem(key)||'null');
  if(c&&validDraft(c.base)&&validDraft(c.draft)&&Number.isSafeInteger(c.revision)&&c.revision>=0){
   base=copy(c.base);revision=c.revision;state.draft=copy(c.draft);cached=true;
   state.conflicts=Array.isArray(c.conflicts)?c.conflicts.filter(k=>typeof k==='string'):[];state.status='pending';
  }
 }catch{state.storageError=true;}
 function accept(s){
  if(!object(s)||!validDraft(s.draft)||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error('Invalid snapshot');
  if(s.status==='completed'){
   if(!stamp(s.completedAt))throw Error('Missing confirmed time');
   state.completedAt=s.completedAt;
   state.missionCompletedAt=stamp(s.missionCompletedAt)?s.missionCompletedAt:null;
   base=copy(s.draft);revision=s.revision;state.draft=copy(s.draft);state.conflicts=[];state.status='completed';state.feedback={};checkedDraft={};
   persist();return;
  }
  if(s.revision<revision&&loaded)throw Error('Stale server response');
  const merged=mergeMission3Drafts(base,state.draft,s.draft);
  // A persisted conflict stays unresolved until explicitly chosen, even after reload.
  state.conflicts=[...new Set([...state.conflicts,...merged.conflicts])].filter(k=>!same(merged.draft[k],s.draft[k]));
  base=copy(s.draft);revision=s.revision;state.draft=merged.draft;
  state.status=state.conflicts.length?'conflict':dirty()?'pending':'confirmed';
  pruneFeedback();persist();
 }
 function load(){
  if(disposed)return Promise.resolve(false);
  if(loading)return loading;
  if(writing)return writing.then(()=>load());
  loading=(async()=>{try{const s=await transport.load();accept(s);loaded=true;cached=true;emit();return true;}catch{state.status=state.conflicts.length?'conflict':'error';persist();emit();return false;}})().finally(()=>{loading=undefined;});
  return loading;
 }
 function schedule(){
  clearTimeout(timer);
  if(!disposed&&!state.conflicts.length&&!state.completedAt)timer=setTimeout(()=>void flush(),debounce);
 }
 function edit(draft){
  if(disposed||(!loaded&&!cached)||state.completedAt||state.checking||state.conflicts.length||!validDraft(draft))return false;
  if(same(state.draft,draft))return true;
  state.draft=copy(draft);pruneFeedback();state.status='pending';persist();emit();schedule();return true;
 }
 async function flush(){
  clearTimeout(timer);
  if(disposed||state.conflicts.length)return false;
  if(writing)return writing;
  if(loading)await loading;
  if(!loaded&&!await load())return false;
  // Another flush may have started while we waited for a shared load.
  if(disposed||state.conflicts.length)return false;
  if(writing)return writing;
  if(state.completedAt)return true;
  writing=(async()=>{
   let retries=0;
   try{
    while(dirty()&&!state.completedAt&&!disposed){
     const sent=copy(state.draft),old=copy(base),rev=revision;
     const s=await transport.save(rev,sent);
     if(!['saved','conflict','completed'].includes(s.status))throw Error('Invalid save status');
     // Edits made while a successful request was in flight must be preserved.
     if(s.status==='saved')base=sent;
     try{accept(s);}catch(e){base=old;throw e;}
     if(state.conflicts.length){emit();return false;}
     if(s.status==='conflict'&&++retries>5){state.status='error';persist();emit();return false;}
     if(s.status==='saved')retries=0;
     emit();
    }
    if(!state.completedAt)state.status='confirmed';
    persist();emit();return !disposed;
   }catch{state.status='error';persist();emit();return false;}
  })().finally(()=>{writing=undefined;});
  return writing;
 }
 function resolve(choice){
  if(disposed||state.checking||!state.conflicts.length||!['local','remote'].includes(choice))return false;
  if(choice==='remote'){
   const next=copy(state.draft);
   for(const k of state.conflicts){if(Object.hasOwn(base,k))Object.defineProperty(next,k,{value:copy(base[k]),enumerable:true,writable:true,configurable:true});else delete next[k];}
   state.draft=next;
  }
  state.conflicts=[];pruneFeedback();state.status=dirty()?'pending':'confirmed';persist();emit();schedule();return true;
 }
 function submit(){
  if(submitting)return submitting;
  if(disposed)return Promise.resolve('unavailable');
  state.checking=true;emit();
  submitting=(async()=>{
   try{
    if(!await flush())return state.conflicts.length?'conflict':'save-error';
    if(state.completedAt)return 'completed';
    const s=await transport.submit(revision);
    if(!['completed','conflict','rejected','incomplete'].includes(s.status))throw Error('Invalid verification status');
    accept(s);
    if([3,6].includes(exercise)&&s.status==='rejected'&&Array.isArray(s.incorrectFields)){const allowed=k=>typeof k==='string'&&(exercise===6?/^j[1-6]_(verdict|evidence|argument)$/.test(k):/^(territory_[a-z]+|strategy_(uk|fr|de)|rivalry|checked)$/.test(k));if(s.incorrectFields.every(allowed)){checkedDraft=copy(s.draft);state.feedback=Object.fromEntries(Object.keys(checkedDraft).filter(allowed).map(k=>[k,s.incorrectFields.includes(k)?'incorrect':'correct']));pruneFeedback()}}
    return s.status;
   }catch{state.status='error';persist();return 'unavailable';}
   finally{state.checking=false;emit();}
  })().finally(()=>{submitting=undefined;});
  return submitting;
 }
 return {state,load,edit,flush,resolve,submit,dispose(){disposed=true;clearTimeout(timer);persist();}};
}
