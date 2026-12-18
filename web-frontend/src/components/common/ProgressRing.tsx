import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props { pct: number; size: number; stroke?: number; color: string; track?: string; children?: ReactNode }

export default function ProgressRing({ pct, size, stroke = 5, color, track = 'rgba(23,61,50,.12)', children }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(100, Math.max(0, pct)) / 100) }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}
