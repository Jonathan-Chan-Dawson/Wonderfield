import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import Sheet from './Sheet';
import { TeachingPractice } from './TeachingPractice';

/** The same optional exercise works without a world, a provider or a study record. */
export default function PracticeLauncher() {
  const [open, show] = useState(false);
  return (
    <>
      <button
        type="button"
        className="wf-link min-h-11 inline-flex items-center gap-2"
        onClick={() => show(true)}
      >
        <BookOpen size={17} aria-hidden /> Try hints without AI
      </button>
      {open && (
        <Sheet title="Practice with hints" close={() => show(false)}>
          <TeachingPractice />
        </Sheet>
      )}
    </>
  );
}
