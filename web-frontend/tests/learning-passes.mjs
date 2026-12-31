import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const vite = await createServer({configFile:false, esbuild:{jsx:'automatic'},server:{middlewareMode:true,ws:false,hmr:false}});
after(() => vite.close());
const { countingFrames, track, probe, boards, treeTrace } = await vite.ssrLoadModule('/src/activities/learningCases.ts');
const { parseReview, reviewKey } = await vite.ssrLoadModule('/src/study/ReviewTools.tsx');
const { catalog } = await vite.ssrLoadModule('/src/study/library.ts');
const { PracticeShelf } = await vite.ssrLoadModule('/src/study/PracticeShelf.tsx');
const { examples } = await vite.ssrLoadModule('/src/data/reviewed/learningExamples.ts');
const { subjectFor } = await vite.ssrLoadModule('/src/study/SubjectPractice.tsx');
test('subject tools use only matching overview anchors on V5 topic routes',()=>{
  const plan = {id:'w-hub-42',regions:[
    {id:'home',title:'History',conceptIds:['relay']},
    {id:'topic-0',title:'History',conceptIds:['read','cards']},
    {id:'topic-1',title:'Physics',conceptIds:['motion']},
  ]};
  assert.equal(subjectFor(plan,'read'),'History');
  assert.equal(subjectFor(plan,'motion'),'Physics');
  assert.equal(subjectFor(plan,'relay'),undefined);
  assert.equal(subjectFor(plan,'cards'),undefined);
  assert.equal(subjectFor({...plan,id:'legacy'},'read'),undefined);
  assert.equal(subjectFor(undefined,'read'),undefined);
});

test('prepared loop frames stop after the configured additions', () => {
  assert.equal(countingFrames(2,3,4).at(-1).total,14);
  for (let s=0;s<=5;s++) for(let d=1;d<=3;d++) for(let n=1;n<=6;n++){
    const frames = countingFrames(s,d,n);
    assert.equal(frames.filter(f=>f.line===3).length,n);
    assert.equal(frames.at(-1).total,s+d*n);
  }
  assert.throws(()=>countingFrames(6,1,2));
  assert.throws(()=>countingFrames(1,1,1.5));
});
test('motion uses metres and the correct reference frame',()=>{
  assert.equal(track(3,4),12);
  assert.equal(track(3,8),24);
  assert.deepEqual(probe(3,2),{fixed:6,ship:0});
  assert.deepEqual(probe(4,2),{fixed:8,ship:2});
  assert.throws(()=>probe(5,2));
  assert.throws(()=>track(3,NaN));
});
test('trace computes both replies, ties, and independent trees',()=>{
  const guarantees = board => treeTrace(board).map(line=>line[1]);
  assert.deepEqual(guarantees([8,2,4,6]),[2,4,4]);
  assert.deepEqual(guarantees([8,4,4,6]),[4,4,4]);
  assert.deepEqual(guarantees([8,5,4,6]),[5,4,5]);
  assert.deepEqual(boards.map(guarantees),[[3,2,3],[1,3,3]]);
});
test('bookmarks cannot resume unknown cards, duplicate cards or revealed answers',()=>{
  assert.equal(reviewKey([{front:'private',back:'guess'}]),undefined);
  assert.ok(reviewKey(catalog[0].module.config.cards));
  for(const bad of ['[1,1]','[]','[3]','[null]','invalid','[-1]','[0.5]']) assert.equal(parseReview(bad,3),undefined);
  assert.deepEqual(parseReview('[2,0]',3),{pending:[{index:2,returning:true},{index:0,returning:true}],revealed:false});
});
test('independent library renders reviewed activities without provider or world',()=>{
  const view=requested=>renderToStaticMarkup(createElement(PracticeShelf,{requested}));
  assert.match(view('minimax'),/Check prediction/);
  assert.match(view('bank'),/Willows line/);
  assert.match(view('Two observers'),/From the ship/);
  assert.match(view('Counting loop'),/range\(4\)/);
  for(const [name,cases] of Object.entries(examples)){
    assert.ok(view(name).includes(cases[0][0]));
    for(const [q,a,b,why] of cases) {assert.notEqual(a,b);assert.ok(q && why);}
  }
});
