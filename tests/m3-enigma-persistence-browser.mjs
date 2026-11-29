import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAtlas,TERRITORIES} from '../js/m3-atlas.mjs';
import {choices,strategies} from './m3-atlas-fixture.mjs';
import {atlasDraft} from '../js/m3-atlas-draft.mjs';
import {createFachoda,FIELDS} from '../js/m3-fachoda.mjs';
import {fragments} from './m3-fachoda-fixture.mjs';
import {fachodaDraft} from '../js/m3-fachoda-draft.mjs';
import * as M from './m3-enigma-fixture.mjs';
import {enigmaDraft,restoreEnigmaDraft} from '../js/m3-enigma-draft.mjs';
const ROOT='http://127.0.0.1:8765/berlingo-areto-sekretua.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
let draft={},revision=0,completedAt=null,online=true,atlasDone=false,writes=0,submits=0,forceReject=true;
const fachoda=createFachoda();Object.assign(fachoda,{axes:{red:{points:['N','S'],country:'uk'},blue:{points:['E','W'],country:'fr'}},region:'sudan',year:'1898',answers:Object.fromEntries(FIELDS.map(f=>[f.id,fragments[f.id]])),sealed:[true,true,true]});
const atlas=createAtlas();Object.assign(atlas,{territories:Object.fromEntries(TERRITORIES.map(t=>[t.id,choices[t.id]])),strategies,rivalry:['fr','uk'],checked:true});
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
  else if(name==='mission3_check_enigma')data=M.fakeCheck(args.p_stage,args.p_box,args.p_draft);
  else if(args.p_exercise===1&&name==='mission3_load_draft')data={status:'completed',draft:{},revision:0,completedAt:'2026-11-29T18:00:00Z',missionCompletedAt:null};
  else if(args.p_exercise===2&&name==='mission3_load_draft')data={status:'completed',draft:fachodaDraft(fachoda),revision:0,completedAt:'2026-11-29T18:30:00Z',missionCompletedAt:null};
  else if(args.p_exercise===3&&name==='mission3_load_draft')data={status:atlasDone?'completed':'loaded',draft:atlasDone?atlasDraft(atlas):{},revision:0,completedAt:atlasDone?'2026-11-29T19:00:00Z':null,missionCompletedAt:null};
  else if(args.p_exercise===5&&completedAt&&name==='mission3_load_draft')data={status:'loaded',draft:{},revision:0,completedAt:null,missionCompletedAt:null};
  else if(!atlasDone||args.p_exercise!==4)error={message:'locked'};
  else if(name==='mission3_load_draft')data=snapshot('loaded');
  else if(name==='mission3_save_draft'){if(completedAt)data=snapshot('completed');else if(args.p_revision!==revision)data=snapshot('conflict');else{draft=structuredClone(args.p_draft);revision++;writes++;data=snapshot('saved');}}
  else if(name==='mission3_submit_exercise'){submits++;if(args.p_revision!==revision)data=snapshot('conflict');else if(!forceReject&&M.fakeCheck('inventory',null,draft).approved&&M.fakeCheck('identities',null,draft).approved&&M.BOXES.every(b=>M.fakeCheck('clue',b,draft).approved)){completedAt='2026-11-29T19:00:00Z';data=snapshot('completed');}else data=snapshot('rejected');}
  else error={message:'Unexpected RPC: '+name};
  await r.fulfill({contentType:'application/json',body:JSON.stringify({data,error})});
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));return {ctx,page};
}
const wait=async fn=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('Server state timeout');};
try{
 const blocked=await context('blocked');await blocked.page.goto(ROOT+'?station=enigma');await blocked.page.locator('#berlin').waitFor();
 assert.equal(await blocked.page.locator('#m3-room-header [data-m3-room="4"]').isDisabled(),true);assert.equal(await blocked.page.locator('.enigma77').count(),0);await blocked.ctx.close();
 atlasDone=true;const a=await context('a'),b=await context('b','student',1024,768),p=a.page;
 await p.goto(ROOT+'?station=enigma');await p.locator('.enigma77').waitFor();
 const clue=async(page,id)=>{await page.locator('[data-enigma-clue="'+id+'"]').click();await page.locator('[data-enigma-envelope="'+id+'"]').click();const d=page.locator('.enigma77-clue-dialog');await d.waitFor();return d;};
 let d=await clue(p,'A');await d.locator('[data-enigma-reading]').selectOption('yes');await d.locator('[data-enigma-comprehension]').selectOption(M.CLUES.A.answer);await d.locator('[data-enigma-continue]').click();await d.waitFor({state:'hidden'});await wait(()=>draft.verified_A===true);
 await b.page.goto(ROOT+'?station=enigma');await b.page.locator('.enigma77').waitFor();assert.equal(await b.page.locator('[data-enigma-gate="A"].is-read').count(),1);
 d=await clue(b.page,'B');await d.locator('[data-enigma-reading]').selectOption('yes');await d.locator('[data-enigma-comprehension]').selectOption(M.CLUES.B.answer);await d.locator('[data-enigma-continue]').click();await d.waitFor({state:'hidden'});await wait(()=>draft.verified_B===true);
 await p.reload();await p.locator('.enigma77').waitFor();assert.equal(await p.locator('[data-enigma-gate].is-read').count(),2);
 for(const id of ['C','D']){d=await clue(p,id);await d.locator('[data-enigma-reading]').selectOption('yes');await d.locator('[data-enigma-comprehension]').selectOption(M.CLUES[id].answer);await d.locator('[data-enigma-continue]').click();await d.waitFor({state:'hidden'});}
 for(const id of M.BOXES)await p.locator('[data-enigma-id="'+id+'"]').selectOption(M.IDENTITIES[id]);await p.locator('[data-enigma-check-identities]').click();await wait(()=>draft.identities_checked===true);
 online=false;await p.locator('[data-enigma-card="congo"]').click();await p.locator('[data-enigma-box="B"]').click();await p.locator('#station .m3-berlin-sync [data-sync-retry]:visible').waitFor();
 online=true;await p.reload();await p.locator('.enigma77').waitFor();assert.equal(await p.locator('[data-enigma-inventory="B"] [data-enigma-remove="congo"]').count(),1);
 await p.locator('[data-enigma-seal]').click();await p.waitForFunction(()=>document.querySelector('.enigma77')?.dataset.verifying!=='true');assert.equal(submits,0);await p.locator('[data-enigma-remove="congo"]').click();
 for(const t of M.TERRITORIES){await p.locator('[data-enigma-card="'+t.id+'"]').click();await p.locator('[data-enigma-box="'+t.box+'"]').click();}
 await p.locator('[data-enigma-seal]').click();await p.locator('[data-enigma-feedback]').filter({hasText:'Ez da zuzena'}).waitFor();assert.equal(completedAt,null);
 forceReject=false;await p.locator('[data-enigma-seal]').click();await p.locator('#m3-dialog-header [data-m3-room="4"].is-complete').waitFor();assert.equal(submits,2);
 assert.equal(await p.locator('[data-enigma-reset]').isDisabled(),true);assert.equal(await p.locator('[data-enigma-remove="congo"]').isDisabled(),true);assert.equal(await p.locator('#m3-dialog-header [data-m3-room="5"]').isDisabled(),false);
 await p.reload();await p.locator('.enigma77').waitFor();assert.equal(await p.locator('[data-enigma-seal]').isDisabled(),true);assert.equal(await p.locator('[data-enigma-progress]').innerText(),'15 / 15');
 await b.page.reload();await b.page.locator('.enigma77').waitFor();assert.equal(await b.page.locator('#m3-dialog-header [data-m3-room="4"].is-complete').count(),1);
 await b.page.setViewportSize({width:420,height:900});assert.equal(await b.page.locator('.enigma87-photo').count(),11);
 const before=writes,teacher=await context('teacher','teacher');await teacher.page.goto(ROOT+'?preview=1&station=enigma');await teacher.page.locator('.enigma77').waitFor();await teacher.page.locator('[data-enigma-id="A"]').selectOption('be');assert.equal(writes,before);
 await teacher.ctx.close();await a.ctx.close();await b.ctx.close();assert.deepEqual(errors,[]);
 console.log('Enigma: four clues, shared inventory, offline recovery, 15 decisions, server receipt and teacher isolation verified.');
}finally{await browser.close();}
