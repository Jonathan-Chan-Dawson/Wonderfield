type WaymarkKind = 'lakeside' | 'origin' | 'mastery' | 'boss';

// The host button supplies the name, hit area and camera transform. The mark
// stays static at screen size, with no filters that shift during map movement.
export function Waymark({ kind = 'lakeside', size = 20 }: { kind?: WaymarkKind; size?: number }) {
  const water = kind === 'lakeside';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      style={{ width: size, height: size, flex: 'none', pointerEvents: 'none' }}
      stroke="#123933" strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.65" fill="#efad42">
      {kind === 'boss' ? <>
        <path d="M2 3L9 8L12 17L5 14L2 9L7 10ZM22 3L15 8L12 17L19 14L22 9L17 10Z" />
        <path d="M8 4L12 9L16 4L15 15L12 21L9 15Z" fill="#173d32" />
        <path stroke="#fff4c5" d="M11 12L12 13L13 12" />
      </> : <>
        <g transform={water ? 'translate(0 -2) scale(1 .9)' : undefined}>
          <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5Z" />
          <path fill="#fff4c5" stroke="none" d="M12 6L12 12H6L10.3 10.3Z" />
        </g>
        {water && <path fill="none" d="M7 17Q-3 19 9 20L12 22L15 20Q27 19 17 17" />}
        {kind === 'mastery' && <path fill="none" d="M3 7Q5 3 9 2M21 7Q19 3 15 2M2 16Q4 21 9 22M22 16Q20 21 15 22" />}
      </>}
    </svg>
  );
}
