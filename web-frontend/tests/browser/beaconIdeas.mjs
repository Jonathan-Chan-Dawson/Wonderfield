// Vite integration with fixed replies. All traffic outside the local app is blocked.
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5211';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const folder = process.env.WONDERFIELD_CAPTURE_DIR;
const key = 'wonderfield.worlds.v1';
const prefs = 'wonderfield.preferences.v1';
try {
  for (const width of [1366, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 1366 ? 860 : 844 },
      hasTouch: width < 500,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(25000);
    await page.addLocatorHandler(
      page.getByRole('dialog', { name: /Badge unlocked/ }).last(),
      async () => {
        await page.evaluate(() => document.querySelector('[aria-label^="Badge unlocked"] button')?.click());
        await page.waitForTimeout(490);
      },
      { noWaitAfter: true },
    );

    const lessons = [];
    const requests = [],
      invalid = [],
      errors = [];
    const shot = async (name) => {
      if (folder) {
        mkdirSync(folder, { recursive: true });
        await page.screenshot({ path: folder + '/ideas-' + width + '-' + name + '.png' });
      }
    };
    page.on('pageerror', (e) => errors.push(e.message));
    let result = 'fail';
    await page.route('**/*', async (route) => {
      const r = route.request();
      if (r.method() === 'GET' && r.url().endsWith('/health'))
        return route.fulfill({
          json: { status: 'ok', mode: 'provider', provider: 'fixture', configured: true, ai: true },
        });
      if (r.method() === 'GET' && r.url().startsWith(origin + '/')) return route.continue();
      if (r.method() === 'POST' && r.url().endsWith('/api/v1/beacons/suggestions')) {
        const body = r.postDataJSON();
        requests.push(body);
        if (result === 'fail') return route.fulfill({ status: 503, body: 'unavailable' });
        if (result === 'slow') await new Promise((resolve) => setTimeout(resolve, 1400));
        const json = body.topic.includes('Python')
          ? {
              investigate: 'Why does Python require indentation?',
              expand: 'How could Python count words in a book?',
              challenge: 'Which loop stops when a letter repeats?',
            }
          : body.completed
            ? {
                investigate: 'What makes space look dark?',
                expand: 'How could a space probe travel to Mars?',
                challenge: 'Which orbit would give the best view of Earth?',
              }
            : {
                investigate: 'What is a planet in space?',
                expand: 'How do rockets reach space?',
                challenge: 'What might happen without gravity?',
              };
        return route
          .fulfill({
            status: 200,
            json,
            headers: {
              'X-Wonderfield-Source': 'provider',
              'Access-Control-Expose-Headers': 'X-Wonderfield-Source',
              'Access-Control-Allow-Origin': origin,
            },
          })
          .catch(() => {});
      }
      if (r.method() === 'POST' && r.url().endsWith('/api/v1/worlds/generate')) {
        lessons.push(r.postDataJSON());
        return route.fulfill({ status: 503, body: 'fixture' });
      }
      if (r.method() === 'POST') invalid.push(r.url());
      return route.abort();
    });
    const btn = (name) => page.getByRole('button', { name, exact: true }).first();
    const click = async (name) => btn(name).click();
    const ideas = page.locator('.beacon-ideas');
    const list = ideas.locator('.beacon-choice');
    const write = page.getByRole('textbox', { name: 'Discover here' });
    const worlds = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    try {
      await page.goto(origin + '/#/beacon');
      const id = await page.evaluate(
        async ([key, prefs, topic, done]) => {
          const { makeWorld, completeStudyModule } = await import('/src/study/studyWorld.ts');
          const { reviewed } = await import('/src/services/reviewed.ts');
          const { landing } = await import('/src/world/volcanicPatch.ts');
          const { applyPatch, revision } = await import('/src/world/patch.ts');
          const { volcanoExample } = await import('/src/world/volcano.ts');
          let w = makeWorld(reviewed(topic, 'quick'), topic);
          if (done) w = completeStudyModule(w, w.modules[0].id, 71);
          const point = { x: 50, y: -30 };
          w = applyPatch(w, {
            worldId: w.id,
            requestId: 'b-shore',
            anchorId: landing(w, point).anchor.id,
            baseRevision: revision(w),
            change: { kind: 'volcano', lesson: false, question: volcanoExample, point },
          });
          w.modules[0].studyNote = 'PRIVATE TEST TEXT';
          localStorage.setItem(key, JSON.stringify([w]));
          localStorage.setItem(prefs, JSON.stringify({ liveAI: true }));
          return w.id;
        },
        [key, prefs, width === 390 ? 'python' : 'space', width !== 320],
      );
      await page.reload();
      await page.goto(origin + '/#/world/' + id);
      await click('Wonder Beacon');
      await click('Place on map');
      await click('Place here');
      const before = await worlds();
      await write.fill('Preserve this draft');
      await ideas.locator('summary').press('Enter');
      await btn('Generate suggestions').waitFor();
      assert.equal(requests.length, 0);
      assert.match(await ideas.innerText(), width === 320 ? /\(incomplete\)/ : /\(completed\)/);
      const box = await write.boundingBox();
      const parent = await page.locator('.wf-beacon-composer').boundingBox();
      assert.ok(box.width > parent.width * .78, 'Map editor must not inherit dashboard columns');
      await shot('context');
      await click('Generate suggestions');
      await btn('Retry suggestions').waitFor();
      assert.equal(await write.inputValue(), 'Preserve this draft');
      await shot('fallback');
      result = 'slow';
      await click('Retry suggestions');
      await page.waitForFunction(
        () => !!document.querySelector('.beacon-send')?.textContent.includes('Cancel request'),
      );
      await page.waitForTimeout(120);
      await click('Cancel request');
      await page.waitForTimeout(1500);
      assert.equal(await list.count(), 1);
      result = 'ok';
      await click('Generate suggestions');
      await list.first().getByText('Investigate', { exact: true }).waitFor();
      await shot('regular');
      assert.equal(await list.count(), 3);
      await list.nth(1).click();
      assert.match(await write.inputValue(), /Python|space/);
      assert.equal(
        await page.getByRole('checkbox', { name: /Include .* in lesson preview/ }).isChecked(),
        true,
      );
      await write.fill('Edited question');
      assert.equal(lessons.length, 0);
      await click('Preview lesson');
      await page.locator('.wf-beacon-composer [role="alert"]').waitFor();
      assert.equal(lessons.length, 1);
      assert.equal(lessons[0].focus.topic, requests[0].topic);
      assert.equal(lessons[0].focus.title, requests[0].title);
      assert.equal(await write.inputValue(), 'Edited question');
      await click('Cancel');
      await click('Places');
      await click('Wider view');
      await page.locator('.second-signal>summary').press('Enter');
      await click('Trace reply');
      await ideas.locator('summary').press('Enter');
      await btn('Generate suggestions').waitFor();
      assert.equal(requests.length, 3);
      await click('Generate suggestions');
      await list.first().getByText('Investigate', { exact: true }).waitFor();
      await list.nth(1).scrollIntoViewIfNeeded();
      await shot('abandoned');
      await list.last().click();
      const question = page.getByRole('dialog').locator('textarea').first();
      await question.waitFor();
      assert.match(await question.inputValue(), /loop|orbit|gravity/);
      await question.fill('Ask in my own words?');
      await question.press('Escape');
      await question.waitFor({ state: 'hidden' });
      assert.deepEqual(
        requests.map((r) => r.kind),
        ['regular', 'regular', 'regular', 'abandoned'],
      );
      for (const r of requests) {
        assert.deepEqual(Object.keys(r).sort(), ['completed', 'kind', 'title', 'topic']);
        assert.equal(r.completed, width !== 320);
        assert.equal(r.topic.includes('Python'), width === 390);
        assert.ok(!JSON.stringify(r).includes('PRIVATE'));
      }
      assert.deepEqual(await worlds(), before);
      await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ liveAI: false })), prefs);
      await page.reload();
      await click('Wonder Beacon');
      await click('Place on map');
      await click('Place here');
      await ideas.locator('summary').press('Enter');
      await list.first().waitFor();
      await shot('off');
      assert.equal(await btn('Generate suggestions').count(), 0);
      await list.first().click();
      assert.match(await write.inputValue(), /connect|example/i);
      assert.equal(requests.length, 4);
      assert.equal(lessons.length, 1);
      assert.deepEqual(invalid, []);
      assert.deepEqual(errors, []);
      console.log(
        width,
        'passed both sources, 4 simulated suggestion posts including one cancelled, one explicit simulated lesson preview',
        requests[0],
      );
    } catch (error) {
      console.log('Requests', requests, invalid);
      await shot('error');
      console.log((await page.locator('body').innerText()).slice(-590));
      throw error;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
