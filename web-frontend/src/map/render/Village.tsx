import { memo, useId } from 'react';
import atlas from '../art/village.webp';
import cliffs from '../art/relief.webp';
import { project, type Chart } from '../generation/chart';
import { lake, safeBasin } from '../generation/village';
import type { VillageState } from '../../world/interaction';
import type { Scene } from '../../world/living/story';

// Each piece is grounded by its own footprint. Buildings, bridge and water
// are separate from the screen-space controls, which keep a constant hit size.
const pieces = [
  [2,0,407,396], [421,0,410,393], [836,0,418,389],
  [0,397,415,399], [420,395,402,407], [826,501,428,245],
  [0,812,405,428], [410,830,429,390], [846,813,404,418],
];

function Piece({i,x,y,w,glow=false}:{i:number;x:number;y:number;w:number;glow?:boolean}) {
  const rect=pieces[i],h=w*rect[3]/rect[2];
  return <g transform={'translate('+x+' '+y+')'}>
    {i!==7 && <ellipse cx={w*.05} cy={-w*.065} rx={w*.5} ry={w*.1} fill="#101d26" opacity=".37"/>}
    <svg x={-w/2} y={-h} width={w} height={h} viewBox={rect.join(' ')} overflow="hidden">
      <image href={atlas} width={1254} height={1254}/>
    </svg>
    {glow && <circle cy={-h*.41} r={w*.43} fill="url(#lamplight)"/>}
  </g>;
}
export default memo(function Village({map,state,scene}:{map:Chart;state?:VillageState;scene?:Scene}) {
  const uid=useId();
  const v=safeBasin(map);
  if(!v) return null;
  const {x,y,rx,ry,shape,sites,inlet,outlet}=lake(v);
  const [dock,wheel,house,station,dome,,ring]=sites;
  const parent=project(map.plots.find(p=>p.id===v.approach)!);
  const active=state?.wheel==='flowing';
  const wake=scene && scene!=='quiet';
  const east=parent.x>x;
  const point=(p:{x:number;y:number})=>[p.x,p.y].join(',');
  const trail='M'+point(parent)+' Q'+[east?station.x+97:house.x-90,parent.y]+' '+point(east?station:house)+
    ' M'+point(dock)+' Q'+[wheel.x,wheel.y+64]+' '+point(wheel)+' L'+point(house)+
    ' Q'+[x-160,y-ry-35]+' '+[x,y-ry-14]+' T'+point(dome)+' L'+point(station);
  const brook='M'+[inlet.x+34,inlet.y-118]+' q-78,35 -30,64 t-4,55 L'+[inlet.x+20,inlet.y+27];
  const tail='M'+point(outlet)+' Q'+[wheel.x+26,wheel.y+9]+' '+[wheel.x+32,wheel.y+48]+' t-50,74';
  return <g className="village">
    <defs>
      <radialGradient id={uid+'basin'} cx=".48" cy=".38" r=".62"><stop stopColor="#0b435c"/><stop offset=".58" stopColor="#087b7f"/><stop offset="1" stopColor="#63d3ba"/></radialGradient>
      <clipPath id={uid+'pool'}><path d={shape}/></clipPath>
    </defs>
    <ellipse cx={x} cy={y} rx={rx+122} ry={ry+99} fill="#164631" opacity=".12"/>
    <svg x={inlet.x-132} y={inlet.y-171} width="286" height="184" viewBox="430 18 398 326" overflow="hidden" preserveAspectRatio="none"><image href={cliffs} width={1254} height={1254}/></svg>
    <g fill="none">
      <path d={trail} stroke="#634322" strokeWidth={14} opacity=".65"/>
      <path d={trail} stroke="#dfb265" strokeWidth={10}/>
      <path d={trail} stroke="#ffe497" strokeDasharray="26 3 12 2" strokeWidth={5}/>
      {[brook,tail].map((d,i)=><g key={i}><path d={d} stroke="#6d775d" strokeWidth={31}/>
        <path d={d} stroke="#116d77" strokeWidth={24}/>
        <path d={d} stroke="url(#paint3)" strokeWidth={i===0?19:active?18:8} opacity=".76"/>
        <path className="lake-current" d={d} stroke="#b8fff1" opacity=".55" strokeDasharray="2 34 6 19" strokeWidth={2}/></g>)}
    </g>
    <path d={shape} fill="#205143" stroke="#314f3a" strokeWidth="22"/>
    <path d={shape} fill={'url(#'+uid+'basin)'} stroke="#cabb86" strokeWidth="10"/>
    <g clipPath={'url(#'+uid+'pool)'}>
      <path d={shape} fill="url(#paint3)" opacity=".41" stroke="#93f6dd" strokeWidth="18"/>
      <g opacity={wake?.84:.46}><Piece i={7} x={ring.x} y={ring.y+6} w={ring.width}/></g>
      {Array.from({length:20},(_,i)=><path key={i} d={'M'+[x-rx+((i*77+v.seed)%(rx*2)),y-ry+(i*43)%(ry*2)]+'q9 2 26 0'} stroke="#d1fff4" strokeWidth={i%4?1:2.5} opacity=".66"/>)}
      {wake && <ellipse cx={ring.x} cy={ring.y-32} rx={75} ry={40} stroke="#8efcff" fill="none" strokeWidth="3" strokeDasharray="46 9"/>}
    </g>
    <path d={'M'+[inlet.x-8,inlet.y-53]+' l6 54 18 8  -11 -68Z'} fill="#cffdff" opacity=".8"/>
    <ellipse cx={inlet.x+5} cy={inlet.y+4} rx={25} ry={9} fill="#c6ffff" opacity=".72"/>
    <Piece i={5} x={inlet.x} y={inlet.y+5} w={88}/>
    {sites.filter(s=>s.kind!=='ring').sort((a,b)=>a.y-b.y).map(s=><Piece key={s.id} i={s.art} x={s.x} y={s.y} w={s.width} glow={(active && ['wheel','station'].includes(s.kind)) || (!!wake && s.kind==='observatory')}/>)}
    {active && <><Piece i={8} x={house.x+45} y={house.y+30} w={39}/>
      <g transform={'translate('+(wheel.x+26)+' '+(wheel.y-38)+') scale(.64 1)'}>
        <g className="wheel-drive">{[0,30,60,90,120,150].map(a=><path key={a} d="M0 -22V22" stroke="#bc814b" strokeWidth="3" transform={'rotate('+a+')'}/>)}</g>
      </g></>}
  </g>;
});
