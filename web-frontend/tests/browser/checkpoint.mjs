// One isolated trip including a failed first attempt. No provider traffic.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
import fixture from '../tides.json' with { type: 'json' };

const origin = (process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173'),
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const question = 'Why does the Moon return later each day?',
  first = 'What is a lunar day?',
  intro = 'A lunar day here measures time between consecutive Moon crossings of the local meridian.';
try {
  for (const width of [390, 1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 860 },
      reducedMotion: 'reduce',
      hasTouch: width < 600,
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(15000);
    const posts = [],
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.routeWebSocket(origin.replace(/^http/, 'ws') + '/**', () => {});
    await page.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        headers = {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST,GET',
          'Access-Control-Expose-Headers': 'X-Wonderfield-Source',
          'X-Wonderfield-Source': 'provider',
        };
      if (req.method() === 'OPTIONS') return route.fulfill({ headers, status: 200 });
      if (url.pathname === '/health')
        return route.fulfill({ headers, json: { mode: 'provider', provider: 'xkiro' } });
      if (url.pathname === '/openapi.json')
        return route.fulfill({
          headers,
          json: {
            components: {
              schemas: {
                Request: { properties: { activity: {}, context: {} } },
                Guide: { properties: { length: {} } },
              },
            },
          },
        });
      if (req.method() === 'POST' && url.pathname === '/api/v1/worlds/generate') {
        const body = req.postDataJSON();
        if (posts.length === 0) {
          posts.push(null);
          return route.fulfill({ headers, status: 503, json: { detail: 'Unavailable' } });
        }
        posts.push(body);
        if (body.focus) return route.fulfill({ headers, json: fixture });
        const config = {
          ...fixture.modules[0].config,
          introduction: posts.length === 2 ? intro : 'The Moon moves eastward while Earth turns.',
        };
        return route.fulfill({
          headers,
          json: { ...fixture, plan: undefined, modules: [{ ...fixture.modules[0], config }] },
        });
      }
      if (req.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/'))
        return route.continue();
      if (!url.hostname.startsWith('fonts.')) errors.push(url.pathname);
      return route.abort();
    });
    const button = (name) => page.getByRole('button', { name, exact: true }).first(),
      click = async (name) => button(name).click();
    const snap = async (name) => {
      if (process.env.WONDERFIELD_CAPTURE_DIR)
        await page.screenshot({
          path: process.env.WONDERFIELD_CAPTURE_DIR + '/v4-' + name + '-' + width + '.png',
        });
    };
    try {
      await page.goto(origin + '/#/beacon');
      await click('Choose a spot');
      await click('Cancel');
      await button('Journal').press('Enter');
      await page.getByText('Keep a Wonder Beacon lesson to find it here.').waitFor();
      await page.getByRole('searchbox').fill('nothing');
      await page.getByText('No matching discoveries.').waitFor();
      await page.keyboard.press('Escape');
      const journal = page.getByRole('dialog', { name: 'Journal' });
      if (await journal.isVisible()) await page.keyboard.press('Escape');
      await journal.waitFor({ state: 'hidden' });
      const beacon = button('Wonder Beacon');
      await beacon.press('Enter');
      await button('Ask a question').waitFor();
      await page.keyboard.press('Escape');
      assert.ok(await beacon.evaluate(el => document.activeElement === el));
      await beacon.press('Enter');
      await button('Ask a question').press('Enter');
      const field = page.getByLabel('Follow-up question');
      await field.fill('   ');
      assert.ok(await button('Ask AI').isDisabled());
      assert.equal(posts.length, 0);
      await field.fill(first);
      await button('Ask AI').press('Enter');
      await page.getByRole('alert').first().waitFor();
      assert.equal(await field.inputValue(), first);
      await field.and(page.locator(':focus')).waitFor();
      await snap('retry');
      await button('Ask AI').press('Enter');
      await page.getByText(intro, { exact: true }).waitFor();
      await button('Ask a follow-up').press('Enter');
      await field.and(page.locator(':focus')).waitFor();
      const expected = first + '\nPrevious answer: ' + intro;
      assert.equal(await page.getByLabel('Selected context', { exact: true }).inputValue(), expected);
      await field.fill(question);
      await snap('followup');
      await click('Ask AI');
      await page.getByText('The Moon moves eastward while Earth turns.', { exact: true }).waitFor();
      assert.equal(posts[2].context, expected);
      await click('Place on map');
      await click('Place here');
      await page.getByText('Discover here', { exact: true }).waitFor();
      assert.equal(await page.getByRole('textbox').first().inputValue(), question);
      await click('Preview lesson');
      await page.getByText('Try the activity', { exact: true }).click();
      await page.getByText(fixture.modules[0].config.sections[0].example, { exact: true }).first().waitFor();
      await click('Keep here');
      await button('Keep here').waitFor({ state: 'hidden' });
      await click('Journal');
      await page.getByRole('region', { name: 'Discovery Journal' }).waitFor();
      await page.reload();
      await page
        .getByRole('article')
        .filter({ hasText: question })
        .getByRole('link', { name: /Reopen/ })
        .click();
      const result = page.getByRole('dialog').filter({ hasText: question });
      await result
        .getByRole('paragraph')
        .filter({ hasText: fixture.modules[0].config.sections[0].body })
        .waitFor();
      await snap('reopen');
      assert.equal(posts.length, 4);
      assert.equal(posts[3].prompt, question);
      assert.ok(!posts[3].context);
      assert.deepEqual(errors, []);
      console.log(width, 'PASS', posts.length, 'simulated requests, context and saved question');
    } catch (err) {
      console.log((await page.locator('body').innerText()).slice(-840), posts.length, errors);
      throw err;
    }
    await page.close();
  }
} finally {
  await browser.close();
}
