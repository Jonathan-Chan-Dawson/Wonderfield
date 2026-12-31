import { useTeachingSupport } from '../hooks/useTeachingSupport';
import { useState } from 'react';
import { AudioLines, Settings as SettingsIcon, Sparkles, SlidersHorizontal, Map, List } from 'lucide-react';
import { useProfileName } from '../hooks/useProfile';
import { usePreferences, setPreferences, type MapTheme } from '../hooks/usePreferences';
import { preferences, defaults, saveGuide } from '../services/guide';
import { MapShadowSetting } from '../map/ui/MapShadowSetting';
import VisitorKey from './VisitorKey';
import SoundSettings from '../audio';
import Sheet from '../study/Sheet';
import CustomizeInfinity, { guideSummary } from './CustomizeInfinity';
import './customize.css';
import '../map/ui/mapTheme.css';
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
  const support = useTeachingSupport();
  const { liveAI } = usePreferences();
  const [guide, setGuide] = useState(preferences);
  const [saved, report] = useState(true);
  function change(value: typeof defaults) {
    setGuide(value);
    report(saveGuide(value));
  }
  return (
    <div className="grid gap-3">
      <CustomizeInfinity guide={guide} liveAI={liveAI} support={support?.guide} change={change} />
      <button type="button" className="wf-link min-h-11" onClick={() => change(defaults)}>
        Restore teaching defaults
      </button>
      {!saved && (
        <p role="status">This choice only lasts until you reload. Browser storage is unavailable.</p>
      )}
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
      <Toggle label="Live AI" value={p.liveAI} change={() => report(setPreferences({ liveAI: !p.liveAI }))} />
      <p className="text-sm text-ink-700">
        Live requests use your configured AI provider. Reviewed lessons and saved work are always available.
      </p>
      {p.liveAI && <VisitorKey />}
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
      <div className="wf-customize">
        <label className="wf-setting-row">
          Theme
          <select value={p.mapTheme}
            onChange={event => report(setPreferences({ mapTheme: event.currentTarget.value as MapTheme }))}>
            <option value="forest">Forest</option>
            <option value="midnight">Midnight</option>
            <option value="ember">Ember</option>
          </select>
        </label>
        <div data-map-theme={p.mapTheme} className="wf-theme-sample" aria-hidden="true">
          <Map size={17} /> Navigation <span>Wonder Beacon</span>
        </div>
      </div>
      <MapShadowSetting value={p.shadow} change={(shadow) => report(setPreferences({ shadow }))} />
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
export default function Settings({
  teaching = false,
  onDismiss,
}: {
  teaching?: boolean;
  onDismiss?: () => void;
}) {
  const [open, show] = useState(false);
  const [panel, pick] = useState(teaching ? 1 : 0);
  return (
    <>
      {onDismiss ? null : teaching ? (
        <button
          type="button"
          className="font-semibold text-forest underline underline-offset-2"
          onClick={() => show(true)}
        >
          Teaching style · {guideSummary(preferences())}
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
            <SettingsIcon size={21} aria-hidden />
          </button>
        </div>
      )}
      {(open || onDismiss) && (
        <Sheet
          title="Settings"
          close={() => {
            show(false);
            onDismiss?.();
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
