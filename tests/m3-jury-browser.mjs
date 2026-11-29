import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {CASES,ERROR_GLOBAL,fieldId} from '../js/m3-jury.mjs';
import {juryGrade} from '../scripts/m3-jury-grade.mjs';

const origin=process.env.ROOM6_ORIGIN || 'http://127.0.0.1:8766';
const target='/berlingo-areto-sekretua.html';
const full=origin+target+'?preview=1&station=jury';
const output=process.env.ROOM6_OUTPUT || 'test-output';
const privateFile=process.env.ROOM6_KEY_FILE;
const fixture=Object.fromEntries(CASES.flatMap((item,i)=>[
  [fieldId(item,'verdict'),i%2?'gezurra':'egia'],
  [fieldId(item,'argument'),item.arguments[i%item.arguments.length][0]],
  [fieldId(item,'evidence'),item.evidence.slice(0,item.count)],
]));
const key=privateFile ? JSON.parse(await readFile(privateFile,'utf8')) : fixture;
const grade=juryGrade(key);
const authMock=role=>`window.supabase={createClient:()=>({
  auth:{
    getUser:async()=>({data:{user:${role ? '{id:"room6-qa"}' : 'null'}},error:null}),
    getSession:async()=>({data:{session:{access_token:"room6-preview-fixture"}}}),
  },
  from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:${JSON.stringify(role)}},error:null})})})})
})};`;

const browser=await chromium.launch({headless:true,executablePath:process.env.ROOM6_CHROMIUM,args:['--no-sandbox']});
await mkdir(output,{recursive:true});

async function pageFor(role,viewport,x={}) {
  const page=await browser.newPage({viewport,...x});
  await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:authMock(role)}));
  return page;
}
const action=(root,name)=>root.locator('[data-jury="'+name+'"]');
const option=(root,kind,id)=>root.locator('[data-kind="'+kind+'"][data-id="'+id+'"]');
const screenshot=async(page,name)=>{
  await page.evaluate(()=>Promise.all([...document.images].filter(el=>el.getBoundingClientRect().width).map(el=>el.decode().catch(()=>{}))));
  await page.screenshot({path:output+'/'+name+'.png'});
};
const intro=async root=>{
  await action(root,'enter').click();
  await action(root,'instructions').click();
  await root.getByRole('button',{name:'Ulertuta, jarraitu'}).click();
};

try {
  for (const [role,url] of [['student',full],[null,full],['teacher',origin+target+'?station=jury']]) {
    const gate=await pageFor(role,{width:1024,height:768});
    await gate.goto(url);
    await gate.waitForURL('**/index.html');
    assert.equal(await gate.locator('[data-jury-scene]').count(),0);
    await gate.close();
  }
  const home=await pageFor('teacher',{width:1024,height:768});
  await home.goto(origin+target+'?preview=1');
  await home.locator('#m3-room-header [data-m3-room="6"]').waitFor();
  assert.equal(await home.locator('#m3-room-header [data-m3-room="6"]').isDisabled(),true);
  await home.close();

  const desktop={width:1440,height:900};
  const page=await pageFor('teacher',desktop);
  const errors=[], failed=[];
  let checks=0;
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',res=>{if (res.status()>=400 && res.url().includes('m3-jury')) failed.push(res.url());});
  await page.route('**/__room6_preview/verify',async route=>{
    checks++;
    assert.equal(route.request().method(),'POST');
    assert.equal(route.request().headers().authorization,'Bearer room6-preview-fixture');
    const data=route.request().postDataJSON();
    assert.deepEqual(Object.keys(data).sort(),['draft','revision']);
    const response=grade(data.draft)?
      {status:'approved',receipt:{scope:'preview',rooms:[1,2,3,4,5,6],completedAt:'2026-11-28T15:00:00.000Z'}}:
      {status:'rejected'};
    await route.fulfill({json:response});
  });
  await page.goto(full);
  const root=page.locator('.jury-scene');
  const modal=page.locator('.jury-modal');
  await action(root,'enter').waitFor();
  await screenshot(page,'01-entrada');
  await action(root,'enter').click();
  await screenshot(page,'02-narrativa');
  await action(root,'instructions').click();
  await screenshot(page,'03-instrucciones');
  await root.getByRole('button',{name:'Ulertuta, jarraitu'}).click();
  assert.equal(await root.locator('.jury-folder:enabled').count(),6);
  await screenshot(page,'04-archivo');

  const folder=i=>root.locator('.jury-folder[data-index="'+i+'"]');
  await folder(5).click();
  assert.equal(await root.locator('h2').textContent(),CASES[5].title);
  await action(root,'notes').click();
  for (const n of [18,19,20,21,22]) {
    await modal.locator('[data-page="'+n+'"]').click();
    assert.match(await modal.locator('.jury-reader img').getAttribute('src'),new RegExp('/'+n+'\\.webp$'));
  }
  await modal.locator('[data-jury="larger"]').click();
  assert.match(await modal.locator('.jury-reader img').getAttribute('style'),/125%/);
  await modal.locator('summary').click();
  assert.equal(await modal.locator('details[open]').count(),1);
  await screenshot(page,'11-visor-apuntes');
  await page.keyboard.press('Escape');
  assert.equal(await modal.isVisible(),false);
  await page.waitForFunction(()=>document.activeElement?.dataset.jury==='notes');
  const candidate=CASES[5].evidence[0];
  await root.locator('[data-jury="proof"][data-id="'+candidate+'"]').click();
  await modal.locator('[data-jury="close"]').click();
  assert.equal(await option(root,'evidence',candidate).getAttribute('aria-pressed'),'false');

  await action(root,'review').click();
  assert.equal(await action(root,'verify').isDisabled(),true);
  await action(root,'archive').click();

  for (const [index,item] of CASES.entries()) {
    await folder(index).click();
    assert.equal(await root.locator('h2').textContent(),item.title);
    assert.equal(await root.locator('.jury-proof').count(),item.evidence.length);
    assert.equal(await root.locator('.jury-arguments button').count(),3);
    if (index===0) {
      await option(root,'evidence',item.evidence[0]).click();
      assert.equal(await root.locator('progress').getAttribute('value'),'0');
      await root.locator('.jury-threads path').waitFor({state:'attached'});
      assert.equal(await root.locator('.jury-threads path').count(),1);
      await action(root,'undo').click();
      assert.equal(await root.locator('.jury-threads path').count(),0);
      for (const id of item.evidence.slice(0,item.count)) await option(root,'evidence',id).click();
      await root.locator('.jury-threads path').first().waitFor({state:'attached'});
      assert.equal(await root.locator('.jury-threads path').count(),item.count);
      await screenshot(page,'05-expediente-01');
      for (const id of item.evidence.slice(0,item.count)) await option(root,'evidence',id).click();
    } else await screenshot(page,String(index+5).padStart(2,"0")+"-expediente-"+String(index+1).padStart(2,"0"));
    await option(root,'verdict',key[fieldId(item,'verdict')]).click();
    for (const id of [...key[fieldId(item,'evidence')]].reverse()) await option(root,'evidence',id).click();
    assert.equal(await root.locator('[data-kind="evidence"]:disabled').count(),item.evidence.length-item.count);
    const argument=key[fieldId(item,'argument')];
    await option(root,'argument',index===5?item.arguments.find(([id])=>id!==argument)[0]:argument).click();
    await action(root,'archive').click();
    assert.match(await folder(index).textContent(),/3\/3 beteta/);
  }
  await action(root,'restart').click();
  await modal.getByRole('button',{name:'Utzi'}).click();
  assert.equal(await root.locator('progress').getAttribute('value'),'18');
  await action(root,'review').click();
  await screenshot(page,'12-revision');
  await action(root,'verify').click();
  await root.locator(".jury-message").filter({hasText:ERROR_GLOBAL}).waitFor();
  assert.equal(await root.locator('progress').getAttribute('value'),'18');
  assert.equal(await root.locator('.jury-review-list .jury-message').count(),0);
  await screenshot(page,'13-error-global');
  await root.locator('.jury-review-list [data-index="5"]').click();
  const last=CASES[5];
  assert.equal(await option(root,'verdict',key[fieldId(last,'verdict')]).getAttribute('aria-pressed'),'true');
  await option(root,'argument',key[fieldId(last,'argument')]).click();
  await action(root,'review').click();
  await action(root,'verify').click();
  await root.locator('[data-jury="final"]').waitFor();
  assert.equal(await root.locator('.jury-folder-seal').count(),6);
  await page.waitForTimeout(520);
  await screenshot(page,'14-ceremonia');
  await root.locator('.jury-award h2').waitFor();
  assert.match(await root.locator('.jury-award').textContent(),/6 \/ 6/);
  assert.equal(await root.locator('.mp-earned').count(),0);
  assert.equal(await root.locator('.jury-final-passport').getByText('Irakaslearen baimenaren zain',{exact:false}).count(),1);
  await screenshot(page,'15-final-pasaporte');
  assert.equal(checks,2);
  assert.deepEqual(errors,[]);
  assert.deepEqual(failed,[]);
  await page.close();

  for (const viewport of [{width:1024,height:768},{width:390,height:844}]) {
    const compact=await pageFor('teacher',viewport,{reducedMotion:'reduce'});
    await compact.goto(full);
    const content=compact.locator('.jury-scene');
    await intro(content);
    await screenshot(compact,viewport.width+'-archivo');
    await content.locator('.jury-folder[data-index="1"]').click();
    await option(content,'evidence',CASES[1].evidence[0]).click();
    const box=await content.evaluate(el=>({
      width:el.clientWidth, scroll:el.scrollWidth,
      clipped:[...el.querySelectorAll('button')].filter(btn=>btn.getBoundingClientRect().height<43).length,
    }));
    assert.equal(box.scroll,box.width,JSON.stringify(box));
    assert.equal(box.clipped,0,JSON.stringify(box));
    await screenshot(compact,viewport.width+'-caso');
    if (viewport.width===390) {
      await screenshot(compact,'390-caso-01-plegado');
      await content.locator('.jury-argument').scrollIntoViewIfNeeded();
      await screenshot(compact,'390-caso-02-argumento');
    }
    await action(content,'archive').click();
    await action(content,'restart').click();
    await compact.locator('.jury-modal [data-jury="confirm-reset"]').click();
    assert.equal(await content.locator('progress').getAttribute('value'),'0');
    await action(content,'undo').click();
    assert.equal(await content.locator('.jury-folder[data-index="1"]').isVisible(),true);
    await compact.close();
  }
  console.log('Room 6 Chromium: permissions, six files, source reader, global reject/accept, ceremony and responsive views passed');
} finally {
  await browser.close();
}
