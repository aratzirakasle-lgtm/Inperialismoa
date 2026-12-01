import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {chromium} from 'playwright';
import {CASES,fieldId} from '../js/m3-jury.mjs';
import {createMission3RoomStore,createMission3Rpc} from '../js/m3-team-store.mjs';
const {Pool}=pg;
const url=process.env.M3_QA_DATABASE_URL;
assert.ok(url&&new URL(url).hostname==='127.0.0.1'&&new URL(url).pathname==='/m3qa','Only disposable localhost database is allowed');
const pool=new Pool({connectionString:url,max:40});
const uuid=n=>'ae360000-0000-4000-8000-'+String(n).padStart(12,'0');
const roster=Array.from({length:30},(_,i)=>({uid:uuid(i+1),t:Math.floor(i/3),m:i%3,team:uuid(101+Math.floor(i/3))}));
const teacher=uuid(31),other=uuid(32),outside=uuid(33),classId=uuid(41),otherClass=uuid(42);
const all=fn=>Promise.all(roster.map(fn));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const eq=(a,b)=>assert.deepEqual(a,b);
const metrics={calls:0,peak:0,inFlight:0,conflicts:0,networkErrors:0,latencies:[]};
const allowed=new Map([
 ['mission3_load_draft',['p_exercise']],
 ['mission3_save_draft',['p_exercise','p_revision','p_draft']],
 ['mission3_submit_exercise',['p_exercise','p_revision']],
 ['mission3_access_status',[]],
 ['teacher_mission3_preview_atlas',['p_draft']],
 ['mission3_check_fachoda_phase',['p_phase','p_draft']],
 ['mission3_check_cinema_decision',['p_field','p_value','p_draft']],
 ['mission3_check_enigma',['p_stage','p_box','p_draft']],
 ['mission3_check_berlin',['p_stage','p_draft']],
 ['mission3_class_progress_members',[]],
 ['teacher_mission3_observations',[]],
 ['mission3_start_observation',['p_exercise']],
 ['mission3_hint_access',['p_exercise','p_level','p_stage']],
 ['teacher_mission3_hint_status',[]],
 ['teacher_set_mission3_hints',['p_class_id','p_enabled']],
 ['museum_own_mission_dates',[]],
 ['teacher_set_mission3_access',['p_class_id','p_open']]
]);
async function rpc(uid,name,args={}){
 const keys=allowed.get(name);assert.ok(keys,'Unexpected RPC '+name);
 eq(Object.keys(args).sort(),[...keys].sort());
 const started=performance.now();metrics.calls++;metrics.peak=Math.max(metrics.peak,++metrics.inFlight);
 const c=await pool.connect();
 try{
  await c.query('BEGIN');await c.query('SET LOCAL ROLE authenticated');
  await c.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[uid]);
  const params=keys.map(k=>k==='p_draft'?JSON.stringify(args[k]):args[k]);
  const setReturning=['mission3_class_progress_members','museum_own_mission_dates','teacher_mission3_observations'].includes(name);
  const q=await c.query('SELECT '+(setReturning?'* FROM ':'')+'public.'+name+'('+keys.map((_,i)=>'$'+(i+1)).join(',')+')'+(setReturning?'':' AS data'),params);
  await c.query('COMMIT');
  const data=setReturning?q.rows:q.rows[0].data;
  if(data?.status==='conflict')metrics.conflicts++;
  return {data,error:null};
 }catch(e){await c.query('ROLLBACK');return {data:null,error:{message:e.message,code:e.code}};}
 finally{c.release();metrics.inFlight--;metrics.latencies.push(performance.now()-started);}
}
async function call(uid,name,args={}){const r=await rpc(uid,name,args);if(r.error)throw Error(name+': '+JSON.stringify(r.error));return r.data;}
const load=(uid,e)=>call(uid,'mission3_load_draft',{p_exercise:e});
const save=(uid,e,rev,draft)=>call(uid,'mission3_save_draft',{p_exercise:e,p_revision:rev,p_draft:draft});
const submit=(uid,e,rev)=>call(uid,'mission3_submit_exercise',{p_exercise:e,p_revision:rev});
const key=e=>Object.fromEntries([0,1,2].map(m=>['field'+m,'room'+e+'-member'+m]));
// Deliberately synthetic jury key: exercises UI/transport, not academic grading.
const juryKey=Object.fromEntries(CASES.flatMap(c=>[[fieldId(c,'verdict'),'egia'],[fieldId(c,'argument'),c.arguments[0][0]],[fieldId(c,'evidence'),[c.evidence[0]]]]));
async function setup(){
 for(const p of ['supabase/tests/mission3_isolated_baseline.sql',
  'supabase/migrations/20261124123715_mission1_class_progress_members.sql',
  'supabase/migrations/20261124130254_mission2_class_progress_members.sql',
  'supabase/migrations/20261129185452_mission3_foundation_closed.sql',
  'supabase/migrations/20261129192451_mission3_fachoda_color_equivalence.sql',
  'supabase/migrations/20261129210029_mission3_museum_readonly.sql',
  'supabase/mission3_attempt_budget_proposal.sql',
  'supabase/mission3_atlas_preview_proposal.sql',
  'supabase/mission3_fachoda_phase_proposal.sql',
  'supabase/mission3_cinema_decision_proposal.sql',
  'supabase/mission3_enigma_proposal.sql',
  'supabase/mission3_berlin_proposal.sql',
  'supabase/mission3_observations_proposal.sql',
  'supabase/mission3_hints_proposal.sql'])await pool.query(await readFile(p,'utf8'));
 await pool.query('INSERT INTO public.profiles(id,display_name,role) VALUES($1,$2,$3),($4,$5,$3)',[teacher,'QA Teacher','teacher',other,'QA Other']);
 await pool.query('INSERT INTO public.classes(id,name,teacher_id) VALUES($1,$2,$3),($4,$5,$6)',[classId,'QA Aula',teacher,otherClass,'QA Other',other]);
 for(let t=0;t<11;t++)await pool.query('INSERT INTO public.teams VALUES($1,$2,$3)',[uuid(101+t),'QA Team '+(t+1),t===10?otherClass:classId]);
 for(const r of [...roster,{uid:outside,team:uuid(111)}])await pool.query("INSERT INTO public.profiles VALUES($1,$2,'student',$3)",[r.uid,'QA Student '+r.uid.slice(-2),r.team]);
 for(let t=0;t<10;t++){
  const r=roster[t*3];
  await pool.query('INSERT INTO public.mission2_exercise_completions(team_id,exercise,completed_by) SELECT $1,g,$2 FROM generate_series(1,5)g',[r.team,r.uid]);
  await pool.query('INSERT INTO public.mission_completions(team_id,mission_id,completed_by) VALUES($1,1,$2),($1,2,$2)',[r.team,r.uid]);
 }
 for(let e=1;e<=6;e++)await pool.query('INSERT INTO private.mission3_answer_keys VALUES($1,$2)',[e,JSON.stringify(key(e))]);
 eq(await call(roster[0].uid,'mission3_access_status'),false);
 // Use synthetic values in the disposable database; never retrieve production keys.
 const fachodaKey={red_axis:{points:['N','S'],country:'fixture-a'},blue_axis:{points:['E','W'],country:'fixture-b'},region:'fixture',year:'fixture',answer_a:'x',answer_b:'y',answer_c:'z'};
 const cineKey={answer_t_a_sender:'fixture'};
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=2',[JSON.stringify(fachodaKey)]);
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=5',[JSON.stringify(cineKey)]);
 eq(await call(teacher,'teacher_mission3_preview_atlas',{p_draft:key(3)}),true);
 eq(await call(teacher,'teacher_mission3_preview_atlas',{p_draft:{wrong:true}}),false);
 assert.equal((await rpc(roster[0].uid,'teacher_mission3_preview_atlas',{p_draft:key(3)})).error.code,'42501');
 for(const phase of [0,1,2]){
  eq(await call(teacher,'mission3_check_fachoda_phase',{p_phase:phase,p_draft:fachodaKey}),true);
  eq(await call(teacher,'mission3_check_fachoda_phase',{p_phase:phase,p_draft:{wrong:true}}),false);
 }
 eq(await call(teacher,'mission3_check_fachoda_phase',{p_phase:0,p_draft:{red_axis:fachodaKey.blue_axis,blue_axis:fachodaKey.red_axis}}),true);
 assert.equal((await rpc(roster[0].uid,'mission3_check_fachoda_phase',{p_phase:0,p_draft:fachodaKey})).error.code,'42501');
 eq(await call(teacher,'mission3_check_cinema_decision',{p_field:'t_a_sender',p_value:'fixture',p_draft:{}}),true);
 eq(await call(teacher,'mission3_check_cinema_decision',{p_field:'t_a_sender',p_value:'wrong',p_draft:{}}),false);
 assert.equal((await rpc(roster[0].uid,'mission3_check_cinema_decision',{p_field:'t_a_sender',p_value:'fixture',p_draft:{}})).error.code,'42501');
 const enigmaKey=Object.fromEntries(['A','B','C','D'].flatMap(b=>[['read_'+b,'yes'],['clue_'+b,'fictional-'+b],['identity_'+b,'country-'+b],['territory_fixture'+b,b]]));
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=4',[JSON.stringify(enigmaKey)]);
 eq((await call(teacher,'mission3_check_enigma',{p_stage:'clue',p_box:'A',p_draft:enigmaKey})).approved,true);
 eq((await call(teacher,'mission3_check_enigma',{p_stage:'clue',p_box:'A',p_draft:{}})).approved,false);
 eq((await call(teacher,'mission3_check_enigma',{p_stage:'identities',p_box:null,p_draft:enigmaKey})).approved,true);
 const eScore=await call(teacher,'mission3_check_enigma',{p_stage:'inventory',p_box:null,p_draft:enigmaKey});
 eq(eScore.approved,true);eq(eScore.boxes.A,{right:1,wrong:0,missing:0,total:1,overflow:0,identityCorrect:true});
 assert.equal((await rpc(roster[0].uid,'mission3_check_enigma',{p_stage:'clue',p_box:'A',p_draft:enigmaKey})).error.code,'42501');
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=4',[JSON.stringify(key(4))]);
 const berlinKey={act_clauses:['x','y','z'],chain_0:'fixture0',chain_1:'fixture1',chain_2:'fixture2',map_scope:'fixture',map_legend:['x','y'],arrow_0:true,arrow_1:false,arrow_2:true,arrow_3:false,...Object.fromEntries([0,1,2].map(i=>['quiz_'+i,'fixture'+i])),...Object.fromEntries([0,1,2,3,4,5].map(i=>['cartoon_'+i,'fixture'+i]))};
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=1',[JSON.stringify(berlinKey)]);
 for(const stage of ['act','map','quiz','cartoon']){
  eq((await call(teacher,'mission3_check_berlin',{p_stage:stage,p_draft:berlinKey})).approved,true);
  eq((await call(teacher,'mission3_check_berlin',{p_stage:stage,p_draft:{}})).approved,false);
 }
 assert.equal((await rpc(roster[0].uid,'mission3_check_berlin',{p_stage:'act',p_draft:berlinKey})).error.code,'42501');
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=1',[JSON.stringify(key(1))]);
 const acl=(await pool.query("SELECT bool_and(NOT has_function_privilege('anon',oid,'execute')) AS closed FROM pg_proc WHERE proname IN ('teacher_mission3_preview_atlas','mission3_check_fachoda_phase','mission3_check_cinema_decision','mission3_check_enigma','mission3_check_berlin')")).rows[0];
 eq(acl.closed,true);
 await counts(0,0);
 eq((await pool.query('SELECT count(*)::int AS n FROM public.mission3_team_drafts')).rows[0].n,0);
 for(const e of [2,5])await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=$2',[JSON.stringify(key(e)),e]);
 console.log('Proposed read-only graders: teacher verdicts, student rejection while closed, anonymous ACL and no writes verified.');
 assert.equal((await rpc(teacher,'teacher_set_mission3_access',{p_class_id:classId,p_open:true})).error.code,'42501');
 await pool.query('UPDATE private.mission3_release_config SET ready=true');
 eq(await call(teacher,'teacher_set_mission3_access',{p_class_id:classId,p_open:true}),true);
 assert.equal((await rpc(other,'teacher_set_mission3_access',{p_class_id:classId,p_open:false})).error.code,'42501');
 // Pistas: timing and authorization, synthetic teams only.
 const hint=(uid,e,n,stage)=>call(uid,'mission3_hint_access',{p_exercise:e,p_level:n,p_stage:stage});
 const student=roster[0],teammate=roster[1],secondTeam=roster[3];
 eq(await hint(student.uid,1,1,'room'),{available:0,granted:false});
 assert.equal((await rpc(other,'teacher_set_mission3_hints',{p_class_id:classId,p_enabled:true})).error.code,'42501');
 assert.equal((await rpc(student.uid,'teacher_mission3_hint_status')).error.code,'42501');
 eq(await call(teacher,'teacher_set_mission3_hints',{p_class_id:classId,p_enabled:true}),true);
 eq(await hint(student.uid,1,1,'room'),{available:0,granted:false});
 const boundaries=[[450,660,900],[240,360,540],[300,450,660],[360,540,750],[600,840,1140],[540,750,1050]],stages=['act','axes','territories','open','intro','archive'];
 for(let e=1;e<=6;e++){
  eq(await call(student.uid,'mission3_start_observation',{p_exercise:e}),true);
  for(let n=1;n<=3;n++){
   await pool.query("UPDATE private.mission3_observations SET first_activity=clock_timestamp()-make_interval(secs=>$3) WHERE team_id=$1 AND exercise=$2",[student.team,e,boundaries[e-1][n-1]-2]);
   eq(await hint(student.uid,e,n,stages[e-1]),{available:n-1,granted:false});
   await pool.query("UPDATE private.mission3_observations SET first_activity=clock_timestamp()-make_interval(secs=>$3) WHERE team_id=$1 AND exercise=$2",[student.team,e,boundaries[e-1][n-1]+1]);
   eq(await hint(student.uid,e,0,stages[e-1]),{available:n,granted:false});
   eq(await hint(student.uid,e,n,stages[e-1]),{available:n,granted:true});
   eq(await hint(teammate.uid,e,n,stages[e-1]),{available:n,granted:true});
  }
  await pool.query('INSERT INTO public.mission3_exercise_completions(team_id,exercise,completed_by) VALUES($1,$2,$3)',[student.team,e,student.uid]);
  eq(await hint(student.uid,e,3,stages[e-1]),{available:0,granted:false});
 }
 eq(await hint(secondTeam.uid,1,1,'room'),{available:0,granted:false});
 const hintReport=await call(teacher,'teacher_mission3_hint_status');
 eq(hintReport.usage.length,6);assert.ok(hintReport.usage.every(r=>r.hint_count===3&&r.max_level===3&&r.team_id===student.team));
 eq((await call(other,'teacher_mission3_hint_status')).usage,[]);
 eq(await call(teacher,'teacher_set_mission3_hints',{p_class_id:classId,p_enabled:false}),false);
 await pool.query('DELETE FROM private.mission3_hint_usage; DELETE FROM private.mission3_observations; DELETE FROM public.mission3_exercise_completions');
 eq(await hint(student.uid,1,1,'room'),{available:0,granted:false});
 console.log('Hints: 18 thresholds, team deduplication, completed rooms and teacher/class authorization verified.');
 // A burst by two accounts of one team shares the same budget. Another team is unaffected.
 for(let n=0;n<12;n++)eq((await call(roster[n%3].uid,'mission3_check_berlin',{p_stage:'act',p_draft:{}})).approved,false);
 assert.equal((await rpc(roster[1].uid,'mission3_check_berlin',{p_stage:'act',p_draft:{}})).error.code,'P0001');
 eq((await call(roster[3].uid,'mission3_check_berlin',{p_stage:'act',p_draft:{}})).approved,false);
 const wrong=await save(roster[0].uid,1,0,{wrong:true});
 for(let n=0;n<8;n++)eq((await submit(roster[n%3].uid,1,wrong.revision)).status,'rejected');
 assert.equal((await rpc(roster[1].uid,'mission3_submit_exercise',{p_exercise:1,p_revision:wrong.revision})).error.code,'P0001');
 const observation=await call(teacher,'teacher_mission3_observations');
 eq(observation.length,60);const row=observation.find(r=>r.team_id===roster[0].team&&r.exercise===1);
 eq([row.checks,row.check_errors,row.submissions,row.submission_errors,row.errors_since_progress],[12,12,8,8,20]);
 eq((await call(other,'teacher_mission3_observations')).length,6);
 assert.equal((await rpc(roster[0].uid,'teacher_mission3_observations')).error.code,'42501');
 eq((await pool.query("SELECT has_table_privilege('authenticated','private.mission3_observations','SELECT') AS allowed")).rows[0].allowed,false);
 eq((await pool.query("SELECT has_function_privilege('anon','public.teacher_mission3_observations()','EXECUTE') AS allowed")).rows[0].allowed,false);
 await counts(0,0);
 eq((await pool.query("SELECT has_table_privilege('authenticated','private.mission3_attempt_windows','SELECT') AS allowed")).rows[0].allowed,false);
 // Reset only fixtures before the existing 30-client regression.
 await pool.query('DELETE FROM private.mission3_attempt_windows; DELETE FROM private.mission3_observations; DELETE FROM public.mission3_team_drafts');
 console.log('Team-based verification budgets and final submission limits verified.');
}
async function counts(exercises,badges){
 const {rows:[r]}=await pool.query("SELECT (SELECT count(*)::int FROM public.mission3_exercise_completions) AS exercises,(SELECT count(*)::int FROM public.mission_completions WHERE mission_id=3) AS completions,(SELECT count(*)::int FROM public.mission_badges WHERE mission_id=3) AS badges");
 eq(r,{exercises,completions:badges,badges});
}
async function parallelRooms(){
 for(let e=1;e<=6;e++){
  const initial=await all(r=>load(r.uid,e));assert.ok(initial.every(x=>x.revision===0&&Object.keys(x.draft).length===0));
  const prefetch=await call(teacher,'teacher_mission3_observations');assert.ok(prefetch.filter(r=>r.exercise===e).every(r=>r.elapsed_seconds===null));
  assert.ok((await all(r=>call(r.uid,'mission3_start_observation',{p_exercise:e}))).every(Boolean));
  const entered=await call(teacher,'teacher_mission3_observations');assert.ok(entered.filter(r=>r.exercise===e).every(r=>r.elapsed_seconds!==null&&r.checks===0&&r.submissions===0));
  if(e<6)assert.equal((await rpc(roster[0].uid,'mission3_start_observation',{p_exercise:e+1})).error.code,'42501');
  assert.equal((await rpc(teacher,'mission3_start_observation',{p_exercise:e})).error.code,'42501');
  if(e<6)assert.equal((await rpc(roster[0].uid,'mission3_load_draft',{p_exercise:e+1})).error.code,'42501');
  // 30 independent transactions race on the same initial revision within each team.
  const race=await all(r=>save(r.uid,e,0,{wrong:r.uid}));
  eq(race.filter(x=>x.status==='saved').length,10);eq(race.filter(x=>x.status==='conflict').length,20);
  const wrong=await all(r=>submit(r.uid,e,1));assert.ok(wrong.every(x=>x.status==='rejected'&&!x.completedAt&&!x.missionCompletedAt));
  // Exercise the actual client-side CAS merger against PostgreSQL.
  const stores=roster.map(r=>createMission3RoomStore({transport:createMission3Rpc({rpc:(n,a)=>rpc(r.uid,n,a)},e),teamId:r.team,userId:r.uid,exercise:e,debounce:60000}));
  try{
   assert.ok((await Promise.all(stores.map(s=>s.load()))).every(Boolean));
   for(let i=0;i<stores.length;i++){const r=roster[i];const d={...stores[i].state.draft,['field'+r.m]:key(e)['field'+r.m]};delete d.wrong;assert.ok(stores[i].edit(d));}
   assert.ok((await Promise.all(stores.map(s=>s.flush()))).every(Boolean));
   assert.ok((await Promise.all(stores.map(s=>s.load()))).every(Boolean));
   for(const s of stores)eq(s.state.draft,key(e));
   const done=await Promise.all(stores.flatMap(s=>[s.submit(),s.submit()]));assert.ok(done.every(x=>x==='completed'));
   for(let t=0;t<10;t++){
    const group=stores.slice(t*3,t*3+3),stamp=group[0].state.completedAt;
    assert.ok(stamp);for(const s of group){eq(s.state.completedAt,stamp);eq(s.state.missionCompletedAt,e===6?stamp:null);eq(s.edit({}),false);}
   }
  }finally{for(const s of stores)s.dispose();}
  await counts(e*10,e===6?10:0);
 }
 const observation=await call(teacher,'teacher_mission3_observations');eq(observation.length,60);assert.ok(observation.every(r=>r.completed&&r.elapsed_seconds!==null&&r.submissions===4&&r.submission_errors===3&&r.errors_since_progress===0));
 const elapsed=observation.map(r=>r.elapsed_seconds);await sleep(1100);const after=await call(teacher,'teacher_mission3_observations');eq(after.map(r=>r.elapsed_seconds),elapsed);eq(await call(roster[0].uid,'mission3_start_observation',{p_exercise:6}),false);
 console.log('Room timers: prefetch excluded, shared start, sequential authorization, frozen completion verified.');
 const boards=await all(r=>call(r.uid,'mission3_class_progress_members'));
 assert.ok(boards.every(b=>b.length===10&&b.every(x=>x.mission_completed)));
 eq(await call(outside,'museum_own_mission_dates'),[]);
 eq(await call(outside,'mission3_class_progress_members'),[]);
 const dates=await all(r=>call(r.uid,'museum_own_mission_dates'));
 assert.ok(dates.every(d=>d.length===3&&d.some(x=>x.mission_id===3)));
 // Verify visibility and direct write permissions as authenticated users.
 const c=await pool.connect();try{await c.query('BEGIN');await c.query('SET LOCAL ROLE authenticated');await c.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[roster[0].uid]);eq((await c.query('SELECT count(*)::int AS n FROM public.mission3_exercise_completions')).rows[0].n,6);await c.query('ROLLBACK');}finally{c.release();}
 console.log('PostgreSQL: 30 concurrent clients, all 6 rooms, 60 seals and 10 badges verified.');
}
async function browserClass(){
 // Repeat final exercise through actual browser UI. Only fixture tables in isolated DB.
 await pool.query('DELETE FROM public.mission_badges WHERE mission_id=3; DELETE FROM public.mission_completions WHERE mission_id=3; DELETE FROM public.mission3_exercise_completions WHERE exercise=6; DELETE FROM public.mission3_team_drafts WHERE exercise=6');
 await pool.query('UPDATE private.mission3_answer_keys SET expected=$1 WHERE exercise=6',[JSON.stringify(juryKey)]);
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const base='http://127.0.0.1:8765',pages=[],errors=[],offline=new Set();
 const action=(p,a,extra='')=>p.locator('.jury-scene [data-jury="'+a+'"]'+extra).click({timeout:90000});
 async function make(r){
  const context=await browser.newContext({viewport:{width:1100,height:800},reducedMotion:'reduce'});
  const config=JSON.stringify({uid:r.uid,team:r.team,teamName:'QA Team '+(r.t+1),classId});
  await context.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:"const qa="+config+";window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:qa.uid}},error:null}),onAuthStateChange:()=>({})},from:(table)=>({select:()=>({eq:()=>({single:async()=>({data:table==='profiles'?{role:'student',team_id:qa.team}:{name:qa.teamName,class_id:qa.classId},error:null})})})}),rpc:async(name,args={})=>{const r=await fetch('/__isolated_rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}})};"}));
  await context.route('**/__isolated_rpc',async route=>{
   const {name,args}=route.request().postDataJSON();
   let result;if(offline.has(r.uid)&&name==='mission3_save_draft'){metrics.networkErrors++;result={data:null,error:{message:'Offline QA'}};}else result=await rpc(r.uid,name,args);
   await route.fulfill({contentType:'application/json',body:JSON.stringify(result)}).catch(()=>{});
  });
  // Prevent any request to production or any outside network in the QA browser.
  await context.route('https://**/*',route=>route.request().url().startsWith('https://cdn.jsdelivr.net/')?route.fallback():route.abort());
  const page=await context.newPage();page.setDefaultTimeout(90000);page.on('pageerror',err=>errors.push(err.message));const item={...r,context,page};pages.push(item);return item;
 }
 try{
  const participants=await all(make);
  await Promise.all(participants.map(async r=>{await r.page.goto(base+'/historiaren-epaimahaia.html',{waitUntil:'domcontentloaded',timeout:90000});await r.page.locator('.jury-scene [data-jury="enter"]').waitFor();}));
  // All 30 sessions independently enter the actual page. Use an explicit barrier
  // so later entries do not skip story due to another member's draft.
  await Promise.all(participants.map(r=>action(r.page,'enter')));
  // Only test helpers alter the synthetic clock. No production data is used.
  eq(await call(teacher,'teacher_set_mission3_hints',{p_class_id:classId,p_enabled:true}),true);
  await pool.query("UPDATE private.mission3_observations SET first_activity=clock_timestamp()-interval '10 minutes' WHERE exercise=6 AND team_id=$1",[participants[0].team]);
  const hintPage=participants[0].page,help=hintPage.locator('.m3-hint-button');await help.waitFor({state:'visible',timeout:45000});
  assert.match(await help.innerText(),/1\/3/);await help.click();const hintDialog=hintPage.locator('.m3-hint-dialog');await hintDialog.waitFor();eq(await hintDialog.locator('.m3-hint-answer').innerText(),'');await hintDialog.getByRole('button',{name:'1. pista',exact:true}).click();await hintDialog.locator('.m3-hint-answer').filter({hasText:'Ireki espediente'}).waitFor();await hintDialog.getByRole('button',{name:'Itxi',exact:true}).click();
  await Promise.all(participants.map(async r=>{if(await r.page.locator('.jury-scene [data-jury="instructions"]').count())await action(r.page,'instructions');if(await r.page.locator('.jury-scene [data-jury="archive"]').count()&&!await r.page.locator('.jury-scene [data-jury="case"]').count())await action(r.page,'archive');await r.page.locator('.jury-scene [data-jury="case"]').first().waitFor();}));
  // Each pupil contributes two distinct cases. Ten lose save connectivity.
  for(const r of participants.filter(x=>x.m===2))offline.add(r.uid);
  await Promise.all(participants.map(async r=>{
   for(let i=r.m*2;i<r.m*2+2;i++){
    const c=CASES[i];await action(r.page,'case','[data-index="'+i+'"]');
    await action(r.page,'choose','[data-kind="verdict"][data-id="egia"]');
    await action(r.page,'choose','[data-kind="argument"][data-id="'+c.arguments[0][0]+'"]');
    await action(r.page,'choose','[data-kind="evidence"][data-id="'+c.evidence[0]+'"]');
    await action(r.page,'archive');
   }
  }));
  const disconnected=participants.filter(r=>r.m===2);
  await Promise.all(disconnected.map(r=>r.page.locator('[data-jury="retry"]').waitFor()));
  for(const r of disconnected)offline.delete(r.uid);
  await Promise.all(disconnected.map(async r=>{await r.page.reload({waitUntil:'domcontentloaded'});await action(r.page,'enter');await r.page.locator('[data-jury="case"][data-index="4"][data-filled="3"]').waitFor();await r.page.locator('[data-jury="case"][data-index="5"][data-filled="3"]').waitFor();}));
  // Poll the actual database, not the mock UI state.
  let complete=false;for(let i=0;i<180;i++){const {rows}=await pool.query('SELECT draft FROM public.mission3_team_drafts WHERE exercise=6');if(rows.length===10&&rows.every(r=>Object.keys(r.draft).length===18)){complete=true;break;}await sleep(250);}assert.ok(complete,'Ten shared full drafts did not converge');
  // Reload every account to get the exact confirmed shared answers.
  await Promise.all(participants.map(async r=>{await r.page.reload({waitUntil:'domcontentloaded'});await action(r.page,'enter');await action(r.page,'review');await r.page.locator('[data-jury="verify"]:enabled').waitFor();}));
  // Submit from all teams in parallel; some pupils may already receive another
  // teammate's completion before their click, which is a valid outcome.
  await Promise.all(participants.map(async r=>{if(await r.page.locator('[data-jury="verify"]:enabled').count())await action(r.page,'verify').catch(async e=>{if(!await r.page.locator('.jury-mission-ceremony').count())throw e;});}));
  await Promise.all(participants.map(async r=>{const ceremony=r.page.locator('.jury-mission-ceremony');await ceremony.waitFor({timeout:90000});eq(await ceremony.locator('.mp-slot.mp-earned').count(),3);eq(await r.page.locator('#m3-jury-header .is-complete').count(),6);const stamp=(await call(r.uid,'museum_own_mission_dates')).find(x=>x.mission_id===3).completed_at;eq(await ceremony.locator('time[datetime="'+new Date(stamp).toISOString()+'"]').count(),1);}));
  await counts(60,10);
  // A new context, without cache, must see the same dated seal on another device.
  const fresh=await make(roster[0]);await fresh.page.goto(base+'/historiaren-epaimahaia.html',{waitUntil:'domcontentloaded'});await fresh.page.locator('.jury-mission-ceremony').waitFor();eq(await fresh.page.locator('.jury-mission-ceremony .mp-slot.mp-earned').count(),3);
  eq(errors,[]);console.log('Chromium: 30 accounts, 10 shared juries, 10 offline recoveries, 30 dated ceremonies and fresh device verified.');
 }finally{await browser.close();}
}
try{
 await setup();await parallelRooms();await browserClass();
 eq(await call(teacher,'teacher_set_mission3_access',{p_class_id:classId,p_open:false}),false);
 eq(await call(roster[0].uid,'mission3_access_status'),false);
 assert.ok((await call(roster[0].uid,'museum_own_mission_dates')).some(x=>x.mission_id===3));
 await counts(60,10);
 const sorted=metrics.latencies.sort((a,b)=>a-b);
 console.log('QA metrics',JSON.stringify({...metrics,latencies:undefined,p95Ms:Math.round(sorted[Math.floor(sorted.length*.95)]),maxMs:Math.round(sorted.at(-1))}));
}finally{await pool.end();}
