/** Offline and HTTP generation share one validation boundary. */
import sample from '../../shared/python.json';
import { create, payload, request } from './model';
export const api = process.env.EXPO_PUBLIC_API_URL;
export async function generate(prompt: string) {
  const body = request.parse({ prompt });
  if (!api) return create(payload.parse(sample), body.prompt);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(api + '/api/v1/worlds/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) throw Error('Generation failed');
    return create(payload.parse(await response.json()), body.prompt);
  } finally {
    clearTimeout(timer);
  }
}
