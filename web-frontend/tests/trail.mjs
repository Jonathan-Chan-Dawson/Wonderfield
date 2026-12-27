import assert from 'node:assert/strict';
import test from 'node:test';
import {trailLayout} from '../src/map/trailLayout.ts';

test('A road forks only for independent lesson and practice stops',()=>{
  const modules = ['overview','flashcards','overview','flashcards','quiz'].map((type,i)=>({key:'m'+i,type}));
  for (const narrow of [true,false]) {
    const fork = trailLayout({modules, connections:[]},narrow);
    assert.deepEqual(fork.links,[[0,1],[0,2],[1,3],[2,3],[3,4]]);
    for (const [i,a] of fork.points.entries()) {
      for(const b of fork.points.slice(i+1)) assert.ok(Math.abs(a.x-b.x)>=180||Math.abs(a.y-b.y)>=178);
    }
    const line = trailLayout({modules, connections:[{source:'m1',target:'m2',relationship:'prerequisite'}]},narrow);
    assert.deepEqual(line.links,[[0,1],[1,2],[2,3],[3,4]]);
  }
});
