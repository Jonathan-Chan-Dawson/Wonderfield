import { useEffect, useSyncExternalStore } from 'react';
import { Music2, Volume2 } from 'lucide-react';
import { adjust, duck, mountAudio, snapshot, subscribe } from './mixer';

export { cue } from './mixer';

export function useStudyAudio(studying = true) {
  useEffect(() => {
    if (!studying) return;
    duck(true);
    return () => duck(false);
  }, [studying]);
}

export function Soundtrack({ studying = false }: { studying?: boolean }) {
  useEffect(mountAudio, []);
  useStudyAudio(studying);
  return null;
}

export default function SoundSettings() {
  const mix = useSyncExternalStore(subscribe, snapshot);
  return (
    <div role="group" aria-label="Audio" className="grid gap-1 text-forest">
      {(['music', 'effects'] as const).map((channel) => {
        const { enabled, volume } = mix[channel];
        const label = channel === 'music' ? 'Music' : 'Sound effects';
        const Icon = channel === 'music' ? Music2 : Volume2;
        return (
          <div key={channel} className="grid gap-x-3 text-sm">
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={label}
              className="flex min-h-11 w-full items-center gap-2 font-semibold"
              onClick={() => adjust(channel, { enabled: !enabled })}
            >
              <Icon aria-hidden size={18} />
              {label}
              <span className="ml-auto text-xs font-medium text-ink-700">{enabled ? 'On' : 'Off'}</span>
              <span
                className={
                  'flex h-6 w-11 rounded-full p-1 ' + (enabled ? 'justify-end bg-forest' : 'bg-sage')
                }
              >
                <span className={'h-4 w-4 rounded-full shadow-sm ' + (enabled ? 'bg-lime' : 'bg-white')} />
              </span>
            </button>
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label={label + ' volume'}
                aria-valuetext={volume + '%'}
                min={0}
                max={100}
                value={volume}
                disabled={!enabled}
                className="h-11 min-w-0 flex-1 cursor-pointer accent-forest disabled:cursor-default"
                onChange={(event) => adjust(channel, { volume: event.currentTarget.valueAsNumber })}
              />
              <span aria-hidden className="w-11 text-right font-medium tabular-nums">
                {volume}%
              </span>
            </div>
          </div>
        );
      })}
      <p className="text-sm text-ink-700">Music softens during lessons and pauses in the background.</p>
    </div>
  );
}
