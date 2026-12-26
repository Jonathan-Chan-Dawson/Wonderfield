import type { World } from '../types';
import type { ExpeditionResult } from '../services/expedition';
import { uid } from '../utils/format';

export const sourceLabel = (origin:string) => origin === 'reviewed' ? 'Reviewed catalog' : origin === 'provider' ? 'Generated path' : 'API · source unspecified';

export function makeWorld(result: ExpeditionResult, prompt:string): World {
  const { expedition } = result;
  const now = new Date().toISOString();
  const id = uid('study');
  // The world scopes the source keys. Keep original wire data for replay and validation.
  return {
    id, title:expedition.title, prompt, expedition:result, createdAt:now, lastOpenedAt:now,
    modules:expedition.modules.map((m,i) => ({
      id:m.key, title:m.title, description:expedition.description, objectives:[expedition.objective],
      minutes:3, kind:'lesson', region:expedition.title, color:'#7FD6C2', terms:[], completed:false,
      position:{x:i*240,y:i%2*80},
    })),
    edges:expedition.connections.filter(e=>e.relationship==='prerequisite').map(e=>({...e,id:uid('edge')})),
    history:[],
  };
}
