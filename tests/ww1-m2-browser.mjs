import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pages, solution } from '../js/ww1-m2-pages.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--no-sandbox'] });
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:8765/';
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
page.setDefaultTimeout(4500);
const errors = [];
page.on('pageerror', (err) => {
  errors.push(err.message);
  console.error(err.message);
});
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const shot = async (n) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '.jpg' });
};
try {
  await page.route(base + 'smoke.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  );
  await page.goto(base + 'smoke.html');
  await page.evaluate(async () => {
    const { showWorldScreen } = await import('./js/world-selector.mjs');
    window.calls = [];
    window.confirmedExercises = [];
    window.sealRequests = 0;
    window.gradeFailures=0;
    window.observations=[];
    showWorldScreen('war', {
      warDraftScope: 'test:team',
      warFormativeStore:()=>({record:async e=>{if(!observations.some(x=>x.id===e.id))observations.push(e);return 'accepted'}}),
      warGradeStore: () => ({
        load: async () => [...confirmedExercises],
        submit: async (exercise, data) => {
          if(exercise===3&&gradeFailures++===0)throw Error('fixture: temporary submission failure');
          calls.push({exercise,data});
          if(!confirmedExercises.includes(exercise)) {
            if(exercise!==confirmedExercises.length+1) return 'locked';
            confirmedExercises.push(exercise);
          }
          return 'completed';
        },
        seal: async () => {
          sealRequests++;
          if(sealRequests===1) throw Error('offline');
          return confirmedExercises.length===6?'2026-01-01':null;
        }
      }),
    });
  });
  const open = () => page.click('.world-m2');
  await open();
  const f = (i) => page.frameLocator('.ww1-m2-frame[src*="'+['fronterako-bidean','bi-fronte-gerra-bakarra','lubakien-infernua'][i]+'"]');
  const key = (id) => f(0).locator('[data-key="' + id + '"]');
  const go1 = () => f(0).locator('#next').press('Enter');
  const focused=async loc=>{assert.ok(await loc.evaluate(e=>e===e.ownerDocument.activeElement),'Expected focus: '+await loc.getAttribute('data-key'))};
  for (const [j, ids] of [
    ['bel', 'fra', 'rus'],
    ['bel-res', 'delay', 'marne', 'stop'],
    ['taxi', 'troops', 'map', 'report'],
    ['40', 'belg', 'mar', 'tax'],
  ].entries()) {
    await key('verify').press('Enter');
    await focused(key('verify'));
    assert.equal(await f(0).locator('#next').isVisible(), false);
    if (j === 2) {
      // Reproduce the race deterministically: focus a different card BEFORE
      // the native, queued close event is dispatched. Never wait away a stolen focus.
      const focusRace=await f(0).locator('#doc').evaluate(async dialog=>{
        const results=[];
        for(let i=0;i<24;i++){
          const trigger=document.querySelector('[data-key="z'+['map','taxi','report','troops'][i%4]+'"]');
          const card=document.querySelector('[data-key="s'+['taxi','troops','map','report'][i%4]+'"]');
          trigger.focus();trigger.click();
          if(!dialog.open)throw Error('Document did not open');
          const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
          if(i%2===0)document.querySelector('#close-doc').click();
          else dialog.dispatchEvent(new Event('cancel',{cancelable:true}));
          const restored=!dialog.open&&document.activeElement===trigger;
          // A quick Tab or pointer focus immediately after closing.
          card.focus();
          await closed;
          results.push({restored,notStolen:document.activeElement===card});
        }
        return results;
      });
      assert.equal(focusRace.length,24);
      assert.ok(focusRace.every(r=>r.restored&&r.notStolen),JSON.stringify(focusRace));
      console.log('MARNE_FOCUS_RACE_OK 24 dismissals, immediate focus and delayed close event');
      for(const id of ['map','taxi','report','troops']){
        const z=key('z'+id),card=key('s'+id);
        const box=await z.boundingBox();
        assert.ok(box.width>=23.9&&box.height>=23.9,'Magnifier target '+id);
        const selectedBefore=await card.getAttribute('aria-pressed');
        await z.click();await f(0).locator('#doc[open]').waitFor();
        await f(0).locator('#close-doc').press('Escape');
        await focused(z);
        assert.equal(await card.getAttribute('aria-pressed'),selectedBefore,'Magnifier changed selection');
      }
      await key('ztaxi').press('Enter');
      await f(0).locator('#close-doc').press('Escape');
      await focused(key('ztaxi'));
    }
    if(j===0){
      for(const [i,id] of ['fra','bel','rus'].entries()){
        await key('s'+id).press('Space');await key('pin'+i).press('Enter');
      }
      await key('verify').click();
      assert.match(await f(0).locator('#status').innerText(),/Berrikusi/);
      await f(0).locator('#reset').click();
    }
    for (const [i, id] of ids.entries()) {
      await key('s' + id).press('Space');
      await focused(key('s'+id));
      await key((j === 0 ? 'pin' : 't') + i).press('Enter');
      await focused(key('t'+i));
    }
    await key('verify').click();
    if (j === 1) {
      for (const [i, id] of ['A', 'B', 'C'].entries()) {
        assert.match(await key('review-'+i+'-0').getAttribute('aria-label'),/Ondorioa/);
        await key('review-' + i + '-0').selectOption(String(i));
        await focused(key('review-'+i+'-0'));
        await key('review-' + i + '-1').selectOption(id);
      }
      await key('verify').click();
      assert.equal(await f(0).locator('.review-copy').count(), 6);
      assert.ok(
        await f(0)
          .locator('.review-field')
          .evaluateAll((fields) =>
            fields.every(
              (field) =>
                field.lastElementChild.textContent ===
                  field.firstElementChild.selectedOptions[0].textContent &&
                field.scrollWidth <= field.clientWidth + 1,
            ),
          ),
      );
    }
    if (j === 3) {
      await key('ticket').click();
      await f(0).locator('#doc .rail-ticket').waitFor();
      await f(0).locator('#close-doc').click();
    }
    await go1();
  }
  console.log('2.1 OK');
  const click = (id) =>
    f(1)
      .locator('#art-' + id)
      .click();
  await f(1).locator('.wire .examine').click();
  await f(1).locator('dialog.dispatch-view button').click();
  await click('start');
  for(const [i,id] of ['east','west','tannenberg','masurian'].entries()){
    await click('token-'+id);await click('target-'+i);
  }
  await click('next');assert.match(await f(1).locator('#reference-status').innerText(),/Berrikusi/);
  await f(1).locator('#reference-reset').click();
  for (const [i, id] of ['west', 'east', 'tannenberg', 'masurian'].entries()) {
    await click('token-' + id);
    await click('target-' + i);
  }
  await f(1).locator('.art-used').nth(3).waitFor();
  assert.ok(
    await f(1)
      .locator('.art-token-copy')
      .evaluateAll((labels) =>
        labels.every(
          (label) =>
            getComputedStyle(label).color === 'rgb(255, 243, 206)' &&
            label.scrollHeight <= label.clientHeight + 1,
        ),
      ),
  );
  await click('next');
  await click('next');
  await click('down-loss');
  await click('down-loss');
  await click('down-loss');
  await click('down-de');
  for (const id of ['fr', 'ru', 'de', 'loss']) {
    await click('event-' + id);
    await click('effect-' + id);
  }
  await click('next');
  await click('next');
  await click('report-1');
  await click('next');
  await click('continue');
  for (const item of ['.rail-ticket', '.wire']) {
    await f(1)
      .locator(item + ' .examine')
      .click();
    await f(1).locator('dialog.dispatch-view button').click();
  }
  await click('next');
  console.log('2.2 OK');
  const el = (q) => f(2).locator(q),
    next = () => el('#next').click();
  for (const [j, p] of pages.entries()) {
    await el('.row').first().waitFor();
    assert.equal(await el('h1').textContent(), p.title);
    await next();
    assert.match(await el('#feedback').innerText(), /Osatu/);
    await el('#sources').press('Enter');
    await el('dialog button').press('Escape');
    assert.ok(await el('#sources').evaluate(e=>e===e.ownerDocument.activeElement));
    const pick = async (i, v) => {
      if (p.rows[i].length === 2) {
        await el('.bank button').nth(v).press('Space');
        await (p.pins ? el('#pin' + i) : el('.slot').nth(i)).press('Enter');
      } else {const choice=el('.row').nth(i).locator('button').nth(v);await choice.press('Space');assert.ok(await choice.evaluate(e=>e===e.ownerDocument.activeElement));}
    };
    if (j === 0 || j === 3 || j === 6 || j === 9) {
      await el('#book').click();
      assert.equal(await el('dialog article').count(), 2 + j / 3);
      await el('dialog button').click();
    }
    if (j === 2) {
      for (const dispatch of await el('.dispatch-slip').all()) {
        await dispatch.click();
        await el('dialog button').click();
      }
    }
    if (j === 7) {
      for (const clip of await el('#photo button').all()) {
        await clip.click();
        await el('dialog button').click();
      }
    }
    if (j === 5) await el('textarea').fill('Nire ohar pribatua');
    for (const [i, v] of solution(p).entries()) {
      const marker = el('.letter-open,.object-label').nth(i);
      if (await marker.count()) {
        await marker.click();
        await el('.object-choices input').nth(v).click();
      } else await pick(i, v);
    }
    if ([5, 8, 11].includes(j)) {
      await el('.written-line').first().click();
      await pick(0, solution(p)[0]);
    }
    if (j === 1) {
      await pick(0, 0);
      await next();
      assert.match(await el('#feedback').innerText(), /Berrikusi/);
      await el('#exit').click();
      await open();
      await el('.row').first().waitFor();
      assert.equal(await el('h1').textContent(), p.title);
      await pick(0, 1);
    }
    await next();
    if(j===2){await el('#feedback').filter({hasText:/Ezin izan da ariketa baieztatu/}).waitFor();await next();}
    await el('#feedback').filter({hasText:/gaindituta/}).waitFor();
    assert.match(await el('#feedback').innerText(), /gaindituta/);
    await shot(j);
    await page.setViewportSize({ width: 390, height: 844 });
    await shot('phone' + j);
    assert.ok(await el('body').evaluate((b) => b.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 1366, height: 768 });
    await next();
    if (j % 3 === 2) console.log('2.' + (3 + Math.floor(j / 3)) + ' OK');
  }
  await shot('end');
  await el('.sealed-envelope').click();
  await el('dialog button').click();
  await el('.desk-diary').click();
  await el('dialog button').click();
  await el('#book').click();
  assert.equal(await el('dialog article').count(), 6);
  await el('dialog button').click();
  await next();
  await el('#next:text("Saiatu berriro")').waitFor();
  await next();
  await el('#feedback:text("2. zigilua baieztatuta")').waitFor();
  const sql = readFileSync(
    new URL('../supabase/ww1_mission2_grading_proposal.sql', import.meta.url),
    'utf8',
  );
  const expected = JSON.parse(sql.split("v_expected constant jsonb := '")[1].split("'::jsonb")[0]);
  assert.deepEqual(await page.evaluate(() => calls), expected.map((data,i)=>({exercise:i+1,data})));
  assert.equal(await page.evaluate(()=>sealRequests),2);
  await page.waitForFunction(()=>observations.filter(e=>e.kind==='passed').length===20);
  const obs=await page.evaluate(()=>observations);
  assert.equal(new Set(obs.filter(e=>e.kind==='passed').map(e=>e.exercise+':'+e.phase)).size,20);
  assert.equal(obs.filter(e=>e.kind==='incorrect').length,3);
  assert.equal(obs.filter(e=>e.kind==='technical').length,1);
  assert.equal(obs.filter(e=>e.exercise===3&&e.phase===3&&e.kind==='passed').length,1,'technical retry is not a new local check');
  assert.ok(obs.every(e=>Object.keys(e).sort().join(',')==='exercise,id,kind,phase'));
  assert.ok(!JSON.stringify(obs).includes('Nire ohar pribatua'));
  console.log('FORMATIVE_BROWSER_OK 20 passed blocks, 3 incorrect, 1 technical, no duplicate on retry; incomplete checks excluded');
  await next();
  await page.locator('.ww1-m2-frame').first().waitFor({ state: 'detached' });
  // A teacher preview should leave even an existing student session untouched.
  const before = await page.evaluate(() => JSON.stringify(sessionStorage));
  await page.evaluate(async () => {
    const { showWorldScreen } = await import('./js/world-selector.mjs');
    showWorldScreen('war', { warPreview: true,warFormativeStore:()=>{throw Error('Teacher must not create formative store')} });
  });
  await open();
  await key('sbel').click();
  await key('t0').click();
  await f(0).locator('#exit').click();
  await page.locator('.ww1-m2-frame').first().waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => JSON.stringify(sessionStorage)), before);
  await page.evaluate(() =>
    sessionStorage.setItem('inperialismoa:ww1:m2:book:v1:standalone', '{"done":12,"answers":[[9]]}'),
  );
  await page.goto(base + 'lubakien-infernua.html');
  assert.equal(await page.locator('h1').textContent(), pages[0].title);
  await page.locator('.bank button').nth(1).dragTo(page.locator('#pin1'));
  assert.equal(await page.locator('.slot').nth(1).textContent(), pages[0].bank[1]);
  // Bring both ends into view before the pointer goes down on narrow screens.
  await page.locator('.slot').nth(2).scrollIntoViewIfNeeded();
  await page.locator('.bank button').nth(3).dragTo(page.locator('.slot').nth(2));
  assert.equal(await page.locator('#pin2 .tag').textContent(), pages[0].bank[3]);
  await page.locator('.bank button').nth(2).press('Enter');
  assert.ok(await page.locator('.bank button').nth(2).evaluate(e=>e===document.activeElement));
  await page.locator('#pin0').press('Space');
  assert.equal(await page.locator('.slot').first().textContent(), pages[0].bank[2]);
  await page.reload();
  assert.equal(await page.locator('.slot').first().textContent(), pages[0].bank[2]);
  console.log('Teacher preview, invalid draft, keyboard and reload OK');
  assert.deepEqual(errors, []);
  console.log('Resume, retry, private note, SQL payload and return OK');
} catch (err) {
  await shot('failed');
  throw err;
} finally {
  await browser.close();
}
