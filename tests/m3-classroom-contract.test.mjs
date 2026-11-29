import test from 'node:test';
import assert from 'node:assert/strict';
import {roomContract,stageReady,encodeRoomDraft,decodeRoomDraft} from '../js/m3-classroom-contract.mjs';
import {createClassroomRoomSession} from '../js/m3-classroom-room-session.mjs';
import {classroomRoomTransport} from '../js/m3-classroom-transport.mjs';
const canon=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const fakeDraft=room=>Object.fromEntries(Object.entries(roomContract(room).fields).map(([id,x])=>[id,x.count?x.choices.slice(0,x.count).sort():x.choices[0]]));
for(let room=1;room<=6;room++)test('Room '+room+' codec, stage coverage and dependencies',()=>{
 const contract=roomContract(room),ids=Object.keys(contract.fields),prior=new Set();
 assert.deepEqual(contract.stages.flatMap(s=>s.fields).sort(),ids.sort());
 for(const s of contract.stages){assert.ok(s.requires.every(id=>prior.has(id)));prior.add(s.id);}
 const draft=fakeDraft(room);assert.deepEqual(canon(encodeRoomDraft(room,decodeRoomDraft(room,draft,{}))),canon(draft));
 assert.ok(contract.stages.every(s=>stageReady(room,s.id,draft)));
 assert.equal(JSON.stringify(contract).includes('"expected"'),false);
});
test('Fachoda persists incomplete map line without flag',()=>{
 const state={axes:{red:{country:null,points:['W']},blue:{country:'fr',points:['N','S']}},answers:{}};
 const draft=encodeRoomDraft(2,state);assert.deepEqual(draft.red_points,['W']);
 assert.deepEqual(decodeRoomDraft(2,draft).axes.red,{country:null,points:['W']});
});
test('Stage is confirmed only by server; final receipt follows stage chain',async()=>{
 let remote={status:'loaded',draft:{},revision:0,stages:[]};
 const session=createClassroomRoomSession(3,{transport:{
 load:async()=>remote,save:async p=>(remote={status:'saved',revision:p.revision+1,draft:p.draft,stages:[]}),
 stage:async id=>(remote={...remote,status:'stage-approved',stages:[id]}),
 verify:async()=>({...remote,status:'approved',receipt:{scope:'room',room:3,completedAt:'2026-11-29'}})
 }});
 try{assert.equal(await session.load(),true);session.edit(fakeDraft(3));assert.equal(await session.verify(),'incomplete');assert.equal(await session.checkStage('atlas'),'stage-approved');assert.equal(await session.verify(),'approved');assert.equal(session.state.receipt.room,3);}finally{session.dispose();}
});
test('Same-field conflict asks for decision instead of overwriting',async()=>{
 const session=createClassroomRoomSession(2,{transport:{
 load:async()=>({revision:0,draft:{red_points:['N']},stages:[],status:'loaded'}),
 save:async()=>({revision:1,draft:{red_points:['S']},stages:[],status:'conflict'}),
 stage:async()=>{throw Error('Unexpected grade')},verify:async()=>{throw Error('Unexpected grade')}
 }});
 try{await session.load();session.edit({red_points:['E']});assert.equal(await session.flush(),false);assert.deepEqual(session.state.conflicts,['red_points']);session.resolve('remote');assert.deepEqual(session.state.draft,{red_points:['S']});}finally{session.dispose();}
});
test('Stage RPC rejects preview-like or missing seal and cannot grade jury cases',async()=>{
 const seen=[],db={rpc:async(n,p)=>{seen.push([n,p]);return {data:{status:'stage-approved',revision:1,draft:{},stages:[]}}}};
 await assert.rejects(classroomRoomTransport(db,2).stage('axes',1),/Missing stage/);
 await assert.rejects(classroomRoomTransport(db,6).stage('jury',1),/Invalid stage/);
 assert.equal(seen.length,1);
});
