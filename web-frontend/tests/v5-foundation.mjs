import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createServer } from 'vite';
import settings from './levels.json' with { type: 'json' };
import instruments from './instruments.json' with { type: 'json' };
import courseRequest from './course-v5.json' with { type: 'json' };

const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false } });
after(() => vite.close());
const load = path => vite.ssrLoadModule('/src/' + path + '.ts');
const { reviewed } = await load('services/reviewed');
const { makeWorld, completeStudyModule } = await load('study/studyWorld');
const { progressOf } = await load('utils/world');
const { seedAddition } = await load('services/wonderseed');
const { seedSite, suggestion } = await load('world/seeds');
const { applyPatch, revision } = await load('world/patch');
const { familyOf, regionsFor, landmarkFor, families } = await load('map/generation/regions');
const { branching } = await load('world/routes');
const { fromReading, fromWords, inquiry, inquiryRoute, wordSample } = await load('world/localStudy');
test('passages stay local and cards stay with the nearest overview', () => {
  const readings = Array.from({length:20},(_,i)=>'Passage '+i+' is the original source text.');
  const result = fromReading(readings.join('\n\n'));
  assert.equal(result.origin,'local');
  assert.equal(result.expedition.modules.at(-1).config.cards.at(-1).back,readings.at(-1));
  assert.throws(()=>fromReading('z'.repeat(601)));
  assert.throws(()=>fromReading('<script>'));
  assert.throws(()=>fromReading(readings.join('\n\n')+'\n\nToo many'));
  const poetry=branching(reviewed('poetry','full'),'poetry');
  assert.deepEqual(poetry.expedition.plan.regions.at(-1).conceptIds,['compare','transfer']);
});
const { parseExpedition, goals } = await load('services/expedition');
const { milestones, restoration } = await load('world/missions');
const { refineActivity } = await load('activities/refine');
test('topic shapes, fresh suggestions and anchored practice inherit the host environment', async () => {
  const {seedQuestion} = await load('world/seeds');
  const {siteFamily} = await load('map/generation/regions');
  const {coversPrompt} = await load('services/reviewed');
  assert.equal(coversPrompt('How does poetry affect bat navigation?', reviewed('poetry','full')),false);
  const prompt = courseRequest.prompt;
  const result = branching(reviewed('space','full'),prompt,{shape:'tree', branches:courseRequest.topics,
    biome:'frost', story:true, sequential:false});
  const w = makeWorld({...result, origin:'provider'},prompt);
  const region=result.expedition.plan.regions[1];
  const anchorId=region.conceptIds[0];
  assert.ok(seedQuestion(w,anchorId).includes(region.title));
  const addition = seedAddition(inquiry('How does poetry connect to the orbit?'),w.chart.seed,'mirror');
  const next = applyPatch(w,{worldId:w.id,requestId:'b-history',anchorId,baseRevision:0,change:{
    kind:'expand',question:'How does poetry connect to the orbit?',addition,beacon:seedSite(w,anchorId),practice:true}});
  const regions=next.expedition.expedition.plan.regions;
  assert.equal(regions.at(-1).biome,'frost');
  for (const m of next.modules.slice(-2)) assert.equal(siteFamily(next,regions,m.id),siteFamily(w,regions,anchorId));
  const quiz=w.modules.find(m=>m.id===region.conceptIds[2]);
  quiz.completed=true;
  quiz.mastery={firstScore:100,reviewAt:new Date().toISOString()};
  const evidence = () => milestones(w).evidence.find(r=>r.id===region.id);
  assert.equal(evidence().passed,1);
  assert.equal(evidence().independent,0);
  quiz.mastery.independent=true;
  assert.equal(evidence().independent,1);
});
test('refinements preserve saved identities, first evidence and notes and reject stale edits', () => {
  for (const prompt of ['poetry','Python','minimax']) {
    let w = makeWorld(branching(reviewed(prompt,'full'),prompt),prompt);
    const item = w.expedition.expedition.modules.find(m => m.type === 'quiz');
    const entry = w.modules.find(m => m.id === item.key);
    entry.studyNote = 'Keep my example';
    entry.mastery = {firstScore:75, independent:true, reviewAt:new Date().toISOString()};
    const draft = structuredClone(item);
    draft.config.questions[0].explanation = 'Read the two conditions together.';
    const revised = refineActivity(w,item,draft);
    assert.equal(revised.chart,w.chart);
    assert.equal(revised.modules.find(m=>m.id===item.key).studyNote,entry.studyNote);
    assert.deepEqual(revised.modules.find(m=>m.id===item.key).mastery,entry.mastery);
    assert.equal(refineActivity(revised,item,draft),revised);
    assert.deepEqual(refineActivity(revised,draft,item,false).expedition.expedition.modules,w.expedition.expedition.modules);
  }
});
test('generated lessons select trusted instruments only', () => {
  const e = reviewed('poetry','quick').expedition;
  for (const lab of instruments.valid) {
    e.modules[0].config.lab = lab;
    assert.equal(parseExpedition(e).modules[0].config.lab,lab);
  }
  for (const lab of instruments.invalid) {
    e.modules[0].config.lab = lab;
    assert.throws(() => parseExpedition(e));
  }
});
test('rewards are automatic, distinct and replay safe even on a short route', () => {
  for (const topic of ['poetry','Python','space']) {
    let world = makeWorld(reviewed(topic, 'quick'),topic);
    const saved = JSON.stringify(world.chart);
    for (const [i,m] of world.modules.entries()) {
      world = completeStudyModule(world,m.id);
      const earned = milestones(world);
      world = JSON.parse(JSON.stringify(completeStudyModule(world,m.id)));
      assert.deepEqual(milestones(world), earned);
      assert.equal(earned.fragments, i+1);
      assert.equal(restoration(world,'Standard',[]).count,i+1);
      assert.equal(restoration(world,'Off',[]).active,false);
      assert.equal(restoration(world,'Subtle',[]).active,false);
    }
    assert.equal(restoration(world,'Chaos',[]).restored,true);
    assert.equal(milestones(world).awake,true);
    assert.equal(JSON.stringify(world.chart),saved);
  }
});

test('teaching levels survive replanning and must match the plan', () => {
  for (const {level,goal} of settings) {
    assert.ok(goals.includes(goal));
    const result = reviewed('poetry', 'full');
    result.expedition.difficulty = result.expedition.plan.level = level;
    const rebuilt = branching(result,'poetry');
    assert.equal(rebuilt.expedition.plan.level,level);
    assert.throws(() => parseExpedition({...rebuilt.expedition,difficulty:'invalid'}));
  }
});
test('vocabulary groups preserve every definition, example and answer', () => {
  const result = branching(fromWords(wordSample), 'Vocabulary');
  assert.equal(result.expedition.plan.regions.length, 3);
  for (const group of result.expedition.plan.regions.slice(1)) {
    const [overview,cards,quiz] = group.conceptIds.map(key => result.expedition.modules.find(m => m.key === key));
    assert.equal(cards.config.cards.length, 2);
    quiz.config.questions.forEach((q,i) => {
      assert.equal(q.options[q.answer],cards.config.cards[i].front);
      assert.equal(q.explanation,overview.config.sections[i].example);
    });
  }
  assert.throws(() => fromWords('same = one\nsame = two'));
  assert.throws(() => fromWords('one = <script>\ntwo = hello'));
});
for (const [prompt, follow] of [
  ['How did oral testimony shape the archive of a migration?', 'Which witnesses are absent from the surviving sources?'],
  ['How does urban noise affect bat navigation and city zoning?', 'Compare traffic measurements with echolocation recordings.'],
]) test('unfamiliar questions stay explicit in offline exercises · ' + prompt, () => {
  assert.equal(reviewed(prompt, 'full'), undefined);
  const result = branching(inquiryRoute(prompt, 'full'), prompt);
  const w = makeWorld(result, prompt);
  assert.equal(w.expedition.origin, 'local');
  const anchorId = w.modules[1].id;
  const saved = JSON.parse(JSON.stringify(applyPatch(w, {
    worldId:w.id, requestId:'b-new', baseRevision:0, anchorId,
    change:{kind:'expand', question:follow, authored:true, addition:seedAddition(inquiry(follow),w.chart.seed,'meadow'),
      beacon:seedSite(w,anchorId)},
  })));
  assert.equal(saved.modules.at(-1).discovery, follow);
  assert.equal(saved.expedition.expedition.modules.at(-1).config.sections[0].heading, follow);
  assert.deepEqual(saved.chart.plots.slice(0,w.chart.plots.length),w.chart.plots);
});

const prompts = {
  lexicon: 'How do line breaks affect poetry?',
  plane: 'How does slope change a line?',
  wilds: 'How do food chains affect ecosystems?',
  frontier: 'Why do planets stay in orbit?',
  machine: 'Teach me loops in Python',
  ancient: 'How do historians check primary sources?',
  republic: 'Why do prices rise after a poor harvest?',
  dreams: 'How do painters use perspective?',
};
for (const [family, prompt] of Object.entries(prompts)) {
  test('V5 offline route, planted question and reload · ' + family, () => {
    for (const path of ['quick', 'full']) {
      const result = reviewed(prompt, path);
      const first = makeWorld(result, prompt);
      const anchor = first.modules[0].id;
      const region = regionsFor(result.expedition, first.chart.seed)[0];
      assert.equal(familyOf(region.biome, region, first.title), family);
      const expanded = branching(result, prompt).expedition;
      for (const area of regionsFor(expanded, first.chart.seed)) {
        assert.equal(area.biome, region.biome);
        assert.equal(familyOf(area.biome, area, expanded.title), family);
        assert.equal(landmarkFor('flashcards', family, false), families[family].landmark);
      }
      const w = completeStudyModule(first, anchor, 74);
      const preset = suggestion(w, anchor);
      const beacon = seedSite(w, anchor);
      assert.ok(beacon);
      assert.ok(preset);
      const patch = { requestId: 'b-plant', worldId: w.id, baseRevision: revision(w), anchorId: anchor,
        change: { kind: 'expand', authored: true, addition: seedAddition(preset, w.chart.seed, region.biome),
          practice: true, beacon, question: preset.question } };
      const saved = JSON.parse(JSON.stringify(applyPatch(w, patch)));
      assert.equal(saved.modules.length, w.modules.length + 2);
      assert.deepEqual(saved.modules.at(-2).beacon, beacon);
      assert.equal(saved.modules.at(-2).discoveryOrigin, 'authored');
      assert.ok(saved.expedition.expedition.plan.regions.every(r => r.biome === region.biome));
      assert.equal(saved.modules[0].mastery.firstScore, 74);
      assert.deepEqual(progressOf(saved), progressOf(w));
      assert.equal(applyPatch(saved, patch), saved);
      for (const p of w.chart.plots) assert.deepEqual(saved.chart.plots.find(n => n.id === p.id), p);
    }
  });
}
