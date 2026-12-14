import test from 'node:test';
import {createWarMission2Sync} from '../js/ww1-m2-draft-sync.mjs';
const prefix=["","inperialismoa:ww1:m2:e1:v2:","inperialismoa:ww1:m2:e2:v1:","inperialismoa:ww1:m2:book:v1:"];
const copy=x=>JSON.parse(JSON.stringify(x));
const valid=(s,x)=>s>=1&&s<=3&&x!==null&&typeof x==='object'&&typeof x.answer==='string';
function mockStorage(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}

function mockStore(){const rows={};let fail=false;return {rows,fail:()=>{fail=true},async load(){if(fail)throw Error('offline');return {status:'ready',drafts:copy(rows)}},async save(section,state,expected){if(fail)throw Error('offline');const old=rows[section]??{revision:0,state:null};if(old.revision!==expected)return {status:'conflict',...copy(old)};rows[section]={revision:expected+1,state:copy(state)};return {status:'saved',...copy(rows[section])}}}}

function assert(x,why){if(!x)throw Error(why)}

async function testRestoreAndConflict(){
 const store=mockStore(),a=mockStorage(),b=mockStorage();
 const create=(storage,scope,onConflict=()=>false)=>createWarMission2Sync({store,storage,scope,valid,onConflict,debounce:10000});
 const first=create(a,'user-a:team'),second=create(b,'user-b:team');
 await first.enter(1);first.record(1,{answer:'A'});await first.flush(1);assert(store.rows[1].state.answer==='A','First save');
 const restored=await second.enter(1);assert(restored.draft.answer==='A','Other computer restores');
 first.record(1,{answer:'B'});await first.flush(1);
 second.record(1,{answer:'C'});await second.flush(1);
 assert(store.rows[1].state.answer==='B','Conflict must not overwrite remote');
 assert(JSON.parse(b.getItem(prefix[1]+'user-b:team')).answer==='C','Conflict preserves local');
 assert((await second.enter(1)).draft.answer==='C','Declined conflict keeps local');
 first.close();second.close();
 const resolution=create(b,'user-b:team',()=>true);
 assert((await resolution.enter(1)).draft.answer==='B','Explicit choice restores remote');
 assert(JSON.parse(b.getItem(prefix[1]+'user-b:team:conflict-v1')).state.answer==='C','Conflict backup retained');
 resolution.close();
}

async function testDeferRemote(){
 const store=mockStore(),a=mockStorage(),b=mockStorage(),statuses=[];
 const first=createWarMission2Sync({store,storage:a,scope:'a',valid,debounce:10000});
 const second=createWarMission2Sync({store,storage:b,scope:'b',valid,debounce:10000,onStatus:(s,status)=>statuses.push(status)});
 await first.enter(1);first.record(1,{answer:'A'});await first.flush(1);await second.enter(1);
 first.record(1,{answer:'B'});await first.flush(1);
 await second.refresh(1);
 assert(statuses.at(-1)==='remote','Detect update');
 assert(JSON.parse(b.getItem(prefix[1]+'b')).answer==='A','No live overwrite');
 assert((await second.enter(1)).draft.answer==='B','Apply at reentry');
 first.close();second.close();
}

async function testOffline(){
 const store=mockStore(),storage=mockStorage();store.fail();
 const sync=createWarMission2Sync({store,storage,scope:'offline',valid,debounce:10000});
 await sync.enter(3);sync.record(3,{answer:'pending'});await sync.flush(3);
 assert(!store.rows[3],'No write without remote baseline');
 assert(JSON.parse(storage.getItem(prefix[3]+'offline')).answer==='pending','Pending remains locally');
 sync.close();
}

async function testNoCrossAccount(){
 const store=mockStore(),storage=mockStorage();let allowed=true;
 const sync=createWarMission2Sync({store,storage,scope:'old',valid,isCurrent:()=>allowed,debounce:10000});
 await sync.enter(1);allowed=false;
 assert(!sync.record(1,{answer:'wrong'}),'Reject stale session');
 await sync.flush(1);assert(!store.rows[1],'No stale write');sync.close();
}
test('testRestoreAndConflict',testRestoreAndConflict);
test('testDeferRemote',testDeferRemote);
test('testOffline',testOffline);
test('testNoCrossAccount',testNoCrossAccount);

async function testDelayedRead(){
 const store=mockStore(),storage=mockStorage(),statuses=[];
 const sync=createWarMission2Sync({store,storage,scope:'race',valid,debounce:10000,onStatus:(s,status)=>statuses.push(status)});
 await sync.enter(1);sync.record(1,{answer:'A'});await sync.flush(1);
 const original=store.load;let release;
 store.load=()=>new Promise(resolve=>{const snapshot=copy(store.rows);release=()=>resolve({status:'ready',drafts:snapshot})});
 const slow=sync.refresh(1);
 sync.record(1,{answer:'B'});await sync.flush(1);
 release();await slow;
 assert(statuses.at(-1)==='saved','Late read must not undo newer acknowledged write');
 store.load=original;
 sync.record(1,{answer:'C'});await sync.flush(1);
 assert(store.rows[1].revision===3&&store.rows[1].state.answer==='C','Next save uses current revision');
 sync.close();
}
test('testDelayedRead',testDelayedRead);

function durableStorage(){const data=new Map();return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),keys:()=>[...data.keys()]}}
test('Recover pending work after closing all session storage',async()=>{
 const store=mockStore(),persistent=durableStorage(),a=mockStorage();
 const first=createWarMission2Sync({store,storage:a,persistent,scope:'restart',valid,debounce:10000});
 await first.enter(1);first.record(1,{answer:'A'});first.close();
 assert(persistent.keys().some(k=>k.endsWith(':pending-v2')),'Durable journal exists before send');
 const second=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'restart',valid,debounce:10000});
 assert((await second.enter(1)).draft.answer==='A','Restore after closing');
 await second.flush(1);assert(store.rows[1].state.answer==='A','Send recovered work');
 assert(!persistent.keys().some(k=>k.endsWith(':pending-v2')),'Clear only confirmed pending journal');
 second.close();
});
test('Lost acknowledgement with newer edits survives restart',async()=>{
 const store=mockStore(),persistent=durableStorage(),a=mockStorage();
 const first=createWarMission2Sync({store,storage:a,persistent,scope:'lost',valid,debounce:10000});
 await first.enter(1);first.record(1,{answer:'A'});
 const save=store.save;let release;
 store.save=async(...args)=>{await save(...args);await new Promise(r=>{release=r});throw Error('lost ACK')};
 const flight=first.flush(1);await Promise.resolve();first.record(1,{answer:'B'});
 release();await flight;first.close();store.save=save;
 assert(store.rows[1].state.answer==='A','First write actually committed');
 const second=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'lost',valid,debounce:10000});
 assert((await second.enter(1)).draft.answer==='B','Keep later edit');
 await second.flush(1);assert(store.rows[1].revision===2&&store.rows[1].state.answer==='B','Recover ack and send later edit');
 second.close();
});
test('Uncertain send followed by an undo preserves the undo',async()=>{
 const store=mockStore(),persistent=durableStorage(),sync=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'undo',valid,debounce:10000});
 await sync.enter(1);sync.record(1,{answer:'A'});await sync.flush(1);
 const save=store.save;let release;
 store.save=async(...args)=>{await save(...args);await new Promise(r=>{release=r});throw Error('lost ACK')};
 sync.record(1,{answer:'B'});const flight=sync.flush(1);await Promise.resolve();sync.record(1,{answer:'A'});
 release();await flight;sync.close();store.save=save;
 const next=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'undo',valid,debounce:10000});
 assert((await next.enter(1)).draft.answer==='A','Restore undo');
 await next.flush(1);assert(store.rows[1].revision===3&&store.rows[1].state.answer==='A','Persist undo');
 next.close();
});
test('Pending earlier module is recovered even when resuming later module',async()=>{
 const store=mockStore(),persistent=durableStorage(),first=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'earlier',valid,debounce:10000});
 await first.enter(1);first.record(1,{answer:'A'});first.close();
 const second=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'earlier',valid,debounce:10000});
 await second.recover(3);
 assert(store.rows[1]?.state.answer==='A','Recover previous module');
 second.close();
});
test('Local storage failure does not claim durable saving',async()=>{
 const store=mockStore(),statuses=[],persistent={getItem:()=>null,setItem:()=>{throw Error('quota')},removeItem:()=>{}};
 const sync=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'quota',valid,debounce:10000,onStatus:(s,status)=>statuses.push(status)});
 await sync.enter(1);sync.record(1,{answer:'A'});
 assert(statuses.at(-1)==='unsafe','Warn about unavailable durable storage');
 await sync.flush(1);assert(statuses.at(-1)==='saved','Server confirmation remains authoritative');
 sync.close();
});
test('Two tabs preserve separate pending copies',async()=>{
 const store=mockStore(),persistent=durableStorage();
 const one=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'tabs',valid,debounce:10000});
 const two=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'tabs',valid,debounce:10000});
 await one.enter(1);await two.enter(1);
 one.record(1,{answer:'A'});two.record(1,{answer:'B'});
 const journals=persistent.keys().map(k=>JSON.parse(persistent.getItem(k))).map(j=>j.local.answer);
 assert(journals.includes('A')&&journals.includes('B'),'Keep two separate copies');
 one.close();two.close();
});
test('Capture most recent session snapshot on pagehide',async()=>{
 const store=mockStore(),storage=mockStorage(),persistent=durableStorage();
 const sync=createWarMission2Sync({store,storage,persistent,scope:'hide',valid,debounce:10000});
 await sync.enter(1);storage.setItem(prefix[1]+'hide',JSON.stringify({answer:'last move'}));
 sync.capture([1]);sync.close();
 const recovered=createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'hide',valid,debounce:10000});
 assert((await recovered.enter(1)).draft.answer==='last move','Capture before close');
 recovered.close();
});

test('Recover an alternative tab copy after the main copy is confirmed',async()=>{
 const store=mockStore(),persistent=durableStorage();
 const make=()=>createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'orphan',valid,debounce:10000});
 const one=make(),two=make();await one.enter(1);await two.enter(1);
 one.record(1,{answer:'A'});two.record(1,{answer:'B'});
 await one.flush(1);one.close();two.close();
 const three=make();
 assert((await three.enter(1)).draft.answer==='B','Alternative pending copy remains recoverable');
 assert(store.rows[1].state.answer==='A','Do not overwrite a newer confirmed server record');
 three.close();
});
test('Choose among distinct local journals without deleting the other',async()=>{
 const store=mockStore(),persistent=durableStorage();
 const make=(onLocalConflict=()=>false)=>createWarMission2Sync({store,storage:mockStorage(),persistent,scope:'choose',valid,debounce:10000,onLocalConflict});
 const one=make(),two=make();await one.enter(1);await two.enter(1);
 one.record(1,{answer:'A'});two.record(1,{answer:'B'});one.close();two.close();
 const primary=make();assert((await primary.enter(1)).draft.answer==='A','Default selects original copy');primary.close();
 let choices=0;const latest=make((s,n)=>{choices++;assert(s===1&&n===2,'Two scoped copies');return true});
 assert((await latest.enter(1)).draft.answer==='B','Explicit latest copy');
 assert(choices===1&&persistent.keys().length===2,'Unselected copy retained');latest.close();
});
test('Reconcile compatible changes only when reentering the module',async()=>{
 const store=mockStore(),a=mockStorage(),b=mockStorage(),statuses=[];
 const merge=(section,base,local,remote)=>section===3&&base.answer==='base'&&local.answer==='left'&&remote.answer==='right'?{answer:'combined'}:null;
 const first=createWarMission2Sync({store,storage:a,scope:'left',valid,merge,debounce:10000,onStatus:(s,status)=>statuses.push(status)});
 const second=createWarMission2Sync({store,storage:b,scope:'right',valid,merge,debounce:10000});
 await first.enter(3);first.record(3,{answer:'base'});await first.flush(3);await second.enter(3);
 first.record(3,{answer:'left'});second.record(3,{answer:'right'});await second.flush(3);await first.flush(3);
 assert(statuses.at(-1)==='conflict','Keep live activity unchanged');
 assert((await first.enter(3)).draft.answer==='combined','Combine compatible work on reentry');
 await first.flush(3);assert(store.rows[3].state.answer==='combined','Commit with fresh CAS revision');
 first.close();second.close();
});
