import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { TopicCard } from '../../data/discover';
import TopicIcon from '../common/TopicIcon';

export const TONES: Record<TopicCard['tone'], string> = {
  forest: 'bg-forest text-ivory', lime: 'bg-lime text-forest', coral: 'bg-coral text-forest', amber: 'bg-amber text-forest', sage: 'bg-sage text-forest',
};

export default function DiscoveryCard({ topic, onPick, tall = false }: { topic: TopicCard; onPick: (t: TopicCard) => void; tall?: boolean }) {
  return (
    <motion.button whileHover={{ y: -6, rotate: -1 }} whileTap={{ scale: 0.97 }} onClick={() => onPick(topic)}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] p-5 text-left shadow-card ${TONES[topic.tone]} ${tall ? 'min-h-[190px]' : 'min-h-[150px]'}`}>
      <span className="absolute -bottom-6 -right-6 opacity-15 transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-12"><TopicIcon name={topic.icon} size={120} /></span>
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/25"><TopicIcon name={topic.icon} /></span>
      <span className="relative mt-6 flex items-end justify-between gap-2">
        <span className="font-display text-xl font-bold leading-tight">{topic.label}</span>
        <ArrowUpRight size={20} className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </motion.button>
  );
}
