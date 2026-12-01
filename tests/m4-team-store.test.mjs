import test from 'node:test';
import assert from 'node:assert/strict';
import {createMission4RoomStore,createMission4Rpc,mergeMission4Drafts} from '../js/m4-team-store.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),map};};
function mock(){
 let draft={},revision=0,online=true,completedAt=null;
 const snapshot=status=>({status:completedAt?'completed':status,draft:clone(draft),revision,completedAt,missionCompletedAt:null});
 return {setOnline:v=>online=v,
 load:async()=>{if(!online)throw Error('offline');return snapshot('loaded');},
 save:async(rev,value)=>{if(!online)throw Error('offline');if(completedAt)return snapshot('completed');if(rev!==revision)return snapshot('conflict');draft=clone(value);revision++;return snapshot('saved');},
 submit:async(rev)=>{if(!online)throw Error('offline');if(rev!==revision)return snapshot('conflict');if(draft.right==='yes'){completedAt='2026-11-29T18:00:00Z';return snapshot('completed');}return snapshot('rejected');}};
}
const room=(transport,store,userId='a')=>createMission4RoomStore({transport,teamId:'team',userId,exercise:1,storage:store,debounce:60000});
test('three-way merge preserves unrelated fields and reports same-field disagreement',()=>{
 const x=mergeMission4Drafts({a:0,b:0},{a:1,b:0},{a:2,b:3});
 assert.deepEqual(x,{draft:{a:1,b:3},conflicts:['a']});
 assert.deepEqual(mergeMission4Drafts({a:1},{},{a:1,b:2}),{draft:{b:2},conflicts:[]});
});
test('two members merge different fields; same field must be resolved explicitly',async()=>{
 const db=mock(),a=room(db,storage()),b=room(db,storage(),'b');
 try{
  await a.load();await b.load();a.edit({a:1});b.edit({b:2});assert.equal(await a.flush(),true);assert.equal(await b.flush(),true);
  await a.load();assert.deepEqual(a.state.draft,{a:1,b:2});
  a.edit({a:3,b:2});b.edit({a:4,b:2});await a.flush();assert.equal(await b.flush(),false);assert.deepEqual(b.state.conflicts,['a']);
  assert.equal(b.resolve('remote'),true);assert.equal(await b.flush(),true);assert.deepEqual(b.state.draft,{a:3,b:2});
 }finally{a.dispose();b.dispose();}
});
test('offline pending answer restored after closing and reconnecting; separate account cannot see cache',async()=>{
 const db=mock(),cache=storage(),a=room(db,cache);await a.load();db.setOnline(false);a.edit({x:'pending'});assert.equal(await a.flush(),false);a.dispose();
 const b=room(db,cache),other=room(db,cache,'other');
 try{assert.deepEqual(b.state.draft,{x:'pending'});assert.deepEqual(other.state.draft,{});db.setOnline(true);await b.load();assert.equal(await b.flush(),true);assert.deepEqual((await db.load()).draft,{x:'pending'});assert.equal(cache.map.size,0);}
 finally{b.dispose();other.dispose();}
});
test('changes while a write is in flight survive response',async()=>{
 const db=mock(),cache=storage();let release,started;
 const gate=new Promise(r=>release=r),ready=new Promise(r=>started=r);
 const transport={...db,save:async(rev,draft)=>{started();await gate;return db.save(rev,draft);}};
 const a=room(transport,cache);
 try{await a.load();a.edit({first:1});const write=a.flush();await ready;a.edit({first:1,second:2});release();assert.equal(await write,true);assert.deepEqual((await db.load()).draft,{first:1,second:2});}
 finally{a.dispose();}
});
test('rejected answers never become a seal; confirmed receipt prevents further edit',async()=>{
 const a=room(mock(),storage());try{await a.load();a.edit({right:'no'});assert.equal(await a.submit(),'rejected');assert.equal(a.state.completedAt,null);a.edit({right:'yes'});assert.equal(await a.submit(),'completed');assert.equal(a.state.completedAt,'2026-11-29T18:00:00Z');assert.equal(a.edit({}),false);}
 finally{a.dispose();}
});
test('RPC never sends team ID, client score, or completion timestamp; invalid seal rejected',async()=>{
 const calls=[];const rpc=createMission4Rpc({rpc:async(n,p)=>{calls.push([n,p]);return {data:{status:n==='mission4_submit_exercise'?'completed':'saved',draft:{},revision:1,completedAt:null}};}},6);
 await rpc.save(0,{field:'choice'});await assert.rejects(rpc.submit(1),/Invalid server snapshot/);
 assert.deepEqual(calls,[['mission4_save_draft',{p_exercise:6,p_revision:0,p_draft:{field:'choice'}}],['mission4_submit_exercise',{p_exercise:6,p_revision:1}]]);
});

test('simultaneous flush calls after a shared in-flight load send a single write',async()=>{
 const db=mock(),cache=storage();let releaseLoad,releaseSave,loadStarted,saveStarted,writes=0;
 const loadGate=new Promise(r=>releaseLoad=r),saveGate=new Promise(r=>releaseSave=r),readyLoad=new Promise(r=>loadStarted=r),readySave=new Promise(r=>saveStarted=r);
 let block=false;
 const transport={...db,load:async()=>{if(block){loadStarted();await loadGate;}return db.load();},save:async(rev,d)=>{writes++;saveStarted();await saveGate;return db.save(rev,d);}};
 const a=room(transport,cache);
 try{await a.load();a.edit({x:1});block=true;const l=a.load();await readyLoad;const one=a.flush(),two=a.flush();releaseLoad();await readySave;await l;await Promise.resolve();assert.equal(writes,1);releaseSave();assert.deepEqual(await Promise.all([one,two]),[true,true]);assert.equal(writes,1);assert.deepEqual((await db.load()).draft,{x:1});}
 finally{releaseLoad();releaseSave();a.dispose();}
});

test('navigation warning only when unconfirmed changes lack a durable local backup',async()=>{
 const db=mock(),broken={getItem:()=>null,setItem:()=>{throw Error('quota')},removeItem:()=>{}};
 for(const cache of [undefined,broken,storage()]){
  const a=room(db,cache);try{await a.load();assert.equal(a.needsNavigationWarning(),false);db.setOnline(false);a.edit({field:cache===undefined?'first':cache===broken?'second':'third'});assert.equal(a.needsNavigationWarning(),cache===undefined||cache===broken);assert.equal(await a.flush(),false);assert.equal(a.needsNavigationWarning(),cache===undefined||cache===broken);db.setOnline(true);assert.equal(await a.flush(),true);assert.equal(a.needsNavigationWarning(),false);}
  finally{a.dispose();db.setOnline(true)}
 }
});
