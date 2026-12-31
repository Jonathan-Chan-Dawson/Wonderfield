// A simulated provider exercises extra formats and editing without transmitting content.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import fixture from '../tides.json' with { type:'json' };
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
const origin = process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173';
const page = await browser.newPage({viewport:{width:390,height:850},hasTouch:true,reducedMotion:'reduce'});
const button=name=>page.getByRole('button',{name,exact:true});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0]);
const calls=[];
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(15000);
await page.route('**/*',route=>{
  const req=route.request(), url=new URL(req.url());
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type',
    'Access-Control-Expose-Headers':'X-Wonderfield-Source','X-Wonderfield-Source':'provider'};
  if(req.method()==='OPTIONS') return route.fulfill({headers,status:200});
  if(url.pathname==='/health') return route.fulfill({headers,json:{mode:'provider',provider:'xkiro'}});
  if(req.method()==='POST' && url.pathname==='/api/v1/worlds/generate') {
    const body=req.postDataJSON();
    calls.push(body);
    const answer=structuredClone(fixture);
    if(body.activity) delete answer.plan;
    else {
      const quiz=body.focus.activity==='quiz';
      answer.modules[0]={key:'moon',type:body.focus.activity,title:quiz?'Moon check':'Moon terms',
        config:quiz ? {questions:[
          {prompt:'Which orbits Earth?',options:['Moon','Sun'],answer:0,explanation:'The Moon is our satellite.'},
          {prompt:'Which is a star?',options:['Moon','Sun'],answer:1,explanation:'The Sun shines by fusion.'}
        ]} : {cards:[{front:'Moon',back:'A satellite'},{front:'Sun',back:'A star'}]}};
    }
    return route.fulfill({headers,json:answer});
  }
  if(req.method()==='GET' && url.origin===origin) return route.continue();
  return route.abort();
});
try {
  for(const kind of ['quiz','flashcards']) {
    await page.goto(origin+'/#/beacon',{timeout:60000});
    await button('Choose a spot').click();
    await button('Place here').click();
    await page.locator('.wf-beacon-composer textarea').fill('Compare the Moon to the Sun in a '+kind);
    await page.getByText('More options',{exact:true}).click();
    await page.locator('.seed-count select').selectOption(kind);
    await button(kind==='quiz'?'Preview quiz':'Preview cards').click();
    await button('Keep here').click();
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem('wonderfield.worlds.v1'))[0].expedition.expedition.modules.at(-1).type===k,kind);
    await page.reload();
    await button('Field Kit').waitFor();
    assert.equal((await saved()).expedition.expedition.modules.at(-1).type,kind);
  }
  const before=await saved();
  const first=before.expedition.expedition.modules[0];
  await page.goto(origin+'/#/world/'+before.id+'?stop='+first.key+'&study=1');
  await page.getByText('Refine activity',{exact:false}).first().click();
  await page.getByText('Regenerate with AI',{exact:true}).click();
  await button('Generate replacement').click();
  await button('Replace this activity').waitFor();
  assert.deepEqual((await saved()).expedition.expedition.modules[0],first);
  await button('Replace this activity').click();
  await button('Undo activity edit').waitFor();
  const after=await saved();
  assert.equal(after.modules[0].regenerated,true);
  assert.equal(after.expedition.expedition.modules[0].config.introduction,fixture.modules[0].config.introduction);
  assert.deepEqual(after.chart,before.chart);
  await button('Undo activity edit').click();
  assert.equal((await saved()).modules[0].regenerated,false);
  assert.deepEqual((await saved()).expedition.expedition.modules[0],first);
  assert.deepEqual(calls.map(c=>c.focus?.activity ?? c.activity),['quiz','flashcards','overview']);
  assert.deepEqual(errors,[]);
  console.log('Phone Wonderseed quiz, cards, reload, AI replacement and undo passed with fixtures');
} catch(e) {
  console.log(errors,(await page.locator('body').innerText()).slice(-520));
  throw e;
} finally {await browser.close();}
