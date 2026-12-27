import { useId } from 'react';
import type { FindId } from './finds';

type Paint = { changed: boolean; metal: string; glow: string };

function Pines({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    {[[-12, .65], [11, .74], [0, 1]].map(([dx, s]) => (
      <g key={dx} transform={`translate(${dx} 0) scale(${s})`}>
        <path fill="#122e30" d="M-2 0v-8l-12 2 9-12-6 1 8-13-4 1 7-20 7 19-4-1 8 13-6-1 9 13-12-2v8Z" />
        <path fill="#578471" d="M0-47l-6 17 6-5-9 16 7-4-10 15 12-7 5 1-7-11 5 3-5-11 4 2Z" />
        <path fill="#bdc57c" d="M0-45l-5 13 4-5-6 15 6-5-8 14 5-6Z" />
      </g>
    ))}
  </g>;
}

function Yard({ changed, metal, glow }: Paint) {
  return <>
    <Pines x={165} y={77} size={1.25} /><Pines x={47} y={92} />
    {[[181,82,.57],[144,94,.74],[84,115,1.07]].map(([x,y,s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`}>
        <path fill="#182e30" stroke="#9e8350" strokeWidth="2" d="M-39-46l8 35h64l6-35 6 3-3 40-11 6h-65l-10-8-2-37Z" />
        <path fill={metal} stroke="#202a29" strokeWidth="2" d="M-33-41Q-32-66-9-68H9Q32-65 33-43L29-22Q24-8 0-8T-30-23Z" />
        <rect x="-26" y="-53" width="52" height="32" rx="14" fill="#10242b" stroke="#794f31" strokeWidth="3" />
        <path d="M-25-43Q-21-54 0-51T26-41M-29-15l6 8 33 3" fill="none" stroke="#ffe6a4" strokeWidth="1.5" />
        <path d="M-36-48q-6 7-3 17M35-47l2 16" stroke="#c28142" strokeWidth="6" />
        <path fill="none" stroke="#638943" strokeWidth="3" d="M-40 3q18-12 8-32t8-36M27 0q12-15 13-39" />
        <path fill="#adc05e" d="M-32-19q-15-13-13-5t13 5M-34-37q-14-9-12-1t12 1M-32-46q1-15 8-11t-8 11M29-7q15-17 16-9t-16 9" />
      </g>
    ))}
    <path fill="#713e28" stroke="#ba843b" strokeWidth="2" d="M49 68Q76 60 103 64L94 84Q72 91 55 83Z" />
    <path stroke="#e9be6b" strokeWidth="1.4" fill="none" d="M46 67q31 11 59-5M49 75l50-8M56 61q4 20 46 11M51 70l52 14M58 79l39-5M58 85l37-6" />
    <g transform={changed ? 'translate(90 49)' : 'translate(153 88)'}>
      <path fill="#bf7242" stroke="#352927" strokeWidth="1.4" d="M-19-21L-4-7Q0-23 10-16L19-11l-8 2Q7 10-10 1L-16-3l6-3Z" />
      <path fill="#643b26" d="M-14-7Q10-12 2-6T-14-7" /><circle cx="6" cy="-13" r="1.6" />
      <path d="M-1 1v6m5-7v6" stroke="#d9a95b" />
    </g>
    <path d={changed ? 'M55 77q25 10 45-7l5 16' : 'M132 113q4-18 15-5t18-4q2-6 10-4'} fill="none" stroke="#71dffc" strokeWidth="2.4" />
    {changed && <><circle cx="158" cy="59" r="14" fill={glow} />
      <path fill="#e2f6cb" d="M155 57h7v3h-7Z" />
      <path fill="#ffeab2" d="M98 94l27-5 8 20-30 5Z" /><path d="M106 99l18-4m-16 9 11-2" stroke="#54677c" strokeWidth="2" /></>}
  </>;
}

function Refuge({ changed, glow }: Paint) {
  return <>
    <path fill="#102329" d="M80 83l25-11 48-4-40 60-40 2Z" />
    <path fill="#928775" d="M20 113l68-40 15 6-17 13 5 7-5 10-32 17Zm120-33 25-28 38 10-38 20Z" />
    <path stroke="#efd598" fill="none" strokeWidth="2" d="M23 113l65-39M55 126l32-16m53-30 25-27" />
    <path fill="#343536" d="M138 81l-14 30 38-14 5-16Zm-49 18-2 10-33 17 19 4 18-10 13-30-5-12Z" />
    {[[123,67,.73],[188,72,.78],[157,78,1]].map(([x,y,s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path fill="#5f5145" d="M-23 0v-34L-8-55 22-31V0Z" /><path fill="#a78a5e" d="M-23 0v-34L-8-55 4-35V0Z" />
      <path fill="#22343a" stroke="#b08c63" strokeWidth="1.5" d="M-30-29l21-34 27 7L30-25 6-30-9-53Z" />
      <path fill="#38291f" d="M-14 0v-20q6-7 12 0V0Z" />
      <path fill={changed ? '#fff393' : '#f6ac4e'} d="M-12-37h6v9h-6Zm21 14h5v10H9Z" />
      <circle cx="-9" cy="-33" r={changed ? 22 : 12} fill={glow} />
    </g>)}
    {Array.from({ length: changed ? 16 : 8 }, (_,i) => <path key={i} fill="#ecd7a1"
      transform={`translate(${60+i*6.2} ${111-i*2.64+(i%2?2:-2)}) rotate(57)`}
      d="M-1.8-3q1-3 3 0v4h-3Zm0 5h3v2h-3Z" />)}
    {changed && <>
      <path d="M87 105l35 2m-30-6 34 1m-28-6 30 1m-22-6 26 1m-19-6 20 1" stroke="#b19675" strokeWidth="3" />
      <path d="M95 109V72h13v9" fill="none" stroke="#493122" strokeWidth="3" />
      <circle cx="108" cy="84" r="27" fill={glow} /><path fill="#fff0a5" d="M104 80h8v9h-8Z" />
    </>}
  </>;
}

function Helm({ changed, metal, glow }: Paint) {
  return <>
    <path d="M15 74Q37 6 130 12m15 1q37 4 70 36" fill="none" stroke="#97795d" strokeWidth="7" />
    <path d="M14 74Q37 4 130 10m16 1q37 4 70 36" stroke="#fce4b8" fill="none" />
    <Pines x={181} y={91} size={1.4} />
    <path fill={metal} stroke="#243630" strokeWidth="2" d="M27 98Q43 20 111 28t71 70l-35-7-16-42-7 8-4 39-32 12-1-50Q57 63 57 101Z" />
    <path fill="#182a2e" d="M48 96q9-51 70-38l25 44Z" />
    <path fill="#456853" d="M38 68q15-38 68-39L83 43l-11-3-17 19Z" />
    <path d="M37 91L48 62q22-40 74-32m3 2 15 23" fill="none" stroke="#dfb878" strokeWidth="2.4" strokeDasharray="8 2 7 6" />
    <Pines x={79} y={107} /><Pines x={112} y={112} size={1.18} /><Pines x={152} y={114} size={.69} />
    <path d="M141 101l12-40 30 5 3 15-18 9-6 19Z" fill={metal} />
    <path d="M152 74l23 5m-27 4 22 4m-23 4 18 3" stroke="#2b3633" strokeWidth="4" />
    {changed && <><path fill="#ffe7a4" opacity=".38" d="M124 41l7-1-19 76H68Z" />
      <circle cx="95" cy="109" r="30" fill={glow} /><Pines x={97} y={115} size={.4} /></>}
  </>;
}

function Market({ changed, metal }: Paint) {
  return <>
    <path d="M42 103V46m114-3v69" stroke="#49241b" strokeWidth="6" />
    <path fill="#a5422b" d="M17 48L80 12l108 25 2 16L45 61Z" />
    <path fill="#ffc873" d="M80 12L42 56l18 3Zm0 0-5 46h19Zm0 0 35 43 18-1Zm0 0 72 40 19-2Z" />
    <path d="M20 51Q30 65 43 53Q52 68 68 56Q85 69 99 55Q118 65 132 53Q150 65 161 50Q178 61 190 48" stroke="#73301f" strokeWidth="6" fill="none" />
    <path fill="#5c3225" d="M25 89l90-4 15 8-6 23H36Z" /><path fill="#d79746" d="M26 91l105-1-3 6H31Z" />
    {[0,1,2,3,4,5].map(i=><circle key={i} cx={44+10*i} cy={84-i%3*5} r="6" fill={i%2?'#d16532':'#c4a039'} />)}
    <path fill="#275655" d="M52 89l7-27 15-4 26 9-6 8-13-1 6 16Z"/>
    <path fill="#763c37" d="M208 111l-12-36-18-16-24 11 4 10 15-4-5 32Z"/>
    <path fill="#bd8159" d="M65 61l-3-12 11-5 6 7 3 6-8 1-2 6ZM181 61l2-10-10-6-7 5-4 9 7 2 2 4Z"/>
    <path fill="#2f2525" d="M57 59l3-12 12-5 9 7-15 3-2 9Zm109-8 6-8 12 4 4 12-7 7-4-12Z"/>
    <path d="M94 70l13 4 8-2m41 3-10 4-9-2" stroke="#cc916d" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M109 73l2-4m33 8-2-4" stroke="#cb8b65" strokeWidth="2.4" strokeLinecap="round" />
    <path fill="#f1ca52" d="M122 69q6-12 8-2t-5 8-3-6" /><path d="M125 64l-3-4" stroke="#57352a" strokeWidth="2" />
    <g fill="#c1f6ed">{[[21,77],[48,23],[65,66],[117,33],[155,25],[185,76],[202,38],[210,95]].map(([x,y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0-6q6 8 0 9-6-1 0-9" />)}</g>
    <g fill={metal}>{(changed?[116,151,183]:[117]).map(x=><path key={x} transform={`translate(${x} ${x===117?82:108})`} d="M-15-2h30Q0 22-15-2" />)}</g>
    {changed && <><ellipse cx="183" cy="106" rx="13" ry="3" fill="#74d2d6"/><path stroke="#d6ffff" d="M180 102l-5-9m9 8 7-12m-8 11v-4" /></>}
  </>;
}

function Willow({ changed, metal }: Paint) {
  return <>
    <path fill="#649999" d="M48 103L115 76l88 24-66 32Z" />
    <path d="M59 99l22 3m34 20h30m4-5 37-14" stroke="#b8dfcf" strokeWidth="1.5" />
    <path fill="#394e47" stroke="#ab9367" strokeWidth="5" d="M108 89V54h90v49l-14-4q-12-45-35-6Z" />
    <path d="M100 54l111-2m-13-8H119m10-8v18m30-18v16m30-16v16" stroke="#584637" strokeWidth="4"/>
    <path d="M59 113Q92 64 52 24l29 24 21-21-14 48 14 29Z" fill="#73442c" />
    {Array.from({length:12},(_,i)=><path key={i} d={`M75 22Q${23+i*9} ${-7+i%3*4} ${19+10*i} ${48+i%4*10}`} fill="none" stroke={['#4f672c','#789442','#abaf42','#486036'][i%4]} strokeWidth={6+i%4} strokeLinecap="round" />)}
    <g stroke="#24282a" strokeWidth="3" fill="none">
      {[46,107].map(x => <g key={x} transform={`translate(${x} 102)`}>
        {[0,30,60,90,120,150].map(a=><path key={a} d="M0-15V15" transform={`rotate(${a})`} stroke="#ccbf9d" strokeWidth=".8"/>)}
        <circle r="16" />
      </g>)}
      <path d="M46 102l18-23 12 23H46l18-23 32-1 11 23-14-35h9M54 77h17" />
      <path d="M46 102l18-23 12 23H46m18-23 32-1-20 24" stroke="#e47843" />
    </g>
    <ellipse cx={changed ? 143 : 91} cy={changed ? 105 : 124} fill={metal} rx="13" ry="5"/>
    {changed && <g transform="translate(149 88)">
      <path d="M0 0v18" stroke="#443c30" strokeWidth="2"/>
      {[0,90,180,270].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0l-10-12 12-2Z" fill={a%180?'#ffdda1':'#ce513a'}/>)}
    </g>}
  </>;
}

function Arc({ changed, glow, metal }: Paint) {
  return <>
    <path fill="none" stroke="#223b3f" strokeWidth="32" d="M33 111Q120-25 203 103"/>
    <path fill="none" stroke={metal} strokeWidth="23" strokeDasharray="30 2 6 2" d="M33 111Q120-25 203 103"/>
    <path fill="none" stroke="#453a32" strokeWidth="9" d="M33 118Q120-18 203 110"/>
    <path fill="#b88348" d="M12 111q40-27 89-11t87-8l41 21-43 16-104 6Z" />
    <path fill="#dcaf6a" d="M15 110q44-24 92-7l-55 7-9 7Zm117 3 55-20 23 10-30 1Z" />
    <path stroke="#f0cf8e" d="M87 116l12-3m4 3h12m-35 6 50 1m8-3 33-3" />
    <circle cx="144" cy="22" r="26" fill={glow} />
    <path fill="#fff8bd" d="M144 10l2 10 9 2-9 2-2 10-2-10-9-2 9-2Z" />
    <path d="M93 123l24-46 17 45m-17-45-2 41" stroke="#63482b" strokeWidth="5" fill="none" />
    <g transform={`translate(117 77) rotate(${changed ? -64 : -16})`}>
      <path d="M-23-6h47V6h-47Z" stroke="#493a25" strokeWidth="2" fill={metal}/>
      <path d="M16-10h11v20H16Z" fill="#365d5d" stroke="#f8cd7a" strokeWidth="2" />
      {changed && <><path d="M28 0h31" stroke="#ffef9f" strokeDasharray="3 4" /><circle r="18" fill={glow}/></>}
    </g>
    {changed && <path fill="#ffe5ad" d="M147 113l30-8 14 12-36 9Z" stroke="#896342" strokeWidth="2"/>}
  </>;
}

const art = { yard: Yard, refuge: Refuge, helm: Helm, market: Market, willow: Willow, arc: Arc };

// Transparent footprint. No text, hit zones, motion or external asset requests.
// Each instance owns its paint IDs so the same find can appear in two views.
export function FindArt({ id, changed }: { id: FindId; changed: boolean }) {
  const key = useId();
  const Piece = art[id];
  const metal = 'url(#' + key + 'metal)';
  const glow = 'url(#' + key + 'glow)';
  const earth = 'url(#' + key + 'earth)';
  return (
    <svg viewBox="0 0 240 144" aria-hidden="true" pointerEvents="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={key+'metal'} x1="0" y1=".1" x2=".5" y2="1">
          <stop stopColor="#708879"/><stop offset=".18" stopColor="#edd594"/>
          <stop offset=".33" stopColor="#ad8551"/><stop offset=".55" stopColor="#634634"/>
          <stop offset=".82" stopColor="#365659"/><stop offset="1" stopColor="#b39b63"/>
        </linearGradient>
        <linearGradient id={key+'earth'} x1=".3" y1=".1" x2=".6" y2="1">
          <stop stopColor="#7a9a55"/><stop offset=".72" stopColor="#476845"/><stop offset="1" stopColor="#273c36"/>
        </linearGradient>
        <radialGradient id={key+'glow'}>
          <stop stopColor="#fff7c1"/><stop offset=".28" stopColor="#ffc458" stopOpacity=".75"/>
          <stop offset="1" stopColor="#ffc157" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path fill="#0c1b21" opacity=".35" d="M9 113Q65 69 219 99Q260 125 155 136T9 113" />
      <path fill={earth} d="M5 110l27-17 27-1 12-19 83-15 28 16 20-4 33 31-17 17-40 8-23 8-89-3-44-12Z"/>
      <path fill="#93a85b" d="M18 105l38-12 13-9 28 4-57 14Zm143 4 28-24 31 8-29 3Z"/>
      <Piece changed={changed} metal={metal} glow={glow} />
      {[[24,111],[67,125],[173,126],[212,109]].map(([x,y],i)=>
        <g key={x} transform={`translate(${x} ${y}) scale(${i%2 ? .7 : 1})`}>
          <path fill="#365239" d="M-15 2l8-4 1-8 4 7 4-14 3 11 7-3-3 8 6 3Z"/>
          <path fill="#a2b956" d="M-9 0l3-5 5 4 2-10 1 8 7-3-4 5Z"/>
          <path d="M-10 1l-3-5m19 2 5-6" stroke="#dabe71" strokeWidth="2"/>
        </g>)}
    </svg>
  );
}
