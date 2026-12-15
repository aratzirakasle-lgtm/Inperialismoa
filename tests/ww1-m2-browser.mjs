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
    showWorldScreen('war', {
      warDraftScope: 'test:team',
      completeWarMission2: async (data) => {
        calls.push(data);
        if (calls.length === 1) throw Error('offline');
        return '2026-01-01';
      },
    });
  });
  const open = () => page.click('.world-m2');
  await open();
  const f = (i) => page.frameLocator('.ww1-m2-frame').nth(i);
  const key = (id) => f(0).locator('[data-key="' + id + '"]');
  const go1 = () => f(0).locator('#next').click();
  for (const [j, ids] of [
    ['bel', 'fra', 'rus'],
    ['bel-res', 'delay', 'marne', 'stop'],
    ['taxi', 'troops', 'map', 'report'],
    ['40', 'belg', 'mar', 'tax'],
  ].entries()) {
    await key('verify').click();
    assert.equal(await f(0).locator('#next').isVisible(), false);
    if (j === 2) {
      await key('ztaxi').click();
      await f(0).locator('#close-doc').click();
    }
    for (const [i, id] of ids.entries()) {
      await key('s' + id).click();
      await key((j === 0 ? 'pin' : 't') + i).click();
    }
    await key('verify').click();
    if (j === 1) {
      for (const [i, id] of ['A', 'B', 'C'].entries()) {
        await key('review-' + i + '-0').selectOption(String(i));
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
    await el('#sources').click();
    await el('dialog button').click();
    const pick = async (i, v) => {
      if (p.rows[i].length === 2) {
        await el('.bank button').nth(v).click();
        await (p.pins ? el('#pin' + i) : el('.slot').nth(i)).click();
      } else await el('.row').nth(i).locator('button').nth(v).click();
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
      await page.evaluate(() => sessionStorage.clear());
      await open();
      await el('.row').first().waitFor();
      assert.equal(await el('h1').textContent(), p.title);
      await pick(0, 1);
    }
    await next();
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
  assert.equal(await el('.final-count').textContent(), '6/6 oroitzapen');
  assert.match(await el('#feedback').textContent(), /baieztatu gabe/);
  await el('.sealed-envelope').click();
  assert.match(await el('.final-letter-date').textContent(), /1917ko urtarrila/);
  assert.equal(await el('.final-signature').textContent(), 'Jean Moreau');
  await shot('end-letter');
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
    new URL('../supabase/ww1_mission2_validated_completion.sql', import.meta.url),
    'utf8',
  );
  const expected = JSON.parse(sql.split("distinct from '")[1].split("'::jsonb")[0]);
  assert.deepEqual(await page.evaluate(() => calls), [expected, expected]);
  await next();
  await page.locator('.ww1-m2-frame').first().waitFor({ state: 'detached' });
  // A teacher preview should leave even an existing student session untouched.
  const before = await page.evaluate(() => JSON.stringify(sessionStorage));
  const durable = await page.evaluate(() => JSON.stringify(localStorage));
  assert.ok(!durable.includes('Nire ohar pribatua'));
  assert.ok(durable.includes('inperialismoa:ww1:m2:e1:v2:test:team'));
  assert.ok(durable.includes('inperialismoa:ww1:m2:e2:v1:test:team'));
  assert.ok(durable.includes('inperialismoa:ww1:m2:book:v1:test:team'));
  await page.evaluate(async () => {
    const { showWorldScreen } = await import('./js/world-selector.mjs');
    showWorldScreen('war', { warPreview: true });
  });
  await open();
  await key('sbel').click();
  await key('t0').click();
  await f(0).locator('#exit').click();
  await page.locator('.ww1-m2-frame').first().waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => JSON.stringify(sessionStorage)), before);
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), durable);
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
