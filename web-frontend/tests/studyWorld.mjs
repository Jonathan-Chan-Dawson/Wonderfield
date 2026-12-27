import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const sample = JSON.parse(readFileSync(new URL('../../expo/shared/minimax.json', import.meta.url), 'utf8'));

test('study maps restore semantic connections and preserve saved progress', async (t) => {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => server.close());
  const { makeWorld, restoreStudyMap, completeStudyModule } =
    await server.ssrLoadModule('/src/study/studyWorld.ts');
  const { statusOf } = await server.ssrLoadModule('/src/utils/world.ts');
  const expedition = {
    ...sample,
    connections: [
      ...sample.connections,
      { source: 'root', target: 'code', relationship: 'prerequisite' },
      { source: 'root', target: 'lab', relationship: 'related' },
    ],
  };
  const world = makeWorld({ expedition, origin: 'reviewed' }, 'minimax');
  assert.deepEqual(
    world.edges.map(({ id, ...edge }) => edge),
    expedition.connections,
  );
  assert.equal(new Set(world.edges.map((edge) => edge.id)).size, world.edges.length);
  assert.ok(new Set(world.modules.map((module) => module.position.y)).size > 2);
  assert.equal(
    new Set(world.modules.map((module) => JSON.stringify(module.position))).size,
    world.modules.length,
  );
  const status = (map, key) =>
    statusOf(
      map,
      map.modules.find((module) => module.id === key),
    );
  assert.equal(status(world, 'lab'), 'current');
  assert.equal(status(world, 'code'), 'locked');
  assert.strictEqual(completeStudyModule(world, 'code'), world);

  const completed = completeStudyModule(world, 'root');
  assert.equal(status(completed, 'code'), 'current');
  assert.equal(completed.history.length, 1);
  assert.equal(completed.history[0].xp, 10);
  assert.strictEqual(completeStudyModule(completed, 'root'), completed);

  const { editStop } = await server.ssrLoadModule('/src/study/studyWorld.ts');
  const edited = editStop(completed, 'root', 'My first prediction', 'Check the opponent');
  assert.equal(edited.modules[0].studyNote, 'Check the opponent');
  assert.equal(edited.expedition.expedition.modules[0].title, 'My first prediction');
  assert.strictEqual(edited.modules[1], completed.modules[1]);
  assert.strictEqual(edited.history, completed.history);
  assert.strictEqual(editStop(edited, 'root', '  ', ''), edited);

  const old = {
    ...completed,
    modules: completed.modules.map((module, index) => ({
      ...module,
      position: { x: index * 240, y: (index % 2) * 80 },
    })),
    edges: [{ id: 'saved-edge', source: 'root', target: 'code' }],
  };
  const restored = restoreStudyMap(old, expedition);
  assert.equal(restored.id, old.id);
  assert.deepEqual(restored.modules, completed.modules);
  assert.deepEqual(
    restored.edges.map(({ id, ...edge }) => edge),
    expedition.connections,
  );
  assert.equal(restored.edges.find((edge) => edge.relationship === 'prerequisite').id, 'saved-edge');
  assert.strictEqual(restored.history, old.history);

  const moved = {
    ...restored,
    modules: restored.modules.map((module) =>
      module.id === 'lab' ? { ...module, position: { x: 432, y: 347 } } : module,
    ),
  };
  assert.deepEqual(restoreStudyMap(moved, expedition), moved);
});
