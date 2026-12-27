/** Hand-drawn in local river coordinates. The near edge of both structures
 * stays at the waterline. Flood marks and moorings share one saved state. */
export function Stonebanks({ changed }: { changed: boolean }) {
  return (
    <g strokeLinejoin="round">
      <ellipse rx="95" ry="30" cx="9" cy="1" fill="url(#soil-shadow)" />
      <path fill="#574c40" d="M-74-14l47-15 77 9 13 15-23 13-85-2-32-9Z" />
      <path fill="#ad926e" d="M-75-16l32-14 77 4 22 12-11 9-92 3Z" />
      <path fill="#d9c5a0" d="M-76-17l34-14 70 2 24 11-24 7-69-1Z" />
      <path fill="#776856" d="M-52-24v-43l63-2 20 12v40l-61 3Z" />
      <path fill="#c8ac81" d="M-52-24v-43l55 5v45Z" />
      <path fill="#685033" opacity=".38" d="M-52-67l55 4v11l-43-5-12 4Z"/>
      <path stroke="#886b4d" opacity=".58" strokeWidth="1.4" d="M-51-51h52m-34 0v-9m-18 29h5m3-19v-5m12 27h5m9-12h7m9 1h4"/>
      <path fill="#443e38" d="M-45-23v-19q5-13 11 0v20Zm18 2v-22q6-16 12 0v23Zm18 1v-20q4-11 8 0v21Z" />
      <path stroke="#ecd4ad" strokeWidth="3" d="M-49-21v-33m17 35v-34m19 36v-34M2-15v-41" />
      <path fill="#544333" d="M-61-67l21-10 64 4 15 10v8L1-49l-62-7Z" />
      <path fill="#efdaab" d="M-61-67l26-13 59 5 15 12-36 8Z" />
      <path fill="#6e7b70" d="M-54-67l21-10 47 5 13 9-25 5Z" />
      <path fill="#926d46" d="M6-14l28-6v-65L6-81Z" />
      <path fill="#e3c49a" d="M-8-20L-9-84l23 4-1 67Z" />
      <path fill="#aa8857" d="M-12-85l21-8 29 3v8L11-75l-23-4Z" />
      <path fill="#ffe9b5" d="M-12-85l19-8 31 3-26 8Z" />
      <path stroke="#64513b" strokeWidth="2" d="M-4-69h14m-13 6h8m-8 6h11m-12 6h7m-7 7h13m-12 7h9m-9 7h12" />
      {changed && <path stroke="#fff4cf" strokeWidth="3" d="M-5-54h16" />}
      <path stroke="#f3d3a3" strokeWidth="3" d="M-29-17l-10 12m18-11L-31-3m44-4l30-2m-16 7l13-1" />
      <path stroke="#877157" strokeWidth="5" d="M-4-11l9 14m10-11l12 9" />
      <path fill="#445832" d="M-61-11l-13-9 8-7 11 3 5-9 7 16-6 8Zm70 6l13-17 9 3 4 8-7 5Z" />
      <path fill="#9d993d" d="M-73-23l7-7 11 3 4 5-8-1-6 4Zm92 7l4-9 6 1 3 6Z" />
    </g>
  );
}

function Sail({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <ellipse cx="7" cy="1" rx="59" ry="18" fill="url(#soil-shadow)" />
      <path fill="none" d="M-53-3q12 8 32 8m15 3q22 5 51-4M-20 13l26 2" stroke="#b3c8ad" opacity=".57" strokeWidth="2"/>
      <path d="M-46-10L7-21l43 10-9 9L4 4l-43-6Z" fill="#70492a" />
      <path d="M-46-10L7-21l43 10L2-3Z" fill="#ca9857" />
      <path stroke="#52331f" strokeWidth="3" d="M3-9V-94M-36-24l64-55" />
      <path d="M0-88Q-2-51-32-24l33 6Z" fill="#f3ce86" />
      <path d="M6-88Q44-57 38-24L6-18Q26-47 6-88Z" fill="#efe5bd" />
      <path d="M6-88Q26-47 6-18L6-88Z" fill="#b59f78" />
      <path d="M7-83Q38-53 30-21L21-20Q33-53 7-83M-4-78Q-9-36-30-24L-17-22Z" fill="#725b4e" opacity=".39"/>
      <path d="M8-78L20-30M-3-62L-13-29M-29-10l28 7 32-5" fill="none" stroke="#fff3d2" opacity=".78" strokeWidth="1.4"/>
      <path d="M5-90l25 7-25 4Z" fill="#ab5536" />
      <path d="M-9-40l6 5v10l-14-5Zm27-12l16-5 3 8-19 6Z" fill="#548783" />
      <path stroke="#ffe3a2" strokeWidth="2" d="M-30-7L9-4l28-6M-43-12L-2-5" />
    </g>
  );
}
export function ReedCities({ changed }: { changed: boolean }) {
  return (
    <g>
      <path stroke="#704924" strokeWidth="5" d="M-50-13V7m71-27V5m24-33V1" />
      <path stroke="#bba06d" strokeWidth="9" d="M-52-5L45-15" />
      <path stroke="#584628" strokeWidth="8" strokeDasharray="2 4" d="M-52-5L45-15" />
      <Sail x={changed ? -12 : 8} y={-21} s={1.07} />
      <Sail x={changed ? 33 : -40} y={-4} s={0.66} />
      <path
        d="M-70 2q18-4 39 0m-21 5h24M8 4q20-4 46-2m-36 7h23"
        stroke="#e0f2c9"
        strokeWidth="1.8"
        fill="none"
        opacity=".75"
      />
      {[-59, 43, 51, 64].map((x, i) => (
        <path
          key={x}
          transform={'translate(' + x + ' 1) scale(' + (1 - i * 0.09) + ')'}
          fill="#72792e"
          stroke="#a8a652"
          d="M0 0l-10-22 9 12 3-21 2 19 9-8-6 19Z"
        />
      ))}
    </g>
  );
}
