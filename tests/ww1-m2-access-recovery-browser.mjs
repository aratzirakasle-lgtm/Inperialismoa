import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const page=await browser.newPage({viewport:{width:1366,height:768}});
page.setDefaultTimeout(10000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const key=id=>'[data-key="'+id+'"]';
const focused=async loc=>loc.evaluate(e=>document.activeElement===e);
async function tabTo(selector,max=80){
 const loc=page.locator(selector).first();
 for(let i=0;i<max;i++){
   await page.keyboard.press('Tab');
   if(await focused(loc))return i+1;
 }
 throw Error('Not reached by sequential Tab: '+selector);
}
async function reversible(from,to){
 await page.locator(from).focus();await page.keyboard.press('Tab');
 const next=await page.evaluate(()=>document.activeElement?.outerHTML.slice(0,120));
 await page.keyboard.press('Shift+Tab');
 assert.ok(await focused(page.locator(from)),'Reverse Tab did not return from '+next);
 if(to)await tabTo(to);
}
try{
 // Fail the first large plate, observe explicit error, then recover.
 const e1='**/assets/ww1-m2-e1-01.png';
 await page.route(e1,r=>r.abort('failed'));
 await page.goto(base+'fronterako-bidean.html');
 await page.locator('#loading').filter({hasText:'Irudia ezin izan da kargatu.'}).waitFor();
 assert.equal(await page.locator('#next').isVisible(),false);
 await page.unroute(e1);await page.reload();
 await page.locator('[data-ready="true"]').waitFor();
 await tabTo(key('sbel'));await page.keyboard.press('Enter');assert.ok(await focused(page.locator(key('sbel'))));
 await tabTo(key('pin0'));await page.keyboard.press('Space');assert.ok(await focused(page.locator(key('t0'))));
 await reversible('#back','#exit');
 console.log('RECOVERY_OK E1 blocked asset, reload, sequential Tab and reverse Tab');
 // Fail the on-demand map, not the initial plate.
 await page.goto(base+'bi-fronte-gerra-bakarra.html');await page.locator('#art-start').waitFor();
 await tabTo('#art-start');
 const map='**/assets/ww1-m2-e2-02-hd.png';
 await page.route(map,r=>r.abort('failed'));
 await page.keyboard.press('Enter');
 await page.locator('#reference-status').filter({hasText:'Ezin izan da irudia kargatu.'}).waitFor();
 await page.unroute(map);await page.reload();
 await page.locator('#art-target-0').waitFor();
 await tabTo('#art-token-west');await page.keyboard.press('Enter');
 await tabTo('#art-target-0');await page.keyboard.press('Space');
 assert.match(await page.locator('#art-target-0').getAttribute('aria-label'),/Mendebaldeko frontea/);
 await page.locator('#art-help').focus();await page.keyboard.press('Enter');
 await page.locator('#help-dialog[open]').waitFor();await page.keyboard.press('Escape');
 assert.ok(await focused(page.locator('#art-help')));
 console.log('RECOVERY_OK E2 on-demand map, reload, sequential Tab and Escape');
 // Block the extra source image, then use its existing local retry button.
 const sketch='**/assets/ww1-m2/krokisa.jpg';
 await page.route(sketch,r=>r.abort('failed'));
 await page.goto(base+'lubakien-infernua.html');await page.locator('.row').first().waitFor();
 await tabTo('#sources');await page.keyboard.press('Enter');
 const dialog=page.locator('dialog[open]');await dialog.waitFor();
 const retry=dialog.getByRole('button',{name:'Irudia berriro kargatu'});
 await retry.waitFor();await page.unroute(sketch);await retry.press('Enter');
 await dialog.locator('img[src*="krokisa.jpg"]').evaluate(e=>e.decode());
 await page.keyboard.press('Escape');
 assert.ok(await focused(page.locator('#sources')));
 await reversible('#back','#sources');
 assert.equal(await page.locator('h1').textContent(),'Lur azpiko mundua');
 console.log('RECOVERY_OK notebook source retry, focus return and reverse Tab');
 assert.deepEqual(errors,[]);
 console.log('PHASE6_ACCESS_RECOVERY_OK');
}finally{await browser.close()}
