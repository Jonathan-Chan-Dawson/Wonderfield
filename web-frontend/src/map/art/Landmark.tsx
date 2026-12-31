import { families, type Family, type Landmark } from '../generation/regions';
import origins from './celestial/origins.webp';
import instruments from './celestial/instruments.webp';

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

export function LandmarkArt({ role, completed, family, sprout }: { role: Landmark; completed: boolean; family?: Family; sprout?: boolean }) {
  const [sheet, x, y, w, h] = plates[role];
  const width = role === 'relay' ? 150 : role === 'tree' ? 144 : 128;
  const height = width * h / w;
  return (
    <g data-landmark={role}>
      <ellipse cx={6} cy={-9} rx={width * 0.47} ry={14} fill="#192c31" opacity=".28" />
      <svg x={-width / 2} y={-height} width={width} height={height} viewBox={[x,y,w,h].join(' ')} overflow="hidden">
        <image href={sheet} width={1254} height={1254} preserveAspectRatio="none" />
      </svg>
      {family && <Threshold family={family}/>}
      {sprout && <path d="M0-4V-16Q-14-15-16-29Q-1-29 0-19Q4-33 17-32Q14-17 1-16V-4Z" stroke="#214d37" strokeWidth="2" fill="#c2ff87"/>}
      {completed && <circle cy={-height * .22} r={20} fill="url(#lamplight)" />}
    </g>
  );
}
