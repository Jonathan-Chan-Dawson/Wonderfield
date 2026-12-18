import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const STEPS = ['Reading your prompt…', 'Mapping the territory…', 'Connecting modules…', 'Planting your world…'];

export default function GeneratingOverlay() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 600);
    return () => clearInterval(t);
  }, []);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[60] grid place-items-center bg-forest-900/95 text-ivory backdrop-blur" role="status" aria-live="polite">
      <div className="text-center">
        <div className="relative mx-auto mb-8 h-44 w-44">
          <motion.div className="absolute inset-[58px] rounded-full bg-lime shadow-glow" animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />
          {[['#FF795D', 'inset-0'], ['#F2C66D', 'inset-4'], ['#A8B9A0', 'inset-8']].map(([c, inset], k) => (
            <div key={c} className={`orbit absolute ${inset} rounded-full border border-dashed border-ivory/15`} style={{ animationDuration: `${2 + k * 1.1}s`, animationDirection: k % 2 ? 'reverse' : 'normal' }}>
              <span className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: c }} />
            </div>
          ))}
        </div>
        <p className="font-display text-3xl font-bold">Building your world</p>
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-sage">{STEPS[i]}</motion.p>
      </div>
    </motion.div>
  );
}
