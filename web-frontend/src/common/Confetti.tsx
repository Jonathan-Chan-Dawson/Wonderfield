import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const COLORS = ['#C7F36B', '#FF795D', '#F2C66D', '#A8B9A0', '#F8F5EA'];

export default function Confetti({ count = 36, spread = 260 }: { count?: number; spread?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - 0.5) * spread * 2, y: -Math.random() * spread - 40, r: Math.random() * 540 - 270,
    c: COLORS[i % COLORS.length], w: 6 + Math.random() * 6, d: 0.9 + Math.random() * 0.8, round: i % 3 === 0,
  })), [count, spread]);
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute left-1/2 top-1/2">
        {bits.map((b, i) => (
          <motion.span key={i} className="absolute block" style={{ width: b.w, height: b.round ? b.w : b.w * 1.8, background: b.c, borderRadius: b.round ? 999 : 2 }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }} animate={{ x: b.x, y: [0, b.y, b.y + 260], opacity: [1, 1, 0], rotate: b.r }}
            transition={{ duration: b.d + 0.8, ease: 'easeOut', times: [0, 0.4, 1] }} />
        ))}
      </div>
    </div>
  );
}
