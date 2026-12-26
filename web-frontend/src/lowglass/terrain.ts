import type { Scores } from './model';

export const settings = [
  { place:'Sky ferry', unit:'seats', opponent:'A rival dispatcher assigns the smaller boat.', limit:'An ordinary ferry dispatch need not be adversarial.' },
  { place:'Orbital station', unit:'cells', opponent:'A saboteur cuts the larger battery.', limit:'Equipment failure alone would not target your best battery.' },
  { place:'Frost harbor', unit:'crates', opponent:'The opposing crew takes the larger cargo.', limit:'If the crew could split a cargo, this tree would need more branches.' },
];

/** Each chart has one tie and both strict winners. Seed affects layout and leaves, never the evaluation rule. */
export function chart(seed:number) {
  let state = seed;
  const random = () => ((state = (Math.imul(state,1664525)+1013904223) >>> 0) / 4294967296);
  const pair = (low:number) => {
    const high = low + 1 + Math.floor(random()*(9-low));
    return random()<.5 ? [high,low] : [low,high];
  };
  return settings.map((_,i)=>{
    const low = 1 + Math.floor(random()*5);
    const target = (i+seed%3)%3;
    const scores = [...pair(low+Number(target===1)),...pair(low+Number(target===2))] as Scores;
    const x = 56 + i*121 + (random()-.5)*20;
    const y = (i===1 ? 55:112) + (random()-.5)*26;
    const coast = Array.from({length:32},(_,j)=>{
      const a = j*Math.PI/16, r = 31 + random()*16;
      return [Math.cos(a)*r, Math.sin(a)*r*.68].join(',');
    }).join(' ');
    return { x,y,coast,scores, theme: settings[(i+Math.floor(seed/3))%3] };
  });
}
