import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const BASE=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const browser=await chromium.launch({headless:true,channel:process.env.SMOKE_USE_CHROME==='1'?'chrome':undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1672,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{window.plateDraws=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(this.canvas.id==='reference-canvas')window.plateDraws++;return draw.apply(this,args)}});
 await page.goto(new URL('bi-fronte-gerra-bakarra.html',BASE).href);
 const click=id=>page.locator('#'+id).click();
 const key=async(id,k='Enter')=>{await page.locator('#'+id).press(k)};
 const focused=async id=>page.waitForFunction(id=>document.activeElement?.id===id,id);
 const expectPage=async n=>{await page.waitForFunction(n=>document.querySelector('#reference-canvas').dataset.page===String(n),n);assert.equal(await page.locator('#reference-count').textContent(),(n+1)+' / 6');assert.equal(await page.locator('.artwork-header-title strong').textContent(),'2. Bi fronte, gerra bakarra');assert.ok(await page.locator('.artwork-header-band').isVisible());assert.match(await page.locator('.artwork-header-band').evaluate(e=>getComputedStyle(e).backgroundImage),/ww1-m2-e1-01\.png/);assert.ok((await page.locator('#reference-canvas').getAttribute('data-source')).endsWith('0'+(n+1)+'-hd.png'))};
 await mkdir('test-output',{recursive:true});
 const shot=async n=>{
  await expectPage(n);
  // Reproduce the original 3x pipeline independently and compare every RGBA pixel.
  const comparison=await page.evaluate(async p=>{
   const live=document.querySelector('#reference-canvas'),source=new Image();
   source.src=live.dataset.source;await source.decode();
   const iw=source.naturalWidth,ih=source.naturalHeight,S=3,sw=iw*S,sh=ih*S;
   const tmp=document.createElement('canvas');tmp.width=sw;tmp.height=sh;
   const c=tmp.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source,0,0,sw,sh);
   const data=c.getImageData(0,0,sw,sh),pixels=data.data,original=new Uint8ClampedArray(pixels),stride=sw*4,delta=8;
   for(let y=2;y<sh-2;y++)for(let x=2;x<sw-2;x++){const k=y*stride+x*4;for(let ch=0;ch<3;ch++){const i=k+ch,v=original[i],blur=(original[i-delta]+original[i+delta]+original[i-2*stride]+original[i+2*stride])/4,d=v-blur;if(Math.abs(d)>2)pixels[i]=v+Math.max(-18,Math.min(18,d*.34));}}
   c.putImageData(data,0,0);
   const expected=document.createElement('canvas'),top=[57,57,56,56,55,55][p],hh=iw*.1168,fh=ih-top+hh;expected.width=3344;expected.height=Math.round(3344*fh/iw);
   const e=expected.getContext('2d');e.setTransform(expected.width/iw,0,0,expected.height/fh,0,0);e.imageSmoothingEnabled=true;e.imageSmoothingQuality='high';e.fillStyle='#74241d';e.fillRect(0,0,iw,hh);e.drawImage(tmp,0,top*S,iw*S,(ih-top)*S,0,hh,iw,ih-top);
   const a=new Uint32Array(live.getContext('2d').getImageData(0,0,live.width,live.height).data.buffer),b=new Uint32Array(e.getImageData(0,0,expected.width,expected.height).data.buffer);
   let different=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])different++;
   const cropOK=p!==2||[...document.querySelectorAll('.art-event')].every(el=>el.style.backgroundImage.includes(tmp.toDataURL('image/png')));
   tmp.width=tmp.height=expected.width=expected.height=0;
   return {pixels:a.length,different,cropOK};
  },n);
  assert.equal(comparison.different,0,'Changed artwork pixels on plate '+n);assert.equal(comparison.cropOK,true,'Changed event-card artwork');console.log('PIXELS_IDENTICAL',n,comparison.pixels);
  await page.screenshot({path:'test-output/ww1-m2-e2-art-'+n+'.png'});
 };
 await shot(0);assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/ww1-m2-e2-0[2-6]-hd\.png$/.test(r.name)).length),0,'Future plates requested at entry');assert.equal(await page.locator('.artwork-shared-header .m2-progress span.active').textContent(),'2');assert.equal(await page.locator('.artwork-shared-header .m2-progress span').count(),6);assert.match(await page.locator('.artwork-shared-header').evaluate(e=>getComputedStyle(e).backgroundImage),/ww1-m2-e1-01\.png/);assert.equal(await page.locator('#reference-canvas').getAttribute('data-enhancement'),'3x-unsharp');await click('art-help');assert.equal(await page.locator('#help-dialog').isVisible(),true);await page.locator('#help-dialog button').click();await click('art-start');await shot(1);assert.equal(await page.locator('#art-target-0').textContent(),'· · ·');assert.equal(await page.locator('.art-token-copy').count(),4);
 const mapDraws=await page.evaluate(()=>window.plateDraws);
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Osatu/);
 // An incorrect placement must not unlock the map.
 await key('art-token-east','Space');await focused('art-token-east');assert.match(await page.locator('#reference-status').innerText(),/Ekialdeko frontea/);await key('art-target-0');await focused('art-target-0');assert.match(await page.locator('#art-target-0').getAttribute('aria-label'),/Frantzia eta Alemaniaren arteko eremua/);
 for(const [i,id] of [[1,'west'],[2,'tannenberg'],[3,'masurian']]){await click('art-token-'+id);await click('art-target-'+i)}
 await click('art-next');assert.match(await page.locator('#reference-status').textContent(),/Berrikusi/);
 await click('art-token-west');await click('art-target-0');await click('art-token-east');await click('art-target-1');
 await click('art-next');await page.locator('#art-next[aria-label="Hurrengoa"]').waitFor();assert.equal(await page.evaluate(()=>window.plateDraws),mapDraws,'Map redrawn after selection');
 await click('art-next');await shot(2);
 // The original reference pictures follow the shuffled event IDs.
 assert.equal(await page.locator('.art-event').first().getAttribute('id'),'art-event-loss');assert.equal(await page.locator('.art-event-copy').count(),4);assert.equal(await page.locator('.art-effect-copy').count(),4);
 await page.locator('#art-event-loss').dragTo(page.locator('#art-event-ru'));
 await page.locator('#art-event-de').focus();await page.keyboard.press('ArrowDown');await focused('art-event-de');
 for(const id of ['fr','ru','de','loss']){await key('art-event-'+id);await focused('art-event-'+id);await key('art-effect-'+id);await focused('art-effect-'+id);assert.match(await page.locator('#art-effect-'+id).getAttribute('aria-label'),/gertaerari lotuta/)}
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
