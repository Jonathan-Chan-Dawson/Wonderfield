import { motion } from 'framer-motion';
import { Brain, Flag, Flame, Lock, Map, Sparkles, Star, Timer, Trophy, type LucideIcon } from 'lucide-react';
import type { Achievement, Tone } from '../../utils/stats';

const ICONS: Record<string, LucideIcon> = { map: Map, sparkles: Sparkles, flag: Flag, brain: Brain, timer: Timer, flame: Flame, star: Star, trophy: Trophy };
export const TONE: Record<Tone, { bg: string; fg: string }> = {
  lime: { bg: '#C7F36B', fg: '#173D32' }, coral: { bg: '#FF795D', fg: '#173D32' },
  amber: { bg: '#F2C66D', fg: '#173D32' }, sage: { bg: '#A8B9A0', fg: '#173D32' },
};

export function BadgeIcon({ a, size = 56, earned = true }: { a: Achievement; size?: number; earned?: boolean }) {
  const Icon = earned ? ICONS[a.icon] ?? Star : Lock;
  const t = TONE[a.tone];
  return (
    <span className="relative grid shrink-0 place-items-center rounded-[34%]" style={{ width: size, height: size, background: earned ? t.bg : '#E2DAC0', color: earned ? t.fg : '#8B9A8D', boxShadow: earned ? '0 4px 0 rgba(23,61,50,.9)' : 'none', transform: earned ? 'rotate(-4deg)' : 'none' }}>
      <Icon size={size * 0.46} strokeWidth={2.2} />
    </span>
  );
}

export default function AchievementBadge({ a, earned }: { a: Achievement; earned: boolean }) {
  return (
    <motion.div whileHover={earned ? { y: -4, rotate: -1 } : undefined}
      className={`flex items-center gap-3 rounded-3xl p-4 ${earned ? 'bg-white shadow-card' : 'bg-ivory-deep/70'}`}>
      <BadgeIcon a={a} earned={earned} />
      <div className="min-w-0">
        <p className={`font-display font-bold leading-tight ${earned ? '' : 'text-ink-500'}`}>{a.title}</p>
        <p className="text-sm text-ink-500">{a.description}</p>
      </div>
    </motion.div>
  );
}
