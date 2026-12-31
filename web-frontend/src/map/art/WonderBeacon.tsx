import { useId } from 'react';

export type BeaconVariant = 'idle' | 'preview' | 'active' | 'abandoned' | 'icon';

// The parent owns focus, labels and which single device is projecting.
// The shaft overflows above the square without enlarging its layout or hit area.
export function WonderBeacon({ size = 48, variant = 'idle' }: { size?: number; variant?: BeaconVariant }) {
  const id = useId().replace(/:/g, '');
  const paint = (name: string) => 'url(#' + id + name + ')';
  const broken = variant === 'abandoned';
  const projecting = variant === 'active' || variant === 'preview';
  const small = size <= 32 || variant === 'icon';
  const span = variant === 'preview' ? 90 : 235;
  const arch = broken
    ? 'M39 12A31 31 0 0 0 24 59M30 65L38 70M62 70A31 31 0 0 0 80 43'
    : 'M39 12A31 31 0 0 0 24 59M30 65L38 70M62 70A31 31 0 0 0 79 30M75 23L62 12';
  return (
    <svg aria-hidden="true" focusable="false" data-wonder-beacon={variant} width={size} height={size}
      style={{ display:'block', position:'relative', overflow:'visible', pointerEvents:'none', maxWidth:'none' }}
      viewBox="0 0 100 100" strokeLinejoin="round">
      <defs>
        <linearGradient id={id+'brass'} x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="#fff4b3"/><stop offset=".2" stopColor="#e6ad52"/>
          <stop offset=".43" stopColor="#8c4d22"/><stop offset=".53" stopColor="#ffde82"/>
          <stop offset=".76" stopColor="#c38131"/><stop offset="1" stopColor="#724529"/>
        </linearGradient>
        <linearGradient id={id+'alloy'} x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#85b8a8"/><stop offset=".33" stopColor="#386263"/>
          <stop offset=".65" stopColor="#20343e"/><stop offset="1" stopColor="#101b26"/>
        </linearGradient>
        <radialGradient id={id+'shadow'}>
          <stop stopColor="#0a121a" stopOpacity=".9"/><stop offset="1" stopColor="#091c26" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id={id+'light'}>
          <stop stopColor="#fffad3"/><stop offset=".32" stopColor="#ffc54b" stopOpacity=".78"/>
          <stop offset="1" stopColor="#ff8a14" stopOpacity="0"/>
        </radialGradient>
        {projecting && <>
        <linearGradient id={id+'edge'}>
          <stop stopColor="white" stopOpacity="0"/><stop offset=".32" stopColor="white" stopOpacity=".17"/>
          <stop offset=".46" stopColor="white" stopOpacity=".44"/><stop offset=".48" stopColor="white"/>
          <stop offset=".52" stopColor="white"/><stop offset=".54" stopColor="white" stopOpacity=".44"/>
          <stop offset=".68" stopColor="white" stopOpacity=".17"/><stop offset="1" stopColor="white" stopOpacity="0"/>
        </linearGradient>
        <mask id={id+'soft'} maskUnits="userSpaceOnUse" x="20" width="60" y={14-span} height={span}>
          <rect x="20" width="60" y={14-span} height={span} fill={paint('edge')}/>
        </mask>
        <linearGradient id={id+'ray'} gradientUnits="userSpaceOnUse" x1="50" y1="14" x2="50" y2={14-span}>
          <stop stopColor="#fffbd0"/><stop offset=".38" stopColor="#ffe683" stopOpacity=".95"/>
          <stop offset=".78" stopColor="#ffbf40" stopOpacity=".54"/><stop offset="1" stopColor="#ffc63b" stopOpacity="0"/>
        </linearGradient></>}
      </defs>
      {variant!=='icon' && <ellipse cx="54" cy="90" rx="46" ry="11" fill={paint('shadow')}/>}
      {projecting && <g data-beam="local" opacity={variant === 'preview' ? .54 : 1}>
        <ellipse cx="50" cy="87" rx="45" ry="13" fill={paint('light')} opacity=".65"/>
        <rect x="20" y={14-span} width="60" height={span} fill={paint('ray')} mask={paint('soft')}/>
      </g>}
      <g stroke="#15242b" strokeWidth="2">
        <path fill={paint('alloy')} d="M34 66L24 76 13 81 10 91 28 91 37 84H61L73 92 91 91 86 79 73 74 64 65Z"/>
        <path fill={paint('brass')} d="M17 81L30 74 39 76 25 83 23 89 15 89ZM63 77L72 74 83 80 86 88 79 87Z"/>
        <path fill={paint('alloy')} d="M26 71Q50 63 74 71L70 84 54 91 40 89 29 83Z"/>
        {!small && <path d="M17 85L24 82M31 81l6 2M65 80l3-1M75 80l4 2" fill="none" stroke="#f1d48e" strokeWidth="1.5"/>}
        <ellipse cx="50" cy="71" rx="24" ry="7" fill={paint('brass')}/>
        <ellipse cx="50" cy="71" rx="15" ry="4" fill="#162632"/>
        <path d="M43 79H57L60 95H40Z" fill={paint('brass')}/>
        <path d="M46 82H54L56 96H44Z" fill={paint('alloy')}/>
      </g>
      <g transform={broken?'rotate(-15 50 70)':undefined}>
        <g fill="none" strokeLinecap="butt">
          <path d={arch} stroke="#172732" strokeWidth={small?15:12}/>
          <path d={arch} stroke={paint('brass')} strokeWidth={small?10:8}/>
          {!small && <path d={arch} stroke="#ffefae" strokeWidth="1.5" strokeDasharray="11 1 5 9" transform="translate(-1 -2)"/>}
          <path d="M9 54Q0 44 40 33M67 29Q93 26 91 33" stroke="#273436" strokeWidth="6"/>
          <path d="M9 54Q0 44 40 33M67 29Q93 26 91 33" stroke="#e6ae52" strokeWidth="3"/>
        </g>
        <circle cx="50" cy="41" r="22" fill={broken?'#213338':paint('light')}/>
        <g fill={broken?'#72998d':'#ffb530'}>
          <path d="M50 17L57 34 72 41 57 48 50 65 43 48 28 41 43 34Z" stroke="#794a22" strokeWidth="1.4"/>
          <path d="M50 17L50 41H28L43 34ZM50 41H72L57 48 50 65Z" fill={broken?'#335155':'#fff9b4'}/>
          <path d="M50 28L56 41 50 54 44 41Z" fill={broken?'#b0ccad':'#fffef0'}/>
        </g>
        <g fill="none">
          <path d="M8 49C3 69 98 43 91 32" stroke="#162832" strokeWidth="8"/>
          <path d="M8 49C3 69 98 43 91 32" stroke={paint('brass')} strokeWidth="5"/>
          <path d="M9 49C6 67 95 42 90 32" stroke="#fff3bd" strokeWidth="1.4"/>
        </g>
        <path fill={paint('alloy')} stroke="#172631" strokeWidth="2" d="M39 12L50 9 61 12 58 19 50 22 42 19Z"/>
        <ellipse cx="50" cy="14" rx="9" ry="3.7" fill="#14222a" stroke="#edc474" strokeWidth="2"/>
        {!broken && <path d="M45 14H55M39 71H61" stroke="#fff8c3" strokeWidth="2.6"/>}
        {projecting && <circle cx="50" cy="14" r="21" fill={paint('light')}/>}
      </g>
    </svg>
  );
}
