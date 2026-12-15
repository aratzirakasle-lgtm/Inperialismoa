import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--no-sandbox'] });
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:8765/';
const auditSize = process.env.WW1_AUDIT_SIZE?.split('x').map(Number);
const page = await browser.newPage({ viewport: auditSize ? { width: auditSize[0], height: auditSize[1] } : { width: 1366, height: 768 } });
page.setDefaultTimeout(10000);
const errors = [];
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
  if (n === 25) {
    assert.equal(await frame.locator('.final-count').textContent(), '6/6 oroitzapen');
    assert.match(await frame.locator('#feedback').textContent(), /zigilu ofizialik gabe/);
  }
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
  console.log(n, await menu.inputValue());
};
try {
  await page.goto(base + 'aurrebista.html');
  for (let n = 1; n <= 26; n++) {
    if (n > 1) await page.click('[aria-label="Hurrengo pantaila"]');
    try {
      await wait(n);
      if ([1, 8, 13, 16].includes(n)) {
        const rendered = await frame.locator('body').evaluate((body) => {
          const doc = body.ownerDocument;
          const target = doc.querySelector('.card .symbol, .art-token, #spread .bank button:not([data-assigned])');
          if (!target) return null;
          const style = target.matches('.symbol') ? getComputedStyle(target) : getComputedStyle(target, '::before');
          return style.backgroundImage;
        });
        assert.ok(rendered?.includes('ww1-m2-engravings.svg#'), 'Engraving loaded on view ' + n + ': ' + rendered);
      }
    } catch (error) {
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/failed-' + String(n).padStart(2, '0') + '.jpg' });
      throw error;
    }
    if (process.env.SHOTS && (auditSize || [1, 3, 7, 9, 13, 26].includes(n)))
      await page.screenshot({ path: process.env.SHOTS + '/nav-' + String(n).padStart(2, '0') + '.jpg' });
  }
  const album = frame.locator('.album');
  await frame.locator('.leaves input').last().click();
  await frame.locator('.leaves input[aria-pressed="true"]').last().waitFor();
  await page.waitForFunction(
    () => document.querySelector('iframe').contentDocument.querySelector('.album').scrollLeft > 0,
  );
  assert.ok(await album.evaluate((el) => el.scrollLeft > 0));
  assert.equal(await frame.locator('.album .diary-leaf').count(), 6);
  await frame.locator('.leaves input').nth(3).click();
  const letter = frame.locator('.diary-letter');
  await letter.locator('summary').click();
  assert.ok(await letter.evaluate((el) => el.open));
  assert.match(await letter.locator('p').textContent(), /Ama maitea/);
  await letter.locator('summary').click();
  assert.equal(await letter.evaluate((el) => el.open), false);
  await frame.locator('.leaves input').last().click();
  const inspection = frame.locator('.diary-leaf--atlas .diary-inspection');
  await inspection.locator('summary').click();
  assert.ok(await inspection.evaluate((el) => el.open));
  await inspection.locator('summary').click();
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/diary-atlas.jpg'});
  await page.reload();
  await wait(26);
  await page.click('[aria-label="Aurreko pantaila"]');
  await wait(25);
  await page.setViewportSize({ width: 390, height: 844 });
  for (let n = 1; n <= 12; n++) {
    if (n === 1) await page.locator('select').first().selectOption('0');
    else await page.click('[aria-label="Hurrengo pantaila"]');
    await wait(n);
  }
  for (const g of [1, 4, 0, 3, 5, 2]) {
    await page.locator('select').first().selectOption(String(g));
    await wait([1, 7, 13, 16, 19, 22][g]);
  }
  await menu.selectOption('14');
  await wait(15);
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  assert.deepEqual(errors, []);
  console.log('Free preview OK');
} finally {
  await browser.close();
}
