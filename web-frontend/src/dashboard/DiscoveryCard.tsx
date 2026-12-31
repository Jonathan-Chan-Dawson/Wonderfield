import { ArrowUpRight } from 'lucide-react';
import type { TopicCard } from '../data/discover';
import TopicIcon from '../common/TopicIcon';

const subjects: Partial<Record<TopicCard['icon'], string>> = {
  rocket: 'Space',
  brain: 'The brain',
  code: 'Python',
  cpu: 'Machine learning',
  globe: 'The internet',
};

export default function DiscoveryCard({
  topic,
  onPick,
}: {
  topic: TopicCard;
  onPick: (t: TopicCard) => void;
}) {
  return (
    <button type="button" className={'wf-topic wf-' + topic.tone} onClick={() => onPick(topic)}>
      <span className="wf-symbol" aria-hidden="true">
        <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor">
          <circle r="38" strokeDasharray="1 4" />
          <circle r="32" strokeOpacity=".52" />
          <ellipse rx="48" ry="18" transform="rotate(-35)" strokeOpacity=".58" />
          <circle cx="-38" cy="28" r="3" fill="currentColor" />
          <path fill="currentColor" d="M32-41l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
        </svg>
        <span><TopicIcon name={topic.icon} size={30} /></span>
      </span>
      <strong className="font-display">{subjects[topic.icon] ?? topic.label}</strong>
      <ArrowUpRight aria-hidden size={18} />
    </button>
  );
}
