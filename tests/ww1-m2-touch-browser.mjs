import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {pages,solution} from '../js/ww1-m2-pages.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
page.setDefaultTimeout(10000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const tap=async selector=>page.locator(selector).tap();
const check=async(selector,min=24)=>{const r=await page.locator(selector).boundingBox();assert.ok(r&&r.width>=min-.1&&r.height>=min-.1,selector+' '+JSON.stringify(r))};
try{
 await page.goto(base+'fronterako-bidean.html');await page.locator('[data-ready="true"]').waitFor();
 assert.equal(await page.evaluate(()=>navigator.maxTouchPoints>0),true);
 const key=id=>'[data-key="'+id+'"]';
 for(const [i,id] of ['bel','fra','rus'].entries()){await check(key('s'+id));await tap(key('s'+id));await check(key('pin'+i));await tap(key('pin'+i));}
 await tap(key('verify'));await page.locator('#next').waitFor();
 console.log('TOUCH_OK 2.1 map selection and verification');
 await page.goto(base+'bi-fronte-gerra-bakarra.html');await page.locator('#art-start').waitFor();await tap('#art-start');
 for(const [i,id] of ['west','east','tannenberg','masurian'].entries()){await check('#art-token-'+id);await tap('#art-token-'+id);await check('#art-target-'+i);await tap('#art-target-'+i);}
 await tap('#art-next');await tap('#art-next');await page.locator('#art-event-loss').waitFor();
 for(const id of ['loss','loss','loss','de']){await check('#art-down-'+id);await tap('#art-down-'+id);}
 for(const id of ['fr','ru','de','loss']){await tap('#art-event-'+id);await tap('#art-effect-'+id);}
 await tap('#art-next');await tap('#art-next');await page.locator('#art-report-1').waitFor();await tap('#art-report-1');await tap('#art-next');await page.locator('#art-continue').waitFor();
 console.log('TOUCH_OK 2.2 map, order, links and report');
 await page.goto(base+'lubakien-infernua.html');await page.locator('.row').first().waitFor();
 for(const [j,p] of pages.entries()){
   assert.equal(await page.locator('h1').textContent(),p.title);
   for(const [i,v] of solution(p).entries()){
     if(p.rows[i].length===2){await page.locator('.bank button').nth(v).tap();await (p.pins?page.locator('#pin'+i):page.locator('.row').nth(i).locator('.slot')).tap();}
     else await page.locator('.row').nth(i).locator('button').nth(v).tap();
   }
   await check('#next',44);await tap('#next');await page.locator('#feedback').filter({hasText:/gaindituta/}).waitFor();await tap('#next');
   console.log('TOUCH_OK notebook page '+(j+1));
 }
 assert.deepEqual(errors,[]);
 console.log('TOUCH_COMPLETE no dragging');
}finally{await browser.close()}
