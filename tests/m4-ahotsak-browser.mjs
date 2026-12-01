import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {CASES,CARDS,COLUMNS} from '../js/m4-ahotsak.mjs';
const browser=await chromium.launch({channel:process.env.SMOKE_USE_CHROME==='1'?'chrome':undefined,headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8765/isilarazi-gabeko-ahotsak.html?preview=1';
async function open(role,url=base,viewport={width:1440,height:1000}){
 const context=await browser.newContext({viewport,deviceScaleFactor:2});
 await context.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:'window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:"ahotsak-test"}},error:null}),onAuthStateChange:()=>{}},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:'+JSON.stringify(role)+'},error:null})})})})})};'}));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);return {context,page,errors}
}
async function shot(p,n){await p.locator('#room').waitFor();await p.evaluate(async()=>{await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})));await document.fonts.ready});await p.screenshot({path:'test-output/m4-ahotsak-'+n+'.png',fullPage:true});}
async function command(p,id){await p.locator('#screen [data-command="'+id+'"]').click()}
async function machine(p,phase){
 assert.equal(await p.locator('.wheel').count(),5);
 await command(p,'check-wheel');assert.match(await p.locator('#feedback').innerText(),/Bost gurpilak/);
 for(let i=0;i<5;i++)for(let n=0;n<=CASES[phase].answer[i];n++)await p.locator('[data-wheel="'+i+'"][data-delta="1"]').click();
 await command(p,'check-wheel');assert.equal(await p.locator('.wheel.verified').count(),5);
}
async function fillMural(p){
 assert.equal(await p.locator('.mural-slot').count(),8);assert.equal(await p.locator('.cartela').count(),8);
 assert.equal(await p.locator('.mural-modern .mural-column-heading').count(),3);
 assert.equal(await p.locator('.mural-progress-track').getAttribute('aria-valuenow'),'0');
 assert.equal(await p.locator('.slot-plus').count(),8);
 assert.equal(await p.locator('.mural-illustration').count(),3);
 const imperial=p.locator('.mural-column.common .mural-illustration');
 assert.match(await imperial.getAttribute('src'),/m4-ahotsak-estampa-imperialista\.avif$/);
 await imperial.evaluate(img=>img.decode());
 assert.equal(await imperial.evaluate(img=>img.naturalWidth),900);
 assert.equal(await imperial.evaluate(img=>img.naturalHeight),300);
 assert.match(await p.locator('.cartela').first().evaluate(el=>getComputedStyle(el,'::before').clipPath),/^polygon\(/);
 await p.locator('.mural-illustration').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));if(imgs.some(img=>!img.naturalWidth))throw Error('Missing mural illustration')});
 assert.equal(await p.locator('.cartela .artifact-icon').count(),8);
 assert.equal(await p.locator('.mural-hero-art').count(),2);
 assert.deepEqual(await p.locator('.mural-hero-art').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src').split('/').pop())),['m4-ahotsak-china-ref.avif','m4-ahotsak-america-ref.avif']);
 await p.locator('.mural-hero-art, .cartela .artifact-image').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));if(imgs.some(img=>!img.naturalWidth))throw Error('Missing transparent card artwork')});
 assert.equal(await p.locator('.cartela .artifact-image').count(),8);
 assert.equal(await p.locator('.cartela .artifact-image').first().evaluate(img=>img.naturalWidth),640);
 assert.equal(await p.locator('.cartela .artifact-icon').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 await command(p,'check-mural');assert.match(await p.locator('#feedback').innerText(),/zortzi kartelak/);
 const first=CARDS.find(a=>a.column===COLUMNS[0].id);
 await p.locator('[data-bank="'+first.id+'"]').dragTo(p.locator('[data-column="0"][data-slot="0"]'));
 assert.equal(await p.locator('.mural-progress-track').getAttribute('aria-valuenow'),'1');
 for(let c=0;c<3;c++){const cards=CARDS.filter(a=>a.column===COLUMNS[c].id);for(let i=0;i<cards.length;i++){if(c===0&&i===0)continue;await p.locator('[data-bank="'+cards[i].id+'"]').click();await p.locator('[data-column="'+c+'"][data-slot="'+i+'"]').click()}}
 assert.equal(await p.locator('.mural-progress-track').getAttribute('aria-valuenow'),'8');
 await command(p,'check-mural');assert.equal(await p.locator('.mural-slot.verified').count(),8);assert.equal(await p.locator('.slot-tick').count(),8);assert.equal(await p.locator('.mural-slot.verified .artifact-icon').count(),8);assert.equal(await p.locator('.mural-slot.verified .artifact-image').count(),8);assert.equal(await p.locator('.mural-tray').isVisible(),false)
}
try{
 await mkdir('test-output',{recursive:true});
 const denied=await open('student');await denied.page.locator('#gate').filter({hasText:'Ezin izan da ariketa ireki'}).waitFor();assert.equal(await denied.page.locator('#room').isVisible(),false);await denied.context.close();
 const main=await open('teacher');const p=main.page;await p.locator('#room').waitFor();assert.equal(await p.locator('.m4-mission-plaque').count(),6);
 await shot(p,'01-sarrera');await command(p,'instructions');await shot(p,'02-erronka');await command(p,'gallery');await shot(p,'03-agertokiak');
 await p.locator('[data-context="0"]').click();await p.locator('.context-layout img.art').waitFor();await shot(p,'04-boxerrak');assert.equal(await p.locator('.context-layout img.art').evaluate(im=>im.naturalWidth),203);
 await command(p,'machine');await shot(p,'05-makina1');assert.match(await p.locator('.machine-body').evaluate(el=>getComputedStyle(el,'::before').backgroundImage),/m4-ahotsak-machine-ref\.avif/);await machine(p,0);await shot(p,'06-zuzena1');await command(p,'next');
 await shot(p,'07-littlehorn');assert.equal(await p.locator('.context-layout img.art').evaluate(im=>im.naturalWidth),195);
 await command(p,'machine');await shot(p,'08-makina2');await machine(p,1);await shot(p,'09-zuzena2');await command(p,'next');await shot(p,'10-murala');await fillMural(p);assert.equal(await p.locator('.mural-confirmation .action').isVisible(),true);await shot(p,'11-murala-osatuta');await command(p,'finish');await shot(p,'12-amaiera');
 assert.match(await p.locator('.award-banner').innerText(),/ARIKETA GAINDITUTA/);assert.match(await p.locator('.award-paper .count').innerText(),/1 \/ 6/);
 assert.equal(await p.locator('.m4-mission-plaque.is-complete').count(),1);
 await command(p,'team-progress');await p.locator('.m3-class-dialog[open]').waitFor();await shot(p,'13-taldeak');await p.locator('.m3-class-dialog .m1-class-close').click();
 assert.deepEqual(main.errors,[]);await main.context.close();
 const direct=await open('teacher',base+'&phase=3',{width:1280,height:800});await direct.page.locator('.mural').waitFor();await fillMural(direct.page);assert.equal(await direct.page.locator('.m4-mission-plaque.is-complete').count(),0);assert.match(await direct.page.locator('#feedback').innerText(),/aurreko bi faseak/);assert.deepEqual(direct.errors,[]);await direct.context.close();
 const mobile=await open('teacher',base+'&phase=3',{width:390,height:844});await mobile.page.locator('.mural').waitFor();assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);await shot(mobile.page,'14-mobile');await mobile.context.close();
 console.log('Exercise VI: all screens, five-wheel checks, eight-card mural, teacher gate, shared progress, direct preview, and mobile checked.');
}finally{await browser.close()}
