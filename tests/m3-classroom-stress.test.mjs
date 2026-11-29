import test from 'node:test';
import assert from 'node:assert/strict';
import {createMission3RoomStore,createMission3Rpc} from '../js/m3-team-store.mjs';

const clone=v=>JSON.parse(JSON.stringify(v));
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),map}};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const teamCount=10,members=3,rooms=6;
const equal=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
function classroom(){
 const teams=Array.from({length:teamCount},()=>({rooms:new Map(),stamp:null}));
 const offline=new Set(),metrics={calls:0,inFlight:0,peak:0,conflicts:0,saves:0,attempts:0,seals:0,badges:0,networkErrors:0};
 const correct=(t,e)=>Object.fromEntries(Array.from({length:members},(_,m)=>['field'+m,'team'+t+'-room'+e+'-member'+m]));
 function client(t,m){
  const identity=t+':'+m;
  return {rpc:async(name,args)=>{
   const e=args.p_exercise;assert.deepEqual(Object.keys(args).sort(),(name==='mission3_load_draft'?['p_exercise']:name==='mission3_save_draft'?['p_draft','p_exercise','p_revision']:['p_exercise','p_revision']).sort());
   metrics.calls++;metrics.inFlight++;metrics.peak=Math.max(metrics.peak,metrics.inFlight);
   try{
    // Every concurrent call yields before touching the authoritative state.
    await delay((t+m+e)%3+1);
    if(offline.has(identity)){metrics.networkErrors++;return {data:null,error:{message:'Offline'}};}
    const team=teams[t];
    if(e<1||e>rooms||Array.from({length:e-1},(_,i)=>team.rooms.get(i+1)?.stamp).some(x=>!x))return {data:null,error:{message:'Locked'}};
    if(!team.rooms.has(e))team.rooms.set(e,{draft:{},revision:0,stamp:null});
    const r=team.rooms.get(e),snap=status=>({data:{status:r.stamp?'completed':status,draft:clone(r.draft),revision:r.revision,completedAt:r.stamp,missionCompletedAt:team.stamp},error:null});
    if(r.stamp)return snap('completed');
    if(name==='mission3_load_draft')return snap('loaded');
    if(args.p_revision!==r.revision){metrics.conflicts++;return snap('conflict');}
    if(name==='mission3_save_draft'){
     if(!equal(r.draft,args.p_draft)){r.draft=clone(args.p_draft);r.revision++;metrics.saves++;}
     return snap('saved');
    }
    if(name!=='mission3_submit_exercise')throw Error('Unexpected RPC');
    metrics.attempts++;
    if(!equal(r.draft,correct(t,e)))return snap('rejected');
    r.stamp=new Date(Date.UTC(2026,10,29,21,0,0,metrics.seals++)).toISOString();
    if(e===rooms){team.stamp=r.stamp;metrics.badges++;}
    return snap('completed');
   }finally{metrics.inFlight--;}
  }};
 }
 return {teams,offline,metrics,client,correct};
}
test('30 concurrent clients, 10 isolated teams, 6 rooms, offline recovery and duplicate seals',async()=>{
 const db=classroom(),stores=new Set(),caches=new Map();
 const create=(t,m,e,cache)=>{
  const key=t+':'+m;const local=cache||caches.get(key)||storage();caches.set(key,local);
  const s=createMission3RoomStore({transport:createMission3Rpc(db.client(t,m),e),teamId:'team'+t,userId:'user'+key,exercise:e,storage:local,debounce:60000});
  stores.add(s);return s;
 };
 const close=s=>{s.dispose();stores.delete(s)};
 try{
  for(let e=1;e<=rooms;e++){
   let clients=Array.from({length:teamCount},(_,t)=>Array.from({length:members},(_,m)=>create(t,m,e)));
   assert.ok((await Promise.all(clients.flat().map(s=>s.load()))).every(Boolean));
   // Each team starts with an empty isolated room.
   assert.ok(clients.flat().every(s=>equal(s.state.draft,{})));
   for(let t=0;t<teamCount;t++)for(let m=0;m<members;m++)assert.ok(clients[t][m].edit({['field'+m]:db.correct(t,e)['field'+m]}));
   // A third of the pupils lose connectivity while their first edit is pending.
   for(let t=0;t<teamCount;t++)db.offline.add(t+':2');
   const first=await Promise.all(clients.flat().map(s=>s.flush()));
   for(let t=0;t<teamCount;t++){assert.equal(first[t*3],true);assert.equal(first[t*3+1],true);assert.equal(first[t*3+2],false);}
   // Reopen the crashed tab with the same user's unconfirmed draft.
   for(let t=0;t<teamCount;t++){
    const old=clients[t][2];close(old);
    clients[t][2]=create(t,2,e);
    assert.equal(clients[t][2].state.draft.field2,db.correct(t,e).field2);
    db.offline.delete(t+':2');
   }
   assert.ok((await Promise.all(clients.map(row=>row[2].load()))).every(Boolean));
   assert.ok((await Promise.all(clients.map(row=>row[2].flush()))).every(Boolean));
   assert.ok((await Promise.all(clients.flat().map(s=>s.load()))).every(Boolean));
   for(let t=0;t<teamCount;t++)for(const s of clients[t])assert.deepEqual(s.state.draft,db.correct(t,e));
   // Same field disagreement: first write is confirmed; second is explicitly resolved.
   for(let t=0;t<teamCount;t++){
    clients[t][0].edit({...db.correct(t,e),field0:'wrong-a'});
    clients[t][1].edit({...db.correct(t,e),field0:'wrong-b'});
   }
   assert.ok((await Promise.all(clients.map(row=>row[0].flush()))).every(Boolean));
   assert.ok((await Promise.all(clients.map(row=>row[1].flush()))).every(x=>x===false));
   for(const row of clients){assert.deepEqual(row[1].state.conflicts,['field0']);assert.ok(row[1].resolve('remote'));}
   assert.ok((await Promise.all(clients.map(row=>row[1].flush()))).every(Boolean));
   const rejected=await Promise.all(clients.map(row=>row[0].submit()));
   assert.ok(rejected.every(x=>x==='rejected'));assert.ok(clients.flat().every(s=>!s.state.completedAt));
   for(let t=0;t<teamCount;t++)clients[t][0].edit(db.correct(t,e));
   assert.ok((await Promise.all(clients.map(row=>row[0].flush()))).every(Boolean));
   assert.ok((await Promise.all(clients.flat().map(s=>s.load()))).every(Boolean));
   // All 30 clients press verify concurrently, including a duplicate click.
   const results=await Promise.all(clients.flatMap(row=>row.flatMap(s=>[s.submit(),s.submit()])));
   assert.ok(results.every(x=>x==='completed'));
   for(let t=0;t<teamCount;t++){
    const stamp=clients[t][0].state.completedAt;assert.ok(stamp);
    for(const s of clients[t]){assert.equal(s.state.completedAt,stamp);assert.equal(s.edit({}),false);assert.equal(s.state.missionCompletedAt,e===rooms?stamp:null);}
    // Move to a fresh device with no cached data: only confirmed server state.
    const fresh=create(t,0,e,storage());assert.ok(await fresh.load());assert.deepEqual(fresh.state.draft,db.correct(t,e));assert.equal(fresh.state.completedAt,stamp);close(fresh);
   }
   for(const s of clients.flat())close(s);
  }
  assert.equal(db.metrics.seals,60);assert.equal(db.metrics.badges,10);assert.equal(db.metrics.peak,30);
  assert.equal(db.metrics.networkErrors,60);assert.ok(db.metrics.conflicts>=60);
  for(const t of db.teams){assert.equal(t.rooms.size,6);assert.ok(t.stamp);}
  assert.ok([...caches.values()].every(x=>x.map.size===0));
  console.log('M3 simulated classroom:',JSON.stringify(db.metrics));
 }finally{for(const s of stores)s.dispose();}
});
