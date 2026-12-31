import { useId, type ReactNode } from 'react';

// Village atlas indices. Details use 100 units across the original crop, with
// (0, 0) at its bottom centre. The host keeps its anchors, shadows and hit areas.
const mill = 0, cottages = 1, dock = 2, dome = 4, heron = 6, ring = 7;

function Bank({ art }: { art: number }) {
  const soil = useId();
  const yard = art === cottages;
  const rushes = art === heron;
  return (
    <>
      <defs>
        <radialGradient id={soil}>
          <stop stopColor={rushes ? '#275857' : '#836536'} stopOpacity=".82" />
          <stop offset=".62" stopColor={rushes ? '#3e7363' : '#91804b'} stopOpacity=".64" />
          <stop offset="1" stopColor="#647443" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cy={yard ? -21 : -9} rx={rushes ? 53 : 59} ry={yard ? 29 : 19} fill={'url(#' + soil + ')'} />
      {yard && (
        <g opacity=".83">
          <path fill="#97754c" d="M-39-16q10 7 34 6l-4-21 7-15 2 5-4 14 5 16 15-7 2 5L1-5l-27-2Z" />
          <path fill="#c9ab77" d="M-31-13l6 1 3 3-10-2ZM-19-10l9-1 1 3-8 1ZM-6-14l5-2 1 4-4 2Z
            M-6-19l-2-5 5-1 1 6ZM-7-29l6-6v5ZM-1-9l6-1-3 3-8 1ZM7-12l8-5-1 4-6 3Z" />
          <path fill="none" stroke="#eed59c" strokeDasharray="2 4 1 6"
            d="M-34-15Q-23-10-5-10M-7-24L-6-36M-10-4l21-8" />
        </g>
      )}
    </>
  );
}

function Verge() {
  return (
    <g opacity=".88">
      <path fill="#415738" d="M-12 0l6-3-2-5 5 5 2-8 2 6 5-4-2 5 4 1 3 3-15 1Z" />
      <path fill="#899444" d="M-10-1l4-3 1 1 3-5 .5 4 4-2-1 3 5-1 1 3-8 1Z" />
      <path fill="none" stroke="#61772c" d="M-7-1l-3-5M-2-1l1-8M1-1q2-6 7-6M5-1l6-2" />
      <path fill="#dad172" d="M-8-3l3-1 1 2h-4ZM1-4l3-2-1 2ZM6-2h2v1H6Z" />
      <path fill="#bba982" d="M-12 1l2-2 2 1-1 1Zm17-1 2-1 2 1-1 1Z" />
    </g>
  );
}

function Waterline({ submerged }: { submerged: boolean }) {
  return (
    <g transform={submerged ? 'translate(0 -36)' : 'translate(0 -6)'}
      fill="none" strokeLinecap="round">
      <path stroke="#23596d" strokeWidth="2.4" opacity=".52"
        d="M-43-12q12 4 24 1M-27-1q9 3 21 1M-6-9q15 3 36-1M26-4l9-1" />
      <path stroke="#ace5df" strokeWidth=".9" opacity=".62"
        d="M-44-13q9 3 21 1M-26-2q9 3 19 1M-3-10q10 2 21 0M22-11l9-1M24-5l8-1" />
      <path stroke="#efffea" strokeWidth="1.2" opacity=".65" d="M-21 2h6m3 0h1M-4-7h5M13-9h3" />
    </g>
  );
}

function Submerged({ children }: { children: ReactNode }) {
  const id = useId();
  // Soften only the far rim under the water. Keep the host's quiet / awake
  // opacity, pool clip and motion preferences independent of the artwork.
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".08" />
          <stop offset=".52" stopColor="white" stopOpacity=".84" />
          <stop offset=".78" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity=".45" />
        </linearGradient>
        <mask id={id + '-depth'} maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill={'url(#' + id + ')'} />
        </mask>
      </defs>
      <g mask={'url(#' + id + '-depth)'}>{children}</g>
    </>
  );
}

export function ShoreDetail({ art, width, clue = false, children }: {
  art: number;
  width: number;
  clue?: boolean;
  children: ReactNode;
}) {
  const scale = 'scale(' + width / 100 + ')';
  const bank = art === cottages || art === mill || art === heron;
  if (!bank && art !== dock && art !== ring && !(art === dome && clue)) return <>{children}</>;
  return (
    <g pointerEvents="none" aria-hidden="true">
      {bank && <g transform={scale}><Bank art={art} /></g>}
      {art === ring ? <Submerged>{children}</Submerged>
        : art === heron ? <g transform="scale(.84)">{children}</g> : children}
      <g transform={scale}>
        {art === cottages && <>
          <g transform="translate(-24 -7) scale(.75)"><Verge /></g>
          <g transform="translate(32 -6) scale(-.87 .78)"><Verge /></g>
          <g transform="translate(-43 -13) scale(.55)"><Verge /></g>
        </>}
        {art === mill && <g transform="translate(-27 -5) scale(.75)"><Verge /></g>}
        {art === heron && <g transform="translate(16 -5)"><Verge /></g>}
        {(art === dock || art === ring) && <Waterline submerged={art === ring} />}
        {art === dome && clue && (
          // The painted dial is on the right of the doorway. Both hands
          // remain stopped at 4:17, even while the rest of the mill runs.
          <g transform="translate(35 -30.5)" strokeLinecap="round">
            <path d="M0-5.1V0" transform="rotate(102)" stroke="#fff0ad" strokeWidth="1.15" />
            <path d="M0-3.5V0" transform="rotate(128.5)" stroke="#ffd16a" strokeWidth="1.25" />
            <circle r=".85" fill="#fff3bf" />
          </g>
        )}
      </g>
    </g>
  );
}
