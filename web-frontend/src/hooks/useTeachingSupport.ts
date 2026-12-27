import { useEffect, useState } from 'react';
import { teachingSupport } from '../services/expedition';
import { usePreferences } from './usePreferences';

// Optional capability check. A failed schema lookup does not prove generation is unavailable.
export function useTeachingSupport() {
  const { liveAI } = usePreferences();
  const [support, setSupport] = useState<Awaited<ReturnType<typeof teachingSupport>>>();
  useEffect(() => {
    if (!liveAI) return;
    const check = new AbortController();
    const timer = window.setTimeout(() => check.abort(), 4000);
    void teachingSupport(check.signal).then((result) => {
      if (!check.signal.aborted) setSupport(result);
      clearTimeout(timer);
    });
    return () => {
      clearTimeout(timer);
      check.abort();
    };
  }, [liveAI]);
  return liveAI ? support : undefined;
}
