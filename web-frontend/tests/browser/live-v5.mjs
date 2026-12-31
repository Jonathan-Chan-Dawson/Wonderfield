// Explicit opt-in. Two generation requests at most. Only use synthetic prompts on loopback.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
if (process.env.WONDERFIELD_LIVE_TEST !== 'yes') throw Error('Set WONDERFIELD_LIVE_TEST=yes to allow two provider requests.');
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173';
assert.match(origin,/^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
try {
  const page = await browser.newPage({viewport:{width:1366,height:880},reducedMotion:'reduce'});
  const generation = '/api/v1/worlds/generate';
  const calls = [];
  page.on('pageerror',e=>console.log(e.message));
  page.on('requestfailed',r=>{if(r.url().endsWith(generation)) console.log(r.failure()?.errorText);});
  const api = ['http://localhost:8000','http://127.0.0.1:8000'];
  await page.route('**/*',route=>{
    const req=route.request(), url=new URL(req.url());
    if(req.method()==='OPTIONS' && api.includes(url.origin)) return route.continue();
    if(req.method()==='GET' && (origin===url.origin || api.includes(url.origin))) return route.continue();
    if(req.method()==='POST' && api.includes(url.origin) && url.pathname===generation && calls.length<2) {
      calls.push(req.postDataJSON());
      return route.continue();
    }
    return route.abort();
  });
  page.setDefaultTimeout(15000);
  const button = name=>page.getByRole('button',{name,exact:true});
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0]);
  async function generate(name) {
    const result = page.waitForResponse(r=>r.url().endsWith(generation) && r.request().method()==='POST',{timeout:60000});
    await button(name).click();
    const r=await Promise.race([result,page.getByRole('alert').first().waitFor({timeout:60000}).then(async()=>{
      throw Error(await page.getByRole('alert').first().innerText());
    })]);
    console.log('Generation',r.status(),r.headers()['x-wonderfield-error'] ?? r.headers()['x-wonderfield-source']);
    assert.equal(r.status(),200);
    assert.equal(r.headers()['x-wonderfield-source'],'provider');
    const w=await r.json();
    console.log(w.title,w.modules.map(m=>m.title),w.modules[0].config.introduction);
    return w;
  }
  await page.goto(origin+'/#/create',{timeout:60000});
  await page.getByRole('button',{name:/Use Live AI/}).waitFor();
  await page.getByLabel('Learning prompt').fill('How did movable type reshape the circulation of pamphlets in early modern Europe?');
  await page.getByLabel('World size').selectOption('standard');
  await page.locator('.wf-customize summary').click();
  await button('Branching tree').click();
  await page.getByLabel('Topic branches').selectOption('2');
  await button('Preview plan').click();
  await page.locator('.wf-advanced > summary').click();
  await page.getByLabel('Learning level').selectOption('intermediate');
  assert.equal(calls.length,0);
  const course=await generate('Generate with AI');
  assert.equal(course.modules.length,6);
  assert.equal(course.plan.regions.length,2);
  assert.equal(course.difficulty,'intermediate');
  await button('Save and explore').click();
  await page.locator('.react-flow__node[data-id="idea-0"]').click();
  await button('Plant a Wonderseed').click();
  if(await button('Place here').count()) await button('Place here').click();
  const follow='How could censorship change which pamphlets survive in archives?';
  await page.locator('.wf-beacon-composer textarea').fill(follow);
  await page.getByRole('checkbox',{name:/Include .* in lesson preview/}).check();
  const before=await saved();
  const addition=await generate('Preview lesson');
  assert.equal(calls[1].focus.title,course.modules[0].title);
  assert.equal(addition.difficulty,'intermediate');
  await button('Keep here').click();
  await page.waitForFunction(q=>JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0].modules.at(-1).discovery===q,follow);
  await page.reload();
  await button('Field Kit').waitFor();
  const after=await saved();
  assert.equal(after.modules.at(-1).discoveryOrigin,'provider');
  assert.equal(after.modules.at(-1).title,addition.modules[0].title);
  assert.deepEqual(after.chart.plots.slice(0,before.chart.plots.length),before.chart.plots);
  assert.equal(calls.length,2);
  console.log('Live course, contextual Wonderseed and reload passed');
} finally { await browser.close(); }
