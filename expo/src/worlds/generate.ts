/** BYTE boundary. Neither generated data nor user text selects a component or executable. */
import python from '../../shared/python.json';
import minimax from '../../shared/minimax.json';
import topics from '../../shared/topics.json';
import { create, payload, request, planPath, type Payload } from './model';
import { discovery } from '@/services/catalog';
export const api = process.env.EXPO_PUBLIC_API_URL;
export const examples = topics;
// Match specific topics before broad keywords such as "Python".
export function preview(prompt: string, path: 'quick' | 'full') {
  const topic = topics.find((t) =>
    t.keywords.some((k) => prompt.toLowerCase().includes(k)),
  );
  if (!topic) return discovery(prompt, path);
  const data = payload.parse(
    ({ python, minimax } as Record<string, unknown>)[topic.id],
  );
  return path === 'full' ? data : planPath(data, topic.quick);
}
export async function generate(prompt: string, path: 'quick' | 'full') {
  const body = request.parse({ prompt, path });
  let data: Payload;
  if (
    !api ||
    (!topics.some((t) =>
      t.keywords.some((k) => body.prompt.toLowerCase().includes(k)),
    ) &&
      discovery(body.prompt, path))
  ) {
    const plan = preview(body.prompt, path);
    if (!plan) throw Error('Unsupported demo topic');
    data = plan;
  } else {
    // Future live generation uses this same endpoint. Keep provider credentials on the server.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(api + '/api/v1/worlds/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok) throw Error('Generation failed');
      data = payload.parse(await response.json());
    } finally {
      clearTimeout(timer);
    }
  }
  return create(data, body.prompt);
}
