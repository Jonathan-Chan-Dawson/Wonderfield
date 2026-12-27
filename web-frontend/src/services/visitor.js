import { liveAIEnabled } from './aiPermission.js';

// Keep the key out of storage, React state, query strings and provider checks.
let session;
const listeners = new Set();
export const connected = () => Boolean(session);
export function subscribeVisitor(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function forgetVisitor() {
  if (!session) return;
  session.controller.abort();
  session = undefined;
  listeners.forEach(fn => fn());
}
if (typeof window !== 'undefined' && window.addEventListener)
  window.addEventListener('pagehide', forgetVisitor);

export function visitorURL(op) {
  return new URL('/api/visitor?op=' + op, location.origin);
}

export async function connectVisitor(value, signal) {
  const key = value.trim();
  if (!/^[!-~]{8,512}$/.test(key)) throw Error('Paste just the xKiro key, without spaces.');
  if (location.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(location.hostname))
    throw Error('Open the secure preview to use xKiro.');
  const response = await fetch(visitorURL('health'), { signal, credentials: 'same-origin', redirect: 'error', cache: 'no-store' });
  const info = response.ok && await response.json().catch(() => null);
  if (info?.visitor !== 'xkiro' || info.version !== 1) throw Error('The xKiro service is unavailable on this site.');
  signal.throwIfAborted();
  if (!liveAIEnabled()) return;
  forgetVisitor();
  session = { key, controller: new AbortController() };
  listeners.forEach(fn => fn());
}

// Never send a visitor token to VITE_API_URL, a redirect or a third-party host.
// A connection change during an async capability check cancels the old action.
export function postAI(endpoint, body, signal) {
  const options = { method: 'POST', body, signal, redirect: 'error', cache: 'no-store',
    credentials: 'omit', headers: { 'Content-Type': 'application/json' } };
  if (session) {
    if (!liveAIEnabled() || !['generate', 'suggest'].some(op => visitorURL(op).href === endpoint.href))
      throw Error('Provider changed.');
    // Protected previews need their same-origin Vercel access cookie.
    options.credentials = 'same-origin';
    options.headers.Authorization = 'Bearer ' + session.key;
    options.signal = AbortSignal.any([signal, session.controller.signal]);
  } else if (endpoint.pathname === '/api/visitor') throw Error('Disconnected.');
  return fetch(endpoint, options);
}
