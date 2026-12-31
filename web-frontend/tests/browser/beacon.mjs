// Run from web-frontend against the shared V4 dev host. No persistent browser profile or live API.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import fixture from '../tides.json' with { type: 'json' };

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-background-networking'] });
const origin = (process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173');
const question = 'Why does the Moon return later each day?';
const [lesson] = fixture.modules;
const legacy = process.argv.includes('--legacy');
const screenshots = process.argv.includes('--screenshots');

async function exercise(width, height, decision) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width === 390,
    reducedMotion: 'reduce', serviceWorkers: 'block' });
  page.setDefaultTimeout(20000);
  const posts = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Only same-origin static GETs reach Vite. The provider label below exercises
  // provenance through a simulated response. No API traffic leaves the browser.
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST,GET',
      'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Expose-Headers': 'X-Wonderfield-Source' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 200, headers });
    if (url.pathname === '/health') return route.fulfill({ headers,
      json: { status: 'ok', mode: 'provider', provider: 'xkiro' } });
    if (request.method() === 'POST' && url.pathname === '/api/v1/worlds/generate') {
      posts.push(request.postDataJSON());
      headers['X-Wonderfield-Source'] = decision === 'reject' ? 'reviewed' : 'provider';
      return route.fulfill({ headers, json: fixture });
    }
    if (request.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/')) {
      return route.continue();
    }
    if (request.resourceType() === 'stylesheet' && url.origin !== origin) {
      return route.fulfill({ contentType: 'text/css', body: '' });
    }
    errors.push('Unexpected request ' + request.method() + ' ' + url.pathname);
    return route.abort();
  });

  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const dialog = name => page.getByRole('dialog', { name, exact: true });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0]);
  const capture = async step => {
    if (screenshots) await page.screenshot({ path: '.vite/beacon-fixture-' + width + '-' + step + '.png' });
  };
  const check = async () => {
    assert.equal(posts.length, 1, 'Only explicit Preview can generate');
    assert.deepEqual(errors, []);
    console.log(width, decision, 'passed · 1 simulated POST · 0 live requests');
    await page.close();
  };

  await page.goto(origin + '/#/beacon');
  await button(legacy ? 'Find this spot' : 'Choose a spot').click();
  await page.getByRole('application').waitFor();
  const baseline = await saved();
  assert.equal(baseline.expedition.origin, 'reviewed');
  assert.equal(baseline.modules.length, 3);
  let expectedPoint;
  const draft = page.getByRole('textbox').first();
  if (legacy) {
    const place = button(/Place Wonder Beacon near Our Solar System/i);
    if (!await place.isVisible() && await button('Place').isVisible()) await button('Place').click();
    await place.click();
    await dialog('Wonder Beacon').getByRole('textbox', { name: 'Follow-up question' }).fill(question);
  } else {
    await button('Field Kit').waitFor();
    await button('Place here').waitFor();
    assert.equal(await button(/Place Wonder Beacon near/i).count(), 0);
    const point = (x, y) => width === 390 ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
    await point(width - 105, 355);
    await page.getByText('Discover here', { exact: true }).waitFor();
    await draft.fill(question);
    await button('Move').click();
    await button('Place here').waitFor();
    // Convert the actual pointer into map units independently of the saved value.
    const viewport = await page.locator('.react-flow__viewport').boundingBox();
    assert.ok(viewport);
    expectedPoint = { x: (85 - viewport.x) * width / viewport.width, y: (553 - viewport.y) * height / viewport.height };
    await point(85, 553);
    assert.equal(await draft.inputValue(), question);
    await capture('moved');
    for (const key of ['modules', 'expedition', 'history']) assert.deepEqual((await saved())[key], baseline[key]);
  }
  assert.equal(posts.length, 0);
  await button(legacy ? 'Preview with Live AI' : 'Preview lesson').click();
  if (decision === 'reject') {
    await page.getByText(/could not be verified|couldn’t verify|unverified/i).waitFor();
    assert.equal(await button('Keep here').count(), 0);
    assert.equal(await draft.inputValue(), question);
    assert.deepEqual((await saved()).modules, baseline.modules);
    return check();
  }

  await button('Keep here').waitFor();
  assert.equal(posts.length, 1);
  const [{ prompt, focus, path, wonderverse }] = posts;
  assert.equal(prompt, question);
  assert.equal(path, 'quick');
  assert.equal(wonderverse, true);
  assert.equal(focus.intent, 'expand');
  if (legacy) assert.equal(focus.anchorId, baseline.modules[0].id);
  else assert.deepEqual(focus, { intent: 'expand', anchorId: 'beacon', requestId: focus.requestId,
    revision: 0, topic: 'Independent question', title: 'Follow the question alone', activity: 'overview' });
  assert.equal(focus.revision, baseline.expedition.expedition.plan?.revision ?? 0);
  assert.equal(focus.activity, lesson.type);
  const beacon = dialog(legacy ? 'Wonder Beacon' : 'Activity preview');
  assert.match(await beacon.innerText(), /AI generated/i);
  await beacon.getByText('Try the activity', { exact: true }).click();
  await beacon.getByRole('paragraph').filter({ hasText: lesson.config.sections[0].example }).waitFor();
  await button('Test your recall').click();
  await beacon.getByRole('textbox').fill('Private practice answer');
  await button('Compare with lesson').click();
  await beacon.getByText('Private practice answer', { exact: true }).waitFor();
  await button('Finish lesson').click();
  await capture('preview');
  for (const key of ['modules', 'expedition', 'history']) assert.deepEqual((await saved())[key], baseline[key]);
  await button(decision === 'cancel' ? 'Cancel preview' : 'Keep here').click();
  await button('Keep here').waitFor({ state: 'hidden' });
  if (decision === 'cancel') {
    await page.reload();
    await page.getByRole('application').waitFor();
    const after = await saved();
    for (const key of ['modules', 'expedition', 'history']) assert.deepEqual(after[key], baseline[key]);
    return check();
  }

  const id = focus.requestId;
  const kept = await saved();
  assert.equal(kept.expedition.origin, 'reviewed');
  assert.equal(kept.modules.length, 4);
  assert.deepEqual(kept.modules.slice(0, 3), baseline.modules);
  assert.equal(kept.modules[3].id, id);
  assert.equal(kept.modules[3].discovery, question);
  if (expectedPoint) {
    for (const axis of ['x', 'y']) {
      assert.ok(Math.abs(kept.modules[3].beacon[axis] - expectedPoint[axis]) < 0.1,
        'Keep must use the last chosen coordinate, without snapping to a lesson');
    }
  }
  assert.deepEqual(kept.expedition.expedition.modules[3], { ...lesson, key: id });
  assert.deepEqual(kept.history, baseline.history);
  assert.ok(!JSON.stringify(kept).includes('Private practice answer'));

  const journalLink = page.getByRole('link', { name: 'Discovery Journal', exact: true });
  if (await button('Journal').first().isVisible()) await button('Journal').first().click();
  else await journalLink.click();
  const journal = page.getByRole('region', { name: 'Discovery Journal' });
  await journal.waitFor();
  await page.reload();
  const search = page.getByRole('searchbox');
  await search.fill('unrelated search');
  assert.equal(await journal.getByRole('link', { name: /Reopen/ }).count(), 0);
  await search.fill('lunar');
  const entry = journal.getByRole('article').filter({ hasText: question });
  await entry.waitFor();
  assert.equal(await entry.count(), 1);
  assert.match(await entry.innerText(), /\bAI\b/);
  const reopen = entry.getByRole('link', { name: /Reopen/ });
  const locate = entry.getByRole('link', { name: /Show on map/ });
  const worldURL = '#/world/' + kept.id;
  assert.equal(await reopen.getAttribute('href'), worldURL + '?stop=' + id);
  assert.equal(await locate.getAttribute('href'), worldURL + '?locate=' + id);
  const libraryURL = page.url();
  await capture('journal');
  await reopen.click();
  // The selected stop and its lesson can have the same accessible title.
  const activity = dialog(lesson.title).filter({ has: button('Test your recall') });
  await activity.getByRole('paragraph').filter({ hasText: lesson.config.sections[0].body }).waitFor();
  assert.match(await activity.innerText(), /AI generated/i);
  assert.ok((await activity.innerText()).includes(question));
  await capture('reopen');
  await page.keyboard.press('Escape');
  await activity.waitFor({ state: 'hidden' });
  await page.goto(libraryURL);
  await locate.click();
  const marker = button(/4 · Lesson · A lunar day/);
  await marker.waitFor();
  // Locate centers the chosen Beacon, not the neighboring building's transparent
  // hit area. Verify both the actual saved point and an accessible marker center.
  await page.waitForFunction(({ node, point }) => {
    const box = node.getBoundingClientRect();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    if (!box.width || x <= 0 || y <= 0 || x >= innerWidth || y >= innerHeight) return false;
    if (!point) return true;
    const map = document.querySelector('.react-flow__viewport').getBoundingClientRect();
    return Math.abs(map.x + point.x * map.width / innerWidth - innerWidth / 2) < 36
      && Math.abs(map.y + point.y * map.height / innerHeight - innerHeight / 2) < 80;
  }, { node: await marker.elementHandle(), point: expectedPoint });
  assert.equal(await activity.isVisible(), false, 'Show on map must not auto-open the activity');
  await capture('locate');
  await marker.focus();
  await marker.press('Enter');
  const open = button('Open lesson');
  const closeLesson = async () => {
    await activity.getByRole('paragraph').filter({ hasText: lesson.config.sections[0].example }).waitFor();
    await page.keyboard.press('Escape');
    await activity.waitFor({ state: 'hidden' });
  };
  if (!legacy && width === 390) {
    await open.or(activity).first().waitFor();
    await capture('selected');
    assert.equal(await activity.isVisible(), false, 'Phone still opens the lesson directly. Selected stop sheet missing.');
    await open.waitFor();
    await button('Place here').waitFor();
    await page.getByText(/Saved in your Discovery Journal/i).waitFor();
    assert.equal(await activity.isVisible(), false);
    for (const input of ['touch', 'keyboard']) {
      if (!await open.isVisible()) await marker.press('Enter');
      if (input === 'touch') await open.tap();
      else await open.press('Enter');
      await closeLesson();
      // A remounted sheet has a new button. Check the live control after each visit.
      try {
        await open.or(marker).and(page.locator(':focus')).waitFor({ timeout: 3000 });
        if (await open.isVisible()) assert.ok(await open.evaluate(node => node === document.activeElement));
      } catch (error) {
        if (error.name !== 'TimeoutError') throw error;
        const target = await page.evaluate(() => document.activeElement?.tagName);
        errors.push(input + ' · expected focus on Open lesson or the saved stop after Escape, found ' + target);
      }
    }
  } else {
    if (await open.isVisible()) await open.click();
    await closeLesson();
  }
  await capture('return');
  await page.goto(origin + '/' + worldURL + '?stop=' + baseline.modules[0].id);
  const reviewed = dialog(baseline.modules[0].title);
  await reviewed.getByRole('button', { name: 'Test your recall' }).waitFor();
  assert.doesNotMatch(await reviewed.innerText(), /AI generated|AI branch/i);
  await page.keyboard.press('Escape');
  await reviewed.waitFor({ state: 'hidden' });
  const after = await saved();
  assert.deepEqual(after.history, baseline.history);
  assert.deepEqual(after.modules, kept.modules);
  return check();
}

try {
  if (legacy) console.log('Legacy host · no selected-sheet or focus-return assertion');
  await exercise(390, 844, 'reject');
  await exercise(390, 844, 'cancel');
  await exercise(1366, 860, 'keep');
  await exercise(390, 844, 'keep');
} finally {
  await browser.close();
}
