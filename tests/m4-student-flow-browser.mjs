// Real Chromium UI + mock Supabase; no production writes. SQL acceptance runs separately.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {M4_ROOMS,M4_FINALE} from '../js/m4-access.mjs';
const source=readFileSync(new URL('../supabase/mission4_foundation_closed.sql',import.meta.url),'utf8');
const keys=Object.fromEntries([...source.matchAll(/VALUES\((\d),'(\{[^\n]*\})'::jsonb\);/g)].map(m=>[+m[1],JSON.parse(m[2])]));
assert.equal(Object.keys(keys).length,6);
const clone=x=>JSON.parse(JSON.stringify(x));
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const same=(a,b)=>JSON.stringify(sorted(a))===JSON.stringify(sorted(b));
function normalize(n,x){x=clone(x);if(n===3){x.found.sort();x.evidence.sort()}if(n===4){x.seen.sort();x.cases.sort();for(const m of Object.values(x.marks))for(const a of Object.values(m))a.sort()}if(n===5){x.choices.a.sort();x.choices.c.sort()}if(n===6)for(const a of x.slots)a.sort();return x}
const valid=(n,a)=>{try{return n===2?same(a.balances,keys[n].balances)&&a.claims.length===3&&a.claims.every((c,i)=>c.verdict===keys[n].claims[i].verdict&&c.evidence.length>0&&new Set(c.evidence).size===c.evidence.length&&c.evidence.every(v=>keys[n].claims[i].evidence.includes(v))):same(normalize(n,a),normalize(n,keys[n]))}catch{return false}};
const stamp='2026-12-01T18:00:00Z',base='http://127.0.0.1:8765/';
const browser=await chromium.launch({channel:process.env.SMOKE_USE_CHROME==='1'?'chrome':undefined,headless:true,args:['--no-sandbox']});
function fixture(n){const answers=clone(keys[n]);let stage={};if(n===1){answers.cases[11].values[4]='';stage={index:11,passed:Array.from({length:11},(_,i)=>i)}}if(n===2){answers.claims[2].verdict=null;stage={phase:3,current:8,done:[0,1,2,3,4,5,6,7]}}if(n===3){answers.claim=null;stage={phase:3,passed:[true,true,false]}}if(n===4){answers.diplomacy[2]=null;stage={phase:3,passed:[true,true,false],map:'a',exhibitScene:2}}if(n===5){answers.final=null;stage={passed:{a:true,b:true,c:true}}}if(n===6){answers.slots[2][2]=null;stage={screen:'mural',phase:2,passed:[true,true,false]}}return {answers,stage}}
async function contextFor(n,{open=true,completedBefore=n-1}={}){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),done=new Set(Array.from({length:completedBefore},(_,i)=>i+1));let draft=fixture(n),revision=1,submits=0,online=true,rejected=0;
 const snapshot=status=>({status:done.has(n)?'completed':status,draft:clone(draft),revision,completedAt:done.has(n)?stamp:null,missionCompletedAt:done.size===6?stamp:null});
 await ctx.exposeBinding('m4MockRpc',(_,name,p={})=>{
  if(!online)return {error:{message:'Offline'}};
  if(name==='mission4_access_status')return {data:open};
  if(name==='mission4_class_progress_members')return {data:[{team_id:'team',class_id:'class',team_name:'Test',...Object.fromEntries([...done].map(x=>['exercise_'+x,true])),mission_completed:done.size===6}]};
  if(!open||p.p_exercise!==n)return {error:{message:'Unauthorized'}};
  if(name==='mission4_load_draft')return {data:snapshot('loaded')};
  if(name==='mission4_save_draft'){if(done.has(n))return {data:snapshot('completed')};if(p.p_revision!==revision)return {data:snapshot('conflict')};draft=clone(p.p_draft);revision++;return {data:snapshot('saved')}}
  if(name==='mission4_submit_exercise'){if(done.has(n))return {data:snapshot('completed')};if(p.p_revision!==revision)return {data:snapshot('conflict')};submits++;if(valid(n,draft.answers)){done.add(n);return {data:snapshot('completed')}}rejected++;return {data:snapshot('rejected')}}
  throw Error('Unexpected RPC '+name)
 });
 await ctx.exposeBinding('m4MockRead',(_,table)=>({data:table==='profiles'?{role:'student',team_id:'team'}:[...done].map(exercise=>({exercise,completed_at:stamp}))}));
 await ctx.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:"window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:'student-test'}},error:null}),onAuthStateChange:()=>{}},rpc:(name,p)=>window.m4MockRpc(name,p),from:table=>({select:()=>({eq:()=>{const result=window.m4MockRead(table);result.single=()=>result;return result}})})})};"}));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
 return {ctx,page,done,errors,get submits(){return submits},get rejected(){return rejected},get draft(){return clone(draft)},online:v=>online=v};
}
async function waitSaved(p){await p.locator('.m4-save-status').filter({hasText:'Taldearen lana gordeta'}).waitFor()}
try{
 const denied=await contextFor(1,{open:false});await denied.page.goto(base+M4_ROOMS[0]);await denied.page.locator('#m4-gate').filter({hasText:'Ezin izan da ariketa ireki'}).waitFor();assert.equal(await denied.page.locator('#viewport').isVisible(),false);await denied.ctx.close();
 const locked=await contextFor(3,{completedBefore:1});await locked.page.goto(base+M4_ROOMS[2]);await locked.page.locator('#gate').filter({hasText:'Irakaslearen saioa behar da'}).waitFor();assert.equal(await locked.page.locator('#room').isVisible(),false);await locked.ctx.close();
 for(let n=1;n<=6;n++){
  const t=await contextFor(n),p=t.page;
  try{
   await p.goto(base+M4_ROOMS[n-1]+(n===2?'?phase=3':''));
   await p.locator(n===1?'#viewport':'#room').waitFor();
   assert.equal(await p.locator('.m4-mission-plaque.is-complete').count(),n-1);
   if(n<6)assert.equal(await p.locator('.m4-mission-plaque').nth(n).getAttribute('href'),null);
   if(n===1){await p.locator('[data-row="4"][data-value="'+keys[n].cases[11].values[4]+'"]').click();await p.locator('#verify').click();await p.locator('.m4-mission-plaque.is-current.is-complete').waitFor();await p.locator('#verify').click();await p.locator('#finish').waitFor()}
   if(n===2){await p.locator(keys[n].claims[2].verdict?'#phase3-true':'#phase3-false').click();await p.locator('#phase3-check').click()}
   if(n===3){await p.locator('[data-claim="a"]').click();await p.locator('#check3').click();await p.locator('#final-note').filter({hasText:'Erantzunen bat'}).waitFor();assert.equal(t.rejected,1);await p.locator('[data-claim="'+keys[n].claim+'"]').click();await p.locator('#check3').click();await p.locator('#ceremony').waitFor()}
   if(n===4){await p.locator('#dip-option-'+keys[n].diplomacy[2]).click();await p.locator('#check').click();await p.locator('.dip-finish').waitFor()}
   if(n===5){await p.locator('#check-all').click();await p.locator('[data-final="a"]').click();await p.locator('#verify-final').click();await p.locator('#final-feedback').filter({hasText:'Erantzunen bat'}).waitFor();assert.equal(t.rejected,1);await p.locator('[data-final="'+keys[n].final+'"]').click();await p.locator('#verify-final').click();await p.locator('#ceremony').waitFor()}
   if(n===6){await p.locator('[data-bank="'+keys[n].slots[2][2]+'"]').click();await p.locator('[data-column="2"][data-slot="2"]').click();await p.locator('[data-command="check-mural"]').click();await p.locator('.mural-confirmation .action').waitFor();await p.locator('[data-command="finish"]').click();await p.locator('.award-banner').waitFor()}
   await p.locator('.m4-mission-plaque.is-current.is-complete').waitFor();assert.equal(t.done.size,n);assert.ok(t.submits>=1);assert.ok(valid(n,t.draft.answers));
   if(n===6){await p.goto(base+M4_FINALE);await p.locator('#room.complete').waitFor();assert.match(await p.locator('#count').innerText(),/6 \/ 6/)}
   else{await p.reload();await p.locator(n===1?'#viewport':'#room').waitFor();assert.equal(await p.locator('.m4-mission-plaque.is-current.is-complete').count(),1)}
   assert.deepEqual(t.errors,[]);console.log('M4 student exercise '+n+' · restored draft, confirmed seal, reload/finale passed');
  }finally{await t.ctx.close()}
 }
}finally{await browser.close()}
