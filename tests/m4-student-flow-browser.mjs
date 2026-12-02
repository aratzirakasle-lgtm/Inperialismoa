// Real Chromium UI + mock Supabase; no production writes. SQL acceptance runs separately.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
mkdirSync('test-output',{recursive:true});
import {chromium} from 'playwright';
import {M4_ROOMS,M4_FINALE} from '../js/m4-access.mjs';
import {CLUES} from '../js/m4-itxuraren-atzean.mjs';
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
function fixture(n){const answers=clone(keys[n]);let stage={};if(n===1){answers.cases[2].values[4]='';stage={index:2,passed:[0,1]}}if(n===2){answers.claims[2].verdict=null;stage={phase:3,current:8,done:[0,1,2,3,4,5,6,7]}}if(n===3){answers.claim=null;stage={phase:3,passed:[true,true,false]}}if(n===4){answers.diplomacy[2]=null;stage={phase:3,passed:[true,true,false],map:'a',exhibitScene:2}}if(n===5){answers.final=null;stage={passed:{a:true,b:true,c:true}}}if(n===6){answers.slots[2][2]=null;stage={screen:'mural',phase:2,passed:[true,true,false]}}return {answers,stage}}
async function contextFor(n,{open=true,completedBefore=n-1,empty=false,storageBlocked=false,previousMissions=[1,2,3],missingReceipt=false,viewport={width:1440,height:1000}}={}){
 const ctx=await browser.newContext({viewport,reducedMotion:'reduce'}),done=new Set(Array.from({length:completedBefore},(_,i)=>i+1));let draft=empty?{}:fixture(n),revision=empty?0:1,submits=0,online=true,rejected=0;
 if(storageBlocked)await ctx.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key.startsWith('m4:pending:'))throw new DOMException('Quota','QuotaExceededError');return original.call(this,key,value)}});
 const snapshot=status=>({status:done.has(n)?'completed':status,draft:clone(draft),revision,completedAt:done.has(n)?stamp:null,missionCompletedAt:done.size===6?stamp:null});
 await ctx.exposeBinding('m4MockRpc',(_,name,p={})=>{
  if(!online)return {error:{message:'Offline'}};
  if(name==='mission4_access_status')return {data:open};
  if(name==='mission4_observe')return {data:open&&p.p_exercise===n};
  if(name==='museum_own_mission_dates')return {data:[...previousMissions,...(done.size===6&&!missingReceipt?[4]:[])].map(mission_id=>({mission_id,completed_at:stamp}))};
  if(name==='mission4_class_progress_members')return {data:[{team_id:'team',class_id:'class',team_name:'Test',...Object.fromEntries([...done].map(x=>['exercise_'+x,true])),mission_completed:done.size===6}]};
  if(!open||p.p_exercise!==n)return {error:{message:'Unauthorized'}};
  if(name==='mission4_load_draft')return {data:snapshot('loaded')};
  if(name==='mission4_save_draft'){if(done.has(n))return {data:snapshot('completed')};if(p.p_revision!==revision)return {data:snapshot('conflict')};draft=clone(p.p_draft);revision++;return {data:snapshot('saved')}}
  if(name==='mission4_submit_exercise'){if(done.has(n))return {data:snapshot('completed')};if(p.p_revision!==revision)return {data:snapshot('conflict')};submits++;if(valid(n,draft.answers)){done.add(n);return {data:snapshot('completed')}}rejected++;return {data:snapshot('rejected')}}
  throw Error('Unexpected RPC '+name)
 });
 await ctx.exposeBinding('m4MockUser',({page})=>page===firstPage?'student-test':'student-peer');let firstPage;
 await ctx.exposeBinding('m4MockRead',(_,table)=>({data:table==='profiles'?{role:'student',team_id:'team'}:table==='teams'?{name:'Test'}:[...done].map(exercise=>({exercise,completed_at:stamp}))}));
 await ctx.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:"window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:await window.m4MockUser()}},error:null}),onAuthStateChange:()=>{}},rpc:(name,p)=>window.m4MockRpc(name,p),from:table=>({select:()=>({eq:()=>{const result=window.m4MockRead(table);result.single=()=>result;return result}})})})};"}));
 const page=await ctx.newPage(),errors=[];firstPage=page;page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
 return {ctx,page,done,errors,get submits(){return submits},get rejected(){return rejected},get draft(){return clone(draft)},online:v=>online=v,setOpen:v=>open=v};
}
async function waitSaved(p){await p.locator('.m4-save-status').filter({hasText:'Taldearen lana gordeta'}).waitFor()}

async function checkSeal(t,n){await t.page.locator('.m4-mission-plaque.is-current.is-complete').waitFor();const next=t.page.locator('.m4-continue');await next.waitFor();assert.equal(await next.evaluate(a=>{const r=a.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&(hit===a||a.contains(hit))}),true,'Continuation must be visible and clickable in the current viewport');assert.equal(await next.getAttribute('href'),'./'+(n===6?M4_FINALE:M4_ROOMS[n]));assert.equal(t.done.size,n);assert.ok(valid(n,t.draft.answers));assert.deepEqual(t.errors,[])}
const shot=(p,n,label)=>p.screenshot({path:'test-output/m4-audit-'+n+'-'+label+'.png',animations:'disabled',fullPage:true});
const cmd=(p,id)=>p.locator('[data-command="'+id+'"]').click();
async function finishFromZero(n,t){
 const p=t.page,k=keys[n];await p.goto(base+M4_ROOMS[n-1]);await p.locator(n===1?'#viewport':'#room').waitFor();await shot(p,n,'start');assert.equal(await p.locator('#m4-teacher-phase-select').count(),0);assert.equal(await p.locator('.m4-continue').isVisible(),false,'Next room stays locked until confirmation');
 if(n===1){assert.equal(k.cases.length,3);assert.equal(await p.locator('#dots i').count(),3);for(const [i,c] of k.cases.entries()){assert.equal(await p.locator('#stage').evaluate((e,p)=>e.classList.contains('phase'+p),i+1),true);
  if(i===0||i===1||i===2){
   const row=p.locator('[data-row="0"]'),right=row.and(p.locator('[data-value="'+c.values[0]+'"]')),wrong=row.and(p.locator('[data-value]:not([data-value="'+c.values[0]+'"])')).first();
   assert.equal(await p.locator('[data-feedback]').count(),0,'Initial configuration remains neutral');
   await wrong.click();assert.equal(await wrong.getAttribute('data-feedback'),'incorrect');assert.equal(await wrong.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(146, 47, 43)');
   await right.click();assert.equal(await right.getAttribute('data-feedback'),'correct');assert.equal(await wrong.getAttribute('data-feedback'),null);assert.equal(await right.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(36, 93, 55)');
   const wrongMethod=p.locator('[data-method]:not([data-method="'+c.method+'"])').first(),rightMethod=p.locator('[data-method="'+c.method+'"]');
   await wrongMethod.click();assert.equal(await wrongMethod.getAttribute('data-feedback'),'incorrect');
   await rightMethod.click();assert.equal(await rightMethod.getAttribute('data-feedback'),'correct');assert.equal(await wrongMethod.getAttribute('data-feedback'),null);
   assert.equal(await p.locator('[data-lamp="'+c.method+'"]').getAttribute('data-feedback'),'correct');
  }
if([1,2].includes(i))await shot(p,n,'phase-'+(i+1));for(const [j,v] of c.values.entries())await p.locator('[data-row="'+j+'"][data-value="'+v+'"]').click();await p.locator('[data-method="'+c.method+'"]').click();await p.locator('#verify').click();await p.locator('#dots i.done').nth(i).waitFor({state:'attached'});await p.locator('#verify').click()}await p.locator('#finish').waitFor()}
 if(n===2){
  const put=async(i,side)=>{await p.locator('.hotspot.resource[data-resource="'+i+'"]').click();await p.locator('#pan-'+side+' .pan-target').click()};
  for(let phase=0;phase<2;phase++){for(const [i,side] of k.balances[phase].entries())await put(i,side);await p.locator('#balance-check').click();await p.locator('#balance-next').click();await p.waitForURL(u=>u.searchParams.get('phase')===String(phase+2));await p.locator('#room').waitFor();await p.locator(phase===0?'#balance-check':'#phase3-check').waitFor();await shot(p,n,'phase-'+(phase+2))}
  for(const [i,c] of k.claims.entries()){await p.locator('[data-claim="'+i+'"]').click();for(const e of c.evidence)await put(e,'left');await p.locator(c.verdict?'#phase3-true':'#phase3-false').click();await p.locator('#phase3-check').click();await p.locator('#phase3-next').waitFor()}
 }
 if(n===3){assert.equal(await p.locator('.m4-clue-target').count(),4);for(let i=0;i<4;i++)await p.locator('.m4-clue-target').first().click();assert.equal(await p.locator('#found-count').innerText(),'4 / 4');await p.locator('#next1').click();await shot(p,n,'phase-2');for(const [id,v] of Object.entries(k.links)){await p.locator('[data-source="'+id+'"]').click();await p.locator('[data-option="'+v+'"]').click();assert.equal(await p.locator('[data-option="'+v+'"]').getAttribute('data-m4-answer'),'correct')}await p.locator('#check2').click();await p.locator('#next2').click();await shot(p,n,'phase-3');await p.locator('[data-claim="'+k.claim+'"]').click();for(const id of k.evidence)await p.locator('[data-evidence="'+id+'"]').click();await p.locator('#check3').click();await p.locator('#ceremony').waitFor()}
 if(n===4){await p.locator('#map-original').click();for(const g of ['A','B','C'])await p.locator('#observe-'+g).click();for(const [map,groups] of Object.entries(k.marks)){await p.locator('#map-'+map).click();for(const [g,marks] of Object.entries(groups))for(const m of marks){const marker=p.locator('#mark-'+m);if(await marker.getAttribute('aria-pressed')!=='true')await marker.click();await p.locator('#group-'+g).click()}}await p.locator('#check').click();await p.locator('#check').click();await p.locator('#p2-check').waitFor();await shot(p,n,'phase-2');for(const [i,id] of k.cause.entries()){await p.locator('#p2-card-'+id).click();await p.locator('#p2-slot-'+i).click();assert.equal(await p.locator('#p2-slot-'+i).getAttribute('data-m4-answer'),'correct')}for(const name of k.cases)await p.locator('button.p2-hot[aria-label="'+name+'"]').click();await p.locator('#p2-check').click();await p.locator('#p2-check').click();await shot(p,n,'phase-3');for(const [i,id] of k.diplomacy.entries()){await p.locator('#dip-scene-'+i).click();await p.locator('#dip-option-'+id).click();assert.equal(await p.locator('#dip-option-'+id).getAttribute('data-m4-answer'),'correct')}await p.locator('#check').click();await p.locator('.dip-finish').waitFor()}
 if(n===5){for(const [id,arr] of Object.entries(k.choices)){for(const v of arr)await p.locator('[data-option="'+v+'"]').click();await p.locator('[data-check="'+id+'"]').click()}await p.locator('#check-all').click();await shot(p,n,'final-challenge');await p.locator('[data-final="'+k.final+'"]').click();await p.locator('#verify-final').click();await p.locator('#ceremony').waitFor()}
 if(n===6){await cmd(p,'instructions');await cmd(p,'gallery');await p.locator('[data-context="0"]').click();await cmd(p,'machine');for(const [phase,wheels] of k.wheels.entries()){await shot(p,n,'machine-'+(phase+1));for(const [i,v] of wheels.entries())for(let j=0;j<=v;j++)await p.locator('[data-wheel="'+i+'"][data-delta="1"]').click();await cmd(p,'check-wheel');await cmd(p,'next');if(phase===0)await cmd(p,'machine')}await shot(p,n,'mural');for(const [c,slots] of k.slots.entries())for(const [i,id] of slots.entries()){await p.locator('[data-bank="'+id+'"]').click();await p.locator('[data-column="'+c+'"][data-slot="'+i+'"]').click();assert.equal(await p.locator('[data-column="'+c+'"][data-slot="'+i+'"]').getAttribute('data-m4-answer'),'correct')}await cmd(p,'check-mural');await cmd(p,'finish');await p.locator('.award-banner').waitFor()}
 await checkSeal(t,n);await shot(p,n,'completed');if(n===6){await p.locator('.m4-continue').click();await p.locator('#room.complete').waitFor();assert.equal(await p.locator('#passport .mp-slot').nth(3).locator('time[datetime]').count(),1);await p.reload();await p.locator('#room.complete').waitFor();assert.equal(await p.locator('#passport .mp-slot').nth(3).locator('time[datetime]').count(),1)}console.log('M4 student exercise '+n+' · all phases from empty draft passed');
}
async function resilience(){
 const t=await contextFor(5,{empty:true}),p=t.page;
 try{
  await p.goto(base+M4_ROOMS[4]);await p.locator('#room').waitFor();
  // Save before disconnect, then preserve an unsent local change through reload.
  await p.locator('[data-option="wood"]').click();await waitSaved(p);
  t.online(false);await p.locator('[data-option="mono"]').click();await p.locator('.m4-save-status').filter({hasText:'Konexio-arazoa'}).waitFor();assert.deepEqual(t.draft.answers.choices.a,['wood']);
  t.online(true);await p.reload();await p.locator('#room').waitFor();assert.equal(await p.locator('[data-option="mono"]').getAttribute('aria-pressed'),'true');
  await p.locator('[data-check="a"]').click();await waitSaved(p);assert.ok(t.draft.stage.passed.a);
  // A second authenticated teammate loads the same official draft.
  const peer=await t.ctx.newPage();peer.setDefaultTimeout(15000);await peer.goto(base+M4_ROOMS[4]);await peer.locator('#room').waitFor();assert.equal(await peer.locator('[data-check="a"]').isDisabled(),true);
  // Force a stale revision: one writer makes an offline edit; the peer saves another.
  await p.bringToFront();t.online(false);await p.locator('[data-option="mining"]').click();await p.locator('.m4-save-status').filter({hasText:'Konexio-arazoa'}).waitFor();
  t.online(true);await peer.bringToFront();await peer.locator('[data-option="waste"]').click();await waitSaved(peer);assert.deepEqual(t.draft.answers.choices.b,['waste']);
  await p.bringToFront();await p.locator('.m4-save-status').filter({hasText:'Taldekide batek'}).waitFor({timeout:15000});
  await p.getByRole('button',{name:'Taldearen bertsioa hartu'}).click();assert.equal(await p.locator('[data-option="waste"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('[data-option="mining"]').getAttribute('aria-pressed'),'false');await waitSaved(p);
  // Closure while the room is already open is enforced on refresh.
  t.setOpen(false);await p.locator('#gate').waitFor({timeout:15000});assert.equal(await p.locator('#room').isVisible(),false);assert.equal(t.done.has(5),false);
  console.log('M4 resilience · offline draft reload, teammate recovery, conflict choice and live closure passed');
 }finally{await t.ctx.close()}
}

try{
 const denied=await contextFor(1,{open:false});await denied.page.goto(base+M4_ROOMS[0]);await denied.page.locator('#m4-gate').filter({hasText:'Ezin izan da ariketa ireki'}).waitFor();assert.equal(await denied.page.locator('#viewport').isVisible(),false);assert.equal(await denied.page.getByRole('button',{name:'Saiatu berriro'}).isVisible(),true);await denied.ctx.close();
 const locked=await contextFor(3,{completedBefore:1});await locked.page.goto(base+M4_ROOMS[2]);await locked.page.locator('#gate').filter({hasText:'Ezin izan da ariketa ireki'}).waitFor();assert.equal(await locked.page.locator('#room').isVisible(),false);await locked.ctx.close();
 for(let n=1;n<=6;n++){
  const t=await contextFor(n),p=t.page;
  try{
   await p.goto(base+M4_ROOMS[n-1]+(n===2?'?phase=3':''));
   await p.locator(n===1?'#viewport':'#room').waitFor();
   assert.equal(await p.locator('.m4-mission-plaque.is-complete').count(),n-1);
   if(n<6)assert.equal(await p.locator('.m4-mission-plaque').nth(n).getAttribute('href'),null);
   if(n===1){await p.locator('[data-row="4"][data-value="'+keys[n].cases[2].values[4]+'"]').click();await p.locator('#verify').click();await p.locator('.m4-mission-plaque.is-current.is-complete').waitFor();await p.locator('#verify').click();await p.locator('#finish').waitFor()}
   if(n===2){await p.locator(keys[n].claims[2].verdict?'#phase3-true':'#phase3-false').click();await p.locator('#phase3-check').click()}
   if(n===3){await p.locator('[data-claim="a"]').click();assert.equal(await p.locator('[data-claim="a"]').getAttribute('data-m4-answer'),'incorrect');await p.locator('#check3').click();await p.locator('#final-note').filter({hasText:'Erantzunen bat'}).waitFor();assert.equal(t.rejected,1);await p.locator('[data-claim="'+keys[n].claim+'"]').click();await p.locator('#check3').click();await p.locator('#ceremony').waitFor()}
   if(n===4){await p.locator('#dip-option-'+keys[n].diplomacy[2]).click();await p.locator('#check').click();await p.locator('.dip-finish').waitFor()}
   if(n===5){await p.locator('#check-all').click();await p.locator('[data-final="a"]').click();assert.equal(await p.locator('[data-final="a"]').getAttribute('data-m4-answer'),'incorrect');await p.locator('#verify-final').click();await p.locator('#final-feedback').filter({hasText:'Erantzunen bat'}).waitFor();assert.equal(t.rejected,1);await p.locator('[data-final="'+keys[n].final+'"]').click();await p.locator('#verify-final').click();await p.locator('#ceremony').waitFor()}
   if(n===6){await p.locator('[data-bank="'+keys[n].slots[2][2]+'"]').click();await p.locator('[data-column="2"][data-slot="2"]').click();await p.locator('[data-command="check-mural"]').click();await p.locator('.mural-confirmation .action').waitFor();await p.locator('[data-command="finish"]').click();await p.locator('.award-banner').waitFor()}
   await p.locator('.m4-mission-plaque.is-current.is-complete').waitFor();assert.equal(t.done.size,n);assert.ok(t.submits>=1);assert.ok(valid(n,t.draft.answers));
   if(n===6){await p.locator('a[href*="inperioen-itzalak-amaiera.html"]').last().click();await p.locator('#room.complete').waitFor();assert.match(await p.locator('#count').innerText(),/6 \/ 6/);assert.equal(await p.locator('#passport .mp-earned').count(),4);await shot(p,7,'passport-desktop');assert.equal(await p.locator('#passport .mp-slot').nth(3).locator('time[datetime="2026-12-01T18:00:00.000Z"]').count(),1);await p.reload();await p.locator('#room.complete').waitFor();assert.equal(await p.locator('#passport .mp-slot').nth(3).locator('time').getAttribute('datetime'),'2026-12-01T18:00:00.000Z')}
   else{await p.reload();await p.locator(n===1?'#viewport':'#room').waitFor();assert.equal(await p.locator('.m4-mission-plaque.is-current.is-complete').count(),1)}
   assert.deepEqual(t.errors,[]);console.log('M4 student exercise '+n+' · restored draft, confirmed seal, reload/finale passed');
  }finally{await t.ctx.close()}
 }
 const artTest=await contextFor(4);
 try{const p=artTest.page;await p.goto(base+M4_ROOMS[3]);await p.locator('.dip-art img').first().waitFor();const art=p.locator('.dip-art img');assert.equal(await art.count(),3);await art.evaluateAll(imgs=>Promise.all(imgs.map(im=>im.decode())));assert.deepEqual(await art.evaluateAll(imgs=>imgs.map(im=>[im.naturalWidth,im.naturalHeight])),[[720,320],[720,320],[720,320]]);await shot(p,4,'new-diplomatic-engravings');assert.deepEqual(artTest.errors,[])}finally{await artTest.ctx.close()}
 for(let n=1;n<=6;n++){const t=await contextFor(n,{empty:true});try{await finishFromZero(n,t)}finally{await t.ctx.close()}}
 await resilience();
 const q=await contextFor(5,{empty:true,storageBlocked:true});
 try{const p=q.page;await p.goto(base+M4_ROOMS[4]);await p.locator('#room').waitFor();await waitSaved(p);q.online(false);await p.locator('[data-option="wood"]').click();await p.locator('.m4-save-status').filter({hasText:'ezin izan dira aldaketak gailuan gorde'}).waitFor();
  assert.equal(await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}),true);
  q.online(true);await p.getByRole('button',{name:'Saiatu berriro'}).click();await waitSaved(p);assert.equal(await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}),false);
  assert.deepEqual(q.errors,[]);
 }finally{await q.ctx.close()}
 console.log('M4 blocked local storage: explicit warning and successful retry passed');
 const peerTest=await contextFor(5);
 try{const p=peerTest.page;await p.goto(base+M4_ROOMS[4]);await p.locator('#room').waitFor();await p.locator('#check-all').click();await p.locator('#final-dialog[open]').waitFor();const peer=await peerTest.ctx.newPage();await peer.goto(base+M4_ROOMS[4]);await peer.locator('#room').waitFor();await peer.locator('#check-all').click();await peer.locator('[data-final="'+keys[5].final+'"]').click();await peer.locator('#verify-final').click();await peer.locator('#ceremony').waitFor();await p.bringToFront();await p.locator('#ceremony').waitFor({timeout:15000});assert.equal(await p.locator('#final-dialog').evaluate(e=>e.open),false);assert.equal(await p.locator('.m4-continue').isVisible(),true);assert.deepEqual(peerTest.errors,[]);
 }finally{await peerTest.ctx.close()}
 console.log('M4 teammate completion closes stale dialog and enables continuation');
 for(const missingReceipt of [false,true]){
  const t=await contextFor(6,{completedBefore:6,previousMissions:[],missingReceipt,viewport:{width:390,height:844}});
  try{await t.page.goto(base+M4_FINALE);
   if(missingReceipt){await t.page.locator('#receipt-retry').waitFor();assert.equal(await t.page.locator('#passport-reward').isVisible(),false);assert.equal(await t.page.locator('#room.complete').count(),0)}
   else{await t.page.locator('#room.complete').waitFor();assert.equal(await t.page.locator('#passport .mp-earned').count(),1);await shot(t.page,7,'passport-mobile-exception');assert.equal(await t.page.locator('#passport .mp-slot').nth(3).locator('time').getAttribute('datetime'),'2026-12-01T18:00:00.000Z');assert.equal(await t.page.locator('#passport .mp-earned').first().locator('svg[aria-label="4. MISIOA · OSATUTA"]').count(),1)}
   assert.deepEqual(t.errors,[])
  }finally{await t.ctx.close()}
 }
 console.log('M4 official fourth seal, exception-only passport and missing receipt fail closed passed');
 for(const viewport of [{width:1366,height:768},{width:820,height:1180},{width:390,height:844}]){
  for(let n=1;n<=6;n++){
   const t=await contextFor(n,{empty:true,viewport}),p=t.page;
   try{await p.goto(base+M4_ROOMS[n-1]);await p.locator(n===1?'#viewport':'#room').waitFor();
    const status=p.locator('.m4-save-status[data-state="confirmed"]');await status.waitFor();
    const box=await status.boundingBox();assert.ok(box&&box.width<=viewport.width+2&&box.height>=26,'sync strip exceeds viewport');
    assert.equal(await p.locator('.m4-mission-plaque').count(),6);assert.equal(await p.locator('.m4-continue').isVisible(),false);
    if(viewport.width===390&&[1,4].includes(n))assert.equal(await p.locator('.m4-pan-hint').isVisible(),true);
    if(n>1){const note=p.locator('[data-m4-student-note]');assert.equal(await note.count(),1);assert.equal(await note.textContent(),await note.getAttribute('data-m4-student-note'))}
    assert.equal(await p.locator('body').getAttribute('data-m4-polish'),String(n));
    await p.waitForFunction(()=>getComputedStyle(document.body).getPropertyValue('--m4-paper').trim()!=='');
    await shot(p,n,'viewport-'+viewport.width);
    assert.deepEqual(t.errors,[]);
    if(viewport.width===390&&n===4){const widths=await p.locator('.viewport').evaluate(e=>[e.clientWidth,e.scrollWidth]);assert.ok(widths[1]>widths[0]&&widths[0]<=390,'panoramic region must scroll internally')}
   }finally{await t.ctx.close()}
  }
  console.log('M4 visual structure · six rooms at '+viewport.width+'×'+viewport.height+' passed');
 }
}finally{await browser.close()}
