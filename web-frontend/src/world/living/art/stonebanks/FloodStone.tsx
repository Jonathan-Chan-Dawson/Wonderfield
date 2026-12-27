import { Hitch } from '../shared/Hitch';

// The cut line remains visible through the water after the river rises.
export function FloodStone({ later }: { later: boolean }) {
  return (
    <g>
      <path fill="#83918a" d="M-3 62V32l40-20h80v73H90Q80 27 67 83H47Q36 36 27 96H7V55Z" />
      <path fill="#465758" d="M0 50l116-29v12L0 58Zm21 1 20-3 8 12-10-4-8 12-4 28-9 1Z"/>
      <path fill="none" stroke="#f5d599" strokeWidth="3" d="M0 32L37 13h80M1 43L44 26h36"/>
      <path fill="#544d40" d="M71 104L68 32l12-8 31 5 8 75Z" />
      <path fill="#b59c72" d="M68 32l28 4 3 59-28 8Z"/>
      <path fill="#e1c18a" d="M68 32l10-8 35 4-17 8Z"/>
      <path d="M73 47l10 1m-8 5h5m-4 7 12-1m-9 10 9-1m-13 9h6m0 8 7-2M24 26l3 6m23-14 2 6m13-7 1 4" stroke="#554d3e" strokeWidth="1.5" />
      <path d="M68 65h31" stroke="#fff0c6" strokeWidth="2" />
      {later && <path d="M68 52h30" stroke="#eb9251" strokeWidth="3" />}
      <path d="M45 89h32m-21 8h21m6-4 29-3" stroke="#bac7ad" strokeWidth="1.4"/>
      <path d="M48 88l-3-26" stroke="#714734" strokeWidth="7" />
      <Hitch x={46} y={69}/>
    </g>
  );
}
