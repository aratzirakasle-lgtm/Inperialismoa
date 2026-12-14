import test from 'node:test';
import {gradePrefix,restoreBookDone,restoreBookDraft,createWarMission2GradeStore,recoverWarMission2Grade,recoverWarMission2Seal} from '../js/ww1-m2-grade-store.mjs';
import {readFileSync} from 'node:fs';
import {pages,solution,valid} from '../js/ww1-m2-pages.mjs';
function check(ok,message){if(!ok)throw Error(message)}

async function rejects(fn){let no=false;try{await fn()}catch{no=true}check(no,'Expected rejection')}

async function testPrefix(){
 check(gradePrefix([1,2,4,6])===2,'Only contiguous official prefix');
 check(gradePrefix([1,2,3,4,5,6])===6,'All six');
 check(restoreBookDone(12,[1,2])===2,'Do not skip unconfirmed chapter');
 check(restoreBookDone(0,[1,2,3,4])===6,'Resume approved chapters even with no local draft');
 check(restoreBookDone(12,[1,2,3,4,5,6])===12,'End after official completion');
}

async function testGradeStore(){
 let response={status:'completed',exercise:3,completed_at:'2026-12-14',attempt_count:1},calls=[];
 const client={from(name){calls.push(name);return {select(){return {async eq(field,team){calls.push([field,team]);return {data:[{exercise:1,completed_at:'2026-12-14'},{exercise:2,completed_at:null},{exercise:3,completed_at:'2026-12-14'}],error:null}}}}}},async rpc(name,args){calls.push([name,args]);return {data:response,error:null}}};
 const g=createWarMission2GradeStore({client,teamId:'team'});
 check(JSON.stringify(await g.load())==='[1]','Only official records');
 check(await g.submit(3,[[0]])==='completed','Accept server completion');
 check(calls.at(-1)[1].p_team_id==='team','Scope expected team');
 response={status:'rejected',exercise:3};check(await g.submit(3,[[0]])==='rejected','Global rejection');
 response={status:'locked',exercise:3};check(await g.submit(3,[[0]])==='locked','Progression lock');
 response={status:'completed',exercise:2,completed_at:'2026-12-14'};await rejects(()=>g.submit(3,[[0]]));
 response=null;check(await g.seal()===null,'No incomplete seal');
 response='2026-12-14T12:00:00Z';check(await g.seal()===response,'Confirmed stamp');
 check(calls.at(-1)[0]==='ww1_m2_confirm_seal'&&!Object.hasOwn(calls.at(-1)[1],'p_answers'),'Seal depends on official records');
 await rejects(()=>g.submit(7,[]));
}

async function testError(){
 const client={from(){return {select(){return {async eq(){return {error:Error('offline')}}}}}},async rpc(){return {error:Error('offline')}}};
 const g=createWarMission2GradeStore({client,teamId:'team'});
 await rejects(()=>g.load());await rejects(()=>g.submit(1,{}));await rejects(()=>g.seal());
}
test('testPrefix',testPrefix);
test('testGradeStore',testGradeStore);
test('testError',testError);
test('SQL keys match all four notebook chapters',()=>{const sql=readFileSync(new URL('../supabase/ww1_mission2_grading_proposal.sql',import.meta.url),'utf8');const keys=JSON.parse(sql.split("v_expected constant jsonb := '")[1].split("'::jsonb")[0]);check(keys.length===6,'Six keys');check(JSON.stringify(keys.slice(2).flat())===JSON.stringify(pages.map(solution)),'Same book solutions');});

test('Resume after official progress on another device without inventing answers',()=>{
 const answers=pages.map(p=>p.rows.map(()=>null));
 answers[6]=solution(pages[6]);answers[7]=solution(pages[7]);
 answers[8][0]=1;
 const restored=restoreBookDraft(pages,valid,{answers,done:8},[1,2,3,4],true);
 check(restored.done===8,'Keep provisional pages after server prefix');
 check(restored.answers[0].every(v=>v===null),'No fabricated answers');
 check(restored.answers[8][0]===1,'Keep incomplete page');
 const blank=restoreBookDraft(pages,valid,null,[1,2,3,4,5,6],true);
 check(blank.done===12,'Resume final seal from server records');
 check(blank.answers.every(row=>row.every(v=>v===null)),'No solutions leaked into blank notebook');
 const legacy=restoreBookDraft(pages,valid,{answers:pages.map(solution),done:12},[1,2],true);
 check(legacy.done===2,'Legacy draft must submit every official chapter');
});

test('Lost grade response reconciles with official progress, without another submission',async()=>{
 let submits=0;
 const grade={submit:async()=>{submits++;throw Error('lost ACK')},load:async()=>[1,2,3]};
 check(await recoverWarMission2Grade(grade,3,[],p=>p)==='completed','Official record found');
 check(submits===1,'Do not repeat submission');
 await rejects(()=>recoverWarMission2Grade(grade,4,[],p=>p));
});
test('Lost seal response reads existing stamp; no invented seal',async()=>{
 let requests=0;
 const stamp='2026-12-14T12:00:00Z';
 const grade={seal:async()=>{requests++;throw Error('lost ACK')},readSeal:async()=>stamp};
 check(await recoverWarMission2Seal(grade,p=>p)===stamp,'Recover actual stamp');
 check(requests===1,'Do not repeat seal request');
 grade.readSeal=async()=>null;
 await rejects(()=>recoverWarMission2Seal(grade,p=>p));
});
test('Read seal is scoped to the current team and mission',async()=>{
 const calls=[],stamp='2026-12-14T12:00:00Z';
 const chain={select(c){calls.push(c);return this},eq(k,v){calls.push([k,v]);return this},async maybeSingle(){return {data:{completed_at:stamp},error:null}}};
 const g=createWarMission2GradeStore({teamId:'team',client:{from(t){calls.push(t);return chain}}});
 check(await g.readSeal()===stamp,'Read confirmed stamp');
 check(JSON.stringify(calls)===JSON.stringify(['ww1_mission_completions','completed_at',['team_id','team'],['mission_id',2]]),'Scope read');
});
test('Do not reconcile under another account after an interrupted request',async()=>{
 let reads=0;
 const grade={submit:async()=>{throw Error('lost ACK')},load:async()=>{reads++;return [1]},seal:async()=>{throw Error('lost ACK')},readSeal:async()=>{reads++;return 'stamp'}};
 await rejects(()=>recoverWarMission2Grade(grade,1,[],p=>p,()=>false));
 await rejects(()=>recoverWarMission2Seal(grade,p=>p,()=>false));
 check(reads===0,'No reads under a stale session');
});
