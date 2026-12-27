import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createServer } from 'vite';
import fixture from './tides.json' with {type:'json'};
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false}});
after(()=>server.close());
const load=path=>server.ssrLoadModule('/src/'+path+'.ts');
const {chart,neighbors,key}=await load('map/generation/chart');
const {lake,safeBasin}=await load('map/generation/village');
const {saveVillage}=await load('world/settlement');
const {applyPatch,undoPatch,revision}=await load('world/patch');
const {makeWorld,completeStudyModule}=await load('study/studyWorld');
const {villageScene}=await load('world/living/story');

test('the village stays connected across seeds, while dry worlds skip it',()=>{
  const shorelines=new Set();
  for(let seed=0;seed<32;seed++){
    const map=chart({...fixture,plan:undefined},seed);
    const v=safeBasin(map);
    assert.ok(v);
    const {sites,shape}=lake(v);
    shorelines.add(shape);
    assert.equal(new Set(sites.map(s=>s.id)).size,7);
    const land=new Set(map.tiles.filter(t=>!t.river).map(key));
    const queue=[map.plots[0]],seen=new Set(queue.map(key));
    for(const p of queue)for(const n of neighbors(p))if(land.has(key(n))&&!seen.has(key(n))){seen.add(key(n));queue.push(n);}
    assert.ok(seen.has(key(v)),'dry route to bank for seed '+seed);
    assert.deepEqual(chart({...fixture,plan:undefined},seed).village,v);
  }
  assert.ok(shorelines.size>24);
  for(const biome of ['volcano','desert']){
    const exp=structuredClone(fixture);
    exp.plan.regions[0].biome=biome;
    assert.equal(chart(exp,12).village,undefined);
  }
});

test('save, reload, expand and undo keep village identity and independent progress',()=>{
  for(const [seed,title] of [[42,'Epic verse'],[53,'Tidal astronomy']]){
    const exp=structuredClone(fixture);
    exp.title=title;
    exp.plan.seed=seed;
    exp.plan.regions[0].biome='meadow';
    const w=completeStudyModule(makeWorld({expedition:exp,origin:'provider'},title),'moon');
    const v=w.chart.village;
    const state={version:1,wheel:'flowing',observations:['bell','wheel','survey'],workshop:{journal:'Local only'}};
    const initial=saveVillage(w,v.id,revision(w),state);
    assert.deepEqual(initial.villages[v.id],state);
    const addition=structuredClone(fixture);
    addition.modules[0].title='A new direction';
    const branch=applyPatch(initial,{baseRevision:revision(w),requestId:'b-site-'+seed,anchorId:'moon',worldId:w.id,
      change:{kind:'expand',addition,question:'Try another example'}});
    assert.equal(branch.modules.length,2);
    assert.deepEqual(lake(branch.chart.village),lake(v));
    assert.equal(saveVillage(branch,v.id,revision(w),state),branch);
    const saved=JSON.parse(JSON.stringify(branch));
    const restored=undoPatch(saved);
    assert.deepEqual(restored.chart,w.chart);
    assert.deepEqual(restored.modules,w.modules);
    assert.deepEqual(restored.villages,initial.villages);
    assert.equal(villageScene(restored.villages[v.id],true),'edge');
    assert.equal(villageScene(restored.villages[v.id],false),'quiet');
  }
});
