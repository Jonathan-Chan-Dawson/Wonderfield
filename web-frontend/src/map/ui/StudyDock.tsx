import { ArrowRight, BookOpen, Compass, Map, MapPin, MessageCircle, Mountain, X } from 'lucide-react';
import { WonderBeacon } from '../art/WonderBeacon';
import { layout } from './layout';
import './studyDock.css';

type Action = () => void;
export type StudyAction = { label: string; title: string; open: Action };

export function StudyDock({ study, places, beacon }: {
  study: StudyAction; places: Action; beacon: Action;
}) {
  const split = layout === 'b';
  return (
    <div className={'study-dock dock-' + layout} role="group" aria-label="Map actions">
      <button onClick={places} className="sd-places">
        {split ? <Compass size={21} /> : <Map size={21} />}Places
      </button>
      <button className="sd-study" onClick={study.open} title={study.title}>
        <BookOpen size={21} />
        <span>{study.label}{split && <strong>{study.title}</strong>}</span>
        <ArrowRight size={18} />
      </button>
      <button className="sd-beacon" onClick={beacon} aria-label="Wonder Beacon">
        <WonderBeacon size={split ? 42 : 28} variant="icon" />
        <span><span className="sd-wide">Wonder </span>Beacon</span>
      </button>
    </div>
  );
}

export function BeaconMenu({ ask, place, example, close }: {
  ask: Action; place: Action; example?: Action; close: Action;
}) {
  return (
    <>
      <div className="bm-head">
        <WonderBeacon size={48} variant="idle" />
        <h2>Wonder Beacon</h2>
        <button aria-label="Close Wonder Beacon" onClick={close}><X size={20} /></button>
      </div>
      <div className="bm-choices">
        <button onClick={ask}><MessageCircle /><span>Ask a question<small>Write first, then choose a spot</small></span><ArrowRight /></button>
        <button onClick={place}><MapPin /><span>Place on map<small>Start with a location</small></span><ArrowRight /></button>
        {example && <button onClick={example}><Mountain /><span>Grow volcanic land<small>Local preview · Optional lesson</small></span><ArrowRight /></button>}
      </div>
    </>
  );
}
