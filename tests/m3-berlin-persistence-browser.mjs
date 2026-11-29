import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {CARTOON_PAGES} from '../js/m3-cartoon.mjs';
import {QUIZ,SLOTS,sealQuiz,sealCartoon,sealAudit,acts,chain,fakeBerlin} from './m3-berlin-fixture.mjs';
import {berlinDraft,restoreBerlinDraft} from '../js/m3-berlin-draft.mjs';
import {createAudit} from '../js/m3-map-audit.mjs';
import {createCartoon} from '../js/m3-cartoon.mjs';
const ROOT='http://127.0.0.1:8765/berlingo-areto-sekretua.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
let draft={},revision=0,completedAt=null,online=true,allowed=true,writes=0,submits=0;
const snapshot=status=>({status:completedAt?'completed':status,draft,revision,completedAt,missionCompletedAt:null});
const equal=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const answerState={act:new Set(acts),actChecked:true,chain:[...chain],audit:{scope:'all',directions:[true,true,true,true],legend:['control','authority'],checked:true},cartoon:createCartoon()};answerState.cartoon.quizAnswers=Object.fromEntries(QUIZ.map(q=>[q.id,q.expected]));answerState.cartoon.answers=Object.fromEntries(SLOTS.map(s=>[s.id,s.expected]));sealAudit(answerState.audit);sealQuiz(answerState.cartoon);sealCartoon(answerState.cartoon);
const errors=[];
async function context(id,role='student',width=1440,height=900){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
 await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:
 "window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:"+JSON.stringify(id)+"}},error:null}),onAuthStateChange:()=>({})},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:"+JSON.stringify(role)+",team_id:'team-test'},error:null})})})}),rpc:async(name,args={})=>{const r=await fetch('/__m3_mock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return await r.json();}})};"}));
 await ctx.route('**/__m3_mock',async r=>{
  const {name,args}=r.request().postDataJSON();
  let data=null,error=null;
  if(!online)error={message:'offline'};
  else if(name==='mission3_access_status')data=allowed;
  else if(!allowed)error={message:'closed'};
  else if(name==='mission3_check_berlin')data=fakeBerlin(args.p_stage,args.p_draft);
  else if(name==='mission3_load_draft'&&args.p_exercise===2)data={status:'loaded',draft:{},revision:0,completedAt:null,missionCompletedAt:null};
  else if(name==='mission3_load_draft')data=snapshot('loaded');
  else if(name==='mission3_save_draft'){
   if(completedAt)data=snapshot('completed');
   else if(args.p_revision!==revision)data=snapshot('conflict');
   else{draft=structuredClone(args.p_draft);revision++;writes++;data=snapshot('saved');}
  }else if(name==='mission3_submit_exercise'){
   submits++;
   if(args.p_revision!==revision)data=snapshot('conflict');
   else if(equal(draft,berlinDraft(answerState))){completedAt='2026-11-29T18:00:00Z';data=snapshot('completed');}
   else data=snapshot('rejected');
  }else error={message:'Unexpected RPC: '+name};
  await r.fulfill({contentType:'application/json',body:JSON.stringify({data,error})});
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));return {ctx,page};
}
const wait=async fn=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('Server state timeout');};
try{
 const a=await context('a'),b=await context('b');
 await a.page.goto(ROOT+'?station=act');await a.page.locator('.act-scene').waitFor();
 assert.equal(await a.page.locator('#m3-room-header .m3-medal43:disabled').count(),5);
 await a.page.locator('[data-clause="date"]').check();await wait(()=>draft.act_clauses?.includes('date'));
 await b.page.goto(ROOT+'?station=act');await b.page.locator('.act-scene').waitFor();
 assert.equal(await b.page.locator('[data-clause="date"]').isChecked(),true);
 await b.page.locator('[data-chain="0"]').selectOption('expansion');await wait(()=>draft.chain_0==='expansion');
 await a.page.reload();await a.page.locator('.act-scene').waitFor();assert.equal(await a.page.locator('[data-chain="0"]').inputValue(),'expansion');
 online=false;await a.page.locator('[data-chain="1"]').selectOption('peace');
 await a.page.locator('#station .m3-berlin-sync [data-sync-retry]:visible').waitFor();
 online=true;await a.page.reload();await a.page.locator('.act-scene').waitFor();
 assert.equal(await a.page.locator('[data-chain="1"]').inputValue(),'peace');
 await a.page.locator('[data-clause="wrongDate"]').check();await a.page.locator('[data-clause="wrongGoal"]').check();await a.page.locator('[data-chain="2"]').selectOption('fashoda');
 await a.page.locator('[data-act-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');await a.page.locator('[data-act-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');
 await a.page.locator('.audit-scene').waitFor();await a.page.locator('[data-audit-scope="all"]').click();
 await a.page.locator('button[data-audit-arrow="1"]').click();await a.page.locator('button[data-audit-arrow="3"]').click();await a.page.locator('[data-audit-swap]').click();
 await a.page.locator('[data-audit-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');await a.page.locator('[data-audit-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');
 await a.page.locator('.karik-quiz').waitFor();
 for(const q of QUIZ){await a.page.locator('[data-quiz-clue="'+q.id+'"]').click();await a.page.locator('[data-quiz-answer="'+q.expected+'"]').click();}
 await a.page.locator('[data-quiz-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');await a.page.locator('[data-quiz-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');
 for(const p of CARTOON_PAGES){for(const id of p.slots){const s=SLOTS.find(x=>x.id===id);await a.page.locator('[data-karik-card="'+s.expected+'"]').click();await a.page.locator('[data-karik-slot="'+id+'"]').click();}await a.page.locator('[data-karik-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');}
 await a.page.locator('[data-karik-seal]').click();await a.page.waitForFunction(()=>document.querySelector('#station-body')?.dataset.verifying!=='true');
 await a.page.locator('#station').waitFor({state:'hidden'});
 assert.equal(await a.page.locator('#count').innerText(),'3 / 3 atalak');
 assert.equal(await a.page.locator('#m3-room-header .m3-medal43.is-complete').count(),0);
 await a.page.locator('#verify').click();await a.page.locator('#m3-room-header .m3-medal43.is-complete').waitFor();
 assert.equal(submits,1);assert.equal(completedAt,'2026-11-29T18:00:00Z');
 assert.equal(await a.page.locator('#m3-room-header .m3-medal43:disabled').count(),4);
 await a.page.reload();await a.page.locator('.act-scene').waitFor();assert.equal(await a.page.locator('#verify').isDisabled(),true);
 await a.page.locator('[data-clause="date"]').click();assert.equal(await a.page.locator('[data-clause="date"]').isChecked(),true);
 const before=writes;const teacher=await context('teacher','teacher');
 await teacher.page.goto(ROOT+'?preview=1&station=act');await teacher.page.locator('.act-scene').waitFor();
 await teacher.page.locator('[data-clause="date"]').check();await teacher.page.waitForTimeout(400);assert.equal(writes,before);
 await teacher.ctx.close();
 allowed=false;const denied=await context('denied');await denied.ctx.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:'<h1>Access denied</h1>'}));await denied.page.goto(ROOT);
 await denied.page.waitForURL('**/index.html');await denied.ctx.close();
 await a.ctx.close();await b.ctx.close();
 assert.deepEqual(errors,[]);
 console.log('Berlin: two authenticated browser contexts, recovery, three activities, server receipt and teacher isolation verified.');
}finally{await browser.close();}
