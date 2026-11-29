import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { CASES } from '../js/m3-jury.mjs';

const url=(process.env.JURY_ORIGIN || 'http://127.0.0.1:8765')+'/historiaren-epaimahaia.html?preview=1';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const output='test-output';
const mock=role=>`window.supabase={createClient:()=>({
  auth:{getUser:async()=>({data:{user:${role ? '{id:"jury-test"}' : 'null'}},error:null}),onAuthStateChange:()=>({})},
  from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:${JSON.stringify(role)}},error:null})})})})
})};`;
try {
  await mkdir(output,{recursive:true});
  for(const role of ['student',null]){
    const page=await browser.newPage();
    await page.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:mock(role)}));
    await page.goto(url);
    await page.locator('#jury-gate a').waitFor();
    assert.equal(await page.locator('#station').isVisible(),false);
    await page.close();
  }
  for(const [name,width,height] of [['desktop',1440,900],['tablet',1024,768],['mobile',390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:mock('teacher')}));
    await page.goto(url);
    const root=page.locator('.jury-scene');
    const click=(action,extra='')=>root.locator('[data-jury="'+action+'"]'+extra).click();
    const shot=async(label)=>{
      await root.waitFor();
      await root.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));});
      const bounds=await root.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
      if(bounds.scroll>bounds.width+2){const offenders=await root.evaluate(el=>[...el.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>el.getBoundingClientRect().right+2).map(n=>({tag:n.tagName,cls:typeof n.className==='string'?n.className:'',right:n.getBoundingClientRect().right})).slice(0,12));assert.fail(JSON.stringify({label,...bounds,offenders}));}
      await page.screenshot({path:output+'/m3-jury-'+name+'-'+label+'.png',fullPage:true});
    };
    await shot('01-entrada');
    await click('enter'); await shot('02-narrativa');
    await click('instructions'); await shot('03-instrucciones');
    await click('archive'); await shot('04-archivo');
    assert.equal(await root.locator('.jury-folder').count(),6);
    const covers=await root.locator('.jury-folder-print').evaluateAll(imgs=>imgs.map(img=>({width:img.naturalWidth,height:img.naturalHeight,src:img.getAttribute('src')})));
    assert.equal(covers.length,6);
    assert.ok(covers.every(img=>img.width>=800&&img.height>=400),JSON.stringify(covers));
    assert.equal(await root.locator('.jury-folder-open').count(),6);
    assert.equal(await root.locator('.jury-folder-dots i').count(),18);
    const overflow=await root.locator('.jury-folder').evaluateAll(cards=>cards.flatMap(card=>{
      const outer=card.getBoundingClientRect();
      return [...card.querySelectorAll('.jury-folder-top,.jury-folder-photo,.jury-folder-face > b,.jury-folder-count,.jury-folder-open')].filter(el=>{
        const b=el.getBoundingClientRect();
        return b.left<outer.left-1||b.right>outer.right+1||b.top<outer.top-1||b.bottom>outer.bottom+1;
      }).map(el=>({text:el.textContent,card:card.dataset.index}));
    }));
    assert.deepEqual(overflow,[]);

    for(let i=0;i<CASES.length;i++){
      const item=CASES[i];
      await click('case','[data-index="'+i+'"]');
      await shot('05-expediente-'+(i+1));
      assert.equal(await root.locator('.jury-exhibit').count(),3);
      assert.equal(await root.locator('.jury-dossier').count(),1);
      assert.equal(await root.locator('[data-kind="evidence"]').count(),3);
      assert.equal(await root.locator('[data-kind="evidence"][aria-pressed="true"]').count(),0);
      assert.ok(await root.locator('.jury-exhibit-photo img,.jury-dossier-image img').evaluateAll(imgs=>imgs.every(img=>getComputedStyle(img).objectFit==='cover'&&img.naturalWidth>0)));
      assert.equal(await root.locator('.jury-threads,[data-linked]').count(),0);
      assert.equal(await root.locator('[data-jury="finish-case"]').isEnabled(),false);
      assert.match(await root.locator('.jury-dossier-status').innerText(),/0\/3/);
      const geometry=await root.locator('.jury-immersive-grid').evaluate(el=>[...el.children].map(x=>({left:x.getBoundingClientRect().left,right:x.getBoundingClientRect().right,width:x.getBoundingClientRect().width})));
      assert.equal(geometry.length,3);
      if(width>980)assert.ok(geometry[0].right<=geometry[1].left+1&&geometry[1].right<=geometry[2].left+1,JSON.stringify(geometry));
      await click('choose','[data-kind="verdict"][data-id="egia"]');
      await click('proof','[data-id="'+item.evidence[0]+'"]');
      const modal=page.locator('.jury-modal');
      await modal.waitFor();
      assert.equal(await root.locator('[data-linked]').count(),0);
      if(i===0){
        await modal.locator('[data-jury="larger"]').click();
        await page.screenshot({path:output+'/m3-jury-'+name+'-visor.png'});
      }
      await modal.locator('[data-jury="close"]').click();
      assert.match(await root.locator('.jury-dossier-status').innerText(),/1\/3/);
      assert.equal(await root.locator('[data-jury="finish-case"]').isEnabled(),false);
      await click('choose','[data-kind="argument"][data-id="'+item.arguments[0][0]+'"]');
      assert.equal(await root.locator('[data-jury="finish-case"]').isEnabled(),false);
      assert.match(await root.locator('.jury-dossier-status').innerText(),/2\/3/);
      await click('choose','[data-kind="evidence"][data-id="'+item.evidence[0]+'"]');
      assert.equal(await root.locator('[data-kind="evidence"][aria-pressed="true"]').count(),1);
      await click('choose','[data-kind="evidence"][data-id="'+item.evidence[1]+'"]');
      assert.equal(await root.locator('[data-kind="evidence"][aria-pressed="true"]').count(),1);
      assert.equal(await root.locator('[data-kind="evidence"][data-id="'+item.evidence[1]+'"]').getAttribute('aria-pressed'),'true');
      assert.match(await root.locator('.jury-dossier-status').innerText(),/3\/3/);
      await shot('06-respondido-'+(i+1));
      assert.equal(await root.locator('[data-jury="finish-case"]').isEnabled(),true);
      await click('archive');
      assert.match(await root.locator('.jury-folder-count').nth(i).innerText(),/3\/3/);
    }
    await click('review'); await shot('07-revision');
    assert.match(await root.locator('.jury-meter').innerText(),/18\/18/);
    await click('verify');
    await root.locator('.jury-message').waitFor();
    assert.match(await root.locator('.jury-message').innerText(),/ez dago erabilgarri/i);
    assert.equal(await root.locator('.jury-medal').count(),0);
    await shot('08-sin-validacion');
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally { await browser.close(); }
