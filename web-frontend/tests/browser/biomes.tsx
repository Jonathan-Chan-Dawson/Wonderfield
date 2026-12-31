import {createRoot} from 'react-dom/client';
import {BIOME_KEYS, type Biome} from '../../src/services/expedition';
import {climates} from '../../src/map/art/Sprite';
import {LandmarkArt} from '../../src/map/art/Landmark';
import {familyOf, landmarkFor} from '../../src/map/generation/regions';
import {project} from '../../src/map/generation/chart';
import Landscape from '../../src/map/render/Landscape';
import {reviewed} from '../../src/services/reviewed';
import {branching,defaults} from '../../src/world/routes';
import {makeWorld} from '../../src/study/studyWorld';
import {suggestion,seedSite} from '../../src/world/seeds';
import {seedAddition} from '../../src/services/wonderseed';
import {applyPatch} from '../../src/world/patch';

// Same camera and seed make terrain, scale and material changes comparable.
const topics = ['Markets','Gravity','Geometry','History','Physics','History','Space','Biology','Python','Trade','Art','Algebra','Ecosystems','Poetry'];
function Panel({biome,topic,stage}:{biome:Biome;topic:string;stage?:string}) {
  const original = makeWorld(branching(reviewed('space','full')!, 'space',{...defaults,biome}), 'space');
  const id = original.modules[1].id;
  const item = suggestion(original,id)!;
  const world = stage === 'After' ? applyPatch(original,{
    worldId:original.id,baseRevision:0,anchorId:id,requestId:'b-new',
    change:{kind:'expand',authored:true,question:item.question,beacon:seedSite(original,id),
      addition:seedAddition(item,original.chart!.seed,biome)},
  }) : original;
  const map = world.chart!;
  const regions = world.expedition!.expedition.plan!.regions.map(r=>({...r,title:topic}));
  const family = familyOf(biome, undefined, topic);
  const stop = project(map.plots[1]);
  const kept = project(map.plots[map.plots.length-1]);
  const x = stage === 'After' ? (stop.x + kept.x)/2 : stop.x;
  const y = stage === 'After' ? (stop.y + kept.y)/2 : stop.y;
  const span = stage ? 740 : 440;
  return <figure>
    <svg width="100%" viewBox={[x-span/2,y-span*.40,span,span*.56].join(' ')}>
      <Landscape map={map} regions={regions} topic={topic} lit={false} expedition />
      {map.plots.map((p,i)=>{
        const pt=project(p);
        const m=world.expedition!.expedition.modules[i];
        const role=landmarkFor(m.type,family,i===0);
        return <g key={p.id} transform={`translate(${pt.x} ${pt.y}) scale(${m.type==='overview' && !world.modules[i].discovery ? 1 : .68})`}>
          <LandmarkArt role={role} family={family} biome={biome} small={m.type!=='overview'} sprout={!!world.modules[i].discovery} completed={false}/>
        </g>;
      })}
    </svg>
    <figcaption>{stage ? stage+' planting · '+map.plots.length+' stops' : climates[biome].name + ' · '+topic}</figcaption>
  </figure>;
}
createRoot(document.querySelector('main')!).render(<>
  {BIOME_KEYS.map((biome,i)=><Panel key={biome} biome={biome} topic={topics[i]}/>)}
  <Panel biome="cosmic" topic="Space" stage="Before"/>
  <Panel biome="cosmic" topic="Space" stage="After"/>
</>);
