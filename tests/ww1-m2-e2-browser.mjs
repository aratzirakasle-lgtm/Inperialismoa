import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch(process.env.SMOKE_USE_CHROME==='1'?{channel:'chrome',headless:true}:{headless:true});
await mkdir('test-output',{recursive:true});
try{
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',error=>errors.push(String(error)));
  await page.goto('http://127.0.0.1:8765/bi-fronte-gerra-bakarra.html');
  const snap=async n=>{
   await page.locator('#scene .scene-art[aria-busy=true]').first().waitFor({state:'hidden',timeout:12000});
   assert.equal(await page.locator('#scene .scene-art[data-ready=fallback]').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow');
   await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'test-output/ww1-m2-e2-'+name+'-'+n+'.png',fullPage:true});
  };
  assert.equal(await page.locator('#stage').isVisible(),true);assert.equal(await page.locator('#scene #next').count(),1);assert.equal(await page.locator('#reference-view').isVisible(),false);await snap(1);
  await page.locator('#next').click();await page.locator('#next').click();assert.match(await page.locator('#status').innerText(),/Osatu/);
  for(const [i,id] of ['west','east','tannenberg','masurian'].entries()){await page.locator('#token-'+id).click();await page.locator('#target-'+i).click()}
  await snap(2);await page.locator('#next').click();await page.locator('#next').click();
  for(const id of ['fr','ru','de','loss']){while(await page.locator('#move-'+id).isEnabled()&&await page.locator('.event-card').evaluateAll(cards=>cards.map(card=>card.querySelector('.move').id.replace('move-',''))).then(order=>order.indexOf(id)>['fr','ru','de','loss'].indexOf(id))){await page.locator('#move-'+id).click()}await page.locator('#effect-'+id).selectOption(id)}
  await snap(3);await page.locator('#next').click();await page.locator('#next').click();
  await page.locator('#report-1').check();assert.match(await page.locator('.report-ink').innerText(),/ofentsiba/i);assert.doesNotMatch(await page.locator('.report-ink').innerText(),/horrek horrek/);await snap(4);
  await page.locator('#next').click();assert.equal(await page.locator('#scene.complete').count(),1);await snap(5);
  await page.locator('#next').click();assert.equal(await page.locator('#scene.diary').count(),1);await snap(6);
  await page.reload();assert.equal(await page.locator('#scene.diary').count(),1);assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close()}
