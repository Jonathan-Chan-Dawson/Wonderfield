// Run against the local V4 dev server. Use fresh storage and only fetch static assets.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-background-networking'] });
const origin = (process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173');

async function exercise(width) {
  const phone = width === 390;
  const page = await browser.newPage({ viewport: { width, height: 840 }, hasTouch: phone, serviceWorkers: 'block' });
  page.setDefaultTimeout(12000);
  await page.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    return request.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/')
      ? route.continue() : route.abort();
  });
  await page.goto(origin + '/#/beacon');
  await page.getByRole('button', { name: 'Choose a spot' }).click();
  await page.getByRole('button', { name: 'Place here' }).waitFor();
  await page.keyboard.press('Escape');
  const view = page.locator('.painted-trail[data-placing="false"] .react-flow__viewport');
  await view.waitFor({ state: 'attached' });
  const scale = () => view.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
  // Check the rendering hint on actual transform updates, independently of device speed.
  await view.evaluate(el => {
    window.framesSeen = [];
    new MutationObserver(() => window.framesSeen.push(getComputedStyle(el).willChange))
      .observe(el, { attributes: true, attributeFilter: ['style'] });
  });
  async function check(label, direction, gesture) {
    const start = await scale();
    await page.evaluate(() => { window.framesSeen = []; });
    await gesture();
    await page.waitForFunction(() => window.framesSeen.length &&
      getComputedStyle(document.querySelector('.react-flow__viewport')).willChange === 'auto');
    const end = await scale();
    const hints = await page.evaluate(() => window.framesSeen);
    assert.ok(direction * (end - start) > 0.001, label + ' should change the scale');
    assert.ok(hints.every(hint => hint === 'transform'), label + ' should reuse the map while zooming');
  }
  if (phone) {
    const session = await page.context().newCDPSession(page);
    const touch = (type, radius) => session.send('Input.dispatchTouchEvent', { type,
      touchPoints: radius ? [-1, 1].map(sign => ({ x: 195 + sign * radius, y: 310 })) : [] });
    await check('pinch', 1, async () => {
      await touch('touchStart', 42);
      for (const radius of [54, 66, 78]) await touch('touchMove', radius);
      await touch('touchEnd');
    });
  } else {
    await page.mouse.move(550, 305);
    await check('wheel', -1, () => page.mouse.wheel(0, 100));
    const zoom = name => page.getByRole('button', { name, exact: true }).click();
    await check('zoom in', 1, () => zoom('Zoom in'));
    await check('zoom out', -1, () => zoom('Zoom out'));
    await check('interrupted zoom', 1, async () => {
      await zoom('Zoom in');
      await page.waitForFunction(() => window.framesSeen.length >= 3);
      await zoom('Zoom in');
    });
    // A fresh profile only contains the reviewed starter. Exercise the actual
    // Massive atlas without a generator request or another user's saved data.
    await page.evaluate(() => {
      const key = 'wonderfield.worlds.v1';
      const worlds = JSON.parse(localStorage.getItem(key));
      worlds[0].atlas = { version: 1, size: 'massive' };
      localStorage.setItem(key, JSON.stringify(worlds));
    });
    await page.reload();
    await view.waitFor({ state: 'attached' });
    await page.mouse.move(525, 270);
    await page.mouse.wheel(0, 1500);
    const travel = page.getByRole('button', { name: /Travel .*36 areas/ });
    await travel.waitFor();
    await page.mouse.wheel(0, 2000);
    await page.waitForFunction(() => {
      const el = document.querySelector('.react-flow__viewport');
      return new DOMMatrix(getComputedStyle(el).transform).a === 0.045;
    });
    // Orbit has its own projection. The stars must fill the terrain extent
    // without being dimmed or clipped by the shared exploration mask.
    const sky = await view.evaluate(el => {
      const stars = el.querySelector('.outer-sky > rect');
      const mask = el.querySelector('mask[id$="-terrain"]');
      const terrain = el.querySelector('[data-shadow]');
      const frame = stars.parentElement.transform.baseVal.getItem(0).matrix;
      const scale = stars.parentElement.transform.baseVal.getItem(1).matrix;
      const box = stars.getBBox();
      const left = frame.e + box.x * scale.a;
      const top = frame.f + box.y * scale.d;
      const { x, y, width, height } = mask;
      return {
        covers: left <= x.baseVal.value && top <= y.baseVal.value &&
          left + box.width * scale.a >= x.baseVal.value + width.baseVal.value &&
          top + box.height * scale.d >= y.baseVal.value + height.baseVal.value,
        independent: !stars.closest('[mask]') && terrain.getAttribute('mask') === 'url(#' + mask.id + ')',
      };
    });
    assert.ok(sky.covers, 'The projected star field covers the entire terrain');
    assert.ok(sky.independent, 'Only terrain receives the exploration mask');
    await travel.click();
    const readout = page.getByLabel('Map zoom');
    assert.equal(await readout.textContent(), '5%', 'Opening Places should use the latest zoom');
    await page.mouse.move(650, 270);
    await page.mouse.wheel(0, -500);
    await page.waitForFunction(() => document.querySelector('output[aria-label="Map zoom"]').textContent === '9%');
    await page.getByRole('button', { name: 'Close Places' }).click();
    await page.mouse.wheel(0, -1800);
    await page.locator('.map-scale[data-scale="near"]').waitFor({ state: 'attached' });
    assert.equal(await travel.count(), 0);
  }
  console.log(width, 'passed', phone ? 'pinch' : 'wheel, zoom buttons, interrupted zoom and Massive travel');
  await page.close();
}

try {
  await exercise(1366);
  await exercise(390);
} finally {
  await browser.close();
}
