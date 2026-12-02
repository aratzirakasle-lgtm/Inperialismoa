// Student adapter: the server is the only source of the mission receipt.
import {createMission3RoomStore,createMission3Rpc} from './m3-team-store.mjs?v=jury-feedback1';
import {normalizeDraft,progress,TOTAL} from './m3-jury.mjs';
const validTime=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x)&&/(Z|[+-]\d{2}:?\d{2})$/i.test(x)&&Number.isFinite(Date.parse(x));
export function createJuryTeamSession({db,teamId,userId,teamName,previousCompletedAt={},storage,transport=createMission3Rpc(db,6)}){
 const listeners=new Set();let history=[],submitting,refreshing,lastDraft='{}',ownEdit=false;
 const state={draft:{},save:'pending',conflict:null,checking:false,receipt:null,feedback:{}};
 const emit=()=>listeners.forEach(fn=>fn(state));
 const store=createMission3RoomStore({transport,teamId,userId,exercise:6,storage,notify(s){
  const draft=normalizeDraft(s.draft),serialized=JSON.stringify(draft);
  if(serialized!==lastDraft&&!ownEdit)history=[];
  lastDraft=serialized;state.draft=draft;state.checking=s.checking;state.feedback={...s.feedback};
  state.conflict=s.conflicts.length?{keys:s.conflicts}:null;
  state.save=s.conflicts.length?'conflict':s.storageError||s.status==='error'?'error':s.status==='confirmed'||s.completedAt?'confirmed':'pending';
  if(s.completedAt&&validTime(s.missionCompletedAt)&&progress(draft)===TOTAL)state.receipt={scope:'mission',rooms:[1,2,3,4,5,6],teamName,completedAt:s.missionCompletedAt,previousMissionIds:[1,2].filter(id=>validTime(previousCompletedAt[id])),previousCompletedAt};
  if(s.completedAt&&!state.receipt)state.save='error';
  emit();
 }});
 const change=(draft,checkpoint=true)=>{
  if(state.receipt||state.checking||state.conflict)return false;
  const next=normalizeDraft(draft);if(JSON.stringify(next)===JSON.stringify(state.draft))return true;
  const previous=state.draft;ownEdit=true;try{if(!store.edit(next))return false;if(checkpoint)history.push(previous);emit();return true;}finally{ownEdit=false;}
 };
 const load=()=>{if(refreshing)return refreshing;refreshing=(async()=>{if(state.checking)return true;const ok=await store.load();if(ok&&!state.receipt&&!state.conflict)await store.flush();return ok;})().finally(()=>{refreshing=null;});return refreshing;};
 return {state,load,flush:async()=>state.save==='error'?load():store.flush(),canVerify:()=>true,
 subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);},edit:change,
 canUndo:()=>history.length>0&&!state.receipt&&!state.checking&&!state.conflict,
 undo(){if(this.canUndo())change(history.pop(),false);},reset(){change({});},
 resolve(choice){history=[];store.resolve(choice);void store.flush();},
 submit(){if(submitting)return submitting;if(state.receipt)return Promise.resolve('approved');if(progress(state.draft)!==TOTAL)return Promise.resolve('incomplete');
 submitting=(async()=>{const result=await store.submit();return state.receipt?'approved':result==='completed'?'unavailable':result;})().finally(()=>{submitting=null;});return submitting;},
 dispose(){listeners.clear();store.dispose();}
 };
}
