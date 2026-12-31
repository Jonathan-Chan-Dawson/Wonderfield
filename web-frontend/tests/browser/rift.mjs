// Isolated Vite fixtures. Only the browser under test gets these two saves.
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5211';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  for (const width of [1366, 390]) {
    const phone = width === 390;
    for (const topic of ['space', 'python']) {
      const lesson = topic === 'space';
      const page = await browser.newPage({
        viewport: { width, height: phone ? 844 : 860 },
        hasTouch: phone,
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
      const calls = [],
        errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.route('**/*', (route) => {
        const req = route.request();
        if (req.method() !== 'GET') calls.push(req.url());
        return req.method() === 'GET' && req.url().startsWith(origin + '/')
          ? route.continue()
          : route.abort();
      });
      const key = 'wonderfield.worlds.v1';
      const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k))[0], key);
      const btn = (name) => page.getByRole('button', { name, exact: true }).first();
      const click = (name) => btn(name).click();
      const wait = () => page.waitForTimeout(380);
      const dir = process.env.WONDERFIELD_CAPTURE_DIR;
      const snap = async (label) => {
        await wait();
        if (dir) {
          mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: dir + '/' + topic + '-' + width + '-' + label + '.png' });
        }
      };
      try {
        await page.goto(origin + '/#/beacon');
        const id = await page.evaluate(
          async ([k, topic]) => {
            const { makeWorld, editStop, completeStudyModule } = await import('/src/study/studyWorld.ts');
            const { reviewed } = await import('/src/services/reviewed.ts');
            const w = makeWorld(reviewed(topic, 'quick'), topic),
              m = w.modules[0];
            const save = completeStudyModule(editStop(w, m.id, m.title, 'Fixture note'), m.id, 72);
            localStorage.setItem(k, JSON.stringify([save]));
            return w.id;
          },
          [key, topic],
        );
        await page.reload();
        await page.goto(origin + '/#/world/' + id);
        await click('Field Kit');
        await click('Place on map');
        await wait();
        const original = await read();
        if (phone) await page.touchscreen.tap(156, 320);
        else {
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Enter');
        }
        await click('Grow volcanic land');
        await click('Preview terrain');
        const check = page.getByRole('checkbox', { name: /Include an authored lesson/ });
        assert.equal(await check.isChecked(), true);
        await check.uncheck();
        await click('Move');
        await wait();
        if (phone) await page.touchscreen.tap(282, 300);
        else {
          await page.keyboard.press('Shift+ArrowLeft');
          await click('Place here');
        }
        await click('Preview terrain');
        assert.equal(await check.isChecked(), false);
        await click('Refine');
        const question = page.getByRole('textbox', { name: 'Discover here' });
        const prompt = await question.inputValue();
        await click('Preview terrain');
        assert.equal(await check.isChecked(), false);
        await click('Refine');
        await question.fill('Grow a volcanic extension here.');
        await click('Preview terrain');
        assert.equal(await check.isChecked(), false);
        await check.check();
        await click('Move');
        await wait();
        await click('Place here');
        await click('Preview terrain');
        assert.equal(await check.isChecked(), true);
        await click('Refine');
        await click('Preview terrain');
        assert.equal(await check.isChecked(), true);
        await click('Refine');
        await question.fill('Delete the continent');
        await click('Preview terrain');
        await page.getByRole('alert').first().waitFor();
        assert.equal(await btn('Apply').count(), 0);
        await question.fill(prompt);
        await click('Preview terrain');
        await check.waitFor();
        await page.keyboard.press('Escape');
        await btn('Field Kit').waitFor();
        assert.deepEqual((await read()).chart, original.chart);
        const trigger = btn('Wonderseed');
        await trigger.press('Enter');
        await page.keyboard.press('ArrowUp');
        assert.ok(await btn('Grow volcanic land').evaluate(el => el === document.activeElement));
        await page.keyboard.press('Enter');
        await page.locator('.wf-beacon-composer textarea').press('Escape');
        await trigger.waitFor();
        assert.ok(await trigger.evaluate(el => el === document.activeElement));
        await click('Wonderseed');
        await click('Place on map');
        await click('Place here');
        await click('Grow volcanic land');
        await click('Preview terrain');
        if (!lesson) await check.uncheck();
        await snap('preview');
        assert.equal(await page.locator('.survey-instrument [data-wonder-beacon="preview"]').count(), 1);
        assert.equal(await page.locator('.survey-instrument [data-wonder-beacon="active"]').count(), 0);
        const warm = page.locator('[data-signal="warm"]');
        const answer = page.locator('[data-signal="answer"]');
        assert.equal(await warm.count(), 0);
        await page.evaluate((k) => {
          const write = Storage.prototype.setItem;
          Storage.prototype.setItem = function (name, data) {
            if (name === k) {
              Storage.prototype.setItem = write;
              throw new DOMException('Storage full', 'QuotaExceededError');
            }
            return write.call(this, name, data);
          };
        }, key);
        await click('Apply');
        await page
          .getByText(/Could not save/)
          .first()
          .waitFor();
        assert.deepEqual((await read()).chart, original.chart);
        await btn('Apply').evaluate((el) => {
          el.click();
          el.click();
        });
        await btn('Undo').waitFor();
        const saved = await read();
        assert.equal(saved.chart.rift.lesson, lesson);
        assert.equal(saved.requests.length, 1);
        assert.equal(saved.modules.length, original.modules.length + Number(lesson));
        assert.deepEqual(saved.history, original.history);
        await snap('close');
        const active = page.locator('.survey-instrument [data-wonder-beacon="active"]');
        assert.equal(await active.count(), 1);
        const shade = page.locator('.landscape [data-shadow]').first();
        assert.equal(await shade.getAttribute('data-shadow'), 'deep');
        if (lesson) {
          for (const mode of ['mist', 'off', 'deep']) {
            await click('Settings');
            const shadows = page.getByRole('combobox', { name: 'Map shadows' });
            await shadows.selectOption(mode);
            await page.keyboard.press('Escape');
            await shadows.waitFor({ state: 'hidden' });
            assert.equal(await shade.getAttribute('data-shadow'), mode);
            assert.equal(Boolean(await shade.getAttribute('mask')), mode !== 'off');
            await snap(mode);
            assert.deepEqual((await read()).chart, saved.chart);
          }
        }
        await warm.waitFor({ state: 'visible' });
        assert.equal(await answer.isVisible(), false);
        await page.reload();
        await click('Journal');
        await snap('journal');
        if (lesson) {
          await page.getByRole('link', { name: /Reopen How lava/ }).click();
          await page
            .getByText(/Authored lesson/)
            .first()
            .waitFor();
          await page.keyboard.press('Escape');
          await click('Journal');
        }
        const locate = () =>
          page
            .getByRole('link', { name: /Show on map/ })
            .first()
            .click();
        await locate();
        await btn('Undo').waitFor();
        assert.equal(await page.locator('g[data-rift]').count(), 1);
        await click('Dismiss');
        await click('Places');
        await click('Island');
        await snap('region');
        await click('Places');
        await click('Wider view');
        await snap('far');
        await answer.waitFor({ state: 'visible' });
        const socket = answer.locator('circle').last();
        const box = await socket.boundingBox();
        assert.ok(
          box &&
            box.x > 0 &&
            box.y > 0 &&
            box.x + box.width < width &&
            box.y + box.height < (phone ? 844 : 860),
        );
        const station = await page.locator('.expanse-station').first().boundingBox();
        assert.ok(station && station.x > width / 2 && station.x + station.width > width);
        const socketFoot = await page.locator('.expanse-station').evaluate((node) => {
          const { x, y } = new DOMPoint(0, 0).matrixTransform(node.getScreenCTM());
          return { x, y };
        });
        assert.ok(
          Math.hypot(box.x + box.width / 2 - socketFoot.x, box.y + box.height / 2 - socketFoot.y) < 1,
        );
        assert.equal(await active.isVisible(), false);
        await snap('signal');
        const inspect = page.locator('.second-signal > summary');
        await inspect.press('Enter');
        await page.getByText('The signal came back twice.').waitFor();
        await snap('inspect');
        await btn('Trace reply').press('Enter');
        const receiver = page.getByRole('region', { name: 'Abandoned Wonderseed' });
        await receiver.waitFor();
        const correction = receiver.locator('.ink > summary');
        await correction.press('Enter');
        await page.getByText(/That’s my handwriting/).waitFor();
        await snap('trace');
        await btn('Explore a related question').press('Enter');
        const composer = page.getByRole('dialog').locator('textarea').first();
        await composer.waitFor();
        assert.match(await composer.inputValue(), /echo from a second transmitter/);
        await snap('ask');
        await composer.fill('What would the echo sound like?');
        await composer.press('Escape');
        await composer.waitFor({ state: 'hidden' });
        assert.ok(await inspect.evaluate((el) => document.activeElement === el));
        await inspect.press('Enter');
        await btn('Trace reply').press('Enter');
        await btn('Ask my own').press('Enter');
        await composer.waitFor();
        assert.equal(await composer.inputValue(), '');
        await composer.press('Escape');
        await composer.waitFor({ state: 'hidden' });
        await inspect.press('Enter');

        await inspect.press('Escape');
        assert.equal(await page.getByText('The signal came back twice.').isVisible(), false);
        await inspect.press('Enter');
        await btn('Later').press('Enter');
        assert.ok(await inspect.evaluate((el) => document.activeElement === el));
        const inspected = await read();
        assert.deepEqual(inspected.history, saved.history);
        assert.deepEqual(inspected.modules, saved.modules);
        assert.deepEqual(inspected.story, saved.story);
        assert.deepEqual(inspected.chart, saved.chart);
        // Toggle only this isolated fixture to verify the story boundary on reload.
        await page.evaluate((k) => {
          const w = JSON.parse(localStorage.getItem(k));
          w[0].story = { ...w[0].story, off: true };
          localStorage.setItem(k, JSON.stringify(w));
        }, key);
        await page.reload();
        await btn('Field Kit').waitFor();
        await wait();
        assert.equal(await warm.count(), 0);
        assert.equal(await inspect.count(), 0);
        await page.evaluate(
          ([k, story]) => {
            const w = JSON.parse(localStorage.getItem(k));
            w[0].story = story;
            localStorage.setItem(k, JSON.stringify(w));
          },
          [key, saved.story],
        );
        await page.reload();
        await warm.waitFor({ state: 'visible' });
        await click('Journal');
        await locate();
        await click('Undo');
        await wait();
        await page.reload();
        await btn('Field Kit').waitFor();
        const restored = await read();
        assert.equal(await warm.count(), 0);
        assert.equal(await inspect.count(), 0);
        assert.deepEqual(restored.chart, original.chart);
        assert.deepEqual(restored.history, original.history);
        assert.deepEqual(restored.modules, original.modules);
        await click('Places');
        await btn('List').press('Enter');
        await page.getByText('First pass 72%', { exact: true }).last().waitFor();
        await page.goto(origin + '/#/study?term=orbit');
        await page.getByRole('searchbox').waitFor();
        assert.deepEqual(calls, []);
        assert.deepEqual(errors, []);
        console.log(
          topic,
          width,
          'instrument, shadows, placement, scope, move, refine, rejection, cancel, quota, double apply, reload, Journal, signal, abandoned Beacon, lore off, zoom, undo, List and Study passed. Zero POST.',
        );
      } catch (err) {
        console.error((await page.locator('body').innerText()).slice(-470));
        await snap('error');
        throw err;
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
