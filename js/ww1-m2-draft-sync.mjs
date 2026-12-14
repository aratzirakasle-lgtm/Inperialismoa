// WW1 M2 · durable draft coordination. No credentials or free-text notes.
const prefix=["","inperialismoa:ww1:m2:e1:v2:","inperialismoa:ww1:m2:e2:v1:","inperialismoa:ww1:m2:book:v1:"];
const copy=x=>JSON.parse(JSON.stringify(x));
function stable(x){
  if(Array.isArray(x))return '['+x.map(stable).join(',')+']';
  if(x!==null&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';
  return JSON.stringify(x);
}
const equal=(a,b)=>stable(a)===stable(b);
const messages={
  ready:"Taldearen lana sinkronizatuta.",
  saving:"Taldearen lana gordetzen…",
  saved:"✓ Taldearen lana gordeta.",
  offline:"Konexio-arazoa. Ez dago zerbitzarian baieztatuta.",
  local:"Konexio-arazoa. Gailuan gordeta; zerbitzarian baieztatu gabe.",
  unsafe:"Ez dago gordetze iraunkorrik. Ez itxi orria.",
  conflict:"Taldeko beste bertsio bat dago. Tokiko lana ez da gainidatzi.",
  remote:"Taldeko aldaketak daude. Atala berriz irekitzean kargatuko dira.",
  completed:"Misioa zerbitzarian osatuta dago."
};
export function createWarMission2Sync({store,storage,persistent=null,scope,valid,merge=()=>null,isCurrent=()=>true,onStatus=()=>{},onConflict=()=>false,onLocalConflict=()=>false,waitMs=6000,debounce=250}){
  const slots=[null,1,2,3].map(section=>section?{
    section,key:prefix[section]+scope,local:null,base:null,revision:null,
    ready:false,conflict:false,completed:false,flight:null,timer:null,status:null,readId:0,
    sent:null,durableRaw:null,durable:false,backupKey:null,backupRaw:null,updatedAt:0
  }:null);
  let closed=false;
  const alive=()=>!closed&&isCurrent();
  const validState=(s,x)=>x!==null&&valid(s.section,x);
  const dirty=s=>s.local!==null&&!equal(s.local,s.base);
  const pending=s=>dirty(s)||s.sent!==null;
  const journalKey=s=>s.key+':pending-v2';
  const remoteRow=(s,rows)=>rows[s.section]??{state:null,revision:0};
  function parse(raw){try{return JSON.parse(raw)}catch{return null}}
  function read(key){try{return parse(storage.getItem(key))}catch{return null}}
  function write(key,value){try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}}
  function readRaw(key){try{return {ok:!!persistent,raw:persistent?.getItem(key)??null}}catch{return {ok:false,raw:null}}}
  function validMeta(s,meta){
    return meta&&Number.isSafeInteger(meta.revision)&&meta.revision>=0&&
      (meta.revision===0&&meta.state===null||meta.revision>0&&validState(s,meta.state));
  }
  function validJournal(s,j){
    return j?.version===2&&validState(s,j.local)&&
      (j.revision===null&&j.base===null||validMeta(s,{revision:j.revision,state:j.base}))&&
      (j.sent===null||j.sent&&j.sent.expected===j.revision&&Number.isSafeInteger(j.sent.expected)&&
        j.sent.expected>=0&&validState(s,j.sent.state));
  }
  function notify(s,status){
    if(s.status===status)return;
    s.status=status;if(alive())onStatus(s.section,status,messages[status]);
  }
  function remember(s){
    if(s.revision!==null)write(s.key+':shared-v1',{revision:s.revision,state:s.base});
  }
  function forkKey(s){
    return journalKey(s)+':tab:'+Date.now().toString(36)+':'+Math.random().toString(36).slice(2);
  }
  function candidates(s,current){
    const found=[];
    const add=(key,raw)=>{
      const journal=parse(raw);
      if(validJournal(s,journal))found.push({key,raw,journal});
    };
    add(journalKey(s),current.raw);
    try{
      for(let i=0;i<persistent.length;i++){
        const key=persistent.key(i);
        if(typeof key==='string'&&key.startsWith(journalKey(s)+':tab:'))add(key,persistent.getItem(key));
      }
    }catch{}
    return found.sort((a,b)=>(Number(b.journal.at)||0)-(Number(a.journal.at)||0)||b.key.localeCompare(a.key));
  }
  function markEdit(s){
    const found=candidates(s,readRaw(journalKey(s)));
    s.updatedAt=Math.max(Date.now(),s.updatedAt+1,...found.map(x=>(Number(x.journal.at)||0)+1));
  }
  function persist(s){
    // Each displaced tab gets a separate durable copy. Never remove an
    // alternative merely because the main journal has been acknowledged.
    const key=journalKey(s),current=readRaw(key);
    s.durable=false;
    if(!current.ok)return;
    const pendingWork=pending(s)&&!s.completed;
    if(!pendingWork){
      const owned=s.backupKey?readRaw(s.backupKey):current;
      const ownedKey=s.backupKey||key,expected=s.backupKey?s.backupRaw:s.durableRaw;
      if(owned.ok&&owned.raw===expected){
        try{persistent.removeItem(ownedKey);s.durable=true;
          if(s.backupKey){s.backupKey=null;s.backupRaw=null}else s.durableRaw=null;
        }catch{}
      }
      return;
    }
    const next=JSON.stringify({version:2,local:s.local,base:s.base,revision:s.revision,sent:s.sent,at:s.updatedAt||(s.updatedAt=Date.now())});
    try{
      if(s.backupKey||current.raw!==s.durableRaw){
        if(!s.backupKey||readRaw(s.backupKey).raw!==s.backupRaw){
          s.backupKey=forkKey(s);s.backupRaw=null;
        }
        persistent.setItem(s.backupKey,next);s.backupRaw=next;s.durable=true;return;
      }
      persistent.setItem(key,next);s.durableRaw=next;s.durable=true;
    }catch{}
  }
  function unavailable(s){notify(s,pending(s)?s.durable?'local':'unsafe':'offline')}
  function pendingStatus(s){notify(s,s.durable?'saving':'unsafe')}
  for(const s of slots.slice(1)){
    const local=read(s.key),meta=read(s.key+':shared-v1');
    if(validState(s,local))s.local=local;
    if(validMeta(s,meta)){s.base=meta.state;s.revision=meta.revision}
    const current=readRaw(journalKey(s));s.durableRaw=current.raw;
    const found=candidates(s,current);
    let chosen=found.find(x=>s.local!==null&&equal(s.local,x.journal.local));
    if(!chosen&&(!dirty(s)||s.local===null)&&found.length){
      const primary=found.find(x=>x.key===journalKey(s));
      // Both choices are explicit; the unselected copies stay recoverable.
      chosen=found.length===1?found[0]:onLocalConflict(s.section,found.length)?found[0]:primary??found.at(-1);
    }
    if(chosen){
      const j=chosen.journal;
      s.local=j.local;s.base=j.base;s.revision=j.revision;s.sent=j.sent;s.updatedAt=Number(j.at)||0;
      if(chosen.key!==journalKey(s)){
        s.backupKey=chosen.key;s.backupRaw=chosen.raw;s.durableRaw=null;
      }
      s.durable=true;write(s.key,s.local);remember(s);
    }else if(current.raw!==null||found.length){
      // Unknown format or another tab owns the available journal.
      s.durableRaw=null;
      if(pending(s))persist(s);
    }else if(pending(s))persist(s);
  }
  function adopt(s,row){
    s.base=copy(row.state);s.revision=row.revision;s.local=copy(row.state);
    s.conflict=false;s.ready=true;s.sent=null;
    if(s.local!==null)write(s.key,s.local);
    remember(s);persist(s);notify(s,'ready');
  }
  function acknowledge(s,row){
    s.base=copy(row.state);s.revision=row.revision;s.ready=true;s.conflict=false;s.sent=null;
    remember(s);persist(s);
  }
  function reconcile(s,row,entering){
    if(s.completed)return;
    if(s.revision!==null&&row.revision<s.revision){
      s.ready=false;s.conflict=true;notify(s,'conflict');return;
    }
    const sameBase=s.revision===row.revision&&equal(s.base,row.state);
    // A previous send can have committed even if the response was lost. Keep
    // any subsequent edits, including an undo back to the old baseline.
    if(s.sent&&row.revision===s.sent.expected+1&&equal(row.state,s.sent.state)){
      acknowledge(s,row);
      if(pending(s)){pendingStatus(s);schedule(s)}else notify(s,'saved');
      return;
    }
    if(!s.sent&&s.local!==null&&equal(s.local,row.state)){
      acknowledge(s,row);notify(s,'saved');return;
    }
    if(sameBase){
      s.ready=true;s.conflict=false;persist(s);
      if(pending(s)){pendingStatus(s);schedule(s)}else notify(s,'ready');
      return;
    }
    // A different newer server revision rules out the original CAS write.
    if(s.sent&&row.revision>s.sent.expected){s.sent=null;persist(s)}
    if(s.local===null||!pending(s)){
      if(entering)adopt(s,row);
      else{s.ready=false;notify(s,'remote')}
      return;
    }
    if(s.revision===null&&row.revision===0){
      acknowledge(s,row);pendingStatus(s);schedule(s);return;
    }
    s.ready=false;s.conflict=true;notify(s,'conflict');
    // Safe three-way merge only on deliberate entry, never during a live action.
    if(entering&&s.base!==null&&row.state!==null&&!s.sent){
      const combined=merge(s.section,s.base,s.local,row.state);
      if(validState(s,combined)){
        s.local=copy(combined);markEdit(s);write(s.key,s.local);acknowledge(s,row);
        if(pending(s)){pendingStatus(s);schedule(s)}else notify(s,'saved');
        return;
      }
    }
    if(entering&&row.revision>0&&onConflict(s.section)===true){
      const archive={state:s.local,revision:s.revision,sent:s.sent,at:new Date().toISOString()};
      let backed=false;
      if(persistent){
        try{persistent.setItem(s.key+':conflict-v2:'+Date.now().toString(36)+':'+Math.random().toString(36).slice(2),JSON.stringify(archive));backed=true}catch{}
      }else backed=write(s.key+':conflict-v1',archive);
      if(backed)adopt(s,row);
      else notify(s,'unsafe');
    }
  }
  async function bounded(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout')),waitMs)})])}finally{clearTimeout(timer)}}
  async function readRemote(s,entering){
    if(!alive())return;
    const id=++s.readId;
    try{
      const data=await bounded(store.load());
      if(!alive()||id!==s.readId)return;
      if(data.status!=='ready')throw Error('Shared drafts unavailable');
      reconcile(s,remoteRow(s,data.drafts),entering);
    }catch{if(alive()&&id===s.readId){s.ready=false;persist(s);unavailable(s)}}
  }
  function schedule(s){
    if(!alive()||s.completed||!s.ready||s.conflict||!pending(s))return;
    clearTimeout(s.timer);s.timer=setTimeout(()=>{s.timer=null;void flush(s.section)},debounce);
  }
  async function flush(section){
    const s=slots[section];if(!s||!alive())return;
    if(s.flight)return s.flight;
    clearTimeout(s.timer);s.timer=null;
    if(s.completed||!s.ready||s.conflict||!pending(s)||s.revision===null)return;
    ++s.readId;
    // Retry an uncertain operation using the exact same snapshot and revision.
    // CAS makes this safe even if the original network request is still in flight.
    s.sent??={state:copy(s.local),expected:s.revision};
    const {state:snapshot,expected}=s.sent;
    persist(s);pendingStatus(s);
    s.flight=(async()=>{
      try{
        const result=await bounded(store.save(section,snapshot,expected));
        if(!alive())return;
        if(result.status==='completed'){
          s.completed=true;s.ready=false;s.sent=null;persist(s);notify(s,'completed');return;
        }
        if(result.status==='saved'){
          acknowledge(s,result);if(pending(s))pendingStatus(s);else notify(s,'saved');
        }else if(result.status==='conflict')reconcile(s,result,false);
        else throw Error('Shared save unavailable');
      }catch{if(alive()){s.ready=false;persist(s);unavailable(s)}}
      finally{s.flight=null;if(alive()&&s.ready&&!s.conflict&&!s.completed&&pending(s))schedule(s)}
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
    await readRemote(s,false);
  }
  async function recover(currentSection){
    for(const s of slots.slice(1)){
      if(!alive())return;
      if(s.section===currentSection||s.completed||s.flight||!pending(s))continue;
      await readRemote(s,false);
      if(s.ready&&!s.conflict)await flush(s.section);
    }
  }
  function record(section,state){
    const s=slots[section];if(!s||!alive()||!validState(s,state))return false;
    if(!equal(s.local,state))markEdit(s);
    s.local=copy(state);write(s.key,s.local);
    if(s.completed){notify(s,'completed');return true}
    persist(s);
    if(s.conflict||!s.ready){
      if(s.status==='remote'){
        if(dirty(s)){s.conflict=true;notify(s,'conflict')}
      }else if(s.conflict)notify(s,'conflict');
      else unavailable(s);
      return true;
    }
    if(pending(s)){pendingStatus(s);schedule(s)}
    return true;
  }
  function capture(sections){
    for(const section of sections){
      const s=slots[section];if(!s||!alive()||s.completed)continue;
      const snapshot=read(s.key);
      if(validState(s,snapshot)&&!equal(snapshot,s.local))record(section,snapshot);
      else if(pending(s))persist(s);
    }
  }
  function close(){closed=true;for(const s of slots.slice(1))clearTimeout(s.timer)}
  return {enter,refresh,record,flush,recover,capture,close};
}
