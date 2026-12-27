import { useState } from 'react';

function Ticket() {
  const [rubbed, rub] = useState(false);
  const [edge, inspect] = useState(false);

  return (
    <div className="space-y-2 border-l-2 border-current pl-4">
      <p>A ferry ticket slips from the binding. A round hole pierces the middle. The edges are whole.</p>
      <button type="button" className="verse-action" aria-expanded={rubbed}
        onClick={() => {
          rub(!rubbed);
          inspect(false);
        }}>
        {rubbed ? 'Put the pencil down' : 'Make a pencil rubbing'}
      </button>
      <div role="status">
        {rubbed && <p className="font-serif text-lg">“Six aboard. We have lost the shore.”</p>}
      </div>
      {rubbed && (
        <>
          <button type="button" className="verse-action" aria-expanded={edge} onClick={() => inspect(!edge)}>
            {edge ? 'Fold the corner back' : 'Unfold the lower corner'}
          </button>
          <div role="status">
            {edge && <p>Below it, in another hand, <i>“Still looking.”</i></p>}
          </div>
        </>
      )}
    </div>
  );
}

// Mount the writing only after the reader asks. Closing the record resets
// both discoveries without recording a grade, visit or story checkpoint.
export default function ExpeditionRecord() {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer py-3">Old expedition record</summary>
      {open && <Ticket />}
    </details>
  );
}
