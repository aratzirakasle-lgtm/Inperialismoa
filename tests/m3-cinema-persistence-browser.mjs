import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAtlas,TERRITORIES} from '../js/m3-atlas.mjs';
import {choices,strategies} from './m3-atlas-fixture.mjs';
import {atlasDraft} from '../js/m3-atlas-draft.mjs';
import {createFachoda,FIELDS} from '../js/m3-fachoda.mjs';
import {fragments} from './m3-fachoda-fixture.mjs';
import {fachodaDraft} from '../js/m3-fachoda-draft.mjs';
import * as E from './m3-enigma-fixture.mjs';
import * as M from '../js/m3-cinema.mjs';
import {enigmaDraft} from '../js/m3-enigma-draft.mjs';
import {cinemaDraft,restoreCinemaDraft} from '../js/m3-cinema-draft.mjs';
const ROOT='http://127.0.0.1:8765/berlingo-areto-sekretua.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
let draft={},revision=0,completedAt=null,online=true,enigmaDone=false,writes=0,submits=0,forceReject=true;
const fachoda=createFachoda();Object.assign(fachoda,{axes:{red:{points:['N','S'],country:'uk'},blue:{points:['E','W'],country:'fr'}},region:'sudan',year:'1898',answers:Object.fromEntries(FIELDS.map(f=>[f.id,fragments[f.id]])),sealed:[true,true,true]});
const atlas=createAtlas();Object.assign(atlas,{territories:Object.fromEntries(TERRITORIES.map(t=>[t.id,choices[t.id]])),strategies,rivalry:['fr','uk'],checked:true});
const enigma=E.createEnigma();for(const id of E.BOXES){enigma.opened[id]=true;E.acknowledge(enigma,id,'read','yes');E.acknowledge(enigma,id,'answers',E.CLUES[id].answer);E.confirmClue(enigma,id);E.identify(enigma,id,E.IDENTITIES[id]);}E.checkIdentities(enigma);for(const t of E.TERRITORIES)E.assign(enigma,t.id,t.box);E.seal(enigma);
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
  else if(name==='mission3_check_cinema_decision')data=key[args.p_field]===args.p_value;
  else if(args.p_exercise===1&&name==='mission3_load_draft')data={status:'completed',draft:{},revision:0,completedAt:'2026-11-29T18:00:00Z',missionCompletedAt:null};
  else if(args.p_exercise===2&&name==='mission3_load_draft')data={status:'completed',draft:fachodaDraft(fachoda),revision:0,completedAt:'2026-11-29T18:30:00Z',missionCompletedAt:null};
  else if(args.p_exercise===3&&name==='mission3_load_draft')data={status:'completed',draft:atlasDraft(atlas),revision:0,completedAt:'2026-11-29T19:00:00Z',missionCompletedAt:null};
  else if(args.p_exercise===4&&name==='mission3_load_draft')data={status:enigmaDone?'completed':'loaded',draft:enigmaDone?enigmaDraft(enigma):{},revision:0,completedAt:enigmaDone?'2026-11-29T19:10:00Z':null,missionCompletedAt:null};
  else if(!enigmaDone||args.p_exercise!==5)error={message:'locked'};
  else if(name==='mission3_load_draft')data=snapshot('loaded');
  else if(name==='mission3_save_draft'){if(completedAt)data=snapshot('completed');else if(args.p_revision!==revision)data=snapshot('conflict');else{draft=structuredClone(args.p_draft);revision++;writes++;data=snapshot('saved');}}
  else if(name==='mission3_submit_exercise'){submits++;if(args.p_revision!==revision)data=snapshot('conflict');else if(!forceReject&&M.finished(restoreCinemaDraft(M.createCinema(),draft))&&Object.entries(key).every(([id,v])=>draft['answer_'+id]===v)){completedAt='2026-11-29T19:00:00Z';data=snapshot('completed');}else data=snapshot('rejected');}
  else error={message:'Unexpected RPC: '+name};
  await r.fulfill({contentType:'application/json',body:JSON.stringify({data,error})});
 });
 const page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.error('Cinema browser error:',e.message);});return {ctx,page};
}
const wait=async fn=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('Server state timeout');};
const key={t_a_sender:'ru',t_a_siberia:'siberia',t_a_direction:'himalaya-india',t_a_china:'china',t_b_sender:'us',t_b_occupation:'philippines-puerto-rico',t_b_cuba:'control',t_b_war:'war-1898',t_c_sender:'jp',t_c_annex:'formosa-korea',t_c_manchuria:'manchuria',t_c_rivals:'china-russia'};
try{
 const blocked=await context('blocked');await blocked.page.goto(ROOT+'?station=cinema');await blocked.page.locator('#berlin').waitFor();assert.equal(await blocked.page.locator('#m3-room-header [data-m3-room="5"]').isDisabled(),true);assert.equal(await blocked.page.locator('.m3-cinema').count(),0);await blocked.ctx.close();
 enigmaDone=true;const a=await context('a'),b=await context('b','student',1024,768),p=a.page;
 const enter=async page=>{await page.goto(ROOT+'?station=cinema');await page.locator('.m3-cinema').waitFor({timeout:15000}).catch(async e=>{console.error('Cinema route failed',page.url(),await page.locator('#status').textContent().catch(()=>''));throw e;});await page.locator('.cinema-guide-dialog').waitFor();await page.locator('[data-cinema-help-close]').click();await page.locator('.cinema-guide-dialog').waitFor({state:'hidden'});};
 const field=(page,id)=>page.locator('[data-cinema-field="'+id+'"]');
 const choose=async(page,f,value)=>{const n=field(page,f.id);await n.locator('[data-cinema-option="'+value+'"]').click();if(f.device!=='buttons')await n.locator('[data-cinema-act]').click();await page.waitForFunction(id=>document.querySelector('[data-cinema-field="'+id+'"]').dataset.watched==='true',f.id,{timeout:20000});};
 const check=async(page,index)=>page.locator(index===0?'[data-cinema-identity]':'[data-cinema-check]').click();
 await enter(p);await choose(p,M.FILMS[0].fields[0],'jp');await check(p,0);await wait(()=>draft.result_t_a_sender==='wrong');assert.equal(await p.locator('[data-cinema-film="b"]').isDisabled(),true);
 await choose(p,M.FILMS[0].fields[0],'ru');await check(p,0);await wait(()=>draft.result_t_a_sender==='right');
 await enter(b.page);assert.equal(await field(b.page,'t_a_sender').locator('[data-cinema-option="ru"]').getAttribute('data-verdict'),'right');
 online=false;await field(b.page,'t_a_siberia').locator('[data-cinema-option="siberia"]').click();await b.page.locator('#station .m3-berlin-sync [data-sync-retry]:visible').waitFor();
 online=true;await enter(b.page);assert.equal(await field(b.page,'t_a_siberia').locator('[data-cinema-option="siberia"]').getAttribute('aria-pressed'),'true');await choose(b.page,M.FILMS[0].fields[1],key.t_a_siberia);await check(b.page,1);await wait(()=>draft.result_t_a_siberia==='right');
 await enter(p);assert.equal(await field(p,'t_a_siberia').locator('[data-cinema-option="siberia"]').getAttribute('data-verdict'),'right');
 for(const [fi,film] of M.FILMS.entries()){
  if(fi>0)await p.locator('[data-cinema-next]').click();
  for(const [index,f] of film.fields.entries()){
   if(fi===0&&index<2)continue;
   await choose(p,f,key[f.id]);await check(p,index);
  }
 }
 await p.setViewportSize({width:1280,height:720});
 const faults=await p.locator('.cinema-control').evaluateAll(controls=>controls.flatMap(control=>{const o=control.getBoundingClientRect();return [...control.querySelectorAll('button,h3')].filter(el=>{const b=el.getBoundingClientRect();return b.top<o.top-1||b.bottom>o.bottom+1||b.left<o.left-1||b.right>o.right+1||el.scrollWidth>el.clientWidth+1;}).map(el=>{const b=el.getBoundingClientRect();return {field:control.dataset.cinemaField,label:el.textContent.trim()||el.getAttribute('aria-label'),width:b.width,height:b.height,top:b.top-o.top,bottom:o.bottom-b.bottom,scroll:el.scrollWidth-el.clientWidth};});}));
 assert.deepEqual(faults,[]);await p.setViewportSize({width:1440,height:900});
 assert.equal(await p.locator('#m3-dialog-header [data-m3-room="5"].is-complete').count(),0);
 await p.locator('[data-cinema-final]').click();await p.locator('[data-cinema-feedback]').filter({hasText:'Ez da zuzena'}).waitFor();assert.equal(completedAt,null);
 forceReject=false;await p.locator('[data-cinema-final]').click();await p.locator('#m3-dialog-header [data-m3-room="5"].is-complete').waitFor();assert.equal(submits,2);
 assert.equal(await p.locator('[data-cinema-reset]').isDisabled(),true);assert.equal(await p.locator('#m3-dialog-header [data-m3-room="6"]').isDisabled(),false);
 await enter(b.page);assert.equal(await b.page.locator('[data-cinema-count]').innerText(),'3 / 3 film berreskuratuta');assert.equal(await b.page.locator('#m3-dialog-header [data-m3-room="5"].is-complete').count(),1);
 const before=writes,teacher=await context('teacher','teacher');await teacher.page.goto(ROOT+'?preview=1&station=cinema');await teacher.page.locator('.m3-cinema').waitFor();await teacher.page.locator('[data-cinema-help-close]').click();assert.equal(writes,before);
 await teacher.ctx.close();await a.ctx.close();await b.ctx.close();assert.deepEqual(errors,[]);
 console.log('Cinema: three films, twelve decisions, offline recovery, server receipt and teacher isolation verified.');
}finally{await browser.close();}
