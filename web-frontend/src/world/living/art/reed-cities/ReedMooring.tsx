import { Hitch } from '../shared/Hitch';

export function ReedMooring({ later }: { later: boolean }) {
  return (
    <g>
      <g transform={later ? 'translate(3 0)' : 'translate(103 -8) scale(.56)'}>
        <path fill="#513d35" d="M118 67h103l-11 12h-75Z"/>
        <path stroke="#d89a58" strokeWidth="3" d="M121 71h95M146 70V18m40 53V9"/>
        <path fill="#fff1bd" d="M148 23l24 24-24 10q9-12 0-34M189 10l28 31-28 12q12-22 0-43" />
        {[132,163,192].map(x => <g key={x} transform={`translate(${x} 48)`}>
          <path fill="#bf8051" d="M0 20V4h24v15Z"/><path fill="#875236" d="M20 20V6h4v14Z"/>
          <path fill="#e8bf68" d="M-4 7L11-4 26 7Z"/><path fill="#43352a" d="M6 19V8h5v11Zm8-5v-4h4v4Z"/>
        </g>)}
      </g>
      <path fill="#774c35" d="M149 82l73 3 18 11-86-3Z" />
      <path d="M157 88l71 3m-15-6 10 9m-39-11 2 10m-22-10 4 9" stroke="#efc681" strokeWidth="1.3" />
      <path d="M156 98V66M210 99V78" stroke="#755037" strokeWidth="7"/>
      <Hitch x={156} y={78}/>
      <path d="M229 113l-5-44m8 38 6-39m-19 40-3-21m14 21 3-52" stroke="#b39541" strokeWidth="2" />
      <path stroke="#754a34" strokeWidth="3" strokeLinecap="round" d="M223 69v-8m10-5v-7m5 21v-6" />
      {later && <path d="M152 81Q120 91 49 69" fill="none" stroke="#edc271" strokeWidth="2" strokeDasharray="7 2"/>}
    </g>
  );
}
