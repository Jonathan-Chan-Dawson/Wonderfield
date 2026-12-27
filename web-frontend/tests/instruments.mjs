import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import tides from './tides.json' with { type: 'json' };

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const { default: Study } = await server.ssrLoadModule('/src/study/Study.tsx');
const { instrument } = await server.ssrLoadModule('/src/study/Instrument.tsx');
const { orbitYears, referenceEntries } = await server.ssrLoadModule('/src/study/StudyTools.tsx');
const { BIOME_KEYS, parseExpedition } = await server.ssrLoadModule('/src/services/expedition.ts');
const { reviewed } = await server.ssrLoadModule('/src/services/reviewed.ts');

function view(module, plan) {
  return renderToStaticMarkup(createElement(Study, { module, plan, done: false, onDone: assert.fail }));
}

test('fourteen climate plates preserve the validated lesson and legacy path', () => {
  for (const biome of BIOME_KEYS) {
    const data = structuredClone(tides);
    data.plan.regions[0].biome = biome;
    const { modules, plan } = parseExpedition(data);
    const html = view(modules[0], plan);
    assert.ok(html.includes('data-biome="' + biome + '"'));
    assert.ok(html.includes(modules[0].config.sections[0].body));
    assert.ok(instrument(modules[0], plan).plate);
  }
  assert.match(view(tides.modules[0]), /data-biome="meadow"/);
});

test('arbitrary subject routes use authored, ungraded instruments with no executable content', () => {
  const examples = [
    ['The history of stained glass', 'Compare the evidence'],
    ['Oral poetry', 'Change the narrator'],
    ['Planetary orbits', 'Try the orbital clock'],
    ['Meet Python', 'Trace a program by hand'],
  ];
  for (const [title, action] of examples) {
    const data = structuredClone(tides);
    data.modules[0].title = title;
    const html = view(parseExpedition(data).modules[0]);
    assert.ok(html.includes(action));
    assert.doesNotMatch(html, /<script/i);
  }
  assert.equal(orbitYears(1), 1);
  assert.equal(orbitYears(4), 8);
  assert.equal(orbitYears(2).toFixed(2), '2.83');
});

test('glossary entries retain their source, with no answers pulled from quizzes', () => {
  const { modules } = reviewed('space', 'full').expedition;
  const entries = referenceEntries(modules);
  const entry = entries.find((x) => x.term === 'Orbit');
  assert.ok(entry.source.includes('Flashcards'));
  assert.ok(entry.body.includes('path'));
  assert.deepEqual(referenceEntries(modules.filter((m) => m.type === 'quiz')), []);
});
