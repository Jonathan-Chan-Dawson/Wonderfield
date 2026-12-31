// Run against a loopback Vite preview with the same Playwright setup as beacon.mjs.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173';
await mkdir('.vite', {recursive:true});
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 858 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(16000);
    await page.route('**/*', route => {
      const req = route.request();
      if (req.method() === 'POST') errors.push('Unexpected POST');
      if (new URL(req.url()).origin === origin && req.method() === 'GET') return route.continue();
      return route.abort();
    });
    const button = name => page.getByRole('button', {name, exact: true});
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0]);
    const snap = name => page.screenshot({ path: '.vite/v5-' + name + '-' + width + '.png' });
    try {
      await page.goto(origin + '/#/beacon', { timeout: 60000 });
      await button('Choose a spot').click();
      await button('Place here').click();
      await page.locator('.seed-example').click();
      await snap('seed');
      const start = await saved();
      const sprout = page.locator('[data-reward="sprout"]');
      assert.equal(await sprout.count(), 0);
      await button('Preview lesson').click();
      await button('Keep here').click();
      await page.waitForFunction(n => JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0].modules.length > n, start.modules.length);
      await sprout.waitFor({state:'attached'});
      await page.reload();
      await button('Field Kit').waitFor();
      await sprout.waitFor({state:'attached'});
      assert.equal(await sprout.count(), 1);
      assert.equal(await button('Wonderseed').innerText(), 'Wonderseed');
      await page.evaluate(async () => { await document.fonts.ready; });
      await snap('map');
      const after = await saved();
      assert.equal(after.modules.at(-1).discoveryOrigin, 'authored');
      assert.deepEqual(after.modules.slice(0, start.modules.length), start.modules);
      await button('Field Kit').click();
      await page.locator('summary').filter({hasText:'Missions'}).first().click();
      assert.equal(await page.getByRole('progressbar',{name:'Plant a Wonderseed'}).getAttribute('value'), '1');
      await button('Enter Zero’s Eclipse').click();
      await page.locator('.wf-eclipse-paths button').first().click();
      await button('Leave trial').click();
      assert.deepEqual((await saved()).chart, after.chart);
      assert.deepEqual(errors, []);
      console.log(width, 'prepared seed, reload and reversible Eclipse passed');
    } catch (error) {
      await snap('failure').catch(() => {});
      console.log(errors, (await page.locator('body').innerText()).slice(-500));
      throw error;
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
