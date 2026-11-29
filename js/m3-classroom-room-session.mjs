import {roomContract,stageReady} from './m3-classroom-contract.mjs';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const copy=x=>JSON.parse(JSON.stringify(x));
const own=(obj,k)=>Object.hasOwn(obj,k);
const fieldMerge=(base,local,remote)=>{
 const draft=copy(remote),conflicts=[];
 for(const k of new Set([...Object.keys(base),...Object.keys(local)])){
  if(eq(base[k],local[k]))continue;
  if(!eq(base[k],remote[k])&&!eq(local[k],remote[k]))conflicts.push(k);
  if(own(local,k))draft[k]=local[k];else delete draft[k];
 }
 return {draft,conflicts};
};
export function createClassroomRoomSession(room,{transport,pending}={}){
 const contract=roomContract(room);
 if(room===6)throw new RangeError('Use the jury session for room 6');
 if(!transport?.load||!transport?.save||!transport?.stage||!transport?.verify)throw new TypeError('Missing transport');
 const state={draft:{},stages:[],revision:0,receipt:null,status:'loading',conflicts:[],busy:false};
 let base={},serverStages=[],loaded=false,closed=false,inflight=null,timer=null;
 const listeners=new Set();
 const notify=()=>{if(!closed)for(const fn of listeners)fn(state);};
 const dirty=()=>!eq(base,state.draft);
 function recalc(){
  const stages=[];
  for(const stage of contract.stages){
   if(serverStages.includes(stage.id)&&stage.requires.every(id=>stages.includes(id))&&stage.fields.every(k=>eq(state.draft[k],base[k])))stages.push(stage.id);
  }
  state.stages=stages;
 }
 function stash(){
  if(!pending||closed)return;
  if(dirty())pending.write({base,revision:state.revision,draft:state.draft});else pending.clear();
 }
 function accept(result,comparisonBase,local){
  if(!Number.isSafeInteger(result?.revision)||result.revision<state.revision||!result.draft||!Array.isArray(result.stages))throw Error('Invalid revision or stages');
  if(result.stages.some(id=>!contract.stages.some(s=>s.id===id)))throw Error('Unknown confirmed stage');
  const remote=copy(result.draft);
  const merged=fieldMerge(comparisonBase,local,remote);
  base=remote;state.revision=result.revision;serverStages=[...result.stages];
  if(result.status==='approved'){
   if(result.receipt?.scope!=='room'||result.receipt.room!==room)throw Error('Wrong room receipt');
   state.receipt=result.receipt;
   state.draft=remote;state.conflicts=[];
  }else{state.draft=merged.draft;state.conflicts=merged.conflicts;}
  recalc();state.status=state.conflicts.length?'conflict':dirty()?'pending':'confirmed';stash();notify();
 }
 function schedule(){clearTimeout(timer);if(!closed&&!state.receipt&&!state.conflicts.length)timer=setTimeout(()=>void flush(),300);}
 function serialize(fn){
  if(inflight)return inflight.then(()=>closed?false:serialize(fn));
  if(closed)return Promise.resolve(false);
  const run=Promise.resolve().then(fn).catch(()=>{if(!closed){state.status='error';stash();notify();}return false;}).finally(()=>{if(inflight===run)inflight=null;});
  inflight=run;return run;
 }
 function load(){return serialize(async()=>{
  if(loaded)return true;
  const result=await transport.load();if(closed)return false;
  const cached=pending?.read();
  accept(result,result.draft,result.draft);loaded=true;
  if(cached&&!state.receipt&&cached.base&&cached.draft){
   const merged=fieldMerge(cached.base,cached.draft,base);state.draft=merged.draft;state.conflicts=merged.conflicts;
   recalc();state.status=state.conflicts.length?'conflict':dirty()?'pending':'confirmed';stash();notify();
   if(dirty())schedule();
  }
  return true;
 });}
 function flush(){clearTimeout(timer);return serialize(async()=>{
  if(!loaded||state.conflicts.length)return false;
  while(dirty()&&!state.receipt&&!closed){
   const sent=copy(state.draft),previous=copy(base);
   const result=await transport.save({revision:state.revision,draft:sent});if(closed)return false;
   accept(result,result.status==='conflict'?previous:sent,state.draft);
   if(state.conflicts.length)return false;
  }
  return !closed;
 });}
 function edit(draft){
  if(!loaded||closed||state.receipt||state.busy)return false;
  const next=copy(draft);
  for(const [k,v] of Object.entries(next)){
   const spec=contract.fields[k];if(!spec)throw Error('Unknown field');
   if(spec.count!==undefined){
    if(!Array.isArray(v)||v.length<1||v.length>spec.count||new Set(v).size!==v.length||!v.every(x=>spec.choices.includes(x)))throw Error('Invalid set');
    next[k]=[...v].sort();
   }else if(!spec.choices.includes(v))throw Error('Invalid choice');
  }
  if(eq(state.draft,next))return false;
  state.draft=next;recalc();state.status=state.conflicts.length?'conflict':'pending';stash();notify();schedule();return true;
 }
 async function checkStage(id){
  if(!loaded||closed||state.busy||state.receipt||state.conflicts.length)return 'unavailable';
  const stage=contract.stages.find(s=>s.id===id);
  if(!stage||!stageReady(room,id,state.draft)||!stage.requires.every(x=>state.stages.includes(x)))return 'incomplete';
  if(state.stages.includes(id))return 'stage-approved';
  state.busy=true;notify();
  try{
   if(!await flush())return 'conflict';
   const previous=copy(base),local=copy(state.draft);
   const result=await transport.stage(id,state.revision);if(closed)return 'unavailable';
   if(result.status==='stage-rejected')return result.status;
   accept(result,previous,local);
   return result.status;
  }catch{state.status='error';return 'unavailable';}
  finally{state.busy=false;notify();}
 }
 async function verify(){
  if(!loaded||closed||state.busy||state.conflicts.length)return 'unavailable';
  if(state.receipt)return 'approved';
  if(!contract.stages.every(s=>state.stages.includes(s.id)&&stageReady(room,s.id,state.draft)))return 'incomplete';
  state.busy=true;notify();
  try{
   if(!await flush())return 'conflict';
   if(!contract.stages.every(s=>state.stages.includes(s.id)))return 'conflict';
   const previous=copy(base),local=copy(state.draft);
   const result=await transport.verify({revision:state.revision,draft:local});if(closed)return 'unavailable';
   if(result.status==='rejected')return result.status;
   accept(result,previous,local);return result.status;
  }catch{state.status='error';return 'unavailable';}
  finally{state.busy=false;notify();}
 }
 return {state,load,edit,flush,checkStage,verify,
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);},
  refresh(){if(!loaded)return load();if(state.busy||state.conflicts.length||state.receipt||closed)return Promise.resolve(false);return serialize(async()=>{
   const previous=copy(base),result=await transport.load();if(closed||state.busy||state.conflicts.length)return false;
   accept(result,previous,state.draft);if(dirty())schedule();return true;
  });},
  resolve(version){
   if(!state.conflicts.length||!['local','remote'].includes(version))return;
   if(version==='remote')for(const k of state.conflicts){if(own(base,k))state.draft[k]=base[k];else delete state.draft[k];}
   state.conflicts=[];recalc();state.status=dirty()?'pending':'confirmed';stash();notify();schedule();
  },
  dispose({signOut=false}={}){if(!closed){clearTimeout(timer);closed=true;listeners.clear();}if(signOut)pending?.clear();}
 };
}
