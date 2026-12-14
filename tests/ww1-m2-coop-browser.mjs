// Real Chromium contexts; all RPCs use an in-memory fixture, never Supabase.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {validWarMission2Draft} from '../js/ww1-m2-draft-store.mjs';
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const rows={},errors=[];
let offline=false,official=[];
const clone=x=>JSON.parse(JSON.stringify(x));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){
  for(let i=0;i<150;i++){if(await fn())return;await sleep(100)}
  throw Error('Timeout: '+label);
}
async function prepare(context,user){
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route(base+'fixture.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.route(base+'fixture-rpc',async route=>{
    const p=route.request().postDataJSON();
    let result;
    if(offline)result={data:null,error:{message:'Offline fixture'}};
    else if(p.kind==='load')result={data:Object.values(rows).map(clone),error:null};
    else if(p.kind==='save'){
      const {p_section:section,p_state:state,p_expected_revision:expected,p_team_id:team}=p.args;
      assert.equal(team,'team-fixture');assert.ok(validWarMission2Draft(section,state),'Valid real exercise snapshot');
      const old=rows[section];
      if((old?.revision??0)!==expected)result={data:{status:'conflict',...(old??{revision:0,state:null,format_version:1})},error:null};
      else {rows[section]={section,format_version:1,state:clone(state),revision:expected+1};result={data:{status:'saved',...rows[section]},error:null}}
    }else if(p.kind==='progress')result={data:[...official],error:null};
    else throw Error('Unexpected request');
    await route.fulfill({contentType:'application/json',body:JSON.stringify(result)});
  });
  await page.goto(base+'fixture.html');
  await page.evaluate(async user=>{
    const {showWorldScreen}=await import('./js/world-selector.mjs');
    const {createWarMission2DraftStore}=await import('./js/ww1-m2-draft-store.mjs');
    const req=(kind,args)=>fetch('./fixture-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,args})}).then(r=>r.json());
    const client={
      from:()=>({select:()=>({eq:()=>req('load')})}),
      rpc:(_name,args)=>req('save',args)
    };
    showWorldScreen('war',{
      warDraftScope:user+':team-fixture',
      warDraftStore:()=>createWarMission2DraftStore({client,teamId:'team-fixture',enabled:true}),
      warGradeStore:()=>({load:async()=>{const r=await req('progress');if(r.error)throw Error('offline');return r.data},submit:async()=>{throw Error('Unexpected grade')},seal:async()=>null})
    });
  },user);
  await page.locator('.world-m2').click();
  return page;
}
const e1=p=>p.frameLocator('iframe[src*="fronterako-bidean"]');
const e1Key=(p,k)=>e1(p).locator('[data-key="'+k+'"]');
const keyFor=user=>'inperialismoa:ww1:m2:e1:v2:'+user+':team-fixture';
const read=(p,user)=>p.evaluate(key=>JSON.parse(sessionStorage.getItem(key)),keyFor(user));
try{
  const c1=await browser.newContext({viewport:{width:1366,height:768}});
  const c2=await browser.newContext({viewport:{width:1366,height:768}});
  let a=await prepare(c1,'a');
  await e1Key(a,'sbel').click();await e1Key(a,'pin0').click();
  await until(()=>rows[1]?.state.a[0][0]==='bel','first shared answer');
  const b=await prepare(c2,'b');
  await e1(b).locator('[data-ready="true"]').waitFor();
  await until(async()=> (await read(b,'b'))?.a[0][0]==='bel','restore in independent context');
  await b.close();
  offline=true;
  await e1Key(a,'sfra').click();await e1Key(a,'pin1').click();
  await until(()=>a.evaluate(key=>JSON.parse(localStorage.getItem(key+':pending-v2'))?.local?.a?.[0]?.[1]==='fra',keyFor('a')),'durable pending answer');
  await a.close();
  offline=false;
  a=await prepare(c1,'a');
  await e1(a).locator('[data-ready="true"]').waitFor();
  await until(()=>rows[1]?.state.a[0][1]==='fra','replay pending after page close');
  assert.equal((await read(a,'a')).a[0][0],'bel');
  assert.equal((await read(a,'a')).a[0][1],'fra');
  await a.setViewportSize({width:390,height:844});
  assert.ok(await e1(a).locator('body').evaluate(b=>b.scrollWidth<=innerWidth),'student mobile width');
  await a.close();
  official=[1,2,3,4];
  const c3=await browser.newContext({viewport:{width:1366,height:768}});
  const notebook=await prepare(c3,'c');
  const frame=notebook.frameLocator('iframe[src*="lubakien-infernua"]');
  await frame.locator('body[data-page="6"]').waitFor();
  assert.equal(await frame.locator('h1').textContent(),'Bi berri Frantziatik');
  // Select an existing choice without changing the pedagogical content.
  await frame.locator('.bank button').first().click();
  await frame.locator('.slot').first().click();
  await until(()=>rows[3]?.state.answers[6][0]===0,'real notebook snapshot');
  assert.equal(rows[3].state.done,6);
  assert.ok(rows[3].state.answers.slice(0,6).every(a=>a.every(x=>x===null)),'no invented prior answers');
  await c3.close();await c1.close();await c2.close();
  assert.deepEqual(errors,[]);
  console.log('Cooperative Chromium: independent sessions, durable recovery, official prefix, real notebook snapshot OK');
} finally {await browser.close()}
