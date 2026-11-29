// Optional classroom integration for the approved room UIs. It does not activate the public route.
import {roomContract,encodeRoomDraft,decodeRoomDraft} from './m3-classroom-contract.mjs';
import {createClassroomRoomSession} from './m3-classroom-room-session.mjs';
import {classroomRoomTransport,mission3Pending} from './m3-classroom-transport.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const canonical=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));

export function applyClassroomState(room,target,remote){
 const oldPhase=target.phase||0,oldActive=target.active;
 decodeRoomDraft(room,remote.draft,target);
 const seals=remote.stages;
 target.classroom=true;target.serverReceipt=remote.receipt;
 if(room===1){
  target.actChecked=seals.includes('act');
  target.audit.classroom=true;target.audit.checked=seals.includes('map');
  target.cartoon.classroom=true;target.cartoon.quizChecked=seals.includes('quiz');target.cartoon.checked=seals.includes('cartoon');
 }else if(room===2){
  target.sealed=['axes','encounter','telegram'].map(x=>seals.includes(x));
  target.unlocked=target.sealed[0]?(target.sealed[1]?2:1):0;
  target.phase=Math.min(oldPhase,target.unlocked);
 }else if(room===3)target.checked=seals.includes('atlas');
 else if(room===4){
  target.verified=Object.fromEntries(['A','B','C','D'].filter(x=>seals.includes('clue_'+x)).map(x=>[x,true]));
  target.identitiesChecked=seals.includes('identities');target.checked=seals.includes('inventory');
 }else if(room===5){
  target.results={};target.completed=[];target.filmsChecked=new Set();
  for(const id of ['a','b','c']){
   if(seals.includes('identify_'+id)){target.results['t_'+id+'_sender']='right';target.introsSeen.add(id);}
   if(seals.includes('film_'+id)){
    const stage=roomContract(5).stages.find(s=>s.id==='film_'+id);
    for(const field of stage.fields)target.results[field]='right';
    target.completed.push(id);target.filmsChecked.add(id);
   }
  }
  const available=['a','b','c'].filter((id,i)=>i===0||['a','b','c'].slice(0,i).every(x=>target.completed.includes(x)));
  target.active=available.includes(oldActive)?oldActive:available[available.length-1];
 }
 return target;
}

export async function connectClassroomRoom(room,target,db,scope,{storage,onStatus=()=>{},onComplete=()=>{}}={}){
 const pending=storage?mission3Pending(storage,{...scope,room}):undefined;
 const session=createClassroomRoomSession(room,{transport:classroomRoomTransport(db,room),pending});
 if(!await session.load()){session.dispose();throw Error('Room access not confirmed');}
 let render=null,disposed=false,reported=false,applying=false;
 // Remember the last authoritative view; visual-only interactions don't trigger hydration.
 let last=null;
 function reconcile(force=false){
  const snapshot=JSON.stringify([canonical(session.state.draft),session.state.stages,session.state.receipt]);
  if(force||snapshot!==last){
   last=snapshot;
   applying=true;
   try{applyClassroomState(room,target,session.state);render?.();}finally{applying=false;}
  }
  onStatus(session.state);
  if(session.state.receipt&&!reported){reported=true;onComplete(session.state.receipt);}
 }
 // An empty authoritative draft still has legitimate default map values in the UI.
 // Do not persist those until an actual local interaction changes the visible answer state.
 reconcile(true);
 let visible=canonical(encodeRoomDraft(room,target));
 function onChange(){
  if(applying||disposed||session.state.busy||session.state.receipt)return;
  const draft=canonical(encodeRoomDraft(room,target));
  if(same(visible,draft))return;
  visible=draft;
  session.edit(draft);
  last=JSON.stringify([canonical(session.state.draft),session.state.stages,session.state.receipt]);
 }
 const unsubscribe=session.subscribe(()=>{
  if(disposed)return;
  // The edit callback fires synchronously; defer hydration of local edits to avoid resetting visual state.
  if(!applying){const current=canonical(encodeRoomDraft(room,target));const wanted=canonical(session.state.draft);
   if(session.state.status==='pending'&&same(current,wanted)&&same(visible,current)){
    onStatus(session.state);return;
   }
   reconcile();visible=canonical(encodeRoomDraft(room,target));
  }
 });
 const options={
  busy:()=>session.state.busy||disposed||session.state.status==='loading',
  async checkStage(id){
   onChange();
   const result=await session.checkStage(id);
   reconcile();visible=canonical(encodeRoomDraft(room,target));
   if(result==='stage-approved'&&roomContract(room).stages.every(s=>session.state.stages.includes(s.id))){
    const final=await session.verify();reconcile();visible=canonical(encodeRoomDraft(room,target));
    if(final!=='approved')return 'unavailable';
   }
   return result;
  }
 };
 return {session,options,onChange,
  bind(sync){render=typeof sync==='function'?sync:null;},
  refresh:()=>session.refresh(),
  resolve(version){session.resolve(version);reconcile();visible=canonical(encodeRoomDraft(room,target));},
  dispose({signOut=false}={}){disposed=true;unsubscribe();session.dispose({signOut});}
 };
}
