// Local Vite and isolated browser profiles only. Reuse the exact JSON on both revisions.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5235',
  dir = process.env.WONDERFIELD_CAPTURE_DIR || '.vite/expanse';
mkdirSync(dir, { recursive: true });
const fixture = dir + '/world.json',
  base = process.argv.includes('--base'),
  version = base ? 'v4' : 'v5';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const frames = [];
const reference =
  !base && existsSync(dir + '/v4.json') ? JSON.parse(readFileSync(dir + '/v4.json', 'utf8')) : [];
try {
  for (const width of [1366, 390]) {
    const height = width === 390 ? 844 : 860;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width === 390,
      reducedMotion: 'reduce',
    });
    const errors = [],
      calls = [];
    page.setDefaultTimeout(16000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (r) => {
      const req = r.request();
      if (req.method() !== 'GET') calls.push(req.url());
      return req.method() === 'GET' && req.url().startsWith(origin + '/') ? r.continue() : r.abort();
    });
    const button = (name) => page.getByRole('button', { name, exact: true }).first();
    await page.addLocatorHandler(
      page.getByRole('dialog', { name: /Badge unlocked/ }).last(),
      async () => {
        await page.evaluate(() => document.querySelector('[aria-label^="Badge unlocked"] button')?.click());
        await page.waitForTimeout(490);
      },
      { noWaitAfter: true },
    );
    await page.goto(origin + '/#/beacon');
    if (!existsSync(fixture)) {
      const w = await page.evaluate(async () => {
        const { makeWorld, completeStudyModule } = await import('/src/study/studyWorld.ts');
        const { reviewed } = await import('/src/services/reviewed.ts');
        const { landing } = await import('/src/world/volcanicPatch.ts');
        const { applyPatch, revision } = await import('/src/world/patch.ts');
        const { volcanoExample } = await import('/src/world/volcano.ts');
        let w = makeWorld(reviewed('space', 'quick'), 'space');
        w = completeStudyModule(w, w.modules[0].id, 72);
        const point = { x: 50, y: -30 };
        return applyPatch(w, {
          worldId: w.id,
          requestId: 'b-shore',
          anchorId: landing(w, point).anchor.id,
          baseRevision: revision(w),
          change: { kind: 'volcano', lesson: true, question: volcanoExample, point },
        });
      });
      writeFileSync(fixture, JSON.stringify(w));
    }
    const world = JSON.parse(readFileSync(fixture, 'utf8'));
    const key = 'wonderfield.worlds.v1';
    await page.evaluate(
      ([k, w]) => {
        localStorage.setItem(k, JSON.stringify([w]));
        localStorage.setItem('wonderfield.preferences.v1', JSON.stringify({ liveAI: false, quiet: true }));
      },
      [key, world],
    );
    await page.reload();
    await page.goto(origin + '/#/world/' + world.id + '?locate=b-shore');
    await button('Dismiss').click();
    // Never overwrite comparison evidence with the wrong build.
    await page
      .locator(base ? '.great-ring' : '.expanse-station')
      .first()
      .waitFor({ state: 'attached' });
    const shot = async (name) => {
      await page.waitForTimeout(820);
      const metrics = await page.evaluate(async () => {
        await document.fonts.ready;
        const t = new DOMMatrix(getComputedStyle(document.querySelector('.react-flow__viewport')).transform);
        return {
          zoom: 100 * t.a,
          tx: t.e,
          ty: t.f,
          scale: document.querySelector('.map-scale').dataset.scale,
        };
      });
      const expected = reference.find((frame) => frame.width === width && frame.name === name);
      if (expected && (base || name !== 'trace')) {
        for (const key of ['tx', 'ty', 'zoom']) {
          assert.ok(Math.abs(metrics[key] - expected[key]) < 0.02, name + ' camera drift in ' + key);
        }
      }
      assert.equal(
        metrics.scale,
        ['village', 'beacon'].includes(name) ? 'near' : name === 'island' ? 'land' : 'far',
      );
      if (name === 'limit') assert.ok(Math.abs(metrics.zoom - 4.5) < 0.01);
      if (name === 'wonderverse') assert.equal(metrics.zoom, 1);
      const file = version + '-' + width + '-' + name + '.png';
      await page.screenshot({ path: dir + '/' + file });
      console.log(file, metrics);
      frames.push({ width, height, name, file, ...metrics });
      writeFileSync(dir + '/' + version + '.json', JSON.stringify(frames, null, 2));
    };
    const place = async (name) => {
      await button('Places').click();
      await button(name).click();
    };
    const wheel = async (delta) => {
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.wheel(0, delta);
    };
    await shot('beacon');
    await place('Village');
    await shot('village');
    await place('Island');
    await shot('island');
    await wheel(470);
    await shot('threshold');
    await place('Wider view');
    await shot('wide');
    const answer = page.locator('[data-signal="answer"]');
    await answer.waitFor({ state: 'visible' });
    if (!base) {
      await page.locator('.expanse-station image').waitFor({ state: 'visible' });
      assert.equal(await answer.locator('path, line').count(), 0, 'The reply is a light at the dock.');
    }
    const socket = await answer.locator('circle').last().boundingBox();
    assert.ok(
      socket &&
        socket.x > 0 &&
        socket.x + socket.width < width &&
        socket.y > 0 &&
        socket.y + socket.height < height,
    );
    await wheel(285);
    await shot('deep');
    if (base) {
      await wheel(1800);
    } else {
      const current = frames.at(-1).zoom;
      await wheel(Math.log2(current / 4.5) / 0.002);
    }
    await shot('limit');
    if (!base) {
      await place('Wonderverse');
      await shot('wonderverse');
      assert.ok((await page.locator('.outer-islands > use').count()) > 40);
    }
    await page.locator('.second-signal > summary').press('Enter');
    await button('Trace reply').press('Enter');
    await shot('trace');
    await button('Later').press('Enter');
    await place('Island');
    await page.waitForTimeout(700);
    assert.equal(await answer.isVisible(), false);
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k))[0], key);
    for (const p of ['chart', 'modules', 'history', 'story']) assert.deepEqual(saved[p], world[p], p);
    assert.deepEqual(calls, []);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
