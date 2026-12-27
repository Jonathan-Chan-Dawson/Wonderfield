import { useEffect, useId, useRef } from 'react';
import { BeaconGlyph } from './BeaconGlyph';
import { MapIcon } from './MapIcon';
import './fieldTools.css';
import './volcanicPreview.css';

type Props = {
  question: string;
  lesson: boolean;
  distance: number;
  error?: string;
  lessonUnavailable?: string;
  onLesson: (value: boolean) => void;
  onMove: () => void;
  onRefine: () => void;
  onCancel: () => void;
  onApply: () => void;
};

/** The map remains interactive. Only the host can commit a validated patch. */
export function VolcanicPreview({
  question, lesson, distance, error, lessonUnavailable,
  onLesson, onMove, onRefine, onCancel, onApply,
}: Props) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  const message = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const before = document.activeElement;
    const node = panel.current!;
    node.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected &&
          (document.activeElement === document.body || node.contains(document.activeElement))) {
        before.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing ||
          document.querySelector('dialog[open]')) return;
      event.preventDefault();
      onCancel();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onCancel]);

  useEffect(() => {
    if (error) message.current?.scrollIntoView({ block: 'nearest' });
  }, [error]);

  // If capacity changed, never silently convert a combined request to terrain only.
  const blocked = Boolean(lessonUnavailable && lesson);
  const units = Math.round(distance);
  return (
    <section ref={panel} tabIndex={-1} aria-labelledby={id} aria-describedby={id + '-effect'}
      className="wf-field wf-map-glass wf-volcanic nowheel nopan nodrag">
      <div className="wf-field-head">
        <span className="wf-volcanic-source"><BeaconGlyph />Wonder Beacon · Preview</span>
        <button type="button" aria-label="Cancel" title="Cancel" onClick={onCancel}>
          <MapIcon name="close" />
        </button>
      </div>
      <h2 id={id}>Volcanic extension</h2>
      <p id={id + '-effect'}>Extends the shore · No AI</p>
      <details>
        <summary>Original request</summary>
        <p>{question}</p>
        {Number.isFinite(units) && units >= 0 && (
          <p>{distance === 0 ? 'At the Wonder Beacon' :
            units === 0 ? 'Less than one map unit from the Wonder Beacon' :
            `About ${units} map ${units === 1 ? 'unit' : 'units'} from the Wonder Beacon`}</p>
        )}
      </details>
      <label className="wf-volcanic-lesson">
        <input type="checkbox" checked={lesson} disabled={Boolean(lessonUnavailable && !lesson)}
          aria-describedby={id + '-scope'} onChange={event => onLesson(event.currentTarget.checked)} />
        Include an authored lesson
      </label>
      <p id={id + '-scope'} role="status" aria-atomic="true">
        {lessonUnavailable || (lesson ? 'How lava builds new land' : 'Terrain only. No lesson added.')}
        {blocked && ' Uncheck the lesson to apply terrain only.'}
      </p>
      {error && <p role="alert" ref={message}>{error}</p>}
      <div className="wf-field-row">
        <button type="button" onClick={onMove}><MapIcon name="place" />Move</button>
        <button type="button" onClick={onRefine}>Refine</button>
        <button type="button" className="wf-field-primary" disabled={blocked}
          onKeyDown={event => { if (event.repeat && event.key === 'Enter') event.preventDefault(); }}
          onClick={event => { if (event.detail < 2) onApply(); }}>Apply</button>
      </div>
    </section>
  );
}
