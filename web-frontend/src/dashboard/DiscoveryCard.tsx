import { ArrowUpRight } from 'lucide-react';
import type { TopicCard } from '../data/discover';
import TopicIcon from '../common/TopicIcon';

export default function DiscoveryCard({
  topic,
  onPick,
}: {
  topic: TopicCard;
  onPick: (t: TopicCard) => void;
}) {
  return (
    <button className={'wf-topic wf-' + topic.tone} onClick={() => onPick(topic)}>
      <span className="wf-symbol">
        <TopicIcon name={topic.icon} size={26} />
      </span>
      <span className="font-display">{topic.label}</span>
      <ArrowUpRight size={19} />
    </button>
  );
}
