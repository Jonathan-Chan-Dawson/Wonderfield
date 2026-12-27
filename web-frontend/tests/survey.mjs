import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => server.close());
const { isSummerDraft, matchesActivity, surveyPreview } = await server.ssrLoadModule(
  '/src/world/SurveyPreview.tsx',
);
const { makeWorld, completeStudyModule, editStop } = await server.ssrLoadModule('/src/study/studyWorld.ts');
const { frontierGate } = await server.ssrLoadModule('/src/map/generation/chart.ts');
const { reviewed } = await server.ssrLoadModule('/src/services/reviewed.ts');
const { applyPatch, revision, undoPatch } = await server.ssrLoadModule('/src/world/patch.ts');
const addition = JSON.parse(readFileSync(new URL('tides.json', import.meta.url)));
const world = makeWorld(reviewed('space', 'full'), 'space');
const anchor = world.modules.find((m) => frontierGate(world.chart, m.id));
const patch = {
  anchorId: anchor.id,
  worldId: world.id,
  baseRevision: 0,
  requestId: 'b-survey-test',
  change: { kind: 'expand', addition, question: 'When is moonrise?' },
};

test('a beacon shows one requested activity on the exact reserved landing and preserves prior work', () => {
  const before = JSON.stringify(world);
  const projected = surveyPreview(world, patch, true);
  assert.equal(JSON.stringify(world), before);
  const { q, r } = frontierGate(world.chart, anchor.id);
  assert.deepEqual(projected.chart.plots.at(-1), { q, r, id: patch.requestId });
  assert.equal(projected.modules.length, world.modules.length + 1);
  assert.deepEqual(projected.history, world.history);
  const restored = JSON.parse(JSON.stringify(projected));
  assert.equal(surveyPreview(restored, patch, true), undefined);
  assert.equal(surveyPreview({ ...world, id: 'different' }, patch, true), undefined);
  assert.deepEqual(undoPatch(restored).modules, world.modules);
  assert.equal(surveyPreview({ ...world, chart: { ...world.chart, frontier: [] } }, patch, true), undefined);
});

test('preview, cancel, reload and undo keep independent evidence, notes and section order', () => {
  const start = world.modules[0];
  const scored = completeStudyModule(world, start.id, 67);
  assert.equal(scored.modules[0].mastery.firstScore, 67);
  const kept = surveyPreview(scored, patch, true);
  const original = kept.expedition.expedition.modules[0];
  assert.equal(original.type, 'overview');
  const local = editStop(kept, start.id, start.title, 'A private observation');
  const intro = {
    ...patch,
    requestId: 'b-local-revision',
    baseRevision: revision(kept),
    anchorId: start.id,
    change: { kind: 'intro', body: 'A shorter opening.' },
  };
  assert.equal(applyPatch(local, intro), local, 'ignore stale proposals after a local edit');
  const fresh = { ...intro, baseRevision: revision(local) };
  const after = applyPatch(local, fresh);
  assert.equal(local.expedition.expedition.modules[0].config.introduction, original.config.introduction);
  assert.equal(after.expedition.expedition.modules[0].config.introduction, fresh.change.body);
  assert.deepEqual(after.expedition.expedition.modules[0].config.sections, original.config.sections);
  assert.equal(after.chart, local.chart);
  const newer = editStop(after, start.id, start.title, 'A second observation');
  const restored = undoPatch(JSON.parse(JSON.stringify(newer)));
  assert.deepEqual(restored.expedition.expedition.modules, local.expedition.expedition.modules);
  assert.deepEqual(restored.chart, kept.chart);
  assert.deepEqual(restored.history, scored.history);
  assert.deepEqual(restored.modules[0].mastery, scored.modules[0].mastery);
  assert.equal(restored.modules[0].studyNote, 'A second observation');
  assert.equal(restored.modules.at(-1).discovery, patch.change.question);
  assert.equal(applyPatch(restored, fresh), restored);
});

test('a single-word summer draft is ambiguous, scenery changes never add a lesson', () => {
  assert.equal(isSummerDraft(' Summer? '), true);
  assert.equal(isSummerDraft('Why does summer happen?'), false);
  assert.equal(isSummerDraft('Summertime poetry'), false);
  const local = surveyPreview(world, { ...patch, change: { kind: 'region', biome: 'desert' } }, true);
  assert.equal(local.expedition.expedition.plan.regions[0].biome, 'desert');
  assert.deepEqual(local.expedition.expedition.modules, world.expedition.expedition.modules);
  assert.deepEqual(local.chart, world.chart);
  assert.deepEqual(local.history, world.history);
});

test('mismatched, multiple and unplanned modules cannot masquerade as a valid proposal', () => {
  assert.equal(matchesActivity(addition, 'overview'), true);
  assert.equal(matchesActivity(addition, 'quiz'), false);
  assert.equal(matchesActivity({ ...addition, plan: undefined }, 'overview'), false);
  assert.equal(
    matchesActivity({ ...addition, modules: [...addition.modules, ...addition.modules] }, 'overview'),
    false,
  );
});
