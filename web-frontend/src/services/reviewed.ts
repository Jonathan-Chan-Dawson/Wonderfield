import minimax from '../data/reviewed/minimax.json';
import python from '../data/reviewed/python.json';
import topics from '../data/reviewed/topics.json';
import { parseExpedition, type ExpeditionPath, type ExpeditionResult } from './expedition';

// Vercel builds web-frontend independently of Expo. The parity test guards these copies.
export function reviewed(prompt: string, path: ExpeditionPath): ExpeditionResult | undefined {
  const topic = topics.find(t => t.keywords.some(k => prompt.toLowerCase().includes(k)));
  if (!topic) return;
  const full = parseExpedition(topic.id === 'minimax' ? minimax : python);
  if (path === 'full') return { expedition: full, origin: 'reviewed' };
  const modules = topic.quick.map(key => full.modules.find(m => m.key === key));
  const connections = topic.quick.slice(1).map((target,i) => ({
    source: topic.quick[i], target, relationship: 'practice',
  }));
  return { expedition: parseExpedition({...full, modules, connections}), origin: 'reviewed' };
}
