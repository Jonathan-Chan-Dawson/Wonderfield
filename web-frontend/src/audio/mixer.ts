// Browser audio is opt-in. Even a returning learner's first download waits for a gesture.
const clips = {
  music: new URL('./overlook.mp3', import.meta.url).href,
  effects: new URL('./signals.mp3', import.meta.url).href,
};
export type Channel = keyof typeof clips;
type Level = { enabled: boolean; volume: number };
type Mix = Record<Channel, Level>;
const key = 'wonderfield.audio.v1';

function load(): Mix {
  const mix = { music: { enabled: false, volume: 28 }, effects: { enabled: false, volume: 50 } };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const channel of ['music', 'effects'] as const) {
      const entry = saved?.[channel];
      if (
        typeof entry?.enabled === 'boolean' &&
        Number.isInteger(entry.volume) &&
        entry.volume >= 0 &&
        entry.volume <= 100
      )
        mix[channel] = { enabled: entry.enabled, volume: entry.volume };
    }
  } catch {
    /* Private browsing can disable storage. Keep session controls available. */
  }
  return mix;
}

let mix = load();
let studying = false;
const listeners = new Set<() => void>();
export const snapshot = () => mix;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function createPlayer() {
  const context = new AudioContext();
  const music = context.createGain();
  const effects = context.createGain();
  music.connect(context.destination);
  effects.connect(context.destination);
  const cache: Partial<Record<Channel, Promise<AudioBuffer>>> = {};
  let loop: AudioBufferSourceNode | undefined;
  let current: AudioBufferSourceNode | undefined;
  let request = 0;

  function buffer(channel: Channel) {
    return (cache[channel] ??= fetch(clips[channel])
      .then((response) => response.arrayBuffer())
      .then((data) => context.decodeAudioData(data))
      .catch((error) => {
        delete cache[channel];
        throw error;
      }));
  }

  function levels() {
    const level = ({ enabled, volume }: Level) => (enabled ? volume / 100 : 0);
    music.gain.setTargetAtTime(level(mix.music) * (studying ? 0.25 : 1), context.currentTime, 0.09);
    effects.gain.setTargetAtTime(level(mix.effects), context.currentTime, 0.015);
  }

  async function sync() {
    levels();
    if (document.hidden || (!mix.music.enabled && !mix.effects.enabled)) {
      request++;
      current?.stop();
      await context.suspend();
      return;
    }
    if (context.state !== 'running') await context.resume();
    if (!mix.music.enabled || loop) return;
    const audio = await buffer('music');
    if (loop || context.state !== 'running' || !mix.music.enabled) return;
    loop = context.createBufferSource();
    loop.buffer = audio;
    loop.loop = true;
    loop.connect(music);
    loop.start();
  }

  async function play(name: Cue) {
    const id = ++request;
    const audio = await buffer('effects');
    // A slow first download mustn't replay a queue of stale clicks over the current view.
    if (id !== request || !mix.effects.enabled || document.hidden || context.state === 'closed') return;
    current?.stop();
    current = context.createBufferSource();
    current.buffer = audio;
    current.connect(effects);
    current.start(0, ...timings[name]);
  }

  return { sync, levels, play, close: () => context.close() };
}

// One trimmed reel of original sounds. Entries are offset and playback length in seconds.
const timings = {
  open: [0, 0.65],
  turn: [1, 0.75],
  signal: [2, 0.4],
  expand: [3, 1.96],
  complete: [5, 1.85],
} as const;
type Cue = keyof typeof timings;
let player: ReturnType<typeof createPlayer> | undefined;

function activate() {
  if (document.hidden || (!mix.music.enabled && !mix.effects.enabled)) return;
  try {
    player ??= createPlayer();
    void player.sync().catch(() => {}); // Another gesture can resume an interrupted context.
  } catch {
    /* Audio support is optional. Never interrupt an activity. */
  }
}

export function cue(name: Cue) {
  if (document.hidden || !mix.effects.enabled || !mix.effects.volume) return;
  activate();
  void player?.play(name).catch(() => {});
}

export function adjust(channel: Channel, change: Partial<Level>) {
  mix = { ...mix, [channel]: { ...mix[channel], ...change } };
  try {
    localStorage.setItem(key, JSON.stringify(mix));
  } catch {
    /* Session only. */
  }
  listeners.forEach((listener) => listener());
  if (player) void player.sync().catch(() => {});
  else activate();
  if (channel === 'effects' && change.enabled) cue('signal');
}

export function duck(active: boolean) {
  studying = active;
  player?.levels();
}

export function mountAudio() {
  const visibility = () => void player?.sync().catch(() => {});
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('click', activate, true);
  window.addEventListener('keydown', activate, true);
  return () => {
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('click', activate, true);
    window.removeEventListener('keydown', activate, true);
    void player?.close();
    player = undefined;
  };
}
