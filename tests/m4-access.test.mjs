import test from 'node:test';
import assert from 'node:assert/strict';
import {authorizeMission4,mission4Route,mission4Itinerary,openMission4Room} from '../js/m4-access.mjs';
function mock({role='student',open=true,team='team',completed=[],session=true}={}){
 const calls=[];
 const db={auth:{getUser:async()=>({data:{user:session?{id:'u'}:null},error:null})},
 from(name){return {select(){return {eq(){return name==='profiles'?{single:async()=>({data:{role,team_id:team}})}:Promise.resolve({data:completed.map(exercise=>({exercise}))});}};}}},
 rpc:async(name,params)=>{calls.push([name,params]);return {data:name==='mission4_access_status'?open:{status:'loaded',draft:{},revision:0,completedAt:null,missionCompletedAt:null}};}};
 return {db,calls};
}
test('teacher preview never initializes a write transport',async()=>{const {db,calls}=mock({role:'teacher'});const x=await openMission4Room(db,{preview:true,exercise:6});assert.equal(x.store,null);assert.deepEqual(calls,[]);await assert.rejects(authorizeMission4(db));});
test('student preview, closed access, missing session and missing team fail closed',async()=>{await assert.rejects(authorizeMission4(mock().db,{preview:true}));for(const opts of [{open:false},{session:false},{team:null}])await assert.rejects(authorizeMission4(mock(opts).db));});
test('sequential access and finale depend on server completions',async()=>{const {db}=mock({completed:[1,2]});assert.equal((await authorizeMission4(db,{exercise:3})).teamId,'team');await assert.rejects(authorizeMission4(db,{exercise:4}));await assert.rejects(authorizeMission4(db,{exercise:7}));assert.equal((await authorizeMission4(mock({completed:[1,2,3,4,5,6]}).db,{exercise:7})).completed.size,6);});
test('student room loads authoritative draft without sending identity in RPC',async()=>{const {db,calls}=mock();const r=await openMission4Room(db,{exercise:1});try{assert.equal(r.store.state.status,'confirmed');assert.deepEqual(calls,[['mission4_access_status',{}],['mission4_load_draft',{p_exercise:1}]]);}finally{r.store.dispose();}});
test('routes and navigation separate preview from student',()=>{assert.equal(mission4Route(2),'./inperioaren-balantza.html');assert.equal(mission4Route(7,{preview:true}),'./inperioen-itzalak-amaiera.html?preview=1');assert.deepEqual(mission4Itinerary([1,2]).map(r=>r.available),[true,true,true,false,false,false]);assert.throws(()=>mission4Route(8));});
