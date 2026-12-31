import type { Expedition } from '../services/expedition';

// A fork is an invitation to choose practice or a new idea. Never split a prerequisite pair.
export function trailLayout(path: Expedition, narrow: boolean) {
  const m = path.modules;
  const fork = m.length === 5 && m[1].type === 'flashcards' && m[2].type === 'overview'
    && !path.connections.some(c=>c.relationship==='prerequisite'
      && [m[1].key,m[2].key].includes(c.target) && c.source!==m[0].key);
  const positions = narrow ? [[96,0],[0,202],[202,202],[105,410],[205,608]]
    : [[0,166],[248,0],[248,304],[504,152],[760,65]];
  const points = m.map((_,i)=>{
    if (fork) return {x:positions[i][0],y:positions[i][1]};
    return narrow ? {x:i%2*198,y:i*144} : {x:i*215,y:[160,0,130,268][i%4]};
  });
  const links = fork ? [[0,1],[0,2],[1,3],[2,3],[3,4]] : m.slice(1).map((_,i)=>[i,i+1]);
  return {points,links};
}
