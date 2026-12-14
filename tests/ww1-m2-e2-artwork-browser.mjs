import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const BASE=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const browser=await chromium.launch({headless:true,channel:process.env.SMOKE_USE_CHROME==='1'?'chrome':undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1672,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(new URL('bi-fronte-gerra-bakarra.html',BASE).href);
 const click=id=>page.locator('#'+id).click();
 const expectPage=async n=>{await page.waitForFunction(n=>document.querySelector('#reference-canvas').dataset.page===String(n),n);assert.equal(await page.locator('#reference-count').textContent(),(n+1)+' / 6');assert.match(await page.locator('#reference-canvas').getAttribute('data-source'),new RegExp('0'+(n+1)+'-hd\\.png};
 await mkdir('test-output',{recursive:true});
 const shot=async n=>{await expectPage(n);await page.screenshot({path:'test-output/ww1-m2-e2-art-'+n+'.png'})};
 await shot(0);await click('art-help');assert.equal(await page.locator('#help-dialog').isVisible(),true);await page.locator('#help-dialog button').click();await click('art-start');await shot(1);assert.equal(await page.locator('#art-target-0').textContent(),'· · ·');
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Osatu/);
 // An incorrect placement must not unlock the map.
 await click('art-token-east');await click('art-target-0');
 for(const [i,id] of [[1,'west'],[2,'tannenberg'],[3,'masurian']]){await click('art-token-'+id);await click('art-target-'+i)}
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Berrikusi/);
 await click('art-token-west');await click('art-target-0');await click('art-token-east');await click('art-target-1');
 await click('art-next');await click('art-next');await shot(2);
 // The original reference pictures follow the shuffled event IDs.
 assert.equal(await page.locator('.art-event').first().getAttribute('id'),'art-event-loss');
 await page.locator('#art-event-loss').dragTo(page.locator('#art-event-ru'));
 await page.locator('#art-event-de').focus();await page.keyboard.press('ArrowDown');
 for(const id of ['fr','ru','de','loss']){await click('art-event-'+id);await click('art-effect-'+id)}
 await click('art-next');await click('art-next');await shot(3);
 await click('art-report-0');await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Berrikusi/);
 await click('art-report-1');assert.match(await page.locator('#art-filled-letter').textContent(),/ofentsiba/);assert.equal(await page.locator('.art-ink').count(),4);
 await click('art-next');await shot(4);await click('art-continue');await shot(5);
 assert.equal(await page.locator('#reference-play,#reference-open').count(),0);
 assert.equal(await page.locator('#stage').isVisible(),false);
 assert.equal(await page.locator('#reference-canvas').getAttribute('width'),'3344');
 assert.match(await page.locator('#reference-canvas').getAttribute('data-source'),/06-hd\.png$/);
 await page.reload();await expectPage(5);
 assert.deepEqual(errors,[]);
 console.log('WW1 2.2: illustrated exercise, validation, shared state and reload OK');
}finally{await browser.close()}
))};
 await mkdir('test-output',{recursive:true});
 const shot=async n=>{await expectPage(n);await page.screenshot({path:'test-output/ww1-m2-e2-art-'+n+'.png'})};
 await shot(0);await click('art-start');await shot(1);
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Osatu/);
 // An incorrect placement must not unlock the map.
 await click('art-token-east');await click('art-target-0');
 for(const [i,id] of [[1,'west'],[2,'tannenberg'],[3,'masurian']]){await click('art-token-'+id);await click('art-target-'+i)}
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Berrikusi/);
 await click('art-token-west');await click('art-target-0');await click('art-token-east');await click('art-target-1');
 await click('art-next');await click('art-next');await shot(2);
 // The original reference pictures follow the shuffled event IDs.
 assert.equal(await page.locator('.art-event').first().getAttribute('id'),'art-event-loss');
 await page.locator('#art-event-loss').dragTo(page.locator('#art-event-ru'));
 await page.locator('#art-event-de').focus();await page.keyboard.press('ArrowDown');
 for(const id of ['fr','ru','de','loss']){await click('art-event-'+id);await click('art-effect-'+id)}
 await click('art-next');await click('art-next');await shot(3);
 await click('art-report-0');await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Berrikusi/);
 await click('art-report-1');assert.match(await page.locator('#art-filled-letter').textContent(),/ofentsiba/);
 await click('art-next');await shot(4);await click('art-continue');await shot(5);
 assert.equal(await page.locator('#reference-play,#reference-open').count(),0);
 assert.equal(await page.locator('#stage').isVisible(),false);
 assert.equal(await page.locator('#reference-canvas').getAttribute('width'),'3344');
 assert.match(await page.locator('#reference-canvas').getAttribute('data-source'),/06-hd\.png$/);
 await page.reload();await expectPage(5);
 assert.deepEqual(errors,[]);
 console.log('WW1 2.2: illustrated exercise, validation, shared state and reload OK');
}finally{await browser.close()}
