// Fase 4.3: cooperative coordination, separated from the illustrated screens.
const prefix=["","inperialismoa:ww1:m2:e1:v2:","inperialismoa:ww1:m2:e2:v1:","inperialismoa:ww1:m2:book:v1:"];
const copy=x=>JSON.parse(JSON.stringify(x));
function stable(x){if(Array.isArray(x))return '['+x.map(stable).join(',')+']';if(x!==null&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';return JSON.stringify(x)}
const equal=(a,b)=>stable(a)===stable(b);
const messages={"ready":"Taldearen lana sinkronizatuta.","saving":"Taldearen lana gordetzen…","saved":"✓ Taldearen lana gordeta.","offline":"Konexio-arazoa. Ez dago zerbitzarian baieztatuta.","conflict":"Taldeko beste bertsio bat dago. Tokiko lana ez da gainidatzi.","remote":"Taldeko aldaketak daude. Atala berriz irekitzean kargatuko dira.","completed":"Misioa zerbitzarian osatuta dago."};
export function createWarMission2Sync({store,storage,scope,valid,isCurrent=()=>true,onStatus=()=>{},onConflict=()=>false,waitMs=6000,debounce=250}){
  const slots=[null,1,2,3].map(section=>section?{section,key:prefix[section]+scope,local:null,base:null,revision:null,ready:false,conflict:false,completed:false,flight:null,timer:null,status:null,readId:0}:null);
  let closed=false;
  const alive=()=>!closed&&isCurrent();
  function read(key){try{return JSON.parse(storage.getItem(key))}catch{return null}}
  function write(key,value){try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}}
  function notify(s,status){if(s.status===status)return;s.status=status;if(alive())onStatus(s.section,status,messages[status])}
  function validState(s,x){return valid(s.section,x)}
  function remember(s){
    // Persist only the last confirmed server baseline, separately from the local exercise.
    if(s.revision!==null)write(s.key+':shared-v1',{revision:s.revision,state:s.base});
  }
  for(const s of slots.slice(1)){
    const local=read(s.key),meta=read(s.key+':shared-v1');
    if(validState(s,local))s.local=local;
    if(meta&&Number.isSafeInteger(meta.revision)&&meta.revision>=0&&
       (meta.revision===0&&meta.state===null||meta.revision>0&&validState(s,meta.state))){
      s.base=meta.state;s.revision=meta.revision;
    }
  }
  const dirty=s=>s.local!==null&&!equal(s.local,s.base);
  const remoteRow=(s,rows)=>rows[s.section]??{state:null,revision:0};
  function adopt(s,row){
    s.base=copy(row.state);s.revision=row.revision;s.local=copy(row.state);
    s.conflict=false;s.ready=true;
    if(s.local!==null)write(s.key,s.local);
    remember(s);notify(s,'ready');
  }
  function acknowledge(s,row){
    s.base=copy(row.state);s.revision=row.revision;s.ready=true;s.conflict=false;
    remember(s);
  }
  function reconcile(s,row,entering){
    if(s.completed)return;
    const sameBase=s.revision===row.revision&&equal(s.base,row.state);
    // Same exact remote snapshot confirms an earlier response even if its acknowledgement was lost.
    if(s.local!==null&&equal(s.local,row.state)){acknowledge(s,row);notify(s,'saved');return}
    if(sameBase){
      s.ready=true;s.conflict=false;
      notify(s,dirty(s)?'saving':'ready');
      if(dirty(s))schedule(s);
      return;
    }
    // A vanished or older remote revision is not a blank permission to resurrect stale work.
    if(s.revision!==null&&row.revision<s.revision){s.ready=false;s.conflict=true;notify(s,'conflict');return}
    if(s.local===null||!dirty(s)){
      if(entering)adopt(s,row);
      else{ s.ready=false;notify(s,'remote') }
      return;
    }
    if(s.revision===null&&row.revision===0){
      acknowledge(s,row);notify(s,'saving');schedule(s);return;
    }
    s.ready=false;s.conflict=true;notify(s,'conflict');
    // Only on deliberate entry, and only with a recoverable local backup, offer the server version.
    if(entering&&row.revision>0&&onConflict(s.section)===true){
      if(write(s.key+':conflict-v1',{state:s.local,revision:s.revision,at:new Date().toISOString()}))
        adopt(s,row);
    }
  }
  async function bounded(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout')),waitMs)})])}finally{clearTimeout(timer)}}
  async function readRemote(s,entering){
    if(!alive())return;
    const id=++s.readId;
    try{
      const data=await bounded(store.load());
      // A newer read or save invalidates an older in-flight response.
      if(!alive()||id!==s.readId)return;
      if(data.status!=='ready')throw Error('Shared drafts unavailable');
      reconcile(s,remoteRow(s,data.drafts),entering);
    }catch{if(alive()&&id===s.readId){s.ready=false;notify(s,'offline')}}
  }
  function schedule(s){
    if(!alive()||s.completed||!s.ready||s.conflict||!dirty(s))return;
    clearTimeout(s.timer);s.timer=setTimeout(()=>{s.timer=null;void flush(s.section)},debounce);
  }
  async function flush(section){
    const s=slots[section];if(!s||!alive())return;
    if(s.flight)return s.flight;
    clearTimeout(s.timer);s.timer=null;
    if(s.completed||!s.ready||s.conflict||!dirty(s))return;
    ++s.readId;
    const snapshot=copy(s.local),expected=s.revision;
    notify(s,'saving');
    s.flight=(async()=>{
      try{
        const result=await bounded(store.save(section,snapshot,expected));
        if(!alive())return;
        if(result.status==='completed'){s.completed=true;s.ready=false;notify(s,'completed');return}
        if(result.status==='saved'){acknowledge(s,result);notify(s,dirty(s)?'saving':'saved')}
        else if(result.status==='conflict'){reconcile(s,result,false)}
        else throw Error('Shared save unavailable');
      }catch{if(alive()){s.ready=false;notify(s,'offline')}}
      finally{s.flight=null;if(alive()&&s.ready&&!s.conflict&&!s.completed&&dirty(s))schedule(s)}
    })();
    return s.flight;
  }
  async function enter(section){
    const s=slots[section];if(!s||!alive())return {};
    if(s.flight)await s.flight;
    if(alive())await readRemote(s,true);
    return {draft:s.local===null?null:copy(s.local),status:s.status,message:messages[s.status]??''};
  }
  async function refresh(section){
    const s=slots[section];if(!s||!alive()||s.flight||s.completed)return;
    // Poll detects remote changes, but never replaces the live interaction.
    await readRemote(s,false);
  }
  function record(section,state){
    const s=slots[section];if(!s||!alive()||!validState(s,state))return false;
    s.local=copy(state);write(s.key,s.local);
    if(s.completed){notify(s,'completed');return true}
    if(s.conflict||!s.ready){if(s.status==='remote'&&!equal(s.local,s.base)){s.conflict=true;notify(s,'conflict')}else if(!s.status)notify(s,'offline');return true}
    if(dirty(s)){notify(s,'saving');schedule(s)}
    return true;
  }
  function close(){closed=true;for(const s of slots.slice(1))clearTimeout(s.timer)}
  return {enter,refresh,record,flush,close};
}
