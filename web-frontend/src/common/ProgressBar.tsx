import { motion } from 'framer-motion';

export default function ProgressBar({ pct, className = '', tone = 'lime' }: { pct: number; className?: string; tone?: 'lime' | 'coral' }) {
  return (
    <div className={`h-2.5 overflow-hidden rounded-full bg-forest/10 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={`h-full rounded-full ${tone === 'lime' ? 'bg-forest' : 'bg-coral'}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
    </div>
  );
}
