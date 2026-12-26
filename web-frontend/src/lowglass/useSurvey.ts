import { useRef, useState } from 'react';
import { initialSurvey, isSurvey, type Survey } from './model';

const KEY = 'wonderfield.lowglass.v1';
type Log = { survey: Survey; discoveries: string[]; detour: boolean; revision: number };
const failed = 'Storage unavailable. You can still explore, but changes may not survive a reload.';

function readLog() {
  const fresh: Log = { survey: initialSurvey(Math.floor(Math.random() * 1e8)), discoveries: [], detour: false, revision: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return { log: fresh, raw, warning: '' };
    const log: Log = JSON.parse(raw);
    if (!isSurvey(log.survey) || !Array.isArray(log.discoveries) || !log.discoveries.every(d => typeof d === 'string') ||
        typeof log.detour !== 'boolean' || !Number.isSafeInteger(log.revision)) throw Error();
    return { log, raw, warning: '' };
  } catch {
    return { log: fresh, raw: undefined, warning: 'Your checkpoint could not be read. It will be left untouched.' };
  }
}

export function getNickname() {
  return readLog().log.survey.nickname;
}

// The reviewed island is a single experiment, independent of generated courses and XP.
export function useSurvey() {
  const [loaded] = useState(readLog);
  const [log, setLog] = useState(loaded.log);
  const [warning, warn] = useState(loaded.warning);
  const latest = useRef(log);
  const written = useRef(loaded.raw);
  function save(change: Partial<Log>) {
    const next = { ...latest.current, ...change, revision: latest.current.revision + 1 };
    latest.current = next;
    setLog(next);
    if (written.current === undefined) return;
    try {
      if (localStorage.getItem(KEY) !== written.current) {
        warn('A newer checkpoint exists in another tab. Reload to resume it. This tab is temporary.');
        return;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(KEY, raw);
      written.current = raw;
      warn('');
    } catch { warn(failed); }
  }
  return { ...log, warning, save };
}
