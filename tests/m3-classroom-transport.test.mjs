import test from 'node:test';
import assert from 'node:assert/strict';
import {classroomRoomTransport, classroomMission3Progress, teacherSetMission3Access, mission3Pending} from '../js/m3-classroom-transport.mjs';
const stub=(response,seen=[])=>({rpc:async(name,args)=>{seen.push([name,args]);return response;}});
test('load sends room and action, not an identity',async()=>{
 const seen=[],t=classroomRoomTransport(stub({data:{status:'loaded',revision:0,draft:{}}},seen),6);
 assert.deepEqual(await t.load(),{status:'loaded',revision:0,draft:{}});
 assert.deepEqual(seen,[['mission3_room',{p_room:6,p_action:'load',p_revision:null,p_draft:null}]]);
});
test('save preserves server conflict and revision',async()=>{
 const seen=[],response={status:'conflict',revision:2,draft:{a:'b'}};
 const t=classroomRoomTransport(stub({data:response},seen),2);
 assert.deepEqual(await t.save({revision:1,draft:{a:'c'}}),response);
 assert.equal(seen[0][1].p_revision,1);
});
test('verify handles global failure without inventing a receipt',async()=>{
 const t=classroomRoomTransport(stub({data:{status:'rejected'}}),6);
 assert.deepEqual(await t.verify({revision:1,draft:{}}),{status:'rejected'});
});
test('verify rejects forged shape or preview receipt',async()=>{
 const t=classroomRoomTransport(stub({data:{status:'approved',revision:1,draft:{},receipt:{scope:'preview',rooms:[1,2,3,4,5,6],completedAt:'2026-11-29'}}}),6);
 await assert.rejects(t.verify({revision:1,draft:{}}),/scope/);
});
test('verify accepts server mission receipt',async()=>{
 const receipt={scope:'mission',rooms:[1,2,3,4,5,6],completedAt:'2026-11-29T09:00:00Z'};
 const t=classroomRoomTransport(stub({data:{status:'approved',revision:1,draft:{},receipt}}),6);
 assert.deepEqual((await t.verify({revision:1,draft:{}})).receipt,receipt);
});
test('server error and invalid room/revision fail closed',async()=>{
 const db=stub({error:{code:'42501'}});
 assert.throws(()=>classroomRoomTransport(db,7));
 const t=classroomRoomTransport(db,1);
 await assert.rejects(t.load(),/failed/);
 await assert.rejects(t.save({revision:-1,draft:{}}),/payload/);
});
test('teacher and progress require explicit server response',async()=>{
 assert.equal(await teacherSetMission3Access(stub({data:false}),'c',false),false);
 await assert.rejects(teacherSetMission3Access(stub({data:false}),'c',true));
 assert.deepEqual(await classroomMission3Progress(stub({data:[]})),[]);
 await assert.rejects(classroomMission3Progress(stub({data:null})));
});
test('pending cache is isolated between teams and rooms',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const scope={userId:'u',classId:'c',teamId:'t',room:6};
 const a=mission3Pending(storage,scope),b=mission3Pending(storage,{...scope,teamId:'other'}),c=mission3Pending(storage,{...scope,room:5});
 a.write({base:{},revision:0,draft:{a:'b'}});
 assert.equal(a.read().draft.a,'b');assert.equal(b.read(),null);assert.equal(c.read(),null);
 a.clear();assert.equal(a.read(),null);
});
