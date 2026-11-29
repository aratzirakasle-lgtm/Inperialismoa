import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { CASES } from '../js/m3-jury.mjs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const url='http://127.0.0.1:8765/historiaren-epaimahaia.html?preview=1';
const mock=`window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:'jury-test'}},error:null}),onAuthStateChange:()=>({})},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:'teacher'},error:null})})})})})};`;
try{
 await mkdir('test-output',{recursive:true});
 for(const [device,width,height] of [['desktop',1440,900],['tablet',1024,768],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:mock}));
  await page.goto(url);
  const header=page.locator('#m3-jury-header');
  await header.locator('[data-m3-room="6"]').waitFor({state:'visible'});
  assert.equal(await header.locator('[data-m3-room]').count(),6);
  assert.equal(await header.locator('[data-m3-room="6"]').getAttribute('aria-current'),'step');
  assert.equal(await header.locator('[data-m3-room]:disabled').count(),0);
  assert.equal(await header.locator('.is-complete').count(),0);
  const bounds=await header.evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth}));
  assert.ok(bounds.scroll<=bounds.client+2,JSON.stringify({device,...bounds}));
  const classToggle=page.locator('#jury-preview-header .m3-class-toggle');
  await classToggle.click();
  const classDialog=page.locator('.m3-class-dialog[open]');
  await classDialog.waitFor({state:'visible'});
  assert.equal(await classDialog.locator('.m3-class-grid-preview span').count(),8);
  assert.match(await classDialog.innerText(),/Ez dago egiaztatutako taldeen daturik/);
  await classDialog.locator('.m1-class-close').click();
  await classDialog.waitFor({state:'hidden'});
  const root=page.locator('.jury-scene');
  const click=(action,extra='')=>root.locator('[data-jury="'+action+'"]'+extra).click();
  await click('enter');await click('instructions');await click('archive');
  for(let i=0;i<CASES.length;i++){
   await click('case','[data-index="'+i+'"]');
   const v=root.locator('.jury-verdict-card'),a=root.locator('.jury-argument-card[data-kind="argument"]'),s=root.locator('.jury-source-select');
   assert.equal(await v.count(),2);assert.equal(await a.count(),3);assert.equal(await s.count(),3);
   assert.equal(await v.locator('.jury-argument-icon svg').count(),2);assert.equal(await a.locator('.jury-argument-icon svg').count(),3);
   await root.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   const overflow=await root.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
   await page.screenshot({path:'test-output/m3-jury-'+device+'-expediente-'+(i+1)+'.png',fullPage:true});
   assert.ok(overflow.scroll<=overflow.width+2,JSON.stringify({device,i,...overflow}));
   await v.nth(0).click();await v.nth(1).click();
   await a.nth(0).click();await a.nth(2).click();
   await s.nth(0).click();await s.nth(1).click();
   assert.equal(await root.locator('.jury-verdict-card[aria-pressed="true"]').count(),1);
   assert.equal(await root.locator('.jury-argument-card[data-kind="argument"][aria-pressed="true"]').count(),1);
   assert.equal(await root.locator('.jury-source-select[aria-pressed="true"]').count(),1);
   assert.equal(await root.locator('.jury-section-state[data-complete]').count(),3);
   assert.equal(await root.locator('.jury-case-tab[aria-current="page"][data-filled="3"]').count(),1);
   assert.equal(await root.locator('.jury-source-card[data-selected="true"]').count(),1);
   assert.match(await root.locator('.jury-source-card[data-selected="true"] .jury-source-hint').innerText(),/AUKERATUTA/);
   await root.locator('.jury-source-zoom').nth(0).click();
   await page.locator('.jury-modal[open]').waitFor();
   await page.locator('.jury-modal [data-jury="close"]').click();
   assert.equal(await root.locator('.jury-source-select[aria-pressed="true"]').getAttribute('data-id'),CASES[i].evidence[1]);
   await page.screenshot({path:'test-output/m3-jury-'+device+'-seleccion-'+(i+1)+'.png',fullPage:true});
   await click('archive');
   assert.equal(await root.locator('.jury-folder[data-index="'+i+'"]').getAttribute('data-filled'),'3');
  }
  await click('review');
  assert.equal(await root.locator('[data-jury="verify"]').isDisabled(),true);
  assert.match(await root.innerText(),/Zerbitzariko egiaztapena ez dago oraindik erabilgarri/);
  if(device==='desktop'){
   await Promise.all([page.waitForURL(/berlingo-areto-sekretua\.html\?preview=1&station=cinema/),header.locator('[data-m3-room="5"]').click()]);
   const guide=page.locator('.cinema-guide-dialog');
   await guide.waitFor({state:'visible'});
   await guide.locator('[data-cinema-help-close]').click();
   await guide.waitFor({state:'hidden'});
   const cinema=page.locator('#m3-dialog-header [data-m3-room="6"]');
   await cinema.waitFor({state:'visible'});
   assert.equal(await cinema.isDisabled(),false);
   await Promise.all([page.waitForURL(/historiaren-epaimahaia\.html\?preview=1/),cinema.click()]);
   await page.locator('#m3-jury-header [aria-current="step"][data-m3-room="6"]').waitFor({state:'visible'});
  }
  await page.goto(url+'&finale=1');
  const ceremony=page.locator('.jury-mission-ceremony');
  await ceremony.waitFor({state:'visible'});
  assert.equal(await ceremony.getAttribute('data-ceremony-preview'),'true');
  assert.equal(await ceremony.locator('.jury-certificate-files li').count(),6);
  assert.equal(await ceremony.locator('.mp-slot.mp-earned').count(),3);
  assert.equal(await ceremony.locator('.mp-medals .mp-medal').count(),3);
  assert.equal(await ceremony.locator('.mp-slot.mp-earned.mp-imprint').count(),1);
  assert.match(await ceremony.locator('.mp-slot.mp-earned.mp-imprint svg[role="img"]').getAttribute('aria-label'),/3\. MISIOA/);
  assert.equal(await ceremony.locator('.mp-preview').count(),1);
  await page.screenshot({path:'test-output/m3-jury-'+device+'-ceremonia.png',fullPage:true});
  assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close();}
