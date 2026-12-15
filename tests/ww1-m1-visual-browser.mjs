import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const [width,height]=(process.env.WW1_AUDIT_SIZE||'1366x768').split('x').map(Number);
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:8765/';
const shots=process.env.SHOTS||'test-output/ww1-m1-audit';
await mkdir(shots,{recursive:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const views=[
 ['01-research','ww1-album-ui.mjs','openWarAlbum'],
 ['02-diplomacy','ww1-diplomacy-preview.mjs','showDiplomacyPreview'],
 ['03-alliances','ww1-alliance-preview.mjs','showAlliancePreview'],
 ['04-treaties','ww1-alliance-chronology-preview.mjs','showAllianceChronologyPreview'],
 ['05-morocco','ww1-crisis-preview.mjs','showCrisisPreview'],
 ['06-bosnia','ww1-bosnia-preview.mjs','showBosniaPreview'],
 ['07-balkans','ww1-balkan-preview.mjs','showBalkanPreview'],
 ['08-reflection','ww1-reflection.mjs','showReflection'],
 ['09-sarajevo','ww1-sarajevo-preview.mjs','showSarajevo'],
 ['10-telegrams','sarajevoko-telegrama-kronologia.html'],
 ['11-mobilization','mobilizazio-agindua.html']
];
try{
 for(const [name,path,fn] of views){
  console.log(name);
  if(fn){
   await page.goto(base+'azken-hausnarketa.html');
   await page.evaluate(async({path,fn})=>{
    const host=document.getElementById('world-screen');host.replaceChildren();
    const mod=await import('./js/'+path);
    if(fn==='openWarAlbum'){mod[fn](host,{preview:true});return}
    const root=document.createElement('section');root.className='ww1-album wa-static wa-research';host.append(root);
    mod[fn](root,{preview:true,onBack:()=>{},onExit:()=>{}});
   },{path,fn});
   await page.locator('.ww1-album .wa-static-stage').waitFor();
   await page.waitForFunction(()=>{const s=document.querySelector('.ww1-album .wr-status');return s&&s.textContent.trim()&&!/kargatzen/i.test(s.textContent)&&! /ezin izan|errorea/i.test(s.textContent)},null,{timeout:30000});
  }else{
   await page.goto(base+path);
   await page.locator('.stage[data-ready=true]').waitFor({timeout:30000});
  }
  await page.evaluate(()=>document.fonts.ready);
  const toolbar=page.locator(fn?'.ww1-album > .wr-toolbar':'body > .toolbar');
  assert.ok(await toolbar.evaluate(el=>el.getBoundingClientRect().width<=innerWidth+1),name+' toolbar overflow');
  if(width<height){
   const small=await toolbar.locator('button:visible').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().height<43).map(n=>n.textContent));
   assert.deepEqual(small,[],name+' touch targets');
  }
  await page.screenshot({path:shots+'/'+name+'.jpg'});
  if(name==='01-research'){
   const labels=page.locator('.wa-research-overlay .wr-source.wr-chain .wr-option-label');
   assert.equal(await labels.count(),3,'all consequence cards use native paper labels');
   const papers=await labels.evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundImage));
   assert.equal(new Set(papers).size,1,'same paper before any choice');
   await page.locator('[data-source="mendekua"]').click();
   await page.locator('[data-kind="chain"][data-target="0"]').click();
   await page.screenshot({path:shots+'/'+name+'-label.jpg'});
   await page.locator('[data-reset]').click();
  }
  if(name==='09-sarajevo'){
   await page.locator('[data-sarajevo-question="victims"]').click();
   await page.locator('.sj-menu').waitFor();
   await page.screenshot({path:shots+'/'+name+'-menu.jpg'});
   const clipped=await page.locator('.sj-menu button').evaluateAll(nodes=>nodes.some(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1));
   assert.equal(clipped,false,'Sarajevo menu text clipped');
   await page.keyboard.press('Escape');
  }
  if(name==='09-sarajevo'){
   await page.locator('[data-sj-document="wire"]').click();
   await page.locator('.wa-document-reader[open] canvas').waitFor();
   await page.screenshot({path:shots+'/'+name+'-telegram.jpg'});
   await page.keyboard.press('Escape');
   await page.locator('.wa-document-reader').waitFor({state:'detached'});
   await page.locator('[data-sj-document="news"]').click();
   await page.locator('.wa-document-reader[open]').waitFor();
   await page.keyboard.press('Escape');
   await page.locator('.wa-document-reader').waitFor({state:'detached'});
  }
  if(fn&&await page.locator('[data-m1-reader]').count()){
   await page.locator('[data-m1-reader]').click();
   await page.locator('.wa-document-reader[open]').waitFor();
   await page.screenshot({path:shots+'/'+name+'-reader.jpg'});
   if(name==='01-research'||name==='02-diplomacy'){
    const tabs=page.locator('.wa-dossier-tab');assert.ok(await tabs.count()>1);
    await tabs.nth(1).click();assert.equal(await tabs.nth(1).getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.wa-dossier-sheet:visible').count(),1);
    await page.locator('.wa-dossier-controls button').nth(1).click();assert.ok(await page.locator('.wa-dossier-stack.wa-zoomed').count());
    await page.locator('.wa-dossier-controls button').nth(1).click();
   }
   await page.keyboard.press('Escape');
   await page.locator('.wa-document-reader').waitFor({state:'detached'});
  }
 }
 assert.deepEqual(errors,[]);
 console.log('11 principal views checked');
}finally{await browser.close()}
