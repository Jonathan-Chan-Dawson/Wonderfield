// Authored teaching interactions. --shared tests the same exercises in 01's V4 host.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-background-networking'],
});
const shared = process.argv.includes('--shared');
const origin = shared ? (process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173') : 'http://127.0.0.1:5176';

try {
  for (const width of [390, 1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 1366 ? 860 : 844 },
      hasTouch: width < 400,
      serviceWorkers: 'block',
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/'))
        return route.continue();
      if (request.resourceType() === 'stylesheet')
        return route.fulfill({ contentType: 'text/css', body: '' });
      errors.push(request.method() + ' ' + url.pathname);
      return route.abort();
    });
    await page.goto(origin + (shared ? '/#/beacon' : '/preview/education/?step=practice'));
    const practice = page.getByRole('region', { name: 'Practice with hints' });
    if (shared) await page.getByText('Try hints without AI', { exact: true }).click();
    await practice.waitFor();
    if (width === 320) await page.addStyleTag({ content: ':root {font-size: 200% !important}' });
    const saved = () => page.evaluate(() => localStorage.getItem('wonderfield.worlds.v1'));
    const before = await saved();
    const snap = async (step) => {
      if (process.argv.includes('--screenshots'))
        await page.screenshot({
          path: '.vite/practice-' + (shared ? 'shared-' : '') + width + '-' + step + '.png',
          fullPage: true,
        });
    };
    const button = (name) => practice.getByRole('button', { name, exact: true });
    const data = [
      ['Algebra', /x = 5/, 'Subtract 5', 'Divide by 3', /x = 2/],
      ['Poetry', /enjambment/, 'The object is still missing', 'A sentence ends there', /period closes/],
      ['Python', /\[2, 4, 6\]/, '[7, 5, 3, 1]', '[7, 5, 3]', /greater than 1/],
      [
        'Evidence',
        /One\. The papers/,
        'A translation of the first paper',
        'A spectator’s own video of the parade',
        /visible streets/,
      ],
    ];
    for (const [subject, answer, wrong, right, explanation] of data) {
      await practice.getByRole('combobox', { name: 'Subject' }).selectOption({ label: subject });
      await button('Get a hint').press('Enter');
      assert.match(await practice.innerText(), /Hint 1/);
      assert.doesNotMatch(await practice.innerText(), answer);
      await button('Another hint').click();
      assert.match(await practice.innerText(), /Hint 2/);
      assert.doesNotMatch(await practice.innerText(), answer);
      if (subject === 'Algebra') await snap('hint');
      await button('Show answer').click();
      assert.match(await practice.innerText(), answer);
      await practice.locator('summary').press('Enter');
      assert.ok(await practice.locator('details p').isVisible());
      await button(wrong).click();
      const feedback = practice.locator('fieldset [role=status]');
      assert.ok((await feedback.innerText()).length > 30);
      assert.doesNotMatch(await feedback.innerText(), explanation);
      await button(right).click();
      assert.match(await feedback.innerText(), explanation);
      assert.ok(
        await practice.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= window.innerWidth + 1,
        ),
      );
      if (subject === 'Poetry') await snap('follow');
      await button('Start over').click();
      assert.doesNotMatch(await practice.innerText(), /Hint 1|Try a new case/);
      await button('Show answer').press('Enter');
      assert.match(await practice.innerText(), answer);
      assert.doesNotMatch(await practice.innerText(), /Hint 1/);
    }
    for (const glass of [true, false]) {
      const choose = (label) => button(label).press('Enter');
      const test = glass ? 'Test the red lamp' : 'Test 3x + 6 = 18';
      const rule = (index) => practice.locator('.wf-rule-list button').nth(index).click();
      await practice
        .getByRole('combobox', { name: 'Subject' })
        .selectOption({ label: glass ? 'Blue glass' : 'Algebra rules' });
      if (glass) await choose('Blue spot');
      await rule(3);
      await choose(test);
      assert.match(await practice.innerText(), /other two predict/);
      await choose('Choose a rule');
      await rule(0);
      assert.match(await practice.innerText(), /What Infinity understood/);
      await choose(test);
      const evidence = practice.locator('.wf-rule-result');
      assert.match(
        await evidence.innerText(),
        glass ? /predicts Blue spot[\s\S]*result Dark/ : /predicts 6[\s\S]*value 4/,
      );
      await practice.getByText('Explain another way').press('Enter');
      assert.match(await practice.innerText(), glass ? /ticket/ : /boxes/);
      await snap(glass ? 'red' : 'boxes');
      await choose('Revise my rule');
      await rule(1);
      await choose(test);
      assert.match(await evidence.innerText(), glass ? /predicts Dark/ : /predicts 4/);
      await choose('Change rule');
      await rule(2);
      await choose(test);
      assert.match(await evidence.innerText(), glass ? /predicts Dark/ : /predicts 4/);
      await choose('Try without the rule');
      await choose('Get a hint');
      await choose(glass ? 'Dark' : '7');
      assert.match(await practice.innerText(), /two different inputs/);
      await choose('Not enough information');
      await choose('Try a fresh case');
      assert.doesNotMatch(await practice.innerText(), /Your rule predicts|Yes\.|First list|each step/);
      await choose(glass ? 'Dark' : '5');
      assert.match(await practice.innerText(), /checking your prediction/);
      await choose(glass ? 'Blue spot' : '7');
      assert.match(await practice.innerText(), glass ? /red is blocked/ : /2 × 7/);
      assert.ok(await practice.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
      await choose('Test another rule');
      if (glass) {
        // Same initial prediction, two competing reasons. Feedback should
        // change before the unassisted check, even with the network off.
        for (const index of [0, 1]) {
          await choose('Start over');
          await choose('Blue spot');
          await rule(index);
          await choose(test);
          assert.match(await evidence.innerText(), index ? /checked what the lamp/ : /Turning red into blue/);
          if (!index) {
            await choose('Revise my rule');
            await rule(1);
            await choose(test);
          }
          await choose('Try without the rule');
          await choose('Not enough information');
          await choose('Try a fresh case');
          assert.doesNotMatch(
            await practice.innerText(),
            /Your rule predicts|The screen stayed dark|lamp supplies no blue/,
          );
          await choose('Blue spot');
          assert.match(await practice.innerText(), /red is blocked/);
        }
      }
    }
    assert.equal(await saved(), before);
    if (shared) {
      // A pre-standalone API must leave local practice available. The inner
      // dialog owns Escape even when opened from another modal.
      const launcher = page.getByRole('button', { name: 'Try hints without AI' });
      async function openAndReturn() {
        await launcher.press('Enter');
        await practice.waitFor();
        await page.keyboard.press('Escape');
        await practice.waitFor({ state: 'hidden' });
        assert.ok(await launcher.evaluate(node => document.activeElement === node));
      }
      await page.keyboard.press('Escape');
      await page.goto(origin + '/#/study');
      await page.getByRole('searchbox').fill('orbit');
      await openAndReturn();
      assert.equal(await page.getByRole('searchbox').inputValue(), 'orbit');
      await page.route('**/openapi.json', r => r.fulfill({
        headers: { 'Access-Control-Allow-Origin': origin },
        json: { components: { schemas: { Request: { properties: { prompt: {}, focus: {} } } } } },
      }));
      await page.route('**/health', r => r.fulfill({
        headers: { 'Access-Control-Allow-Origin': origin }, json: { mode: 'provider' },
      }));
      await page.goto(origin + '/#/beacon');
      const click = name => page.getByRole('button', { name, exact: true }).click();
      await click('Choose a spot');
      await click('Cancel');
      await click('Wonder Beacon');
      await click('Ask a question');
      const field = page.getByLabel('Follow-up question');
      await field.fill('Does sound cross space?');
      await page.getByText(/server needs an update/).first().waitFor();
      const world = await saved();
      await openAndReturn();
      assert.equal(await field.inputValue(), 'Does sound cross space?');
      assert.ok(await page.getByRole('button', { name: 'Ask AI', exact: true }).isDisabled());
      assert.equal(await saved(), world);
    }
    assert.deepEqual(errors, []);
    console.log(
      width,
      '4 exercises + glass and algebra rules, alternative reasons, hint, missing input, retry and transfer. No generation or practice writes.',
    );
    await page.close();
  }
} finally {
  await browser.close();
}
