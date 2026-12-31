import { families, type Family, type Landmark } from '../generation/regions';
import origins from './celestial/origins.webp';
import instruments from './celestial/instruments.webp';
import { Sprite, type Asset } from './Sprite';
import type { Biome } from '../../services/expedition';

// Trim each plate to its painted footprint. Bottom center is the doorway in world space.
type Crop = [string, number, number, number, number];
const plates: Record<Landmark, Crop> = {
  relay: [origins, 119, 77, 429, 491],
  tree: [origins, 636, 72, 581, 498],
  archive: [origins, 64, 710, 517, 432],
  stones: [origins, 655, 745, 542, 390],
  lab: [instruments, 92, 56, 506, 500],
  workshop: [instruments, 667, 93, 504, 468],
  sanctuary: [instruments, 66, 669, 546, 488],
  trial: [instruments, 647, 643, 530, 505],
  forum: [origins, 655, 745, 542, 390],
  prism: [origins, 64, 710, 517, 432],
};

const accents: Record<Family,string> = {
  lexicon:'#cabaff', plane:'#7ee2ff', wilds:'#b8ef70', frontier:'#91dfff',
  machine:'#f5a761', ancient:'#ffd782', republic:'#eb7970', dreams:'#ed99ff',
};

// Local materials repeat at the entrance to every activity, including small branches.
function Threshold({family}: {family: Family}) {
  const {shade} = families[family];
  const light = accents[family];
  return <g stroke={shade} strokeWidth="1.6" fill={light}>
    {[-1,1].map(side => <g key={side} transform={`scale(${side} 1) translate(54 -5)`}>
      {family === 'ancient' ? <>
        <path d="M-9 0L-8-20H-2V0M2 0V-20H8L9 0" fill="#b89f71"/>
        <path d="M-12-19L-10-25H10L12-19Z"/><path d="M-4-22H4"/>
      </> : family === 'wilds' ? <path d="M0 1Q-19-9-9-22Q1-17 0-7Q4-22 14-22Q17-7 0 1Z"/> :
        family === 'machine' || family === 'republic' ? <>
          <path d="M-6 0V-16L0-20L6-16V0Z" fill="#af7e47"/>
          {family === 'machine' ? <circle cy="-15" r="7"/> : <path d="M-5-15V-30L12-24L-5-18Z"/>}
        </> : <>
          <path d="M-7 0L0-20L7 0Z" fill="#b89b70"/>
          {family === 'frontier' ? <circle cy="-18" r="6"/> :
            <path d={family==='lexicon' ? 'M-6-12V-22Q0-32 6-22V-12Z' : 'M0-30L7-19L0-8L-7-19Z'}/>}
        </>}
    </g>)}
  </g>;
}

// Two scales share the same footprint. Small field stations borrow the district's
// architecture. Only topic centers have a skyline of their own.
const surrounds: Record<Biome,[Asset,Asset,number,string]> = {
  frost:['fir','summit',76,'saturate(.65) hue-rotate(18deg) brightness(1.15)'],
  ancient:['arch','rock',76,'sepia(.32)'],
  desert:['dune','dune',80,'sepia(.48) saturate(1.4)'],
  volcano:['lava','rock',78,'sepia(.43) saturate(1.65) hue-rotate(-22deg)'],
  wilds:['oak','pine',75,'saturate(1.25)'],
  meadow:['pine','oak',57,'none'],
  cosmic:['crystal','crystal',59,'hue-rotate(16deg) saturate(1.28)'],
  sunken:['coral','coral',76,'hue-rotate(33deg)'],
  machine:['wheel','rock',68,'sepia(.35) saturate(1.35)'],
  fungal:['bloom','bloom',77,'hue-rotate(38deg) saturate(1.3)'],
  arcane:['willow','crystal',74,'hue-rotate(-38deg) saturate(1.4)'],
  sky:['island','island',54,'brightness(1.12)'],
  mirror:['willow','willow',67,'hue-rotate(-24deg)'],
  basalt:['cliff','crystal',78,'saturate(.64)'],
};

function Plate({role,width}: {role:Landmark; width:number}) {
  const [sheet, x, y, w, h] = plates[role];
  const height = width * h / w;
  return <svg x={-width / 2} y={-height} width={width} height={height} viewBox={[x,y,w,h].join(' ')} overflow="hidden">
    <image href={sheet} width={1254} height={1254} preserveAspectRatio="none" />
  </svg>;
}

export function LandmarkArt({ role, completed, family, sprout, biome, small }: {
  role: Landmark; completed: boolean; family?: Family; sprout?: boolean; biome?: Biome; small?:boolean;
}) {
  const width = role === 'relay' ? 150 : role === 'tree' ? 144 : 128;
  const height = width * plates[role][4] / plates[role][3];
  const setting = biome && surrounds[biome];
  const station = family && families[family].landmark;
  const hub = role === 'relay';
  return (
    <g data-landmark={role} data-biome={biome}>
      <ellipse cx={6} cy={-9} rx={width * 0.52} ry={14} fill="#192c31" opacity=".32" />
      {setting && !small && !sprout && [-1,1].map(side=>
        <g key={side} transform={`translate(${side * 58} ${biome === 'sky' ? -52 : -18})`}>
          <Sprite kind={side < 0 ? setting[0] : setting[1]} size={setting[2] * (side < 0 ? 1 : .81)} />
        </g>)}
      <g style={{filter:setting?.[3]}}>
        {role === 'forum' && <g transform="translate(0 -35)"><Plate role="lab" width={89}/></g>}
        {role === 'prism' && <g transform="translate(0 -34)">
          <path d="M0-108L39-60L0-9L-39-60Z" fill="#8adcee" stroke="#f5d783" strokeWidth="4"/>
          <path d="M0-108L15-60L0-9L-15-60Z" fill="#ecffff" stroke="#c79948" strokeWidth="2"/>
          <path d="M-32-60L0-101L32-60H-32M-17-60L0-85L17-60Z" stroke="#fff4cc" fill="none" strokeWidth="2"/>
          <path d="M-39-60H39L0-9Z" fill="#275996" opacity=".54"/>
        </g>}
        {hub && station && [-1,1].map(side=><g key={side} transform={`translate(${side*54} -8)`}>
          <Plate role={station} width={63}/>
        </g>)}
        <Plate role={role} width={width}/>
        {role === 'trial' && station && [-1,1].map(side=><g key={side} transform={`translate(${side*47} 0)`}>
          <Plate role={station} width={50}/>
        </g>)}
      </g>
      {family && <Threshold family={family}/>}
      {sprout && <path d="M0-4V-16Q-14-15-16-29Q-1-29 0-19Q4-33 17-32Q14-17 1-16V-4Z" stroke="#214d37" strokeWidth="2" fill="#c2ff87"/>}
      {completed && <circle cy={-height * .22} r={20} fill="url(#lamplight)" />}
    </g>
  );
}
