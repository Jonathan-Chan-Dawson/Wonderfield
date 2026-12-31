import { useEffect, useId, useRef, type ReactNode } from 'react';
import { StudyDock, type StudyAction } from './StudyDock';
import { MapIcon } from './MapIcon';
import './mapOverlay.css';
import type { MapTheme } from '../../hooks/usePreferences';
import './mapTheme.css';
import './controlOptions.css';

type Action = () => void;
type CameraProps = { onZoomIn: Action; onZoomOut: Action; onRecenter: Action };

export type MapSelection = {
  id: string;
  number: number;
  title: string;
  /** Human-readable activity label from the registry. */
  type: string;
  /** True only for a discovery already kept in the Journal. */
  saved?: boolean;
  onOpen: Action;
  onClose: Action;
  onPlace?: Action;
};

export type MapOverlayProps = CameraProps & {
  title: string;
  theme?: MapTheme;
  study: StudyAction;
  onGrow?: Action;
  selected?: MapSelection | null;
  hideDock?: boolean;
  placesOpen?: boolean;
  onBack: Action;
  onDetails: Action;
  onJournal: Action;
  onSatchel: Action;
  onSettings: Action;
  onPlaces: Action;
  onPlace: Action;
  onDiscover: Action;
};

// The marker owns its position, activation, and accessible name, even when its label fades out.
export function MapLabel({ kind, children }: { kind: 'beacon' | 'stop'; children: ReactNode }) {
  return (
    <span className="wf-map-label wf-map-glass" data-kind={kind}>
      <MapIcon name={kind === 'beacon' ? 'discover' : 'journal'} />
      <span>{children}</span>
    </span>
  );
}

// The same controls can be placed inside Places without the desktop positioning.
export function MapCamera({ onZoomIn, onZoomOut, onRecenter }: CameraProps) {
  return (
    <div className="wf-map-camera wf-map-glass nodrag nopan nowheel" role="group" aria-label="Map camera">
      <button type="button" onClick={onZoomIn} aria-label="Zoom in" title="Zoom in"><MapIcon name="plus" /></button>
      <button type="button" onClick={onZoomOut} aria-label="Zoom out" title="Zoom out"><MapIcon name="minus" /></button>
      <button type="button" onClick={onRecenter} aria-label="Recenter map" title="Recenter map"><MapIcon name="center" /></button>
    </div>
  );
}

function StopSheet({ stop }: { stop: MapSelection }) {
  const { onClose } = stop;
  const heading = useId();
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    const panel = sheet.current!;
    panel.focus({ preventScroll: true });
    return () => {
      // Never steal focus from a lesson, placement picker or another destination.
      if (previous instanceof HTMLElement && previous.isConnected &&
        (document.activeElement === document.body || panel.contains(document.activeElement))) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      onClose();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onClose]);

  return (
    <section role="dialog" aria-labelledby={heading} tabIndex={-1} ref={sheet}
      className="wf-map-sheet wf-map-glass nowheel">
      <div className="wf-map-caption">
        <MapIcon name="journal" />
        <span>{stop.type} · Stop {stop.number}</span>
        <button type="button" aria-label="Close stop details" onClick={onClose}><MapIcon name="close" /></button>
      </div>
      <h2 id={heading}>{stop.title}</h2>
      {stop.saved && <p>Saved in your Discovery Journal</p>}
      <div className="wf-map-choices">
        <button type="button" className="wf-map-primary" onClick={stop.onOpen}>
          <MapIcon name="journal" />Open {stop.type.split(' · ').slice(-1)[0].toLowerCase()}
        </button>
        {stop.onPlace && <button type="button" onClick={stop.onPlace}><MapIcon name="place" />Plant a Wonderseed</button>}
      </div>
    </section>
  );
}

export default function MapOverlay(props: MapOverlayProps) {
  const { title, selected } = props;
  const beaconHint = useId();
  const group = useRef<HTMLDivElement>(null);
  const returnTo = useRef<'places' | 'beacon' | null>(null);
  const dockVisible = !props.hideDock && !selected && !props.placesOpen;

  // Placement and Places unmount the dock. Restore the new button only when
  // another destination (a lesson or dialog, for example) hasn't taken focus.
  function fromDock(button: 'places' | 'beacon', action: Action) {
    return () => {
      returnTo.current = button;
      action();
    };
  }
  useEffect(() => {
    if (!dockVisible || !returnTo.current) return;
    if (document.activeElement === document.body)
      group.current?.querySelector<HTMLButtonElement>('.sd-' + returnTo.current)?.focus({ preventScroll: true });
    returnTo.current = null;
  }, [dockVisible]);
  return (
    <div ref={group} data-map-theme={props.theme ?? 'forest'} className="wf-map-ui nopan nodrag nowheel" role="group" aria-label="World controls" data-places={props.placesOpen}>
      <span id={beaconHint} className="sr-only">Place the Wonderseed anywhere on the map.</span>
      <div className="wf-map-top">
        <div className="wf-map-world wf-map-glass">
          <button type="button" aria-label="Back" onClick={props.onBack}><MapIcon name="back" /></button>
          <button type="button" title={title} aria-label={title + ' · World details'} onClick={props.onDetails}>
            <span>{title}</span><MapIcon name="down" />
          </button>
        </div>
        <div className="wf-map-tools wf-map-glass">
          <button type="button" onClick={props.onJournal}><MapIcon name="journal" />Journal</button>
          <button type="button" onClick={props.onSatchel}
            aria-describedby={beaconHint} title="Wonderseed and notes">
            <MapIcon name="satchel" />Field Kit
          </button>
          <button type="button" onClick={props.onSettings}><MapIcon name="settings" />Settings</button>
        </div>
      </div>
      {props.hideDock ? null : selected ? <StopSheet key={selected.id} stop={selected} /> : (
        dockVisible && <StudyDock worldTitle={title} study={props.study} places={fromDock('places', props.onPlaces)}
          ask={props.onDiscover} place={fromDock('beacon', props.onPlace)}
          grow={props.onGrow && fromDock('beacon', props.onGrow)} />
      )}
      {!props.hideDock && !props.placesOpen && <MapCamera onZoomIn={props.onZoomIn} onZoomOut={props.onZoomOut} onRecenter={props.onRecenter} />}
    </div>
  );
}
