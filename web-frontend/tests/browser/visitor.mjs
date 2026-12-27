// Verify the built site with a fake xKiro service and disposable browser storage.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5228';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    const token = 'mock-key-for-browser-only';
    const errors = [], posts = [], audio = [];
    page.setDefaultTimeout(16000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const r = route.request(), url = new URL(r.url());
      if (url.pathname.endsWith('.mp3')) audio.push(url.pathname);
      if (url.origin === 'https://fonts.googleapis.com' && r.method() === 'GET' &&
          !r.headers().authorization && !r.url().includes(token)) return route.abort();
      if (url.origin !== origin) { errors.push('Unexpected cross-origin request'); return route.abort(); }
      if (r.url().includes(token) || r.postData()?.includes(token)) errors.push('Unexpected token');
      if (r.method() === 'GET' && r.headers().authorization) errors.push('Token on GET');
      if (url.pathname === '/api/visitor') {
        const op = url.searchParams.get('op');
        if (op === 'health') return route.fulfill({ json: { visitor: 'xkiro', version: 1 } });
        if (op === 'schema') return route.fulfill({ json: {} });
        if (r.headers().authorization !== 'Bearer ' + token) errors.push('Missing test key');
        posts.push(op);
        return route.fulfill({ headers: { 'X-Wonderfield-Source': 'provider' }, json: {
          investigate: 'How does gravity shape the solar system?',
          expand: 'Which planets in space have rings?',
          challenge: 'What would change if Earth had two moons?',
        }});
      }
      if (r.method() !== 'GET') { errors.push('Unexpected POST'); return route.abort(); }
      return route.continue();
    });
    const btn = name => page.getByRole('button', { name, exact: true }).first();
    const click = name => btn(name).click();
    const toggle = name => page.getByRole('switch', { name, exact: true }).first();
    const input = page.getByLabel('xKiro API key', { exact: true });
    const settings = () => click('Settings');
    const close = () => page.keyboard.press('Escape');
    const safe = async () => {
      assert.equal(await page.evaluate(t => [localStorage, sessionStorage].some(
        s => JSON.stringify(s).includes(t)), token), false);
    };
    try {
      await page.goto(origin + '/#/beacon');
      await btn('Choose a spot').waitFor();
      assert.equal(audio.length, 0);
      await settings();
      await click('Sound');
      for (const [name, vol] of [['Music', '28'], ['Sound effects', '50']]) {
        assert.equal(await toggle(name).getAttribute('aria-checked'), 'true');
        assert.equal(await page.getByLabel(name + ' volume').inputValue(), vol);
        await toggle(name).click();
      }
      await click('General');
      await input.fill(token);
      await click('Use for this tab');
      await btn('Disconnect xKiro').waitFor();
      await safe();
      await close();
      await click('Choose a spot');
      await click('Place here');
      await page.getByText('Ask Infinity for suggestions', { exact: true }).click();
      assert.equal(posts.length, 0);
      await click('Generate suggestions');
      await page.getByText('Investigate', {exact:true}).waitFor();
      await page.getByText('Investigate', {exact:true}).click();
      assert.match(await page.getByLabel('Discover here', {exact:true}).last().inputValue(), /gravity/);
      await click('Cancel');
      await settings();
      await btn('Disconnect xKiro').waitFor();
      await click('Disconnect xKiro');
      await input.fill(token);
      await click('Use for this tab');
      await btn('Disconnect xKiro').waitFor();
      await safe();
      await page.reload();
      await settings();
      await input.waitFor();
      assert.equal(await input.inputValue(), '');
      await click('Sound');
      for (const name of ['Music', 'Sound effects'])
        assert.equal(await toggle(name).getAttribute('aria-checked'), 'false');
      assert.deepEqual(posts, ['suggest']);
      assert.deepEqual(errors, []);
      assert.ok(audio.some(src => src.includes('overlook')));
      console.log(width, 'passed. Audio defaults, saved mute, visitor setup, one simulated suggestion, disconnect, reload and storage.');
    } catch (error) {
      console.log((await page.locator('body').innerText()).slice(-450));
      throw error;
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
