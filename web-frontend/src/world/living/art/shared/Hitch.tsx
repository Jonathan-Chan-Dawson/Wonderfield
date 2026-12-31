// Draw the same left-over-right hitch on the stone peg and the reed buoy.
export function Hitch({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
    {['#472e20', '#edb964', '#ffebac'].map((stroke, i) => (
      <path key={stroke} stroke={stroke} strokeWidth={[5, 3, .8][i]}
        d="M-15 5L6-4C15-9 15 6 5 3L-7-4C-16-8-16 5-6 3L0-1L13 8" />
    ))}
    <path stroke="#835029" strokeWidth="1.5" d="M-5-3l7 4M-2-4l6 4"/>
  </g>;
}
