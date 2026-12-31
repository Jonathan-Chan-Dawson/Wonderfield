import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Compass, MapPin, MessageCircle, Mountain, X } from 'lucide-react';
import { WonderBeacon } from '../art/WonderBeacon';
import './studyDock.css';
import { BeaconGlyph } from './BeaconGlyph';

type Action = () => void;
export type StudyAction = { label: string; title: string; open: Action };

type Props = {
  worldTitle: string;
  study: StudyAction;
  places: Action;
  ask: Action;
  place: Action;
  grow?: Action;
};

export function StudyDock({ worldTitle, study, places, ask, place, grow }: Props) {
  const [opened, show] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  const focusChoice = useRef(false);

  function close() {
    show(false);
    trigger.current?.focus({ preventScroll: true });
  }

  // The tool is a disclosure over a usable map. Moving to another control
  // should dismiss it without taking focus back from that control.
  useEffect(() => {
    if (!opened) return;
    if (focusChoice.current) panel.current?.querySelector<HTMLButtonElement>('.bm-choice')?.focus();
    function outside(event: Event) {
      const target = event.target;
      if (target instanceof Node && !trigger.current?.contains(target) && !panel.current?.contains(target))
        show(false);
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
    };
  }, [opened]);

  const actions = [
    { name: 'Ask a question', detail: 'Get help or start a lesson', Icon: MessageCircle, run: ask },
    { name: 'Place on map', detail: 'Choose a spot for your question', Icon: MapPin, run: place },
    ...(grow ? [{ name: 'Grow volcanic land', detail: 'Local preview · Optional lesson', Icon: Mountain, run: grow }] : []),
  ];

  return (
    <div className="study-dock" role="group" aria-label="Map actions"
      onKeyDown={event => {
        if (!opened) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          event.stopPropagation();
          const rows = Array.from(panel.current!.querySelectorAll<HTMLButtonElement>('.bm-choice'));
          const index = rows.findIndex(row => row === document.activeElement);
          const next = event.key === 'ArrowDown' ? index + 1 : index <= 0 ? rows.length - 1 : index - 1;
          rows[next % rows.length].focus();
        }
      }}>
      <button className="sd-places" onClick={places}>
        <Compass size={23} aria-hidden />Places
      </button>
      <button className="sd-study" onClick={study.open} title={study.title}>
        <span className="sd-book"><BookOpen size={21} aria-hidden /></span>
        <span className="sd-caption">{study.label}<strong>{study.title}</strong></span>
        <ArrowRight size={19} aria-hidden />
      </button>
      <button className="sd-beacon" ref={trigger} aria-label="Wonder Beacon" aria-expanded={opened}
        aria-controls={opened ? id : undefined}
        onClick={event => {
          focusChoice.current = event.detail === 0;
          show(!opened);
        }}>
        <BeaconGlyph size={26} />
        <span><span className="sd-wide">Wonder </span>Beacon</span>
      </button>
      {opened && (
        <section className="bm-panel" ref={panel} id={id} aria-label="Wonder Beacon actions">
          <header className="bm-head">
            <svg className="bm-orbits" viewBox="0 0 340 92" aria-hidden="true" fill="none">
              <g stroke="currentColor" strokeWidth=".7">
                <ellipse cx="46" cy="47" rx="38" ry="38"/>
                <circle cx="46" cy="47" r="44" strokeDasharray="1 5"/>
                <path d="M-14 89C29 10 89 4 188 12S283 3 354 4M-10 73Q35 22 122 -12"/>
              </g>
              <g fill="currentColor">
                <circle cx="82" cy="35" r="2"/><circle cx="211" cy="13" r="1.5"/>
                <path d="M274 6l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z"/>
              </g>
            </svg>
            <WonderBeacon size={57} />
            <div className="bm-heading"><h2>Wonder Beacon</h2><p>{worldTitle}</p></div>
            <button aria-label="Close Wonder Beacon" onClick={close}><X size={20} aria-hidden /></button>
          </header>
          <div className="bm-choices">
            {actions.map(({ name, detail, Icon, run }, index) => (
              <button key={name} className="bm-choice" aria-label={name} aria-describedby={id + index} onClick={() => { close(); run(); }}>
                <Icon size={21} aria-hidden />
                <span>{name}<small id={id + index}>{detail}</small></span>
                <ChevronRight size={18} aria-hidden />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
