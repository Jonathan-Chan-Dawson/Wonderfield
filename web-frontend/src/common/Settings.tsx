import { useState } from 'react';
import { AudioLines, Check, Settings2, Sparkles, SlidersHorizontal, Map, List } from 'lucide-react';
import { useProfileName } from '../hooks/useProfile';
import { usePreferences, setPreferences } from '../hooks/usePreferences';
import { personalities, readGuide, saveGuide, type Guide } from '../services/guide';
import SoundSettings from '../audio';
import Sheet from '../study/Sheet';
import InfinityBot from './InfinityBot';
import '../study/study.css';

function Toggle({ label, value, change }: { label: string; value: boolean; change: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={value} onClick={change} className="wf-switch">
      {label}
      <span aria-hidden>
        <i />
      </span>
    </button>
  );
}
function GuideOptions() {
  const [guide, setGuide] = useState(readGuide);
  const [saved, report] = useState(true);
  const voice = personalities[guide.style];
  function change(value: Guide) {
    setGuide(value);
    report(saveGuide(value));
  }
  return (
    <div className="grid gap-4">
      <div className="wf-voice">
        <InfinityBot
          size={72}
          mood={
            guide.style === 'rival'
              ? 'determined'
              : guide.style === 'clumsy'
                ? 'surprised'
                : guide.humor
                  ? 'playful'
                  : guide.style === 'direct'
                    ? 'thinking'
                    : 'happy'
          }
        />
        <p aria-live="polite">
          {voice.greeting} {guide.humor && voice.joke}
        </p>
      </div>
      <div role="group" aria-label="Teaching style" className="grid grid-cols-2 gap-2">
        {(Object.keys(personalities) as Guide['style'][]).map((style) => (
          <button
            className="wf-option"
            aria-pressed={style === guide.style}
            key={style}
            onClick={() => change({ ...guide, style })}
          >
            {guide.style === style && <Check size={17} />}
            {personalities[style].name}
          </button>
        ))}
      </div>
      <Toggle
        label="Gentle humor"
        value={guide.humor}
        change={() => change({ ...guide, humor: !guide.humor })}
      />
      <p className="text-sm text-ink-700" role="status">
        {saved
          ? 'This style guides future AI requests. Saved lessons and reviewed paths stay as they are.'
          : 'Could not save your choice on this device.'}
      </p>
    </div>
  );
}
function Preferences() {
  const { name, save } = useProfileName();
  const [draft, type] = useState(name);
  const [saved, report] = useState(true);
  const p = usePreferences();
  return (
    <div className="grid gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          report(save(draft));
          type(draft.trim());
        }}
      >
        <label className="font-semibold" htmlFor="wf-name">
          Display name <small className="font-normal">· optional</small>
        </label>
        <div className="mt-2 flex gap-2">
          <input
            className="min-w-0 w-full rounded-xl border border-forest/20 bg-white p-3"
            maxLength={24}
            id="wf-name"
            autoComplete="off"
            value={draft}
            placeholder="Your name"
            onChange={(e) => type(e.target.value)}
          />
          <button className="wf-option !flex-none whitespace-nowrap" disabled={draft === name}>
            {draft === name && !!name ? 'Saved' : 'Save'}
          </button>
        </div>
      </form>
      <div>
        <strong>Open worlds in</strong>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(['map', 'list'] as const).map((view) => (
            <button
              key={view}
              className="wf-option"
              aria-pressed={p.view === view}
              onClick={() => report(setPreferences({ view }))}
            >
              {view === 'map' ? (
                <>
                  <Map size={17} />
                  Map
                </>
              ) : (
                <>
                  <List size={17} />
                  List
                </>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-forest/10">
        <Toggle
          label="Larger lesson text"
          value={p.large}
          change={() => report(setPreferences({ large: !p.large }))}
        />
        <Toggle
          label="Reduce motion"
          value={p.quiet}
          change={() => report(setPreferences({ quiet: !p.quiet }))}
        />
      </div>
      <p className="text-sm text-ink-700" role="status">
        {saved
          ? 'Your name, worlds and notes stay in this browser. Choose lore and scenarios in each world’s field guide.'
          : 'Settings are temporary. Browser storage is unavailable.'}
      </p>
    </div>
  );
}

const panels = [
  ['General', SlidersHorizontal],
  ['Infinity', Sparkles],
  ['Sound', AudioLines],
] as const;
export default function Settings({ teaching = false }: { teaching?: boolean }) {
  const [open, show] = useState(false);
  const [panel, pick] = useState(teaching ? 1 : 0);
  return (
    <>
      {teaching ? (
        <button
          type="button"
          className="font-semibold text-forest underline underline-offset-2"
          onClick={() => show(true)}
        >
          Teaching style · {personalities[readGuide().style].name}
        </button>
      ) : (
        <div>
          <button
            className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-forest/10"
            aria-label="Settings"
            title="Settings"
            aria-haspopup="dialog"
            onClick={() => show(true)}
          >
            <Settings2 size={21} />
          </button>
        </div>
      )}
      {open && (
        <Sheet
          title="Settings"
          close={() => {
            show(false);
          }}
        >
          <div className="wf-options" role="group" aria-label="Settings section">
            {panels.map(([name, Icon], i) => (
              <button key={name} aria-pressed={panel === i} onClick={() => pick(i)}>
                <Icon aria-hidden size={18} />
                {name}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-white p-4 sm:p-5">
            {panel === 0 ? <Preferences /> : panel === 1 ? <GuideOptions /> : <SoundSettings />}
          </div>
        </Sheet>
      )}
    </>
  );
}
