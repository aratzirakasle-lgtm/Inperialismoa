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
