// Geometry from the approved Wonderfield overlay. All icons inherit the control's color.
const paths = {
  back: <><path d="M14.5 5 7.5 12l7 7" /></>,
  down: <><path d="m6 9 6 6 6-6" /></>,
  journal: <><path d="M12 6c-3-2-6-2.5-10-1.6v15c4-1 7-.6 10 1 3-1.6 6-2 10-1v-15c-4-.9-7-.4-10 1.6v14" /><path d="M17.5 4v7L16 9.5 14.5 11V5" strokeWidth="1.3" /></>,
  satchel: <><path d="M8 6V4.6C8 3.2 9.2 2.5 10.5 2.5h3C15 2.5 16 3.2 16 4.6V6M3.3 10l-.8 8.6a2 2 0 0 0 2 2.2h15a2 2 0 0 0 2-2.2l-.8-8.6M7 14.7H6a3 3 0 0 1-3-2.5L2.3 8A2 2 0 0 1 4.4 6h15.2A2 2 0 0 1 21.7 8l-.7 4.2a3 3 0 0 1-3 2.5h-1M9 14.7h6M7.5 12.7v3.7M16.5 12.7v3.7" /></>,
  settings: <><path d="m10 2-.6 2.6-1.9.8-2.3-1.3-2 2.2 1.2 2.3-.8 1.8L1.5 11v2.6l2.3.6.8 1.8-1.1 2.1 2.1 2.1L8 19l1.6.6.7 2.4h3.4l.7-2.4L16 19l2.4 1.2 2.1-2.1-1.1-2.1.8-1.8 2.3-.6V11l-2.1-.6-.8-1.8 1.2-2.3-2-2.2-2.3 1.3-1.9-.8L14 2Z" /><circle cx="12" cy="12" r="3.6" /></>,
  plus: <><path d="M5 12h14M12 5v14" /></>,
  minus: <><path d="M5 12h14" /></>,
  center: <><circle cx="12" cy="12" r="7.3" /><circle cx="12" cy="12" r="2.7" fill="currentColor" stroke="none" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /></>,
  places: <><path d="M2 5.5 8.5 3l7 2.5L22 3v15.5L15.5 21l-7-2.5L2 21ZM8.5 3v15.5m7-13V21" /></>,
  up: <><path d="m6 15 6-6 6 6" /></>,
  infinity: <><path strokeWidth="2.35" d="M12 12C9 8.3 8 6.6 5.6 6.6c-6.2 0-6.2 10.8 0 10.8 2.2 0 3.9-2.2 6.4-5.4s4.2-5.4 6.4-5.4c6.2 0 6.2 10.8 0 10.8-2.4 0-3.4-1.7-6.4-5.4Z" /></>,
  explore: <><circle cx="12" cy="12" r="9.8" /><path d="M17 7l-3.1 6.9L7 17l3.1-6.9Z" fill="currentColor" fillOpacity={0.15} /><path d="m10.3 10.3 3.4 3.4" /></>,
  place: <><path d="M17.8 13.5C15.5 17.5 12 22 12 22S4 14 4 9.5a8 8 0 1 1 16 0" /><path d="M12 6.7v6.6M8.7 10h6.6" /></>,
  discover: <><path d="M10 4c1.3 6.9 2.1 7.8 8.5 9-6.4 1.2-7.2 2-8.5 9-1.3-7-2.1-7.8-8-9 5.9-1.2 6.7-2.1 8-9ZM19 1.5v6M16 4.5h6" /></>,
  close: <path d="m6 6 12 12M6 18 18 6" />,
};

export function MapIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === 'explore' ? 2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
