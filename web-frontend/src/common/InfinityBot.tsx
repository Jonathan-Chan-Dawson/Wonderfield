import { useId } from 'react';
import './infinity.css';

const faces = {
  happy: ['M36 49v9M64 49v9', 'M44 61q6 7 12 0'],
  curious: ['M36 47v10M64 51v6', 'M46 62q4 3 9-1'],
  thinking: ['M31 54h10M60 51l9-2', 'M46 63h8'],
  proud: ['M30 55q6-12 12 0M58 55q6-12 12 0', 'M42 60q8 12 16 0'],
  surprised: ['M35 47v9M65 47v9', 'M46 62a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
  determined: ['M30 48l11 5v4M70 48l-11 5v4', 'M45 63l10-2'],
  playful: ['M32 47v10M59 51l10 4-10 2', 'M43 60q6 9 13 0'],
};
export type Mood = keyof typeof faces;

export default function InfinityBot({
  mood = 'happy',
  size = 52,
  zero = false,
}: {
  mood?: Mood;
  size?: number;
  zero?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const [eyes, mouth] = faces[mood];
  const small = size < 35;
  const screen = zero ? '#101a34' : '#0c3433';
  const light = zero ? '#aff1ff' : '#d3ff8a';
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      className={'infinity-bot ' + mood + (zero ? ' field-zero' : '')}
      viewBox="0 0 100 94"
      fill="none"
      stroke="#11392e"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={id + 'shell'} x2=".35" y2="1">
          <stop stopColor="#fffff5" />
          <stop offset=".64" stopColor="#fff0c9" />
          <stop offset="1" stopColor="#c1aa79" />
        </linearGradient>
        <linearGradient id={id + 'glass'} x2=".32" y2="1">
          <stop stopColor={zero ? '#365779' : '#26605a'} />
          <stop offset=".64" stopColor={screen} />
          <stop offset="1" stopColor={zero ? '#21274c' : '#114643'} />
        </linearGradient>
      </defs>
      <path d="M32 70l5 15q13 11 26 0l5-15" fill="#ba643c" />
      <path d="M37 79q13 5 26 0l-2 6q-11 7-22 0Z" fill="#f5b168" stroke="none" />
      <g className="bot-head">
        <path d="M50 24q1-10 7-14" strokeWidth="5" />
        <path d="M51 16Q51 1 73 3Q69 20 51 16" fill="#c2ec66" />
        <path d="M49 18Q33 22 29 7Q46 5 49 18" fill="#6ccd82" />
        {!small && <path d="M39 13l9 5m6-4 10-6" stroke="#367344" strokeWidth="1.8" />}
        <rect x="3" y="40" width="94" height="24" rx="10" fill="#df804a" />
        <path d="M7 49v5m86-5v5" stroke="#ffe4a7" strokeWidth="2" />
        <rect x="12" y="21" width="76" height="57" rx="24" fill={'url(#' + id + 'shell)'} />
        <path d="M23 35q6-10 20-10" stroke="#fff" strokeWidth="3" />
        <rect x="18" y="31" width="64" height="40" rx="16" fill={'url(#' + id + 'glass)'} />
        {!small && <path d="M23 45q2-10 14-10h9" stroke="#a2d6cf" opacity=".38" strokeWidth="2" />}
        {zero ? (
          <g stroke={light}>
            <path d="M54 38a13 13 0 1 1-9 0" strokeWidth="5" />
            <path d="M50 43v8" />
          </g>
        ) : (
          <g stroke={light}>
            <path className="bot-eyes" d={eyes} strokeWidth={small ? 7 : 5.5} />
            <path d={mouth} strokeWidth={small ? 4 : 2.8} />
            {mood === 'curious' && <path d="M31 41q5-4 10-1" strokeWidth="2.5" />}
            {mood === 'surprised' && <path d="M30 41l9-2m22 0 9 2" strokeWidth="2.5" />}
            {mood === 'thinking' && <path d="M30 47h10m20-3 8-3" strokeWidth="2.5" />}
            {['happy', 'proud', 'playful'].includes(mood) && <path d="M27 60h5m36 0h5" stroke="#ffab8a" />}
          </g>
        )}
      </g>
    </svg>
  );
}
