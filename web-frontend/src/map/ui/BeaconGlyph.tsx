// Compact, high-contrast version of the split brass rings on the map instrument.
// Keep its star and aperture open at dock size. The parent supplies the label.
export function BeaconGlyph({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size}
      viewBox="0 0 24 24" fill="none" strokeLinejoin="round" className="wf-beacon-glyph">
      <path d="M8 16.5 4 19l-1 2.5h4l2-1h6l2 1h4L20 19l-4-2.5Z"
        fill="#264344" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="10" r="7.5" fill="#0c2b31" />
      <path d="M9 3a7.6 7.6 0 0 0-1.4 13.3M15 3a7.6 7.6 0 0 1 1.4 13.3"
        stroke="currentColor" strokeWidth="2.1" />
      <path d="M10.5 1.8h3M10 18h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="m12 4.6 1.55 3.8L17 10l-3.45 1.45L12 15l-1.55-3.55L7 10l3.45-1.6Z"
        fill="#fff5c1" />
      <path d="M12 4.6V10h5l-3.45-1.6ZM12 15v-5H7l3.45 1.45Z" fill="#ffb536" />
      <path d="M4.2 10.8c-10 8.8 26.2-1.5 15.6-4.4" stroke="#102d31" strokeWidth="2.8" />
      <path d="M4.2 10.8c-10 8.8 26.2-1.5 15.6-4.4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
