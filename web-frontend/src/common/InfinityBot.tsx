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
  const [eyes, mouth] = faces[mood];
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
      <path d="M36 72v13q14 10 28 0V72" fill="#ff9973" />
      <path d="M41 82q4-8 9 0t9 0q-4-8-9 0t-9 0" strokeWidth="2" />
      <g className="bot-head">
        <path d="M49 28Q48 15 56 10" stroke="#ffedbb" strokeWidth="5" />
        <path d="M51 16Q49 0 73 3Q69 20 51 16" fill="#ccf65f" />
        <path d="M50 18Q33 20 32 7Q47 4 50 18" fill="#75cc86" />
        <rect x="3" y="41" width="94" height="25" rx="9" fill="#ff8d65" />
        <rect x="12" y="21" width="76" height="58" rx="24" fill="#d3d5af" />
        <rect x="14" y="23" width="72" height="49" rx="21" fill="#fff9e7" stroke="none" />
        <rect x="19" y="33" width="62" height="37" rx="16" fill="#153c35" />
        <path d="M25 48q1-10 14-10" stroke="#355c4c" />
        {zero ? (
          <circle cx="50" cy="51" r="13" stroke="#9ae9ff" strokeWidth="5" />
        ) : (
          <g stroke="#c8fc79">
            <path className="bot-eyes" d={eyes} strokeWidth="5.5" />
            <path d={mouth} strokeWidth="2.8" />
          </g>
        )}
        <path d="M28 60h5m34 0h5" stroke="#ff9982" />
      </g>
    </svg>
  );
}
