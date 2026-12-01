// Disposable PostgreSQL only. No production connection, credentials or student records.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
const url=process.env.M4_QA_DATABASE_URL;
assert.ok(url&&new URL(url).hostname==='127.0.0.1'&&new URL(url).pathname==='/m4qa','Only the disposable localhost m4qa database is permitted');
const pool=new pg.Pool({connectionString:url,max:35});
const uuid=n=>'ae460000-0000-4000-8000-'+String(n).padStart(12,'0');
const roster=Array.from({length:30},(_,i)=>({uid:uuid(i+1),team:uuid(101+Math.floor(i/3)),t:Math.floor(i/3),m:i%3}));
const teacherA=uuid(31),teacherB=uuid(32),foreign=uuid(33),classA=uuid(41),classB=uuid(42);
const all=fn=>Promise.all(roster.map(fn));
const allowed={mission4_access_status:[],mission4_load_draft:['p_exercise'],mission4_save_draft:['p_exercise','p_revision','p_draft'],mission4_submit_exercise:['p_exercise','p_revision'],teacher_set_mission4_access:['p_class_id','p_open'],teacher_set_mission4_exception:['p_class_id','p_allow'],teacher_mission4_exception_status:[],teacher_mission4_observations:[],mission4_class_progress_members:[],museum_own_mission_dates:[]};
const setReturning=new Set(['teacher_mission4_exception_status','teacher_mission4_observations','mission4_class_progress_members','museum_own_mission_dates']);
let inFlight=0,peak=0,calls=0;const latencies=[];
async function rpc(uid,name,args={}){
 const fields=allowed[name];assert.ok(fields);assert.deepEqual(Object.keys(args).sort(),[...fields].sort());
 const start=performance.now();peak=Math.max(peak,++inFlight);calls++;const c=await pool.connect();
 try{await c.query('BEGIN');await c.query('SET LOCAL ROLE authenticated');await c.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[uid]);const q=await c.query('SELECT '+(setReturning.has(name)?'* FROM ':'')+'public.'+name+'('+fields.map((_,i)=>'$'+(i+1)).join(',')+')'+(setReturning.has(name)?'':' AS data'),fields.map(k=>k==='p_draft'?JSON.stringify(args[k]):args[k]));await c.query('COMMIT');return {data:setReturning.has(name)?q.rows:q.rows[0].data,error:null}}
 catch(e){await c.query('ROLLBACK');return {data:null,error:{code:e.code,message:e.message}}}
 finally{c.release();inFlight--;latencies.push(performance.now()-start)}
}
async function call(uid,name,args){const r=await rpc(uid,name,args);assert.equal(r.error,null,JSON.stringify(r.error));return r.data}
const load=(u,e)=>call(u,'mission4_load_draft',{p_exercise:e});
const save=(u,e,v,d)=>call(u,'mission4_save_draft',{p_exercise:e,p_revision:v,p_draft:d});
const submit=(u,e,v)=>call(u,'mission4_submit_exercise',{p_exercise:e,p_revision:v});
try{
 for(const path of [
 'supabase/tests/mission3_isolated_baseline.sql',
 'supabase/migrations/20261124123715_mission1_class_progress_members.sql',
 'supabase/migrations/20261124130254_mission2_class_progress_members.sql',
 'supabase/migrations/20261129185452_mission3_foundation_closed.sql',
 'supabase/migrations/20261129210029_mission3_museum_readonly.sql',
 'supabase/mission4_foundation_closed.sql',
 'supabase/migrations/20261201180557_mission4_validator_equivalence.sql',
 'supabase/migrations/20261201180716_mission4_attempt_counters_and_teacher_observations.sql',
 'supabase/migrations/20261201185218_mission4_class_prerequisite_exception.sql'
 ])await pool.query(await readFile(path,'utf8'));
 const keys=Object.fromEntries((await pool.query('SELECT exercise,expected FROM private.mission4_answer_keys')).rows.map(r=>[r.exercise,r.expected]));
 assert.equal(Object.keys(keys).length,6);
 await pool.query("INSERT INTO public.profiles(id,display_name,role) VALUES($1,'Teacher A','teacher'),($2,'Teacher B','teacher')",[teacherA,teacherB]);
 await pool.query("INSERT INTO public.classes(id,name,teacher_id) VALUES($1,'Class A',$2),($3,'Class B',$4)",[classA,teacherA,classB,teacherB]);
 for(let i=0;i<11;i++)await pool.query('INSERT INTO public.teams VALUES($1,$2,$3)',[uuid(101+i),'Team '+i,i===10?classB:classA]);
 for(const r of [...roster,{uid:foreign,team:uuid(111)}])await pool.query("INSERT INTO public.profiles VALUES($1,$2,'student',$3)",[r.uid,'Learner',r.team]);
 // Five teams have M3, five have no earlier awards: exception is the only access.
 for(const r of roster.filter(r=>r.m===0&&r.t<5)){
  await pool.query('INSERT INTO public.mission3_exercise_completions(team_id,exercise,completed_by) SELECT $1,e,$2 FROM generate_series(1,6)e',[r.team,r.uid]);
  await pool.query('INSERT INTO public.mission_completions(team_id,mission_id,completed_by) VALUES($1,3,$2)',[r.team,r.uid]);
 }
 assert.ok((await all(r=>call(r.uid,'mission4_access_status'))).every(v=>v===false));
 assert.equal((await rpc(teacherB,'teacher_set_mission4_exception',{p_class_id:classA,p_allow:true})).error.code,'42501');
 await pool.query('UPDATE public.missions SET active=true WHERE id=4; UPDATE private.mission4_release_config SET ready=true');
 assert.equal(await call(teacherA,'teacher_set_mission4_access',{p_class_id:classA,p_open:true}),true);
 const normal=await all(r=>call(r.uid,'mission4_access_status'));assert.equal(normal.filter(Boolean).length,15);
 assert.equal(await call(teacherA,'teacher_set_mission4_exception',{p_class_id:classA,p_allow:true}),true);
 assert.ok((await all(r=>call(r.uid,'mission4_access_status'))).every(Boolean));assert.equal(await call(foreign,'mission4_access_status'),false);
 for(let e=1;e<=6;e++){
  const initial=await all(r=>load(r.uid,e));assert.ok(initial.every(x=>Number(x.revision)===0&&Object.keys(x.draft).length===0));
  const race=await all(r=>save(r.uid,e,0,{answers:{invalid:r.uid}}));
  assert.equal(race.filter(x=>x.status==='saved').length,10);assert.equal(race.filter(x=>x.status==='conflict').length,20);
  const wrong=await all(r=>submit(r.uid,e,1));assert.ok(wrong.every(x=>x.status==='rejected'&&!x.completedAt));
  const answers=await Promise.all(roster.filter(r=>r.m===0).map(r=>save(r.uid,e,1,{answers:keys[e]})));assert.ok(answers.every(x=>x.status==='saved'&&Number(x.revision)===2));
  const receipts=await all(r=>submit(r.uid,e,2));assert.ok(receipts.every(x=>x.status==='completed'&&x.completedAt));
  for(let i=0;i<10;i++){const group=receipts.slice(i*3,i*3+3);assert.ok(group.every(x=>x.completedAt===group[0].completedAt&&x.missionCompletedAt===group[0].missionCompletedAt));assert.equal(Boolean(group[0].missionCompletedAt),e===6)}
  assert.ok((await all(r=>save(r.uid,e,2,{}))).every(x=>x.status==='completed'));
  const {rows:[counts]}=await pool.query("SELECT (SELECT count(*)::int FROM public.mission4_exercise_completions) AS exercises,(SELECT count(*)::int FROM public.mission_completions WHERE mission_id=4) AS missions");
  assert.deepEqual(counts,{exercises:e*10,missions:e===6?10:0});console.log('M4 room '+e+': 30 simultaneous clients, 20 CAS conflicts, 10 seals, repeat protection passed');
 }
 const boards=await all(r=>call(r.uid,'mission4_class_progress_members'));assert.ok(boards.every(b=>b.length===10&&b.every(x=>x.mission_completed)));
 const observations=await call(teacherA,'teacher_mission4_observations');assert.equal(observations.length,60);assert.ok(observations.every(x=>x.attempts===4&&x.rejected===3&&x.completed_at));
 assert.equal((await call(teacherB,'teacher_mission4_observations')).length,6);
 const dates=await all(r=>call(r.uid,'museum_own_mission_dates'));assert.ok(dates.every((d,i)=>d.some(x=>x.mission_id===4)&&d.length===(roster[i].t<5?2:1)));
 assert.equal((await pool.query('SELECT count(*)::int AS n FROM public.mission_badges WHERE mission_id=4')).rows[0].n,10);
 assert.equal((await pool.query('SELECT count(*)::int AS n FROM public.mission_completions WHERE mission_id=4 AND attempt_count=24')).rows[0].n,10);
 assert.deepEqual(await call(foreign,'mission4_class_progress_members'),[]);
 await call(teacherA,'teacher_set_mission4_exception',{p_class_id:classA,p_allow:false});
 assert.equal((await all(r=>call(r.uid,'mission4_access_status'))).filter(Boolean).length,15);
 await call(teacherA,'teacher_set_mission4_access',{p_class_id:classA,p_open:false});
 assert.ok((await all(r=>call(r.uid,'mission4_access_status'))).every(x=>x===false));
 assert.ok((await all(r=>call(r.uid,'museum_own_mission_dates'))).every(d=>d.some(x=>x.mission_id===4)));
 assert.equal(peak,30);latencies.sort((a,b)=>a-b);
 console.log('M4 isolated PostgreSQL passed: '+calls+' calls, '+peak+' peak in flight, p95 '+Math.round(latencies[Math.ceil(latencies.length*.95)-1])+'ms in disposable CI database; 60 seals, 10 mission awards and no invented previous awards');
}finally{await pool.end()}
