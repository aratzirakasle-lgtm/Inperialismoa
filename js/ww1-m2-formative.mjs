// Explicitly opt-in, independent from grading and drafts. No answer or free text.
export const phaseNames=Object.freeze([
 ['Schlieffen plana','Benetan gertatutakoa','Jeanen txostena','Marnerako bidean','Jeanen egunkaria'],
 ['Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen txostena'],
 ['Lur azpiko mundua','Zergatik gelditu da frontea?','Bi txosten, urtebeteko aldea'],
 ['Motxilako bost ohar','Gorputzean eta gogoan','Reimsera bidali gabeko gutuna'],
 ['Bi berri Frantziatik','Bi argazkiren atzean','Higaduraren azalpena'],
 ['Atlaseko albisteak','Ipar itsasoko hariak','1916ko azken orria']
]);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validFormativeEvent(e){
 return !!e&&typeof e==='object'&&Object.keys(e).sort().join(',')==='exercise,id,kind,phase'&&typeof e.id==='string'&&uuid.test(e.id)&&Number.isInteger(e.exercise)&&e.exercise>=1&&e.exercise<=6&&Number.isInteger(e.phase)&&
 (e.kind==='technical'?e.phase===0:['passed','incorrect'].includes(e.kind)&&e.phase>=1&&e.phase<=phaseNames[e.exercise-1].length);
}
export function localCheck(enabled,type,exercise,phase,correct){
 if(!enabled||parent===window||typeof correct!=='boolean')return;
 try{parent.postMessage({type,action:'formative',event:{id:crypto.randomUUID(),exercise,phase,kind:correct?'passed':'incorrect'}},location.origin)}catch{}
}
// One key per event, preventing unrelated tabs from replacing an entire journal.
export function createFormativeQueue({store,scope,storage,isCurrent=()=>true,max=256}){
 const prefix='inperialismoa:ww1:m2:formative:v1:'+encodeURIComponent(scope)+':';
 const pending=new Map();let busy=false,closed=false;
 const active=()=>!closed&&isCurrent();
 function recover(){try{for(let i=0;i<storage.length&&pending.size<max;i++){const k=storage.key(i);if(!k?.startsWith(prefix))continue;const e=JSON.parse(storage.getItem(k));if(validFormativeEvent(e)&&k===prefix+e.id)pending.set(e.id,e)}}catch{}}
 recover();
 function record(e){if(!active()||!validFormativeEvent(e)||pending.has(e.id)||pending.size>=max)return false;pending.set(e.id,e);try{storage?.setItem(prefix+e.id,JSON.stringify(e))}catch{}return true}
 async function flush(){if(!active()||busy)return;busy=true;recover();try{
  for(const [id,e] of pending){if(!active())break;try{const result=await store.record(e);if(!active())break;if(!['accepted','duplicate'].includes(result))break;pending.delete(id);try{storage?.removeItem(prefix+id)}catch{}}catch{break}}
 }finally{busy=false}}
 return {record,flush,close(){closed=true},get size(){return pending.size}};
}
export function createWarM2FormativeStore({client,teamId}){
 if(!client||!teamId)throw Error('Missing fixture adapter');
 return {async record(e){if(!validFormativeEvent(e))throw Error('Invalid event');
 const {data,error}=await client.rpc('ww1_m2_record_formative',{p_team_id:teamId,p_event_id:e.id,p_exercise:e.exercise,p_phase:e.phase,p_kind:e.kind});
 if(error)throw error;if(!['accepted','duplicate'].includes(data))throw Error('Invalid receipt');return data}};
}
