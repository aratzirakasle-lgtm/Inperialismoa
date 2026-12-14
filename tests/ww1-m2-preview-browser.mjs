import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--no-sandbox'] });
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:8765/';
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
page.setDefaultTimeout(10000);
const errors = [], report = [];
let size = 'desktop';
page.on('pageerror', (err) => {
  errors.push(err.message);
  console.error(err.message);
});
const frame = page.frameLocator('iframe'),
  menu = page.locator('select').nth(1);
const wait = async (n) => {
  await page.locator('output', { hasText: new RegExp('^' + n + ' / 26$') }).waitFor();
  if (n <= 6) {
    await frame.locator('[data-ready="true"]').waitFor();
    await frame
      .locator(
        [
          '[data-key="sbel"]',
          '[data-key="sdelay"]',
          '.review-select',
          '.evidence',
          '.wordbank',
          '.reflection',
        ][n - 1],
      )
      .first()
      .waitFor();
  } else if (n <= 12) await frame.locator('#reference-canvas[data-page="' + (n - 7) + '"]').waitFor();
  else await frame.locator('body[data-page="' + Math.min(n - 13, 12) + '"] h1').waitFor();
  if (n === 26) await frame.locator('dialog[open] article').nth(3).waitFor();
  assert.equal(await frame.locator('audio, video').count(), 0);
  assert.equal(await frame.locator('body').evaluate((body) => body.ownerDocument.getAnimations().length), 0);
  assert.ok(
    await frame.locator('body').evaluate((body) => body.scrollWidth <= innerWidth + 1),
    'Page width ' + n,
  );
  if (n <= 12) {
    const clipped = await frame
      .locator('.layer button,.review-copy,.art-printed,.art-control,.reference-controls button')
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (node) =>
              node.clientWidth &&
              (node.scrollWidth > node.clientWidth + 3 || node.scrollHeight > node.clientHeight + 3),
          )
          .map((node) => node.id || node.textContent),
      );
    assert.deepEqual(clipped, [], 'Clipped labels on page ' + n);
  }
  // All visible images must finish decoding, including the notebook's reference material.
  await frame.locator('body').evaluate(async body => {
    const visible = [...body.querySelectorAll('img')].filter(el=>el.getClientRects().length);
    await Promise.all(visible.map(el=>el.decode()));
  });
  const result = await frame.locator('body').evaluate(body => {
    const w=body.ownerDocument.defaultView;
    const visible=el=>el.getClientRects().length&&w.getComputedStyle(el).visibility!=='hidden'&&el.clientWidth>0;
    const clipped=[...body.querySelectorAll('.brief h2,.brief p,.review-copy,.art-printed-ink,.row button,.bank button,.slot,.written-line,.letter-open,.object-label,.reference-controls button')].filter(visible)
      .filter(el=>el.scrollWidth>el.clientWidth+3||el.scrollHeight>el.clientHeight+3)
      .map(el=>({label:el.textContent.trim().slice(0,100),w:el.clientWidth,sw:el.scrollWidth,h:el.clientHeight,sh:el.scrollHeight}));
    const broken=[...body.querySelectorAll('img')].filter(visible).filter(el=>!el.complete||!el.naturalWidth).map(el=>el.getAttribute('src'));
    return {width:w.innerWidth,bodyWidth:body.scrollWidth,clipped,broken};
  });
  // Computed colours: confirm the new rules actually win the cascade.
  const checks=await frame.locator('body').evaluate(body=>{
    const visible=e=>e.getClientRects().length&&e.clientWidth>0;
    const groups=[
      ['#stage .review-copy','rgb(23, 54, 74)'],
      ['#reference-view .artwork-controls button.art-map-target','rgb(48, 34, 21)'],
      ['#reference-view .artwork-controls .art-control:not(.art-selected):not(.art-used) .art-printed','rgb(56, 35, 21)'],
      ['#spread #answers .row button:not([aria-pressed="true"]):not(.filled),#spread #answers .bank button:not([aria-pressed="true"])','rgb(56, 35, 21)'],
    ];
    return groups.flatMap(([selector,expected])=>[...body.querySelectorAll(selector)].filter(visible).map(e=>({label:e.textContent.trim().slice(0,100),expected,actual:getComputedStyle(e).color})));
  });
  assert.deepEqual(checks.filter(c=>c.actual!==c.expected),[],'Contrast cascade page '+n+' '+size);
  const targets=await frame.locator('body').evaluate(body=>{
    const candidates=[...body.querySelectorAll('button:not(:disabled),input[type="button"]:not(:disabled),select:not(:disabled)')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0);
    const small=candidates.flatMap(e=>{const r=e.getBoundingClientRect();return r.width<23.9||r.height<23.9?[{id:e.id||e.dataset.key||e.className,text:(e.getAttribute('aria-label')||e.textContent||e.value||'').trim().slice(0,80),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10}]:[]});
    // WCAG 2.5.8 spacing diagnostic: use the actual bounding rectangles,
    // a 12 CSS px radius at each undersized target centre, and exclude
    // controls behind an open modal. This is not a full conformance test.
    const modal=body.querySelector('dialog[open]');
    const rects=candidates.filter(e=>!modal||modal.contains(e)).map(e=>{const r=e.getBoundingClientRect();return {el:e,x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,small:r.width<23.9||r.height<23.9}});
    const name=e=>e.id||e.dataset.key||e.getAttribute('aria-label')||e.textContent.trim().slice(0,60)||e.value;
    const spacing=rects.filter(a=>a.small).map(a=>{
      const conflicts=rects.filter(b=>a!==b&&(
        b.small?Math.hypot(a.cx-b.cx,a.cy-b.cy)<24-.1:
        Math.hypot(Math.max(b.x-a.cx,0,a.cx-b.x-b.w),Math.max(b.y-a.cy,0,a.cy-b.y-b.h))<12-.1
      )).map(b=>name(b.el));
      return {target:name(a.el),conflicts};
    });
    return {count:candidates.length,small,spacing};
  });
  if(size!=='desktop')assert.deepEqual(targets.small,[],'Undersized targets on page '+n+' '+size);
  if(n===4&&size==='desktop')assert.deepEqual(targets.small.filter(x=>['zmap','ztaxi','zreport','ztroops'].includes(x.id)),[],'Desktop document magnifier target too small');
  report.push({screen:n,size,...result,contrastChecks:checks.length,targets});
  assert.deepEqual(result.broken,[],'Broken images on page '+n+' '+size);
  // Keep the new diagnostics in the report rather than concealing an existing
  // visual defect by altering design in the testing phase.
  assert.deepEqual(result.clipped,[],'Text clip page '+n+' '+size);
  console.log('SCREEN_OK',size,n,await menu.inputValue());
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+size+'-'+String(n).padStart(2,'0')+'.png'});
  if(n===8||n===9){
    await frame.locator('#art-help').click();
    const dialog=frame.locator('#help-dialog');
    assert.ok(await dialog.isVisible(),'Existing help reachable');
    assert.match(await dialog.innerText(),/Masuriako lakuak/);
    assert.match(await dialog.innerText(),/Abuztuaren 25ean/);
    assert.match(await dialog.innerText(),/ez dira buruz ikasi behar/);
    await dialog.locator('button').click();
  }
  if(n>=13&&n<=24){
    await frame.locator('#sources').click();
    const dialog=frame.locator('dialog[open]');
    assert.ok(await dialog.isVisible(),'Reference source accessible');
    await dialog.locator('img').evaluateAll(async images=>{await Promise.all(images.map(x=>x.decode()))});
    assert.match(await dialog.innerText(),/PDF/);
    if(n===18)assert.match(await dialog.innerText(),/Ez dakit zer dugun zain hemendik aurrera/);
    if(n===20||n===21)assert.match(await dialog.innerText(),/IWM Q 3990/);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+size+'-source-'+n+'.png'});
    await dialog.locator('button').first().click();
  }
};
try {
  await page.goto(base + 'aurrebista.html');
  for (let n = 1; n <= 26; n++) {
    if (n > 1) await page.click('[aria-label="Hurrengo pantaila"]');
    await wait(n);

  }
  const album = frame.locator('.album');
  await frame.locator('.leaves input').last().click();
  await frame.locator('.leaves input[aria-pressed="true"]').last().waitFor();
  await page.waitForFunction(
    () => document.querySelector('iframe').contentDocument.querySelector('.album').scrollLeft > 0,
  );
  assert.ok(await album.evaluate((el) => el.scrollLeft > 0));
  await page.reload();
  await wait(26);
  await page.click('[aria-label="Aurreko pantaila"]');
  await wait(25);
  await page.setViewportSize({ width: 390, height: 844 });
  size = 'mobile';
  for (let n = 1; n <= 26; n++) {
    if (n === 1) await page.locator('select').first().selectOption('0');
    else await page.click('[aria-label="Hurrengo pantaila"]');
    await wait(n);
  }
  // A 1366×768 desktop at 200% page zoom has about 683×384 CSS px.
  // This is a reduced-layout-viewport proxy, not a browser zoom certification.
  await page.setViewportSize({width:683,height:384});
  size='zoom-proxy';
  for(let n=1;n<=26;n++){
    if(n===1)await page.locator('select').first().selectOption('0');
    else await page.click('[aria-label="Hurrengo pantaila"]');
    await wait(n);
  }
  await page.setViewportSize({width:390,height:844});size='mobile';
  for (const g of [1, 4, 0, 3, 5, 2]) {
    await page.locator('select').first().selectOption(String(g));
    await wait([1, 7, 13, 16, 19, 22][g]);
  }
  await menu.selectOption('14');
  await wait(15);
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  assert.deepEqual(errors, []);
  assert.equal(new Set(report.map(x=>x.size+':'+x.screen)).size,78);
  const unique=[...new Map(report.map(r=>[r.size+':'+r.screen,r])).values()];
  console.log('PHASE6_SPACING '+JSON.stringify(unique.filter(r=>r.targets.spacing.length).map(r=>({screen:r.screen,size:r.size,spacing:r.targets.spacing}))));
  console.log('PHASE5_VISUAL_REPORT '+JSON.stringify(report));
  console.log('Free preview OK · 26 desktop + 26 mobile + 26 zoom-proxy screens');
} finally {
  if(process.env.SHOTS){const {writeFile}=await import('node:fs/promises');await writeFile(process.env.SHOTS+'/phase5-visual-report.json',JSON.stringify(report,null,2))}
  await browser.close();
}
