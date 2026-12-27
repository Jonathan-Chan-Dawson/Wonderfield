// Exercise the real Vite request, FastAPI app and rendered answer without any provider.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-background-networking'],
});
const origin = (process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173');
const trace = [];
// Only JSON travels over stdin. The API's completion dependency has no network path.
const localApi = String.raw`
import json, sys
from fastapi.testclient import TestClient
from backend.main import create_app
case = json.load(sys.stdin)
calls = []
async def fake(instructions, body, schema):
    calls.append(dict(instructions=instructions, body=body, kind=schema["properties"]["type"]["const"]))
    return json.dumps(case["reply"])
with TestClient(create_app(complete=fake)) as app:
    if case.get('schema'):
        print(json.dumps(app.get('/openapi.json').json()))
        sys.exit(0)
    response = app.post("/api/v1/worlds/generate", json=case["request"])
assert len(calls) == 1
print(json.dumps(dict(status=response.status_code, data=response.json(), call=calls[0],
    source=response.headers.get("X-Wonderfield-Source"), error=response.headers.get("X-Wonderfield-Error"))))
`;

function fixture(input) {
  return JSON.parse(
    execFileSync(process.env.WONDERFIELD_TEST_PYTHON || 'python', ['-B', '-c', localApi], {
      cwd: fileURLToPath(new URL('../../../', import.meta.url)),
      encoding: 'utf8',
      timeout: 30000,
      env: { ...process.env, PYTHONUTF8: '1', WONDERFIELD_PROVIDER: 'reviewed' },
      input: JSON.stringify(input),
    }),
  );
}
const schema = fixture({ schema: true });
async function exercise(width) {
  const session = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 860 },
    hasTouch: width < 400,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const page = await session.newPage();
  page.setDefaultTimeout(20000);
  // Keep Vite reloads out of an in-flight cancellation test.
  await page.routeWebSocket(origin.replace(/^http/, 'ws') + '/**', () => {});
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let reply, delay;
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Expose-Headers': 'X-Wonderfield-Source, X-Wonderfield-Error',
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 200, headers });
    if (url.hostname.startsWith('fonts.')) return route.abort();
    if (url.pathname === '/openapi.json') return route.fulfill({ headers, json: schema });
    if (url.pathname === '/health') return route.fulfill({ headers, json: { mode: 'provider' } });
    if (url.origin === origin && request.method() === 'GET' && !url.pathname.startsWith('/api/'))
      return route.continue();
    if (url.pathname !== '/api/v1/worlds/generate' || request.method() !== 'POST' || !reply) {
      errors.push('Unexpected request ' + url.pathname);
      return route.abort();
    }
    const body = request.postDataJSON();
    const result = fixture({ request: body, reply });
    reply = undefined;
    trace.push({ body, ...result });
    if (delay) await delay;
    if (result.source) headers['X-Wonderfield-Source'] = result.source;
    if (result.error) headers['X-Wonderfield-Error'] = result.error;
    return route.fulfill({ headers, status: result.status, json: result.data });
  });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const screen = page.getByRole('dialog', { name: 'Discover' });
  const field = screen.getByLabel('Follow-up question');
  await page.goto(origin + '/#/beacon');
  await button('Choose a spot').click();
  await button('Cancel').click();
  const snap = async (name) => {
    if (process.env.WONDERFIELD_CAPTURE_DIR)
      await page.screenshot({
        path: process.env.WONDERFIELD_CAPTURE_DIR + '/' + name + '-' + width + '.png',
      });
  };
  const settingsDialog = page.getByRole('dialog', { name: 'Settings' });
  const customize = async () => {
    await button('Settings').click();
    await settingsDialog.getByRole('button', { name: 'Infinity', exact: true }).click();
    await settingsDialog.locator('summary').first().press('Enter');
  };
  const axis = (name) => settingsDialog.getByRole('combobox', { name });
  const saved = () => page.evaluate(() => localStorage.getItem('wonderfield.worlds.v1'));
  const initial = await saved();
  await customize();
  await axis('Teaching approach').selectOption('guided');
  assert.equal(await axis('Personality').inputValue(), 'curious');
  await axis('Personality').selectOption('warm');
  assert.equal(await axis('Teaching approach').inputValue(), 'guided');
  await settingsDialog.getByText('More options', { exact: true }).click();
  await axis('Challenge').selectOption('challenging');
  await axis('Creative freedom').selectOption('imaginative');
  await axis('Explanation length').selectOption('brief');
  await page.keyboard.press('Escape');
  await page.reload();
  await customize();
  assert.equal(await axis('Personality').inputValue(), 'warm');
  assert.equal(await axis('Teaching approach').inputValue(), 'guided');
  await settingsDialog.getByText('Local example').scrollIntoViewIfNeeded();
  await snap('settings');
  // Ordinary map entry refreshes its timestamp. Discovery itself must write nothing.
  const before = await saved();
  const contents = (value) => JSON.parse(value).map((world) => ({ ...world, lastOpenedAt: undefined }));
  assert.deepEqual(contents(before), contents(initial));
  await page.keyboard.press('Escape');
  await button('Wonder Beacon').click();
  await button('Ask a question').click();
  await field.waitFor();
  const base = trace.length;
  const answer = (introduction, example = 'Compare two lamps behind a single pane.') => ({
    key: 'answer',
    title: 'Explanation',
    type: 'overview',
    config: {
      introduction,
      sections: [{ heading: 'Check', body: 'Compare two possible explanations.', example }],
    },
  });
  const intro = 'Blue glass transmits more blue light than red light.';
  const prompt = 'Why does light pass through blue glass?';
  await field.fill(prompt);
  assert.equal(trace.length, base);
  reply = answer(intro);
  await button('Ask AI').click();
  await screen.getByText(intro, { exact: true }).waitFor();
  assert.equal(trace.length, base + 1);
  assert.equal(trace.at(-1).body.activity, 'overview');
  assert.equal(trace.at(-1).body.move, null);
  assert.ok(!('focus' in trace.at(-1).body));
  const { call } = trace.at(-1);
  assert.deepEqual(call.body.guide, {
    style: 'coach',
    humor: false,
    approach: 'guided',
    tone: 'warm',
    challenge: 'challenging',
    creativity: 'imaginative',
    length: 'brief',
  });
  for (const term of [
    'optional question',
    'friendly language',
    'second inference',
    'novel hypothetical',
    'Preferred depth: brief',
  ])
    assert.ok(call.instructions.includes(term), term);
  const repair = screen.getByRole('region', { name: 'Explanation options' });
  const request = () => button('Request AI explanation').click();
  await button('Try another explanation').press('Enter');
  assert.equal(trace.length, base + 1);
  assert.equal(await repair.getByLabel('Include this excerpt').inputValue(), intro);
  await button('Request AI explanation').scrollIntoViewIfNeeded();
  await snap('retry');
  // A late valid reply after cancellation must not take over the next request.
  let release;
  delay = new Promise((resolve) => {
    release = resolve;
  });
  reply = answer('Late response.');
  await request();
  await button('Cancel request').click();
  assert.equal(trace.length, base + 2);
  release();
  delay = undefined;
  reply = answer('');
  await request();
  await repair.getByRole('alert').waitFor();
  assert.equal(await repair.getByLabel('Include this excerpt').inputValue(), intro);
  reply = answer('A blue lamp sends blue light through this filter.');
  await request();
  await Promise.race([button('Try a different approach').waitFor(), repair.getByRole('alert').waitFor()]);
  assert.equal(
    await repair.getByRole('alert').count(),
    0,
    JSON.stringify([width, trace.at(-1).status, errors]),
  );
  await button('Try a different approach').click();
  assert.equal(trace.at(-1).call.body.strategy, 'example');
  assert.match(trace.at(-1).call.instructions, /one concrete instance/);
  assert.equal(await repair.getByRole('combobox', { name: 'Approach' }).inputValue(), 'step');
  reply = answer('Start by identifying the colors in the incoming light.');
  await request();
  await button('Start with a simpler idea').click();
  assert.equal(trace.at(-1).call.body.strategy, 'step');
  assert.match(trace.at(-1).call.instructions, /first missing prerequisite/);
  await button('Remove excerpt').click();
  await repair.getByLabel('What to focus on or correct').fill('');
  reply = answer('Compare red and blue lamps behind the same glass.');
  await request();
  await button('Done').waitFor();
  assert.equal(trace.at(-1).call.body.strategy, 'contrast');
  assert.match(trace.at(-1).call.instructions, /Compare two cases/);
  assert.ok(!('context' in trace.at(-1).call.body));
  assert.ok(!/Late response/.test(await screen.innerText()));
  assert.ok(trace.slice(base).every((entry) => entry.call.body.prompt === prompt));
  await button('Done').click();
  await button('Ask a follow-up').click();
  const context = screen.getByLabel('Selected context', { exact: true });
  assert.equal(await context.inputValue(), prompt + '\nPrevious answer: ' + intro);
  await button('Remove context').click();
  await screen.getByLabel('Result').selectOption('hint');
  const problem = 'Find x when 3x + 5 = 20.';
  await field.fill(problem);
  reply = answer('What can you undo first?', 'The answer is 5.');
  await button('Get hint').click();
  await screen.getByRole('alert').waitFor();
  assert.equal(await field.inputValue(), problem);
  assert.ok(!(await screen.innerText()).includes('The answer is 5.'));
  const hint = 'Which operation would undo the addition?';
  reply = answer(hint, 'Try undoing a smaller addition first.');
  await button('Get hint').click();
  await screen.getByText(hint, { exact: true }).waitFor();
  await button('Check my thinking').click();
  await button('I followed a rule').click();
  reply = answer('Try isolating the term containing the unknown.');
  await button('Request another AI hint').click();
  await button('Done').waitFor();
  assert.equal(trace.at(-1).call.body.prompt, 'Hint only: ' + problem);
  assert.equal(trace.at(-1).call.body.strategy, 'step');
  assert.ok(!('guide' in trace.at(-1).call.body));
  assert.match(trace.at(-1).call.instructions, /stop before the result/);
  await button('Done').scrollIntoViewIfNeeded();
  await snap('hint');
  await button('Done').click();
  await button('Ask a follow-up').click();
  const excerpt = problem + '\nPrevious hint: ' + hint;
  assert.equal(await context.inputValue(), excerpt);
  await field.fill('Another hint please.');
  reply = answer('What happens if you do that on both sides?');
  await button('Get hint').click();
  await screen.getByText('What happens if you do that on both sides?', { exact: true }).waitFor();
  assert.deepEqual(trace.at(-1).call.body, {
    path: 'quick',
    activity: 'overview',
    prompt: 'Another hint please.',
    context: excerpt,
  });
  assert.equal(trace.length, base + 10);
  // Simulate another settings view changing the permission with the dialog still open.
  const settings = await page.context().newPage();
  await settings.route('**/*', (route) =>
    route
      .request()
      .url()
      .startsWith(origin + '/') && route.request().method() === 'GET'
      ? route.continue()
      : route.abort(),
  );
  await settings.goto(origin + '/#/beacon');
  await settings.evaluate(() =>
    localStorage.setItem('wonderfield.preferences.v1', JSON.stringify({ liveAI: false })),
  );
  await settings.close();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('button')).some(
      (el) => el.textContent.includes('Get hint') && el.disabled,
    ),
  );
  await page.keyboard.press('Escape');
  assert.ok((await saved()) === before, 'Discover changed the saved world');
  await customize();
  await button('Restore teaching defaults').click();
  assert.equal(await axis('Teaching approach').inputValue(), 'adaptive');
  assert.equal(await axis('Personality').inputValue(), 'curious');
  await page.keyboard.press('Escape');
  await page.reload();
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem('wonderfield.preferences.v1')).liveAI),
    false,
  );
  await page.goto(origin + '/#/study');
  await button('Ask a question').click();
  await page.getByRole('dialog').getByRole('textbox').fill('define entropy');
  assert.equal(await button('Ask live AI').isDisabled(), true);
  await page.goto(origin + '/#/create');
  assert.equal(await page.locator('option[value="ai"]').evaluate((option) => option.disabled), true);
  assert.equal(trace.length, base + 10);
  assert.deepEqual(errors, []);
  console.log(
    width,
    trace.length - base,
    'explicit requests',
    'Answer, hint rejection, retry, context and AI Off passed with FastAPI fixtures',
  );
  await session.close();
}
try {
  for (const w of [320, 390, 1366]) await exercise(w);
} finally {
  await browser.close();
}
