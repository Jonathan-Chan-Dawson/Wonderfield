import test from 'node:test';
import assert from 'node:assert/strict';
import { chart, key, neighbors, project } from './chart.ts';

const shapes = ['archipelago', 'journey', 'tree', 'hub'];
function network(shape, count) {
  const regions = [{id: 'home', conceptIds: ['relay']}];
  const connections = [];
  for (let i=0; i<count; i++) {
    const ids = ['overview','deck','trial'].map(k => k+i);
    const parent = !i ? 'relay' : shape==='journey' ? 'trial'+(i-1)
      : shape==='tree' ? 'overview'+Math.floor((i-1)/2) : 'relay';
    connections.push({source:parent,target:ids[0]}, {source:ids[0],target:ids[1]},
      {source:shape==='journey'?ids[1]:ids[0],target:ids[2]});
    regions.push({id:'topic-'+i, conceptIds:ids});
  }
  return { plan:{id:'w-'+shape+'-23',regions}, connections,
    modules:regions.flatMap(r=>r.conceptIds.map(key=>({key}))) };
}
for (const shape of shapes) test(shape+' keeps clear sites and walkable links for one to five topics',()=>{
  for(let n=1;n<=5;n++) for(const seed of [23,417]) {
    const e=network(shape,n);
    const map=chart(e,seed);
    assert.deepEqual(map.plots[0],{id:'relay',q:0,r:0});
    const land=new Set(map.tiles.map(key));
    const river = new Set(map.tiles.filter(t => t.river).map(key));
    const at=id=>key(map.plots.find(p=>p.id===id));
    for(const [i,p] of map.plots.entries()) {
      assert.ok(land.has(key(p)));
      for(const b of map.plots.slice(i+1)) assert.ok(Math.abs(project(p).x-project(b).x)>=225 ||
        Math.abs(project(p).y-project(b).y)>=210);
    }
    for(const {source,target} of e.connections) {
      const path=map.roads.find(r=>key(r[0])===at(source)&&key(r.at(-1))===at(target));
      assert.ok(path,source+' to '+target);
      path.forEach((c,i)=>{
        assert.ok(land.has(key(c)));
        if (river.has(key(c))) {
          const a = path[i-1], b = path[i+1];
          assert.ok(a && b && !river.has(key(a)) && !river.has(key(b)));
          assert.equal(a.q+b.q,2*c.q);
          assert.equal(a.r+b.r,2*c.r);
        }
        if(i) assert.ok(neighbors(path[i-1]).some(t=>key(t)===key(c)));
      });
    }
    if(n===5) {
      assert.deepEqual(chart(e,seed).plots,map.plots);
      e.modules.push({key:'new'});
      e.connections.push({source:'trial4',target:'new'});
      const grown=chart(e,seed,JSON.parse(JSON.stringify(map)),'trial4');
      assert.deepEqual(grown.plots.slice(0,-1),map.plots);
      assert.deepEqual(grown.roads.slice(0,-1),map.roads);
    }
  }
});
test('a full topic grows beyond the first ring without taking another overview site',()=>{
  const e = network('hub', 2);
  for (let i=0; i<13; i++) {
    const id='practice-'+i;
    e.plan.regions[1].conceptIds.push(id);
    e.modules.splice(4,0,{key:id});
    e.connections.push({source:'overview0',target:id});
  }
  const map = chart(e, 42);
  assert.equal(new Set(map.plots.map(key)).size,20);
  assert.equal(map.roads.length,19);
  assert.deepEqual(map.plots.at(-3),chart(network('hub',2),42).plots.at(-3));
});
test('a shared seed creates distinct plans',()=>{
  assert.equal(new Set(shapes.map(s=>JSON.stringify(chart(network(s,4),23).plots))).size,4);
});
