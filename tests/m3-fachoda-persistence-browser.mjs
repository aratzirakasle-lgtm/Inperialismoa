import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createFachoda,FIELDS,finished} from '../js/m3-fachoda.mjs';
import {fachodaDraft,restoreFachodaDraft} from '../js/m3-fachoda-draft.mjs';
import {fragments,fakePhase} from './m3-fachoda-fixture.mjs';
const ROOT='http://127.0.0.1:8765/berlingo-areto-sekretua.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
let draft={},revision=0,completedAt=null,online=true,berlinDone=true,writes=0,submits=0,forceReject=true;
const berlin={act_clauses:['c2','c4','c6'],act_checked:true,chain_0:'expansion',chain_1:'tension',chain_2:'berlin',map_scope:'almost',map_legend:['control','authority'],map_checked:true,arrow_0:true,arrow_1:true,arrow_2:true,arrow_3:true,quiz_checked:true,cartoon_checked:true};
const snapshot=status=>({status:completedAt?'completed':status,draft,revision,completedAt,missionCompletedAt:null});
const errors=[];
async function context(id,role='student',width=1440,height=900){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
 await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:
 "window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:"+JSON.stringify(id)+"}},error:null}),onAuthStateChange:()=>({})},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:"+JSON.stringify(role)+",team_id:'team-test'},error:null})})})}),rpc:async(name,args={})=>{const r=await fetch('/__m3_mock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return await r.json();}})};"}));
 await ctx.route('**/__m3_mock',async r=>{
  const {name,args}=r.request().postDataJSON();let data=null,error=null;
  if(!online)error={message:'offline'};
  else if(name==='mission3_access_status')data=true;
  else if(name==='mission3_check_fachoda_detail'){const d=args.p_draft,p=args.p_phase;data={approved:fakePhase(d,p),fields:p===1?{region:d.region==='cameroon',year:d.year==='1914'}:p===2?Object.fromEntries(Object.entries(fragments).map(([k,v])=>['answer_'+k,d['answer_'+k]===v])):{}};}
  else if(name==='mission3_check_fachoda_phase')data=fakePhase(args.p_draft,args.p_phase);
  else if(args.p_exercise===1&&name==='mission3_load_draft')data={status:berlinDone?'completed':'loaded',draft:berlinDone?berlin:{},revision:0,completedAt:berlinDone?'2026-11-29T18:00:00Z':null,missionCompletedAt:null};
  else if(args.p_exercise===1&&name==='mission3_save_draft')data={status:'saved',draft:args.p_draft,revision:args.p_revision+1,completedAt:null,missionCompletedAt:null};
  else if(args.p_exercise===3&&completedAt&&name==='mission3_load_draft')data={status:'loaded',draft:{},revision:0,completedAt:null,missionCompletedAt:null};
  else if(!berlinDone||args.p_exercise!==2)error={message:'locked'};
  else if(name==='mission3_load_draft')data=snapshot('loaded');
  else if(name==='mission3_save_draft'){if(completedAt)data=snapshot('completed');else if(args.p_revision!==revision)data=snapshot('conflict');else{draft=structuredClone(args.p_draft);revision++;writes++;data=snapshot('saved');}}
  else if(name==='mission3_submit_exercise'){submits++;if(args.p_revision!==revision)data=snapshot('conflict');else if(!forceReject&&finished(restoreFachodaDraft(createFachoda(),draft))&&[0,1,2].every(p=>fakePhase(draft,p))){completedAt='2026-11-29T18:30:00Z';data=snapshot('completed');}else data=snapshot('rejected');}
  else error={message:'Unexpected RPC: '+name};
  await r.fulfill({contentType:'application/json',body:JSON.stringify({data,error})});
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));return {ctx,page};
}
const wait=async fn=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('Server state timeout');};
try{
 berlinDone=false;
 const blocked=await context('blocked');
 await blocked.page.goto(ROOT+'?station=fachoda');await blocked.page.locator('#berlin').waitFor();
 assert.equal(await blocked.page.locator('#m3-room-header [data-m3-room="2"]').isDisabled(),true);assert.equal(await blocked.page.locator('.fach-scene').count(),0);await blocked.ctx.close();
 berlinDone=true;
 const a=await context('a'),b=await context('b','student',1024,768);
 const p=a.page;
 await p.goto(ROOT+'?station=fachoda&phase=3');await p.locator('.fach-scene[data-phase="0"]').waitFor();
 await p.locator('[data-fach-point="W"]').click();await p.locator('[data-fach-point="E"]').click();
 await wait(()=>draft.red_axis?.points?.length===2);
 await b.page.goto(ROOT+'?station=fachoda');await b.page.locator('.fach-scene').waitFor();
 assert.equal(await b.page.locator('[data-fach-point="W"]').getAttribute('aria-pressed'),'true');
 await b.page.locator('[data-fach-flag="fr"]').click();await b.page.locator('[data-fach-axis="red"]').click();
 await wait(()=>draft.red_axis?.country==='fr');
 await p.reload();await p.locator('.fach-scene').waitFor();
 assert.match(await p.locator('[data-fach-axis="red"]').getAttribute('aria-label'),/Frantzia/);
 online=false;
 await p.locator('[data-fach-color="blue"]').click();await p.locator('[data-fach-point="S"]').click();
 await p.locator('#station .m3-berlin-sync [data-sync-retry]:visible').waitFor();
 online=true;await p.reload();await p.locator('.fach-scene').waitFor();
 await p.locator('[data-fach-color="blue"]').click();assert.equal(await p.locator('[data-fach-point="S"]').getAttribute('aria-pressed'),'true');
 await p.locator('[data-fach-point="N"]').click();await p.locator('[data-fach-flag="uk"]').click();await p.locator('[data-fach-axis="blue"]').click();
 await p.locator('[data-fach-seal]').click();await p.locator('[data-fach-next]').click();await p.locator('.fach-scene[data-phase="1"]').waitFor();
 await p.locator('.fach-choices [data-fach-region="algeria"]').click();await p.locator('[data-fach-year="1914"]').click();
 await p.locator('[data-fach-seal]').click();await p.locator('.fach-feedback').filter({hasText:'Ez da zuzena'}).waitFor();assert.equal(await p.locator('[data-fach-next]').isDisabled(),true);
 await p.locator('.fach-choices [data-fach-region="cameroon"]').click();await p.locator('[data-fach-seal]').click();
 assert.equal(await p.locator('[data-fach-next]').isDisabled(),true);
 await p.locator('[data-fach-next]').click();await p.locator('.fach-scene[data-phase="2"]').waitFor();
 for(const f of FIELDS){await p.locator('[data-fach-slot="'+f.id+'"]').click();await p.locator('[data-fach-fragment="'+fragments[f.id]+'"][data-field="'+f.id+'"]').click();await p.locator('[data-fach-slot="'+f.id+'"]').click();}
 await p.locator('[data-fach-seal]').click();await p.locator('[data-fach-submit]').waitFor();
 assert.equal(await p.locator('#m3-dialog-header [data-m3-room="2"]').evaluate(el=>el.classList.contains('is-complete')),false);
 await p.locator('[data-fach-server-message]').filter({hasText:'Ez da zuzena'}).waitFor();assert.equal(submits,1,'Final phase must automatically submit the exercise');assert.equal(completedAt,null);
 forceReject=false;await p.locator('[data-fach-submit]').click();await p.locator('#m3-dialog-header [data-m3-room="2"].is-complete').waitFor();
 assert.equal(submits,2);assert.equal(draft.red_axis.country,'fr');assert.equal(draft.blue_axis.country,'uk');assert.equal(await p.locator('#m3-dialog-header [data-m3-room="3"]').isDisabled(),false);
 await p.reload();await p.locator('.fach-scene[data-phase="2"]').waitFor();assert.equal(await p.locator('[data-fach-submit]').isDisabled(),true);assert.equal(await p.locator('[data-fach-reset]').isDisabled(),true);
 await b.page.reload();await b.page.locator('.fach-scene[data-phase="2"]').waitFor();assert.equal(await b.page.locator('#m3-dialog-header [data-m3-room="2"].is-complete').count(),1);
 const before=writes;const teacher=await context('teacher','teacher');await teacher.page.goto(ROOT+'?preview=1&station=fachoda&phase=3');await teacher.page.locator('.fach-scene[data-phase="2"]').waitFor();assert.equal(await teacher.page.locator('[data-fach-submit]').count(),0);assert.equal(writes,before);await teacher.ctx.close();
 await a.ctx.close();await b.ctx.close();assert.deepEqual(errors,[]);
 console.log('Fachoda: lock, shared axes, offline recovery, all phases, negative and positive server receipts, teacher isolation verified.');
}finally{await browser.close();}
